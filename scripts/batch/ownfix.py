"""A new icon whose name is already the name of a shared sound (tick, tap, swipe) keeps its recording under its own
name instead: the line moves from the shared sources to the per-icon block as `icon: { own: [...] }`, and the icon's
score plays `own`. Run after a batch is added; it changes nothing when there is no clash."""
import os, re

R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..') + '/'
p = R + 'scripts/sounds.ts'
s = open(p).read()
head, tail = s.split("};\n/** One sound on a frame:", 1)
lines = head.split('\n')
seen, moved, keep = set(), [], []
for line in lines:
    m = re.match(r"^  '?([a-z][a-z0-9-]*)'?: \[`", line)
    if m and m.group(1) in seen:
        moved.append((m.group(1), line.split(': ', 1)[1].rstrip(',')))
        continue
    if m:
        seen.add(m.group(1))
    keep.append(line)
s = '\n'.join(keep) + "};\n/** One sound on a frame:" + tail
for name, entry in moved:
    key = name if name.isalnum() else f"'{name}'"
    assert s.count('  // @own') == 1
    s = s.replace('  // @own', f"  {key}: {{ own: {entry} }},\n  // @own")
    m = re.search(rf"^  {re.escape(key)}: \[h\(.*$", s, flags=re.M)
    assert m, name
    s = s[:m.start()] + m.group(0).replace(f"h('{name}',", "h('own',") + s[m.end():]
open(p, 'w').write(s)
print('moved to their own name:', [n for n, _ in moved] or 'none')
