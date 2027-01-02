import test from "node:test";
import assert from "node:assert/strict";
import { cardRoleOf, peopleListsOf, syncPeople, withRenamed } from "./people.js";
import { normalizeCircle, withPerson, withoutPerson } from "./circle.js";
import { normalizeHousehold } from "./household.js";
import { normalizeWorldState } from "./gameState.js";

// A world as gameState.js hands it to syncPeople: the circle and household normalised, the phone as stored.
const world = ({ people = [], contacts = [], profiles = [], threads = [], synced } = {}) => ({
  circle: normalizeCircle({ people, ...(synced ? { synced } : {}) }),
  household: normalizeHousehold({ contacts, profiles }),
  phone: { threads },
});
const sync = (w) => {
  const once = syncPeople(w);
  return syncPeople({ ...once, circle: normalizeCircle(once.circle), household: normalizeHousehold(once.household) });
};
const card = (w, name) => w.circle.people.find((person) => person.name === name);
const contact = (w, name) => w.household.contacts.find((entry) => entry.name === name);
const profile = (w, name) => w.household.profiles.find((entry) => entry.name === name);

test("an old save's lists become one record each, keeping what every list said", () => {
  const w = sync(world({
    people: [{ name: "Saskia Lowther-Hale", group: "people", role: "Banker's daughter", notes: "Third-year at Merton." }],
    contacts: [
      { name: "Saskia Lowther-Hale", status: "flirting", met: "The White Horse", since: "2016-01-01", lastSpoke: "2016-01-03", number: true, notes: "Took his number" },
      { name: "Georgina Wellesley-Cole", status: "slept together", notes: "Wants more" },
    ],
    profiles: [{ name: "Saskia Lowther-Hale", personality: "Bored, funny", notes: "21" }],
    threads: [{ author: "Saskia Lowther-Hale", role: "Banker's daughter, someone in his life", messages: [{ from: "them", text: "hi", date: "2016-01-08", round: 1 }] }],
  }));
  const saskia = card(w, "Saskia Lowther-Hale");
  assert.equal(saskia.notes, "Third-year at Merton. Took his number. 21.");
  assert.equal(saskia.relationship, "flirting");
  assert.equal(saskia.met, "The White Horse");
  assert.equal(saskia.since, "2016-01-01");
  assert.equal(saskia.lastSeen, "2016-01-08", "the latest of the card, the contact and the phone");
  assert.equal(contact(w, "Saskia Lowther-Hale").notes, saskia.notes);
  assert.equal(profile(w, "Saskia Lowther-Hale").notes, saskia.notes);
  assert.equal(profile(w, "Saskia Lowther-Hale").personality, "Bored, funny", "her profile keeps what is its own");
  assert.equal(contact(w, "Saskia Lowther-Hale").number, true, "her contact keeps her number");
  assert.equal(w.phone.threads[0].role, "Banker's daughter, flirting, someone in his life", "the phone says who she is as her card does");
  // Someone only in the household gets a card of her own, among the People.
  const georgina = card(w, "Georgina Wellesley-Cole");
  assert.equal(georgina.group, "people");
  assert.ok(georgina.id);
  assert.equal(georgina.relationship, "slept together");
  assert.equal(georgina.notes, "Wants more");
});

test("the lists stay as they are once in line", () => {
  const w = sync(world({ people: [{ name: "Ana", notes: "A" }], contacts: [{ name: "Ana", notes: "B", status: "dating" }] }));
  assert.equal(syncPeople(w), w);
  assert.equal(normalizeCircle(w.circle).synced.ana.in, "ck");
});

