from pathlib import Path
import shutil
import sys


FONTS = (
    ("cormorant-garamond", "DisplayFace", "700-normal"),
    ("josefin-sans", "SmallCaps", "600-normal"),
    ("alegreya", "ScriptFace", "500-italic"),
)


def display_fonts(output):
    directory = output / "fonts"
    directory.mkdir(exist_ok=True)
    rules = []
    for family, alias, variant in FONTS:
        package = Path("node_modules/@fontsource") / family
        filename = f"{family}-latin-{variant}.woff2"
        shutil.copyfile(package / "files" / filename, directory / filename)
        shutil.copyfile(package / "LICENSE", directory / f"{family}-LICENSE.txt")
        rules.append(f'@font-face{{font-family:{alias};src:url("fonts/{filename}") format("woff2")}}')
    return "\n".join(rules)


output = Path(sys.argv[1])
html = Path("src/meridian.html").read_text(encoding="utf-8")
html = html.replace("<style>", "<style>\n" + display_fonts(output) + "\n", 1)
loading = Path("web/loading.html").read_text(encoding="utf-8")
html = html.replace("<!-- browser-loading-screen -->", loading, 1)
html = html.replace('<script src="game.js"></script>', "", 1)
(output / "index.html").write_text(html, encoding="utf-8")
