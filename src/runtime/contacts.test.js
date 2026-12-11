/*! Open Historia — anyone in the world, as someone to write to: tests © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Run: node --test src/runtime/contacts.test.js

import test from "node:test";
import assert from "node:assert/strict";
import { contactNote, findPolityNamed, withContact } from "./contacts.js";

const world = { polityOverrides: { Sable: { name: "Sable", aliases: ["Sable"], note: "His spymaster." }, "United States": { name: "United States", aliases: ["USA"] } } };

test("a person named is made a landless contact, with a note of who they are", () => {
  const made = withContact(world, { name: "  Taylor   Swift ", who: "A singer touring New Busan.", player: "New Republica" });
  assert.equal(made.made, true);
  assert.equal(made.name, "Taylor Swift");
  const polity = made.world.polityOverrides["Taylor Swift"];
  assert.equal(polity.name, "Taylor Swift");
  assert.equal(polity.status, "active");
  assert.match(polity.note, /^Taylor Swift is a person, not a power or state: A singer touring New Busan\. A landless contact New Republica writes to directly\./);
  assert.ok(/^#[0-9a-f]{6}$/.test(polity.color));
  // The world handed in is untouched.
  assert.equal(world.polityOverrides["Taylor Swift"], undefined);
});

test("a name the world already knows is written to as it is, by its own name", () => {
  assert.deepEqual(withContact(world, { name: "sable" }), { world, name: "Sable", made: false });
  assert.equal(withContact(world, { name: "usa" }).name, "United States");
  assert.equal(findPolityNamed(world, "Nobody"), null);
  assert.equal(withContact(world, { name: "   " }).name, "");
});

test("with nothing said of who they are, the note still says they are a person", () => {
  assert.equal(contactNote("Mia", ""), "Mia is a person, not a power or state. A landless contact the player writes to directly. They answer as themselves, in their own voice, with their own life, interests and feelings; they hold no land and command no state.");
});

test("a person made a contact is told apart from a power or a scenario's channel", async () => {
  const { withContact, isPersonContact } = await import("./contacts.js");
  const world = withContact({ polityOverrides: { Velvet: { name: "Velvet", note: "Not a state (one of Zandar's helpers)" } } }, { name: "Grace Park", who: "a gallery owner" }).world;
  assert.equal(isPersonContact(world, "Grace Park"), true);
  assert.equal(isPersonContact(world, "Velvet"), false);
  assert.equal(isPersonContact(world, "Nobody"), false);
});

// Review, 2026-12-10: an institution, one of his circle or a cult's channel is no person of the household.
test("a channel is made with the note of its kind, and only a person's is a person", async () => {
  const { withContact, isPersonContact, channelKindOf, contactNote } = await import("./contacts.js");
  let world = { government: { institutions: [{ name: "Ministry of Truth" }] }, circle: { people: [{ name: "Rex" }] }, household: { cults: [{ name: "The Veil" }] } };
  world = withContact(world, { name: "Ministry of Truth", who: "the ministry of his government", player: "Oceania", kind: "institution" }).world;
  world = withContact(world, { name: "Rex", who: "a friend of his", player: "Oceania", kind: "circle" }).world;
  world = withContact(world, { name: "The Veil", player: "Oceania", kind: "cult" }).world;
  world = withContact(world, { name: "Grace", player: "Oceania" }).world;
  assert.match(world.polityOverrides["Ministry of Truth"].note, /^Ministry of Truth is an institution of Oceania's own government, not a foreign power or state: the ministry of his government\./);
  assert.match(world.polityOverrides.Rex.note, /^Rex is someone of Oceania's own circle, not a power or state: a friend of his\./);
  assert.equal(world.polityOverrides["The Veil"].note, "The Veil is a private channel, not a power or state. A landless channel Oceania writes to directly. Its own people answer in it, in their own voices; it holds no land and commands no state.");
  assert.doesNotMatch(world.polityOverrides["The Veil"].note, /secret|led by/);
  assert.deepEqual(["Ministry of Truth", "Rex", "The Veil", "Grace"].map((name) => isPersonContact(world, name)), [false, false, false, true]);
  assert.deepEqual(["ministry of truth", "REX", "the veil", "Grace"].map((name) => channelKindOf(world, name)), ["institution", "circle", "cult", ""]);
  // An unknown kind is a person.
  assert.match(contactNote("Ann", "", "", "nonsense"), /^Ann is a person, not a power or state\./);
});

test("a channel opened before kinds were kept, with a person's note, is still not a person", async () => {
  const { contactNote, isPersonContact } = await import("./contacts.js");
  const old = (name) => ({ name, code: name, aliases: [name], note: contactNote(name, "", "Oceania") });
  const world = {
    polityOverrides: { "Ministry of Truth": old("Ministry of Truth"), Rex: old("Rex"), "The Veil": old("The Veil"), Grace: old("Grace") },
    government: { institutions: [{ name: "Ministry of Truth" }] }, circle: { people: [{ name: "rex" }] }, household: { cults: [{ name: "The Veil" }] },
  };
  assert.deepEqual(["Ministry of Truth", "Rex", "The Veil", "Grace"].map((name) => isPersonContact(world, name)), [false, false, false, true]);
});

test("one of his circle who is also a woman of his Household is a person first", async () => {
  const { channelKindOf } = await import("./contacts.js");
  const world = { circle: { people: [{ name: "Seraphina Gaskell" }, { name: "JAX" }] }, household: { contacts: [{ name: "Seraphina Gaskell" }] } };
  assert.equal(channelKindOf(world, "Seraphina Gaskell"), "");
  assert.equal(channelKindOf(world, "JAX"), "circle");
});
