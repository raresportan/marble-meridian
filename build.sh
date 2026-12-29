#!/bin/sh
set -eu
cd "$(dirname "$0")"
app="Marble Meridian.app"
if [ "${1:-}" = test ]; then app=Trial.app; fi
dir="$app/Contents"
mkdir -p "$dir/MacOS" "$dir/Resources"
cp src/Info.plist "$dir/"
cp src/*.html src/*.jpg node_modules/three/LICENSE "$dir/Resources/"
if [ -f src/MarbleMeridian.icns ];then cp src/MarbleMeridian.icns "$dir/Resources/";fi
entry=src/game.js
if [ "$app" = Trial.app ];then
 entry=src/trial.js
 cat src/game.js shot.js > "$entry"
fi
node_modules/.bin/esbuild "$entry" --bundle --minify --outfile="$dir/Resources/game.js"
python3 - "$dir/Resources" <<PY
import sys,pathlib,base64,json,shutil
d=pathlib.Path(sys.argv[1]);p=d/"game.js"
css=''
for family,alias,variant in [('cormorant-garamond','DisplayFace','700-normal'),('josefin-sans','SmallCaps','600-normal'),('alegreya','ScriptFace','500-italic')]:
    folder=pathlib.Path('node_modules/@fontsource')/family
    raw=(folder/'files'/f'{family}-latin-{variant}.woff2').read_bytes()
    css+='@font-face{font-family:'+alias+';src:url(data:font/woff2;base64,'+base64.b64encode(raw).decode()+') format("woff2")}'
    shutil.copyfile(folder/'LICENSE',d/(family+'-LICENSE.txt'))
html=d/'meridian.html'
html.write_text(html.read_text().replace('<style>', '<style>'+css))
p.write_text("window.art="+json.dumps({f.name:"data:image/jpeg;base64,"+base64.b64encode(f.read_bytes()).decode() for f in d.glob("*.jpg")})+";"+p.read_text())
PY
if [ "$app" = Trial.app ]; then
 if [ ! -f "$dir/MacOS/MarbleMeridian" ] || [ src/main.swift -nt "$dir/MacOS/MarbleMeridian" ]; then swiftc -D TEST -module-cache-path "${TMPDIR:-/tmp}/MarbleMeridianModules" src/main.swift -o "$dir/MacOS/MarbleMeridian";fi
else
 swiftc -O -module-cache-path "${TMPDIR:-/tmp}/MarbleMeridianModules" src/main.swift -o "$dir/MacOS/MarbleMeridian"
fi
python3 - "$dir/Resources" <<PY
import pathlib,sys
d=pathlib.Path(sys.argv[1]);p=d/"meridian.html";p.write_text(p.read_text().replace('src="game.js">',">"+(d/"game.js").read_text()))
PY
codesign --force --sign - "$app"
codesign --verify --strict --deep "$app"
if [ "$app" = Trial.app ]; then "$dir/MacOS/MarbleMeridian";fi
