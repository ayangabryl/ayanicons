"""Re-records one icon's sound from a new description: redo.py <icon> "<what it is>" "<what is heard>" <kept seconds>.
The old recording and its takes are put aside in scripts/out/retired, the line in scripts/sounds.ts is rewritten and
the icon leaves the lock, so the next run of scripts/batch/resound.sh records, picks, mixes and locks it again."""
import json, os, re, shutil, sys
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..') + '/'
name, what, how, keep = sys.argv[1], sys.argv[2], sys.argv[3], sys.argv[4]
p = R + 'scripts/sounds.ts'; s = open(p).read()
key = name if name.isalnum() else f"'{name}'"
m = re.search(rf"^  {re.escape(key)}: \[`.*\$\{{DRY\}}`, [\d.]+, [\d.]+\],$", s, flags=re.M)
assert m, name
s = s[:m.start()] + f"  {key}: [`{what} {how} ${{DRY}}`, 0.5, {keep}]," + s[m.end():]
open(p, 'w').write(s)
os.makedirs(R + 'scripts/out/retired', exist_ok=True)
for f in [f'sound/src/{name}.mp3', f'scripts/out/takes/{name}.1.mp3', f'scripts/out/takes/{name}.2.mp3']:
    if os.path.exists(R + f): shutil.move(R + f, R + 'scripts/out/retired/' + os.path.basename(f))
lock = json.load(open(R + 'sound/lock.json'))
for f in [f'sound/src/{name}.mp3', f'sound/{name}.mp3']: lock.pop(f, None)
json.dump(lock, open(R + 'sound/lock.json', 'w'), indent=0, sort_keys=True)
print('ready to re-record', name)
