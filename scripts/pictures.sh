#!/bin/bash
# Draws the picture of the GitHub page into docs/pictures. Needs Google Chrome.
set -euo pipefail
cd "$(dirname "$0")/.."
work=$(mktemp -d)
trap 'rm -rf "$work"' EXIT
"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" --headless --user-data-dir="$work" --hide-scrollbars \
    --force-device-scale-factor=2 --default-background-color=00000000 --window-size=1300,1682 \
    --screenshot="$PWD/docs/pictures/features.png" "file://$PWD/scripts/pictures/features.html" 2>/dev/null
echo "Drew docs/pictures/features.png"
