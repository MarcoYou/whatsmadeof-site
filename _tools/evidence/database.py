"""Build an offline research database without changing the public company or supply graph."""
import csv
import json
import runpy
import sqlite3
import subprocess
import sys
from pathlib import Path

here = Path(__file__).resolve().parent
desk = here.parents[1] / 'assets/sage/desk'
out = Path(sys.argv[1]).resolve()
out.mkdir(parents=True, exist_ok=True)
load = lambda filename: json.loads((here / filename).read_text(encoding='utf8'))
subprocess.run(['node', str(here/'build.mjs'), '--check'], check=True)
snapshot = json.loads(subprocess.check_output(['node', str(here/'catalog.mjs')]))
subprocess.run([sys.executable,str(here/'phone-supply.py'),'--check'],check=True)
db = sqlite3.connect(':memory:', uri=True)
with sqlite3.connect((desk/'hierarchy.sqlite').as_uri()+'?mode=ro', uri=True) as hierarchy:
    hierarchy.backup(db)
db.execute('PRAGMA foreign_keys=ON')
db.execute('ATTACH DATABASE ? AS directory', ((desk/'companies.sqlite').as_uri()+'?mode=ro',))
db.executescript("""
CREATE TABLE issuer(
 id TEXT PRIMARY KEY, ko TEXT NOT NULL, original TEXT NOT NULL, country TEXT,
 basis TEXT, source TEXT, CHECK(country IS NULL OR (basis IS NOT NULL AND source IS NOT NULL))
);
INSERT INTO issuer SELECT company_id,name_ko,name_original,country_code,country_basis,country_source FROM directory.companies;
CREATE TABLE listing AS SELECT * FROM directory.listings;
CREATE TABLE alias AS SELECT * FROM directory.aliases;
CREATE TABLE focus(slug TEXT PRIMARY KEY REFERENCES drawing, product_group TEXT NOT NULL, variant TEXT NOT NULL);
CREATE TABLE card(
 slug TEXT, node_key TEXT, description TEXT NOT NULL, has_model INTEGER NOT NULL, has_maker INTEGER NOT NULL,
 PRIMARY KEY(slug,node_key), FOREIGN KEY(slug,node_key) REFERENCES node);
CREATE TABLE evidence(
 id INTEGER PRIMARY KEY, slug TEXT, node_key TEXT, issuer_id TEXT REFERENCES issuer,
 basis TEXT NOT NULL, model TEXT, spec TEXT, source TEXT NOT NULL, url TEXT NOT NULL, reason TEXT NOT NULL,
 FOREIGN KEY(slug,node_key) REFERENCES node, CHECK(length(reason)>0 AND url LIKE 'https://%'));
CREATE INDEX evidence_location ON evidence(slug,node_key);
CREATE TABLE card_option(
 id INTEGER PRIMARY KEY,slug TEXT, node_key TEXT, model TEXT, issuer_id TEXT REFERENCES issuer,
 spec TEXT, qualification TEXT NOT NULL, evidence_id INTEGER REFERENCES evidence,
 FOREIGN KEY(slug,node_key) REFERENCES node, CHECK(issuer_id IS NOT NULL OR model IS NOT NULL));
CREATE TABLE product_family(id TEXT PRIMARY KEY, name TEXT NOT NULL UNIQUE);
CREATE TABLE family_drawing(
 family_id TEXT REFERENCES product_family, slug TEXT REFERENCES drawing, is_root INTEGER NOT NULL CHECK(is_root IN (0,1)),
 PRIMARY KEY(family_id,slug));
CREATE VIEW poc_drawing AS SELECT DISTINCT slug FROM family_drawing;
CREATE TABLE model_series(
 variant_id TEXT PRIMARY KEY, option_id INTEGER NOT NULL UNIQUE REFERENCES card_option, series TEXT NOT NULL, layout_id INTEGER REFERENCES evidence);
CREATE VIEW family_model AS
 SELECT f.name AS family, i.ko AS maker, m.series, c.model, c.spec, m.variant_id, c.slug, e.url, layout.url AS layout_url
 FROM model_series m JOIN card_option c ON c.id=m.option_id JOIN issuer i ON i.id=c.issuer_id
 JOIN family_drawing d ON d.slug=c.slug AND d.is_root JOIN product_family f ON f.id=d.family_id
 JOIN evidence e ON c.evidence_id=e.id LEFT JOIN evidence layout ON layout.id=m.layout_id;
CREATE TABLE supply_reference(
 slug TEXT, node_key TEXT, issuer_id TEXT REFERENCES issuer, kind TEXT, role TEXT, note TEXT, url TEXT,
 FOREIGN KEY(slug,node_key) REFERENCES node);
CREATE TABLE market_record(
 slug TEXT REFERENCES drawing, market TEXT, production_country TEXT, scope TEXT,
 source TEXT, url TEXT, note TEXT, CHECK(market IS NOT NULL OR production_country IS NOT NULL));
CREATE TABLE vessel(
 ship TEXT, hull TEXT, capacity_m3 INTEGER, tanks INTEGER, built TEXT, delivered TEXT,
 containment TEXT, builder TEXT, builder_id TEXT REFERENCES issuer, flag TEXT, source TEXT NOT NULL, url TEXT NOT NULL,
 PRIMARY KEY(ship,builder));
CREATE TABLE service_part(
 slug TEXT, node_key TEXT, diagram_no INTEGER, part_number TEXT NOT NULL, name_en TEXT, source TEXT,
 PRIMARY KEY(slug,node_key), UNIQUE(slug,diagram_no), FOREIGN KEY(slug,node_key) REFERENCES node);
CREATE TABLE service_fastener(slug TEXT REFERENCES drawing, part_number TEXT, description TEXT, url TEXT, PRIMARY KEY(slug,part_number));
CREATE TABLE unresolved(slug TEXT REFERENCES drawing, label TEXT, candidate TEXT, reason TEXT, url TEXT);
CREATE VIEW priority_status AS
 SELECT f.product_group,f.variant,c.slug,c.node_key,n.parent_key,coalesce(p.name,n.label) AS label,n.kind,
 c.has_model,c.has_maker,
 (SELECT count(*) FROM evidence e WHERE (e.slug,e.node_key)=(c.slug,c.node_key)) AS citations,
 (SELECT count(*) FROM supply_reference e WHERE (e.slug,e.node_key)=(c.slug,c.node_key)) AS links,
 c.description FROM focus f JOIN card c USING(slug) JOIN node n USING(slug,node_key)
 LEFT JOIN component_name p USING(slug,node_key);
CREATE VIEW kr_us_research AS
 SELECT e.slug,e.node_key,e.model,e.spec,i.ko,i.country AS company_country,i.basis AS country_basis,
 e.basis,e.source,e.url,e.reason FROM evidence e JOIN issuer i ON i.id=e.issuer_id WHERE i.country IN ('KR','US');
CREATE VIEW fleet AS SELECT v.*,i.ko,i.country AS company_country FROM vessel v LEFT JOIN issuer i ON v.builder_id=i.id;
""")
for family in snapshot['families']:
    db.execute('INSERT INTO product_family VALUES (?,?)',(family['id'],family['name']))
    db.executemany('INSERT INTO family_drawing VALUES (?,?,?)',
        [(family['id'],slug,slug in family['roots']) for slug in family['drawings']])
