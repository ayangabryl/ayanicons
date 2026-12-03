"""Stills of the film at the given times, tiled into one sheet: python3 promo/sheet.py 0,0.7,1.7 [columns]"""
import os, subprocess, sys
here = os.path.dirname(os.path.abspath(__file__))
times = [float(t) for t in sys.argv[1].split(',')]
cols = int(sys.argv[2]) if len(sys.argv) > 2 else 4
render = os.path.expanduser('~/.claude/skills/seenry-video/scripts/render.mjs')
r = subprocess.run(['node', render, '--dir', here, '--stills', ','.join(str(t) for t in times)], capture_output=True, text=True)
if r.returncode: sys.exit(r.stdout[-1500:] + r.stderr[-1500:])
files = [os.path.join(here, 'stills', f'{t:.2f}'.zfill(6) + '.png') for t in times]
while len(files) % cols: files.append(files[-1])
rows = [files[i:i + cols] for i in range(0, len(files), cols)]
graph = ''.join(f'[{i}:v]scale=640:-2[v{i}];' for i in range(len(files)))
graph += ''.join(''.join(f'[v{r * cols + c}]' for c in range(cols)) + f'hstack={cols}[r{r}];' for r in range(len(rows)))
graph += ''.join(f'[r{r}]' for r in range(len(rows))) + f'vstack={len(rows)}' if len(rows) > 1 else '[r0]null'
out = os.path.join(here, 'stills', 'sheet.png')
subprocess.run(['ffmpeg', '-v', 'error', '-y', *sum((['-i', f] for f in files), []), '-filter_complex', graph, out], check=True)
print(out)
