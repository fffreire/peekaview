# Contributing

Thanks for helping. Because peekaview is made for babies, every pull request is reviewed and approved by the maintainer before it merges, to keep it safe and free of tracking.

## Add a scene

1. Read `CONTRACT.md` (scene API and visual rules) and `LOOKS.md` (colours per scene). Add your scene's look to `LOOKS.md`.
2. Write the scene in a file in `scenes/`.
3. Check the syntax: `node --check scenes/<file>.js`
4. Rebuild: `python3 build.py`
5. Serve the folder (`python3 -m http.server 8000`) and preview it at `http://localhost:8000/?scene=<id>&autostart`.
6. Commit the scene and the rebuilt `index.html`.

Optional: add a line for the scene to `voice/lines.json` and generate its clips (see the README).

The `privacy-guard` check runs on every pull request. You can run it locally with `bash scripts/privacy-guard.sh`.

## Privacy rules

These are hard rules. Pull requests that break them are closed.

- No analytics, trackers, cookies, fingerprinting or ads.
- No third-party scripts, fonts, stylesheets or CDNs.
- No network requests of any kind: no `fetch`, `XMLHttpRequest`, `WebSocket`, `navigator.sendBeacon`, `EventSource`, and no remote `src` or `href` on `img`, `script`, `link` or anything else. No `http://` or `https://` URLs in shipped code.
- No storage: no `localStorage`, `sessionStorage`, `IndexedDB`, Cache API or service workers. The engine stores nothing today and must keep it that way.
- No camera, microphone or geolocation.
- No `eval`, `new Function`, workers or iframes.

Everything stays in the static files in this repository.
