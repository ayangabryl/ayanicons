#!/bin/zsh
# Records, picks, mixes, checks and locks the sounds of the icons named (comma separated). Used after redo.py.
set -e
set -o pipefail
cd "$(dirname "$0")/../.."
source ~/.zshrc >/dev/null 2>&1 || true
npx tsx scripts/sounds.ts --only $1 --takes | tail -1
~/.cache/ayanicons-qc/venv/bin/python scripts/soundmatch.py --pick 2>&1 | grep -E "^  |chosen"
npx tsx scripts/sounds.ts --only $1 | tail -1
python3 scripts/soundlock.py --check
python3 scripts/soundcheck.py
npx tsx scripts/lint.ts $1
python3 scripts/soundlock.py --add $1
cp sound/*.mp3 web/public/sound/
