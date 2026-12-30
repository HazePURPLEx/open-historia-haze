/*! Open Historia — node materials in WebGLRenderer at the price of ordinary ones © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Three's own WebGLNodesHandler works out and sends every value anew for each thing that is drawn, which takes the processor four to five times what surfaces written by hand take. Most of a street never
// moves and has no place of its own, so here a surface's values are sent once in each pass, and again only for what moves. What the card draws is the same to the letter.
import { WebGLNodesHandler } from "three/addons/tsl/WebGLNodesHandler.js";

export class LeanNodesHandler extends WebGLNodesHandler {
  constructor() {
    super(); let pass = 0; const sent = new WeakMap(), whole = this.onBeforeRenderCallback, start = this.renderStart; this.renderStart = function renderStart(...all) { pass += 1; return start.apply(this, all); };
    this.onBeforeRenderCallback = function onBeforeRender(renderer, scene, camera, geometry, object, ...rest) { const last = sent.get(this), own = object.matrixAutoUpdate ? object.id : 0; if (last && last.pass === pass && last.own === own && last.takes === object.receiveShadow) return; sent.set(this, { pass, own, takes: object.receiveShadow }); whole.call(this, renderer, scene, camera, geometry, object, ...rest); };
  }
}
