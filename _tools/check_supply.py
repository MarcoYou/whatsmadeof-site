"""Check the published diagram, directory, thumbnails, claims and deep links as a unit."""
from pathlib import Path
from urllib.parse import urlparse
import json
import re
import sys

site = Path(sys.argv[1]).resolve() if len(sys.argv) > 1 else Path(__file__).resolve().parents[1]
assets = site / 'assets/sage/supply'
products = {p.stem for p in (site/'products').glob('*/*.html')}
assert (site/'supply.html').exists()
assert products == {p.stem for p in (assets/'pages').glob('*.js')}
assert products == {p.stem for p in (assets/'thumbs').glob('*.webp')}

def read(p, prefix):
    text = p.read_text().strip()
    assert text.startswith(prefix) and text.endswith(';'), p
    return json.loads(text[len(prefix):-1])

index = read(assets/'index.js', 'export default ')
assert set(index) == {'products', 'companies'}
assert set(index['products']) == products
pages = {s: read(assets/'pages'/f'{s}.js', 'window.WMChain=') for s in products}
nodes = claims = leaves = linked = stages = 0
companies = set()
for slug, obj in pages.items():
    assert obj['slug'] == slug
    page = obj['page']
    parts = page['nodes']
    title, sector, rows = index['products'][slug]
    assert title == page['title'] and sector == page['sector']
    assert list(parts) == [r[0] for r in rows]
    assert parts['root']['edges'], slug
    assert (assets/'thumbs'/f'{slug}.webp').read_bytes()[8:12] == b'WEBP'
    covered = False
    for key, name, materials, roles in rows:
        item = parts[key]
        assert name == item['name'] and materials == [m['name'] for m in item['materials']]
        assert roles == [[e['id'],e['kind'],e['role']] for e in item['edges']]
        assert re.fullmatch(r'root|L\d+(-\d+)?', key)
        if '-' in key:
            assert key.partition('-')[0] in parts
            leaves += 1
            linked += bool(roles)
        if slug == 'battery-process' and key != 'root':
            stages += 1
            assert roles
        covered |= bool(roles) and ('-' in key or slug == 'battery-process')
        nodes += 1
        for other in item['links']:
            assert obj['titles'][other] == index['products'][other][0]
        for peer in item.get('peers', []):
            assert peer['key'] in pages[peer['slug']]['page']['nodes']
        for edge in item['edges']:
            claims += 1
            assert set(edge) == {'id','kind','role','note','url'} and all(edge.values())
            code = edge['id']
            assert re.fullmatch(r'[a-zA-Z0-9-]+',code)
            company = obj['companies'][code]
            assert index['companies'][code] == [company['name'],company['code']]
            companies.add(code)
            if edge['kind'] == '도감 예시':
                assert edge['url'] in {p+'.html' for p in products}
            else:
                u = urlparse(edge['url'])
                assert u.scheme in ('https','http') and u.hostname
    assert covered, slug
assert companies == set(index['companies'])
print(f'Supply map {len(products)} pages, {nodes} nodes, {linked}/{leaves} parts with evidence, '
      f'{stages} process steps, {len(companies)} entities, {claims} roles')
