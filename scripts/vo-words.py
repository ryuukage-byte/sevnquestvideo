"""Waktu per kata dari VO → src/videos/<slug>/words.ts (SEVNQUEST.md §17, fase 0).

Pakai (dari folder styles/sevnquest):
    python scripts/vo-words.py public/audio/voice/<slug>.wav src/videos/<slug>/words.ts [bahasa=id]

Butuh: pip install faster-whisper numpy. ffmpeg diambil dari Remotion (node_modules), jadi tidak perlu dipasang.
Audio didekode dulu ke WAV 16 kHz mono lewat ffmpeg (memuat file langsung dengan `av` bisa gagal).
Hasil: WORD_TIMES: [mulai, selesai, kata][] — dipakai alignWords() di timing.ts.
Aksara Jepang di VO sering tertranskrip sebagai romaji/kata lain; alignWords memberi kata itu waktu token yang terlewati.
"""
import json
import os
import subprocess
import sys
import tempfile
import wave

import numpy as np
from faster_whisper import WhisperModel

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FFMPEG = os.path.join(ROOT, "node_modules", "@remotion", "compositor-win32-x64-msvc", "ffmpeg.exe")
if not os.path.exists(FFMPEG):
    FFMPEG = "ffmpeg"


def main() -> None:
    if len(sys.argv) < 3:
        print(__doc__)
        sys.exit(1)
    src, out = sys.argv[1], sys.argv[2]
    lang = sys.argv[3] if len(sys.argv) > 3 else "id"
    with tempfile.TemporaryDirectory() as tmp:
        pcm = os.path.join(tmp, "vo16k.wav")
        subprocess.run([FFMPEG, "-y", "-loglevel", "error", "-i", src, "-ac", "1", "-ar", "16000", "-c:a", "pcm_s16le", pcm], check=True)
        with wave.open(pcm, "rb") as w:
            audio = np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).astype(np.float32) / 32768.0
    model = WhisperModel("small", device="cpu", compute_type="int8")
    segs, _ = model.transcribe(audio, language=lang, word_timestamps=True, vad_filter=False)
    words = [(round(x.start, 2), round(x.end, 2), x.word.strip()) for s in segs for x in (s.words or [])]
    lines = [
        "// Waktu tiap kata dari transkrip faster-whisper (urut). Dibuat otomatis oleh scripts/vo-words.py — jangan disunting manual.",
        "export const WORD_TIMES: [number, number, string][] = [",
    ]
    lines += ["  [%s, %s, %s]," % (a, b, json.dumps(t, ensure_ascii=False)) for a, b, t in words]
    lines.append("];")
    os.makedirs(os.path.dirname(os.path.abspath(out)), exist_ok=True)
    with open(out, "w", encoding="utf-8") as f:
        f.write("\n".join(lines) + "\n")
    print(len(words), "kata →", out)


if __name__ == "__main__":
    main()
