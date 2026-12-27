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
    for index, frame in enumerate(model['frames']):
        drawn = {piece[0] for piece in frame}
        # The closed projection can hide internal parts.
        assert drawn and drawn <= keys and (index or drawn == keys), (slug, drawn ^ keys)
        for key, i, *coords in frame:
            assert 0 <= i < len(model['shapes']) and len(coords) == 6 and all(map(math.isfinite, coords)), (slug, key)
    if slug == 'automotive-tesla-model-s':
        # Closed panels can conceal other parts. Every leaf must still
        # provide a complete standalone diagram for direct navigation.
        assert set(model['solo']) == keys
        for key, row in model['solo'].items():
            name, i, *coords = row
            assert name == key and 0 <= i < len(model['shapes']) and model['shapes'][i]
            assert len(coords) == 6 and all(map(math.isfinite, coords)) and min(coords[-2:]) > 0
    for fragment in [model['defs'], *model['shapes']]:
        assert not re.search(r'<(?:script|foreignObject|image|a)\b|\son[a-z]+=|href="(?!#)|url\((?!#)', fragment, re.I), slug
    parts += len(keys)
print('Sage', len(drawings), 'projected models,', parts, 'parts, plus Starship and battery process')
