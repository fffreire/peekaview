"""Generate voice clips with Kokoro TTS.

Usage: python voice/generate.py [--name NAME] [--say SPELLING] [--only-name] [--ids a,b] [--models DIR]
--name fills the {name} placeholder in lines.json (default "little one").
--say is a phonetic spelling fed to TTS in place of the name, if the voice mispronounces it.
--only-name regenerates only lines containing {name}.
--models (or PEEKAVIEW_MODELS) points to the folder with kokoro-v1.0.int8.onnx and voices-v1.0.bin (default tts-models/).
"""
import argparse, json, os, shutil, subprocess, sys, tempfile
from pathlib import Path
import numpy as np, soundfile as sf
from kokoro_onnx import Kokoro

ROOT = Path(__file__).resolve().parent.parent
CLIPS = ROOT / "voice" / "clips"
FFMPEG = shutil.which("ffmpeg")
VOICES = {"f": "af_heart", "m": "am_onyx"}
SPEED = 0.85
PLACEHOLDER = "{name}"

def trim(a, sr, thresh_db=-45, pad=0.08):
    win = int(0.01 * sr)
    env = np.sqrt(np.convolve(a ** 2, np.ones(win) / win, "same"))
    idx = np.where(env > 10 ** (thresh_db / 20))[0]
    if not len(idx):
        return a
    p = int(pad * sr)
    return a[max(0, idx[0] - p): idx[-1] + p]

def postprocess(wav, mp3):
    dur = sf.info(wav).duration
    base = "lowpass=f=7000"
    r = subprocess.run([FFMPEG, "-hide_banner", "-nostats", "-i", wav, "-af",
                        f"{base},loudnorm=I=-20:TP=-3:LRA=11:print_format=json", "-f", "null", "-"],
                       capture_output=True, text=True, check=True)
    s = r.stderr[r.stderr.rindex("{"):]
    m = json.loads(s[:s.index("}") + 1])
    gain = -20.0 - float(m["input_i"])
    ln = f"volume={gain:.2f}dB,alimiter=limit=0.89:attack=5:release=50:level=false"
    af = f"{base},{ln},aresample=24000,afade=t=in:d=0.03,afade=t=out:st={max(0, dur - 0.03):.3f}:d=0.03"
    subprocess.run([FFMPEG, "-hide_banner", "-loglevel", "error", "-y", "-i", wav, "-af", af,
                    "-ac", "1", "-ar", "24000", "-c:a", "libmp3lame", "-b:a", "48k", str(mp3)], check=True)
    return dur

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--name", default="little one")
    ap.add_argument("--say")
    ap.add_argument("--only-name", action="store_true")
    ap.add_argument("--ids")
    ap.add_argument("--models", default=os.environ.get("PEEKAVIEW_MODELS", str(ROOT / "tts-models")))
    args = ap.parse_args()
    if not FFMPEG:
        sys.exit("ffmpeg not found on PATH")
    models = Path(args.models)

    data = json.loads((ROOT / "voice" / "lines.json").read_text())
    lines = {k: v for group in data.values() for k, v in group.items()}
    todo = lines
    if args.only_name:
        todo = {k: v for k, v in todo.items() if PLACEHOLDER in v}
    if args.ids:
        want = set(args.ids.split(","))
        todo = {k: v for k, v in todo.items() if k in want}

    CLIPS.mkdir(parents=True, exist_ok=True)
    manifest_path = CLIPS / "manifest.json"
    manifest = json.loads(manifest_path.read_text()) if manifest_path.exists() else {"clips": {}}
    manifest.update({"female": VOICES["f"], "male": VOICES["m"]})

    k = Kokoro(str(models / "kokoro-v1.0.int8.onnx"), str(models / "voices-v1.0.bin"))
    failed = []
    with tempfile.TemporaryDirectory() as tmp:
        for lid, text in todo.items():
            spoken = text.replace(PLACEHOLDER, args.say or args.name)
            try:
                durs = []
                for g, voice in VOICES.items():
                    a, sr = k.create(spoken, voice=voice, speed=SPEED, lang="en-us")
                    wav = f"{tmp}/{lid}-{g}.wav"
                    sf.write(wav, trim(a, sr), sr)
                    durs.append(postprocess(wav, CLIPS / f"{lid}-{g}.mp3"))
                manifest["clips"][lid] = {"f": f"voice/clips/{lid}-f.mp3", "m": f"voice/clips/{lid}-m.mp3",
                                          "dur": round(max(durs), 2)}
                print(f"ok {lid} {max(durs):.2f}s  {spoken}")
            except Exception as e:
                failed.append(lid)
                print(f"FAIL {lid}: {e}")
    manifest["clips"] = {k2: manifest["clips"][k2] for k2 in lines if k2 in manifest["clips"]}
    manifest_path.write_text(json.dumps(manifest, indent=2) + "\n")
    print(f"done {len(todo) - len(failed)}/{len(todo)}; failed: {failed or 'none'}")

if __name__ == "__main__":
    main()
