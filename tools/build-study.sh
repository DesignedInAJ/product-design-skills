#!/usr/bin/env bash
# Rebuild assets/study.html from assets/Example.jsx, study.css, fidelity.css and review.js.
# Dependencies are pinned so an unchanged source rebuilds byte-for-byte.
# Usage: tools/build-study.sh [version-label]   (default: example-study-v01)
set -euo pipefail

ROOT=$(cd "$(dirname "$0")/.." && pwd)
SKILL="$ROOT/plugins/sketch-to-prototype/skills/sketch-to-prototype"
LABEL=${1:-example-study-v01}
WORK=$(mktemp -d)
trap 'rm -rf "$WORK"' EXIT

cp "$SKILL/assets/Example.jsx" "$WORK/"
cd "$WORK"
npm init -y >/dev/null
npm install --silent --no-audit --no-fund --save-exact \
  react@19.3.1 react-dom@19.3.1 \
  @ui-sdk/react@0.1.0-beta.25 @ui-sdk/core@0.1.0-beta.25 \
  esbuild@0.28.2
npx esbuild Example.jsx --bundle --format=iife --minify --jsx=transform \
  --define:process.env.NODE_ENV='"production"' --log-level=warning --outfile=app.js
python3 -I "$SKILL/scripts/assemble.py" app.js "$SKILL/assets/study.html" --version "$LABEL"
echo "rebuilt ${SKILL#"$ROOT"/}/assets/study.html ($LABEL)"
