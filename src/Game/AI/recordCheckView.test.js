import test from "node:test";
import assert from "node:assert/strict";
import { recordCheckView } from "./recordCheckView.js";

test("the check for missed records reads the names, numbers and line formats, not the play around them", () => {
  const long = "Two minds running at once, one living the moment and the other two steps ahead, for as long as he likes, with no strain at all and nothing for anyone to see from outside";
  const said = recordCheckView([
    "[His Sheet]", "Powers (minor):", `- Gemini Engine: ${long}`, "This is what he owns, word for word, however long the line is, since it tells how a line is written and what the game does with it once it is filed.",
    "- Charm (charm) 25/100: How easily people like and trust him: 0-24 awkward", "- Fortune (fortune) £2,940 (kept by the game: what he buys)",
    "", "[His Voices] In EVERY reply, each speaks", "- Dick: his cock", "", "  How it sounds: loud", "Each woman on his records keeps a band",
    "Needs more first: Self-Defence (needs Basic Fitness)", "[SCIENCE] <tech> <add>", "- RECRUIT > <name>: adds them", "- Add someone the moment the story makes them his",
  ].join("\n"));
  assert.match(said, /- Gemini Engine: Two minds.*…/);
  assert.match(said, /once it is filed\./);
  assert.match(said, /^- Charm \(charm\) 25\/100$/m);
  assert.match(said, /^- Fortune \(fortune\) £2,940$/m);
  assert.doesNotMatch(said, /Dick|How it sounds|Needs more first|RECRUIT/);
  assert.match(said, /Each woman on his records keeps a band\n\[SCIENCE\] <tech> <add>\n- Add someone/);
});
