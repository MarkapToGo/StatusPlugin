#!/bin/bash
# Draws the picture of the GitHub page into docs/pictures. Needs Google Chrome and an installed Minecraft,
# whose font it uses. The font itself stays out of this repository. MINECRAFT_JAR=<file> picks a certain game.
set -euo pipefail
cd "$(dirname "$0")/.."
work=$(mktemp -d)
trap 'rm -rf "$work"' EXIT
jar=${MINECRAFT_JAR:-$(ls -t "$HOME/Library/Application Support/minecraft/versions"/*/*.jar "$HOME"/.gradle/caches/neoformruntime/artifacts/minecraft_*_client.jar 2>/dev/null | head -1 || true)}
[ -f "$jar" ] || { echo "Minecraft was not found. Set MINECRAFT_JAR to its file." >&2; exit 1; }
cp scripts/pictures/features.html scripts/pictures/minecraft-font.js "$work"
python3 - "$jar" > "$work/font.js" <<'PY'
import base64, json, sys, zipfile
game = zipfile.ZipFile(sys.argv[1])
read = lambda path: game.read("assets/minecraft/" + path)
fonts = [{"image": "data:image/png;base64," + base64.b64encode(read("textures/" + p["file"].split(":")[1])).decode(),
          "height": p.get("height", 8), "ascent": p["ascent"], "chars": p["chars"]}
         for p in json.loads(read("font/include/default.json"))["providers"] if p["type"] == "bitmap"]
print("const FONT = " + json.dumps(fonts) + ";")
PY
chrome() {
    "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" --headless --user-data-dir="$work/chrome" --hide-scrollbars \
        --virtual-time-budget=5000 --default-background-color=00000000 "$@" "file://$work/features.html" 2>/dev/null
}
height=$(chrome --window-size=1300,900 --dump-dom | grep -oE 'data-height="[0-9]+' | grep -oE '[0-9]+$') || { echo "Drawing failed." >&2; exit 1; }
chrome --force-device-scale-factor=2 --window-size="1300,$height" --screenshot="$PWD/docs/pictures/features.png"
echo "Drew docs/pictures/features.png"
