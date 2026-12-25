#!/bin/bash
# Construit l'appli : src/*.js + src/style.css  ->  src/index.html  ->  app.html (servi par Vercel)
set -e
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
bash "$ROOT/src/build.sh" >/dev/null
python3 "$ROOT/scripts/assemble.py" "$ROOT"
node -e "const s=require('fs').readFileSync('$ROOT/src/index.html','utf8');const m=s.match(/<script>([\s\S]*)<\/script><\/body>/);new Function(m[1]);console.log('syntaxe JS ok')"
