#!/bin/bash
# Draws the pictures of the GitHub page into docs/pictures. Needs Google Chrome.
set -euo pipefail
cd "$(dirname "$0")/.."
work=$(mktemp -d)
trap 'rm -rf "$work"' EXIT
draw() { # <name> <height>
    "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" --headless --user-data-dir="$work" --hide-scrollbars \
        --force-device-scale-factor=2 --default-background-color=00000000 --window-size="1300,$2" \
        --screenshot="$PWD/docs/pictures/$1.png" "file://$PWD/scripts/pictures/$1.html" 2>/dev/null
}
draw features 1682
draw commands 1023
echo "Drew docs/pictures"
