#!/usr/bin/env bash
# Shell fixture
set -euo pipefail

readonly ORIGIN="${1:-Ghana}"
declare -i count=0

roast() {
  local temp=$1
  if [[ "$temp" -gt 140 ]]; then
    echo "too hot: ${temp}°C" >&2
    return 1
  fi
  printf 'Roasting %s at %d\n' "$ORIGIN" "$temp"
}

for t in 120 130 150; do
  roast "$t" || count+=1
done

files=$(ls -1 ./batches/*.json 2>/dev/null | wc -l)
cat <<EOT
Failed: $count, files: $files, user: $(whoami)
EOT
