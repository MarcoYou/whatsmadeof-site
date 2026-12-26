"""Apply after a clean export. Keep diagram data, SVG painters and permalinks intact."""
from pathlib import Path
import sys

root = Path(sys.argv[1]) if len(sys.argv)>1 else Path(__file__).resolve().parent.parent
hook = 'function renderTree(){'
bridge = '\n window.wmoParts ||= {LAYERS,state,select};'
include = '''<link rel="stylesheet" href="assets/sage/product.css">
<script defer src="assets/sage/parts-view.js"></script>
<script defer src="assets/sage/product.js"></script>'''
supply_pages = ['ai-dgx-spark.html', 'ai-gpu.html', 'ai-superchip.html', 'ai-substrate.html', 'semiconductor-hbm.html', 'semiconductor-hbm4.html', 'semiconductor-cowos.html']
supply_links = '''<link rel="stylesheet" href="assets/sage/supply/explore.css">
<script defer src="assets/sage/supply/explore.js"></script>'''
def chain_tags(slug):
    return f"""<link rel="stylesheet" href="assets/sage/supply/chain.css">
<script defer src="assets/sage/supply/pages/{slug}.js"></script>
<script defer src="assets/sage/supply/chain.js"></script>"""
def with_chain(text,slug):
    if 'assets/sage/supply/chain.js' in text:return text
    if not (root/'assets/sage/supply/pages'/(slug+'.js')).is_file():raise ValueError('Missing supply data for '+slug)
    return text.replace('</head>',chain_tags(slug)+'\n</head>')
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
    if p.name == 'battery-process.html':
        if 'assets/sage/shell.css' not in text:
            assert text.count('</head>') == 1 and text.count('<body>') == 1, p.name
            theme = ('<link rel="stylesheet" href="assets/sage/shell.css">\n'
                     '<script>try{document.documentElement.dataset.theme=localStorage.getItem("pxTheme")||'
                     '(matchMedia("(prefers-color-scheme:dark)").matches?"dark":"light")}catch{}</script>\n')
            text = text.replace('</head>', theme+'</head>').replace('<body>', '<body class="sage-shell">')
        p.write_text(with_chain(text,p.stem))
        continue
    if 'id="tree"' not in text or 'class="side left"' not in text:
        continue
    text = connect(text)
    if 'assets/sage/product.js' not in text:
        assert text.count('</head>')==1,p.name
        text=text.replace('</head>',include+'\n</head>')
    if p.name in supply_pages and 'assets/sage/supply/explore.js' not in text:
        text=text.replace('</head>',supply_links+'\n</head>')
    p.write_text(with_chain(text,p.stem))

# Keep both old entry URLs and links that specify a supplier or a part.
entry = '<script src="assets/sage/desk/entry.js"></script>'
charset = '<meta charset="utf-8">'
if (root/'assets/sage/desk/entry.js').is_file():
    for p in [*files,root/'supply.html']:
        if not p.exists() or p.name != 'supply.html' and not (root/'assets/sage/supply/pages'/f'{p.stem}.js').exists():
            continue
        text = p.read_text()
        if entry not in text:
            assert text.count(charset) == 1, p.name
            p.write_text(text.replace(charset,charset+'\n'+entry,1))
