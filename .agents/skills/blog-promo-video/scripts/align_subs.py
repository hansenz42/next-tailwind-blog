#!/usr/bin/env python3
"""Extract exact word-level timestamps from synthesized WAVs using faster-whisper.

Usage:
  uv run --with faster-whisper --with numpy python3 align_subs.py <promo-video-dir>
"""
import json
import subprocess
import sys
from pathlib import Path
import numpy as np
from faster_whisper import WhisperModel


def main():
    root = Path(sys.argv[1]).resolve() if len(sys.argv) > 1 else Path.cwd()
    segs = json.loads((root / "segments.json").read_text())
    model = WhisperModel("base", device="cpu", compute_type="int8")

    for s in segs:
        wav = root / "audio" / f"{s['id']}.wav"
        raw = subprocess.check_output([
            "ffmpeg", "-v", "error", "-i", str(wav),
            "-f", "f32le", "-ar", "16000", "-ac", "1", "-",
        ])
        audio = np.frombuffer(raw, dtype=np.float32)
        segments, _ = model.transcribe(
            audio, language="zh", word_timestamps=True, initial_prompt=s["say"]
        )
        words = []
        for seg in segments:
            if seg.words:
                for w in seg.words:
                    words.append({
                        "t": round(float(w.start), 3),
                        "d": round(float(w.end - w.start), 3),
                        "w": w.word.strip(),
                    })
        (root / "audio" / f"{s['id']}.words.json").write_text(
            json.dumps(words, ensure_ascii=False)
        )
        print(s["id"], [(w["t"], w["w"]) for w in words], flush=True)


if __name__ == "__main__":
    main()
