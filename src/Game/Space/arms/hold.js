/*! Open Historia — a weapon in his hands, as he sees it © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// It hangs before the camera: held low, brought up to the eye, thrown back by a shot, taken down to be loaded. What he does with it is shooter.js. Metres.
import { AdditiveBlending, Group, Mesh, MeshBasicMaterial, MeshPhysicalMaterial, PlaneGeometry, PointLight, ShaderMaterial, Vector3 } from "three";
import { createHands } from "./hands.js";
import { createArmStuff } from "./kit.js";
import { fetchMade, isMade, madeNow } from "./made.js";
import { createArm, isBuilt } from "./models.js";

// `sees`: how wide an angle it is drawn at from the hip, in degrees. Where the web of his thumb is from his eye: from the hip, and how far off the sight is when he aims. `back`, `flip`: how a shot throws it.
const HELD = Object.freeze({ pistol: { hip: [0.1, -0.13, -0.4], sight: 0.43, back: 0.035, flip: 0.2 }, shotgun: { sees: 62, hip: [0.145, -0.17, -0.35], sight: 0.24, back: 0.085, flip: 0.13 }, rifle: { sees: 62, hip: [0.15, -0.178, -0.35], sight: 0.2, back: 0.022, flip: 0.018 }, long: { sees: 62, hip: [0.15, -0.178, -0.35], sight: 0.12, back: 0.09, flip: 0.1 }, coil: { sees: 62, hip: [0.15, -0.17, -0.34], sight: 0.2, back: 0.06, flip: 0.05 }, beam: { sees: 62, hip: [0.15, -0.17, -0.34], sight: 0.2, back: 0, flip: 0 } });
// Everything he holds is drawn this many times larger and as many times further off: it looks the same, and its near end isn't cut off.
const FAR = 2, halfOf = (fov) => Math.tan((fov * Math.PI) / 360), soft = (t) => { const k = Math.max(0, Math.min(1, t)); return k * k * (3 - 2 * k); }, mix = (a, b, t) => a + (b - a) * t;
// How far something is on its way there and back again between four moments.
const there = (t, a, b, c, d) => soft((t - a) / (b - a)) * (1 - soft((t - c) / (d - c)));
const flashStuff = () => new ShaderMaterial({ transparent: true, depthWrite: false, blending: AdditiveBlending, side: 2, uniforms: { much: { value: 0 }, luck: { value: 0 }, tint: { value: [9, 5, 1.8] } }, vertexShader: "varying vec2 q;void main(){q=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}", fragmentShader: "precision highp float;varying vec2 q;uniform float much,luck;uniform vec3 tint;void main(){float r=length(q),a=atan(q.y,q.x)+luck*6.28;float ray=pow(abs(cos(a*2.5+sin(a*3.+luck*9.)*.6)),6.)*.62+.24;float k=smoothstep(ray,ray*.15,r)+pow(max(0.,1.-r*2.6),2.)*1.6+pow(max(0.,1.-r),4.)*.35;gl_FragColor=vec4(tint*k*much,1.);}" });
export const createHold = ({ scene, camera, all }) => {
  const stuff = createArmStuff(all), pane = new MeshPhysicalMaterial({ color: "#9fc4d8", transparent: true, opacity: 0.1, roughness: 0.04, metalness: 0, depthWrite: false, envMapIntensity: 0.35 }), root = new Group(), body = new Group(), hands = createHands(stuff), armory = new Map(), held = flashStuff(), sheet = new PlaneGeometry(1, 1), flash = new Mesh(sheet, held), flashSide = new Mesh(sheet, held), lamp = new PointLight(0xffc27a, 0, 14, 1.6), dotStuff = new MeshBasicMaterial({ color: "#ff2a1c", transparent: true, depthTest: false }), dot = new Mesh(new PlaneGeometry(0.0015, 0.0015), dotStuff);
  dotStuff.onBeforeCompile = (s) => { s.vertexShader = s.vertexShader.replace("void main() {", "varying vec2 q;void main() {q=uv*2.-1.;"); s.fragmentShader = s.fragmentShader.replace("void main() {", "varying vec2 q;void main() {if(dot(q,q)>1.)discard;"); }; dotStuff.color.multiplyScalar(6); dot.renderOrder = 9; flash.renderOrder = flashSide.renderOrder = 14; for (const one of [flash, flashSide, dot]) one.frustumCulled = false;
  root.add(body); scene.add(root, lamp); let now = null, want = "", kick = 0, flip = 0, side = 0, swayX = 0, swayY = 0, lit = 0, work = 1, gone = 0, lastTurn = null, lastUp = 0, seconds = 0; const tip = new Vector3(), out = new Vector3();
  const left = () => hands.left[now.arm.hold];
  return {
    stuff, /** Empty hands. */
    away() { want = ""; if (now) body.remove(now.arm.group); now = null; root.visible = false; lamp.intensity = 0; },
    /** Takes a weapon of this kind in his hands, with this look. (Until the look is here, and where it can't be had, it is our own make of that kind.) */
    take(kind, given = "") {
      const asked = isMade(given) && !isBuilt(given) ? given : "";
      want = asked; const look = isBuilt(given) ? given : asked && madeNow(asked) ? asked : "";
      if (asked && !look) fetchMade(asked).then(() => { if (want === asked && now?.arm.kind === kind) this.take(kind, asked); }).catch((error) => console.warn("[arms] a look could not be fetched", error));
      if (now?.arm.kind === kind && now.arm.look === look) return; const key = `${kind} ${look}`; if (!armory.has(key)) armory.set(key, createArm(kind, { stuff, pane, look })); if (now) body.remove(now.arm.group); now = { arm: armory.get(key), way: HELD[kind] }; const { arm } = now; body.add(arm.group); arm.group.add(hands.right, left(), flash, flashSide); hands.left.under.visible = arm.hold === "under"; hands.left.both.visible = arm.hold === "both"; for (const one of [flash, flashSide]) one.position.set(0, arm.muzzle.y, arm.muzzle.z - (one === flash ? 0.02 : 0.12)); flashSide.rotation.set(0, Math.PI / 2, 0); if (arm.dot) { arm.group.add(dot); dot.position.set(0, arm.sight.y, arm.sight.z - 0.0165); dotStuff.color.set(arm.dot).multiplyScalar(5); } else dot.removeFromParent(); held.uniforms.tint.value = kind === "coil" ? [3, 6, 10] : [9, 5, 1.8]; lamp.color.set(kind === "coil" ? "#9fd0ff" : "#ffbf78"); work = 1; kick = flip = 0;
    },
    /** What shooter.js says happened. */
    saw(event) { if (!now) return; if (event.type === "shot") { kick = Math.min(1.6, kick + 1); flip = Math.min(1.5, flip + 1); side = (Math.random() - 0.5) * 2; lit = 1; work = 0; gone = 0; held.uniforms.luck.value = Math.random(); } else if (event.type === "loaded") work = Math.max(work, now.arm.kind === "shotgun" || now.arm.kind === "long" ? 0.2 : work); },
    /** One moment: `gun` is shooter.js's; `me` the walker's; `view`: { fov, aimed }. */
    show(dt, gun, me, { fov, aimed = fov, still = false } = {}) {
      if (!now) return; const { arm, way } = now, a = soft(gun.aim), k = gun.kind; seconds += dt; camera.fov = mix(fov, aimed, a); camera.updateProjectionMatrix(); camera.updateMatrixWorld();
      if (lastTurn !== null && dt > 0) { const turned = Math.atan2(Math.sin(me.turn - lastTurn), Math.cos(me.turn - lastTurn)) / dt, up = (me.up - lastUp) / dt, e = 1 - Math.exp(-dt * 9); swayX += (Math.max(-3, Math.min(3, turned)) - swayX) * e; swayY += (Math.max(-3, Math.min(3, up)) - swayY) * e; } lastTurn = me.turn; lastUp = me.up;
      kick *= Math.exp(-dt * 13); flip *= Math.exp(-dt * 9); lit *= Math.exp(-dt * 42); work = Math.min(1, work + dt / (k === "long" ? 1.35 : k === "shotgun" ? 0.8 : k === "rifle" ? 0.075 : 0.13)); gone += dt;
      const speed = Math.hypot(me.vx, me.vz), walks = Math.min(1, speed / 2), runs = still ? 0 : soft((speed - 3.4) / 1.8) * (1 - a), bob = me.steps * 4.2, calm = 1 - a * 0.88, down = 1 - soft(gun.draw), load = gun.loading ? gun.load : 0, tilt = gun.loading ? (arm.kind === "shotgun" ? 1 : there(load, 0, 0.16, 0.84, 1)) : 0, cycle = k === "long" ? there(work, 0.12, 0.3, 0.8, 0.98) : k === "shotgun" ? there(work, 0.15, 0.35, 0.7, 0.95) : 0;
      const x = mix(way.hip[0], 0, a) + (Math.cos(bob * 0.5) * 0.007 * walks - swayX * 0.006) * calm + side * kick * 0.002, y = mix(way.hip[1], -arm.sight.y, a) + (Math.sin(bob) * 0.006 * walks + swayY * 0.004 + Math.sin(seconds * 1.3) * 0.0016) * calm - down * 0.26 - runs * 0.05 - cycle * 0.012 * a, z = mix(way.hip[2], -way.sight - arm.sight.z, a) + kick * way.back * (1 - a * 0.35);
      const scale = Math.tan((camera.fov * Math.PI) / 360) / mix(halfOf(way.sees || 46), halfOf(Math.min(46, aimed)), a); root.position.copy(camera.position); root.quaternion.copy(camera.quaternion); root.scale.set(FAR * scale, FAR * scale, FAR);
      body.position.set(x, y - tilt * 0.03, z + tilt * 0.03); body.rotation.set(flip * way.flip * (1 - a * 0.55) + tilt * 0.22 - down * 0.7 - runs * 0.32 + swayY * 0.012 * calm, mix(0.035, 0, a) + swayX * 0.012 * calm + runs * 0.62 + tilt * 0.12, side * flip * 0.03 - swayX * 0.018 * calm - tilt * 0.5 + runs * 0.18 - cycle * 0.16, "YXZ");
      // What moves on the weapon itself, and the left hand with it.
      arm.rounds?.(gun.loaded, gun.arm.holds); arm.shines?.(k === "beam" ? gun.heat : k === "coil" ? gun.charge + lit : lit); const { parts } = arm, home = left(); let hx = 0, hy = arm.fore.y, hz = arm.fore.z, shut = 0; if (parts.slide) parts.slide.position.z = 0.036 * there(work, 0, 0.35, 0.4, 1);
      if (parts.pump) { const p = gun.loading ? 0 : cycle * 0.085; parts.pump.position.z = p; hz += p; } if (parts.bolt) parts.bolt.position.z = k === "long" ? 0.085 * there(work, 0.24, 0.42, 0.58, 0.82) : k === "shotgun" ? cycle * 0.055 : 0.05 * there(work, 0, 0.4, 0.5, 1);
      if (parts.bolt && k === "long") { parts.bolt.rotation.z = 0; const lift = there(work, 0.14, 0.24, 0.82, 0.94); parts.bolt.position.y = lift * 0.012; }
      parts.trigger.rotation.x = -0.22 * (lit > 0.02 || gun.burning ? 1 : 0);
      if (parts.mag && arm.down) { const outgoing = soft((load - 0.14) / 0.2), incoming = soft((load - 0.46) / 0.26), far = gun.loading ? (load < 0.42 ? outgoing : 1 - incoming) : 0; parts.mag.position.set(0, arm.down[1] * far * 0.26, -arm.down[0] * far * 0.26); parts.mag.visible = !(gun.loading && load > 0.38 && load < 0.47); if (gun.loading) { shut = there(load, 0.02, 0.14, 0.76, 0.96); const g = k === "pistol" ? [0, -0.1, 0.035] : k === "coil" ? [0, -0.055, -0.11] : k === "long" ? [0, -0.055, -0.125] : [0, -0.15, -0.14]; hx = mix(hx, g[0], shut); hy = mix(hy, g[1] - far * 0.26, shut); hz = mix(hz, g[2] - arm.down[0] * far * 0.26, shut); } }
      if (k === "shotgun" && gun.loading) { const p = there(load, 0, 0.35, 0.55, 1); hx = 0.004; hy = mix(-0.13, arm.port ? -0.02 : hy, p); hz = mix(-0.02, -0.1, p); } home.position.set(hx, hy, hz);
      flash.scale.setScalar((k === "shotgun" || k === "long" ? 0.34 : k === "pistol" ? 0.2 : 0.24) * (0.8 + 0.4 * held.uniforms.luck.value)); flashSide.scale.set(flash.scale.x * 1.35, flash.scale.x * 0.6, 1); held.uniforms.much.value = lit > 0.25 ? lit : 0; flash.visible = flashSide.visible = lit > 0.25;
      if (k === "beam") stuff.glow.value.set([0.05 + gun.heat * 2.2, 0.02 + gun.heat * gun.heat * 1.1, 0.01]); else if (k === "coil") stuff.glow.value.fill(0.22 + gun.charge * 2.6 + lit * 3); else stuff.glow.value.fill(0.35);
      dot.visible = a > 0.75; root.visible = !(arm.scope && a > 0.86); root.updateMatrixWorld(true); lamp.position.copy(this.muzzle()); lamp.intensity = lit * (k === "pistol" ? 5 : 8) + (gun.burning ? 2 : 0);
    },
    /** Where the muzzle is seen, and where empty cases come out, in the world. */
    muzzle() { return tip.set(0, now.arm.muzzle.y, now.arm.muzzle.z).applyMatrix4(now.arm.group.matrixWorld); }, port() { const { eject } = now.arm; return eject ? out.set(eject.x, eject.y, eject.z).applyMatrix4(now.arm.group.matrixWorld) : null; },
    dispose() { for (const one of armory.values()) one.dispose(); hands.dispose(); for (const one of [stuff, pane, held, sheet, dotStuff, dot.geometry]) one.dispose(); root.removeFromParent(); lamp.removeFromParent(); },
  };
};
