/*! Open Historia — how somebody looks, as their page in the game says © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Whoever he has made nobody for yet has a look made from their name alone (SceneMaker/js/people/anybody.js). Where their page says how they look
// ("6'0\" and athletic, with pale grey eyes and long dark blonde hair usually tied back"), that is what they begin with, and their name gives only the rest.
// Plain words, read here: no AI, and nothing is sent. What isn't said is never guessed, neither from a name, nor from a country, nor from what they do. Pure.
import { SHAPES, WARDROBE } from "../SceneMaker/js/people/names.js";

const first = (rows, text) => rows.find(([says]) => says.test(text))?.[1];
// The first that fits is taken, so what says more stands before what says less.
const HAIR = [
  [/platinum|white[- ]blond|silver[- ]blond|ash[- ]blond/, "platinum"], [/dark[- ]blond|dirty[- ]blond|sandy/, "darkblonde"], [/honey|golden/, "honey"], [/strawberry/, "ginger"], [/blond|fair[- ]hair|flaxen/, "blonde"],
  [/raven|jet[- ]black/, "raven"], [/black/, "black"], [/auburn/, "auburn"], [/copper|ginger|\bred\b|red-?hair|redhead/, "ginger"], [/chestnut/, "chestnut"], [/dark[- ]brown|\bdark\b|dark-?hair|brunette/, "espresso"], [/light[- ]brown|brown/, "brown"], [/grey|gray|silver|\bwhite\b/, "grey"],
];
const EYES = [[/crimson|scarlet|\bred\b/, "crimson"], [/emerald|bright green/, "emerald"], [/hazel/, "hazel"], [/amber|gold/, "amber"], [/gr[ea]y[- ]green|green/, "green"], [/blue/, "blue"], [/gr[ea]y|silver/, "grey"], [/dark|black/, "darkbrown"], [/brown/, "brown"]];
const SKIN = [[/snow|alabaster/, "snow"], [/porcelain|pale|ivory/, "porcelain"], [/olive/, "olive"], [/golden/, "golden"], [/sun-?kissed|tann?ed|\btan\b/, "tan"], [/bronzed?/, "bronze"], [/ebony/, "ebony"], [/dark[- ]brown|deep/, "deep"], [/dark|black/, "dark"], [/brown/, "brown"], [/fair/, "fair"], [/light/, "light"]];
const STYLE = {
  her: [[/shav(?:ed|en) head|\bbald\b/, "none"], [/pixie|cropped|very short|short (?:\S+ ){0,3}hair|hair (?:\S+ ){0,2}short/, "pixie"], [/pony-?tail|tied back|pulled back|scraped back/, "ponytail"], [/top ?knot|messy bun/, "topknot"], [/\bbun\b|chignon|pinned up/, "bun"], [/box braids|\bbraids\b/, "braids"], [/\bbraid|plait/, "braid"], [/\bafro\b/, "afro"], [/long bob|\blob\b/, "lob"], [/\bbob\b/, "bob"], [/wild (?:\S+ ){0,3}(?:waves|hair)/, "softwaves"], [/curl/, "curls"], [/wav(?:es|y)/, "wavy"], [/shoulder[- ]length|to her shoulders/, "medium"], [/straight (?:\S+ ){0,3}hair|hair (?:\S+ ){0,3}straight|long (?:\S+ ){0,4}hair|hair (?:\S+ ){0,2}long|long-haired/, "straight"]],
  him: [[/shav(?:ed|en) head|\bbald\b/, "none"], [/buzz ?cut|crew ?cut|close-?cropped/, "buzz"], [/undercut/, "undercut"], [/\bfade\b/, "fade"], [/\bafro\b/, "afro"], [/pony-?tail|tied back|man bun/, "tied"], [/slicked/, "slicked"], [/swept back|combed back/, "swept"], [/curl/, "curly"], [/shoulder[- ]length|to his shoulders|long (?:\S+ ){0,4}hair|long-haired/, "shoulder"], [/tousled|messy/, "tousled"], [/crop/, "crop"], [/side parting|parted/, "short"]],
};
// How they are built: sliders of the maker's, -1 to 1.
const BUILD = [
  [/super-?fit|muscular|powerfully built|heavily built|bodybuilder/, { muscle: 0.55, weight: -0.05, stomach: -0.2, abs: 0.6 }], [/athletic|toned|\bfit\b|sporty|rower/, { muscle: 0.3, weight: -0.1, stomach: -0.15, abs: 0.35 }],
  [/petite|slight|dainty/, { muscle: -0.2, weight: -0.35, stomach: -0.2 }], [/lithe|slender|slim|lean|willowy|dancer/, { muscle: 0.05, weight: -0.3, stomach: -0.2 }], [/\bthin\b|skinny|gaunt|wiry/, { muscle: -0.1, weight: -0.5, stomach: -0.25 }],
  [/curvy|curvaceous|voluptuous|full-figured|hourglass/, { weight: 0.1, bust: 0.4, hips: 0.4, bum: 0.3, waist: -0.25 }], [/stocky|burly|broad|big man/, { muscle: 0.4, weight: 0.3 }], [/plump|stout|heavy|heavyset|overweight|\bfat\b|portly/, { weight: 0.6, stomach: 0.5, abs: 0 }],
];
const TALL = { her: 178, him: 190 }, PETITE = { her: 156, him: 166 };

const heightIn = (text, who) => {
  const feet = text.match(/\b([4-7])\s?(?:'|’|ft|foot|feet)\s?(\d{1,2})?(?!\d)/), metres = text.match(/\b(1[.,]\d{2}|2[.,][01]\d)\s?m\b/), cm = text.match(/\b(1[3-9]\d|2[01]\d)\s?cm\b/), words = text.match(/\b(five|six) (?:foot|feet)(?: (one|two|three|four|five|six|seven|eight|nine|ten|eleven))?/);
  if (cm) return Number(cm[1]);
  if (metres) return Math.round(Number(metres[1].replace(",", ".")) * 100);
  if (feet) return Math.round((Number(feet[1]) * 12 + Math.min(11, Number(feet[2]) || 0)) * 2.54);
  if (words) return Math.round(({ five: 60, six: 72 }[words[1]] + (["", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven"].indexOf(words[2] || ""))) * 2.54);
  return /\btall\b/.test(text) ? TALL[who] : /\bpetite\b/.test(text) ? PETITE[who] : 0;
};
// The words that go with one: what stands before it in its own few words, "pale grey" of "with pale grey eyes and long hair". "" where there is none.
const before = (text, what) => { for (const part of text.split(/[,;:.()]|\band\b|\bwith\b|\bhas\b/)) { const at = part.search(what); if (at >= 0) return part.slice(0, at); } return ""; };

// What is said of how they look, { shape, look }, and nothing else. `who`: "her" or "him".
export const looksSaid = (words, who) => {
  // (What is said of somebody else of theirs, "her father, tall and grey", is not of them.)
  const text = String(words ?? "").toLowerCase().replace(/[“”]/g, '"').split(/(?<=[.;!?])\s+/).filter((one) => !/^(?:his|her|their) (?:father|mother|husband|wife|brother|sister|son|daughter|partner|boss|uncle|aunt)\b/.test(one)).join(" "), shape = {}, look = {};
  const put = (key, value) => { const s = SHAPES.find((one) => one.key === key && (!one.who || one.who === who)); if (s) shape[key] = Math.min(s.max, Math.max(s.min, value)); };
  const tall = heightIn(text, who), hair = `${before(text, /hair(?!line|dress)/)} ${before(text, /\b(?:waves|curls|braids?|ponytail|bob|bun)\b/)} ${text.match(/\b(?:brunette|redhead|blonde?)\b/)?.[0] || ""}`, eyes = before(text, /\beyes\b|-eyed\b/), skin = before(text, /\bskin\b|-skinned|complexion/);
  if (tall) put("height", tall);
  for (const [key, value] of Object.entries(first(BUILD, text) || {})) put(key, value);
  const colour = first(HAIR, hair), style = first(STYLE[who], text.split(/[,;:.()]/).filter((one) => /hair|waves|curl|braid|plait|pony|\bbob\b|\blob\b|\bbun\b|chignon|knot|pixie|bald|shav|afro|\bfade\b|undercut|buzz|crop/.test(one)).join(" ; ")), eye = eyes && first(EYES, eyes), tone = skin && first(SKIN, skin);
  if (colour) look.hairColour = colour;
  if (style && WARDROBE[who].hair.some((one) => one.key === style)) look.hair = style;
  if (eye) look.eyes = eye;
  if (tone) look.skin = tone;
  if (/freckle/.test(text)) look.marks = { freckles: 0.5 };
  if (who === "him") { const beard = first([[/clean-?shaven/, 0], [/stubble/, 0.45], [/(?:short|trimmed|neat) (?:\S+ ){0,2}beard/, 0.65], [/beard/, 0.9]], text); if (beard !== undefined) look.beard = beard; }
  return { shape, look };
};
// A look made from a name, with what is said in place of it.
export const withSaid = (made, said) => (said ? { shape: { ...made?.shape, ...said.shape }, look: { ...made?.look, ...said.look, ...(said.look?.marks ? { marks: { ...made?.look?.marks, ...said.look.marks } } : {}) } } : made);
