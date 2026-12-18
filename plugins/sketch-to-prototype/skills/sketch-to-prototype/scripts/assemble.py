"""Assemble a self-contained HTML review using a prebundled app, local CSS and review tools."""
import argparse,re
from pathlib import Path
p=argparse.ArgumentParser(description=__doc__)
p.add_argument('bundle',type=Path,help='Trusted, self-contained browser JS bundle that mounts in #app')
p.add_argument('output',type=Path)
p.add_argument('--version',required=True)
p.add_argument('--styles',type=Path,nargs='+',help='Ordered local CSS files in place of study styles')
args=p.parse_args()
assets=Path(__file__).resolve().parents[1]/'assets'
if not re.fullmatch(r'[A-Za-z0-9._-]+',args.version): p.error('Invalid version label')
css='\n'.join(f.read_text() for f in (args.styles or [assets/'study.css',assets/'fidelity.css']))
app=args.bundle.read_text()
tools=(assets/'review.js').read_text()
if '</script' in (app+tools).lower() or '</style' in css.lower(): p.error('Escape closing tags in source before embedding')
doc=f'''<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Prototype · {args.version}</title><style>{css}</style><body data-version="{args.version}"><div id="app"></div><script>{app}</script><script>{tools}</script></body></html>'''
args.output.write_text(doc)
