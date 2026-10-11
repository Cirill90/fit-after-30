#!/bin/bash
# Zerlegt out/atlas/<übung>-<anzahl>-<spalten>-<grösse>.png in Einzelbilder out/<übung>/000.png …
cd "$(dirname "$0")/out"
for f in atlas/*.png; do b=$(basename "$f" .png); IFS=- read ex n cols size <<<"$b"
 rm -rf "$ex"; mkdir -p "$ex"; magick "$f" -crop "${size}x${size}" +repage "$ex/tmp_%03d.png"
 for i in $(seq 0 $((n-1))); do mv "$ex/$(printf tmp_%03d.png $i)" "$ex/$(printf %03d.png $i)"; done; rm -f "$ex"/tmp_*.png
 echo "$ex: $n Bilder"; done
