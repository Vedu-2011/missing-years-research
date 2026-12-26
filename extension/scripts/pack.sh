#!/bin/bash
# Re-exports the lens data from data/live and zips the files Chrome needs into public/lens/missing-years-lens.zip.
# Run from the repo root: bash extension/scripts/pack.sh
set -euo pipefail
node --no-warnings extension/scripts/export-lens-data.ts
mkdir -p public/lens
OUT="$PWD/public/lens/missing-years-lens.zip"
TMP="$(mktemp -d)/missing-years-lens"
mkdir -p "$TMP/src" "$TMP/data" "$TMP/icons"
cp extension/manifest.json "$TMP/"
cp extension/src/lens-core.js extension/src/content.js extension/src/background.js "$TMP/src/"
cp extension/data/*.json "$TMP/data/"
cp extension/icons/*.png "$TMP/icons/"
cp extension/README.md "$TMP/"
rm -f "$OUT"
(cd "$(dirname "$TMP")" && zip -qrX "$OUT" missing-years-lens)
ls -la "$OUT"
