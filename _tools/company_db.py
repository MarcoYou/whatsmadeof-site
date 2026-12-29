"""Build or verify the downloadable SQLite directory from the public site data."""
import argparse
from datetime import date
import json
from pathlib import Path
import re
import runpy
import sqlite3
from urllib.parse import urlsplit

SCHEMA = """
PRAGMA foreign_keys=ON;
PRAGMA user_version=1;
CREATE TABLE companies (
  company_id TEXT PRIMARY KEY NOT NULL, name_ko TEXT NOT NULL, name_original TEXT NOT NULL,
  hangul TEXT NOT NULL, name_kind TEXT NOT NULL CHECK(name_kind IN ('catalogue','official','glossary','reading')),
  name_source TEXT, stock_code TEXT, country_code TEXT NOT NULL, country_basis TEXT NOT NULL
  CHECK(country_basis IN ('registered','hq','address','filing')), country_source TEXT NOT NULL,
  as_of TEXT NOT NULL
);
CREATE TABLE aliases (
  company_id TEXT REFERENCES companies NOT NULL, alias TEXT NOT NULL,
  PRIMARY KEY(company_id,alias)
);
CREATE TABLE listings (
  company_id TEXT REFERENCES companies NOT NULL, mic TEXT NOT NULL, symbol TEXT NOT NULL,
  market TEXT NOT NULL, market_country TEXT NOT NULL,
  security_type TEXT NOT NULL, issuer_name TEXT NOT NULL, listed_since TEXT,
  source_url TEXT NOT NULL, as_of TEXT NOT NULL, PRIMARY KEY(mic,symbol)
);
CREATE INDEX by_name ON companies(name_ko);
CREATE INDEX by_country ON companies(country_code);
CREATE INDEX by_alias ON aliases(alias COLLATE NOCASE);
CREATE INDEX by_company ON listings(company_id);
CREATE INDEX by_ticker ON listings(symbol COLLATE NOCASE);
CREATE VIEW directory AS SELECT c.*,l.symbol,l.mic,l.market,l.market_country,l.security_type,
  l.issuer_name,l.listed_since,l.source_url FROM companies c LEFT JOIN listings l USING(company_id);
"""


def require(condition, key):
    if not condition:
        raise ValueError(f'Invalid company data: {key}')


def public_url(value):
    url = urlsplit(value)
    require(url.scheme in ('http', 'https') and url.hostname and not url.username, value)
    return value


def build(db, desk):
    source = (desk.parent / 'supply/index.js').read_text().removeprefix('export default ').strip().rstrip(';')
    originals = json.loads(source)['companies']
    names = json.loads((desk / 'company-names.ko.json').read_text())
    markets = json.loads((desk / 'company-markets.json').read_text())
    as_of = date.fromisoformat(markets['asOf']).isoformat()
    require(originals.keys() == names.keys() == markets['companies'].keys(), 'ID coverage')
    db.executescript(SCHEMA)
    exchanges = {}
    for key in sorted(originals):
        n, row = names[key], markets['companies'][key]
        require(originals[key] == [n['original'], n['stockCode']], key)
        require(n['ko'].strip() and re.search('[가-힣]', n['hangul']), key)
        require(re.fullmatch('[A-Z]{2}', row['country']), key)
        if n['kind'] == 'official':
            public_url(n['source'])
        codes = [s['symbol'] for s in row['listings'] if s['marketCountry'] == 'KR']
        require(not n['stockCode'] or n['stockCode'] in codes, key)
        for code in codes:
            require(re.fullmatch('[A-Z0-9]{6}', code), key)
        db.execute('INSERT INTO companies VALUES (?,?,?,?,?,?,?,?,?,?,?)', (
            key, n['ko'], n['original'], n['hangul'], n['kind'], n['source'] or None,
            n['stockCode'] or next(iter(codes), None), row['country'], row['countryBasis'],
            public_url(row['countrySource']), as_of))
        for alias in n['aliases']:
            require(alias.strip(), key)
            db.execute('INSERT INTO aliases VALUES (?,?)', (key, alias))
        for s in row['listings']:
            require(re.fullmatch('[A-Z0-9]{4}', s['mic']) and re.fullmatch('[A-Z]{2}', s['marketCountry']), key)
            exchange = (s['market'], s['marketCountry'])
            require(exchanges.setdefault(s['mic'], exchange) == exchange, key)
            require(s['symbol'].strip() and s['issuer'].strip() and s['type'], key)
            since = s.get('listedSince')
            if since:
                require(date.fromisoformat(since).isoformat() <= as_of, key)
            db.execute('INSERT INTO listings VALUES (?,?,?,?,?,?,?,?,?,?)', (
                key, s['mic'], s['symbol'], *exchange, s['type'], s['issuer'], since,
                public_url(s['source']), as_of))
    # Publish handset-specific evidence alongside the existing directory.
    # Keep the generic supply graph independent of model selection.
    install = runpy.run_path(str(Path(__file__).parent / 'evidence/phone-supply.py'))['install_phone_supply']
    install(db)
    db.commit()


def verify(db):
    require(db.execute('PRAGMA integrity_check').fetchone() == ('ok',), 'integrity')
    require(not list(db.execute('PRAGMA foreign_key_check')), 'foreign keys')
    require(db.execute('PRAGMA user_version').fetchone() == (1,), 'schema version')


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('base', nargs='?', type=Path, default=Path(__file__).resolve().parents[1])
    parser.add_argument('--check', action='store_true')
    args = parser.parse_args()
    desk = args.base.resolve() / 'assets/sage/desk'
    target = desk / 'companies.sqlite'
    db = sqlite3.connect(':memory:')
    build(db, desk)
    verify(db)
    if args.check:
        saved = sqlite3.connect(target.as_uri() + '?mode=ro', uri=True)
        verify(saved)
        require(sorted(db.iterdump()) == sorted(saved.iterdump()), 'regenerate companies.sqlite')
        saved.close()
    else:
        temp = target.with_suffix('.tmp')
        temp.unlink(missing_ok=True)
        saved = sqlite3.connect(temp)
        db.backup(saved)
        verify(saved)
        saved.close()
        temp.replace(target)
    print('Directory', db.execute('SELECT count(*) FROM companies').fetchone()[0], 'firms,',
          db.execute('SELECT count(*) FROM aliases').fetchone()[0], 'aliases,',
          db.execute('SELECT count(DISTINCT company_id),count(*),count(DISTINCT mic) FROM listings').fetchone(),
          '(issuers, listings, markets)')
    db.close()


if __name__ == '__main__':
    main()
