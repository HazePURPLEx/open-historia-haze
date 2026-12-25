# Swimwear, underwear and nightwear: handover (25 December 2026, about 15:10)

Branch `maker/r1-swim` (from `dc8ad7f33`). The work is about two thirds done: every garment exists and can be worn; seven of the files are older than their patterns; most have not been looked at closely.

## The job, as Claude A (Claude Chief) gave it

You work for Claude A on **Open Historia Haze**. The scene maker (`src/SceneMaker/js`, assets in `public/scene-maker/assets/people`) is its 3D page where the owner makes people. His words, 25 December 13:53: "also work on lingerie type clothing ... there is nothing wrong with swimwear cloths as humans wear these, it's just clothing." And before that: "don't do anything that can break rules please, i dont want it flagged for inappropriate content, remember we are just creating faces / bodies that look aesthetically pleasing."

Swimwear and lingerie as ordinary garments in the wardrobe, made and shown the way a high-street shop's catalogue would:
- Swimwear. Her: a one-piece swimsuit, a bikini, a sporty two-piece, a sarong to wear over them. Him: swim shorts, swim briefs, a rash vest.
- Lingerie and nightwear. Her: a lace-trimmed bra and briefs set, a bralette set, a bodysuit, a chemise, a robe, long pyjamas. Him: fitted boxer briefs, a robe, pyjama trousers.

**Keep it to clothing. These rules are firm:**
- Every garment is opaque cloth that properly covers what such a garment covers. Lace is a pattern at the edges over solid cloth, never see-through. The shape of a real garment: straps, seams, trim, ties.
- Only on people who are plainly grown-ups: shape age 30 in the pictures, usual build. (Everybody made in this project is 21 or more to look at.)
- Photograph them standing plainly, as on a shop's mannequin, front, side and back, in the ordinary light. No poses, no suggestive angles, no close-ups of the body.
- Nobody is ever undressed in a picture: put the next garment on in place of the last.
- Don't open, change or photograph anything of the bare body, anatomy or intimate movements in the code. If a garment can't be made without that, leave it out and say so in the report.
- Never a real person.

Also asked for: they follow slim, usual and heavier builds, and bend with the hips and shoulders without skin or another garment coming through. New rows go at the end of the right `WARDROBE` list, new keys only, marked `"home": true` or `"swim": true` so that Claude A can keep `anybody.js` from picking them: they are only worn when the owner picks them.

**The rules for every helper:** saved people must open as they were (never rename or remove a key, or change what one means). Build what is asked and nothing on top; no rules or limits of your own that aren't in the report. No AI calls. Push nothing unless Claude A or the owner says so; commit on your own branch only, every half hour. Don't touch `public/lang`, `notes.js`, `START-HERE.md`, `anybody.js`, `cast.js` or the board: list any new words he will read instead. Keep changes in shared files small, in rows of their own (`fit` puts the older clothes right, `wear` makes hats, belts, gloves, scarves, watches and necklaces). No `npm run build`, no full test suite: `node --test src/SceneMaker/js/people/*.test.js src/SceneMaker/js/page/describe.test.js`. Long lines, few comments, plain British English. Look at everything you make, always, and say honestly what is weak.

**Finish** with: a commit; a short report (what is new with keys and labels, files and sizes, what is still weak, new words he will read); and one sheet of pictures, front and side (`r1-swim.png`; it does not go in the repo).

## Setting up and building

    npm ci
    pip install -r tools/scene-maker-clothes/requirements.txt      # numba and scikit-image are needed as well as numpy, scipy, opencv and Pillow
    npm install --no-save playwright && npx playwright install chromium     # outside the repo is fine too
    export PLAYWRIGHT=/the/folder/of/node_modules/playwright       # look.mjs has another machine's path if this is not set

    tools/scene-maker-clothes/swim/all.sh her.bikini him.robe      # one garment after another, into the game's folder; OUT=/some/folder to try them first
    python3 tools/scene-maker-clothes/swim/shot.py /tmp/a.png 6 400 800 her.bikini:fsb her.robepj:qb her.swimsuit:f::heavy him.swimshorts:q:sit

- About 30 to 100 seconds and 1 to 2 GB a garment. The first one works out the bodies' shapes into `CLOTHES_CACHE` (`/tmp/scene-maker-clothes`, 260 MB) and takes longer. Checked in a clean clone: the patterns and the body load. Not checked: working out those shapes from nothing, and a whole build there.
- `swim/spec.py` has the outfits, colours and builds that `shot.py` knows by name, with garments worn under others among them. `swim/look3.mjs` is the helpers' photograph tool, which takes a `cam`; `shot.py` uses `look.mjs`.
- In the plain room some sides have a black background, in front of which dark cloth is hard to see. `place: "studio"` in `spec.py` may be better; it crashed only while that machine was out of memory.

