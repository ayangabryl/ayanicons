"""Adds a batch of icons to ayanicons: their drawings, colours, uses, group, sound sources and sound scores."""
import json, os, re

R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..') + '/'
PLAN = json.load(open(R + 'scripts/batch/plan.json'))


def _put(path, anchor, text, before=True):
    s = open(R + path).read()
    assert s.count(anchor) == 1, (path, s.count(anchor), anchor[:60])
    s = s.replace(anchor, text + anchor if before else anchor + text)
    open(R + path, 'w').write(s)


def names_of(batch):
    return next(b for b in PLAN['batches'] if b['id'] == batch)['names']


def _group(batch, names):
    b = next(x for x in PLAN['batches'] if x['id'] == batch)
    s = open(R + 'src/groups.ts').read()
    key = lambda g: g if re.fullmatch(r'[A-Za-z]+', g) else f"'{g}'"
    line = re.search(rf"^  {re.escape(key(b['group']))}: \[(.*)\],$", s, flags=re.M)
    add = ', '.join(f"'{n}'" for n in names)
    if line:
        s = s[:line.end(1)] + ', ' + add + s[line.end(1):]
    else:
        after = re.search(rf"^  {re.escape(key(b['after']))}: \[.*\],$", s, flags=re.M)
        assert after, b['after']
        s = s[:after.end()] + f"\n  {key(b['group'])}: [{add}]," + s[after.end():]
    open(R + 'src/groups.ts', 'w').write(s)


def add(batch, icons, colors, uses, scores, helpers='', sources=''):
    planned = names_of(batch)
    named = re.findall(r"^  '?([a-z][a-z0-9-]*)'?: '", uses, flags=re.M)
    extra = [n for n in named if n not in planned and n not in PLAN['reserve']]
    assert not extra, f'not in the plan: {extra}'
    assert len(set(named)) == len(named), 'a name is listed twice'
    for n in named:
        assert re.search(rf"^  '?{re.escape(n)}'?: [\[a-zA-Z]", icons, flags=re.M), f'no drawing for {n}'
        assert re.search(rf"(^|[ ,])'?{re.escape(n)}'?: '#", colors, flags=re.M), f'no colour for {n}'
        assert re.search(rf"^  '?{re.escape(n)}'?: \[", scores, flags=re.M), f'no sound score for {n}'
    if helpers:
        _put('src/glyphs.ts', "\nconst DRAWN = {", "\n" + helpers.rstrip("\n"))
    _put('src/glyphs.ts', "\n} satisfies Record<string, Item[]>;", icons.rstrip("\n"))
    _put('src/glyphs.ts', "};\n// a twin wears its icon's colour", colors)
    _put('src/guide.ts', "};\n\n/** The guide as Markdown.", uses)
    if sources:
        _put('scripts/sounds.ts', "};\n/** One sound on a frame:", sources)
    _put('scripts/sounds.ts', "};\n\n/**\n * Recordings made for one icon alone.", scores)
    _group(batch, named)
    json.dump(named, open(R + f'scripts/out/{batch}.names.json', 'w'))
    # a new icon named like an existing shared sound keeps its recording under its own name
    import subprocess, sys
    subprocess.run([sys.executable, R + 'scripts/batch/ownfix.py'], check=True)
    print(f'added {len(named)} icons to {batch}; left out: {[n for n in planned if n not in named] or "none"}')


def source(name, what, how, keep, seconds=0.5):
    """One recording, described in full: what the thing is and is made of, then exactly what is heard and for how long."""
    key = name if name.isalnum() else repr(name)
    return f"  {key}: [`{what} {how} ${{DRY}}`, {seconds}, {keep}],\n"
