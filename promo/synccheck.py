"""Where each sound really starts in the mixed film, against the beat it was aimed at. Run from the repo root."""
import json, os, subprocess, numpy as np
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__))))
SR = 48000
raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', 'film.mp4', '-af', 'pan=mono|c0=0.5*c0+0.5*c1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True).stdout
x = np.frombuffer(raw, dtype=np.float32)
win = int(.005 * SR); env = np.sqrt(np.convolve(x ** 2, np.ones(win) / win, 'same'))
beats = [.5, 1, 1.5, 2, 4, 5, 6, 7] + [8 + .5 * i for i in range(8)] + [14, 16, 16.5, 17, 17.5]
off = []
for h in beats:
    before = env[int((h - .06) * SR):int((h - .01) * SR)].mean() + 1e-6; after = env[int(h * SR):int((h + .05) * SR)].max()
    onset = np.argmax(env[int((h - .08) * SR):int((h + .1) * SR)] > after / 3) / SR - .08
    rise = 20 * np.log10(after / before)
    print(f'{h:5.1f}s  onset {onset * 1000:+4.0f} ms  rise {rise:5.1f} dB  level {20 * np.log10(after + 1e-9):5.1f} dBFS')
    if rise < 6 or (rise > 20 and abs(onset) > .035): off.append(h)
silent = [round(a / SR, 1) for a in range(0, len(x) - SR // 2, SR // 2) if env[a:a + SR // 2].max() < 10 ** (-50 / 20)]
print('hits that are masked or off the beat:', off or 'none')
print('silent half-seconds start at:', silent)
print(f'peak {20 * np.log10(np.abs(x).max()):.1f} dBFS, {len(x) / SR:.2f}s')
