"""Validate the public portfolio and the preserved WhatsMadeOf app separately."""
from pathlib import Path
import sys, re, subprocess, gzip, hashlib, json, math

base = Path(sys.argv[1]).resolve() if len(sys.argv) > 1 else Path(__file__).resolve().parents[1]
files = [p for p in base.rglob('*') if p.is_file() and p.relative_to(base).parts[0] not in {'.git','_tools','_site','.github','README.md','_config.yml'}]
pages, size, compressed, digest = {}, 0, 0, hashlib.sha256()
portfolio = set()
assert not (base/'.nojekyll').exists()
for p in sorted(files):
    name=p.relative_to(base).as_posix()
    assert not p.is_symlink() and not name.startswith('.'),name
    if name.startswith('_portfolio/'):
        # Only this collection is published. Its page names overlap the archived app.
        path = p.relative_to(base / '_portfolio')
        assert re.fullmatch(r'[a-z0-9-]+\.html|assets/[a-z0-9-]+\.(?:css|js|webp|jpg|svg|woff2|pdf|mp4|txt)', path.as_posix()),name
        assert p.stat().st_size > 0,name
        portfolio.add(path.as_posix())
        if p.suffix in {'.html','.css','.js','.svg'}:
            body = p.read_bytes()
            assert not body.startswith(b'---') and b'127.0.0.1:' not in body and b'assets/sage/' not in body,name
        continue
    assert p.suffix in {'.js','.css','.html','.svg','.json','.webp','.jpg','.png','.txt','.woff2','.ico','.mjs','.wasm','.md','.glb','.gif','.xml','.webmanifest'} or name in {'assets/sage/desk/companies.sqlite','assets/sage/desk/hierarchy.sqlite'},name
    body=p.read_bytes()
    if p.suffix=='.html':
        if p.parent!=base:
            front=f'---\nlayout: none\npermalink: /{p.name}\n---\n'.encode()
            assert body.startswith(front),name
            body=body[len(front):]
            if body.startswith(b'{% raw %}'):
                assert body.endswith(b'{% endraw %}'),name
                body=body[len(b'{% raw %}'):-len(b'{% endraw %}')]
            else:
                assert b'{{' not in body and b'{%' not in body,name
        assert p.name not in pages,name
        pages[p.name]=body
        if p.name in ['ai-dgx-spark.html', 'ai-gpu.html', 'ai-superchip.html', 'ai-substrate.html', 'semiconductor-hbm.html', 'semiconductor-hbm4.html', 'semiconductor-cowos.html']:
            for ext in (b'js',b'css'):
                assert body.count(b'assets/sage/supply/explore.'+ext)==1,name
        if name.startswith('products/'):
            assert body.count(b'assets/sage/supply/chain.js')==1,name
            assert body.count(b'assets/sage/supply/chain.css')==1,name
            assert body.count(f'assets/sage/supply/pages/{p.stem}.js'.encode())==1,name
        if p.name=='battery-process.html':
            assert body.count(b'assets/sage/shell.css')==1 and b'<body class="sage-shell">' in body,name
        elif name.startswith('products/'):
            assert body.count(b'assets/sage/product.js')==1,name
            assert b'assets/sage/product.css' in body and b'id="tree"' in body,name
    if name.startswith('assets/sage/') and name.endswith('.js') and '/supply/pages/' not in name or name in ['assets/ai.js','assets/diagram.js','assets/explore.js']:
        subprocess.run(['node','--check',str(p)],check=True)
    assert b'whatsmadeof.vercel.app' not in body and b'127.0.0.1:' not in body,name
    size+=len(body)
    compressed+=len(gzip.compress(body,compresslevel=5))
    digest.update(name.encode()+b'\0'+hashlib.sha256(body).digest())
desk = base/'assets/sage/desk'
snapshot = json.loads((desk/'movers.json').read_text())
markets = json.loads((desk/'company-markets.json').read_text())['companies']
assert snapshot['sessions']==5 and snapshot['minPct']==10
assert 0 < snapshot['eligible']*.9 <= snapshot['checked'] <= snapshot['eligible']
assert len(snapshot['movers']) <= snapshot['checked']
seen = set()
for m in snapshot['movers']:
    listing = m['mic'], m['symbol']
    assert listing not in seen and any((x['mic'],x['symbol'])==listing and x['type']=='common'
                 for x in markets[m['id']]['listings']), listing
    seen.add(listing)
    assert m['from'] < m['asOf'] and snapshot['firstClose'] <= m['asOf'] <= snapshot['lastClose']
    assert m['pct'] >= snapshot['minPct'] and math.isfinite(m['dayPct'])
    series = m['series']
    assert len(series)==6 and series[0]==0 and all(math.isfinite(x) and x>-100 for x in series)
    assert abs(series[-1]-m['pct'])<.000051
    assert abs(100*(series[-1]-series[-2])/(100+series[-2])-m['dayPct'])<.001
