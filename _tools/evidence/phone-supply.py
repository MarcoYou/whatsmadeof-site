"""Build the shared handset data. Run from the site with --check to detect stale exports."""
import argparse
import json
from pathlib import Path
from urllib.parse import urlsplit

HERE = Path(__file__).resolve().parent
DESK = HERE.parents[1] / 'assets/sage/desk'
SEED = json.loads((HERE / 'phone-supply.json').read_text())
MODELS = {p['variant']: p['name'] for p in json.loads((HERE / 'phones.json').read_text())}


def compile_data():
    sources = SEED['sources']
    names, firms, markets, rows = {}, {}, {}, []
    for uid, firm in SEED['firms'].items():
        ko, original = firm['ko'], firm['original']
        firms[uid] = [original, '']
        names[uid] = dict(ko=ko, original=original, stockCode='',
                          aliases=[original, ko, *firm['aliases']])
        if 'market' in firm:
            markets[uid] = firm['market']
    seen = set()
    assert set(sources) == {s for row in SEED['records'] for s in row['sources']}
    assert set(firms) <= {row['id'] for row in SEED['records']}
    for row in SEED['records']:
        uid = row['ref']
        assert uid not in seen, uid
        seen.add(uid)
        assert row['part'] and row['scope'] and row['qualifier'] and row['sources'], uid
        assert row['kind'] in ('공식 사양','판매처 사양','분해 식별','실물·인증','상품 표시','공식 발표','인증 등록')
        primary, *refs = [sources[k] for k in row['sources']]
        assert all(urlsplit(s['url']).scheme == 'https' and urlsplit(s['url']).hostname for s in [primary,*refs])
        fields = {k:row[k] for k in ('variant','key','id','part','code','kind','scope')}
        label = ' · '.join(filter(None, [row['part'],row['code']]))
        # Keep regional chipset availability visible before opening the full evidence.
        if row['ref'] in ('P01','P02'):
            label = ('한국' if uid=='P01' else '미국 일부') + ' · ' + label
        note = f"{MODELS[row['variant']]} · {row['scope']} · {row['where']}. {row['qualifier']}"
        rows.append(dict(**fields, role=label, note=note, source=primary['title'], url=primary['url'],
                         refs=[dict(source=s['title'],url=s['url']) for s in refs]))
    return dict(phoneRows=rows,phoneFirms=firms,phoneNames=names,phoneMarkets=markets)


