import test from "node:test";
import assert from "node:assert/strict";
import { directLawCountries, domesticHome, domesticPublicRecords, domesticAdvisorContext } from "./domesticPoliticsContext.js";
import { readLawUpdates } from "./laws.js";
import { withLifeOrderLevers } from "../Game/AI/lifeOrderLevers.js";

const chief = { player: "Alex", chief: true, life: true };
const world = {
  groups: { Alex: { kind: "person" } },
  person: { home: "North" },
  politicalActors: { byPolity: {
    North: { government: { headOfGovernment: { name: "Jo", secret: "classified" }, rulingParties: ["Civic"] },
      parties: [{ name: "Civic", privateGoals: ["classified"] }], secrets: "classified" },
    South: { government: { headOfGovernment: "Lee" } },
  } },
  laws: [
    { id: "1", title: "Libraries Act", country: "North" },
    { id: "2", title: "Old rule", country: "North", status: "repealed" },
    { id: "3", title: "Legacy", country: "Alex" },
    { id: "4", title: "Harbours Act", country: "South" },
  ],
};

test("the Advisor reads public facts and active home laws only, without writing", () => {
  const before = JSON.stringify(world);
  const text = domesticAdvisorContext(world, chief);
  for (const fact of ["North", "Jo", "Civic", "Libraries Act"]) assert.ok(text.includes(fact));
  assert.doesNotMatch(text, /Old rule|classified|Legacy|Harbours Act|Lee/);
  assert.equal(JSON.stringify(world), before);
  assert.equal(domesticPublicRecords(world, "Alex").laws.length, 2);
});

test("no private context in other modes or during an unrevealed skip", () => {
  for (const change of [{ shared: true }, { chief: false }, { life: false }, { unseen: true }])
    assert.equal(domesticAdvisorContext(world, { ...chief, ...change }), "");
});

test("a move survives JSON reload, travel is not residence, unknown home stays unknown", () => {
  const moved = JSON.parse(JSON.stringify({ ...world, person: { home: "South" } }));
  assert.match(domesticAdvisorContext(moved, chief), /Harbours Act/);
  assert.doesNotMatch(domesticAdvisorContext(moved, chief), /Libraries Act/);
  assert.equal(domesticHome(world, "Alex", "South"), "South");
  assert.equal(domesticHome({ person: { home: "  ALEX  " } }, "Alex"), "");
  assert.equal(domesticPublicRecords({ lifeCountries: ["South"] }, "Alex"), null);
  assert.match(domesticAdvisorContext({}, chief), /unknown/);
});

test("resolving an unrelated personal order cannot turn a citizen into a legislature", () => {
  const payload = { events: [{ impacts: { actionIds: ["a"] } }],
    lawUpdates: ["pass~Alex~Invalid Act~Rights~Summary~Text", "pass~North~Another Act~Rights~Summary~Text"] };
  const { result } = withLifeOrderLevers(payload, ["a"]);
  assert.equal(result.lawUpdates.length, 2);
  const countries = directLawCountries(world, ["Alex"]);
  assert.deepEqual(countries, []);
  assert.equal(readLawUpdates(result.lawUpdates, { countries }).changed, 0);
  assert.equal(readLawUpdates(result.lawUpdates, { countries: directLawCountries(world, ["North"]) }).changed, 1);
  assert.deepEqual(directLawCountries(world, ["Alex", "North"], true), ["Alex", "North"]);
});
