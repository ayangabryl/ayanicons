# Every icon's sound against its score: starts on its first frame, ends inside the motion, loud enough, and unique.
import json, subprocess, re, hashlib, os, sys
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
sc = json.load(open('sound/scores.json'))
late, quiet, long_, seen, durs = [], [], [], {}, []
for n, v in sc.items():
    f = f'sound/{n}.mp3'
    out = subprocess.run(['ffmpeg', '-hide_banner', '-nostdin', '-i', f, '-af', 'silencedetect=noise=-36dB:d=0.02,volumedetect', '-f', 'null', '-'], capture_output=True, text=True).stderr
    # only silence that begins at the very start is a late start; a badge's file starts at once and has silence only after it
    lead, m = re.search(r'silence_start: (-?[\d.]+)', out), re.search(r'silence_end: ([\d.]+)', out)
    start = float(m.group(1)) if (m and lead and float(lead.group(1)) <= 0.005) else 0.0
    if not (-0.02 <= start - v['first'] <= 0.075): late.append((n, round(v['first'], 3), round(start, 3)))
    pk = float(re.search(r'max_volume: (-?[\d.]+)', out).group(1))
    if pk < -13: quiet.append((n, pk))
    d = float(re.search(r'Duration: \d+:\d+:([\d.]+)', out).group(1)); durs.append(d)
    if d > 1.45: long_.append((n, d))
    seen.setdefault(hashlib.md5(open(f, 'rb').read()).hexdigest(), []).append(n)
same = [v for v in seen.values() if len(v) > 1]
print(f'{len(sc)} sounds | off their first frame: {late or "none"} | quiet: {quiet or "none"} | longer than the motion: {long_ or "none"} | identical: {same or "none"} | longest {max(durs):.2f}s | {sum(os.path.getsize(f"sound/{n}.mp3") for n in sc) // 1024} KB')
sys.exit(1 if late or long_ or same else 0)
