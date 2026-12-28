/*! Open Historia — moving and clicking the flat Political map © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The canvas he moves about: drag, wheel, pinch, arrow keys, and a click that says what was under it. It draws when something has
// changed and at no other time. What to show is told to it (show, setModel); paint.js draws it, PoliticalMap.jsx decides.
import { provinceAt } from "./model.js";
import { CLOSE_BY, direct, paint } from "./paint.js";
import { lifeAt, lifeBoxes, lifeClose, lifeUnder, paintLife } from "./lifeMarks.js";
import { paintSquads, squadsAt, squadUnder } from "./squads.js";
import { areaUnder, paintTurf } from "./turfOver.js";
import { createWarScene } from "./warScene.js";
import { groundOn, NEAREST, putGround, streetTiles, watchGround } from "./ground.js";
import { createPlots, paintOwn, paintPlot } from "./plots/plots.js";
import { createNetLayer } from "./netLayer.js";
import { netMarkUnder } from "./netMarks.js";
import { wrapped } from "./geometry.js";
import { boxNear, nearTo } from "./round.js";

const NET_MS = 33, FLY_MS = 520, LIFT_MS = 170, PULSE_MS = 1500, CLICK_PX = 8;
// A country that would fill the screen from less than this much nearer is big enough as it is; and how clear of a card's edge a place is kept.
const NEAR_ENOUGH = 2, EDGE = 48;
// The world as he first sees it, in kilometres; on a phone, Europe with Africa and Asia beside it.
// (Kilometres on the map to a degree across it: what a globe of the same size has in its middle is this map's own scale there.)
const A_DEGREE = 111.32;
export const scaleAsGlobe = (radius, lat) => (radius * Math.PI / 180 * Math.cos(lat * Math.PI / 180)) / A_DEGREE;
const WORLD = [-19000, -11800, 19900, 7200], WORLD_PHONE = [-2600, -11000, 6200, -3200];
const between = (low, value, high) => Math.max(low, Math.min(high, value));

// `room()`: [top, right, bottom, left], how much of each side something else covers. `off()`: the buttons names keep out from under. `onClick(province or null, view)`. `onLife(mark, [x, y], pressed)`: he pressed
// somebody or something of his (lifeMarks.js), where that is on the screen. `onTurf(area id, [x, y])`: he pressed a city's area while its streets are shown. `onPlot(plot, [x, y])`: a plot between the Atlas's streets (plots/plots.js). `still()`:
// whether things should jump and not glide (Reduce motion). `start`: where he left it, { x, y, k }, or null for the whole world. `onDraw(ms)`: how long a picture took, for whoever measures it.
export const createFlatMap = (canvas, { men = null, room = () => [0, 0, 0, 0], off = () => [], onClick = () => {}, onLife = () => {}, onTurf = () => {}, onPlot = () => {}, still = () => false, names, onView = () => {}, onOut = null, onEdge = () => {}, onDraw = null, start: left = null } = {}) => {
  const g = canvas.getContext("2d"), over = men?.getContext("2d") || null;
  const view = { x: 0, y: 0, k: 0.04, width: 1, height: 1, ratio: 1 };
  const scene = createWarScene({ still });
  // The Net (netLayer.js), while `shown.net` is what he has on it: it is drawn in place of all the rest, and nothing of the rest is there to be pressed.
  let wires = null, flowing = 0, flowed = 0;
  let looping = 0, last = 0, watched = {}, dressed = false;
  let squads = [], squadOn = null, streetOn = "", lives = [], lifeOn = null, lifePressed = "", hoverAt = null;
  let plotOn = null;
  let model = null, shown = { land: null, pick: null }, hover = null, lift = 1, pulse = null, lighting = 0, waiting = 0, flight = 0, goal = null, raise = 0, glide = 0, gone = false, grounded = false;
  // The turns of the world on the screen, as it was last drawn (round.js): what can be pressed is there on each of them.
  let turns = [view];
  const phone = () => view.width <= 760;
  // (`shown.plots`: whether plots can be pressed now; `shown.plot`: the one he has open; `shown.own`: those he has bought.)
  const plots = createPlots({ address: streetTiles, onFound: () => { if (!gone) { hoverWait ||= requestAnimationFrame(readHover); draw(); } } }), plotsOn = () => Boolean(shown.plots && !shown.net && groundOn());

  const drawNow = () => {
    waiting = 0;
    if (!model || gone) return;
    const from = onDraw ? performance.now() : 0, ground = groundOn();
    // (The page's own look changes in the same picture: no blink of a map with nothing under it.)
    if (ground !== grounded) { grounded = ground; globalThis.document?.documentElement?.classList?.toggle("oh-flat-ground", ground); }
    if (ground) putGround(view);
    if (shown.net) {
      lives = []; squads = []; turns = [view]; view.homeAt = view.named = view.netAt = null;
      (wires ??= createNetLayer()).paint(g, model, view, { net: shown.net, seen: shown.seen, risk: shown.risk, into: shown.into, towns: shown.towns, names, off: off(), redraw: draw });
      drawMen();
      onDraw?.(performance.now() - from);
      return;
    }
    turns = paint(g, model, view, { ...shown, ...watched, ground, hover, lift, pulse, phone: phone(), off: off(), pointer: hoverAt, names, scene: scene.wars.length ? scene : null });
    if (shown.turf) for (const one of turns) paintTurf(g, one, shown.turf, model.province.get(shown.turf.city.province).shape, streetOn || shown.turf.open, shown.him);
    if (plotsOn()) { plots.look(view); if (shown.own?.length) paintOwn(g, view, shown.own); if (plotOn && plotOn.id !== shown.plot?.id) paintPlot(g, view, plotOn); if (shown.plot) paintPlot(g, view, shown.plot, { open: true }); }
    // (Each of his things and squads knows which turn it is on: he points at one of them, and not at the same one a world away.)
    const each = (list) => turns.flatMap((one) => list(one).map((mark) => ({ ...mark, turn: one.turn })));
    lives = shown.life?.length ? each((one) => lifeAt(one, { life: shown.life, land: shown.land, him: shown.him, off: off() })) : [];
    squads = shown.robots?.size && lifeClose(view) ? each((one) => squadsAt(model, one, { robots: shown.robots, land: shown.land, pick: shown.pick, lift, phone: phone(), him: shown.him, off: [...off(), ...lifeBoxes(lives)] })) : [];
    if (squads.length) paintSquads(g, squads, view, squadOn && squads.find((one) => one.at === squadOn.at && one.turn === squadOn.turn && one.label === squadOn.label && one.rows[0].name === squadOn.name));
    if (lives.length) paintLife(g, lives, view, lifeOn && lives.find((one) => one.turn === lifeOn.turn && one.rows.length === lifeOn.many && one.rows[0].name === lifeOn.name));
    drawMen();
    onDraw?.(performance.now() - from);
  };
  // The armies have a picture of their own above the map's, so that a fight can go on without the whole map being drawn for it.
  const drawMen = () => {
    if (!over || (!dressed && !scene.wars.length && !shown.net)) return;
    over.setTransform(view.ratio, 0, 0, view.ratio, 0, 0);
    over.clearRect(0, 0, view.width, view.height);
    if (shown.net) { dressed = true; wires?.points(over, view, still() ? 0 : performance.now()); return; }
    dressed = scene.wars.length > 0 && !shown.coloured?.shade;
    if (dressed) for (const one of turns) scene.troops(over, one, { land: shown.land, phone: phone() });
  };
  const draw = () => { if (!waiting && !gone) waiting = requestAnimationFrame(drawNow); if (shown.net) flow(); else if (scene.wars.length) live(); };
  // What travels the Net's lines, thirty pictures a second, on the canvas over the map: the map under it is not drawn for it. With Reduce motion none does.
  const flow = () => { if (!flowing && !gone && !still()) flowing = requestAnimationFrame(onward); };
  const onward = (now) => { flowing = 0; if (!shown.net) return; if (now - flowed >= NET_MS) { flowed = now; drawMen(); } flow(); };
  // While an army is on the move, or there is fighting to be seen: a picture for every step of it, thirty a second, and none once it
  // is out of sight. The map under it is drawn again only when the line has moved.
  const live = () => { if (looping || gone) return; last = performance.now(); looping = requestAnimationFrame(march); };
  const march = (now) => {
    looping = 0;
    if (shown.net) return;
    if (now - last < 30) { looping = requestAnimationFrame(march); return; }
    const moving = scene.tick(Math.min(0.05, Math.max(0.001, (now - last) / 1000)), view, { land: shown.land, phone: phone() });
    last = now;
    if (moving.ground) { cancelAnimationFrame(waiting); drawNow(); } else drawMen();
    if (!gone && (moving.ground || moving.men || (dressed && turns.some((one) => scene.alive(one, shown.land))))) looping = requestAnimationFrame(march);
  };
  const least = () => fit(WORLD, 1).k * 0.75;
  // (No further north or south than the map goes: one flown past its edge hopped back at the next touch. East and west it goes round.)
  const kept = ({ x, y, k }) => ({ k: between(least(), k, NEAREST), x, y: between(-16500, y, 8800) });
  const settle = () => { Object.assign(view, kept(view)); view.x = wrapped(view.x); };

  // The view that puts a box in the middle of what isn't covered.
  const fit = (box, share = 0.95, most = 2.2) => {
    const [top, right, bottom, left] = room(), wide = Math.max(60, view.width - left - right), high = Math.max(60, view.height - top - bottom);
    const k = Math.min(most, Math.min(wide / Math.max(1, box[2] - box[0]), high / Math.max(1, box[3] - box[1])) * share);
    return { k, x: (box[0] + box[2]) / 2 - (left - right) / 2 / k, y: (box[1] + box[3]) / 2 - (top - bottom) / 2 / k };
  };
  const halt = () => { cancelAnimationFrame(flight); cancelAnimationFrame(glide); flight = glide = 0; goal = null; };
  const go = (to) => {
    halt();
    // (The short way round.)
    goal = to = kept({ ...to, x: nearTo(to.x, view.x) });
    const from = { ...view }, start = performance.now(), long = still() ? 0 : FLY_MS;
    const step = (now) => {
      // (A picture can be timed a little before he pressed. With Reduce motion there is no way there: it is there in the first picture, B-508.)
      const t = long ? between(0, (now - start) / long, 1) : 1, e = t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2;
      view.k = from.k * (to.k / from.k) ** e;
      // (Straight to the place on the screen, however far it zooms on the way.)
      const m = Math.abs(to.k - from.k) < 1e-6 ? e : (1 / from.k - 1 / view.k) / (1 / from.k - 1 / to.k);
      view.x = wrapped(from.x + (to.x - from.x) * m); view.y = from.y + (to.y - from.y) * m;
      onView(view);
      draw();
      flight = t < 1 ? requestAnimationFrame(step) : 0;
      if (!flight) goal = null;
    };
    flight = requestAnimationFrame(step);
  };
  // Brings a box clear of whatever covers part of the screen, or where there is no room for all of it the place `at` in it, by the least the
  // map has to move, and as near as it is. (From wherever it is on its way to.) `seen`: only what is on the screen, so that a place he has moved
  // away from is not gone back to. No box: the place alone.
  const clear = (place, spot = null, { seen = false } = {}) => {
    // (On the turn of the world he pressed it on, or the nearest.)
    const from = goal || view, box = place && boxNear(place, spot ? nearTo(spot[0], from.x) : from.x), at = spot && [nearTo(spot[0], box ? (box[0] + box[2]) / 2 : from.x), spot[1]];
    const [top, right, bottom, left] = room(), px = (x) => (x - from.x) * from.k + view.width / 2, py = (y) => (y - from.y) * from.k + view.height / 2;
    if (seen && (at ? px(at[0]) < 0 || px(at[0]) > view.width || py(at[1]) < 0 || py(at[1]) > view.height : px(box[2]) < 0 || px(box[0]) > view.width || py(box[3]) < 0 || py(box[1]) > view.height)) return;
    const need = (low, high, spot, start, end) => {
      if (box && high - low <= end - start) return low < start ? start - low : high > end ? end - high : 0;
      const edge = Math.min(EDGE, Math.max(0, end - start) / 4);
      return spot === null ? 0 : spot < start + edge ? start + edge - spot : spot > end - edge ? end - edge - spot : 0;
    };
    const dx = need(box && px(box[0]), box && px(box[2]), at && px(at[0]), left, view.width - right), dy = need(box && py(box[1]), box && py(box[3]), at && py(at[1]), top, view.height - bottom);
    if (Math.abs(dx) + Math.abs(dy) > 1) go({ k: from.k, x: from.x - dx / from.k, y: from.y - dy / from.k });
  };
  const zoomBy = (times, px = view.width / 2, py = view.height / 2) => {
    halt();
    const next = between(least(), view.k * times, NEAREST);
    view.x += (px - view.width / 2) * (1 / view.k - 1 / next);
    view.y += (py - view.height / 2) * (1 / view.k - 1 / next);
    view.k = next;
    settle(); onView(view); draw();
  };
  const moveBy = (dx, dy) => { view.x -= dx / view.k; view.y -= dy / view.k; settle(); onView(view); draw(); };
  // (From far off his own country is small: anywhere close by that is nobody else's land counts as it.)
  const exact = (px, py) => provinceAt(model, (px - view.width / 2) / view.k + view.x, (py - view.height / 2) / view.k + view.y);
  const his = (px, py) => (turns.some(({ homeAt: at }) => at && px > at[0] && px < at[2] && py > at[1] && py < at[3]) ? model.country.get(shown.home)?.provinces[0] || null : null);
  // (And a small one's gold mark, which stands off its land, is that country: netMarks.js.)
  const marked = (px, py) => { const mark = netMarkUnder(turns.flatMap(({ netAt }) => netAt || []).filter(({ away }) => away), [px, py]); return (mark && model.country.get(mark.name)?.provinces[0]) || null; };
  const under = (px, py, near = 12) => (model ? marked(px, py) || (view.homeAt && exact(px, py)) || his(px, py) || provinceAt(model, (px - view.width / 2) / view.k + view.x, (py - view.height / 2) / view.k + view.y, near / view.k) : null);

  // What a press on the Net is on: a country by its ring, or by its land.
  const onWires = (px, py) => { const ring = wires?.ringAt([px, py]); return (ring && model?.country.get(ring)?.provinces[0]) || under(px, py); };

  // --- His hand on it --------------------------------------------------------------------------------------------------------
  const fingers = new Map();
  let moved = 0, trail = [], hoverWait = 0;
  const at = (event) => { const box = canvas.getBoundingClientRect(); return [event.clientX - box.left, event.clientY - box.top]; };
  const onDown = (event) => {
    if (event.pointerType === "mouse" && event.button !== 0) return;
    canvas.setPointerCapture?.(event.pointerId);
    fingers.set(event.pointerId, at(event));
    // (A press alone leaves the map on its way, or the second of two quick ones left it half way there; a drag or a second finger stops it.)
    if (fingers.size === 1) { moved = 0; trail = []; cancelAnimationFrame(glide); glide = 0; } else { moved = 99; halt(); }
  };
  // The area of a city he has open whose streets are shown (turfOver.js), or "".
  const street = (px, py) => (shown.turf && !shown.net && exact(px, py)?.id === shown.turf.city.province ? areaUnder(shown.turf.city, (px - view.width / 2) / view.k + view.x, (py - view.height / 2) / view.k + view.y) : "");
  const plotAt = (px, py) => (plotsOn() ? plots.at(view, (px - view.width / 2) / view.k + view.x, (py - view.height / 2) / view.k + view.y, shown.own) : null);
  const readHover = () => {
    hoverWait = 0;
    if (shown.net) { canvas.style.cursor = hoverAt && onWires(...hoverAt)?.holder ? "pointer" : "grab"; return; }
    const area = hoverAt ? street(...hoverAt) : "";
    if (area !== streetOn) { streetOn = area; draw(); }
    const land = hoverAt && !area ? plotAt(...hoverAt) : null;
    if (land?.id !== plotOn?.id) { plotOn = land; draw(); }
    if (scene.point(hoverAt, turns, { land: shown.land, phone: phone() })) drawMen();
    const next = hoverAt ? under(...hoverAt) : null, on = hoverAt && squads.length ? squadUnder(squads, hoverAt) : null, was = squadOn;
    squadOn = on ? { at: on.at, turn: on.turn, label: on.label, name: on.rows[0].name } : null;
    const mark = hoverAt && lives.length ? lifeUnder(lives, hoverAt) : null, wasLife = lifeOn;
    // (The one whose list he has opened keeps its words to itself till the pointer is off it: they showed round the edges of the list.)
    if (mark?.rows[0].name !== lifePressed) lifePressed = "";
    lifeOn = mark && !lifePressed ? { name: mark.rows[0].name, many: mark.rows.length, turn: mark.turn } : null;
    if (next === hover) { if (was?.at !== squadOn?.at || was?.turn !== squadOn?.turn || was?.name !== squadOn?.name || wasLife?.name !== lifeOn?.name || wasLife?.turn !== lifeOn?.turn || wasLife?.many !== lifeOn?.many) draw(); return; }
    hover = next;
    canvas.style.cursor = next || mark ? "pointer" : "grab";
    draw();
  };
  const onMove = (event) => {
    const was = fingers.get(event.pointerId), now = at(event);
    if (!was) { if (event.pointerType === "mouse") { hoverAt = now; hoverWait ||= requestAnimationFrame(readHover); } return; }
    if (fingers.size === 2) {
      const apart = () => { const [a, b] = [...fingers.values()]; return Math.max(1, Math.hypot(a[0] - b[0], a[1] - b[1])); }, middle = () => { const [a, b] = [...fingers.values()]; return [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; };
      const before = apart(), centre = middle();
      fingers.set(event.pointerId, now);
      const next = middle();
      moveBy(next[0] - centre[0], next[1] - centre[1]);
      zoomBy(apart() / before, ...next);
      return;
    }
    fingers.set(event.pointerId, now);
    moved += Math.abs(now[0] - was[0]) + Math.abs(now[1] - was[1]);
    if (moved < CLICK_PX) return;
    if (flight) halt();
    trail.push([now[0] - was[0], now[1] - was[1], performance.now()]);
    if (trail.length > 6) trail.shift();
    moveBy(now[0] - was[0], now[1] - was[1]);
  };
  const onUp = (event) => {
    if (!fingers.delete(event.pointerId) || fingers.size) return;
    // (A finger has no pointer to hold over a counter: a press opens it, and the next one anywhere closes it.)
    if (moved < CLICK_PX && !shown.net && event.pointerType !== "mouse" && scene.point(at(event), turns, { land: shown.land, phone: phone(), slack: 12 })) { drawMen(); if (scene.pointed) return; }
    if (moved < CLICK_PX) { const [x, y] = at(event), mark = lifeUnder(lives, [x, y], event.pointerType === "mouse" ? 2 : 11); if (mark) { lifePressed = mark.rows[0].name; lifeOn = null; draw(); onLife(mark, [mark.x, mark.y], [x, y]); return; } const area = street(x, y); if (area) { onTurf(area, [x, y]); return; } const plot = plotAt(x, y); if (plot) { onPlot({ ...plot, at: [(x - view.width / 2) / view.k + view.x, (y - view.height / 2) / view.k + view.y] }, [x, y]); return; } onClick(shown.net && !shown.towns ? onWires(x, y) : under(x, y), { direct: (province) => direct(province, view), at: [(x - view.width / 2) / view.k + view.x, (y - view.height / 2) / view.k + view.y] }); return; }
    // (Let go while moving, it runs on a little.)
    const now = performance.now(), last = trail.filter(([, , when]) => now - when < 90);
    if (still() || last.length < 2) return;
    let [vx, vy] = last.reduce(([x, y], [dx, dy]) => [x + dx, y + dy], [0, 0]).map((sum) => sum / Math.max(16, now - last[0][2]) * 16);
    const run = () => { vx *= 0.92; vy *= 0.92; if (Math.hypot(vx, vy) < 0.3) { glide = 0; return; } moveBy(vx, vy); glide = requestAnimationFrame(run); };
    if (Math.hypot(vx, vy) > 2) glide = requestAnimationFrame(run);
  };
  const onCancel = (event) => { fingers.delete(event.pointerId); };
  const onLeave = (event) => { hoverAt = null; lifePressed = ""; if (event.pointerType === "mouse" && scene.point(null, turns)) drawMen(); if (hover || squadOn || lifeOn || streetOn || plotOn) { streetOn = ""; plotOn = null; hover = squadOn = lifeOn = null; draw(); } };
  // (Turned further out than the whole world, a few times over: he goes on up, into space.)
  // (Come down out of space by the wheel, the same turn of it takes him no nearer: a new one does.)
  let outward = 0, lastOut = 0, landed = 0, carried = 0;
  const onWheel = (event) => {
    event.preventDefault(); const now = performance.now(); if ((now - carried < 220 && now - landed < 2500) || (event.deltaY < 0 && now - landed < 1000)) { carried = now; return; } if (event.deltaY > 0 && view.k <= least() * 1.001) { outward = now - lastOut < 700 ? outward + 1 : 1; lastOut = now; if (outward === 1) onEdge(); if (outward > 2) { outward = 0; onOut?.(); return; } } else outward = 0;
    zoomBy(Math.exp(-event.deltaY * (event.deltaMode ? 0.05 : event.ctrlKey ? 0.01 : 0.0016)), ...at(event));
  };
  const onKey = (event) => {
    const step = { ArrowLeft: [60, 0], ArrowRight: [-60, 0], ArrowUp: [0, 60], ArrowDown: [0, -60] }[event.key];
    if (step) moveBy(...step); else if (event.key === "+" || event.key === "=") zoomBy(1.4); else if (event.key === "-") zoomBy(1 / 1.4); else return;
    event.preventDefault();
  };
  const heard = [["pointerdown", onDown], ["pointermove", onMove], ["pointerup", onUp], ["pointercancel", onCancel], ["pointerleave", onLeave], ["keydown", onKey]];
  for (const [name, listener] of heard) canvas.addEventListener(name, listener);
  canvas.addEventListener("wheel", onWheel, { passive: false });
  const unwatch = watchGround(() => { cancelAnimationFrame(waiting); drawNow(); });

  const home = () => fit(phone() ? WORLD_PHONE : WORLD, phone() ? 1 : 1.03);
  return {
    view, draw, zoomBy, under,
    setModel: (next) => { model = next; hover = hover ? next.province.get(hover.id) ?? null : null; draw(); },
    // What is opened, picked, coloured by, and stands on it (paint.js, `state`). A province newly picked lifts out.
    show: (next) => {
      const picked = next.pick && next.pick !== shown.pick;
      const had = Boolean(shown.net);
      shown = { ...shown, ...next };
      if (!had && shown.net) { hover = squadOn = lifeOn = null; streetOn = ""; scene.point(null, turns); canvas.style.cursor = "grab"; }
      if (picked) {
        cancelAnimationFrame(raise);
        lift = still() ? 1 : 0;
        const start = performance.now(), step = (now) => { lift = between(0, (now - start) / LIFT_MS, 1); draw(); raise = lift < 1 ? requestAnimationFrame(step) : 0; };
        if (!lift) raise = requestAnimationFrame(step);
      }
      draw();
    },
    // A day of the wars he is looking at (warScene.js, show), and with it { taken, recolour, beside } for the ground (paint.js).
    war: (wars, { play = false, ...ground } = {}) => { watched = ground; scene.show(wars, { play }); draw(); },
    // What a skip changed, province ids: lit once, and let go.
    pulse: (ids) => {
      cancelAnimationFrame(lighting);
      if (!ids.length || still()) { pulse = null; return; }
      const start = performance.now(), step = (now) => { const t = (now - start) / PULSE_MS; pulse = t < 1 ? { ids, light: Math.sin(Math.PI * Math.min(1, t * 1.6 > 0.5 ? 0.5 + (t - 0.3125) * 0.727 : t * 1.6)) } : null; draw(); lighting = pulse ? requestAnimationFrame(step) : 0; };
      lighting = requestAnimationFrame(step);
    },
    flyTo: (box, share, most) => { if (box) go(fit(box, share, most)); },
    // To a place, no nearer than it already is where that is near enough.
    flyToPlace: ([x, y], k = view.k) => { const to = fit([x, y, x, y]), near = between(least(), Math.max(k, view.k), NEAREST), [top, right, bottom, left] = room(); go({ k: near, x: x - (left - right) / 2 / near, y: to.k ? y - (top - bottom) / 2 / near : y }); },
    clear,
    // A country opened: nearer where it is still small on the screen, and never further off. Pressed close by on land of its own that lies away
    // from the rest of it (Greenland, the Falklands), it is that land he meant: he isn't taken across an ocean to the rest.
    open: (box, at) => {
      const { k } = goal || view, to = fit(box), on = at && nearTo(at[0], (box[0] + box[2]) / 2), away = at && k > CLOSE_BY && !(on >= box[0] && on <= box[2] && at[1] >= box[1] && at[1] <= box[3]);
      // (Opened by a link, with no place pressed, one too big for the screen comes in by its middle: it stayed where it was, B-490.)
      if (away) clear(null, at); else if (to.k > k * NEAR_ENOUGH) go(to); else clear(box, at || [(box[0] + box[2]) / 2, (box[1] + box[3]) / 2]);
    },
    goHome: () => go(home()),
    // Come down on it out of space: over a place at once, so near, and a little nearer still.
    land: ([x, y], k) => { landed = carried = performance.now(); halt(); Object.assign(view, { x, y, k }); settle(); onView(view); draw(); go({ x, y, k: k * 1.3 }); },
    // Where it is, or is on its way to.
    place: () => { const { x, y, k } = goal || view; return { x: wrapped(x), y, k }; },
    // `width` and `height` in the page's pixels. The first time it is where he left it, or the whole world; after that it stays where it is.
    resize: (width, height, ratio) => {
      const first = view.width === 1;
      Object.assign(view, { width, height, ratio });
      canvas.width = Math.round(width * ratio); canvas.height = Math.round(height * ratio);
      if (men) { men.width = canvas.width; men.height = canvas.height; }
      if (first) Object.assign(view, left || home());
      settle();
      // (At once, or the resized canvas is blank for a frame.)
      cancelAnimationFrame(waiting);
      drawNow();
    },
    destroy: () => {
      plots.destroy();
      gone = true;
      unwatch(); if (grounded) document.documentElement.classList.remove("oh-flat-ground");
      halt(); cancelAnimationFrame(raise); cancelAnimationFrame(looping); cancelAnimationFrame(flowing); cancelAnimationFrame(lighting); cancelAnimationFrame(waiting); cancelAnimationFrame(hoverWait);
      for (const [name, listener] of heard) canvas.removeEventListener(name, listener);
      canvas.removeEventListener("wheel", onWheel);
    },
  };
};
