"""Apply after a clean export. Keep diagram data, SVG painters and permalinks intact."""
from pathlib import Path
import sys

root = Path(sys.argv[1]) if len(sys.argv)>1 else Path(__file__).resolve().parent.parent
hook = 'function renderTree(){'
bridge = '\n window.wmoParts ||= {LAYERS,state,select};'
include = '''<link rel="stylesheet" href="assets/sage/product.css">
<script defer src="assets/sage/parts-view.js"></script>
<script defer src="assets/sage/product.js"></script>'''
def connect(text):
    if bridge not in text and hook in text:
        assert text.count(hook)==1
        text = text.replace(hook,hook+bridge)
    return text

for js in ['ai.js','diagram.js']:
    p=root/'assets'/js
    p.write_text(connect(p.read_text()))
files=list((root/'products').glob('*/*.html')) if (root/'products').is_dir() else list(root.glob('*.html'))
for p in files:
    text = p.read_text()
    if 'id="tree"' not in text or 'class="side left"' not in text:
        continue
    text = connect(text)
    if 'assets/sage/product.js' not in text:
        assert text.count('</head>')==1,p.name
        text=text.replace('</head>',include+'\n</head>')
    p.write_text(text)