test("a change on any one list reaches the others, and replaces what was there", () => {
  const start = sync(world({ people: [{ name: "Ana", notes: "Old note" }], contacts: [{ name: "Ana", notes: "Old note", status: "flirting" }], profiles: [{ name: "Ana" }] }));
  // The Advisor updates her contact.
  const byContact = sync({ ...start, household: normalizeHousehold({ ...start.household, contacts: [{ ...contact(start, "Ana"), notes: "Kissed him", status: "dating" }] }) });
  assert.equal(card(byContact, "Ana").notes, "Kissed him");
  assert.equal(card(byContact, "Ana").relationship, "dating");
  assert.equal(profile(byContact, "Ana").notes, "Kissed him");
  // He edits her card.
  const byCard = sync({ ...byContact, circle: normalizeCircle({ ...byContact.circle, people: [{ ...card(byContact, "Ana"), notes: "Moved to Leeds", relationship: "ex" }] }) });
  assert.equal(contact(byCard, "Ana").notes, "Moved to Leeds");
  assert.equal(contact(byCard, "Ana").status, "ex");
  // How things stand, cleared on her contact, is cleared on her card.
  const cleared = sync({ ...byCard, household: normalizeHousehold({ ...byCard.household, contacts: [{ ...contact(byCard, "Ana"), status: "" }] }) });
  assert.equal(card(cleared, "Ana").relationship, "");
});

test("a list new to someone adds what it says to their notes, and a card he removed is not made again", () => {
  const start = sync(world({ people: [{ name: "Ana", notes: "Classmate" }] }));
  const met = sync({ ...start, household: normalizeHousehold({ contacts: [{ name: "Ana", notes: "Gave him her number" }] }) });
  assert.equal(card(met, "Ana").notes, "Classmate. Gave him her number.");
  const removed = sync({ ...met, circle: normalizeCircle({ ...met.circle, people: [] }) });
  assert.equal(card(removed, "Ana"), undefined, "her contact does not bring the card back");
  assert.equal(contact(removed, "Ana").notes, "Classmate. Gave him her number.");
  const again = sync({ ...removed, circle: normalizeCircle({ ...removed.circle, people: [{ name: "Ana", notes: "Lab partner" }] }) });
  assert.equal(card(again, "Ana").notes, "Classmate. Gave him her number. Lab partner.");
});

test("names match exactly, as the household folds them, and a leader's line on the phone is no person", () => {
  const w = sync(world({
    people: [{ name: "Zoë Laurent", notes: "Neighbour" }],
    contacts: [{ name: "zoe laurent", status: "friends" }],
    threads: [{ author: "France", country: "France", role: "a head of state", messages: [] }, { author: "Zoe", role: "", messages: [] }],
  }));
  assert.equal(w.circle.people.length, 2, "Zoë and her contact are one; Zoe, who only texts, is someone else");
  assert.equal(card(w, "Zoë Laurent").relationship, "friends");
  assert.ok(card(w, "Zoe"));
  assert.equal(w.phone.threads[0].role, "a head of state");
});

test("who someone is, for the phone, is cut only between parts", () => {
  const role = cardRoleOf({ title: "Merton second-year", role: "x".repeat(80), relationship: "friends", group: "people" });
  assert.ok(role.length <= 120);
  assert.ok(!role.endsWith("someone in his lif"));
  assert.equal(cardRoleOf({ role: "Lecturer", group: "people" }), "Lecturer, someone in his life");
});

test("a card says which other lists its person is on", () => {
  const w = sync(world({ contacts: [{ name: "Ana", number: true }], threads: [{ author: "Ana", messages: [{ from: "them", text: "hi", date: "2016-01-01" }, { from: "player", text: "hey", date: "2016-01-01" }] }] }));
  const lists = peopleListsOf(w, "Ana");
  assert.equal(lists.contact.number, true);
  assert.equal(lists.profile, null);
  assert.equal(lists.texts, 2);
});

test("the world is brought into line as it is read and written", () => {
  const w = normalizeWorldState({ household: { contacts: [{ name: "Ana", status: "dating", notes: "Met at the library" }] } });
  assert.equal(w.circle.people[0].name, "Ana");
  assert.equal(w.circle.people[0].relationship, "dating");
  assert.equal(normalizeWorldState(w).circle.people.length, 1);
});

