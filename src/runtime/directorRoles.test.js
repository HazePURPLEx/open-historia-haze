// A company's management at work ("hacing ceo improves all profix x amount", HazePURPLEx, 2026-12-16): a paid director in
// one of five roles helps every business the company owns, by their rating.
import test from "node:test";
import assert from "node:assert/strict";
import { churnOf, companyBoost, directorEffect, directorRoleOf, NO_BOOST, ratingOf, settleVentures, venturesOwners, withVenture } from "./ventures.js";
import { emptyCharacter, fileCharacterReply } from "./character.js";

const P = "Zandar Zandarian";
const app = (extra = {}) => withVenture({}, { name: "Z-Bills", kind: "app", stage: "growing", audience: 20000, quality: 80, momentum: "steady", owner: "Z Corpo Ltd", costs: 3000, staff: 4, ...extra });
const company = (directors) => ({ character: { businesses: [{ name: "Z Corpo Ltd", account: true, directors }] } });

test("roles are read by their exact names, ratings run 1 to 5", () => {
  assert.equal(directorRoleOf("CEO"), "ceo");
  assert.equal(directorRoleOf("Chief Financial Officer"), "cfo");
  assert.equal(directorRoleOf("Managing director"), "ceo");
  assert.equal(directorRoleOf("Director"), "");
  assert.equal(directorRoleOf("CEO's assistant"), "");
  assert.equal(ratingOf(5), 5);
  assert.equal(ratingOf(9), 3);
  assert.equal(ratingOf(undefined), 3);
  assert.deepEqual(directorEffect({ role: "CEO", rating: 3 }), { role: "ceo", label: "CEO", text: "growth +10%" });
  assert.equal(directorEffect({ role: "CFO", rating: 5 }).text, "running costs -13%");
  assert.equal(directorEffect({ role: "Director" }), null);
});

test("only a paid hire, at a company with an account, counts; the best of a role; never him", () => {
  assert.equal(companyBoost([{ name: "Ann", role: "CEO", salary: 150000, rating: 3 }]).growth, 1.1);
  assert.equal(companyBoost([{ name: "Ann", role: "CEO", salary: 0, rating: 5 }]).growth, 1);
  assert.equal(companyBoost([{ name: "him", role: "CEO", salary: 75000, rating: 5 }]).growth, 1);
  assert.equal(companyBoost([{ name: "Ann", role: "CEO", salary: 1, rating: 5 }], { account: false }).growth, 1);
  const two = companyBoost([{ name: "Ann", role: "CEO", salary: 1, rating: 2 }, { name: "Bo", role: "CEO", salary: 1, rating: 4 }]);
  assert.equal(Math.round(two.growth * 1000) / 1000, 1.133);
  assert.equal(companyBoost([{ name: "Cy", role: "CFO", salary: 1 }]).costs, 0.92);
  assert.deepEqual(NO_BOOST.roles, {});
});

test("a skip grows a company's business faster with a CEO, and costs it less with a CFO", () => {
  const plain = settleVentures(app(), "2016-01-01", "2016-01-31", { owners: venturesOwners(company([]), P) });
  const led = settleVentures(app(), "2016-01-01", "2016-01-31", { owners: venturesOwners(company([{ name: "Ann", role: "CEO", salary: 150000, rating: 3 }]), P) });
  // What each found (those who left, the same for both, added back): a tenth more with the CEO.
  const left = 20000 * churnOf({ kind: "app", quality: 80, momentum: "steady" });
  const foundPlain = plain.ventures.ventures[0].audience - 20000 + left;
  const foundLed = led.ventures.ventures[0].audience - 20000 + left;
  assert.ok(foundLed > foundPlain * 1.08 && foundLed < foundPlain * 1.12, `${foundPlain} -> ${foundLed}`);
  const thrifty = settleVentures(app(), "2016-01-01", "2016-01-31", { owners: venturesOwners(company([{ name: "Cy", role: "CFO", salary: 90000, rating: 3 }]), P) });
  assert.equal(thrifty.costs[0].amount, Math.round(plain.costs[0].amount * 0.92 * 100) / 100);
  assert.equal(thrifty.costs[0].company, "Z Corpo Ltd");
  // One owned by him alone gets none of it.
  const his = settleVentures(app({ owner: "" }), "2016-01-01", "2016-01-31", { owners: venturesOwners(company([{ name: "Ann", role: "CEO", salary: 150000, rating: 5 }]), P) });
  assert.equal(his.ventures.ventures[0].audience, plain.ventures.ventures[0].audience);
});

