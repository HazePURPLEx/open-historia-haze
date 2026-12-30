/*! Open Historia — tests of how his space port is parted by what it is made of © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import assert from "node:assert/strict";
import test from "node:test";
import { kindsIn, onlyKinds, parted } from "./apart.js";
import { makePort } from "./build.js";
import { makeLaunch } from "./launch.js";
import { isGround, PORT, portStuff } from "./stuff.js";

const done = (work) => { let now; do now = work.next(); while (!now.done); return now.value; };
// The GLSL a material of the port ends up with.
const glslOf = (plan, uses) => { const s = { uniforms: {}, vertexShader: "", fragmentShader: "#include <common>\n#include <color_fragment>" }; portStuff({}, { plan }).of(uses).onBeforeCompile(s); return s.fragmentShader; };

for (const kind of ["dry", "mild", "cold"]) test(`at the ${kind} port and launch site every surface is drawn by a material that knows its kind, and nothing of it is lost`, () => {
  for (const [plan, parts] of [["port", done(makePort({ kind, ground: () => -12, freighters: 1, busy: 1 }))], ["launch", done(makeLaunch({ kind, ground: () => -12, lands: true }))]]) {
    const two = [[], []]; for (const [name, shape] of parts) { const its = done(parted(shape, name === "field" ? () => true : isGround)); assert.equal(its.reduce((sum, one) => sum + (one?.index.count || 0), 0), shape.index.count, name); its.forEach((one, n) => { if (one) two[n].push(one); }); }
    for (const shapes of two) { const uses = kindsIn(shapes), glsl = glslOf(plan, uses); for (const one of uses.filter((its) => its >= 300)) assert.ok(glsl.includes(`k==${one}.`), `${plan}: ${one}`); for (const one of Object.values(PORT)) if (!uses.includes(one)) assert.ok(!glsl.includes(`k==${one}.`), `${plan}: ${one} is left out`); }
    assert.ok(kindsIn(two[0]).includes(PORT.field)); assert.ok(!kindsIn(two[1]).includes(PORT.field)); // (The pools are asked for once, not in every material.)
  }
});

test("a kind that is left out takes all that belongs to it with it, and nothing else", () => {
  assert.equal(onlyKinds("if(k==1.){a;\n b;}\nelse if(k==2.){c;\n d;}\n// Of all of them.\nif(k==1.||k!=2.)e;", [2]), "if(false){}\nelse if(k==2.){c;\n d;}\n// Of all of them.\nif(false||k!=2.)e;");
});
