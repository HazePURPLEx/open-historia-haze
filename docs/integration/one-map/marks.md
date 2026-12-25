# What he owns, shown by how near he is (job 115)

Built with 40 made-up things, in Rise to Power, at 1600 by 900. The plan: "His mark on the map" in `plan.md` (branch `plan/one-map`).

| Looking at | He sees |
|---|---|
| The whole world | nothing of this (the gold edges are job 112) |
| A country | one small label a region: up to three kinds, most first, with how many. A press lists all of it |
| Close by | each thing on its own spot with its icon and its name; those too near to part are one gold number, and a press lists them |
| Down in a city | the people he knows as well |

A press on a home or a car opens Things at that very card; on a business its own page; on somebody, their page. A structure has no page: a press says what it is. While Yours is pressed, "Not on the map yet: 3" lists what has no place, and each opens where it is given one.

![The plan on the left, the game on the right: Britain above, London below](marks-beside-plan.webp)
![The list of a region's label, and what is not on the map yet](marks-lists.webp)

(The gold edges, the towns' names and the robots' badge in the plan's pictures are other jobs'.)

**B-465:** his robots are counted in the region's label, and their badge is drawn only from close by, so it can't stand in the sea. **B-462:** what a thing's name covers is told to whoever draws after it, so nothing is written over it, nor it over anything.

## How it fits

- `lifeMarks.js`: `lifeOn(things, model)` turns Claude L's list (`ownedOnMap`, job 114) into what is drawn, each with its region; `lifeAt` says what stands where; `lifeClose(view)` is true from close by. The two distances are `CLOSE` and `CITY`, in pixels to a kilometre.
- `openHis.js`: `pageOfThing` says where a thing is opened, `openLife` opens it.
- `LifeHere.jsx`: `LifeHere` the list, `NotPlaced` the button for what has no place yet.
- Where he studies and works is on the map from close by, as today, and not in the labels: he doesn't own it.

## Lines in files that are not mine

They go in together with this: without them a country he opens shows nothing of his. `owned` is what Claude L's list gives. `flatMap.js` is Claude K's, `PoliticalMap.jsx` Claude F's, `characterScreen.jsx` the Game team's.

```diff
diff --git a/src/Game/GameUI/characterScreen.jsx b/src/Game/GameUI/characterScreen.jsx
index e52e148f..27ae6db5 100644
--- a/src/Game/GameUI/characterScreen.jsx
+++ b/src/Game/GameUI/characterScreen.jsx
@@ -256,7 +256,7 @@ const PossessionCard = ({ item, withCategory, locked, fmt, write, onEdit, date =
     item.lastWorn && !item.wearing ? `Last worn ${formatGameDateReadable(item.lastWorn)}` : "",
   ].filter(Boolean).join(" · ");
   return (
-  <div className="ohc-card" style={{ display: "flex", flexDirection: "column", gap: "0.25rem" }}>
+  <div className="ohc-card" data-thing={item.id} style={{ display: "flex", flexDirection: "column", gap: "0.25rem" }}>
     <div style={{ alignItems: "baseline", display: "flex", gap: "0.4rem" }}>
       <span data-no-translate style={{ flex: 1, fontSize: "1.02rem", fontWeight: 700, minWidth: 0 }}>{item.quantity > 1 ? `${item.quantity}× ` : ""}{item.name}</span>
       {item.wearing && <span style={{ background: ACCENT_SOFT, borderRadius: "999px", color: ACCENT, fontSize: "0.76rem", fontWeight: 800, padding: "0.08rem 0.45rem" }}>Wearing</span>}
diff --git a/src/Game/PoliticalMap/PoliticalMap.jsx b/src/Game/PoliticalMap/PoliticalMap.jsx
index d8660383..9788f82d 100644
--- a/src/Game/PoliticalMap/PoliticalMap.jsx
+++ b/src/Game/PoliticalMap/PoliticalMap.jsx
@@ -28,7 +28,8 @@ import COLOURS_FIRST from "./colours.json";
 import { createFlatMap } from "./flatMap.js";
 import { latOf, lngOf, placeOf, scaleOfZoom } from "./geometry.js";
 import { holesOf } from "./marks.js";
-import { HereBox, LifeHere, openLife } from "./LifeHere.jsx";
+import { HereBox, LifeHere, NotPlaced, openLife } from "./LifeHere.jsx";
+import { lifeOn } from "./lifeMarks.js";
 import { MapKey } from "./MapKey.jsx";
 import { buildModel, provinceAt, spreadOf } from "./model.js";
 import { openHis } from "./openHis.js";
@@ -158,7 +159,7 @@ export function PoliticalMap({ shapes, game = "", covered = false, drawer = 0, e
   useLayoutEffect(() => {
     let waiting = 0;
     const left = () => { waiting = 0; if (map.current) writeLeft(game, { view: map.current.place() }); };
-    const own = createFlatMap(canvas.current, { men: men.current, room, off: () => buttons.current, names, still: reduceMotionEnabled, onClick: (province, how) => click.current?.(province, how), onTurf: (id, at) => setStreet((was) => (was?.id === id ? null : { id, at })), onLife: (mark, at) => { if (mark.rows.length === 1) openLife(mark.rows[0]); else setHere({ rows: mark.rows, at }); }, onView: () => { setHere(null); setStreet(null); waiting ||= window.setTimeout(left, LEFT_MS); }, start: readLeft(game).view, onDraw: window.__OH_FLAT_DRAWN__ || null });
+    const own = createFlatMap(canvas.current, { men: men.current, room, off: () => buttons.current, names, still: reduceMotionEnabled, onClick: (province, how) => click.current?.(province, how), onTurf: (id, at) => setStreet((was) => (was?.id === id ? null : { id, at })), onLife: (mark, at) => { if (mark.rows.length > 1 || !openLife(mark.rows[0])) setHere({ rows: mark.rows, at }); }, onView: () => { setHere(null); setStreet(null); waiting ||= window.setTimeout(left, LEFT_MS); }, start: readLeft(game).view, onDraw: window.__OH_FLAT_DRAWN__ || null });
     map.current = own;
     over.current = createStrikesOver(sky.current, own.view, { still: reduceMotionEnabled });
     const fit = () => { own.resize(window.innerWidth, window.innerHeight, Math.min(2, window.devicePixelRatio || 1)); bring.current?.(); };
@@ -179,7 +180,7 @@ export function PoliticalMap({ shapes, game = "", covered = false, drawer = 0, e
     return by;
   }, [world, when, showRobots]);
   // And the people and places in his life, on the same two.
-  const things = useSyncExternalStore(subscribeHisLife, getHisLife, getHisLife), life = useMemo(() => (showRobots ? things.map((one) => { const [x, y] = placeOf(one.lng, one.lat); return { x, y, kind: one.kind, name: one.name, where: one.where, detail: one.detail }; }) : NO_LIFE), [things, showRobots]);
+  const things = owned.things, unplaced = owned.waiting, life = useMemo(() => (showRobots ? lifeOn(things, model) : NO_LIFE), [things, showRobots, model]);
   // Whose streets are whose in the city he looks at (the Turf button).
   const ground = useMemo(() => (on?.turf ? cityGround(world, on.turf) : null), [world, on]), around = ground && street ? ground.find((one) => one.id === street.id) : null;
   const turf = useMemo(() => (ground ? { city: on.turf, ground, open: street?.id || "", fights: new Set(gangsOf(world).fights.flatMap((one) => (one.area ? [one.area] : ground.filter((area) => area.gang?.id === one.gang).map(({ id }) => id)))) } : null), [world, on, ground, street]);
@@ -341,6 +342,7 @@ export function PoliticalMap({ shapes, game = "", covered = false, drawer = 0, e
         {[{ key: "", name: "Plain" }, ...spreads.map((one) => one.layer)].map(({ key, name }) => <button key={key} type="button" aria-pressed={(layer?.key || "") === key} onClick={() => { if (key === "turf") setToTurf((times) => times + 1); choose({ layer: key }); }}>{name}</button>)}
       </div>}
       {on && <MapKey on={on} />}
+      {layer?.key === "yours" && !watch && <NotPlaced rows={unplaced} onOpen={setHere} />}
       {watch ? <Player bar={bar} watch={watch} date={day?.date} count={night && { name: watching.counted.find(({ id }) => id === watch.id)?.name || "", row: night[night.length - 1] || null, latest: night.length && watch.at < watch.last ? `${night[night.length - 1].name}: ${called(night[night.length - 1].ahead)}` : "", won: called(wonBy(night.at(-1), watching.night)), colours: chosen?.layer.colours, electors: electorsAll(watching.night) }} onPlay={watching.play} onGo={watching.go} onClose={watching.stop} />
         : !land && <>
           {watching.lately.slice(0, 2).map((war) => <button key={war.id} type="button" className="oh-flat-watch" onClick={() => showWar(war)}><span>Watch</span>: <span data-no-translate>{`${war.title}, ${formatGameDateReadable(war.from, "D MMM")} to ${formatGameDateReadable(war.to, "D MMM")}`}</span></button>)}
@@ -355,7 +357,7 @@ export function PoliticalMap({ shapes, game = "", covered = false, drawer = 0, e
       {watching.back && !watch && <button type="button" onClick={watching.lookBack}>Look back</button>}
     </div>
     {around && !watch && <HereBox key={around.id} at={street.at} label={around.name} onClose={closeStreet}><AreaPart unread={unread} area={around} world={world} date={date} player={player} round={round} onOpen={() => { setStreet(null); openPower({ place: land, tab: "underworld" }); }} /></HereBox>}
-    {here && <LifeHere rows={here.rows} at={here.at} onClose={() => setHere(null)} />}
+    {here && <LifeHere {...here} onClose={() => setHere(null)} />}
     {watch && watching.said && <p className="oh-flat-said" aria-live="polite" data-no-translate>{watching.said}</p>}
     {showCard && <aside className="oh-flat-card" ref={card} aria-live="polite" key={pick || land}>
       <PlaceCard view={past ? { ...view, warzones: [], damage: null } : view} within={pick ? [] : within} back={pick ? land : ""} by={layer?.key || ""} since={pick ? keptOf(world, pick).line.on : ""} onOpen={openHis} names={names} onPick={(id) => choose({ pick: id })} onBack={() => choose({ pick: null })} onClose={back}
diff --git a/src/Game/PoliticalMap/flatMap.js b/src/Game/PoliticalMap/flatMap.js
index 2b5be3c0..a1fc8342 100644
--- a/src/Game/PoliticalMap/flatMap.js
+++ b/src/Game/PoliticalMap/flatMap.js
@@ -3,7 +3,7 @@
 // changed and at no other time. What to show is told to it (show, setModel); paint.js draws it, PoliticalMap.jsx decides.
 import { provinceAt } from "./model.js";
 import { CLOSE_BY, direct, paint } from "./paint.js";
-import { lifeAt, lifeBoxes, lifeUnder, paintLife } from "./lifeMarks.js";
+import { lifeAt, lifeBoxes, lifeClose, lifeUnder, paintLife } from "./lifeMarks.js";
 import { paintSquads, squadsAt, squadUnder } from "./squads.js";
 import { areaUnder, paintTurf } from "./turfOver.js";
 import { createWarScene } from "./warScene.js";
@@ -35,8 +35,8 @@ export const createFlatMap = (canvas, { men = null, room = () => [0, 0, 0, 0], o
     const from = onDraw ? performance.now() : 0;
     paint(g, model, view, { ...shown, ...watched, hover, lift, pulse, phone: phone(), off: off(), names, scene: scene.wars.length ? scene : null });
     if (shown.turf) paintTurf(g, view, shown.turf, model.province.get(shown.turf.city.province).shape, streetOn || shown.turf.open, shown.him);
-    lives = shown.life?.length ? lifeAt(view, { life: shown.life, land: shown.land, him: shown.him, holderAt: (x, y) => provinceAt(model, x, y, 25)?.holder || "", off: off() }) : [];
-    squads = shown.robots?.size ? squadsAt(model, view, { robots: shown.robots, land: shown.land, pick: shown.pick, lift, phone: phone(), him: shown.him, off: [...off(), ...lifeBoxes(lives)] }) : [];
+    lives = shown.life?.length ? lifeAt(view, { life: shown.life, land: shown.land, him: shown.him, off: off() }) : [];
+    squads = shown.robots?.size && lifeClose(view) ? squadsAt(model, view, { robots: shown.robots, land: shown.land, pick: shown.pick, lift, phone: phone(), him: shown.him, off: [...off(), ...lifeBoxes(lives)] }) : [];
     if (squads.length) paintSquads(g, squads, view, squadOn && squads.find((one) => one.at === squadOn.at && one.label === squadOn.label && one.rows[0].name === squadOn.name));
     if (lives.length) paintLife(g, lives, view, lifeOn && lives.find((one) => one.rows.length === lifeOn.many && one.rows[0].name === lifeOn.name));
     drawMen();
```

## Not tried

Firefox (it can't be had on this machine), a real graphics card, the Atlas's ground (job 110), Claude L's real list, and his own robots' badge beside a name (only the test).