test("the Advisor hires with a rating, changes it, and the AI is told what each does", () => {
  const start = { character: { ...emptyCharacter(), businesses: [{ name: "Z Corpo Ltd", kind: "holding company", account: true }] } };
  let filed = fileCharacterReply(start, "[CHARACTER] business update | name: Z Corpo Ltd | director: Ann Price | role: CEO | salary: 150000 | rating: 4", { player: P, date: "2016-03-01" });
  let director = filed.world.character.businesses[0].directors[0];
  assert.deepEqual(director, { name: "Ann Price", role: "CEO", salary: 150000, rating: 4 });
  filed = fileCharacterReply(filed.world, "[CHARACTER] business update | name: Z Corpo Ltd | director: Ann Price | rating: 2", { player: P, date: "2016-04-01" });
  director = filed.world.character.businesses[0].directors[0];
  assert.deepEqual(director, { name: "Ann Price", role: "CEO", salary: 150000, rating: 2 });
  assert.ok(!("rating" in filed.world.character.businesses[0]));
});

test("a director's salary changed on its own keeps their role and rating (the card's salary edit)", () => {
  const start = { character: { ...emptyCharacter(), businesses: [{ name: "Z Corpo Ltd", kind: "holding company", account: true, directors: [{ name: "Ann Price", role: "CEO", salary: 150000, rating: 4 }] }] } };
  const filed = fileCharacterReply(start, "[CHARACTER] business update | name: Z Corpo Ltd | director: Ann Price | salary: 180000", { player: P, date: "2016-04-01" });
  assert.deepEqual(filed.world.character.businesses[0].directors[0], { name: "Ann Price", role: "CEO", salary: 180000, rating: 4 });
  const unpaid = fileCharacterReply(filed.world, "[CHARACTER] business update | name: Z Corpo Ltd | director: Ann Price | salary: 0", { player: P, date: "2016-04-02" });
  assert.equal(unpaid.world.character.businesses[0].directors[0].salary, 0);
});

test("a title of his own helps with what he picks, at half the role's effect and on top of it", () => {
  const start = { character: { businesses: [{ name: "Z Corpo Ltd", account: true }] } };
  const filed = fileCharacterReply(start, "[CHARACTER] business update | name: Z Corpo Ltd | director: Mia Cole | role: Head of Growth | salary: 40000 | rating: 3 | helps: growth").world;
  const [mia] = filed.character.businesses[0].directors;
  assert.equal(mia.helps, "growth");
  assert.equal(directorEffect(mia).text, "growth +5%");
  assert.ok(Math.abs(companyBoost([mia]).growth - 1.05) < 1e-9);
  assert.ok(Math.abs(companyBoost([mia, { name: "Nat", role: "CEO", salary: 1, rating: 3 }]).growth - 1.15) < 1e-9);
  assert.equal(companyBoost([{ ...mia, salary: 0 }]).growth, 1);
  const off = fileCharacterReply(filed, "[CHARACTER] business update | name: Z Corpo Ltd | director: Mia Cole | helps: nothing").world;
  assert.equal(directorEffect(off.character.businesses[0].directors[0]), null);
  assert.equal(off.character.businesses[0].directors[0].salary, 40000);
});