db.executemany('INSERT INTO focus VALUES (?,?,?)', [
 ('automotive-tesla-model-y','테슬라','모델 Y · 2025 상하이 생산 롱레인지 AWD'),
 ('automotive-hyundai-ioniq5','현대차','아이오닉 5 · 2027 롱레인지 AWD'),
 ('space-starship','스페이스X 스타십','스타십 V3 · 슈퍼 헤비와 상단 우주선'),
 ('ai-dgx-spark','DGX 스파크','파운더스 에디션 · 128 GB / 4 TB'),
 ('ai-mac-studio','맥 스튜디오','2026 M5 Max · 36 GB / 512 GB'),
 ('electronics-phone','스마트폰','갤럭시 S26 · 갤럭시 S25 3종 · 아이폰 18 Pro · 아이폰 16 3종 · 아이폰 듀오 · 갤럭시 Z 플립8 · 갤럭시 Z 폴드8'),
 ('lng-carrier','LNG 운반선','모스형'), ('lng-membrane','LNG 운반선','멤브레인형 · Mark III')])
markets=load('companies.json')
for ident,(en,ko) in load('observations.json')['companies'].items():
    m=markets.get(en,{})
    db.execute('INSERT INTO issuer VALUES (?,?,?,?,?,?)',
               (ident,ko,en,m.get('country'),m.get('countryBasis'),m.get('countrySource')))
    for stock in m.get('listings',[]):
        db.execute('INSERT INTO listing VALUES (?,?,?,?,?,?,?,NULL,?,NULL)',
            (ident,stock['mic'],stock['symbol'],stock['market'],stock['marketCountry'],stock['type'],stock['issuer'],stock['source']))
