/*! Open Historia — anyone in the world, as someone to write to © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// "i want to add a icon that lets me msg any one in the game" (a player, 2026-12-07).
//
// The diplomacy panel writes to governments, and to the landless channels a scenario gives (a spymaster, a steward:
// a polity of its own that holds no land, its note saying who it is). A CONTACT is one of those made on the spot:
// anyone the player names, a singer, a general, the woman from the studio, with a line of who they are. They become a
// landless polity (world.polityOverrides, keyed and named by their name, status active, no land), so a conversation
// with them is any other conversation: the AI answers as them, from the note.
//
// Pure, and runs in bare node.

import { robotNamed } from "./robotPeople.js";

export const CONTACT_NAME_MOST = 60;
export const CONTACT_WHO_MOST = 400;

const clean = (value, most) => String(value ?? "").replace(/\s+/g, " ").trim().slice(0, most).trim();
const fold = (value) => clean(value, 200).toLowerCase();

// A colour of its own for a name, the same every time (no purple: the house rule).
const PALETTE = ["#e57373", "#f06292", "#ffb74d", "#4db6ac", "#81c784", "#64b5f6", "#a1887f", "#90a4ae", "#ffd54f", "#4dd0e1"];
const colourOf = (name) => {
  let hash = 0;
  for (const character of name) hash = (hash * 31 + character.codePointAt(0)) % 1000003;
  return PALETTE[hash % PALETTE.length];
};

// The note a contact is made with: who they are, and what they are. `kind` (review, 2026-12-10): "person" (the
// default, someone he writes to, kept on the household's contacts), "institution" (one of his government's), "circle"
// (one of his inner circle, friends or agents: a person, but not of the household) or "cult" (a cult's channel). Only
// a "person" note says "is a person, not a power or state", which is what isPersonContact reads.
export const CONTACT_KINDS = Object.freeze(["person", "institution", "circle", "cult"]);
export const contactNote = (name, who, player = "", kind = "person") => {
  const about = clean(who, CONTACT_WHO_MOST);
  const writer = clean(player, 120) || "the player";
  const named = clean(name, CONTACT_NAME_MOST);
  const said = about ? `: ${about.replace(/[.\s]+$/, "")}` : "";
  if (kind === "institution") return `${named} is an institution of ${writer}'s own government, not a foreign power or state${said}. A landless channel ${writer} writes to directly. It answers through its own people, from its own remit and in its own voice; it holds no land of its own.`;
  if (kind === "circle") return `${named} is someone of ${writer}'s own circle, not a power or state${said}. A landless contact ${writer} writes to directly. They answer as themselves, in their own voice, with their own life, interests and feelings; they hold no land and command no state.`;
  if (kind === "cult") return `${named} is a private channel, not a power or state${said}. A landless channel ${writer} writes to directly. Its own people answer in it, in their own voices; it holds no land and commands no state.`;
  return `${named} is a person, not a power or state${said}. A landless contact ${writer} writes to directly. They answer as themselves, in their own voice, with their own life, interests and feelings; they hold no land and command no state.`;
};

// What a name is of his own, by the records that hold it: "cult" (the household's cults), "institution" (his
// government's) or "circle" (his inner circle, friends and agents); "" for none. Case is ignored. A channel opened
// for one of them before kinds were kept carries the person's note: this tells it apart (review, 2026-12-10).
export const channelKindOf = (world, name) => {
  const wanted = fold(name);
  if (!wanted) return "";
  const named = (rows) => Array.isArray(rows) && rows.some((row) => fold(row?.name) === wanted);
  if (named(world?.household?.cults)) return "cult";
  if (named(world?.government?.institutions)) return "institution";
  // One of his circle who is also a woman of his Household (a Mirror who joined him, Fate's) is her person first: her
  // chats keep her own record (2026-12-11).
  const household = world?.household;
  if (named(world?.circle?.people) && !["brides", "girlfriends", "lovers", "contacts", "profiles"].some((key) => named(household?.[key]))) return "circle";
  return "";
};

// Whether a polity is a person made a contact (its note, contactNote above), and not a power, a scenario's channel,
// nor one of his circle, his government's institutions or a cult.
export const isPersonContact = (world, name) => {
  const found = findPolityNamed(world, name);
  if (!found || !/\bis a person, not a power or state\b/.test(String(found.polity.note ?? ""))) return false;
  return !channelKindOf(world, name) && !channelKindOf(world, found.polity.name || found.key);
};

// Whether a name the world keeps among its powers is somebody he writes to and not a country: JAX was offered as a home country and
// as "Another country" on Power (B-90, HazePURPLEx, 2026-12-24).
export const isContactNotCountry = (world, name) => Boolean(channelKindOf(world, name)) || isPersonContact(world, name);

// The polity in `world` that a name already is (by its key, its name or one of its aliases), or null.
export const findPolityNamed = (world, name) => {
  const wanted = fold(name);
  if (!wanted) return null;
  for (const [key, polity] of Object.entries(world?.polityOverrides ?? {})) {
    if (!polity || typeof polity !== "object") continue;
    const names = [key, polity.code, polity.name, ...(Array.isArray(polity.aliases) ? polity.aliases : [])];
    if (names.some((entry) => fold(entry) === wanted)) return { key, polity };
  }
  return null;
};

// The world with a contact of that name made, or the same world where the name is already someone's.
// Returns { world, name, made }: the name to write to, as the world has it.
// `kind`: what they are (CONTACT_KINDS above), for the note they are made with.
export const withContact = (world, { name, who = "", player = "", kind = "person" } = {}) => {
  const named = clean(name, CONTACT_NAME_MOST);
  if (!named) return { world, name: "", made: false };
  const found = findPolityNamed(world, named);
  if (found) return { world, name: clean(found.polity.name, 120) || found.key, made: false };
  // (A robot of his is no person to be made: he texts it from his phone. robotPeople.js.)
  const robot = kind === "person" ? robotNamed(world, named) : null;
  if (robot) return { world, name: "", made: false, robot: robot.name };
  const polityOverrides = { ...(world?.polityOverrides ?? {}) };
  polityOverrides[named] = {
    aliases: [named],
    code: named,
    color: colourOf(named),
    name: named,
    note: contactNote(named, who, player, CONTACT_KINDS.includes(kind) ? kind : "person"),
    status: "active",
  };
  return { world: { ...world, polityOverrides }, name: named, made: true };
};
