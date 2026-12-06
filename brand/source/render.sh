#!/bin/sh
# Renders the brand images from social.html into PNG files with headless Chrome.
#
#   1. Serve the site folder:   python3 -m http.server 4173
#   2. In another terminal:     sh brand/source/render.sh
#
# Set CHROME or BASE to use a different browser binary or address.
set -eu

CHROME="${CHROME:-/Applications/Google Chrome.app/Contents/MacOS/Google Chrome}"
BASE="${BASE:-http://localhost:4173}"
ROOT="$(cd "$(dirname "$0")/../.." && pwd)"
PROFILE="$(mktemp -d)"
trap 'rm -rf "$PROFILE"' EXIT

# shot <art> <width> <height> <output file>
shot() {
  "$CHROME" --headless=new --disable-gpu --hide-scrollbars --no-first-run --no-default-browser-check \
    --force-prefers-reduced-motion \
    --user-data-dir="$PROFILE" --window-size="$2,$3" --force-device-scale-factor=1 \
    --virtual-time-budget=9000 --screenshot="$4" "$BASE/brand/source/social.html?art=$1" >/dev/null 2>&1
  echo "rendered $4"
}

mkdir -p "$ROOT/brand/instagram" "$ROOT/assets"
shot dp   1080 1080 "$ROOT/brand/instagram/dp.png"
shot post 1080 1350 "$ROOT/brand/instagram/post.png"
shot og   1200 630  "$ROOT/assets/og.png"

# The home-screen icon is drawn large and scaled down to 180 pixels.
shot touch 720 720 "$PROFILE/touch.png"
sips -z 180 180 "$PROFILE/touch.png" --out "$ROOT/assets/apple-touch-icon.png" >/dev/null
echo "rendered $ROOT/assets/apple-touch-icon.png"
