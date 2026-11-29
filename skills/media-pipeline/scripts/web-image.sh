#!/usr/bin/env bash
# web-image.sh: turn one photo into web-ready WebP files at two widths, never upscaling.
# Usage: web-image.sh <input> <name> [large-width=1600] [small-width=800] [quality=76] [out-dir=.]
# Writes <out-dir>/<name>-<large>.webp and <out-dir>/<name>-<small>.webp and prints their sizes.
# A photo narrower than a target keeps its own width; the file name keeps the target so markup stays uniform.
# Needs cwebp (brew install webp / apt install webp) and either sips (macOS) or ImageMagick.
set -euo pipefail
in=${1:?input file}; name=${2:?output name}; big=${3:-1600}; small=${4:-800}; q=${5:-76}; out=${6:-.}
mkdir -p "$out"
tmp=$(mktemp -d); trap 'rm -rf "$tmp"' EXIT

width() {
  if command -v sips >/dev/null; then sips -g pixelWidth "$1" | awk '/pixelWidth/{print $2}'
  else identify -format '%w' "$1"; fi
}
resize() { # src width dst
  if command -v sips >/dev/null; then sips -s format jpeg -Z "$2" "$1" --out "$3" >/dev/null
  else convert "$1" -resize "${2}x${2}>" -quality 92 "$3"; fi
}

w=$(width "$in")
for target in "$big" "$small"; do
  size=$target; [ "$w" -lt "$target" ] && size=$w   # never upscale
  resize "$in" "$size" "$tmp/t.jpg"
  cwebp -quiet -q "$q" "$tmp/t.jpg" -o "$out/$name-$target.webp"
  printf '%s-%s.webp  %s KB\n' "$name" "$target" $(( $(wc -c < "$out/$name-$target.webp") / 1024 ))
done
