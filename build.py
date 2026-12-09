import base64, json, pathlib
root = pathlib.Path(__file__).parent
engine = (root / "engine.html").read_text()
parts = []
for f in sorted((root / "scenes").glob("*.js")):
    parts.append(f"<script>\n/* {f.name} */\n{f.read_text()}\n</script>")
html = engine.replace("<!-- SCENES -->", "\n".join(parts))
man = root / "voice" / "clips" / "manifest.json"
if man.exists():
    html = html.replace("<!-- VOICE -->", "<script>window.VOICE = " + man.read_text().strip() + ";</script>")
music = sorted(p.relative_to(root).as_posix() for p in (root / "music").glob("*.mp3"))
if music:
    html = html.replace("<!-- MUSIC -->", "<script>window.MUSIC = " + json.dumps(music) + ";</script>")
sounds = {p.stem: base64.b64encode(p.read_bytes()).decode() for p in sorted((root / "sounds").glob("*.mp3"))}
if sounds:
    html = html.replace("<!-- SOUNDS -->", "<script>window.SOUNDS = " + json.dumps(sounds) + ";</script>")
(root / "index.html").write_text(html)
print("built index.html with", len(parts), "scene files")
