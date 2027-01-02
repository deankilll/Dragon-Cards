#!/bin/sh
# כל ההרצות של האב-טיפוס, לפי הסדר, אל heads-sim-results.txt
cd "$(dirname "$0")"
{ for c in 0 1 2 3 4; do node heads-sim.mjs 300 cfg=$c burn=all; node heads-sim.mjs 300 cfg=$c burn=none; done
  node heads-sim.mjs 300 cfg=3 burn=half; node heads-sim.mjs 300 cfg=3 burn=half who=novice; node heads-sim.mjs 300 cfg=3 burn=all who=novice
  node heads-sim.mjs 300 cfg=3 burn=none hpx=4; } > heads-sim-results.txt
