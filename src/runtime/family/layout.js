/*! Open Historia — where everybody stands on the family tree © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// A family as it is drawn, for a width: a small one whole, everybody upright with whom they are with beside them; a larger one with only the line he
// follows open, and how many come after each of the others in a button. Places are in the page's own points. Pure.
import { YOU, afterThem, childrenIn, parentsIn, partnersIn } from "./tree.js";

export const UPRIGHT = Object.freeze({ wide: 146, high: 196, face: 30, gap: 14 });
// (The same closer together, where that is what it takes to draw all of it.)
const CLOSE = 116;
export const LYING = Object.freeze({ wide: 200, high: 68, gapX: 16, gapY: 42 });
const GENERATIONS = 4;

// --- Whole ------------------------------------------------------------------------------------------------------------------------------------------
// One person with whom they are with, and everybody under them: { wide, at (where they stand in it), put(x, y) }.
const block = (tree, who, out, depth = 0) => {
  const { column: wide } = out, two = partnersIn(tree, who), past = two.filter((one) => one.how !== "together").reverse(), now = two.filter((one) => one.how === "together");
  const row = [...past, null, ...now], kids = childrenIn(tree, who);
  if (depth >= GENERATIONS && kids.length) return null;
  const groups = row.map((one) => ({ one, kids: kids.filter((kid) => { const other = parentsIn(tree, kid).find((parent) => parent !== who) || ""; return one ? other === one.with : !two.some((each) => each.with === other); }) })).filter((group) => group.kids.length);
  const below = groups.map((group) => ({ ...group, blocks: group.kids.map((kid) => ({ kid, block: block(tree, kid, out, depth + 1) })) }));
  if (below.some((group) => group.blocks.some((each) => !each.block))) return null;
  const under = below.reduce((sum, group) => sum + group.blocks.reduce((all, each) => all + each.block.wide, 0), 0) + Math.max(0, below.length - 1) * UPRIGHT.gap;
  const over = row.length * wide, whole = Math.max(over, under), left = (whole - over) / 2, me = left + (past.length + 0.5) * wide;
  return { wide: whole, at: me, put: (x, y) => {
    const faceY = y + UPRIGHT.face, at = (index) => x + left + (index + 0.5) * wide;
    // (The furthest first, so that a line to somebody further out runs behind whoever is nearer.)
    row.map((one, index) => ({ one, index })).filter(({ one }) => one).sort((a, b) => Math.abs(b.index - past.length) - Math.abs(a.index - past.length)).forEach(({ one, index }) => {
      out.lines.push({ kind: one.how || "child", d: `M${x + me} ${faceY}H${at(index)}` });
      out.cards.push({ key: one.with, x: at(index), y, love: true, of: who, two: one });
    });
    out.cards.push({ key: who, x: x + me, y });
    let next = x + (whole - under) / 2;
    below.forEach((group, order) => {
      const from = group.one ? at(row.indexOf(group.one)) + (row.indexOf(group.one) < past.length ? wide / 2 : -wide / 2) : x + me, top = group.one ? faceY : y + UPRIGHT.high - 40, bar = y + UPRIGHT.high - 22 + (order % 3) * 8 - 8;
      for (const { kid, block: each } of group.blocks) {
        out.lines.push({ kind: tree.people.get(kid).adopted ? "adopted" : "child", d: `M${from} ${top}V${bar}H${next + each.at}V${y + UPRIGHT.high}` });
        each.put(next, y + UPRIGHT.high); next += each.wide;
      }
      next += UPRIGHT.gap;
    });
  } };
};
const whole = (tree, who, room, { siblings = false, column: wide = UPRIGHT.wide }) => {
  const { high, face } = UPRIGHT, out = { lines: [], cards: [], upright: true, column: wide }, mine = block(tree, who, out);
  if (!mine) return null;
  const parents = parentsIn(tree, who), others = siblings ? [...new Set(parents.flatMap((parent) => childrenIn(tree, parent)))].filter((one) => one !== who && !tree.people.get(one).coming) : [];
  const all = others.length * wide + mine.wide;
  // (Their parents stand over them, and so may reach out further than anything under.)
  const x = Math.max(0, (parents.length - 1) * wide - others.length * wide - mine.at), width = Math.max(all + x, parents.length * wide);
  if (width > room) return null;
  const start = Math.max(0, (room - width) / 2) + x, top = parents.length ? high : 0, me = start + others.length * wide + mine.at;
  if (parents.length) {
    const at = parents.map((_, index) => me + (index - (parents.length - 1) / 2) * wide), two = parents.length > 1 && partnersIn(tree, parents[0]).find((one) => one.with === parents[1]);
    if (two) out.lines.push({ kind: two.how || "child", d: `M${at[0]} ${face}H${at[1]}` });
    parents.forEach((key, index) => out.cards.push({ key, x: at[index], y: 0 }));
    const from = `M${me} ${parents.length > 1 ? face : high - 40}V${high - 22}`;
    out.lines.push({ kind: tree.people.get(who).adopted ? "adopted" : "child", d: `${from}V${high}` });
    others.forEach((key, index) => { const at = start + (index + 0.5) * wide; out.lines.push({ kind: tree.people.get(key).adopted ? "adopted" : "child", d: `${from}H${at}V${high}` }); out.cards.push({ key, x: at, y: high }); });
  }
  mine.put(start + others.length * wide, top);
  const rows = [...new Set(out.cards.map((card) => card.y))].sort((a, b) => a - b);
  return { ...out, wide: room, high: rows.at(-1) + high, rows: rows.map((y) => ({ y: y + 20, far: y / high - (parents.length ? 1 : 0) })) };
};

// --- One line of it ----------------------------------------------------------------------------------------------------------------------------------
// `line`: [key, …] from whoever it is of down to the last one opened.
const folded = (tree, line, room) => {
  const { wide, high, gapX, gapY } = LYING, columns = Math.max(1, Math.floor((room + gapX) / (wide + gapX))), out = { lines: [], cards: [], rows: [], upright: false }, who = line[0];
  const x = (column) => column * (wide + gapX);
  let y = 0;
  const row = (keys, far, from, extra = () => ({})) => {
    out.rows.push({ y: y + 18, far });
    keys.forEach((key, index) => {
      const column = index % columns, at = y + Math.floor(index / columns) * (high + gapY), middle = x(column) + wide / 2;
      if (from) out.lines.push({ kind: tree.people.get(key).adopted ? "adopted" : "child", d: columns === 1 ? `M${from.x} ${from.y}V${at}` : index < columns ? `M${from.x} ${from.y}V${y - 14}H${middle}V${at}` : `M${from.x} ${from.y}V${y - 14}H${x(column) - gapX / 2}V${at - 14}H${middle}V${at}` });
      out.cards.push({ key, x: x(column), y: at, ...extra(key) });
    });
    y += Math.ceil(keys.length / columns) * (high + gapY);
  };
  const parents = parentsIn(tree, who);
  if (parents.length) {
    row(parents, -1, null);
    // (From between the two of them, where they stand beside each other.)
    const two = parents.length > 1 && columns > 1, how = two && partnersIn(tree, parents[0]).find((one) => one.with === parents[1])?.how;
    if (two) out.lines.push({ kind: how || "child", d: `M${wide} ${high / 2}H${wide + gapX}` });
    out.lines.push({ kind: tree.people.get(who).adopted ? "adopted" : "child", d: two ? `M${wide + gapX / 2} ${high / 2}V${y - 14}H${wide / 2}V${y}` : `M${wide / 2} ${high}V${y}` });
  }
  const partners = partnersIn(tree, who), shown = [who, ...partners.map((two) => two.with)];
  row(shown, 0, null, (key) => (key === who ? {} : { love: true, of: who, two: partners.find((two) => two.with === key) }));
  let above = out.cards.find((card) => card.key === who && !card.love);
  line.forEach((key, far) => {
    const kids = childrenIn(tree, key);
    if (!kids.length) return;
    row(kids, far + 1, { x: above.x + wide / 2, y: above.y + high }, (kid) => { const after = [...afterThem(tree, kid)]; return { open: line[far + 1] === kid, after: after.length, living: after.filter((one) => !tree.people.get(one).dead && !tree.people.get(one).coming).length }; });
    above = out.cards.findLast((card) => card.key === line[far + 1]) || above;
    if (line[far + 1] === undefined) above = null;
  });
  return { ...out, wide: Math.min(room, x(columns)), high: y };
};

// `open`: whom he has opened the line of, from whoever it is of: [key, …].
export const placed = (tree, who = YOU, { room = 1100, open = [] } = {}) => whole(tree, who, room, { siblings: true }) || whole(tree, who, room, { siblings: true, column: CLOSE }) || whole(tree, who, room, {}) || whole(tree, who, room, { column: CLOSE }) || folded(tree, [who, ...open], room);
