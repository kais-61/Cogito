#!/usr/bin/env python3
"""Assemble app.html (appli servie par Vercel) à partir de src/index.html + src/shim.html."""
import sys, os
root = sys.argv[1] if len(sys.argv) > 1 else os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
head = '\n'.join(['<link rel="manifest" href="/manifest.webmanifest">','<link rel="apple-touch-icon" href="/apple-touch-icon.png">','<link rel="icon" type="image/png" href="/icon-192.png">','<meta name="theme-color" content="#140B3A">','<meta name="apple-mobile-web-app-capable" content="yes">','<meta name="mobile-web-app-capable" content="yes">','<meta name="apple-mobile-web-app-title" content="Cogito">','<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">'])
src = open(os.path.join(root, 'src/index.html'), encoding='utf-8').read().replace('/.netlify/functions/', '/api/')
shim = open(os.path.join(root, 'src/shim.html'), encoding='utf-8').read().replace('/.netlify/functions/', '/api/')
src = src.replace('<title>Cogito</title>', '<title>Cogito</title>\n' + head, 1)
m = '<main id="app"></main>'
assert m in src
src = src.replace(m, m + '\n' + shim, 1)
open(os.path.join(root, 'app.html'), 'w', encoding='utf-8').write(src)
print('app.html', len(src))
