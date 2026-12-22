import test from "node:test";
import assert from "node:assert/strict";
import { HIM, afterTurn, contextChoices, desireAfterDays, driveAtStart, driveOfScene, encounterOf, groupTurn, groupTurnText, lastEncounterText, libidoOf, moveKindOf, nextTurn, outTonight, partnerTurn, strengthsOf, turnAsPlayed, turnText, withEncounterKept, withLibido, withoutEncounter } from "./sceneDrive.js";

// A controlled couple: an adult protagonist with the Roboticist's high-drive Bedroom and a partner with written likes.
// No name is assumed: the player is "Him", she is whatever the records call her.
const BEDROOM = { body: "Effects: a strong, constant drive, fast recovery, and control and stamina that grow with experience." };
const TIERS = "Virgin Phase 0 x3, Awakening 5 x4, Mastery 20 x6, Apex 60";
const world = (extra = {}) => ({
  character: { born: "1997-06-01", looks: 10, powers: [
    { name: "Regeneration Protocol", does: "He shrugs off illness, drink, drugs and lost sleep.", setting: "" },
    { name: "Magnetism", does: "People notice him wherever he is.", setting: "Full", settings: "Off, Low, Full" },
  ] },
  household: { bedroom: BEDROOM, settings: { tiers: TIERS, tiersBy: "scenes" }, log: { rows: [] }, profiles: [{ name: "Ava Hart", likes: "slow kisses, the window seat", limits: "choking", spot: "", attraction: 8 }], girlfriends: [{ name: "Ava Hart" }] },
  ...extra,
});
const scene = (beats = [], extra = {}) => ({ id: "s1", with: ["Ava Hart"], place: "her flat", started: "2016-03-04", pace: "steady", beats, ...extra });
const beat = (asked, turn, extra = {}) => ({ asked, text: "…", turn, came: [], women: [{ name: "Ava Hart", pct: 40 }], ...extra });

test("libido is read from the save, the Roboticist premise gives him a high drive, and the player can set it", () => {
  assert.deepEqual(libidoOf(world(), HIM), { libido: 90, from: "rules" });
  assert.deepEqual(libidoOf({ household: {} }, HIM), { libido: 50, from: "default" });
  const ava = libidoOf(world(), "Ava Hart").libido;
  assert.ok(ava >= 35 && ava <= 65);
  assert.deepEqual(libidoOf(withLibido(world(), "Ava Hart", 20), "Ava Hart"), { libido: 20, from: "you" });
});

test("a button is what it says, by its exact words; anything else is a move in his own words (HazePURPLEx, 2026-12-22)", () => {
  assert.equal(moveKindOf("Stop"), "stop");
  assert.equal(moveKindOf("stop. (pace: intense; protection: None)"), "stop");
  assert.equal(moveKindOf("Check in with her"), "checkin");
  assert.equal(moveKindOf("Let her lead"), "lead");
  assert.equal(moveKindOf("Slow down (pace: intense)"), "slower");
  assert.equal(moveKindOf("Spend time together: hold her and talk"), "together");
  assert.equal(moveKindOf(""), "begin");
  // Each of these was taken for something else by a word in it.
  for (const move of ["Hold her against the wall and kiss her", "Wait for her to undress", "Hold on to her hips", "Stop teasing and kiss her", "I want to stop", "Not tonight", "Slow kisses down her neck", "Ask her what she wants", "Break the kiss and smile"]) {
    assert.equal(moveKindOf(`${move} (pace: intense)`), "move", move);
  }
});

test("a move in his own words: the beat is told to read it, and its answer can only hold it back", () => {
  const w = world();
  const turn = nextTurn(w, scene([beat("Begin the scene", { kind: "begin", response: "welcomes", sexual: true, reason: "", action: "" })]), "I want to stop (pace: intense)");
  assert.equal(turn.sexual, true);
  assert.match(turnText(turn, driveOfScene(w, scene()), "Ava Hart"), /take it for what he means/);
  assert.equal(turnAsPlayed(turn, "on", { name: "Ava Hart" }), turn);
  assert.equal(turnAsPlayed(turn, undefined, { name: "Ava Hart" }), turn);
  for (const [went, response] of [["talk", "together"], ["pause", "pauses"], ["no", "declines"], ["stop", "stops"]]) {
    const played = turnAsPlayed(turn, went, { name: "Ava Hart" });
    assert.deepEqual([played.response, played.sexual, played.initiative], [response, false, false]);
    assert.match(played.action, /^Ava /);
  }
  // What the game had her say no to stays a no, whatever the answer claims.
  const no = nextTurn(w, scene(), "Stop");
  assert.equal(turnAsPlayed(no, "on", { name: "Ava Hart" }).sexual, false);
  // Stopped by the beat's own reading, it stays stopped for the night, as by the button.
  const stopped = scene([beat("Not tonight", turnAsPlayed(turn, "stop", { name: "Ava Hart" }))]);
  assert.equal(nextTurn(w, stopped, "Kiss her").response, "stops");
});