for card in snapshot['cards']:
    loc = (card['slug'],card['key'])
    models, makers = card['models'],card['makers']
    db.execute('INSERT INTO card VALUES(?,?,?,?,?)',(*loc,card['spec'],bool(models),bool(makers)))
    refs={}
    layouts={}
    for e in card['citations']:
        code = e.get('firm') or None
        number = e.get('name')
        basis = e.get('scope') or e.get('basis')
        if loc[0]=='ai-mac-studio' and code is None and number:
            basis='service' if number!='BR1632A' else 'spec'
        if e.get('vessel'):
            basis='vessel'
        row=db.execute('INSERT INTO evidence VALUES(NULL,?,?,?,?,?,?,?,?,?)',
            (*loc,code,basis,number,e.get('spec'),e['source'],e['url'],e['reason']))
        if e.get('variant') and basis=='structure':
            layouts[e['variant']]=row.lastrowid
        if code or number:
            refs[code,number]=(basis,row.lastrowid)
    for edge in card['edges']:
        db.execute('INSERT INTO supply_reference VALUES(?,?,?,?,?,?,?)',
            (*loc,edge['id'],edge['kind'],edge['role'],edge['note'],edge['url']))
    for choice in models or [{'firm':firm} for firm in makers]:
        code=choice['firm'] or None
        number=choice.get('name')
        qualification,ref=refs.get((code,number),(choice.get('basis','catalogue'),None))
        option=db.execute('INSERT INTO card_option VALUES(NULL,?,?,?,?,?,?,?)',
            (*loc,number,code,choice.get('spec'),qualification,ref))
        if choice.get('series'):
            db.execute('INSERT INTO model_series VALUES (?,?,?,?)',(choice['id'],option.lastrowid,choice['series'],layouts[choice['id']]))
runpy.run_path(str(here/'phone-supply.py'))['install_phone_supply'](db)
for region in load('regions.json'):
    db.execute('INSERT INTO market_record VALUES(:slug,:market,:production,:scope,:source,:url,:note)',region)
for v in load('vessels.json'):
    row=[v.get(k) or None for k in 'ship hull capacity_m3 tank_count built delivery technology builder firm flag source url'.split()]
    db.execute('INSERT INTO vessel VALUES(?,?,?,?,?,?,?,?,?,?,?,?)',row)
mac=load('mac-studio.json')
for p in mac['parts']:
    db.execute('INSERT INTO service_part VALUES(?,?,?,?,?,?)',
        ('ai-mac-studio',snapshot['keys'][str(p['no'])],p['no'],p['number'],p['en'],p['source']))
