// Open Historia — short tyre impressions and ballistic dust. AGPL-3.0-or-later.
import { BufferAttribute, BufferGeometry, DoubleSide, Mesh, Points, ShaderMaterial } from "three";

const PRINTS = 1200, GRAINS = 280, WIDTH = 0.205, STRIDE = 0.18;
const attribute = (count, size) => new BufferAttribute(new Float32Array(count * size), size);

// Recycle two small buffers. The trailing axle leaves the last pair of
// impressions. Distance, not frame count, decides the spacing of tread bars.
export function trail(walk, land) {
  const marks = new BufferGeometry();
  const vertices = attribute(PRINTS * 4, 3), uv = attribute(PRINTS * 4, 2);
  marks.setAttribute("position", vertices);
  marks.setAttribute("uv", uv);
  const indices = [];
  for (let i = 0; i < PRINTS * 4; i += 4) {
    indices.push(i, i + 1, i + 2, i + 2, i + 1, i + 3);
    uv.setXY(i, -1, 0).setXY(i + 1, 1, 0).setXY(i + 2, -1, 1).setXY(i + 3, 1, 1);
  }
  marks.setIndex(indices);
  marks.setDrawRange(0, 0);
  const tracks = new Mesh(marks, new ShaderMaterial({
    side: DoubleSide, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2,
    vertexShader: `varying vec2 tread;
      void main(){tread=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader: `varying vec2 tread;
      void main(){
        float edge=1.-smoothstep(.84,1.,abs(tread.x));
        float bar=1.-smoothstep(.09,.24,abs(tread.y-.32-.34*abs(tread.x)));
        gl_FragColor=vec4(.022,.017,.013,edge*(.16+.34*bar));
      }`,
  }));
  const spray = new BufferGeometry(), dots = attribute(GRAINS, 3), alpha = attribute(GRAINS, 1);
  spray.setAttribute("position", dots);
  spray.setAttribute("opacity", alpha);
  const dust = new Points(spray, new ShaderMaterial({
    transparent: true, depthWrite: false,
    uniforms: { soil: walk.all.soil, sun: walk.all.sunTint, height: { value: 1 } },
    vertexShader: `attribute float opacity;uniform float height;varying float fade;
      void main(){
        vec4 p=modelViewMatrix*vec4(position,1.);
        fade=opacity;
        gl_PointSize=clamp(height*(.22-.13*opacity)/max(1.,-p.z),1.,72.);
        gl_Position=projectionMatrix*p;
      }`,
    fragmentShader: `uniform vec3 soil;uniform vec3 sun;varying float fade;
      void main(){
        vec2 r=2.*gl_PointCoord-1.;
        float a=max(0.,1.-dot(r,r));
        gl_FragColor=vec4(soil*(.25+1.35*sun),.48*fade*a*a);
      }`,
  }));
  tracks.frustumCulled = dust.frustumCulled = false;
  walk.scene.add(tracks, dust);
  const grains = Array.from({ length: GRAINS }, () => ({ age: 0, life: 0 }));
  let grain = 0, print = 0;
  function stamp(x, z, yaw, speed, gravity) {
    const dx = Math.cos(yaw) * WIDTH, dz = -Math.sin(yaw) * WIDTH;
    const start = (print++ % PRINTS) * 4;
    for (let i = 0; i < 4; i++) {
      const across = i % 2 ? 1 : -1, along = i < 2 ? -0.46 : 0.46;
      const a = x + dx * across - dz * along, b = z + dz * across + dx * along;
      vertices.setXYZ(start + i, a, land.ground(a, b) + 0.027, b);
    }
    const kick = Math.min(1, Math.abs(speed) / 7);
    if (kick < 0.08) return;
    const push = speed * (0.08 + 0.18 * Math.random()), spread = (Math.random() - 0.5) * 2;
    const vy = (0.5 + Math.random() * 1.6) * kick;
    Object.assign(grains[grain++ % GRAINS], {
      x, y: land.ground(x, z) + 0.14, z, vy,
      vx: Math.cos(yaw) * spread - Math.sin(yaw) * push,
      vz: -Math.sin(yaw) * spread - Math.cos(yaw) * push,
      age: 0, life: Math.min(2.5, (vy + Math.sqrt(vy * vy + 0.28 * gravity)) / gravity),
    });
  }
  function leave(car) {
    const was = print, direction = Math.sign(car.speed);
    for (const w of car.wheels) {
      if (!w.down || Math.sign(w.along) !== -direction || !direction || land.sea(w.x, w.z) > w.ground) {
        w.last = null;
        continue;
      }
      const p = w.last ??= { x: w.x, z: w.z };
      const dx = w.x - p.x, dz = w.z - p.z, length = Math.hypot(dx, dz);
      for (let i = 1; i <= Math.floor(length / STRIDE); i++) {
        p.x += dx * STRIDE / length;
        p.z += dz * STRIDE / length;
        stamp(p.x, p.z, car.yaw + w.angle, car.speed, car.gravity);
      }
    }
    if (was !== print) {
      vertices.needsUpdate = true;
      marks.setDrawRange(0, Math.min(print, PRINTS) * 6);
    }
  }
  function step(dt, car) {
    let count = 0;
    for (const g of grains) {
      if (g.age >= g.life) continue;
      g.age += dt;
      const t = g.age;
      if (t >= g.life) continue;
      dots.setXYZ(count, g.x + g.vx * t, g.y + g.vy * t - 0.5 * car.gravity * t * t, g.z + g.vz * t);
      alpha.setX(count++, 1 - t / g.life);
    }
    dust.material.uniforms.height.value = walk.renderer.domElement.height;
    dust.visible = count > 0;
    spray.setDrawRange(0, count);
    dots.needsUpdate = alpha.needsUpdate = count > 0;
  }
  dust.visible = false;
  return { leave, step,
    reset() {
      marks.setDrawRange(0, 0);
      print = 0;
      for (const g of grains) g.life = 0;
    },
    dispose() {
      for (const m of [tracks, dust]) {
        m.removeFromParent();
        m.material.dispose();
        m.geometry.dispose();
      }
    },
  };
}
