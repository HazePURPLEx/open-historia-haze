#!/bin/bash
# setup.sh <folder>: puts Windows' own shader compiler there, on Debian or Ubuntu as root (about 700 MB with Wine; takes a minute or two).
set -e; here=$(cd "$(dirname "$0")" && pwd); mkdir -p "$1/home"; to=$(cd "$1" && pwd)
apt-get update -qq || true; apt-get install -y -qq wine64 glslang-tools spirv-cross gcc-mingw-w64-x86-64 unzip > /dev/null
v=$(node -p "require('$here/../../../package-lock.json').packages['node_modules/electron'].version")
curl -sSfL -o "$to/electron.zip" "https://github.com/electron/electron/releases/download/v$v/electron-v$v-win32-x64.zip"
unzip -o -q -j "$to/electron.zip" d3dcompiler_47.dll -d "$to"; rm "$to/electron.zip"; x86_64-w64-mingw32-gcc -O2 -o "$to/fxc.exe" "$here/fxc.c"; echo "ready in $to"