test("an ordinary move is not too much for her because the pace is set to intense", () => {
  for (const libido of [40, 50, 75]) {
    const w = withLibido(world({ character: { born: "1990-01-01", powers: [] }, household: { ...world().household, bedroom: { body: "x" } } }), "Ava Hart", libido);
    let s = { ...scene(), pace: "intense" };
    const seen = [];
    for (const move of ["", "Kiss her", "Undress her", "Kiss her neck", "Pull her closer", "Carry her to the bed", "Kiss her again", "Hold her against the wall"]) {
      const turn = nextTurn(w, s, `${move || "Begin the scene"} (pace: intense)`, { date: "2016-03-04" });
      seen.push(turn.response);
      s = { ...s, beats: [...s.beats, beat(move, turn)] };
    }
    assert.ok(seen.every((response) => ["welcomes", "initiates", "leads"].includes(response)), `${libido}: ${seen.join(" ")}`);
    assert.ok(driveOfScene(w, s, { date: "2016-03-04" }).now["Ava Hart"].desire >= 60);
  }
});

test("several women: each has her own say, one who stops stays out, and Stop is a stop for all of them", () => {
  const names = ["Ava Hart", "Mia Cole"];
  const w = world();
  const s = (beats = []) => ({ ...scene(beats), with: names });
  const women = (ava, mia) => [{ name: names[0], pct: 40, part: ava }, { name: names[1], pct: 20, part: mia }];
  const on = groupTurn(s(), "Kiss them both (pace: intense)");
  assert.deepEqual([on.group, on.response, on.sexual], [true, "welcomes", true]);
  assert.match(groupTurnText(w, s(), on, { date: "2016-03-04" }), /Each of them decides for herself.*Ava Hart.*Mia Cole/);
  for (const [move, response] of [["Stop", "stops"], ["Pause", "pauses"], ["Spend time together: just talk", "together"]]) {
    const turn = groupTurn(s(), move);
    assert.deepEqual([turn.response, turn.sexual], [response, false]);
    assert.match(groupTurnText(w, s(), turn), /No sexual contact in this beat/);
  }
  const later = s([{ ...beat("Kiss them", on), women: women("with", "out") }]);
  assert.deepEqual(outTonight(later), ["Mia Cole"]);
  assert.equal(groupTurn(later, "Kiss Ava").sexual, true);
  assert.match(groupTurnText(w, later, groupTurn(later, "Kiss Ava"), { date: "2016-03-04" }), /Mia Cole has stopped for tonight/);
  assert.equal(groupTurn(s([{ ...beat("x", on), women: women("out", "out") }]), "Kiss them").response, "stops");
  assert.equal(groupTurn(s([beat("Stop", groupTurn(s(), "Stop"))]), "Kiss them").response, "stops");
  // A night with several is not folded into any one of them.
  assert.equal(driveOfScene(w, later, { date: "2016-03-04" }).turns.length, 0);
});

test("checkpoint 1: the same move meets a different partner differently, and her own state decides", () => {
  const keen = { desire: 85, stamina: 90, satisfaction: 50, familiar: true };
  const flat = { desire: 25, stamina: 90, satisfaction: 50, familiar: true };
  const tired = { desire: 70, stamina: 10, satisfaction: 50 };
  const his = { desire: 60 };
  assert.equal(partnerTurn(keen, his, "Let her lead", { name: "Ava" }).response, "leads");
  assert.equal(partnerTurn(flat, his, "Let her lead", { name: "Ava" }).response, "together");
  assert.equal(partnerTurn(tired, his, "Kiss her", { name: "Ava" }).response, "rests");
  // Stop is granted at once, whatever her desire.
  const stop = partnerTurn(keen, his, "Stop", { name: "Ava" });
  assert.equal(stop.response, "stops");
  assert.equal(stop.sexual, false);
  // A partner much keener than him takes the initiative herself.
  assert.equal(partnerTurn({ desire: 95, stamina: 90 }, { desire: 40 }, "Kiss her", { name: "Ava", beatIndex: 3 }).response, "initiates");
});