def install_phone_supply(db):
    """Install the same model-specific facts in the directory and the full research DB.

    The public directory requires a verified country. Keep identities with
    limited provenance in a scoped extension instead of guessing a country.
    """
    research = db.execute("SELECT 1 FROM sqlite_master WHERE name='model_series'").fetchone()
    data = compile_data()
    if research:
        for uid, n in data['phoneNames'].items():
            m = data['phoneMarkets'].get(uid, {})
            db.execute('INSERT INTO issuer VALUES(?,?,?,?,?,?)',
                       (uid,n['ko'],n['original'],m.get('country'),m.get('countryBasis'),m.get('countrySource')))
            db.executemany('INSERT INTO alias VALUES(?,?)',[(uid,x) for x in sorted(set(n['aliases']))])
            for stock in m.get('listings',[]):
                db.execute('INSERT INTO listing VALUES(?,?,?,?,?,?,?,NULL,?,?)', (
                    uid,stock['mic'],stock['symbol'],stock['market'],stock['marketCountry'],
                    stock['type'],stock['issuer'],stock['source'],SEED['asOf']))
        db.execute("CREATE VIEW phone_company AS SELECT id AS company_id,ko AS name_ko,original AS name_original FROM issuer")
    else:
        db.executescript("""
        CREATE TABLE phone_issuer(
          company_id TEXT PRIMARY KEY, directory_id TEXT UNIQUE REFERENCES companies,
          name_ko TEXT, name_original TEXT, country TEXT, country_basis TEXT, country_source TEXT,
          CHECK((directory_id IS NOT NULL AND directory_id=company_id AND name_ko IS NULL AND name_original IS NULL) OR
                (directory_id IS NULL AND name_ko IS NOT NULL AND name_original IS NOT NULL)));
        CREATE TABLE phone_listing(
          company_id TEXT REFERENCES phone_issuer NOT NULL, mic TEXT, symbol TEXT, market TEXT,
          market_country TEXT, security_type TEXT, issuer_name TEXT, source_url TEXT, as_of TEXT,
          PRIMARY KEY(mic,symbol));
        CREATE VIEW phone_company AS SELECT p.company_id,coalesce(c.name_ko,p.name_ko) AS name_ko,
          coalesce(c.name_original,p.name_original) AS name_original FROM phone_issuer p
          LEFT JOIN companies c ON c.company_id=p.directory_id;
        """)
        for uid in sorted({r['id'] for r in data['phoneRows']}):
            if uid in data['phoneNames']:
                n = data['phoneNames'][uid]
                m = data['phoneMarkets'].get(uid, {})
                db.execute('INSERT INTO phone_issuer VALUES(?,NULL,?,?,?,?,?)',
                           (uid,n['ko'],n['original'],m.get('country'),m.get('countryBasis'),m.get('countrySource')))
                for stock in m.get('listings',[]):
                    db.execute('INSERT INTO phone_listing VALUES(?,?,?,?,?,?,?,?,?)', (
                        uid,stock['mic'],stock['symbol'],stock['market'],stock['marketCountry'],
                        stock['type'],stock['issuer'],stock['source'],SEED['asOf']))
            else:
                db.execute('INSERT INTO phone_issuer(company_id,directory_id) VALUES(?,?)',(uid,uid))

    # The larger offline DB can also enforce the drawing node and handset joins.
    issuer = 'issuer' if research else 'phone_issuer'
    model = 'REFERENCES model_series' if research else ''
    node = ', FOREIGN KEY(slug,node_key) REFERENCES node' if research else ''
    db.executescript(f"""
    CREATE TABLE phone_variant(variant_id TEXT PRIMARY KEY {model}, model TEXT NOT NULL);
    CREATE TABLE phone_source(source_id TEXT PRIMARY KEY, title TEXT NOT NULL, url TEXT UNIQUE NOT NULL);
    CREATE TABLE phone_evidence(
      ref TEXT PRIMARY KEY, variant_id TEXT NOT NULL REFERENCES phone_variant,
      slug TEXT NOT NULL DEFAULT 'electronics-phone' CHECK(slug='electronics-phone'),
      node_key TEXT NOT NULL, company_id TEXT NOT NULL REFERENCES {issuer},
      part TEXT NOT NULL, code TEXT, kind TEXT NOT NULL, scope TEXT NOT NULL,
      activity TEXT NOT NULL, qualifier TEXT NOT NULL, locator TEXT NOT NULL, as_of TEXT NOT NULL
      {node});
    CREATE TABLE phone_citation(
      ref TEXT NOT NULL REFERENCES phone_evidence, source_id TEXT NOT NULL REFERENCES phone_source,
      position INTEGER NOT NULL CHECK(position>=0), PRIMARY KEY(ref,source_id), UNIQUE(ref,position));
    CREATE INDEX phone_by_part ON phone_evidence(variant_id,node_key,company_id);
    CREATE INDEX phone_by_company ON phone_evidence(company_id);
    CREATE VIEW phone_supply AS
      SELECT e.*,v.model,c.name_ko,c.name_original,s.title AS source,s.url
      FROM phone_evidence e JOIN phone_variant v USING(variant_id) JOIN phone_company c USING(company_id)
      JOIN phone_citation l ON l.ref=e.ref AND l.position=0 JOIN phone_source s USING(source_id);
    """)
    for variant in sorted({row['variant'] for row in SEED['records']}):
        db.execute('INSERT INTO phone_variant VALUES(?,?)',(variant,MODELS[variant]))
    for key, s in SEED['sources'].items():
        db.execute('INSERT INTO phone_source VALUES(?,?,?)',(key,s['title'],s['url']))
    for row in SEED['records']:
        db.execute("""INSERT INTO phone_evidence
            (ref,variant_id,node_key,company_id,part,code,kind,scope,activity,qualifier,locator,as_of)
            VALUES(:ref,:variant,:key,:id,:part,nullif(:code,''),:kind,:scope,:activity,:qualifier,:where,:date)""",
            dict(row,date=SEED['asOf']))
        db.executemany('INSERT INTO phone_citation VALUES(?,?,?)',
                       [(row['ref'],src,i) for i,src in enumerate(row['sources'])])
    assert db.execute('SELECT count(*) FROM phone_supply').fetchone()[0] == len(data['phoneRows'])


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--check',action='store_true')
    args = parser.parse_args()
    out = DESK / 'phone-supply.js'
    body = '// Generated by _tools/evidence/phone-supply.py from reviewed model-specific records.\n'
    for key,data in compile_data().items():
        body += 'export const ' + key + '=' + json.dumps(data, ensure_ascii=False, separators=(',',':')) + '\n'
    if args.check:
        if out.read_text() != body:
            raise SystemExit('Stale phone-supply.js. Run python3 _tools/evidence/phone-supply.py')
    else:
        out.write_text(body)
    print('Phone supply',len(SEED['records']),'records,',len(SEED['sources']),'sources')


if __name__ == '__main__':
    main()
