#!/bin/bash
# Copies the maker as it stands into a copy of the game: bash into-game.sh <game folder>
G=$1; A=/home/claude/maker/app; rm -rf "$G/src/SceneMaker" "$G/public/scene-maker"; mkdir -p "$G/src/SceneMaker/js" "$G/public/scene-maker/assets"
cp -r "$A/js/." "$G/src/SceneMaker/js/"; rm -f "$G/src/SceneMaker/js/start.js" "$G/src/SceneMaker/js/people/inside.test.js"; cp "$A/CREDITS.md" "$G/src/SceneMaker/CREDITS.md" 2>/dev/null; cp "$A/style.css" "$G/src/SceneMaker/style.css"; cp -r "$A/assets/." "$G/public/scene-maker/assets/"; du -sh "$G/src/SceneMaker" "$G/public/scene-maker"
