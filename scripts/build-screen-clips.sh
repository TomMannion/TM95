#!/usr/bin/env bash
#
# Build public/screen-clips.webm - the 3x3 tiled video texture the falling
# CRT monitors sample for their screens.
#
# Source clips live in assets-src/screen-gifs/. Each GIF is center-cropped
# to a square 240x240 cell at 15fps, looped to fill a 12s timeline, and the
# nine cells are tiled row-major (cell 0 = top-left of the video frame).
# The cell order below MUST match the row-major indexing that
# FallingMonitors3D assigns to aScreenCell (0..8).
#
# Uses ffmpeg from PATH, or the ffmpeg-static npm package if installed
# (npm i --no-save ffmpeg-static).

set -euo pipefail
cd "$(dirname "$0")/.."

FFMPEG="$(command -v ffmpeg || true)"
if [ -z "$FFMPEG" ] && [ -e node_modules/ffmpeg-static ]; then
  FFMPEG="$(node -e "console.log(require('ffmpeg-static'))")"
fi
if [ -z "$FFMPEG" ]; then
  echo "ffmpeg not found. Install it, or run: npm i --no-save ffmpeg-static" >&2
  exit 1
fi

SRC=assets-src/screen-gifs
OUT=public/screen-clips.webm
DURATION=12
CELL=240
FPS=15

# Row-major cell order: 0..8 = top-left .. bottom-right
CLIPS=(bwswirl duckhunt earthwormjim pacman pinball pipes primalrage shooting swirl)

INPUTS=()
FILTER=""
for i in "${!CLIPS[@]}"; do
  INPUTS+=(-ignore_loop 0 -t "$DURATION" -i "$SRC/${CLIPS[$i]}.gif")
  FILTER+="[$i:v]fps=$FPS,scale=$CELL:$CELL:force_original_aspect_ratio=increase,crop=$CELL:$CELL,setsar=1[c$i];"
done
FILTER+="[c0][c1][c2][c3][c4][c5][c6][c7][c8]xstack=inputs=9:layout=0_0|$CELL"
FILTER+="_0|$((CELL*2))_0|0_$CELL|${CELL}_$CELL|$((CELL*2))_$CELL|0_$((CELL*2))|${CELL}_$((CELL*2))|$((CELL*2))_$((CELL*2)),format=yuv420p[out]"

"$FFMPEG" -y "${INPUTS[@]}" \
  -filter_complex "$FILTER" -map "[out]" \
  -t "$DURATION" \
  -c:v libvpx-vp9 -b:v 0 -crf 40 -deadline good -cpu-used 2 -row-mt 1 \
  -an "$OUT"

echo "Built $OUT:"
ls -lh "$OUT"
