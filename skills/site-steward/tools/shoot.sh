#!/usr/bin/env bash
# Serve a folder on a random free port and take full-page screenshots of one path at several widths.
# Usage: tools/shoot.sh <site-folder> <out-prefix> <path> [widths...]
#   tools/shoot.sh dist shots/home /            -> shots/home-1440.png ... shots/home-500.png
#   HEIGHT=900 MOTION=1 BUDGET=9000 tools/shoot.sh dist shots/services /services/ 1440 500
# Env: HEIGHT (window height, default 9000 = full page), MOTION=1 (allow animations; default reduced motion),
#      BUDGET (virtual time in ms, default 15000), CHROME (browser binary).
set -euo pipefail
dir=$1; out=$2; path=$3; shift 3
widths=${*:-"1440 1100 800 500"}
chrome=${CHROME:-"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"}
[ -x "$chrome" ] || chrome=$(command -v google-chrome || command -v chromium || command -v chromium-browser)
height=${HEIGHT:-9000}; budget=${BUDGET:-15000}
motion="--force-prefers-reduced-motion"; [ "${MOTION:-0}" = 1 ] && motion=""
port=$(( 20000 + RANDOM % 20000 ))
mkdir -p "$(dirname "$out")"
( cd "$dir" && exec python3 -m http.server "$port" >/dev/null 2>&1 < /dev/null ) &
server=$!
trap 'kill $server 2>/dev/null || true' EXIT
sleep 1
for w in $widths; do
  "$chrome" --headless=new --disable-gpu --hide-scrollbars $motion --virtual-time-budget="$budget" \
    --window-size="$w,$height" --screenshot="$out-$w.png" "http://localhost:$port$path" < /dev/null 2>/dev/null
  echo "$out-$w.png"
done