test("a phone's \"Mum\" is his mother's card, never a new person", async () => {
  const { syncPeople } = await import("./people.js");
  const world = {
    circle: { people: [{ name: "Lorraine Zandarian", group: "circle", title: "His mother" }, { name: "Martin Zandarian", group: "circle", title: "His father" }] },
    phone: { threads: [{ id: "dm1", author: "Mum", messages: [{ from: "them", text: "Happy New Year sweetheart", date: "2016-01-01" }] }] },
  };
  const after = syncPeople(world);
  assert.deepEqual(after.circle.people.map((person) => person.name), ["Lorraine Zandarian", "Martin Zandarian"]);
  assert.equal(after.circle.people[0].lastSeen, "2016-01-01");
  // With two mothers on the cards, it cannot tell: a card of her own, as before.
  const two = syncPeople({ ...world, circle: { people: [...world.circle.people, { name: "Ann Bell", title: "Her mother" }] } });
  assert.ok(two.circle.people.some((person) => person.name === "Mum"));
});

test("a conversation under \"Mum\" joins his mother's, in the order the texts were sent, and new ones go there", async () => {
  const { syncPeople } = await import("./people.js");
  const { resolveTextName } = await import("./phoneTexts.js");
  const world = {
    circle: { people: [{ name: "Lorraine Zandarian", group: "circle", title: "His mother" }], synced: { mum: { gone: true, in: "c" } } },
    phone: { threads: [
      { id: "dm1", author: "Mum", messages: [{ from: "player", text: "Send me your number", date: "2016-01-01", round: 1 }, { from: "them", text: "Drama?? ME?", date: "2016-01-01", round: 1 }], readTo: 2 },
      { id: "dm2", author: "Lorraine Zandarian", messages: [{ from: "them", text: "Happy New Year sweetheart!", date: "2015-12-31", round: 1 }], readTo: 0 },
    ] },
  };
  const after = syncPeople(world);
  assert.deepEqual(after.phone.threads.map((thread) => thread.author), ["Lorraine Zandarian"]);
  assert.deepEqual(after.phone.threads[0].messages.map((message) => message.text), ["Happy New Year sweetheart!", "Send me your number", "Drama?? ME?"]);
  assert.equal(after.phone.threads[0].readTo, 2);
  assert.deepEqual(after.circle.people.map((person) => person.name), ["Lorraine Zandarian"]);
  assert.equal(resolveTextName(after, "Mum"), "Lorraine Zandarian");
  // A lone "Mum" thread is simply hers.
  const alone = syncPeople({ ...world, phone: { threads: [world.phone.threads[0]] } });
  assert.deepEqual(alone.phone.threads.map((thread) => thread.author), ["Lorraine Zandarian"]);
});

test("a card removed on the People screen stays removed when only the phone knows them", () => {
  const phone = { threads: [{ id: "dm3", author: "Nan", role: "", messages: [{ from: "them", text: "Ring me Sunday x", date: "2016-01-01", round: 1 }] }] };
  let world = syncPeople({ circle: normalizeCircle({ people: [{ name: "Lorraine Zandarian", title: "His mother", group: "circle" }] }), phone });
  const nan = world.circle.people.find((person) => person.name === "Nan");
  assert.ok(nan, "the phone gives Nan a card");
  world = syncPeople({ ...world, circle: withoutPerson(world.circle, nan.id) });
  assert.equal(world.circle.people.some((person) => person.name === "Nan"), false);
  // Another card edited afterwards keeps the mark too.
  const mum = world.circle.people.find((person) => person.name === "Lorraine Zandarian");
  world = syncPeople({ ...world, circle: withPerson(world.circle, { ...mum, notes: "49." }) });
  world = syncPeople(world);
  assert.equal(world.circle.people.some((person) => person.name === "Nan"), false);
});

