/*! Open Historia — War Command: the fighting © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// War Command's engine (model.js says what it keeps). It is handed who holds each region, which regions border which
// (adjacency.js), the wars, each country's weight in a land war (runtime/countryWeight.js) and the War Command record,
// and it fights a span of days:
//
//   FRONTS     wherever a region of one side borders a region of the other in an active war, a front runs between
//              the two countries (frontsOf). It is the border itself: a region changes hands whole, and the line moves.
//   ARMIES     each country at war fields a handful of armies, sized by its weight and how far it is mobilised, given
//              out over its fronts by how long each is (deployArmies). They fill back up day by day; they lose men and
//              organisation fighting and get organisation back resting.
//   STANCE     each front, each side: an all-out offensive, a push, holding or digging in. The head of state's War
//              Council sets it; where he has not (or for a country nobody plays) its general decides from the odds
//              along that front (staffStance).
//   BATTLES    a side attacking picks the enemy's border regions to go for (its war aims first, then ground already
//              half taken, then the weakest), and each day compares its power against what defends there. At odds
//              it will attack at, the attack makes progress; a region falls at 100. Nothing is left to chance: the
//              same orders against the same armies give the same war, and each battle keeps its REASONS (odds,
//              generals, dug-in defenders, terrain, supply, a line spread thin) for the War Council and the story.
//   SUPPLY     regions of a side cut off from its main body are a pocket: armies fighting from it are short of
//              supply, and it defends at half strength.
//
// Out: the regions that changed hands, day by day (flips), every battle with its reasons, a dispatch a front for
// the countries played, and the record afterwards. Pure, deterministic, and loads in plain Node.

import { MOBILISATION, STANCES, TRAITS, councilOf, normalizeWarCommand } from "./model.js";

export const STRENGTH_PER_WEIGHT = 10;
export const MEN_PER_STRENGTH = 10000;
export const ARMIES_MOST_A_COUNTRY = 6;
export const FALLS_AT = 100;
// Progress a day of attack makes at given odds: nothing below ODDS_FLOOR, PROGRESS_SLOPE a day for each point of odds
// above it, at most PROGRESS_MOST a day.
export const ODDS_FLOOR = 0.7;
export const PROGRESS_SLOPE = 12;
export const PROGRESS_MOST = 35;
// The odds a stance attacks at (a cautious general waits for his own).
export const ODDS_TO_ATTACK = Object.freeze({ offensive: 0.9, push: 1.0 });
// How a stance fights: its attack (shared over its targets) and its defence.
export const STANCE_EFFECT = Object.freeze({
  offensive: { attack: 1.2, targets: 2, defence: 0.9, org: -7 },
  push: { attack: 1, targets: 1, defence: 1, org: -5 },
  hold: { attack: 0, targets: 0, defence: 1.1, org: 4 },
  "dig in": { attack: 0, targets: 0, defence: 1.3, org: 3 },
});
// Organisation below which a side's attack stops of itself (its men are spent).
export const SPENT_ORG = 25;
export const LOSS_A_DAY = 0.01;
export const POCKET_DEFENCE = 0.5;
export const POCKET_SUPPLY = 0.5;
// What of a side's power stands in any one region of its line: its reserves move along it to where it is attacked,
// so a line twice as long is not half as strong at each point (the square root of its length).
export const defenceShare = (length) => 1 / Math.sqrt(Math.max(1, length));

const list = (value) => (Array.isArray(value) ? value : []);
const clamp = (value, low, high) => Math.min(high, Math.max(low, value));
const r2 = (value) => Math.round(value * 100) / 100;
const pct = (value) => `${value >= 0 ? "+" : ""}${Math.round(value * 100)}%`;
const ordinal = (n) => `${n}${n % 100 >= 11 && n % 100 <= 13 ? "th" : ["th", "st", "nd", "rd"][n % 10] || "th"}`;

export const frontIdOf = (warId, a, b) => `${warId}:${a}|${b}`;

// The fronts of the active wars, as the map stands: { id, war, a, b, borderA: [regions of a facing b], borderB }.
// `a` is always of the war's first side.
export const frontsOf = ({ owners, neighbours, wars }) => {
  const fronts = [];
  for (const war of list(wars)) {
    if (war?.status && war.status !== "active") continue;
    const sideA = new Set(list(war.sideA));
    const sideB = new Set(list(war.sideB));
    const pairs = new Map();
    for (const [region, holder] of owners) {
      if (!sideA.has(holder)) continue;
      for (const other of neighbours.get(region) ?? []) {
        const enemy = owners.get(other);
        if (!sideB.has(enemy)) continue;
        const id = frontIdOf(war.id, holder, enemy);
        if (!pairs.has(id)) pairs.set(id, { id, war: war.id, a: holder, b: enemy, borderA: new Set(), borderB: new Set() });
        pairs.get(id).borderA.add(region);
        pairs.get(id).borderB.add(other);
      }
    }
    for (const front of [...pairs.values()].sort((x, y) => x.id.localeCompare(y.id))) fronts.push({ ...front, borderA: [...front.borderA].sort(), borderB: [...front.borderB].sort() });
  }
  return fronts;
};

// --- Armies -------------------------------------------------------------------------------------------------

// A country's armies brought to its strength now (its weight, as mobilised), and given out over its fronts. New ones
// are raised where it has fewer than its weight calls for; each army's ceiling is set so they add up to its strength.
export const deployArmies = (state, { country, weight, fronts }) => {
  const s = normalizeWarCommand(state);
  const council = councilOf(s, country);
  const field = MOBILISATION[council.mobilisation].field;
  const total = Math.max(1, weight * STRENGTH_PER_WEIGHT * field);
  const mine = s.armies.filter((army) => army.country === country);
  const wanted = clamp(Math.round(weight / 5), 1, ARMIES_MOST_A_COUNTRY);
  const armies = [...mine];
  const each = r2(total / Math.max(wanted, mine.length));
  for (let n = armies.length; n < wanted; n += 1) armies.push({ id: `${country}#army${n + 1}`, country, name: `${ordinal(n + 1)} Army`, front: "", strength: each, max: each, org: 100, xp: 0 });
  const myFronts = fronts.filter((front) => front.a === country || front.b === country);
  const lengthOf = (front) => (front.a === country ? front.borderA.length : front.borderB.length);
  // Keep each army on its front while that front stands; give the rest to where the line is longest for the men on it.
  const sized = armies.map((army) => ({ ...army, max: each, strength: Math.min(army.strength, each), front: myFronts.some((f) => f.id === army.front) ? army.front : "" }));
  for (const army of sized.filter((a) => !a.front)) {
    const need = myFronts
      .map((front) => ({ front, per: lengthOf(front) / (1 + sized.filter((a) => a.front === front.id).length) }))
      .sort((x, y) => y.per - x.per || x.front.id.localeCompare(y.front.id))[0];
    if (need) army.front = need.front.id;
  }
  return { ...s, armies: [...s.armies.filter((army) => army.country !== country), ...sized] };
};

// --- How strong a side is on a front ---------------------------------------------------------------------------

const generalOf = (s, country, frontId) => {
  const id = councilOf(s, country).fronts[frontId]?.general;
  return s.generals.find((g) => g.id === id && g.country === country && g.status === "serving") ?? null;
};
const traitSum = (general, key) => (general ? general.traits.reduce((sum, t) => sum + (TRAITS[t]?.[key] ?? 0), 0) + (key === "attack" || key === "defence" ? (general.skill - 2) * 0.05 : 0) : 0);
const armyPower = (army) => army.strength * (0.5 + army.org / 200) * (1 + Math.min(0.2, army.xp / 500)) * (army.strength < army.max * 0.15 ? 0.3 : 1);
const sidePower = (s, country, frontId) => s.armies.filter((a) => a.country === country && a.front === frontId).reduce((sum, a) => sum + armyPower(a), 0);
const sideOrg = (s, country, frontId) => {
  const mine = s.armies.filter((a) => a.country === country && a.front === frontId && a.strength > 0);
  return mine.length ? mine.reduce((sum, a) => sum + a.org * a.strength, 0) / mine.reduce((sum, a) => sum + a.strength, 0) : 0;
};

// A side's stance where nobody has ordered one: its general's, from the odds along the front. The side that began the
// war (its first side) goes over to the attack at lower odds; a war aim to defend never attacks.
export const staffStance = ({ mine, theirs, began = false, defendOnly = false }) => {
  const ratio = theirs > 0 ? mine / theirs : 9;
  const lean = began ? 0.2 : 0;
  if (!defendOnly && ratio >= 1.8 - lean) return "offensive";
  if (!defendOnly && ratio >= 1.25 - lean) return "push";
  if (ratio >= 0.7) return "hold";
  return "dig in";
};

// The regions of each side cut off from its main body: { supplied: Set of regions, pockets: Set }.
const supplyOf = (owners, neighbours, countries) => {
  const held = new Set([...owners].filter(([, holder]) => countries.has(holder)).map(([region]) => region));
  const seen = new Set();
  let biggest = new Set();
  const all = [];
  for (const start of held) {
    if (seen.has(start)) continue;
    const part = new Set([start]);
    seen.add(start);
    const queue = [start];
    while (queue.length) {
      const at = queue.pop();
      for (const next of neighbours.get(at) ?? []) if (held.has(next) && !seen.has(next)) { seen.add(next); part.add(next); queue.push(next); }
    }
    all.push(part);
    if (part.size > biggest.size) biggest = part;
  }
  const pockets = new Set(all.filter((part) => part !== biggest).flatMap((part) => [...part]));
  return { supplied: biggest, pockets };
};

// --- A span of days -------------------------------------------------------------------------------------------

// fightWar({ state, owners: Map region -> holder, neighbours, wars, weights: { [country]: weight }, players: [countries
// played], days, startDay = 0, regionName = (id) => id, terrain = (id) => defence multiplier, capitals = Set })
//   -> { state, owners, flips: [{ day, region, from, to, war, front }], battles, dispatches, fronts }
export const fightWar = ({ state, owners: ownersIn, neighbours, wars, weights = {}, players = [], days = 1, regionName = (id) => id, terrain = () => 1, capitals = new Set(), date = "" }) => {
  let s = normalizeWarCommand(state);
  const owners = new Map(ownersIn);
  const played = new Set(players);
  const flips = [];
  const battles = new Map();
  const startProgress = { ...s.progress };
  // The stance each side fought each front in on the first day (for the War Council: council.js).
  const stances = {};
  const activeWars = list(wars).filter((war) => !war?.status || war.status === "active");
  const weightOf = (country) => (Number(weights[country]) > 0 ? Number(weights[country]) : 6);

  for (let day = 1; day <= Math.max(0, Math.trunc(days)); day += 1) {
    const fronts = frontsOf({ owners, neighbours, wars: activeWars });
    if (!fronts.length) break;
    const countries = [...new Set(fronts.flatMap((f) => [f.a, f.b]))].sort();
    for (const country of countries) s = deployArmies(s, { country, weight: weightOf(country), fronts });
    // Supply, a side at a time, as the day begins.
    const supply = new Map();
    for (const war of activeWars) {
      for (const side of [war.sideA, war.sideB]) {
        const sideSet = new Set(list(side));
        const { pockets } = supplyOf(owners, neighbours, sideSet);
        for (const country of sideSet) supply.set(`${war.id}:${country}`, pockets);
      }
    }
    const engaged = new Map(); // army id -> "attack" | "defend"
    const attackStance = new Map(); // army id -> the stance it attacked in
    const losses = new Map(); // army id -> strength lost
    const fallen = [];
    for (const front of fronts) {
      const war = activeWars.find((w) => w.id === front.war);
      for (const [me, them, myBorder, theirBorder, began] of [[front.a, front.b, front.borderA, front.borderB, true], [front.b, front.a, front.borderB, front.borderA, false]]) {
        const council = councilOf(s, me);
        const general = generalOf(s, me, front.id);
        const enemyGeneral = generalOf(s, them, front.id);
        const myPower = sidePower(s, me, front.id) * (1 + traitSum(general, "attack"));
        const theirPower = sidePower(s, them, front.id);
        const aim = council.aims[front.war];
        const ordered = council.fronts[front.id]?.stance;
        const stance = ordered || staffStance({ mine: myPower, theirs: theirPower, began, defendOnly: aim?.goal === "defend" });
        const effect = STANCE_EFFECT[stance];
        if (day === 1) stances[front.id] = { ...(stances[front.id] ?? {}), [me]: stance };
        if (!effect.targets || myPower <= 0) continue;
        if (sideOrg(s, me, front.id) < SPENT_ORG) continue;
        const myPockets = supply.get(`${front.war}:${me}`) ?? new Set();
        const theirPockets = supply.get(`${front.war}:${them}`) ?? new Set();
        const mySupply = myBorder.length ? myBorder.filter((r) => !myPockets.has(r)).length / myBorder.length : 1;
        const supplyFactor = Math.min(1, POCKET_SUPPLY + (1 - POCKET_SUPPLY) * mySupply + traitSum(general, "supply"));
        // Their stance's defence, as their council or their general has it.
        const theirCouncil = councilOf(s, them);
        const theirStance = theirCouncil.fronts[front.id]?.stance || staffStance({ mine: theirPower, theirs: myPower, began: !began, defendOnly: theirCouncil.aims[front.war]?.goal === "defend" });
        const spread = Math.max(1, theirBorder.length);
        const targets = theirBorder
          .filter((region) => !council.vetoed.includes(region) && owners.get(region) === them)
          .map((region) => {
            const defence = theirPower * defenceShare(spread) * STANCE_EFFECT[theirStance].defence * (1 + traitSum(enemyGeneral, "defence")) * Number(terrain(region) || 1) * (capitals.has(region) ? 1.2 : 1) * (theirPockets.has(region) ? POCKET_DEFENCE : 1);
            const half = s.progress[region]?.by === me ? s.progress[region].n : 0;
            const score = (aim?.regions?.includes(region) ? 1000 : 0) + half * 5 + 100 / Math.max(0.01, defence);
            return { region, defence, score };
          })
          .sort((x, y) => y.score - x.score || x.region.localeCompare(y.region))
          .slice(0, Math.min(effect.targets + (stance === "offensive" && myPower > theirPower * 3 ? 1 : 0), theirBorder.length));
        const needed = Math.max(ODDS_TO_ATTACK[stance], general?.traits.includes("cautious") ? TRAITS.cautious.oddsNeeded : 0);
        for (const target of targets) {
          const attack = (myPower * effect.attack * supplyFactor) / targets.length;
          const odds = target.defence > 0 ? attack / target.defence : 9;
          const key = `${target.region}|${me}`;
          const battle = battles.get(key) ?? { id: `${date || "run"}:${key}`, war: front.war, front: front.id, region: target.region, name: regionName(target.region), attacker: me, defender: them, days: 0, odds: [], result: "held", lostA: 0, lostD: 0, reasons: [] };
          battles.set(key, battle);
          battle.days += 1;
          battle.odds.push(odds);
          const reasons = [`${odds >= 1 ? `${r2(odds)} to 1 for ${me}` : `${r2(1 / odds)} to 1 for ${them}`}`];
          if (general?.traits.length) reasons.push(`${me}'s general ${general.name} is ${general.traits.join(" and ")}`);
          if (enemyGeneral?.traits.length) reasons.push(`${them}'s general ${enemyGeneral.name} is ${enemyGeneral.traits.join(" and ")}`);
          if (theirStance === "dig in") reasons.push(`${them} was dug in (${pct(STANCE_EFFECT["dig in"].defence - 1)} defence)`);
          if (Number(terrain(target.region)) > 1) reasons.push(`hard ground (${pct(Number(terrain(target.region)) - 1)} defence)`);
          if (theirPockets.has(target.region)) reasons.push(`${them}'s defenders there were cut off`);
          if (supplyFactor < 1) reasons.push(`${me}'s armies were short of supply`);
          if (spread >= 8) reasons.push(`${them}'s line was spread over ${spread} regions`);
          if (capitals.has(target.region)) reasons.push("a capital, defended harder");
          battle.reasons = reasons;
          if (odds < needed) { battle.result = battle.result === "taken" ? "taken" : "held off"; continue; }
          // Losses, and the progress made.
          const lossA = LOSS_A_DAY * attack * clamp(1 / odds, 0.5, 2) * (1 + traitSum(general, "loss")) * (1 + traitSum(enemyGeneral, "enemyLoss"));
          const lossD = LOSS_A_DAY * 0.8 * Math.min(target.defence, theirPower) * clamp(odds, 0.5, 2) * (1 + traitSum(general, "enemyLoss"));
          for (const [country, amount, role] of [[me, lossA, "attack"], [them, lossD, "defend"]]) {
            const theirs = s.armies.filter((a) => a.country === country && a.front === front.id && a.strength > 0);
            const total = theirs.reduce((sum, a) => sum + a.strength, 0);
            for (const a of theirs) {
              losses.set(a.id, (losses.get(a.id) ?? 0) + (amount * a.strength) / Math.max(1e-6, total));
              if (engaged.get(a.id) !== "attack") engaged.set(a.id, role);
              if (role === "attack") attackStance.set(a.id, stance);
            }
          }
          battle.lostA += lossA;
          battle.lostD += lossD;
          const made = clamp(PROGRESS_SLOPE * (odds - ODDS_FLOOR), 0, PROGRESS_MOST);
          if (made <= 0) { battle.result = battle.result === "taken" ? "taken" : "stalled"; continue; }
          const was = s.progress[target.region]?.by === me ? s.progress[target.region].n : 0;
          const now = was + made;
          if (now >= FALLS_AT) {
            fallen.push({ region: target.region, from: them, to: me, war: front.war, front: front.id, general });
            battle.result = "taken";
            const { [target.region]: _gone, ...rest } = s.progress;
            s = { ...s, progress: rest };
          } else {
            s = { ...s, progress: { ...s.progress, [target.region]: { by: me, n: r2(now) } } };
            battle.result = "under attack";
          }
        }
      }
    }
    // The day's falls, its losses, organisation and the refill.
    for (const fall of fallen) {
      if (owners.get(fall.region) !== fall.from) continue;
      owners.set(fall.region, fall.to);
      flips.push({ day, region: fall.region, from: fall.from, to: fall.to, war: fall.war, front: fall.front });
      if (fall.general) s = { ...s, generals: s.generals.map((g) => (g.id === fall.general.id ? { ...g, xp: g.xp + 3, renown: g.renown + 1 } : g)) };
    }
    s = {
      ...s,
      armies: s.armies.map((army) => {
        const general = generalOf(s, army.country, army.front);
        const role = engaged.get(army.id);
        // Attacking wears organisation down (an offensive more than a push), defending a little; resting brings it back.
        const orgChange = role === "attack" ? STANCE_EFFECT[attackStance.get(army.id) ?? "push"].org : role === "defend" ? -3 : 5 * (1 + traitSum(general, "org"));
        const refill = army.max * MOBILISATION[councilOf(s, army.country).mobilisation].refill;
        const strength = clamp(army.strength - (losses.get(army.id) ?? 0) + (role ? refill / 2 : refill), 0, army.max);
        return { ...army, strength: r2(strength), org: Math.round(clamp(army.org + orgChange, 0, 100)), xp: army.xp + (role ? 1 : 0) };
      }),
    };
  }

  // Progress on a region its attacker no longer borders, or whose holder changed, is lost.
  const progress = Object.fromEntries(Object.entries(s.progress).filter(([region, entry]) => owners.get(region) !== entry.by && [...(neighbours.get(region) ?? [])].some((n) => owners.get(n) === entry.by)));
  s = { ...s, progress };
  const battleList = [...battles.values()].map((b) => ({
    ...b,
    odds: r2(b.odds.reduce((sum, o) => sum + o, 0) / Math.max(1, b.odds.length)),
    lostA: Math.round(b.lostA * MEN_PER_STRENGTH),
    lostD: Math.round(b.lostD * MEN_PER_STRENGTH),
    progress: b.result === "taken" ? FALLS_AT : Math.round(s.progress[b.region]?.by === b.attacker ? s.progress[b.region].n : 0),
    before: Math.round(startProgress[b.region]?.by === b.attacker ? startProgress[b.region].n : 0),
  }));
  const dispatches = dispatchesFor({ state: s, battles: battleList, flips, players: played, date, regionName });
  s = normalizeWarCommand({ ...s, battles: battleList, dispatches: [...s.dispatches, ...dispatches] });
  return { state: s, owners, flips, battles: battleList, dispatches, stances, fronts: frontsOf({ owners, neighbours, wars: activeWars }) };
};

// --- What the generals report ---------------------------------------------------------------------------------

const men = (n) => (n >= 1000 ? `${Math.round(n / 1000).toLocaleString("en-GB")},000` : String(Math.round(n)));
const join = (names) => (names.length <= 1 ? names.join("") : `${names.slice(0, -1).join(", ")} and ${names.at(-1)}`);

// Each front of each country played: what was taken and lost, what is under way and what stalled, and how its
// armies stand. Facts only, in the general's report; the story gives it his voice.
export const dispatchesFor = ({ state, battles, flips, players, date = "", regionName = (id) => id }) => {
  const s = normalizeWarCommand(state);
  const out = [];
  const fronts = new Set([...battles.map((b) => b.front), ...flips.map((f) => f.front)]);
  for (const country of players) {
    for (const front of [...fronts].sort()) {
      const mine = battles.filter((b) => b.front === front && (b.attacker === country || b.defender === country));
      if (!mine.length) continue;
      const general = generalOf(s, country, front);
      const taken = flips.filter((f) => f.front === front && f.to === country).map((f) => regionName(f.region));
      const lost = flips.filter((f) => f.front === front && f.from === country).map((f) => regionName(f.region));
      const lines = [];
      if (taken.length) lines.push(`Taken: ${join(taken)}.`);
      if (lost.length) lines.push(`Lost: ${join(lost)}.`);
      for (const b of mine.filter((x) => x.result === "under attack")) lines.push(`${b.attacker === country ? "Our attack on" : "They are attacking"} ${b.name}: ${b.progress}% of the way (${b.reasons[0]}).`);
      for (const b of mine.filter((x) => x.result === "held off" || x.result === "stalled")) lines.push(b.attacker === country ? `No attack on ${b.name}: the odds there were ${b.reasons[0]}.` : `They could not attack ${b.name}: ${b.reasons[0]}.`);
      const ours = mine.reduce((sum, b) => sum + (b.attacker === country ? b.lostA : b.lostD), 0);
      const theirs = mine.reduce((sum, b) => sum + (b.attacker === country ? b.lostD : b.lostA), 0);
      if (ours || theirs) lines.push(`Losses: about ${men(ours)} of ours, ${men(theirs)} of theirs.`);
      const armies = s.armies.filter((a) => a.country === country && a.front === front);
      if (armies.length) {
        const strength = armies.reduce((sum, a) => sum + a.strength, 0) / Math.max(1e-6, armies.reduce((sum, a) => sum + a.max, 0));
        const org = armies.reduce((sum, a) => sum + a.org, 0) / armies.length;
        lines.push(`Our ${armies.length === 1 ? armies[0].name : `${armies.length} armies`} at ${Math.round(strength * 100)}% strength, organisation ${Math.round(org)}%.`);
      }
      out.push({ date, country, front, general: general?.name ?? "", lines });
    }
  }
  return out;
};

export { STANCES };
