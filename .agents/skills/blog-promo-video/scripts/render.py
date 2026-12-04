#!/usr/bin/env python3
"""Render the 3D promo video: HTML/Three.js scenes -> frames (Playwright Metal GPU) -> ffmpeg.

Usage:
  python3 render.py --slug <article-slug>              # full 1080p render
  python3 render.py --slug <article-slug> --stills     # PNG stills for visual QA
  python3 render.py --slug <article-slug> --audio      # audio mix only
"""
import argparse
import json
import subprocess
import sys
import wave
from pathlib import Path
from playwright.sync_api import sync_playwright

FPS = 30
LEAD, TAIL, END_HOLD = 0.35, 0.45, 1.8


def wav_dur(p: Path) -> float:
    with wave.open(str(p)) as w:
        return w.getnframes() / w.getframerate()


def speakable(s):
    return [ch for ch in s if ch.isalnum()]


def chunk_cues(root: Path, seg, a0, ad):
    """Start time of each subtitle chunk: prefers explicit Whisper-verified relCues."""
    if seg.get("relCues") and len(seg["relCues"]) == len(seg["sub"]):
        return [a0 + max(0.0, rc) - 0.04 for rc in seg["relCues"]]
    wf = root / "audio" / f"{seg['id']}.words.json"
    weights = [max(1, len(speakable(x))) for x in seg["sub"]]
    tot = sum(weights)
    if not wf.exists():
        acc, cues = 0, []
        for w in weights:
            cues.append(a0 + ad * acc / tot - 0.05)
            acc += w
        return cues
    chars = []
    for w in json.loads(wf.read_text()):
        cs = speakable(w["w"])
        for i, ch in enumerate(cs):
            chars.append((ch.lower(), w["t"] + w["d"] * i / max(1, len(cs))))
    text = "".join(c for c, _ in chars)
    cues, acc, ptr = [], 0, 0
    for k, x in enumerate(seg["sub"]):
        key = "".join(speakable(x)[:2]).lower()
        idx = text.find(key, ptr) if key else -1
        if idx < 0 or (k > 0 and idx - ptr > len(text) * 0.6):
            idx = min(len(chars) - 1, round(len(chars) * acc / tot))
        idx = max(idx, ptr if k else 0)
        cues.append(a0 + (chars[idx][1] if k else 0) - 0.06)
        ptr = idx + 1
        acc += weights[k]
    return cues


def build_timeline(root: Path):
    segs = json.loads((root / "segments.json").read_text())
    t, out = 0.0, []
    for i, s in enumerate(segs):
        ad = wav_dur(root / "audio" / f"{s['id']}.wav")
        start, a0 = t, t + LEAD
        end = a0 + ad + TAIL + (END_HOLD if i == len(segs) - 1 else 0)
        cues = [round(c, 3) for c in chunk_cues(root, s, a0, ad)]
        out.append({
            **s,
            "start": round(start, 3),
            "end": round(end, 3),
            "audio": round(a0, 3),
            "audioDur": ad,
            "cues": cues,
            "subEnd": round(a0 + ad + 0.25, 3),
        })
        t = end
    return {"segments": out, "total": round(t, 3)}


