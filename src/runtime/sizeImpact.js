/*! Open Historia — what his size does to her © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// "Maybe focus on his dick size and the impact it has on women sexually, really focus on the sex aspect … many features"
// and none of them negative (HazePURPLEx, 2026-12-17). What his body is stays in the Bedroom's His body, in his words, and
// nothing here speaks where that is empty. Here:
//
//   takes      how much of him she takes, from how used to him she is (sceneEase.js): half at first, then most, then all;
//              the first time it is all of him is a moment of its own, kept on her profile with its date
//   impactOf   the one thing about his size a beat dwells on, fitting what they are doing, never the same twice a night
//   SIZE_MOVES what he can do with it on the scene screen
//
// Pure, and runs in bare node.
import { easeOf } from "./sceneEase.js";

const list = (value) => (Array.isArray(value) ? value : []);
const clean = (value) => String(value ?? "").replace(/\s+/g, " ").trim();
const fold = (value) => clean(value).toLocaleLowerCase();
const seedOf = (text) => [...String(text ?? "")].reduce((sum, letter) => (Math.imul(sum, 31) + letter.codePointAt(0)) >>> 0, 7);
export const profileOf = (household, name) => list(household?.profiles).find((profile) => fold(profile?.name) === fold(name)) || null;
export const hasSize = (household) => Boolean(clean(household?.bedroom?.body));

// --- How much of him she takes ---------------------------------------------------------------------
export const ALL_FROM = 85;
// 40 to 100, the percent of him she takes tonight.
export const takesOf = (profile) => { const ease = easeOf(profile); return ease >= ALL_FROM ? 100 : Math.min(95, Math.round(40 + ease * 0.62)); };
export const takesWord = (share) => (share >= 100 ? "all of him" : share >= 85 ? "nearly all of him" : share >= 65 ? "most of him" : "about half of him");
// Where his length is written in inches (bedroom.inches): "6 of your 8 inches".
export const inchesOf = (profile, inches) => (inches > 0 ? Math.round((takesOf(profile) / 100) * inches * 2) / 2 : null);

// --- What he can do with it ------------------------------------------------------------------------
export const SIZE_MOVES = Object.freeze([
  { label: "Let her look", move: "Let her take a good long look at his size" },
  { label: "Both hands", move: "Have her hold him in both hands and feel the size of him" },
  { label: "Inch by inch", move: "Give it to her slowly, inch by inch, and stop after each one" },
  { label: "Just the tip", move: "Give her only the tip, over and over, until she asks for the rest of his size" },
  { label: "All of it", move: "Give her as deep as she can take, all of it if she wants it" },
  { label: "Hold it there", move: "Go as deep as she likes and hold it there without moving, so she feels the size of him" },
  { label: "All the way out", move: "Pull almost all the way out and slide the full length back in, slowly, again and again, deep" },
  { label: "Make her say it", move: "Make her say out loud what his size is doing to her" },
]);

// --- What a beat dwells on --------------------------------------------------------------------------
// `when`: the acts it fits (any, where left out). `from`, `to`: how used to him she is. Each is what to show, never words
// to say.
export const IMPACTS = Object.freeze([
  { id: "hand", when: /blow|69|hand|mouth|strok/, says: "her hand on him: her fingers do not meet round him, and she looks at that and wants him more for it" },
  { id: "jaw", when: /blow|69|throat|mouth/, says: "how wide he makes her open her mouth, how far down she gets this time, and her coming back for more of him" },
  { id: "look", says: "her looking at him, at the size of him, before or between, and what that does to her" },
  { id: "first-push", when: /mission|legs|cowgirl|doggy|prone|spoon|lotus|edge|wall|stack|ride|side/, says: "the push in: the stretch as she opens round him, and the sound she makes when the thickest of him is past" },
  { id: "deep", when: /legs|doggy|prone|edge|stack|behind|mouth on her|row/, says: "how deep he reaches: somewhere nobody has touched her before, and she feels it all through her belly" },
  { id: "lower", when: /cowgirl|lotus|ride|sit/, says: "her taking him at her own speed, lower each time, proud of how much of him she has" },
  { id: "curve", when: /mission|doggy|prone|spoon|reverse|legs/, says: "the shape of him dragging over the same place inside her with every stroke, until she can think of nothing else" },
  { id: "ridges", says: "him drawing slowly almost all the way out: she feels every ridge of him, and her body tries to keep him" },
  { id: "full", says: "him all the way in and not moving: how full she is, her pulse beating round him" },
  { id: "belly", when: /mission|legs|cowgirl|lotus|edge|spoon|ride/, from: 40, says: "her hand low on her own belly, feeling him move in there" },
  { id: "join", when: /mission|cowgirl|lotus|edge|reverse|ride/, says: "the two of them watching where they join, and how tight she is stretched round him" },
  { id: "greedy", from: 55, says: "her being greedy for him: she has had the size of him before and now she wants the lot, at once" },
  { id: "peak", from: 30, says: "her getting close from the size of him alone, with nothing else touching her" },
  { id: "words", says: "what the size of him makes her say out loud that she would never say otherwise" },
  { id: "noise", when: /doggy|prone|cowgirl|legs|wall|stack|ride|row/, says: "the noise of it: how wet he has made her, and how little she cares who hears" },
  { id: "after", says: "him slipping out of her: how open she feels, how much she misses the size of him, and her reaching to have it back" },
]);
// { id, name, line } for this beat, or null where his body is not written, nothing has begun, or it is another beat's turn
// (two in three have one). In a group, each woman in turn.
export const impactOf = (scene, household, { asked = "" } = {}) => {
  const beats = list(scene?.beats);
  const names = list(scene?.with);
  if (!hasSize(household) || !names.length || !beats.some((beat) => list(beat.acts).length)) return null;
  const turn = beats.length + (seedOf(scene?.id) % 3);
  const sizeMove = SIZE_MOVES.some((entry) => asked.startsWith(entry.move));
  if (turn % 3 === 0 && !sizeMove) return null;
  const name = names[beats.length % names.length];
  const ease = easeOf(profileOf(household, name));
  const now = fold(`${asked} ${list(beats.at(-1)?.acts).join(" ")}`);
  const used = new Set(beats.map((beat) => beat.impact).filter(Boolean));
  const justFinished = list(beats.at(-1)?.came).includes("Him");
  const fits = IMPACTS.filter((impact) => !used.has(impact.id) && (impact.id === "after" ? justFinished : !justFinished) && (!impact.when || impact.when.test(now)) && ease >= (impact.from ?? 0) && ease <= (impact.to ?? 100));
  if (!fits.length) return null;
  // One made for what they are doing before one that fits anything.
  const own = fits.filter((impact) => impact.when);
  const from = own.length ? own : fits;
  const impact = from[seedOf(`${scene?.id}${beats.length}`) % from.length];
  return { id: impact.id, name, line: impact.says };
};
// The screen and beat request use the same decision. Never use a name alone as memory.
export function comfortChoice(scene,household,circle) {
  if (scene?.with?.length!==1) return null;
  const [name]=scene.with;
  const cards=list(circle?.people).filter(c=>fold(c.name)===fold(name));
  const card=cards[0];
  if (cards.length!==1 || !card.id || card.status!=="active" ||
      list(circle.people).filter(c=>c.id===card.id).length!==1) return null;
  const r=list(household?.personal).find(row=>row.id===card.id);
  if (r?.paused || (r?.name && fold(r.name)!==fold(name))) return null;
  const profile=profileOf(household,name);
  const last=list(r?.encounters).filter(e=>e.consent && !e.blocked).at(-1);
  const preferred=clean(r?.preference || profile?.likes || last?.favourite);
  const limits=clean([r?.limit,profile?.limits].filter(Boolean).join(", "));
  const familiar=Number(r?.familiarity)>0;
  const slow=/slow|gentle/i.test(preferred) || (!preferred && last?.choice==="slow");
  const lead=/take the lead|in control/i.test(preferred);
  const cautious=hasSize(household) && (!profile || easeOf(profile)<40);
  if (!preferred && !limits && !familiar && !hasSize(household)) return null;
  let move="Let them choose the pace";
  if (limits) move="Pause and ask what feels comfortable";
  else if (slow || cautious) move="Check in about a slower pace";
  else if (lead) move="Let her lead";
  else if (preferred) move="Check in about "+preferred.slice(0,64);
  const previous=clean(scene.asked?.at(-1) || scene.beats?.at(-1)?.asked);
  if (previous===move || previous.startsWith(move+" ("))
    move="Pause and ask how they feel now";
  const line=[name, familiar ? "Familiar with each other." : "No confirmed shared history.",
    limits && "Respect boundaries – "+limits+".", !limits && preferred && "Preference – "+preferred+".",
    cautious && "Check comfort before going further.", "Offer a choice – "+move+". Never assume agreement."];
  return {move,pace:move==="Check in about a slower pace" ? "slow" : "",line:line.filter(Boolean).join(" ")};
}

// What a beat is told of his size: her limits and wishes first, then how much of him she is used to, then the one thing
// this beat dwells on, which impactOf has already fitted to how used to him she is. For every partner: it was only ever
// said for one with no wish or limit on file who was used to him already (B-63, 2026-12-23).
// i18n-ignore: model context only
export const sizeText = (scene, household, impact, world) => {
  const cue=comfortChoice(scene,household,world?.circle);
  if (!hasSize(household)) return cue?.line || "";
  // (One who has asked for a pause is told nothing of the sort.)
  const paused=list(household.personal).some(row=>row?.paused && list(scene?.with).some(name=>fold(name)===fold(row.name)));
  const lines=list(scene?.with).map(name=>{
    const profile=profileOf(household,name);
    return name+" – established comfort guide only: "+takesWord(takesOf(profile))+". Respect their current response.";
  });
  return [cue?.line,...lines,
    impact && !paused && "His size in this beat, only as far as her wishes and comfort go: "+impact.line+".",
    "Recorded build only – "+clean(household.bedroom.body).slice(0,200)+". Do not invent measurements.",
  ].filter(Boolean).join(" ");
};
// After a night that went that far: the first time she took all of him, dated. Her profile, or as it was.
export const withAllOf = (profile, date) => (takesOf(profile) >= 100 && !profile?.allOf ? { ...profile, allOf: date || "yes" } : profile);
