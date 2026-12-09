#!/bin/bash
# Assets aus Kit + shared kopieren, npm install. Danach: npx http-server -p 8765 -s .  &  node scripts/still.mjs 1 out/x "10,20" 360 640 0
set -e; cd "$(dirname "$0")/.."; R=../../../..; T=$R/shared/texturen-3d
mkdir -p assets/tex assets/models; cp ../../kit/assets/*.glb assets/; cp ../../kit/tex/carpet_01_* ../../kit/tex/ceiling_02_* assets/tex/
for n in anti_skid_tiles wood_table_001 concrete_wall_001 white_stucco marble_01 granite_tile metal_plate painted_plaster_wall dark_wood cotton_jersey denim_fabric jersey_melange rubber_tiles concrete_floor white_plaster_02 fabric_leather_01 knitted_fleece fabric_pattern_05 dirty_carpet plaster_grey_04 metal_plate_02; do for f in $T/textures/$n/*.jpg; do b=$(basename $f | sed -E 's/_(1k|2k)\.jpg/.jpg/; s/_nor_gl/_nor/'); cp $f assets/tex/$b; done; done
cp -r $T/models/metal_trash_can $T/models/vintage_radio_transceiver $T/models/potted_plant_01 $T/models/potted_plant_02 assets/models/
npm install --silent
