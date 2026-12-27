#!/bin/bash
# open.sh <game id>: makes it the current game, starts the game's server again (it keeps the list of games in memory) and resumes it.
HERE="$(cd "$(dirname "$0")" && pwd)"; cd "$HERE/../../.." || exit 1; DIR="${OH_PLAY:-/tmp/oh-play}"; PORT="${PORT:-3000}"
echo 'await S.ek("⌂ Exit Game",1500); return ""' | "$HERE/play.sh" > /dev/null
[ -f "$DIR/server.pid" ] && kill "$(cat "$DIR/server.pid")" 2>/dev/null; sleep 1.5
node -e 'const fs=require("fs"),p="server/data/game-manifest.json",m=JSON.parse(fs.readFileSync(p));m.order=fs.readdirSync("server/data/games").sort();m.activeGameId=process.argv[1];fs.writeFileSync(p,JSON.stringify(m))' "$1"
PORT=$PORT setsid node server/server.js >> "$DIR/server.log" 2>&1 & echo $! > "$DIR/server.pid"; sleep 4
"$HERE/play.sh" <<J
await page.goto("http://localhost:$PORT/",{waitUntil:"domcontentloaded"}); await sleep(4000);
// (A browser that is new to the game is asked its language and its colours first, and the vault door is opened by its wheel. All of it lies over the game.)
if(!/^NO/.test(await S.ek("English",1200))) await S.ek("Continue",2500); await page.mouse.click(800,450); await sleep(5000); await S.ek("Open",3000); await S.ek("Games",2000); const r=await S.ek("Resume",3000);
await page.waitForFunction(()=>!/SETTLING THE MAP|LOADING/i.test(document.body.innerText)&&document.querySelector(".maplibregl-canvas"),null,{timeout:70000}).catch(()=>{}); await sleep(3000); await S.ek("Not now",800); await S.sp(); await shot("open"); return r+" "+(await S.txt(300));
J
