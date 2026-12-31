#!/usr/bin/env bash
# Renders the Chrome Web Store gallery images from gallery.html.
# Usage: store-assets/render.sh [output-dir]   (set CHROME to override the browser)
set -euo pipefail

DIR="$(cd "$(dirname "$0")" && pwd)"
OUT="${1:-$DIR}"
CHROME="${CHROME:-}"

if [ -z "$CHROME" ]; then
  for candidate in google-chrome google-chrome-stable chromium \
    "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"; do
    if command -v "$candidate" >/dev/null 2>&1 || [ -x "$candidate" ]; then
      CHROME="$candidate"
      break
    fi
  done
fi
[ -n "$CHROME" ] || { echo "Chrome not found; set CHROME" >&2; exit 1; }

mkdir -p "$OUT"

render() {
  "$CHROME" --headless=new --no-sandbox --disable-gpu --hide-scrollbars \
    --window-size="$3" --screenshot="$OUT/$2" "file://$DIR/gallery.html?scene=$1" >/dev/null 2>&1
  [ -s "$OUT/$2" ] || { echo "Failed to render $2" >&2; exit 1; }
}

for n in 1 2 3 4 5; do
  render "$n" "screenshot-$n.png" 1280,800
done
render promo promo-tile-440x280.png 440,280
cp "$DIR/../public/icon/icon-128.png" "$OUT/store-icon-128.png"