test("notes written to her card, contact and profile in one reply keep the fullest, and never pile up", () => {
  let world = syncPeople({
    circle: normalizeCircle({ people: [{ name: "Joanne Kettering", group: "people", notes: "Met on Tinder." }] }),
    household: normalizeHousehold({ contacts: [{ name: "Joanne Kettering", notes: "Met on Tinder." }], profiles: [{ name: "Joanne Kettering", notes: "Met on Tinder." }] }),
  });
  for (const night of ["Rules at the pub: no photos.", "Rules at the pub: no photos. The cottage, blue door."]) {
    world = syncPeople({
      ...world,
      circle: { ...world.circle, people: world.circle.people.map((person) => ({ ...person, notes: night })) },
      household: { ...world.household, contacts: world.household.contacts.map((contact) => ({ ...contact, notes: `${night} Her card unchanged otherwise.` })), profiles: world.household.profiles.map((profile) => ({ ...profile, notes: "Nervous." })) },
    });
  }
  const notes = world.circle.people[0].notes;
  assert.equal(notes, "Rules at the pub: no photos. The cottage, blue door. Her card unchanged otherwise.");
  assert.equal(world.household.contacts[0].notes, notes);
  assert.equal(world.household.profiles[0].notes, notes);
});

test("a card's \"not met yet\" goes once he has met them, and a status is never cut mid-word", () => {
  const world = {
    circle: { people: [{ name: "Clemency Ashworth", group: "people", where: "Seen at the Cherwell office and the Union bar; not met yet" }, { name: "Harriet Penrose", group: "people", where: "Seen at the boathouse; not met yet" }] },
    household: { contacts: [{ name: "Clemency Ashworth", since: "2016-01-11", lastSpoke: "2016-01-14", status: "slept together — first night, affair ongoing, Tuesdays at her house while he works" }], profiles: [], lovers: [] },
  };
  const after = syncPeople(world);
  const clem = after.circle.people.find((p) => p.name === "Clemency Ashworth");
  assert.equal(clem.where, "Seen at the Cherwell office and the Union bar");
  assert.equal(after.circle.people.find((p) => p.name === "Harriet Penrose").where, "Seen at the boathouse; not met yet");
  assert.ok(!/\bhe$|\bhe$/.test(clem.relationship), clem.relationship);
  assert.match(clem.relationship, /(ongoing|first night)$/);
});

test("where they met comes from her lover's record when no list says", () => {
  const after = syncPeople({ circle: { people: [{ name: "Clemency Ashworth", group: "people" }] }, household: { contacts: [{ name: "Clemency Ashworth", since: "2016-01-11" }], profiles: [], lovers: [{ name: "Clemency Ashworth", met: "St Hilda's College, Oxford" }] } });
  assert.equal(after.circle.people[0].met, "St Hilda's College, Oxford");
  assert.equal(after.household.contacts[0].met, "St Hilda's College, Oxford");
});

// A life played month by month to 2020 (2026-12-24): what twenty months had made of the cards.
test("someone he spends nights with was seen on the last of them, and the dead grow no older", async () => {
  const { circleText } = await import("./circle.js");
  const { settleAges } = await import("./people.js");
  const w = sync({
    circle: normalizeCircle({ people: [{ name: "Priya Nair", group: "people", stage: "girlfriend", born: "1992-08-12", lastSeen: "2016-01-01" }, { name: "Ana Ruiz", group: "people", stage: "wife", born: "1994-05-02", lastSeen: "2016-01-01" }, { name: "Lorraine Marsh", title: "His mother", born: "1966-10-02", status: "dead" }] }),
    household: normalizeHousehold({ brides: [{ name: "Ana Ruiz", age: "21" }], girlfriends: [{ name: "Priya Nair", age: "23" }], log: { rows: [{ name: "Priya Nair", times: 3, lastNight: "2017-07-28" }] } }),
    phone: { threads: [] },
  });
  assert.equal(card(w, "Priya Nair").lastSeen, "2017-07-28");
  const told = circleText(w.circle, { date: "2017-08-01" }).split("\n");
  assert.match(told.find((line) => line.includes("Priya")), /age 24; .*last seen 2017-07-28/);
  assert.doesNotMatch(told.find((line) => line.includes("Ana Ruiz")), /last seen/, "his wife, whom he goes home to");
  assert.doesNotMatch(told.find((line) => line.includes("Lorraine")), /age \d/);
  const buried = settleAges({ ...w, circle: normalizeCircle({ people: w.circle.people.map((person) => (person.name === "Ana Ruiz" ? { ...person, status: "dead" } : person)) }) }, "2019-08-01");
  assert.equal(buried.household.brides[0].age, w.household.brides[0].age);
  assert.equal(buried.household.girlfriends[0].age, "26");
});

