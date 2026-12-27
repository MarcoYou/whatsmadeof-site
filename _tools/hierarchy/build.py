"""Rebuild the SQLite catalogue and the lightweight static lookups together."""
import argparse
import csv
import json
import sqlite3
from collections import defaultdict
from graphlib import TopologicalSorter
from pathlib import Path

source = Path(__file__).resolve().parent
categories = dict(finished='완제품', system='시스템', module='모듈', component='부품',
                  material='소재', equipment='생산·검사 장비', facility='설비·인프라', process='공정')
ko = {'synthetic-leather':'인조 가죽','lithium-metal':'금속 리튬','silica-alumina-fiber':'실리카·알루미나 섬유',
      'uhss':'초고장력강','silica-sand':'규사','seat-foam':'시트 폼','manganese-dioxide':'이산화망간','silicon-steel':'전기강판'}


def rows(suffix, width):
    for name in sorted(source.glob('*'+suffix+'.tsv')):
        with name.open(encoding='utf8') as file:
            for num, row in enumerate(csv.reader(file, delimiter='\t', quoting=csv.QUOTE_NONE),1):
                if len(row)!=width or any(not v.strip() or v!=v.strip() for v in row):
                    raise ValueError(f'{name}:{num} invalid row {row}')
                yield row


def read_js(file, prefix='export default '):
    text = file.read_text(encoding='utf8').strip()
    assert text.startswith(prefix),file
    return json.loads(text[len(prefix):].rstrip(';'))


def compile_db(assets):
    db=sqlite3.connect(':memory:')
    db.executescript((source/'schema.sql').read_text())
    db.execute('PRAGMA defer_foreign_keys=ON')
    db.executemany('INSERT INTO category VALUES (?,?)',categories.items())
    catalog=read_js(assets/'supply/index.js')['products']
    industry=read_js(assets/'industry-data.js')
    assert set(catalog)==set(industry['pages'])|{'battery-process'}
    types={}
    for slug,kind,extra,reason in rows('-types',4):
        labels=[kind]+([] if extra=='-' else extra.split(','))
        assert slug not in types and (kind=='process')==(slug=='battery-process'),slug
        title,sector,_=catalog[slug]
        db.execute('INSERT INTO drawing VALUES (?,?,?,?)',(slug,title,sector,reason))
        for i,code in enumerate(labels):
            db.execute('INSERT INTO membership VALUES (?,?,?)',(slug,code,int(i==0)))
        types[slug]=labels
    assert set(catalog)==set(types),set(catalog)^set(types)
    materials={}
    by_family=defaultdict(list)
    by_material=defaultdict(list)
    direct=defaultdict(list)
    def add_material(slug,key,mid,label,basis,quote):
        name=ko.get(mid,industry['materials'].get(mid,label))
        if mid not in materials:
            db.execute('INSERT INTO material VALUES (?,?)',(mid,name))
            materials[mid]=name
        db.execute('INSERT INTO composition VALUES (?,?,?,?,?)',(slug,key,mid,basis,quote))
        by_material[mid].append(slug+'/'+key)
    for slug in sorted(catalog):
        body=read_js(assets/'supply/pages'/f'{slug}.js','window.WMChain=')
        nodes=body['page']['nodes']
        assert body['slug']==slug and set(nodes)=={r[0] for r in catalog[slug][2]},slug
        # Only selectable drawing nodes have coordinates. Some legacy pages
        # append unselectable callouts after these rows. Never fabricate keys.
        fields=iter(industry['pages'].get(slug,[]))
        for key,node in nodes.items():
            addr=slug+'/'+key
            leaf='-' in key
            parent=key.split('-')[0] if leaf else None if key=='root' else 'root'
            parts=node['parts']
            if leaf:
                _,label,ids,*_=next(fields)
                assert label==node['name'],addr
                for token in ids:
                    if token.startswith('material/'):
                        mid=token.split('/')[1]
                        add_material(slug,key,mid,industry['materials'][mid],'direct',label)
                        direct[addr].append(mid)
                assert parts or direct.get(addr),addr
            kind=('root' if key=='root' else 'step' if slug=='battery-process' else
                  'group' if not leaf else 'part' if parts else 'material')
            db.execute('INSERT INTO node VALUES (?,?,?,?,?)',(slug,key,parent,node['name'],kind))
            for part in parts:
                db.execute('INSERT OR IGNORE INTO part_family VALUES (?,?)',
                           (part,industry['parts'].get(part,node['name'])))
                db.execute('INSERT INTO occurrence VALUES (?,?,?)',(slug,key,part))
                by_family[part].append(addr)
            for m in node['materials']:
                add_material(slug,key,m['id'],m['name'],m['basis'],m['quote'])
        assert all(row[0]=='상세도' for row in fields),slug
    references=[]
    for row in [*rows('memory',6),*rows('-edges',6)]:
        try:
            db.execute('INSERT INTO reference VALUES (?,?,?,?,?,?)',row)
        except sqlite3.IntegrityError as e:
            raise ValueError(row) from e
        references.append(row)
    # Only downward relations participate. Reverse and peer lookups are
    # derived, never inserted as children.
    graph=TopologicalSorter()
    for src,key,dst,target,_ in db.execute('SELECT * FROM steps'):
        graph.add((dst,target),(src,key))
    graph.prepare()
    assert not db.execute('PRAGMA foreign_key_check').fetchall()
    db.commit()
    def shared(index):
        return {k:list(dict.fromkeys(v)) for k,v in index.items() if len({i.split('/')[0] for i in v})>1}
    data=dict(categories=categories,types=types,references=references,materials=materials,
              descriptions=dict(db.execute("SELECT slug,rationale FROM drawing ORDER BY slug")),
              direct=direct,parts=shared(by_family),uses=shared(by_material))
    return db,'export default '+json.dumps(data,ensure_ascii=False,separators=(',',':'))+';\n'


def main():
    ap=argparse.ArgumentParser()
    ap.add_argument('root',type=Path,nargs='?',default=source.parents[1])
    ap.add_argument('--check',action='store_true')
    args=ap.parse_args()
    assets=args.root.resolve()/'assets/sage'
    desk=assets/'desk'
    target=desk/'hierarchy.sqlite'
    web=desk/'hierarchy-data.js'
    db,text=compile_db(assets)
    if args.check:
        assert web.read_text(encoding='utf8')==text,'stale web hierarchy'
        with sqlite3.connect(target.as_uri()+'?mode=ro',uri=True) as stored:
            assert stored.execute('PRAGMA integrity_check').fetchone()==('ok',)
            assert stored.execute('PRAGMA user_version').fetchone()==(1,)
            assert list(stored.iterdump())==list(db.iterdump()),'stale hierarchy database'
    else:
        web.write_text(text,encoding='utf8')
        with sqlite3.connect(target) as stored:
            db.backup(stored)
    for table in ['drawing','membership','node','occurrence','part_family','composition','material','reference','shared_parts']:
        print(table,db.execute('SELECT count(*) FROM '+table).fetchone()[0],end='  ')
    print()

if __name__=='__main__':
    main()