print('Home',len(seen),'movers from',snapshot['checked'],'listings')
brands = desk/'brands'
logos = json.loads((brands/'index.json').read_text())
credits = json.loads((brands/'credits.json').read_text())['images']
index = json.loads((base/'assets/sage/supply/index.js').read_text().removeprefix('export default ').strip().rstrip(';'))
assert set(logos)==set(credits) and set(logos)<=set(index['companies'])
assert set(logos.values())=={p.name for p in brands.glob('*.png')}
kinds = json.loads((brands/'kinds.json').read_text())
assert set(kinds) == set(logos.values())
assert set(kinds.values()) <= {'word','edge','white','mark','low','full'}
for code, filename in logos.items():
    assert credits[code]['name'] == index['companies'][code][0], code
    assert (brands/filename).read_bytes().startswith(b'\x89PNG\r\n\x1a\n'), filename
assert {p.stem for p in base.glob('products/*/*.html')}==set(index['products'])
for slug in [*index['products'],'supply']:
    html=pages[slug+'.html']
    assert html.count(b'assets/sage/desk/entry.js')==1 and b'assets/sage/desk/entry.js' in html.split(b'</head>')[0], slug
shell = (desk/'shell.js').read_text()
assert 'id="tree"' in shell and 'id="list"' not in shell and 'id="mode"' not in shell
assert b'sage/desk/app.js' in (base/'assets/explore.js').read_bytes()
print('Desk',len(index['products']),'routes,',len(logos),'of',len(index['companies']),'company marks')
for page,body in pages.items():
    for link in re.findall(rb'(?:src|href)="([a-zA-Z0-9_./-]+)(?:[#?][^"]*)?"',body):
        key=link.decode()
        if key in {'/','.'}: continue
        if key.endswith('.html'): assert key in pages,(page,key)
        elif key.startswith(('assets/','vendor/')): assert (base/key).is_file(),(page,key)
assert b'#sage/starship' in pages['index.html'] and b'sage/board.js' in pages['explore.html']
assert b'id="industryMap"' in pages['explore.html'] and b'id="industryLink"' in pages['explore.html']
board = (base/'assets/sage/board.js').read_bytes()
assert b'data-show="relations"' in board and b'data-show="firms"' in board
assert b'sage/panel.js' in pages['explore.html'] and b'sage/panel.css' in pages['explore.html']
assert not re.search(rb'href="[^"]*\.html(?:[?#]|")', board)
if base == Path(__file__).resolve().parents[1]:
    subprocess.run(['node', str(Path(__file__).with_name('build-product.mjs')), 'starlink', '--check-data'], check=True)
    subprocess.run(['node', str(Path(__file__).with_name('build-product.mjs')), 'mac-studio', '--check-data'], check=True)
    subprocess.run(['node', str(Path(__file__).with_name('evidence')/'build.mjs'), '--check'], check=True)
    subprocess.run([sys.executable, str(Path(__file__).with_name('evidence')/'phone-supply.py'), '--check'], check=True)
subprocess.run(['node', str(Path(__file__).with_name('check_poc.mjs')), str(base)], check=True)
subprocess.run(['node', str(Path(__file__).with_name('check_phones.mjs')), str(base)], check=True)
subprocess.run(['node', str(Path(__file__).with_name('check_industry.mjs')),str(base)],check=True)
subprocess.run([sys.executable, str(Path(__file__).with_name('check_supply.py')),str(base)],check=True)
subprocess.run([sys.executable, str(Path(__file__).with_name('check_sage.py')), str(base)], check=True)
subprocess.run([sys.executable, str(Path(__file__).with_name('hierarchy')/'build.py'), str(base), '--check'], check=True)
subprocess.run(['node', str(Path(__file__).with_name('check_structures.mjs')), str(base)], check=True)
subprocess.run(['node', str(Path(__file__).with_name('check_drawing_path.mjs')), str(base)], check=True)
subprocess.run(['node', str(Path(__file__).with_name('check_memory_art.mjs')), str(base)], check=True)
subprocess.run(['node', str(Path(__file__).with_name('check_solids.mjs')), str(base)], check=True)
subprocess.run([sys.executable, str(Path(__file__).with_name('company_db.py')), str(base), '--check'], check=True)
subprocess.run(['node', str(Path(__file__).with_name('check_company_names.mjs')), str(base)], check=True)
assert {'index.html','en.html','404.html','assets/folio.css','assets/marco-you-ko.pdf','assets/marco-you-en.pdf'} <= portfolio
print('Portfolio files',len(portfolio))
print('Archived pages',len(pages),'archived files',len(files)-len(portfolio),'bytes',size,'gzip',compressed,'sha256',digest.hexdigest())
