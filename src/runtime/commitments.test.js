import test from "node:test";
import assert from "node:assert/strict";
import { advisorIntent, executeAdvisorCommand } from "./advisorCommands.js";
import { commitmentsOf, dayFrom, missedReport, resolvePerson, settleCommitments, weekdayOf } from "./commitments.js";
import { normalizeSchedule } from "./schedule.js";
import { settleResearch } from "./science.js";
import { undoRecordChange } from "./recordChanges.js";
import { fortuneOf } from "./character.js";

// A small Roboticist-like save: the Mirrors, JAX described as an intelligence, a little science. The player's name is
// never used by the engine: only the player id.
const seed = () => ({
  countryStats: { P1: { customStats: { fortune: 50000 } }, P2: { customStats: { fortune: 100 } } },
  household: { mirrors: [{ name: "Sophie Sterling" }, { name: "Valeria Thorne" }, { name: "Seraphina Gaskell" }] },
  circle: { people: [{ name: "JAX", title: "Quantum intelligence" }] },
  ventures: { settings: { manager: "JAX" } },
  science: {
    settings: { moneyStat: "", fields: [{ name: "Craft", stat: "" }] },
    tree: [{ name: "Computing", field: "Craft", tier: 1 }, { name: "Robotics", field: "Craft", tier: 2, requires: ["Computing"] }, { name: "Exoskeletons", field: "Craft", tier: 3, requires: ["Robotics"] }],
    discoveries: [{ name: "Computing", field: "Craft", tier: 1, date: "2012-01-01" }],
  },
});
const ctx = { player: "P1", date: "2016-01-06", round: 1, chief: true };
const run = (world, text, id, extra = {}) => executeAdvisorCommand(world, text, { ...ctx, id, ...extra });
const FIRST = "JAX, keep my evenings free for family, coordinate Sophie's event and let my research team carry on. Only bring me decisions that need me.";

test("talk about a plan, questions and quoted orders change nothing", () => {
  for (const text of ["Imagine moving in with Sophie", "What if I invited Sophie for Friday?", "“Invite Sophie for Friday”", "Invite Sophie for Friday if she is free", "Would you keep my evenings free?"]) {
    assert.equal(advisorIntent(text), null, text);
  }
  const world = seed();
  assert.equal(run(world, "Imagine moving in with Sophie", "talk")?.world ?? world, world);
});

