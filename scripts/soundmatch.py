# Does each recording sound like what it was asked to be? A sound-and-text model (CLAP) hears every mix and reads every
# description; an icon passes when its own description ranks near the top for its own sound. Run with the QC
# environment: ~/.cache/ayanicons-qc/venv/bin/python scripts/soundmatch.py [icon,icon...]  (no names: all of them)
import json, os, subprocess, sys
import numpy as np, librosa, torch
from transformers import ClapModel, ClapProcessor

os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
env = dict(os.environ)
model = ClapModel.from_pretrained('laion/clap-htsat-unfused').eval()
proc = ClapProcessor.from_pretrained('laion/clap-htsat-unfused')

def embed_text(texts):
    out = []
    for i in range(0, len(texts), 64):
        with torch.no_grad():
            t = model.get_text_features(**proc(text=texts[i:i + 64], return_tensors='pt', padding=True))
        t = t if isinstance(t, torch.Tensor) else t.pooler_output
        out.append(torch.nn.functional.normalize(t, dim=-1))
    return torch.cat(out)

def embed_audio(files):
    out = []
    for f in files:
        y, _ = librosa.load(f, sr=48000, mono=True)
        with torch.no_grad():
            a = model.get_audio_features(**proc(audio=[y], sampling_rate=48000, return_tensors='pt'))
        a = a if isinstance(a, torch.Tensor) else a.pooler_output
        out.append(torch.nn.functional.normalize(a, dim=-1))
    return torch.cat(out)

# --pick: each new recording was made twice (scripts/sounds.ts --takes). The take closer to its own description is
# kept as the recording; a take that is close to silent, or whose sound starts late, is not eligible.
if '--pick' in sys.argv:
    import shutil
    asked = json.load(open('scripts/out/takes/prompts.json'))
    low = []
    for key, text in asked.items():
        if os.path.exists(f'sound/src/{key}.mp3'): continue
        takes = [f'scripts/out/takes/{key}.{t}.mp3' for t in (1, 2) if os.path.exists(f'scripts/out/takes/{key}.{t}.mp3')]
        T, A = embed_text([text]), embed_audio(takes)
        sims = (A @ T.T).numpy()[:, 0]
        ok = []
        for f, sim in zip(takes, sims):
            y, sr = librosa.load(f, sr=44100, mono=True)
            peak = float(np.abs(y).max()); on = int(np.argmax(np.abs(y) > 0.05 * max(peak, 1e-9))) / sr
            ok.append((peak > 0.06, float(sim), f, round(on, 3)))
        best = max(ok)
        shutil.copy(best[2], f'sound/src/{key}.mp3')
        if best[1] < 0.10: low.append(key)
        print(f"  {key}: kept take {best[2][-5]} ({best[1]:.2f}; the other {min(ok)[1]:.2f}), sound starts at {best[3]}s")
    print(f'{len(asked)} recordings chosen' + (f'; far from their description, worth another prompt: {", ".join(low)}' if low else ''))
    sys.exit(0)
prompts = json.loads(subprocess.run(['npx', 'tsx', 'scripts/sounds.ts', '--prompts'], capture_output=True, text=True, env=env).stdout.strip().splitlines()[-1])
only = [a for a in sys.argv[1:] if not a.startswith('--')]
only = only[0].split(',') if only else list(prompts)
names = list(prompts)
T = embed_text([prompts[n] for n in names])
A = embed_audio([f'sound/{n}.mp3' for n in only])
sim = (A @ T.T).numpy()
rows = []
for i, n in enumerate(only):
    j = names.index(n)
    rank = int((sim[i] > sim[i, j]).sum()) + 1
    best = names[int(sim[i].argmax())]
    rows.append((n, rank, float(sim[i, j]), best))
ranks = np.array([r[1] for r in rows])
print(f'{len(rows)} sounds against {len(names)} descriptions | own description ranked first: {(ranks == 1).mean():.0%} | in the top 5: {(ranks <= 5).mean():.0%} | top 10%: {(ranks <= max(1, len(names) // 10)).mean():.0%} | median rank {int(np.median(ranks))}')
weak = sorted([r for r in rows if r[1] > max(5, len(names) // 10)], key=lambda r: -r[1])
for n, rank, s, best in weak:
    print(f'  {n}: its description ranks {rank} (score {s:.2f}); it sounds most like "{best}": {prompts[best][:70]}')
json.dump({n: {'rank': rank, 'score': round(s, 3), 'closest': best} for n, rank, s, best in rows}, open('scripts/out/soundmatch.json', 'w'))
