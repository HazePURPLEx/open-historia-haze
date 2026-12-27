#!/bin/bash
# The trial as a page of its own, in trial/out
cd /tmp/zoom/trial; rm -rf "${PWD:?}/out"; mkdir -p out/earth out/mars out/moon
node_modules=/tmp/net1/node_modules; $node_modules/.bin/esbuild main.js --bundle --splitting --format=esm --outdir=out --entry-names=zoom --chunk-names=part-[hash] --define:import.meta.env.BASE_URL='"./"' --define:import.meta.env.DEV=false --minify --target=firefox120,chrome115 --log-level=warning || exit 1
cp index.html out/; cp earth/*.webp earth/*.jpg out/earth/; cp ../public/mars/{heights,rivers,clouds}.webp ../public/mars/mars.jpg out/mars/; cp ../public/moon/{heights,rivers,clouds}.webp ../public/moon/moon.jpg out/moon/; du -sh out; ls out
