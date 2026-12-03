# The sounds that have been checked and shipped are locked: their recordings and mixes must never change by accident.
# `--check` fails if a locked file differs; `--add a,b` locks more icons (and the recordings they use) after a batch passes.
import hashlib, json, os, sys
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
P = 'sound/lock.json'
lock = json.load(open(P)) if os.path.exists(P) else {}
md5 = lambda f: hashlib.md5(open(f, 'rb').read()).hexdigest()
if '--add' in sys.argv:
    arg = sys.argv[sys.argv.index('--add') + 1]
    scores = json.load(open('sound/scores.json'))
    icons = list(scores) if arg == 'all' else arg.split(',')
    for n in icons:
        lock[f'sound/{n}.mp3'] = md5(f'sound/{n}.mp3')
        for s in scores[n]['src']:
            lock[f'sound/src/{s}.mp3'] = md5(f'sound/src/{s}.mp3')
    json.dump(lock, open(P, 'w'), indent=0, sort_keys=True)
    print(f'{len(lock)} files locked')
else:
    bad = [f for f, h in lock.items() if not os.path.exists(f) or md5(f) != h]
    print(f'{len(lock)} locked sound files, {len(bad)} changed' + (': ' + ', '.join(bad[:12]) if bad else ''))
    sys.exit(1 if bad else 0)
