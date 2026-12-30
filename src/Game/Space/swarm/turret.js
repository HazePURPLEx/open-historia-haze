/*! Open Historia — a swarm: turrets that fight beside him © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The game's own gatling gun (guns/looks.js), as high as a man. Each looks for the nearest of them it can see, turns there as fast as it can and fires while it points at one. The swarm goes round
// them and does them no harm.
import { AdditiveBlending, Group, Mesh, PlaneGeometry, Quaternion, ShaderMaterial, Vector3 } from "three";
import { MAKES } from "../guns/looks.js";
import { partsOf } from "../parts/parts.js";

const SIZE = 0.13, SEES = 62, TURNS = 3.4, EVERY = 0.12, HARM = 34, NEAR = 4.2, MAKE = MAKES.gatling;
/** How wide one stands, and how high: nobody goes through it. */
export const STANDS = Object.freeze({ wide: 0.85, tall: 2.4 });
/** `at`: [{ x, z, turn }]. `sees(from, way, far)`: how far one can look there before the ground; `shoots(from, end)`: it is seen; `hits(i, way, at)`. */
export const createTurrets = async ({ scene, at, ground, env = null }) => {
  const set = await partsOf("gun-gatling"), stuff = set.stuff(); stuff.envMap = env; stuff.envMapIntensity = 1.3; stuff.color.setRGB(1.9, 1.75, 1.45); stuff.metalness = 0.25;
  // The fire at its muzzle: a ragged star that is new with every shot, always turned to the eye.
  const sheet = new PlaneGeometry(1, 1), star = () => new ShaderMaterial({ transparent: true, depthWrite: false, blending: AdditiveBlending, uniforms: { luck: { value: 0 } }, vertexShader: "varying vec2 q;void main(){q=uv*2.-1.;vec4 p=modelViewMatrix*vec4(0.,0.,0.,1.);p.xy+=q*.42;gl_Position=projectionMatrix*p;}", fragmentShader: "precision highp float;varying vec2 q;uniform float luck;void main(){float r=length(q),a=atan(q.y,q.x)+luck*6.28,ray=pow(abs(cos(a*2.5+sin(a*3.+luck*9.)*.6)),5.)*.6+.26;float k=smoothstep(ray,ray*.1,r)+pow(max(0.,1.-r*2.4),2.)*1.5+pow(max(0.,1.-r),4.)*.3;gl_FragColor=vec4(vec3(7.,3.9,1.4)*k,1.);}" });
  const all = at.map(({ x, z, turn }) => {
    const root = new Group(), head = new Group(), barrels = new Mesh(set.shape("barrels"), stuff), y = Math.min(...[[0, 0], [0.5, 0], [-0.5, 0], [0, 0.6], [0, -0.8]].map(([a, b]) => ground(x + a, z + b))) - 0.03; root.position.set(x, y, z); root.scale.setScalar(SIZE); root.rotation.y = -turn; head.position.set(...MAKE.head); barrels.position.set(...MAKE.barrels);
    head.add(new Mesh(set.shape("head"), stuff), barrels); root.add(new Mesh(set.shape("foot"), stuff), head); root.traverse((one) => { one.castShadow = one.receiveShadow = true; one.frustumCulled = false; }); const flash = new Mesh(sheet, star()); flash.position.z = -11.6; flash.frustumCulled = false; flash.renderOrder = 14; flash.visible = false; barrels.add(flash); scene.add(root); return { x, z, y, flash, root, head, barrels, rests: turn, turn, up: 0, spin: 0, speed: 0, wait: 0, looks: Math.random() * 0.2, aims: -1, kick: 0 };
  }), tip = new Vector3(), q = new Quaternion();
  const muzzle = (one) => { one.barrels.updateWorldMatrix(true, false); return tip.set(0, 0, -11.2).applyMatrix4(one.barrels.matrixWorld).toArray(); };
  return {
    all, stuff,
    step(dt, { swarm, fights, open, fire }) {
      const { one } = swarm; for (const gun of all) {
        const high = gun.y + (MAKE.head[1] + MAKE.barrels[1]) * SIZE; gun.looks -= dt; const alive = (i) => i >= 0 && one.state[i] > 0 && one.state[i] < 5; if (!alive(gun.aims) || gun.looks <= 0) {
          gun.looks = 0.35 + Math.random() * 0.2; gun.aims = -1; let least = SEES; if (fights) for (let i = 0; i < swarm.top; i += 1) { if (!alive(i)) continue; const dx = one.x[i] - gun.x, dz = one.z[i] - gun.z, d = Math.hypot(dx, dz), off = Math.abs(Math.atan2(Math.sin(Math.atan2(dx, -dz) - gun.turn), Math.cos(Math.atan2(dx, -dz) - gun.turn))), much = d * (1 + off * 0.35); if (d > NEAR && much < least) { const dy = one.y[i] + one.size[i] * 0.4 - high, l = Math.hypot(d, dy); if (open([gun.x, high, gun.z], [dx / l, dy / l, dz / l], l - one.size[i])) { least = much; gun.aims = i; } } } }
        let to = gun.rests + Math.sin(performance.now() * 0.0004 + gun.x) * 0.5, up = 0; if (gun.aims >= 0) { const i = gun.aims, lead = Math.min(0.25, Math.hypot(one.x[i] - gun.x, one.z[i] - gun.z) / 400), dx = one.x[i] + Math.sin(one.head[i]) * one.speed[i] * lead - gun.x, dz = one.z[i] + Math.cos(one.head[i]) * one.speed[i] * lead - gun.z; to = Math.atan2(dx, -dz); up = Math.atan2(one.y[i] + one.size[i] * 0.35 - high, Math.max(0.6, Math.hypot(dx, dz) + MAKE.barrels[2] * SIZE)); }
        const off = Math.atan2(Math.sin(to - gun.turn), Math.cos(to - gun.turn)), most = (gun.aims >= 0 ? TURNS : 0.5) * dt; gun.turn += Math.max(-most, Math.min(most, off)); gun.up += Math.max(-most, Math.min(most, Math.max(-0.75, Math.min(1.1, up)) - gun.up));
        const fires = gun.aims >= 0 && Math.abs(off) < 0.07; gun.speed += ((fires ? 30 : 0) - gun.speed) * (1 - Math.exp(-dt * 5)); gun.spin += gun.speed * dt; gun.kick *= Math.exp(-dt * 18); gun.wait = Math.max(-dt, gun.wait - dt);
        gun.head.rotation.y = -(gun.turn - gun.rests); gun.barrels.quaternion.setFromAxisAngle(tip.set(1, 0, 0), gun.up).multiply(q.setFromAxisAngle(tip.set(0, 0, 1), gun.spin)); gun.barrels.position.z = MAKE.barrels[2] + gun.kick;
        gun.flash.visible = fires && gun.wait > EVERY - 0.05;
        while (fires && gun.wait <= 0) { gun.wait += EVERY; gun.kick = 0.7; gun.flash.material.uniforms.luck.value = Math.random(); const wild = () => (Math.random() - 0.5) * 0.02, a = gun.turn + wild(), u = gun.up + wild(), c = Math.cos(u); fire(gun, muzzle(gun), [Math.sin(a) * c, Math.sin(u), -Math.cos(a) * c], HARM); gun.flash.visible = true; }
      }
    },
    dispose() { for (const { root, flash } of all) { root.removeFromParent(); flash.material.dispose(); } sheet.dispose(); stuff.dispose(); },
  };
};
