#!/bin/zsh
# Sounds, every check, build, site deploy and commit for a batch. Args: batch id, commit message.
# Every step must pass: a failed check stops here, and nothing is deployed or committed.
set -e
set -o pipefail
cd "$(dirname "$0")/../.."
# where the site's deploy token and account id are kept, outside the repository
S="${AYANICONS_KEYS:-$HOME/.config/ayanicons}"
B=$1; QC=~/.cache/ayanicons-qc/venv/bin/python
N=$(python3 -c "import json;print(','.join(json.load(open('scripts/out/$B.names.json'))))")
source ~/.zshrc >/dev/null 2>&1 || true
npx tsc --noEmit -p .
echo "== recordings: two takes each, the closer to its description kept"
npx tsx scripts/sounds.ts --only $N --takes | tail -1
$QC scripts/soundmatch.py --pick 2>&1 | grep -E "^  |chosen"
echo "== mixes"
npx tsx scripts/sounds.ts --only $N | tail -2
python3 scripts/soundlock.py --check
python3 scripts/soundcheck.py
npx tsx scripts/lint.ts $N
python3 scripts/batch/readme.py
# the share image carries the count
npx tsx scripts/og.ts >/dev/null
npm test 2>&1 | grep -E "^ℹ (pass|fail)|^not ok" | tee /dev/stderr | grep -q "^ℹ fail 0"
npx tsx scripts/parity.ts $N outline,glass | tail -1 | tee /dev/stderr | grep -q "no errors"
npm run build 2>&1 | grep -iE "error|files" | tee /dev/stderr | grep -qv -i "error"
cp sound/*.mp3 web/public/sound/
(cd web && npx astro build 2>&1 | grep -E "rror|Complete!" | tee /dev/stderr | grep -q "Complete!")
ACC=$(python3 -c "import json;print(json.load(open('$S/cf-icons-ids.json'))['account'])")
(cd web && CLOUDFLARE_API_TOKEN="$(cat $S/cf-icons.token)" CLOUDFLARE_ACCOUNT_ID="$ACC" npx wrangler deploy 2>&1 | grep -E "Version ID")
python3 scripts/soundlock.py --add $N
git add -A && git commit -q -m "$2

Co-Authored-By: Claude Fable 5.2 <noreply@anthropic.com>" && git log --oneline | head -1
