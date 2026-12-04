"""Fits the generated score (media/music.mp3) to the film: python3 promo/score.py
1. It is moved 0.05s earlier so its beats fall on the film's half seconds.
2. The quiet build is lifted toward a steady level, so its beat is heard from the first bar.
3. Under the spatial shot (18 to 26s) it closes to a low pulse and drops 9 dB, so the icons' left and right are heard;
   from 26 to 28 it opens back up as the 663 rush in, and is whole again for the landing on 28.
Writes media/music-cut.wav, 36s."""
import os, subprocess, wave
import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
SR, DUR, SHIFT = 48000, 36.0, 0.05
CLOSE, SHUT, OPEN, WHOLE = 17.9, 18.0, 26.0, 28.0
raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', os.path.join(HERE, 'media', 'music.mp3'), '-ac', '2', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout
x = np.frombuffer(raw, dtype=np.float32).reshape(-1, 2).astype(np.float64)[int(SHIFT * SR):]
x = x[:int(DUR * SR)] if len(x) >= DUR * SR else np.vstack([x, np.zeros((int(DUR * SR) - len(x), 2))])

def cutoff(t):
    if t < CLOSE or t >= WHOLE: return None
    if t < SHUT: return 20000 * (350 / 20000) ** ((t - CLOSE) / (SHUT - CLOSE))
    if t < OPEN: return 350.0
    return 350 * (20000 / 350) ** (((t - OPEN) / (WHOLE - OPEN)) ** 2)

def level(t):
    if t < CLOSE or t >= WHOLE: return 1.0
    if t < SHUT: return 10 ** (-9 / 20 * (t - CLOSE) / (SHUT - CLOSE))
    if t < OPEN: return 10 ** (-9 / 20)
    return 10 ** (-9 / 20 * (1 - (t - OPEN) / (WHOLE - OPEN)))

# the build is lifted toward a steady level so its beat is heard under the icons from the first bar; the drop at 16 is left as it is
bars = [20 * np.log10(np.sqrt((x[int(b * SR):int((b + 2) * SR)] ** 2).mean()) + 1e-9) for b in range(0, 16, 2)]
lift = [min(14.0, max(0.0, -27.0 - v)) for v in bars] + [0.0]
def level(t, plain=level):
    k = min(len(lift) - 1, max(0.0, (t - 1) / 2)); i = int(k); f = k - i
    g = lift[i] * (1 - f) + lift[min(i + 1, len(lift) - 1)] * f if t < 17 else 0.0
    return plain(t) * 10 ** (g / 20)

W, H = 4096, 512; win = np.hanning(W)
pad = np.vstack([np.zeros((W, 2)), x, np.zeros((W, 2))]); y = np.zeros_like(pad); norm = np.zeros(len(pad))
f = np.fft.rfftfreq(W, 1 / SR)
for i in range(0, len(pad) - W, H):
    t = (i - W + W / 2) / SR
    fc = cutoff(t)
    g = (np.ones_like(f) if fc is None else 1 / np.sqrt(1 + (f / fc) ** 8)) * level(t)
    y[i:i + W] += np.fft.irfft(np.fft.rfft(pad[i:i + W] * win[:, None], axis=0) * g[:, None], n=W, axis=0) * win[:, None]
    norm[i:i + W] += win ** 2
y = (y / np.maximum(norm, 1e-6)[:, None])[W:W + len(x)]
out = os.path.join(HERE, 'media', 'music-cut.wav')
with wave.open(out, 'wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes((np.clip(y, -1, 1) * 32767).astype('<i2').tobytes())
print('wrote', os.path.relpath(out), f'{len(y) / SR:.2f}s')
