// Puts a space age played by script into a game that opens, to look at it: the way to a large empire without playing for a day.
//
//   node scripts/space-age/long-game.mjs --who=steady --years=50 --keep=/tmp/long        writes /tmp/long/steady-10.json, -25 and -50 (a minute or so)
//   node scripts/space-age/play/make-game.mjs <base game id> <new id> /tmp/long/steady-25.json 2041-01-01
//
// The base is any game of Fate: Rise to Power begun in the game itself under the name the scripts play by (ME in play-money.mjs, "Alex Carter"): the person he
// is, the countries and the map are taken from it, and his space, his character and his science from the script. The date is the day the script wrote it.
// The base is only read. Stop the server first, or start it again after (open.sh does).
import fs from "node:fs";
const [base, id, file, date] = process.argv.slice(2), GAMES = "server/data/games";
if (!date || !fs.existsSync(`${GAMES}/${base}/world.json`) || !/^[\w-]+$/.test(id) || fs.existsSync(`${GAMES}/${id}`)) { console.error("make-game.mjs <base game id> <new id, not used yet> <world.json of a script> <YYYY-MM-DD>"); process.exit(1); }
const read = (path) => JSON.parse(fs.readFileSync(path, "utf8")), made = read(file), dir = `${GAMES}/${id}`;
fs.cpSync(`${GAMES}/${base}`, dir, { recursive: true, filter: (from) => !/snapshots$/.test(from) });
const world = read(`${dir}/world.json`); for (const key of ["hisSpace", "character", "science"]) world[key] = made[key];
for (const key of ["whatChanged", "recordChanges", "nativeEvents", "lastJumpSummary", "lastJumpTargetDate"]) delete world[key];
// (The scripts never pay income tax. What they earned untaxed would all be taxed in the first skip, and leave him with nothing.)
delete world.character.taxable;
fs.writeFileSync(`${dir}/world.json`, JSON.stringify(world)); fs.writeFileSync(`${dir}/game.json`, JSON.stringify({ ...read(`${dir}/game.json`), gameDate: date }));
fs.writeFileSync(`${dir}/game-instance.json`, JSON.stringify({ ...read(`${dir}/game-instance.json`), id, name: id }, null, 2)); console.log(`${id}, ${date}: ${made.hisSpace.age.colonies.length} colonies`);