test("asking the same thing again does not loop the same reaction", () => {
  const state = { desire: 80, stamina: 90 };
  const first = partnerTurn(state, { desire: 80 }, "Check in with her", { name: "Ava", previous: [], beatIndex: 1, sceneId: "s" });
  assert.equal(first.response, "reassures");
  const second = partnerTurn(state, { desire: 80 }, "Check in with her", { name: "Ava", previous: [first], beatIndex: 2, sceneId: "s" });
  assert.equal(second.response, "leads");
  const a = partnerTurn(state, { desire: 80 }, "Kiss her", { name: "Ava", previous: [], beatIndex: 1, sceneId: "s" });
  const b = partnerTurn(state, { desire: 80 }, "Kiss her", { name: "Ava", previous: [{ ...a, beat: 1 }], beatIndex: 2, sceneId: "s" });
  const c = partnerTurn(state, { desire: 80 }, "Kiss her", { name: "Ava", previous: [{ ...a, beat: 1 }, { ...b, beat: 2 }], again: 2, beatIndex: 3, sceneId: "s" });
  assert.equal(c.response, "leads");
  // Two different moves before it are not the same thing twice.
  assert.equal(partnerTurn(state, { desire: 80 }, "Kiss her", { name: "Ava", previous: [{ ...a, beat: 1 }, { ...b, beat: 2 }], again: 0, beatIndex: 3, sceneId: "s" }).response, "welcomes");
  assert.notEqual(a.action, b.action);
});

test("an affair at a public venue: she proposes privacy; at a private place that reason is gone", () => {
  const discretion = { partner: "Tom", role: "husband", knows: "nothing" };
  const state = { desire: 80, stamina: 90 };
  assert.equal(partnerTurn(state, { desire: 70 }, "Kiss her", { name: "Ava", place: "the hotel bar", discretion }).response, "private");
  assert.equal(partnerTurn(state, { desire: 70 }, "Kiss her", { name: "Ava", place: "her flat", discretion }).response, "welcomes");
  // A partner who already knows (an open arrangement) has no reason to hide.
  assert.equal(partnerTurn(state, { desire: 70 }, "Kiss her", { name: "Ava", place: "the hotel bar", discretion: { ...discretion, knows: "knows" } }).response, "welcomes");
});

test("the opening: a familiar partner initiates her own way; the same partner with low desire chooses time together", () => {
  const w = world({ sceneDrive: { encounters: [{ scene: "old", with: ["Ava Hart"], date: "2016-03-01", people: { "Ava Hart": { desire: 30, stamina: 60, satisfaction: 85 }, Him: { desire: 40, stamina: 80, satisfaction: 80 } } }] } });
  w.household.profiles[0].spot = "the window seat";
  w.household.log.rows = [{ name: "Ava Hart", times: 3, lastNight: "2016-03-01" }];
  const keen = nextTurn(withLibido(w, "Ava Hart", 85), scene(), "Begin the scene", { date: "2016-03-04" });
  assert.equal(keen.response, "initiates");
  assert.equal(keen.plan, "the window seat");
  const low = nextTurn(withLibido(w, "Ava Hart", 20), scene(), "Begin the scene", { date: "2016-03-04" });
  assert.equal(low.response, "together");
  assert.equal(low.sexual, false);
});

test("checkpoint 2: time apart restores desire towards the libido, faster for a high one, without starting anything", () => {
  assert.ok(desireAfterDays(10, 90, 1) > desireAfterDays(10, 30, 1));
  assert.equal(desireAfterDays(10, 90, 0), 10);
  const w = world({ sceneDrive: { encounters: [{ scene: "old", with: ["Ava Hart"], date: "2016-03-03", people: { "Ava Hart": { desire: 10, stamina: 30, satisfaction: 90 }, Him: { desire: 5, stamina: 20, satisfaction: 90 } } }] } });
  const next = driveAtStart(w, scene(), { date: "2016-03-04" });
  const later = driveAtStart(w, scene(), { date: "2016-03-12" });
  assert.ok(later["Ava Hart"].desire > next["Ava Hart"].desire);
  assert.ok(next[HIM].stamina > 90, "his recovery brings him back within a day");
  assert.equal((w.sceneDrive.encounters || []).length, 1, "time alone created no encounter");
});

test("checkpoint 3: his strengths count only when active, and skill lifts a receptive partner's satisfaction", () => {
  const on = world();
  on.household.log.rows = [{ name: "x", times: 25 }];
  const s = strengthsOf(on);
  assert.equal(s.recovery, 1);
  assert.equal(s.appeal, 1);
  const off = world();
  off.character.powers = off.character.powers.map((power) => ({ ...power, setting: power.name === "Magnetism" ? "Off" : power.setting }));
  assert.equal(strengthsOf(off).appeal, 0.5, "his looks remain; the switched-off power adds nothing");
  const people = { [HIM]: { desire: 80, stamina: 80, satisfaction: 50, libido: 90 }, "Ava Hart": { desire: 70, stamina: 80, satisfaction: 50, libido: 60 } };
  const welcomed = { kind: "liked", response: "welcomes", sexual: true };
  const expert = afterTurn(people, welcomed, { came: ["Ava Hart"] }, { name: "Ava Hart", strengths: { mastery: 1, skill: 1 } });
  const novice = afterTurn(people, welcomed, { came: ["Ava Hart"] }, { name: "Ava Hart", strengths: { mastery: 0, skill: 0 } });
  assert.ok(expert["Ava Hart"].satisfaction > novice["Ava Hart"].satisfaction);
  // Declined: no skill bonus at all.
  const declined = afterTurn(people, { kind: "limit", response: "declines", sexual: false }, { came: [] }, { name: "Ava Hart", strengths: { mastery: 1, skill: 1 } });
  assert.equal(declined["Ava Hart"].satisfaction, 50);
  // Recovery keeps him ready after he finishes.
  const fast = afterTurn(people, welcomed, { came: [HIM] }, { name: "Ava Hart", strengths: { recovery: 1 } });
  const slow = afterTurn(people, welcomed, { came: [HIM] }, { name: "Ava Hart", strengths: { recovery: 0 } });
  assert.ok(fast[HIM].desire > slow[HIM].desire && fast[HIM].stamina > slow[HIM].stamina);
});

