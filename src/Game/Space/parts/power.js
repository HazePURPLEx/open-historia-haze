/*! Open Historia — the power plant: a reactor in black armour with a fire behind glass © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// For stations, colonies and whoever else needs power. The set "power" of parts.js: "power-core" is all of it but the fire, "power-fire" the fire alone, with its middle where the core has it, so both go at the same place.
// 5.7 m across and 5.5 m high as it is; its glass looks along +z.
import { Color, Group, Mesh, PointLight } from "three";
import { partsOf } from "./parts.js";

/** How bright the fire is after so many seconds, about 1: three slow waves that never meet the same way, so it lives and doesn't blink. */
export const fireAt = (seconds) => 1 + 0.16 * Math.sin(seconds * 2.3) + 0.1 * Math.sin(seconds * 5.9 + 1.3) + 0.06 * Math.sin(seconds * 11.7 + 0.4);
/** What is orange in a picture of the power plant, in another light. */
export const recoloured = (material, hue) => { if (!hue) return material; const into = hue.map((v) => v.toFixed(3)).join(","); material.onBeforeCompile = (s) => { s.fragmentShader = s.fragmentShader.replace("#include <map_fragment>", `#include <map_fragment>\n{ float hot_ = max(0., diffuseColor.r - diffuseColor.b * 1.15); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(${into}) * max(diffuseColor.r, diffuseColor.g), smoothstep(.04, .22, hot_)); }`).replace("#include <emissivemap_fragment>", `#include <emissivemap_fragment>\ntotalEmissiveRadiance = vec3(${into}) * max(totalEmissiveRadiance.r, totalEmissiveRadiance.g);`); }; material.customProgramCacheKey = () => `recoloured${into}`; return material; };
/** `await createPower()`: { group, size: [across, high, deep] in metres, body (what one walks against), step(seconds since the start), dispose() }. `lamp`: whether its fire lights what stands before it; `calm`: it burns evenly (Reduce motion); `hue`: burns in this light ([r, g, b]) and not orange; `bright`: how much of its glow it has. */
export const createPower = async ({ lamp = true, calm = false, bright = 1, hue = null } = {}) => {
  const power = await partsOf("power"), group = new Group(), black = power.stuff(), fire = power.stuff(), body = new Mesh(power.shape("power-core"), black), burns = new Mesh(power.shape("power-fire"), fire);
  recoloured(black, hue); recoloured(fire, hue); black.emissive.setScalar(0); Object.assign(fire, { metalness: 0, metalnessMap: null, roughnessMap: null, normalMap: null }); fire.color.setScalar(0.35); fire.emissive.setRGB(1, 0.72, 0.4); body.castShadow = body.receiveShadow = true; group.add(body, burns); const light = lamp ? new PointLight(new Color(...(hue || [1, 0.5, 0.12])), 1, 12, 2) : null; if (light) { light.position.set(0, 2.5, 1.9); group.add(light); }
  const step = (seconds) => { const k = calm ? 1 : fireAt(seconds); fire.emissiveIntensity = 1.15 * k * bright; if (light) light.intensity = 5 * k * bright; }; step(0);
  return { group, size: power.get("power-core").size, body, step, dispose() { black.dispose(); fire.dispose(); light?.dispose(); group.removeFromParent(); } };
};