test("a death or a parting ends what the household keeps up by itself", async () => {
  const { settleAges } = await import("./people.js");
  const h = await import("./household.js");
  const start = (cards) => ({
    circle: normalizeCircle({ people: [{ name: "Ana Ruiz", group: "people", stage: "wife", born: "1990" }, { name: "Priya Nair", group: "people", stage: "girlfriend", born: "1992" }, { name: "Claire Dunn", group: "people", stage: "talking", born: "1988" }, { name: "Lia Stone", group: "people", stage: "talking", born: "1990" }].map((person) => ({ ...person, ...(cards[person.name] || {}) })) }),
    household: normalizeHousehold({
      brides: [{ name: "Ana Ruiz", since: "2016-01-01" }], girlfriends: cards["Priya Nair"]?.stage === "ex" ? [] : [{ name: "Priya Nair", since: "2016-01-01" }],
      lovers: [{ name: "Claire Dunn", cheatingOn: "Mark Dunn", stages: [{ date: "2016-01-16", status: "ongoing" }] }, { name: "Priya Nair", stages: [{ date: "2016-01-08", status: "ongoing" }] }],
      cults: [{ name: "The Night Court", head: "him", ranks: "Bud", members: [{ name: "Lia Stone", rank: "Bud" }, { name: "Kim Lau", rank: "Bud" }] }],
      arrangements: [{ with: "Priya Nair", every: "Friday", from: "2016-01-01" }, { with: "Claire Dunn", every: "monthly", from: "2016-01-01" }, { with: "the Buds", every: "Monday", from: "2016-01-01" }],
    }),
    phone: { threads: [] },
  });
  const nights = (w) => [...new Set(h.settleArrangements(w.household, "2018-12-01", "2019-01-01").nights.map((night) => night.name))].sort();
  const living = settleAges(start({}), "2018-12-01");
  assert.deepEqual(nights(living), ["Claire Dunn", "Kim Lau", "Lia Stone", "Priya Nair"]);
  assert.equal(living.household.brides[0].died, undefined);

  const dead = settleAges(start({ "Ana Ruiz": { status: "dead" }, "Claire Dunn": { status: "dead" }, "Lia Stone": { status: "dead" } }), "2018-12-01");
  assert.deepEqual(nights(dead), ["Kim Lau", "Priya Nair"], "never a night with one who has died, in her own arrangement or the order's");
  assert.deepEqual(dead.household.lovers.map((lover) => [lover.name, lover.status, lover.stages.at(-1).why]), [["Claire Dunn", "ended", "she died"], ["Priya Nair", "ongoing", ""]]);
  assert.equal(h.statCounts(dead.household).brides, 0);
  assert.doesNotMatch(h.skipHouseholdBlock(dead.household), /Brides/);
  assert.match(h.advisorHouseholdBlock(dead.household), /Brides: none/);
  assert.deepEqual(h.householdNews(dead.household, dead.household, "2018-12-15", "2019-01-10").filter((item) => /Ana/.test(item.text)), [], "no years with her since");
  assert.equal(settleAges(dead, "2018-12-02"), dead, "once");
  const back = settleAges({ ...dead, circle: normalizeCircle({ people: dead.circle.people.map((person) => ({ ...person, status: "active" })) }) }, "2018-12-03");
  assert.equal(back.household.brides[0].died, undefined, "what brings her back, brings her back");

  const ex = { "Priya Nair": { stage: "ex", stages: [{ stage: "girlfriend", date: "2016-01-01" }, { stage: "ex", date: "2018-02-01" }] } };
  const left = settleAges(start(ex), "2018-12-01");
  assert.ok(!nights(left).includes("Priya Nair"), "her Fridays stopped when she left");
  assert.equal(left.household.lovers.find((lover) => lover.name === "Priya Nair").status, "ended");
  // What he and she have started again since is theirs.
  const again = start(ex);
  again.household = normalizeHousehold({ ...again.household, arrangements: [{ with: "Priya Nair", every: "Friday", from: "2018-06-01" }], log: { nights: [{ name: "Priya Nair", date: "2018-05-20" }] } });
  const kept = settleAges(again, "2018-12-01");
  assert.deepEqual(nights(kept), ["Priya Nair"]);
  assert.equal(kept.household.lovers.find((lover) => lover.name === "Priya Nair").status, "ongoing");
});
test("\"not met yet\" goes from her notes too, once her card says where they met", () => {
  const card = (met) => syncPeople({ circle: { people: [{ name: "Harriet Penrose", group: "people", notes: "Rows at Putney. Seen on the Thames at dawn; not met yet.", met }] } }).circle.people[0].notes;
  assert.equal(card("At a gallery"), "Rows at Putney. Seen on the Thames at dawn.");
  assert.equal(card(""), "Rows at Putney. Seen on the Thames at dawn; not met yet.");
});
test("somebody renamed keeps what was planned with them, and nobody new by the old name gets it", () => {
  const card = (id, name) => ({ id, name, group: "friend", stage: "friend", status: "active" });
  const plan = (id, what, who) => ({ id, date: "2016-01-02", part: "afternoon", what, with: who, kind: "social" });
  const world = { circle: { people: [card("a", "Casey Dale"), card("b", "Robin Fox")] }, schedule: { plans: [plan("1", "See Casey Dale", "Casey Dale"), plan("2", "Casey Dale's film night", "Robin Fox and Casey Dale"), plan("3", "See Robin Fox", "Robin Fox")], entries: [{ id: "r", kind: "routine", what: "Tennis", with: "Casey Dale" }], there: [{ date: "2016-02-01", where: "Mars", with: ["Casey Dale", "Robin Fox"] }] } };
  const { plans, entries, there } = withRenamed(world, "Casey Dale", "Casey Stone").schedule;
  assert.deepEqual(plans.map(({ what, with: who }) => [what, who]), [["See Casey Stone", "Casey Stone"], ["Casey Dale's film night", "Robin Fox and Casey Stone"], ["See Robin Fox", "Robin Fox"]], "his own words stay");
  assert.equal(entries[0].with, "Casey Stone"); assert.deepEqual(there[0].with, ["Casey Stone", "Robin Fox"]);
  assert.equal(withRenamed(world, "Nobody Here", "Somebody Else").schedule, world.schedule);
  assert.equal("schedule" in withRenamed({ circle: world.circle }, "Casey Dale", "Casey Stone"), false);
});

test("Somebody renamed stays the one another person is with, and a new card under the old name takes nobody's partner", () => {
  const circle = { people: [{ id: "n", name: "Nora Hill", group: "people", stage: "friend", partner: "Chris Green, married" }, { id: "c", name: "Chris Green", group: "people", stage: "friend" }] };
  const after = withRenamed({ circle }, "Chris Green", "Chris Taylor").circle.people;
  assert.equal(after[0].partner, "Chris Taylor, married"); assert.equal(after[1].partner, undefined);
  assert.equal(withRenamed({ circle }, "Chris", "Kit").circle.people, circle.people);
});