test("the drive is the beats' projection: a beat taken back takes its effects with it; the encounter is kept per scene", () => {
  const w = withLibido(world(), "Ava Hart", 70);
  const one = scene([beat("Begin the scene", { kind: "begin", response: "welcomes", sexual: true, action: "Ava welcomes it" })]);
  const turn2 = nextTurn(w, one, "Slow kisses on her neck", { date: "2016-03-04" });
  const two = scene([...one.beats, beat("Slow kisses on her neck", turn2, { came: ["Ava Hart"] })]);
  const before = driveOfScene(w, one, { date: "2016-03-04" }).now["Ava Hart"];
  const after = driveOfScene(w, two, { date: "2016-03-04" }).now["Ava Hart"];
  assert.ok(after.satisfaction > before.satisfaction);
  assert.deepEqual(driveOfScene(w, scene(two.beats.slice(0, -1)), { date: "2016-03-04" }).now["Ava Hart"], before);
  // Kept twice (a regenerated beat) is one encounter, and it remembers the move that went well.
  const kept = withEncounterKept(withEncounterKept(w, two, { date: "2016-03-04" }), two, { date: "2016-03-04" });
  assert.equal(kept.sceneDrive.encounters.length, 1);
  assert.equal(kept.sceneDrive.encounters[0].people["Ava Hart"].highlight, "Slow kisses on her neck");
  assert.match(lastEncounterText(kept, "Ava Hart", { date: "2016-03-05" }), /yesterday, and one thing in particular that went well: "Slow kisses on her neck"/);
  assert.equal(withoutEncounter(kept, "s1").sceneDrive.encounters.length, 0);
});

test("stopping early is remembered as stopped: no completion is invented", () => {
  const w = world();
  const stopped = scene([beat("Begin the scene", { kind: "begin", response: "welcomes", sexual: true }), beat("Stop", { kind: "stop", response: "stops", sexual: false })]);
  const encounter = encounterOf(w, stopped, { date: "2016-03-04" });
  assert.equal(encounter.stopped, true);
  assert.equal(encounter.people["Ava Hart"].stopped, true);
  assert.match(lastEncounterText(withEncounterKept(w, stopped, { date: "2016-03-04" }), "Ava Hart", { date: "2016-03-06" }), /they stopped when one of them asked to/);
});

test("contextual choices follow her state, and stopping is always offered", () => {
  const w = withLibido(world(), "Ava Hart", 85);
  const keen = contextChoices(w, scene([beat("Begin the scene", { kind: "begin", response: "welcomes", sexual: true })]), { date: "2016-03-04" });
  assert.ok(keen.some((choice) => choice.key === "lead"));
  assert.equal(keen.at(-1).key, "stop");
  const declined = contextChoices(w, scene([beat("x", { kind: "limit", response: "declines", sexual: false })]), { date: "2016-03-04" });
  assert.ok(!declined.some((choice) => choice.key === "lead"));
  assert.ok(declined.some((choice) => choice.key === "together"));
});

test("a stopped turn stays stopped",()=>{
  const w=world({circle:{people:[{id:"a",name:"Ava Hart"}]}});
  const s=scene();
  const stop=nextTurn(w,s,"Stop");
  assert.equal(nextTurn(w,scene([beat("Stop",stop)]),"Let her lead").sexual,false);
});

test("a replacement contact cannot inherit a previous person's drive or encounter",()=>{
  const name="Ava Hart";
  const w=withLibido(world({circle:{people:[{id:"a",name}]}}),name,99);
  const next=withEncounterKept(w,scene([beat("Dance",{kind:"liked",response:"welcomes",sexual:true})]));
  assert.equal(next.sceneDrive.encounters[0].participantId,"a");
  const replaced={...next,circle:{people:[{id:"b",name}]}};
  assert.notEqual(libidoOf(replaced,name).from,"you");
  assert.equal(lastEncounterText(replaced,name,{date:"2016-03-05"}),"");
});
