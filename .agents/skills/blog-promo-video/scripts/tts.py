#!/usr/bin/env python3
"""Synthesize narration for each segment via RunningHub CLI (MiniMax Speech 2.8 HD).

Usage:
  python3 tts.py                  # synthesize all segments in ./segments.json
  python3 tts.py s00 s12          # re-synthesize specific segment IDs only
"""
import json
import os
import subprocess
import sys
from pathlib import Path

ROOT = Path(os.environ.get("PROMO_DIR", Path(__file__).resolve().parent))
segs = json.loads((ROOT / "segments.json").read_text())
out = ROOT / "audio"
out.mkdir(exist_ok=True)
only = set(sys.argv[1:])

ENDPOINT = os.environ.get("RH_TTS_ENDPOINT", "rhart-audio/text-to-audio/speech-2.8-hd")
VOICE_ID = os.environ.get("RH_TTS_VOICE", "male-qn-daxuesheng")
SPEED = os.environ.get("RH_TTS_SPEED", "1.08")
EMOTION = os.environ.get("RH_TTS_EMOTION", "neutral")


def synth(seg):
    mp3 = out / f"{seg['id']}.rh.mp3"
    wav = out / f"{seg['id']}.wav"

    cmd = [
        "rh", "model", "run",
        "-e", ENDPOINT,
        "--param", f"text={seg['say']}",
        "--param", f"voice_id={VOICE_ID}",
        "--param", f"speed={SPEED}",
        "--param", f"emotion={EMOTION}",
        "--param", "enable_base64_output=false",
        "--param", "english_normalization=true",
        "-o", str(mp3),
    ]
    subprocess.run(cmd, check=True)
    subprocess.run([
        "ffmpeg", "-y", "-loglevel", "error", "-i", str(mp3), "-af",
        "areverse,silenceremove=start_periods=1:start_threshold=-50dB,areverse,"
        "highpass=f=80,equalizer=f=3000:t=q:w=1:g=2.0,"
        "acompressor=threshold=-20dB:ratio=2.8:attack=5:release=80",
        "-ar", "48000", "-ac", "1", str(wav),
    ], check=True)
    mp3.unlink(missing_ok=True)
    print(f"{seg['id']} done -> {wav.name}", flush=True)


def main():
    for s in segs:
        if only and s["id"] not in only:
            continue
        synth(s)


if __name__ == "__main__":
    main()
