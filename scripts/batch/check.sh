#!/bin/zsh
# Draws a batch for checking by eye. Arg: batch id (b12 …). Writes to scripts/out/<id>/: style sheets (each with an
# approved icon on top as the reference), motion frames in colour, and motion frames in glass on white and on dark.
set -e
cd "$(dirname "$0")/../.."
B=$1; O=scripts/out/$B; mkdir -p $O
N=($(python3 -c "import json;print(' '.join(json.load(open('scripts/out/$B.names.json'))))"))
npx tsc --noEmit -p .
npx tsx scripts/fit.ts >/dev/null
H=$(( (${#N} + 1) / 2 ))
npx tsx scripts/batch.ts $O/styles-1.png bell,${(j:,:)N[1,$H]}
npx tsx scripts/batch.ts $O/styles-2.png send,${(j:,:)N[$((H+1)),-1]}
npx tsx scripts/motion.ts $O/motion ${(j:,:)N} color
npx tsx scripts/motion.ts $O/glass ${(j:,:)N} glass
npx tsx scripts/motion.ts $O/glassdark ${(j:,:)N} glass '#0b0b0c'
echo "drawn $B: ${#N} icons"
