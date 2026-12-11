"""Inline rules.js, scoring.js and app.js into one self-contained HTML file."""
import pathlib, sys

src = pathlib.Path(__file__).parent / "src"
out = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else pathlib.Path(__file__).parent / "dist" / "index.html")
html = (src / "index.html").read_text()
for name in ["rules.js", "occupations.js", "scoring.js", "app.js"]:
    tag = f'<script src="{name}"></script>'
    assert tag in html, tag
    html = html.replace(tag, "<script>\n" + (src / name).read_text() + "\n</script>")
out.parent.mkdir(parents=True, exist_ok=True)
out.write_text(html)
print("wrote", out, len(html), "bytes")
