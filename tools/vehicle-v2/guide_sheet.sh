#!/usr/bin/env bash
# Register all four quadrants together, then plot the traced geometry on the input.
set -euo pipefail
sheet=$1
mask=$2
source=$3
model=$4
out=$5
mkdir -p "$out"
export MAGICK_THREAD_LIMIT=1
python "$(dirname "$0")/register_guides.py" "$sheet" "$mask" "$model" > "$out/registration.json"
read -r w h < <(identify -format '%w %h\n' "$mask")
read -r sw sh < <(identify -format '%w %h\n' "$sheet")
sw=$((sw/2))
sh=$((sh/2))
m=$(python -c "import json,sys;a,b,_=json.load(open(sys.argv[1]))['matrix'];print(','.join(map(str,[a[0],b[0],a[1],b[1],a[2],b[2]])))" "$out/registration.json")
for key in clay depth normals edges; do
    x=0
    y=0
    if [[ $key == depth || $key == edges ]]; then x=$sw; fi
    if [[ $key == normals || $key == edges ]]; then y=$sh; fi
    convert "$sheet" -crop "${sw}x${sh}+$x+$y" +repage -virtual-pixel black \
        -define distort:viewport="${w}x${h}+0+0" -distort AffineProjection "$m" "$out/$key.png"
done
convert "$model" -background black -alpha remove "$out/model.png"
convert "$source" -resize "${w}x${h}!" \( "$out/edges.png" -channel R -evaluate set 0 +channel \) \
    -compose Screen -composite "$out/overlay.png"
montage -font DejaVu-Sans -pointsize 20 -fill white -background '#15191e' \
    -label 'Photo + generated edges' "$out/overlay.png" \
    -label 'Generated clay' "$out/clay.png" -label 'Blender clay' "$out/model.png" \
    -tile 1x3 -geometry 680x455+4+6 -quality 94 "$out/check.jpg"
