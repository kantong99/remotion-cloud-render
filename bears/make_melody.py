"""Original 5 s melody for the brush-bear preview (synthesised, not a sung voice).

Usage: python3 bears/make_melody.py OUT.wav
"""
import sys
import wave

import numpy as np

SR = 44100
DUR = 5.0
STEP = 0.4  # one note every 0.4 s, matching two brushing strokes per bob

# Brush, brush, round and round... (original tune, C major)
NOTES = [659.25, 659.25, 783.99, 783.99, 880.0, 783.99, 659.25, 587.33,
         523.25, 587.33, 659.25, 523.25]

out = np.zeros(int(SR * (DUR + 0.5)), dtype=np.float64)
for i, freq in enumerate(NOTES):
    start = int(i * STEP * SR)
    n = int(SR * 0.7)
    if start + n > len(out):
        break
    t = np.arange(n) / SR
    env = np.exp(-t * 5.0) * np.minimum(1.0, t / 0.01)   # soft marimba-like pluck
    tone = sum(np.sin(2 * np.pi * freq * k * t) / k for k in (1, 2, 3))
    out[start:start + n] += env * tone

out = out[: int(SR * DUR)]
out = out / max(1e-9, np.max(np.abs(out))) * 0.8
pcm = (out * 32767).astype(np.int16)

with wave.open(sys.argv[1], "wb") as w:
    w.setnchannels(1)
    w.setsampwidth(2)
    w.setframerate(SR)
    w.writeframes(pcm.tobytes())
print("wrote", sys.argv[1])
