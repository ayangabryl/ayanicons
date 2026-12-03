# Keeps the README's count and its list of names in step with the set.
import os, subprocess, re
b = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..')
names = subprocess.run(['npx', 'tsx', '-e', "import {names} from './src/render';console.log(names().join(', '))"], cwd=b, capture_output=True, text=True).stdout.strip()
n = len(names.split(', '))
p = os.path.join(b, 'README.md')
s = open(p).read()
s, hits = re.subn(r"\d+ animated icons in four styles", f"{n} animated icons in four styles", s, count=1)
assert hits == 1
s = re.sub(r"\| `name` \| \d+ names, typed \|", f"| `name` | {n} names, typed |", s, count=1)
s = re.sub(r"<summary>All \d+ names</summary>", f"<summary>All {n} names</summary>", s, count=1)
# the list is the one line of names under "## Icons": the whole of it is replaced
i = s.index("arrow-right, ", s.index("## Icons\n"))
j = s.index("\n", i)
s = s[:i] + names + s[j:]
open(p, 'w').write(s)
print(n, 'icons')
