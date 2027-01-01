"""Check the public Sage drawings against the supply directory without browser dependencies."""
import base64
import gzip
import json
import math
from pathlib import Path
import re
import subprocess
import sys

site = Path(sys.argv[1])
assets = site / 'assets/sage'
for mod in ['board', 'catalogue', 'panel', 'places', 'parts-view', 'supply/chain', 'supply/directory']:
    subprocess.run(['node', '--check', str(assets/(mod+'.js'))], check=True)

drawings = {f.stem: f for f in (assets/'models').glob('*.json')}
pages = {f.stem for f in (assets/'supply/pages').glob('*.js')}
assert set(drawings) == pages - {'space-starship', 'battery-process'}
parts = 0
for slug, path in drawings.items():
    js = (assets/'supply/pages'/(slug+'.js')).read_text(encoding='utf-8')
    data = json.loads(js.split('=', 1)[1].strip().rstrip(';'))
    keys = {k for k in data['page']['nodes'] if '-' in k}
    model = json.loads(path.read_bytes())
    if 'gzip' in model:
        model = json.loads(gzip.decompress(base64.b64decode(model['gzip'], validate=True)))
    assert len(model['frames']) == 2
    assert model['frames'][0] != model['frames'][1], (slug, 'no layer travel')
    views = [*model['frames']]
    if 'exterior' in model:
        assert model['exterior'] != model.get('partial', model['frames'][1]), (slug, 'duplicate exterior')
        views.append(model['exterior'])
    if 'partial' in model:
        assert 'exterior' in model
        views.append(model['partial'])
    for field in ('outerMesh', 'partialMesh'):
        for key, offset, *shapes in model.get(field, []):
            assert key in keys and len(offset) == 3 and all(map(math.isfinite, offset)), (slug, key)
            assert shapes, (slug, key)
            for kind, color, *values in shapes:
                assert kind in ('p', 'l', 's', 'c', 'b') and all(map(math.isfinite, values)), (slug, key)
    for key, delta in model.get('panelOffsets', {}).items():
        assert key in keys and len(delta) == 3 and all(map(math.isfinite, delta)), (slug, key)
    assert set(model.get('replacePanels', [])) <= keys, slug
    for index, frame in enumerate(views):
        drawn = {piece[0] for piece in frame}
        # The closed projection can hide internal parts.
        assert drawn and drawn <= keys and (index or drawn == keys), (slug, drawn ^ keys)
        for key, i, *rest in frame:
            # A regrouped drawing keeps the former layer of a piece as a ninth value.
            coords, layer = rest[:6], rest[6:]
            assert not layer or model['together'] and len(layer) == 1 and re.fullmatch(r'L\d+-\d+', layer[0]), (slug, key)
            assert 0 <= i < len(model['shapes']) and len(coords) == 6 and all(map(math.isfinite, coords)), (slug, key)
    if slug in {'lng-carrier', 'lng-membrane', 'port-ship'}:
        assert model['sectionName'] == '화물창' and model['solidShell'] is True, slug
        assert len(model['exterior']) == 1 and len(model['outerMesh']) == 1, slug
        key, shape = model['exterior'][0][:2]
        assert f'data-vessel="{slug}"' in model['shapes'][shape]
        assert model['outerMesh'][0][0] == key
        assert all(shape != row[1] for frame in model['frames'] for row in frame), slug
    if slug in {'automotive-tesla-model-s', 'automotive-hyundai-ioniq5', 'lng-samsung-174k'}:
        # Closed panels can conceal other parts. Every leaf must still
        # provide a complete standalone diagram for direct navigation.
        assert {k for k in model['solo'] if '-' in k} == keys
        for key, row in ((k, r) for k, rows in model['solo'].items() if '-' in k for r in rows):
            name, i, *coords = row[:8]
            assert name == key and 0 <= i < len(model['shapes']) and model['shapes'][i]
            assert len(coords) == 6 and all(map(math.isfinite, coords)) and min(coords[-2:]) > 0
    for fragment in [model['defs'], *model['shapes']]:
        assert not re.search(r'<(?:script|foreignObject|image|a)\b|\son[a-z]+=|href="(?!#)|url\((?!#)', fragment, re.I), slug
    parts += len(keys)
print('Sage', len(drawings), 'projected models,', parts, 'parts, plus Starship and battery process')

# Make a missing illustration or an outdated pin fail the Pages check.
illustrations = site / 'assets/scenes'
anchors = json.loads((illustrations/'anchors.js').read_text().split('const sceneAtlas = ',1)[1])
scene_source = (site/'assets/explore.js').read_text().split('const themes={',1)[1].split('for(const [id,key]',1)[0]
locations = {name: set(re.findall(r"\['(\w+)',-?\d", title))
             for name, title in re.findall(r"^ (\w+):(\[.*)$", scene_source, re.M)}
assert len(locations) == 17 and sum(map(len,locations.values())) == 90
assert set(anchors) == set(locations) | {'membrane'}
for name, positions in anchors.items():
    assert positions.keys() == locations['lng' if name == 'membrane' else name], name
    assert all(0 < x < 100 and 0 < y < 100 for x,y in positions.values()), name
    raw = (illustrations/(name+'.webp')).read_bytes()
    assert raw[:4] == b'RIFF' and raw[8:16] == b'WEBPVP8X' and raw[20] & 16, name
    dims = tuple(int.from_bytes(raw[n:n+3], 'little')+1 for n in [24,27])
    assert dims == (1440,950), (name,dims)
print('Scenes',len(locations),'plus LNG variant,',sum(map(len,locations.values())),'locations')
