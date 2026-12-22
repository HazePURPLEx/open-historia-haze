import test from "node:test";
import assert from "node:assert/strict";
import { DISMISSED_MOST, canDismiss, dismissCard, dismissedCards, resetDismissedMemory, subscribeDismissed, withoutDismissed } from "./dismissed.js";

const store = () => {
  const data = new Map();
  return { getItem: (key) => (data.has(key) ? data.get(key) : null), setItem: (key, value) => data.set(key, String(value)), data };
};
const cards = [
  { occurrenceId: "a", status: "resolved" },
  { occurrenceId: "b", status: "pending" },
  { occurrenceId: "c", status: "expired" },
];

test("an answered or passed card put away is gone; one still waiting for his choice never is", () => {
  resetDismissedMemory();
  const storage = store();
  assert.equal(canDismiss(cards[0]), true);
  assert.equal(canDismiss(cards[1]), false);
  dismissCard("game-1", "a", { storage });
  dismissCard("game-1", "b", { storage });
  assert.deepEqual(withoutDismissed(cards, "game-1", { storage }).map((card) => card.occurrenceId), ["b", "c"]);
  assert.deepEqual(withoutDismissed(cards, "game-2", { storage }).map((card) => card.occurrenceId), ["a", "b", "c"], "by game");
});

test("it is kept in the browser and read back after the page reloads", () => {
  resetDismissedMemory();
  const storage = store();
  dismissCard("game-1", "c", { storage });
  resetDismissedMemory();
  assert.deepEqual([...dismissedCards("game-1", { storage })], ["c"]);
});

test("storage that is missing or throws only means the card comes back next time", () => {
  resetDismissedMemory();
  const broken = { getItem: () => { throw new Error("blocked"); }, setItem: () => { throw new Error("blocked"); } };
  assert.equal(dismissCard("game-1", "a", { storage: broken }), true);
  assert.deepEqual(withoutDismissed(cards, "game-1", { storage: broken }).map((card) => card.occurrenceId), ["b", "c"]);
  resetDismissedMemory();
  assert.deepEqual(withoutDismissed(cards, "game-1", { storage: null }).length, 3);
});

test("it tells the lists, keeps at most its limit, and ignores a blank game or card", () => {
  resetDismissedMemory();
  const storage = store();
  let told = 0;
  const stop = subscribeDismissed(() => { told += 1; });
  for (let index = 0; index < DISMISSED_MOST + 5; index += 1) dismissCard("game-1", `card-${index}`, { storage });
  stop();
  assert.equal(told, DISMISSED_MOST + 5);
  const kept = dismissedCards("game-1", { storage });
  assert.equal(kept.size, DISMISSED_MOST);
  assert.equal(kept.has("card-0"), false, "the oldest go first");
  assert.equal(dismissCard("", "a", { storage }), false);
  assert.equal(dismissCard("game-1", "", { storage }), false);
});

test("the card shows its × only once settled, and the host hides what was put away", async () => {
  const { readFileSync } = await import("node:fs");
  const card = readFileSync(new URL("../../../Game/GameUI/nativeEvents/EventCard.jsx", import.meta.url), "utf8");
  assert.match(card, /!pending && typeof onDismiss === "function"/);
  const host = readFileSync(new URL("../../../Game/GameUI/nativeEvents/NativeEventsHost.jsx", import.meta.url), "utf8");
  assert.match(host, /withoutDismissed\(nativeEventCards\(world, game, liveOptions\(\)\)\.cards, campaign\(\)\)/);
});
