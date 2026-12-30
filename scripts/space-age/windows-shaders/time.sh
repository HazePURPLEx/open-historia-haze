#!/bin/bash
# time.sh <folder of setup.sh> <file.frag>...: how many seconds Windows' compiler takes for each. GLSL goes to HLSL on the way; the game's own way there (ANGLE) is much the same, but not the very same.
to=$1; shift
for f in "$@"; do
  b="$to/$(basename "${f%.frag}")"; sed 's/#version 300 es/#version 310 es/; s/\baverage\b/avg_/g' "$f" > "$b.gg.frag"
  if ! glslangValidator -G100 --aml --amb -S frag -o "$b.spv" "$b.gg.frag" > "$b.err" 2>&1; then echo "FAULT $(basename "$b"): $(grep -m 2 ERROR "$b.err" | tr '\n' ' ')"; continue; fi
  if ! spirv-cross "$b.spv" --hlsl --shader-model 50 --output "$b.hlsl" 2> "$b.err"; then echo "not to be turned into HLSL $(basename "$b")"; continue; fi
  # (Every picture gets a place of its own again: there are only sixteen.)
  sed -i -E 's/ : register\([stb][0-9]+\)//' "$b.hlsl"
  # (A clean environment: with this machine's own, Wine stops at once.)
  said=$(cd "$to" && env -i HOME="$to/home" PATH=/usr/bin:/bin LANG=C.UTF-8 WINEDEBUG=-all WINEDLLOVERRIDES='d3dcompiler_47=n' WINEPREFIX="$to/prefix" timeout "${MAX:-100}" /usr/lib/wine/wine64 fxc.exe "$b.hlsl" ps_5_0 2>&1 | tr -d '\r'); echo "$(echo "$said" | grep -m 1 ' s hr=' || echo "longer than ${MAX:-100} s") $(basename "$b") $(echo "$said" | grep -m 1 -o 'error.*')"; rm -f "$b".{gg.frag,spv,err,hlsl}
done
