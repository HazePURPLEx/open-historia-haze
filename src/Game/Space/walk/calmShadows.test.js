/*! Open Historia — the edges of shadows have no weave © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import assert from "node:assert/strict";
import { test } from "node:test";
import { ShaderChunk } from "three";
import "./calmShadows.js";

// (A new three.js may write that line another way: then calmShadows.js has to be looked at again.)
test("no dot of a shadow's edge is turned by its place on the screen", () => { assert.ok(ShaderChunk.shadowmap_pars_fragment.includes("float phi = 0.6;")); assert.ok(!ShaderChunk.shadowmap_pars_fragment.includes("interleavedGradientNoise( gl_FragCoord")); });