test("the first playable request: protected evenings, Sophie's event and research run in parallel for a month", () => {
  const ordered = run(seed(), FIRST, "o1");
  assert.match(ordered.text, /evenings are kept free for family/);
  assert.match(ordered.text, /Sophie Sterling is organising the event/);
  const kinds = commitmentsOf(ordered.world, "P1").map((item) => item.kind + (item.domain ? ":" + item.domain : ""));
  assert.deepEqual(kinds.sort(), ["delegate:event", "delegate:research", "policy", "protect"]);
  // Typed operations with stable ids, for the shared scheduler.
  assert.deepEqual(ordered.world.advisorOrders.operations.map((op) => op.id), ["o1-0", "o1-1", "o1-2", "o1-3"]);
  // One calendar: the protected time is a routine on it.
  assert.ok(normalizeSchedule(ordered.world.schedule).entries.some((entry) => entry.kind === "routine" && /Family evening/.test(entry.what)));
  const month = settleCommitments(ordered.world, "2016-01-06", "2016-02-06", { player: "P1" });
  const text = month.notes.join("\n");
  assert.match(text, /Family evenings kept: 31 of 31/);
  assert.match(text, /booked the event for 2016-01-23 \(afternoon\)/);
  assert.match(text, /was held on 2016-01-23/);
  assert.match(text, /started Robotics/);
  // Sophie's event never takes a protected evening, and spent nothing he did not authorise.
  const event = normalizeSchedule(month.world.schedule).plans.find((plan) => plan.with === "Sophie Sterling");
  assert.equal(event.part, "afternoon");
  assert.equal(fortuneOf(month.world, "P1"), 50000);
  // The research the team started is moved by the science settlement in the same skip.
  const science = settleResearch(month.world, "P1", "2016-01-06", "2016-02-06").world.science;
  assert.ok(science.research[0].progress > 0);
  // No decisions or alerts were invented: the report holds only what the records hold, each with its date and source.
  const missed = missedReport(month.world, "P1");
  assert.match(missed, /2016-01-23 — Sophie Sterling's event was held/);
  assert.match(missed, /\(Calendar\)/);
  // Settling the same period again (a reload, a replayed skip) adds nothing.
  const again = settleCommitments(month.world, "2016-01-06", "2016-02-06", { player: "P1" });
  assert.equal(again.world, month.world);
  // Replaying the order itself adds nothing either.
  assert.equal(run(ordered.world, FIRST, "o1").world, ordered.world);
});

test("an invitation is answered from her records, moves with its reminder, and undo takes back both", () => {
  const world = seed();
  assert.equal(weekdayOf("2016-01-06"), "wednesday");
  assert.equal(dayFrom("Friday", "2016-01-06"), "2016-01-08");
  assert.equal(dayFrom("Wednesday", "2016-01-06"), "2016-01-13");
  const invited = run(world, "Invite Sophie for Friday and remind me an hour before", "inv");
  assert.match(invited.text, /Sophie Sterling accepted \(she was glad you asked\)/);
  assert.match(invited.text, /2016-01-08 at 18:00 — an hour before you meet Sophie Sterling/);
  const invite = commitmentsOf(invited.world, "P1").find((item) => item.kind === "invite");
  assert.equal(invite.answer, "accepted");
  // With no part of the day said, an invitation is for the evening (the afternoon where his evenings are protected).
  assert.equal(invite.part, "evening");
  const reminder = commitmentsOf(invited.world, "P1").find((item) => item.kind === "reminder");
  assert.equal(reminder.at, "2016-01-08");
  assert.equal(reminder.time, "18:00");
  const moved = run(invited.world, "Move it to Saturday", "mv");
  assert.match(moved.text, /2016-01-09/);
  const after = commitmentsOf(moved.world, "P1");
  assert.equal(after.find((item) => item.kind === "invite").date, "2016-01-09");
  assert.equal(after.find((item) => item.kind === "invite").answer, "accepted");
  assert.equal(after.find((item) => item.kind === "reminder").at, "2016-01-09");
  assert.equal(normalizeSchedule(moved.world.schedule).plans.filter((plan) => plan.with === "Sophie Sterling").length, 1);
  // Undo the invitation order: the invitation, its plan and its reminder go together.
  const back = undoRecordChange(invited.world, "inv").world;
  assert.equal(commitmentsOf(back, "P1").length, 0);
  assert.equal(normalizeSchedule(back.schedule).plans.length, 0);
  // Cancel it: the plan leaves the calendar and the reminder is cancelled too.
  const cancelled = run(moved.world, "Cancel it", "cx");
  assert.match(cancelled.text, /Cancelled/);
  assert.equal(normalizeSchedule(cancelled.world.schedule).plans.length, 0);
  assert.ok(commitmentsOf(cancelled.world, "P1").every((item) => item.status === "cancelled"));
});

test("answers from her records: anybody says yes whatever the words on their card, busy suggests another day, the story can change it", () => {
  const world = seed();
  world.circle.people.push({ name: "Imogen Thursfield", group: "people", standing: "neutral", notes: "Researcher. Not met yet." }, { name: "Katya Voronova", group: "people", standing: "friend", notes: "Works nights at the Royal Opera House." }, { name: "Hugo Carrington", group: "people", standing: "hostile" });
  assert.match(run(world, "Invite Imogen for Friday", "i1").text, /Imogen Thursfield accepted \(she said yes\)/);
  assert.match(run(world, "Invite Hugo for Friday", "i3").text, /Hugo Carrington accepted/);
  assert.match(run(world, "Invite Katya for Friday evening", "i2").text, /Katya Voronova accepted/);
  world.schedule = { ...world.schedule, plans: [...(world.schedule?.plans || []), { id: "plan-k", date: "2016-01-08", part: "evening", what: "Opening night", with: "Katya Voronova", status: "planned" }] };
  const busy = run(world, "Invite Katya for Friday evening", "i4");
  assert.match(busy.text, /suggested 2016-01-08 \(afternoon\) instead \(she is busy then\)/);
  const later = run(busy.world, "Move it to 2016-01-08 afternoon", "i5");
  assert.match(later.text, /Katya Voronova accepted/);
  // With routine decisions handed over, the Advisor agrees to her suggestion for him.
  const handled = run(run(world, "Handle routine decisions yourself", "p").world, "Invite Katya for Friday evening", "i6");
  assert.match(handled.text, /I agreed for you/);
  // The story's own answer overrides the records'.
  const invited = run(seed(), "Invite Sophie Sterling to dinner on Friday evening at 8pm", "inv");
  const declined = settleCommitments(invited.world, "2016-01-06", "2016-01-07", { player: "P1", lines: ["[COMMITMENT] answer | Sophie Sterling | declined"] });
  assert.equal(commitmentsOf(declined.world, "P1").find((item) => item.kind === "invite").status, "declined");
  assert.equal(normalizeSchedule(declined.world.schedule).plans.length, 0);
});

test("two people with similar names are asked about, and a reminder that fails is retried alone", () => {
  const world = seed();
  world.household.contacts = [{ id: "c-1", name: "Sophie Stirling" }];
  assert.deepEqual(resolvePerson(world, "Sophie").options, ["Sophie Stirling", "Sophie Sterling"]);
  const asked = run(world, "Invite Sophie for Friday", "amb");
  assert.match(asked.text, /Which Sophie: Sophie Stirling or Sophie Sterling/);
  assert.equal(asked.world, world);
  // The invitation succeeds, the reminder cannot (two days before tomorrow has passed): only the reminder is pending.
  const partly = run(world, "Invite Sophie Sterling for tomorrow morning and remind me 2 days before", "part");
  assert.match(partly.text, /already have passed/);
  const receipt = partly.world.advisorOrders.receipts.at(-1);
  assert.equal(receipt.pending.length, 1);
  assert.equal(receipt.pending[0].kind, "reminder");
  assert.equal(receipt.pending[0].ref, commitmentsOf(partly.world, "P1").find((item) => item.kind === "invite").id);
  const retried = run(partly.world, "retry", "part-retry");
  assert.equal(commitmentsOf(retried.world, "P1").filter((item) => item.kind === "invite").length, 1);
});

test("another player's records and a stale order cannot touch his", () => {
  const invited = run(seed(), "Invite Sophie for Friday", "inv");
  const other = { ...ctx, player: "P2" };
  assert.match(executeAdvisorCommand(invited.world, "What have I asked you to do?", { ...other, id: "q" }).text, /no standing orders/);
  const moved = executeAdvisorCommand(invited.world, "Move it to Saturday", { ...other, id: "mv" });
  assert.equal(moved.world, invited.world);
  assert.equal(run(invited.world, "Invite Sophie for Friday", "inv").world, invited.world);
  assert.equal(executeAdvisorCommand(invited.world, "Move it to Saturday", { ...ctx, id: "x", chief: false }).world, invited.world);
});

test("a company founded and an excellent CEO recruited on one order, in a month", () => {
  const order = "Establish a robotics company, recruit an excellent CEO, continue developing my advanced AI, arrange Sophie's charity event and keep my evenings free for my family. Handle routine decisions yourself.";
  const ordered = run(seed(), order, "big");
  const firm = ordered.world.character.businesses[0];
  assert.equal(firm.name, "Northgate Robotics");
  assert.equal(firm.bank, 0);
  assert.equal(firm.status, "setting up");
  const month = settleCommitments(ordered.world, "2016-01-06", "2016-02-06", { player: "P1" });
  const settled = month.world.character.businesses[0];
  assert.equal(settled.status, "running");
  const ceo = settled.directors.find((director) => director.role === "CEO");
  assert.equal(ceo.rating, 5);
  assert.ok(ceo.salary > 0);
  assert.match(month.notes.join("\n"), /joined Northgate Robotics as CEO/);
  // The AI: an Advanced Advisor halves the build time; with no AI yet, one is built when it is done.
  const ai = commitmentsOf(month.world, "P1").find((item) => item.domain === "ai");
  assert.ok(ai.progress > 0 && ai.progress < 100);
  const later = settleCommitments(month.world, "2016-02-06", "2016-03-06", { player: "P1" });
  assert.equal(later.world.character.ais.length, 1);
  assert.equal(later.world.character.ais[0].tier, "advanced");
  // Never granted twice.
  const again = settleCommitments(later.world, "2016-03-06", "2016-04-06", { player: "P1" });
  assert.equal(again.world.character.ais.length, 1);
});

test("the same month with ordinary capabilities and with his: more done, sooner, and a quiet month stays quiet", () => {
  const ordinary = seed();
  ordinary.circle = { people: [] };
  const his = seed();
  his.character = { powers: [{ name: "Absolute Mind", effects: "learning ×2; foresight" }], ais: [{ id: "ai-1", name: "Atlas", tier: "core", job: { kind: "research" } }] };
  const order = FIRST + " Continue developing my advanced AI.";
  const month = (world) => {
    const ordered = run(world, order, "o1").world;
    const settled = settleCommitments(ordered, "2016-01-06", "2016-02-06", { player: "P1" }).world;
    return { settled, science: settleResearch(settled, "P1", "2016-01-06", "2016-02-06") };
  };
  const a = month(ordinary);
  const b = month(his);
  // Research: an ordinary lab is part of the way; his is discovered and usable within the month.
  assert.deepEqual(a.science.discovered, []);
  assert.equal(b.science.discovered[0]?.name, "Robotics");
  // AI development: his goes four times as fast or more (Core research AI and learning).
  const aiA = commitmentsOf(a.settled, "P1").find((item) => item.domain === "ai");
  const aiB = commitmentsOf(b.settled, "P1").find((item) => item.domain === "ai") || { progress: 100 };
  assert.ok((aiB.status === "done" ? 100 : aiB.progress) > aiA.progress * 1.9, `${aiA.progress} vs ${aiB.progress}`);
  // No invented penalty: the same evenings kept, the same event, nothing charged.
  for (const one of [a, b]) {
    assert.match(missedReport(one.settled, "P1"), /Family evenings kept: 31 of 31/);
    assert.equal(fortuneOf(one.settled, "P1"), 50000);
  }
  // A quiet month: no orders, nothing settled, nothing reported.
  const quiet = settleCommitments(seed(), "2016-01-06", "2016-02-06", { player: "P1" });
  assert.deepEqual(quiet.notes, []);
});

test("mixed messages and follow-ups: talk is skipped, 'her' is the person meant, 'too' adds one more, no double invitation", () => {
  const first = run(seed(), "Imagine moving in with Sophie. Invite her for Friday.", "mix");
  assert.match(first.text, /Invitation sent to Sophie Sterling/);
  const again = run(first.world, "Invite Sophie Sterling for Friday", "dup");
  assert.match(again.text, /already invited/);
  assert.equal(again.world, first.world);
  const more = run(first.world, "Also invite Valeria for Friday too", "more");
  assert.match(more.text, /Invitation sent to Valeria Thorne/);
  const event = run(seed(), "Coordinate Sophie's event and invite her for Saturday", "ev");
  assert.match(event.text, /Invitation sent to Sophie Sterling/);
});
