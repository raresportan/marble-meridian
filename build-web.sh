#!/bin/sh
set -eu
cd "$(dirname "$0")"

output=${1:-dist}
mkdir -p "$output"
cp src/*.jpg web/loading.js "$output/"
cp node_modules/three/LICENSE "$output/Three-LICENSE.txt"
python3 web/build-page.py "$output"
node_modules/.bin/esbuild src/game.js --bundle --minify --outfile="$output/game.js"
python3 web/build-offline.py "$output"
