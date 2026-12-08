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