def mux_audio(root: Path, out_dir: Path, tl, dst: Path, custom_bgm: str | None = None):
    if custom_bgm:
        music = Path(custom_bgm).resolve()
    else:
        music = out_dir / "music.wav"
        music_py = root / "music.py"
        if not music_py.exists():
            music_py = Path(__file__).resolve().parent / "music.py"
        subprocess.run([sys.executable, str(music_py), str(out_dir / "timeline.json"), str(music)], check=True)

    inputs, filters = [], []
    for i, s in enumerate(tl["segments"]):
        inputs += ["-i", str(root / "audio" / f"{s['id']}.wav")]
        ms = int(s["audio"] * 1000)
        filters.append(f"[{i}:a]aresample=48000,adelay={ms}|{ms},apad[a{i}]")
    n, T = len(tl["segments"]), tl["total"]
    inputs += ["-i", str(music)]
    mix_in = "".join(f"[a{i}]" for i in range(n))
    filters.append(
        f"{mix_in}amix=inputs={n}:normalize=0:duration=longest,atrim=0:{T},"
        f"loudnorm=I=-16:TP=-2:LRA=9,pan=stereo|c0=c0|c1=c0[vo]"
    )
    filters.append("[vo]asplit[vo1][vo2]")
    filters.append(
        f"[{n}:a]aresample=48000,atrim=0:{T},afade=t=out:st={max(0, T-2.8):.2f}:d=2.8,"
        f"highpass=f=35,equalizer=f=350:t=q:w=1.2:g=-5,equalizer=f=2500:t=q:w=1:g=-3,volume=-11dB[mus]"
    )
    filters.append("[mus][vo2]sidechaincompress=threshold=0.05:ratio=4:attack=30:release=500:makeup=1[duck]")
    filters.append("[vo1][duck]amix=inputs=2:normalize=0,alimiter=limit=0.89:level=false[out]")
    subprocess.run([
        "ffmpeg", "-y", "-loglevel", "error", *inputs,
        "-filter_complex", ";".join(filters),
        "-map", "[out]", "-ar", "48000", "-ac", "2", str(dst),
    ], check=True)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--dir", default=".", help="Promo video working directory (default: script parent or cwd)")
    ap.add_argument("--slug", default="promo-3d", help="Output filename slug")
    ap.add_argument("--bgm", default=None, help="Optional external BGM audio file")
    ap.add_argument("--stills", action="store_true")
    ap.add_argument("--audio", action="store_true")
    args = ap.parse_args()

    root = Path(args.dir).resolve()
    out_dir = root / "out"
    out_dir.mkdir(exist_ok=True)

    tl = build_timeline(root)
    (out_dir / "timeline.json").write_text(json.dumps(tl, ensure_ascii=False, indent=1))
    if args.audio:
        mux_audio(root, out_dir, tl, out_dir / "audio_mix.wav", args.bgm)
        print("audio done")
        return

    with sync_playwright() as p:
        b = p.chromium.launch(args=[
            "--use-gl=angle", "--use-angle=metal",
            "--enable-webgl", "--ignore-gpu-blocklist",
        ])
        pg = b.new_page(viewport={"width": 1920, "height": 1080}, device_scale_factor=1)
        pg.goto((root / "index.html").as_uri())
        pg.wait_for_timeout(500)
        pg.evaluate("tl => init(tl)", tl)
        if not args.stills:
            pg.evaluate("cover()")
            pg.screenshot(path=str(out_dir / "cover-1920x1080.png"))
            pg.reload()
            pg.wait_for_timeout(500)
            pg.evaluate("tl => init(tl)", tl)
        if args.stills:
            for s in tl["segments"]:
                for k, t in enumerate([s["end"] - 0.6, (s["start"] + s["end"]) / 2]):
                    pg.evaluate(f"render({t})")
                    pg.screenshot(path=str(out_dir / f"still_{s['id']}_{k}.png"))
            last = tl["segments"][-1]
            pg.evaluate(f"render({last['end'] - 0.3})")
            pg.screenshot(path=str(out_dir / "cover_outro.png"))
            b.close()
            return

        n = int(tl["total"] * FPS)
        silent = out_dir / "video_silent.mp4"
        ff = subprocess.Popen([
            "ffmpeg", "-y", "-loglevel", "error", "-f", "image2pipe",
            "-framerate", str(FPS), "-c:v", "mjpeg", "-i", "-",
            "-c:v", "libx264", "-preset", "medium", "-crf", "18", "-pix_fmt", "yuv420p", str(silent),
        ], stdin=subprocess.PIPE)
        for i in range(n):
            pg.evaluate(f"render({i / FPS})")
            ff.stdin.write(pg.screenshot(type="jpeg", quality=94))
            if i % 150 == 0:
                print(f"frame {i}/{n}", flush=True)
        ff.stdin.close()
        ff.wait()
        b.close()

    audio = out_dir / "audio_mix.wav"
    mux_audio(root, out_dir, tl, audio, args.bgm)
    final = out_dir / f"promo-{args.slug}-3d-1080p.mp4"
    subprocess.run([
        "ffmpeg", "-y", "-loglevel", "error", "-i", str(silent), "-i", str(audio),
        "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-shortest", "-movflags", "+faststart", str(final),
    ], check=True)
    for tmp in (silent, audio, out_dir / "music.wav"):
        tmp.unlink(missing_ok=True)
    print("done", final)


if __name__ == "__main__":
    main()
