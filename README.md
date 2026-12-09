# peekaview

High-contrast animated visuals for newborns. Open it on a TV or laptop, pick a session length, and it plays slow, bold scenes fullscreen: geometric patterns, cartoon dinosaurs, animals and friendly faces, with optional soft voice clips.

peekaview is free and open source (MIT). Contributions are welcome; see CONTRIBUTING.md.

Live demo: https://fffreire.github.io/peekaview/

## Why high contrast

Babies from birth to about 4 months see best at strong contrast: black, white and saturated primary colours, big simple shapes, faces and eyes. Fine detail, pastels and greys are hard for them to pick out. Every scene here sticks to a small palette of solid colours and one or two large subjects.

## Safety rules the scenes follow

- No flashing. Large areas never switch between light and dark faster than once every 3 seconds; big changes are crossfades or slides of at least 1 second.
- Slow motion only: limited travel speed and rotation, sine easing, gentle bobbing and blinking.
- Scenes fade through black between each other. No text on screen.
- Sessions can end on a timer (5, 10 or 20 minutes), after which the screen settles to a dim resting picture.

Screens are not a substitute for faces and play. Keep sessions short and stay with your baby.

## Run locally

`index.html` is self-contained apart from the voice clips. Serve the folder so the clips load:

```
python3 -m http.server 8000
```

Then open http://localhost:8000/.

Keys: right/left arrow next/previous scene, Space pause, V voices on/off, M music on/off, S animal sounds on/off, F fullscreen, Esc exit fullscreen.

URL parameters:

- `?scene=<id>` plays one scene on a loop (ids are in `scenes/*.js` and `LOOKS.md`, e.g. `b-trex-walk`).
- `&autostart` skips the start screen.
- `&dur=<seconds>` overrides how long each scene plays.
- `&t=<seconds>` starts a pinned scene at that time.
- `&music=0` turns the background music off.
- `&sounds=0` turns the animal sounds off.

Example: http://localhost:8000/?scene=c-owl&autostart

## Add a scene

Scenes are plain JS files in `scenes/` that push objects onto `window.SCENES`. Read `CONTRACT.md` for the API and the visual rules, and `LOOKS.md` for each scene's colours. After editing, rebuild:

```
python3 build.py
```

`build.py` inlines the scenes and the voice manifest into `engine.html` and writes `index.html`.

## Voice clips with your baby's name

The bundled clips say "little one". Lines live in `voice/lines.json`; `{name}` marks where the name goes. To make your own clips you need Python 3, ffmpeg on your PATH, and the Kokoro TTS model files.

```
python3 -m venv tts-venv
tts-venv/bin/pip install -r voice/requirements.txt
mkdir tts-models
curl -L -o tts-models/kokoro-v1.0.int8.onnx https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/kokoro-v1.0.int8.onnx
curl -L -o tts-models/voices-v1.0.bin https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/voices-v1.0.bin
```

Generate all clips with a name, then rebuild:

```
tts-venv/bin/python voice/generate.py --name Ada
python3 build.py
```

If the voice mispronounces the name, pass a phonetic spelling with `--say` (for example `--name Niamh --say Neev`). To redo only the lines that contain the name, add `--only-name`. To redo specific lines, use `--ids g-hi,c-owl`. If the models are somewhere else, use `--models DIR` or set `PEEKAVIEW_MODELS`.

Each line is recorded in a female (`af_heart`) and a male (`am_onyx`) voice, and the player alternates between them.

## Music

Quiet lullaby music (music box, bells, piano) plays under the visuals in a shuffled loop, with crossfades between tracks. It sits about 16 dB below the voice lines and drops another 6 dB while a voice line plays. Turn it off with the "Quiet music" checkbox, the M key or `?music=0`. Music needs the page served over http (as above or on GitHub Pages); opened as a local file, browsers keep it silent.

All four tracks are CC0 (public domain) from OpenGameArt. Titles, authors and sources are in `music/CREDITS.md`.

## Sounds

Nine scenes have a short, real recorded sound (owl, cat, elephant, whale, fish bubbles, octopus bubbles, a toy car horn, and baby chicks for the baby dinosaurs). Each plays twice per scene, never over a voice line, and the music ducks while it plays. Every sound is 1 to 3 seconds, filtered, faded, and normalized to about -24.5 LUFS (true peak -7 dB or lower), then played through Web Audio at gain 0.8 (about -26.5 LUFS), a few dB under the voice lines. `build.py` embeds the sounds in `index.html` so they play without media elements, which Safari would otherwise block. Turn them off with the "Animal sounds" checkbox, the S key or `?sounds=0`.

All sounds are CC0 from Freesound and Wikimedia Commons. Titles, authors and sources are in `sounds/CREDITS.md`.

## Contributing

Because peekaview is made for babies, every pull request is reviewed and approved by the maintainer before it merges, to keep it safe and free of tracking. See CONTRIBUTING.md for how to add a scene and the privacy rules.

## License

The code is MIT. The audio in `music/` and `sounds/` keeps its own license (CC0, see `music/CREDITS.md` and `sounds/CREDITS.md`).
