/*! Open Historia — the shops of a city one can look into, those near him © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// shopRoom.js builds one shop; here it is set down before every house that has one. Its front stands everywhere, its room only at the few nearest to him: farther off
// a picture of that very room, taken here, is behind the same frame.
import { BufferGeometry, FrontSide, HalfFloatType, InstancedMesh, LinearMipmapLinearFilter, Matrix4, Mesh, MeshBasicMaterial, PerspectiveCamera, PlaneGeometry, Scene, ShaderMaterial, WebGLRenderTarget } from "three";
import { FAR, SKY } from "./air.js";
import { createLabels } from "./shopLabels.js";
import { lightRoom, workOut } from "./roomLight.js";
import { paneStuff, roomStuff } from "./roomStuff.js";
import { front, LAMPS, makeGrocer, OWN, panes, ROOM } from "./shopRoom.js";
import { builder, KIND } from "./shapes.js";
import { createStuff } from "./stuff.js";
import { sceneReady } from "../zoom/madeReady.js";

const NEAR = 3, REACH = 40;
// Its own kinds: a label, the skin of a fruit, a full bottle, a letter lit by night, bread and what is woven.
const KINDS = `
else if(k==${OWN.label}.){float cell=floor(vStuff.y+.5);vec2 u=vec2(mod(cell,8.)+clamp(q.x,.01,.99),7.-floor(cell/8.)+clamp(q.y,.01,.99))/8.;c=texture2D(labels,u,-.6).rgb;rough_=.45;}
else if(k==${OWN.fruit}.){float spot=texture2D(grain,q*vec2(2.6,1.9)+luck).g,wide_=texture2D(grain,q*vec2(.35,.22)+luck*3.).r;c*=.72+.5*wide_;c=mix(c,c*vec3(1.25,1.35,.7)+vec3(.05,.05,.0),smoothstep(.16,.02,q.y)*.4);c+=.10*smoothstep(.62,.75,spot)*c;rough_=.34;}
else if(k==${OWN.bottle}.){float rim_=pow(1.-abs(dot(N,look)),2.);c=c*(.35+.35*luck)+c*rim_*1.6*luck;rough_=.07;}
else if(k==${OWN.letter}.){glow=vTint*(.45+lamps*1.25);rough_=.4;}
else if(k==${OWN.crust}.){float weave=texture2D(grain,q*vec2(1.7,.6)).g;c*=.62+.75*weave;c=mix(c,vec3(.85,.74,.56),smoothstep(.62,.74,texture2D(grain,q*vec2(.7,.5)+luck).r)*.55);rough_=.85;}
`;
const HEAD = "uniform sampler2D labels;";
// The picture of the room for shops far off, as somebody sees it who stands FROM metres before the middle of it.
const FROM = 13, LOW = 0.5, TALL = 2.86, EYES = 1.7;
const farStuff = (all, picture) => new ShaderMaterial({ uniforms: { ...all, picture }, side: FrontSide, vertexShader: "varying vec2 vUv;varying vec3 vAt,vN;void main(){vUv=uv;mat4 to=modelMatrix*instanceMatrix;vec4 q=to*vec4(position,1.);vAt=q.xyz;vN=normalize(mat3(to)*normal);gl_Position=projectionMatrix*viewMatrix*q;}",
  fragmentShader: `precision highp float;varying vec2 vUv;varying vec3 vAt,vN;uniform sampler2D grain,picture;${SKY}${FAR}void main(){vec3 v=normalize(vAt-cameraPosition),n=normalize(vN),r=reflect(v,n);float f=.05+.95*pow(1.-clamp(dot(n,-v),0.,1.),5.);gl_FragColor=vec4(seenFar(texture2D(picture,vUv).rgb*(1.-f)+skyBare(vec3(r.x,abs(r.y)+.05,r.z))*f*.4,vAt,cameraPosition),1.);}` });

/** `shops`: [{ x, z, turn, side }], `turn` 0 looks south. { meshes, near(x, z) }; `clays`: human/tones.js claysOf. Those near him get their room. */
export const createShops = (all, renderer, shops, clays) => {
  const own = { ...all, labels: { value: createLabels() } }, put = new Matrix4(), place = ({ x, z, turn }, up = 0) => put.makeRotationY(turn).setPosition(x, up, z);
  const fronts = new InstancedMesh(front("GROCER", clays), createStuff(own, { extra: { key: "shop-front", head: HEAD, kinds: KINDS } }), Math.max(1, shops.length)); fronts.castShadow = fronts.receiveShadow = true; shops.forEach((one, n) => fronts.setMatrixAt(n, place(one))); fronts.count = shops.length;
  const room = new InstancedMesh(new BufferGeometry(), roomStuff(own, { key: "shop", lamps: LAMPS, head: HEAD, kinds: KINDS }), NEAR), pane = new InstancedMesh(panes(), paneStuff(all), NEAR), target = new WebGLRenderTarget(1024, 320, { type: HalfFloatType, generateMipmaps: true, minFilter: LinearMipmapLinearFilter, samples: 4 }), far = new InstancedMesh(new PlaneGeometry(ROOM.half * 2, TALL - LOW).translate(0, (TALL + LOW) / 2, -0.03), farStuff(all, { value: target.texture }), Math.max(1, shops.length)); pane.renderOrder = 3;
  // (What stops a shot at the front, arms/fight.js; it is not drawn.)
  const wall = builder(); for (const { x, z, turn } of shops) { const c = Math.cos(turn) * ROOM.half; wall.quad([[x - c, 0, z], [x + c, 0, z], [x + c, ROOM.top, z], [x - c, ROOM.top, z]], KIND.glass, "#ffffff"); } const stops = new Mesh(wall.done(), new MeshBasicMaterial({ visible: false })); stops.castShadow = true;
  const meshes = [fronts, room, pane, far, stops]; for (const mesh of meshes) mesh.frustumCulled = false; room.count = pane.count = 0; let was = "", taken = "", gone = false, ready = false, here = null;
  // (The room alone, as it is seen from before it.)
  const alone = new Scene(), one_ = new InstancedMesh(room.geometry, room.material, 1), eye = new PerspectiveCamera(), k = 1 / FROM; one_.setMatrixAt(0, put.identity()); one_.frustumCulled = false; alone.add(one_); eye.position.set(0, EYES, FROM); eye.updateMatrixWorld(); eye.projectionMatrix.makePerspective(-ROOM.half * k, ROOM.half * k, (TALL - EYES) * k, (LOW - EYES) * k, 1, 40); eye.projectionMatrixInverse.copy(eye.projectionMatrix).invert();
  const take = () => {
    const light = `${all.lamps.value.toFixed(2)}:${all.indoors.value.toFixed(2)}`; if (!ready || light === taken) return; taken = light; one_.geometry = room.geometry;
    const before = renderer.getRenderTarget(), shades = renderer.shadowMap.needsUpdate, clears = renderer.autoClear; renderer.shadowMap.needsUpdate = false; renderer.autoClear = true; renderer.setRenderTarget(target); renderer.render(alone, eye); renderer.setRenderTarget(before); renderer.autoClear = clears; renderer.shadowMap.needsUpdate = shades;
  };
  const made = {
    meshes,
    near(x, z) {
      here = [x, z]; take(); const rows = shops.map((one, n) => ({ one, n, off: Math.hypot(one.x - x, one.z - z) })).sort((a, c) => a.off - c.off), close = rows.filter((row, n) => ready && n < NEAR && row.off < REACH), key = close.map((row) => row.n).join(); if (key === was && was) return; was = key;
      close.forEach(({ one }, n) => { place(one); room.setMatrixAt(n, put); pane.setMatrixAt(n, put); }); room.count = pane.count = close.length; let many = 0; for (const { one } of rows.slice(close.length)) far.setMatrixAt(many++, place(one)); far.count = many; for (const mesh of [room, pane, far]) mesh.instanceMatrix.needsUpdate = true;
      // (A room is a quarter of a million triangles: not drawn while he has his back to it.)
      if (close.length) room.computeBoundingSphere(); room.frustumCulled = close.length > 0;
    },
    dispose() { gone = true; own.labels.value.dispose(); target.dispose(); one_.dispose(); for (const mesh of meshes) { mesh.geometry.dispose(); mesh.material.dispose(); mesh.dispose?.(); } },
  };
  // (Its light takes a second or so to work out: a little at every picture, and until then all shops are far ones. What draws the room is made ready beside the game as well.)
  if (shops.length) workOut(lightRoom(makeGrocer(clays), { lamps: LAMPS, from: [-ROOM.half - 0.1, 0, -ROOM.deep - 0.1], to: [ROOM.half + 0.1, 3.6, 0.3], opening: (x, y) => y > 0.5 && y < 2.9 && Math.abs(x) < ROOM.half }), () => gone, (shape) => { room.geometry = one_.geometry = shape; void sceneReady(renderer, alone, eye, { gone: () => gone }).then(() => { if (gone) return; ready = true; if (here) made.near(...here); }); });
  return made;
};
