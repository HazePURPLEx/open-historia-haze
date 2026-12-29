/*! Open Historia — soft edges of shadows without a woven pattern © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// three.js looks at five points round each dot of a shadow's edge and turns them differently for every dot of the screen. Without a filter over many pictures, that is seen as a fine weave on
// paving and plates. Here the five points always lie the same way: the edge is as wide as before, and smooth. It counts for whatever is made after this file is loaded.
import { ShaderChunk } from "three";

const TURNED = "float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;";
export const calm = (chunk) => chunk.replaceAll(TURNED, "float phi = 0.6;");
ShaderChunk.shadowmap_pars_fragment = calm(ShaderChunk.shadowmap_pars_fragment);