## How it is made

- `swim.py` has every pattern. `next_to` makes what is worn next to the skin (slot `under`), the rest use the older makers (`upper`, `lower`, `gown`, `over`). `lace`, `bow`, `tape`, `sash`, `cord`, `side_panel` are the trimmings.
- **The bodies' files have no skin under the usual underwear.** So whatever goes in `under` has to cover at least that; `swim_check.py` says after each build "covers all it must" or "Error: … places left open". An Error means a hole: make the garment larger there, never the skin.
- **So there are no swim briefs for him:** his file has no skin down to the trunks' hems. Fitted swim trunks are there in their place. Say so in the report.
- `garment.py`: one new argument, `part_of` (whole pattern pieces in the second colour).
- `people.js`, `#under`: the older garments' files only say which triangles of the *old* underwear lie under them. For the new ones the page works it out, once for each two. **Not yet seen in a picture.**
- `names.js`: the rows. `tools.js`: the tab "Underwear" is now "Underwear and swimwear", and the little pictures may come from sheets `swim-her` and `swim-him`.
- `describe.js`: rows marked `home` or `swim` are left out of the list sent to the AI, so that it is sent no more than before (the owner's rule) and doesn't put them on anybody unasked. If the AI names one anyway, it is put on. That is a choice of mine: say so in the report.
- `stills.py spec swim` and `stills.py pack swim`: the little pictures, on sheets of their own.

## Where each one is

Keys and labels. Her: `under` swimsuit "Swimsuit", bikini "Bikini", sporty "Sporty two-piece", laceset "Lace-trimmed bra and briefs", bralette "Bralette and briefs", bodysuit "Bodysuit"; `top` pyjamatop "Pyjama top"; `bottom` sarongskirt "Sarong" (the page looks for "skirt" in the key), pyjamas "Pyjama trousers"; `onepiece` chemise "Chemise"; `over` robe "Dressing gown". Him: `under` boxerbriefs "Boxer briefs, fitted", swimtrunks "Swim trunks, fitted"; `top` rashvest "Rash vest"; `bottom` swimshorts "Swim shorts", pyjamas "Pyjama trousers"; `over` robe "Dressing gown".

**The file is older than the pattern: build these again first**
- her.sarongskirt (sat too low on the bikini, and the hem's notch in front was harsh), her.laceset and her.bralette (firmer over the bust), her.pyjamas and him.pyjamas (the cuffs were ragged on bare feet, now shorter), him.robe (its picture is 200 KB because of noise painted on it, now taken off; its cloth also had ripples like wood grain).

**Up to date, but not seen since it was changed**
- her.swimsuit (its side panels in another cloth were ragged; now a painted deeper shade), her.bikini (dark blotches from painted gathers, now gone), her.robe (ripples like wood grain, narrow lapels), her.sporty, her.bodysuit, him.swimtrunks (never seen at all).

**Seen, and good enough apart from what is said**
- her.pyjamatop (only seen under the robe), her.chemise (clings more than a chemise should; a straight line across the hips behind, where the shade changes: find out why), him.swimshorts (a dark line across the hips), him.boxerbriefs, him.rashvest (the seams at the armholes a little ragged).

The coverage check passed for every `under` garment as last built.

## What I was about to do

1. Build the six above again, then photograph everything front, side and back, and put right what shows.
2. Slim and heavier builds; then `sit` and `armsup`, fully dressed or in swimwear standing as in a catalogue, only to see whether anything comes through.
3. The new underwear under older clothes, for `#under`: `her.swimtee`, `her.swimjeans`, `her.bodytrousers`, `her.lacecami`, `her.braleslip`, `him.bbjeans`, `him.bbshirt` in `spec.py`.
4. The little pictures: `python3 stills.py spec swim`, `KEEP=/tmp/stills-files.json node look.mjs ../.. /tmp/stills.json x 256 256`, `python3 stills.py pack swim`. Until then the Clothes panel shows a plain icon for each.
5. The near tests (37 passed at this commit), the final sheet, the report, and delete this file and the scripts in `swim/` that are no longer needed if Claude A wants them gone.

New words he will read: the labels above, and "Underwear and swimwear".
