#!/usr/bin/env bash
# Takes the site's screenshots with a headless Chromium, one browser at a time (the VM has little memory).
# Usage: bash shoot.sh <port>   (with `node serve.ts --port <port>` running)
set -euo pipefail
port="${1:-8093}"
here="$(cd "$(dirname "$0")" && pwd)"
shell="$(ls -d "$HOME"/.cache/ms-playwright/chromium_headless_shell-*/*/headless_shell | head -1)"
tmp="$(mktemp -d)"

shot() { # name width height hash
  "$shell" --no-sandbox --disable-gpu --hide-scrollbars --force-device-scale-factor=1 \
    --window-size="$2,$3" --virtual-time-budget=4000 --screenshot="$tmp/$1.png" \
    "http://localhost:$port/$4" >/dev/null 2>&1
}

shot 1-deals 1280 800 '#/'
shot 2-tvs-filtered 1280 800 '#/?cat=TVs&min=20&sort=percent'
shot 3-deal-compare 1280 800 '#/deal/sony-bravia-6-65-amazon'
shot 4-phone 390 844 '#/?q=dyson'

mkdir -p "$here/screenshots"
for f in "$tmp"/*.png; do cp "$f" "$here/screenshots/"; done
rm -rf "$tmp"
ls -l "$here/screenshots"