for x in mac['screws']:
    db.execute('INSERT INTO service_fastener VALUES(?,?,?,?)',('ai-mac-studio',x['number'],x['name'],mac['sources']['macscrews']))
for x in load('deferred-dgx.json'):
    db.execute('INSERT INTO unresolved VALUES(?,?,?,?,?)',('ai-dgx-spark',x['label'],x['model'],x['reason'],x['url']))
assert {r[0] for r in db.execute('SELECT slug FROM focus')} == {r[0] for r in db.execute('SELECT slug FROM family_drawing WHERE is_root')}
assert db.execute('SELECT count(DISTINCT layout_url) FROM family_model WHERE slug=?', ('electronics-phone',)).fetchone()==(len(load('phones.json')),)
assert not db.execute('PRAGMA foreign_key_check').fetchall()
assert db.execute('PRAGMA integrity_check').fetchone()==('ok',)
assert db.execute('SELECT count(*),count(DISTINCT part_number) FROM service_part').fetchone()==(39,36)
assert db.execute('SELECT count(*) FROM card').fetchone()==db.execute('SELECT count(*) FROM node').fetchone()
db.commit()
with sqlite3.connect(out/'WhatsMadeOf.sqlite') as file:
    db.backup(file)
def export(name, headings, sql):
    with (out/(name+'.csv')).open('w',encoding='utf-8-sig',newline='') as f:
        w=csv.writer(f)
        w.writerow(headings.split('|'))
        w.writerows(db.execute(sql))
export('families','제품군|도면|대표 도면 여부','SELECT f.name,d.slug,d.is_root FROM family_drawing d JOIN product_family f ON f.id=d.family_id ORDER BY f.rowid,d.is_root DESC,d.slug')
export('models','제품군|제조사|시리즈|모델|사양|모델 ID|도면|사양 출처|배치 출처','SELECT * FROM family_model')
export('priority','제품군|기준 모델|도면|위치|상위 위치|이름|분류|모델·품번·선명 있음|제조사·사례 있음|검수 근거 수|공급망 참고 수|설명|모델·품번·선명|제조사·비교 사례',
 """SELECT s.*,(SELECT group_concat(model,' / ') FROM card_option a WHERE (a.slug,a.node_key)=(s.slug,s.node_key)),
 (SELECT group_concat(DISTINCT i.ko) FROM card_option a JOIN issuer i ON i.id=a.issuer_id WHERE (a.slug,a.node_key)=(s.slug,s.node_key))
 FROM priority_status s""")
export('evidence','도면|위치|모델·품번·선명|사양|기업|기업 국가|국가 기준|근거 유형|자료|URL|적용 범위',
 """SELECT e.slug,e.node_key,e.model,e.spec,i.ko,i.country,i.basis,e.basis,e.source,e.url,e.reason FROM evidence e
 LEFT JOIN issuer i ON i.id=e.issuer_id ORDER BY CASE i.country WHEN 'KR' THEN 1 WHEN 'US' THEN 2 ELSE 3 END,e.slug,e.node_key""")
export('ships','선명|호선|용량 m³|탱크 수|건조월|인도월|화물창 방식|건조사 원문|건조사 ID|선적국|자료|URL|건조사|기업 국가',
 """SELECT * FROM fleet ORDER BY CASE company_country WHEN 'KR' THEN 1 WHEN 'US' THEN 2 ELSE 3 END,ship""")
export('markets','도면|시장|생산 국가|자료 범위|출처|URL|적용 범위','SELECT * FROM market_record')
print(db.execute('SELECT slug,count(*),sum(has_model),sum(has_maker),sum(has_model OR has_maker),sum(citations>0) FROM priority_status GROUP BY slug').fetchall())
print(db.execute("SELECT count(*),sum(company_country='KR') FROM fleet").fetchone())
print(db.execute('SELECT count(*),sum(has_model OR has_maker),sum(citations>0) FROM priority_status').fetchone())
