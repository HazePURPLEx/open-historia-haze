/*! Open Historia — what his ledgers bring to a scene, and the positions for more than two © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// "Improve how sex works to include stuff like group sex" and, of piercings and tattoos, "how can we improve them to be
// mentioned during scenes" (HazePURPLEx, 2026-12-17). Here:
//
//   practicesFor   the Bedroom's practices for how many women are there: one for several is only theirs, and where the
//                  Bedroom names none for several, the usual ones by headcount, the women with each other among them
//   detailOfBeat   at most one thing of hers a beat may bring up: a piercing where that position makes it felt, a tattoo
//                  as her clothes come off, a photo she has agreed to; a new one's first time is a moment; never twice
//                  a night
//   keptTonight    what the beats say was settled for the ledgers (a photo taken, a night's training), filed with the night
//
// Pure, and runs in bare node.
import { visibleForScene } from "./personalRecords.js";
import { isGameDate, diffGameDays } from "./gameDates.js";
import { SHOTS, SHOT_LABEL, SKILLS, SKILL_LABEL, SKILL_MEANS, formsOf, skillWord } from "./threeFormsRecords.js";

const list = (value) => (Array.isArray(value) ? value : []);
const clean = (value) => String(value ?? "").replace(/\s+/g, " ").trim();
const fold = (value) => clean(value).toLocaleLowerCase();

// --- Positions for several -------------------------------------------------------------------------
export const GROUP_POSITIONS = Object.freeze([
  { women: 2, name: "Double Blowjob", does: "two of them on him with their mouths, sharing him", label: "Oral (him)" },
  { women: 2, name: "Stacked", does: "one lying on top of the other, him taking each in turn", label: "Sex" },
  { women: 2, name: "Side by Side", does: "both on all fours next to each other, him moving between them", label: "Sex" },
  { women: 2, name: "One Rides, One on His Face", does: "one riding him while the other sits on his face", label: "Sex" },
  { women: 2, name: "One Rides While They Kiss", does: "one riding him, the two of them kissing and touching over him", label: "Sex" },
  { women: 2, name: "Her Mouth on Her", does: "him behind one of them while she goes down on the other", label: "Sex" },
  { women: 2, name: "The Women Together", does: "the women with each other, him watching until he joins", label: "" },
  { women: 3, name: "One for Each", does: "one riding him, one on his face, the third with her mouth and hands wherever she likes", label: "Sex" },
  { women: 3, name: "In a Row", does: "all of them on all fours in a row, him working his way along", label: "Sex" },
  { women: 3, name: "Two on Her", does: "him inside one of them while the other two have their mouths and hands on her", label: "Sex" },
  { women: 3, name: "Daisy Chain", does: "each of them going down on the next, him joining where he likes", label: "" },
  { women: 4, name: "Everyone at Once", does: "nobody left out: some on him, some on each other, changing round", label: "Sex" },
].map(Object.freeze));
// The practices for a night with so many women. `bedroom`: as normalizeBedroom gives it.
export const practicesFor = (bedroom, women = 1) => {
  const own = list(bedroom?.practices).filter((practice) => (practice.women || 1) <= women);
  if (women < 2 || own.some((practice) => practice.women > 1)) return own;
  const names = new Set(own.map((practice) => fold(practice.name)));
  return [...own, ...GROUP_POSITIONS.filter((position) => position.women <= women && !names.has(fold(position.name))).map((position) => ({ id: `group-${fold(position.name).replace(/[^a-z]+/g, "-")}`, counts: "", ...position }))];
};
export const bedroomForNight = (bedroom, women = 1) => ({ ...bedroom, practices: practicesFor(bedroom, women) });

// --- What of hers a beat may bring up --------------------------------------------------------------
const MOUTH = /blow|69|sixty|mouth|oral|tongue|throat|kiss/;
const PIERCED = [
  [/tongue/, MOUTH, "he feels the stud move when her mouth is on him"],
  [/nipple/, /mission|legs|cowgirl|lotus|spoon|edge|ride|wall|breast|touch|suck/, "the lightest touch there goes straight through her"],
  [/clit|hood/, /down on|69|sixty|cowgirl|lotus|ride|grind|mission|face|mouth on her|finger/, "every bit of pressure on it lands harder, and she gets there faster"],
];
const seedOf = (text) => [...String(text ?? "")].reduce((sum, letter) => (Math.imul(sum, 31) + letter.codePointAt(0)) >>> 0, 7);
// { id, line } for this beat, or null. `asked`: his move, whose words name the position it goes to. `last`: the date of
// each woman's last night with him before this one, by name.
export const detailOfBeat = (scene, forms, { asked = "", last = {}, heat = 0, world = null } = {}) => {
  const beats = list(scene?.beats);
  const shown = new Set(beats.map((beat) => beat.detail).filter(Boolean));
  const now = fold(`${asked} ${list(beats.at(-1)?.acts).join(" ")}`);
  const started = beats.some((beat) => list(beat.acts).length);
  const early = beats.length >= 1 && beats.length <= 4;
  let registered = [];
  if (world && scene?.with?.length===1) {
    const contacts = list(world.circle?.people).filter(c=>fold(c.name)===fold(scene.with[0]));
    const c = contacts.length===1 && contacts[0];
    const r = c && world.household?.personal?.find(p=>p.id===c.id && (!p.name || fold(p.name)===fold(c.name)));
    registered = r?.appearance || [];
    const visible = visibleForScene(world,scene,c,r);
    const next = visible.filter(o=>!shown.has(o.id)).sort((a,b)=>Number(a.seen)-Number(b.seen))[0];
    if (next && beats.length<4 && !r?.paused) {
      const {id,owner,mark,seen}=next;
      const observer = owner==="player" ? c.name : "The player";
      const wearer = owner==="player" ? "the player" : c.name;
      const where = mark.location ? " on the "+mark.location : "";
      const familiar = seen ? "Recognition only. Refer back briefly, without asking the same question again." :
        "First sight. Let the observer notice it naturally and offer an opportunity to ask about it.";
      return {id,appearance:true,isNew:!seen,line:observer+" notices "+wearer+"'s "+mark.kind+" "+JSON.stringify(mark.label)+where+". "+familiar+" Do not assume its meaning."};
    }
  }
  const found = list(scene?.with).flatMap((name) => formsOf(forms, name).flatMap((entry) => {
    if (["piercing","tattoo"].includes(entry.kind) &&
        /\b(?:phone|audio only|voice call|text message|in darkness)\b/i.test(scene.place || "")) return [];
    if (shown.has(entry.id) || registered.some(m=>fold(m.label)===fold(entry.what))) return [];
    const isNew = isGameDate(entry.date) && (!isGameDate(last[name]) || diffGameDays(last[name], entry.date) >= 0);
    const first = isNew ? " He has not seen it on her before tonight: let it be a moment of its own, hers as much as his, and let one of his choices be about it." : " In passing, a few words, no more.";
    if (entry.kind === "piercing" && entry.status === "done") {
      const felt = PIERCED.find(([where]) => where.test(fold(entry.what)));
      if (felt ? !felt[1].test(now) : !early) return [];
      return [{ id: entry.id, isNew, line: `${name}'s ${entry.what} piercing: ${felt ? felt[2] : "it suits her, and he notices"}.${first}` }];
    }
    if (entry.kind === "tattoo" && entry.status === "done" && early) return [{ id: entry.id, isNew, line: `${name}'s tattoo, ${entry.what}: he sees it as her clothes come off, or later where the position shows it.${first}` }];
    if (entry.kind === "photo" && entry.status === "agreed") {
      const fits = entry.what === "nude" ? early : entry.what === "during" ? started : heat >= 70 || MOUTH.test(now);
      if (fits) return [{ id: entry.id, isNew: true, line: `${name} has agreed to ${entry.what === "claim" ? "The Claim, a photo of her with his dick on her face" : entry.what === "nude" ? "a nude photo" : "a photo of them during sex"}, and it has not been taken: let one of his choices be to take it now.` }];
    }
    return [];
  }));
  if (!found.length) return null;
  const fresh = found.find((one) => one.isNew);
  // One he knows already comes up on some nights, not every one.
  if (!fresh && (shown.size || seedOf(`${scene?.id}${found[0].id}`) % 2)) return null;
  const { id, line } = fresh || found[0];
  return { id, line };
};

// --- What he may ask for, and what is kept ----------------------------------------------------------
// The lines of the beats for his ledgers, each thing once (training once a skill a night), as [LEDGER] lines.
export const keptTonight = (scene) => {
  const lines = new Map();
  for (const line of list(scene?.beats).flatMap((beat) => list(beat.kept))) {
    const said = clean(line).replace(/^[-•*\s]*(?:\[LEDGER\])?\s*/i, "");
    if (!/^(?:photo|video|training|piercing|tattoo|order|terms|trying|pact|call|fantasy)\b/i.test(said) || !/\bname\s*:/i.test(said)) continue;
    const part = (key) => fold(said.match(new RegExp(`\\b${key}\\s*:\\s*([^|]+)`, "i"))?.[1]);
    lines.set([fold(said.split("|")[0]).split(" ")[0], part("name"), part("shot|skill|what")].join("|"), said.replace(/\s*\|\s*times\s*:[^|]*/i, ""));
  }
  return [...lines.values()].map((line) => `[LEDGER] ${line}`);
};
const taken = (scene, name, shot) => keptTonight(scene).some((line) => /photo/i.test(line) && fold(line).includes(fold(name)) && fold(line).includes(shot) && /taken/i.test(line));
// The buttons the scene screen shows for one woman: [{ key, label, move }].
export const asksTonight = (forms, name, scene = null) => {
  if (!name) return [];
  const mine = formsOf(forms, name);
  const training = mine.find((entry) => entry.kind === "training");
  const has = (shot) => mine.some((entry) => entry.kind === "photo" && entry.what === shot && entry.status === "taken") || taken(scene, name, shot);
  const SHOT_MOVES = { nude: `Ask ${name} for a nude photo`, during: `Ask ${name} for a photo of this, during sex`, claim: `Ask ${name} for The Claim: a photo with his dick on her face` };
  return [
    ...mine.filter((entry) => entry.kind === "fantasy" && entry.status === "wanted").slice(-4).map((entry) => ({ key: entry.id, label: `Her fantasy: ${entry.what}`, move: `Give ${name} what she has been wanting: ${entry.what}` })),
    ...SHOTS.filter((shot) => !has(shot)).map((shot) => ({ key: shot, label: `Photo: ${SHOT_LABEL[shot]}`, move: SHOT_MOVES[shot] })),
    { key: "video", label: "Film it", move: `Ask ${name} if he can film this` },
    ...SKILLS.map((skill) => ({ key: skill, label: `Train: ${SKILL_LABEL[skill]}`, move: `Train ${name}: ${SKILL_LABEL[skill]} (${SKILL_MEANS[skill]}; ${skillWord(training?.skills?.[skill])} so far)` })),
  ];
};
// What every beat is told of the ledgers. i18n-ignore: the model's instructions, never shown.
export const ledgerText = (scene, forms, detail) => {
  const some = list(scene?.with).some((name) => formsOf(forms, name).length);
  return [
    detail?.appearance ? detail.line : detail ? `Something of hers this beat may bring up, if it fits what is happening and only then: ${detail.line}` : "",
    some ? `Nothing else she has on her (a piercing, a tattoo) and no photo or order from before comes up in this beat unless he brings it up.` : "",
    list(scene?.with).some((name) => formsOf(forms, name).some((entry) => entry.kind === "training" && SKILLS.some((key) => entry.skills[key]))) ? "What she has been trained in shows in what she can do, by how far along she is (learning, good, his), without being named." : "",
    "kept: when he asked one of them for a photo, a video or training and this beat settles it, one line for it, else empty: photo | name: <her> | shot: nude, during or claim | status: taken or refused | said: <her words>; video | name: <her> | status: taken or refused; training | name: <her> | skill: deep, control or stamina (only once they have really worked on it). She says yes or no as herself. When he gives her something she has been wanting: fantasy | name: <her> | what: <as written> | status: done.",
  ].filter(Boolean).join("\n");
};
