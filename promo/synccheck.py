"""Checks on the finished film that stand in for ears and eyes. Run from anywhere: python3 promo/synccheck.py
1. each sound against the beat it was aimed at; 2. that the spatial shots really move between the speakers;
3. that the last frame is the first, so the film loops."""
import os, subprocess, numpy as np
os.chdir(os.path.dirname(os.path.abspath(__file__)))
SR = 48000
raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', 'film.mp4', '-ac', '2', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True).stdout
st = np.frombuffer(raw, dtype=np.float32).reshape(-1, 2)
x = st.mean(1)
win = int(.005 * SR); env = np.sqrt(np.convolve(x ** 2, np.ones(win) / win, 'same'))
beats = [.5] + [1 + .125 * i for i in range(8)] + [2, 2.75, 4, 5, 6, 7] + [8, 8.25, 8.5, 8.75, 9, 9.25, 9.5, 9.75, 10, 10.5] + [11.5, 12.5, 13.5, 14.5] + [18, 19.5, 19.75, 20, 20.25]
off = []
for h in beats:
    before = env[int((h - .05) * SR):int((h - .008) * SR)].mean() + 1e-6; after = env[int(h * SR):int((h + .05) * SR)].max()
    onset = np.argmax(env[int((h - .06) * SR):int((h + .1) * SR)] > after / 3) / SR - .06
    rise = 20 * np.log10(after / before)
    print(f'{h:6.3f}s  onset {onset * 1000:+4.0f} ms  rise {rise:5.1f} dB  level {20 * np.log10(after + 1e-9):5.1f} dBFS')
    if rise < 3 or (rise > 20 and abs(onset) > .035): off.append(h)
print('hits that are masked or off the beat:', off or 'none')

w = int(.04 * SR)
L = np.sqrt(np.convolve(st[:, 0] ** 2, np.ones(w) / w, 'same')); R = np.sqrt(np.convolve(st[:, 1] ** 2, np.ones(w) / w, 'same'))
for a in (11.5, 12.5, 13.5, 14.5):
    seg = slice(int((a - .15) * SR), int((a + .75) * SR)); lv = (L + R)[seg]; m = lv > lv.max() * .15
    pan = ((R - L) / (R + L + 1e-9))[seg][m]; k = max(1, len(pan) // 5)
    print(f'spatial shot at {a}s: starts {pan[:k].mean():+.2f}, ends {pan[-k:].mean():+.2f} (left -1, right +1), travel {pan.max() - pan.min():.2f}')

def frame(t, name):
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-ss', f'{t:.4f}', '-i', 'film.mp4', '-frames:v', '1', '-f', 'rawvideo', '-pix_fmt', 'gray', name], check=True)
    return np.fromfile(name, dtype=np.uint8).astype(np.int16)
os.makedirs('stills', exist_ok=True)
dur = float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', 'film.mp4'], capture_output=True, text=True).stdout)
a, b = frame(0, 'stills/.first.gray'), frame(dur - 1 / 60 - .001, 'stills/.last.gray')
d = np.abs(a - b)
print(f'loop: last frame against first: mean difference {d.mean():.2f} of 255, {100 * (d > 12).mean():.2f}% of pixels differ visibly')
silent = [round(i / SR, 1) for i in range(0, len(x) - SR // 2, SR // 2) if env[i:i + SR // 2].max() < 10 ** (-50 / 20)]
print('silent half-seconds start at:', silent)
print(f'peak {20 * np.log10(np.abs(st).max()):.1f} dBFS, {len(x) / SR:.2f}s')
