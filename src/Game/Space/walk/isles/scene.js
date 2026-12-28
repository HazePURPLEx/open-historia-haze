/*! Open Historia — a tide city of the Liss, drawn to walk through © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// A trial: nothing in the game opens this yet. It gives what ../scene.js createWalk gives, so that the same walker, the same people and the same page can use it.
import { Color, DirectionalLight, HemisphereLight, InstancedMesh, Matrix4, Mesh, PCFShadowMap, PerspectiveCamera, Quaternion, Scene, Vector3, WebGLRenderer } from "three";
import { airOf, createSky } from "../air.js";
import { createFinish } from "../finish.js";
import { createSolid } from "../solid.js";
import { createGrain, createStuff } from "../stuff.js";
import { ISLES } from "./look.js";
import { cityParts, farParts } from "./parts.js";
import { bed, BELOW, EDGE, groundOf, growing, SEA, skyline } from "./plan.js";
import { createPlants } from "./plants.js";
import { bedStuff, createBed, createSea, waterOf } from "./sea.js";

// What hangs in the sky: the thin ring of docks round the planet, seen from a place some way north of its equator, and two moons.
const BEYOND = `float round_(vec3 w,vec3 at,float r,out vec3 n){float b=dot(w,at),q=b*b-1.+r*r;n=vec3(0.);if(b<0.)return 0.;float d=sqrt(max(0.,1.-b*b));if(d>r*1.02)return 0.;vec3 o=(w-at*b)/r;n=normalize(o-at*sqrt(max(0.,1.-dot(o,o))));return smoothstep(r,r*.985,d);}
vec3 beyond(vec3 c,vec3 w){if(w.y<0.)return c;vec3 pole=normalize(vec3(-.30,.52,.66)),stand=vec3(0.,1.,0.);float down=dot(w,pole),t=-dot(stand,pole)/(abs(down)<1e-4?1e-4:down),thin=smoothstep(.0,.16,w.y);
if(t>0.&&t<9.){vec3 q=stand+w*t;float r=length(q),a=atan(dot(q,normalize(cross(pole,vec3(0.,1.,0.)))),dot(q,normalize(cross(pole,cross(pole,vec3(0.,1.,0.)))))),e=min(fwidth(r),.02)+.0008;float inner_=smoothstep(1.690-e,1.690,r)*smoothstep(1.724+e,1.724,r),outer_=smoothstep(1.732-e,1.732,r)*smoothstep(1.748+e,1.748,r);float seg=a*46.,s=fract(seg),id=fract(sin(floor(seg)*12.9898)*43758.5);float dock=step(.35,id)*smoothstep(1.744-e,1.744,r)*smoothstep(1.756+.012*id+e,1.756+.012*id,r)*smoothstep(.20,.24,s)*smoothstep(.50+.3*id,.46+.3*id,s);float on=max(inner_*(.80+.20*smoothstep(.03,.07,s)),max(outer_*.65,dock*.34));c=mix(c,c*.66+vec3(1.04,1.,.92)*.66,on*thin*.82);}
vec3 n;float m=round_(w,normalize(vec3(-.52,.40,-.75)),.074,n);if(m>0.){float lit=smoothstep(-.08,.5,dot(n,toSun)),spots=texture2D(grain,n.xy*.21+.3).r*.5+texture2D(grain,n.yx*.5).g*.3;c=mix(c,c+vec3(.62,.57,.48)*lit*(.5+.9*spots),m*thin);}
m=round_(w,normalize(vec3(.05,.62,-.62)),.021,n);if(m>0.)c=mix(c,c+vec3(.55,.50,.46)*smoothstep(-.05,.4,dot(n,toSun)),m*thin);return c;}`;
const STILTS = [-2.6, -1.3]; // (How high the body of somebody under a bridge is, his feet about 3 m under it.)
const FOLK = 1; // (The layer of what the water doesn't mirror: people, for each costs as much as a tower, and grass, corals and low plants.)

/** `sun`: [how high, which way], in degrees. */
export const createIsles = ({ canvas, sun = [31, 236], samples = 4 }) => {
  const renderer = new WebGLRenderer({ canvas, antialias: false, powerPreference: "high-performance", preserveDrawingBuffer: true }); renderer.shadowMap.enabled = true; renderer.shadowMap.type = PCFShadowMap; renderer.shadowMap.autoUpdate = false; renderer.info.autoReset = false;
  const scene = new Scene(), camera = new PerspectiveCamera(65, 1, 0.12, 9000), finish = createFinish(renderer, { samples }), high = (sun[0] * Math.PI) / 180, way = (sun[1] * Math.PI) / 180, toSun = new Vector3(Math.cos(high) * Math.sin(way), Math.sin(high), -Math.cos(high) * Math.cos(way)).normalize(), grain = { value: createGrain() }; camera.layers.enable(FOLK); finish.last.uniforms.white.value = new Vector3(1.0, 1.0, 0.985);
  const all = { ...airOf({ air: 1, warmth: 1, water: 1, life: 1 }, { sand: "#d8c09a" }), ...waterOf(), grain, soil: { value: new Color("#d8c09a") }, sandy: { value: 0 }, indoors: { value: 0.62 }, lamps: { value: 0.25 } }; all.toSun.value = toSun; all.sunTint.value.setRGB(1, 0.9, 0.76); all.airy.value.z = 0.00013;
  const stuff = createStuff(all, { extra: ISLES }), held = [stuff], sky = createSky(all, { beyond: BEYOND }), env = sky.around(renderer); scene.environment = env.texture; scene.environmentIntensity = 0.9; scene.add(sky.mesh);
  const light = new DirectionalLight(all.sunTint.value, 6.6); light.castShadow = true; light.shadow.mapSize.set(4096, 4096); light.shadow.bias = -0.0002; scene.add(light, light.target);
  const back = new HemisphereLight(0x000000, new Color().setRGB(0.62, 0.68, 0.58), 1.9); scene.add(back); // (What white sand and bright water throw up again.)
  const land = createBed(), floor = new Mesh(land, bedStuff(all)); floor.receiveShadow = true; scene.add(floor); held.push(land, floor.material);
  const parts = cityParts(), greens = { low: [], hang: [], palms: [], fans: [] }, nets = []; for (const one of parts) { const shape = one.shape.done(), mesh = new Mesh(shape, stuff); mesh.castShadow = mesh.receiveShadow = true; scene.add(mesh); held.push(shape); nets.push(shape); for (const key of Object.keys(greens)) greens[key].push(...one.greens[key]); }
  const put = new Matrix4(), turn = new Quaternion(), up = new Vector3(0, 1, 0), rows = skyline(); farParts().forEach((shape, kind) => { const own = rows.filter((one) => one.kind === kind), mesh = new InstancedMesh(shape, stuff, own.length); own.forEach((one, n) => mesh.setMatrixAt(n, put.compose(new Vector3(one.x, 0, one.z), turn.setFromAxisAngle(up, one.turn), new Vector3(1, one.tall, 1)))); mesh.frustumCulled = false; scene.add(mesh); held.push(shape, mesh); });
  const plants = createPlants(all, stuff, growing(), greens); scene.add(...plants.meshes); for (const one of plants.small) one.layers.set(FOLK); held.push(plants); const sea = createSea(all); scene.add(sea.mesh); held.push(sea);
  const side = new Vector3(0, 1, 0).cross(toSun).normalize(), over = toSun.clone().cross(side), middle = new Vector3(); let reach = 130, last = null;
  return {
    follow(x, z, now = false) {
      if (!now && last && Math.hypot(x - last.x, z - last.z) < 14) return false; last = { x, z }; const square = (2 * reach) / light.shadow.mapSize.x, on = (w) => Math.round((x * w.x + z * w.z) / square) * square, s = light.shadow.camera;
      middle.copy(side).multiplyScalar(on(side)).addScaledVector(over, on(over)).addScaledVector(toSun, x * toSun.x + z * toSun.z); light.target.position.copy(middle); light.position.copy(middle).addScaledVector(toSun, 700); light.target.updateMatrixWorld(); Object.assign(s, { left: -reach, right: reach, top: reach, bottom: -reach, near: 100, far: 1300 }); s.updateProjectionMatrix(); light.shadow.normalBias = reach * 0.0005; renderer.shadowMap.needsUpdate = true; return true;
    },
    // (Two of them: what is in the way up on the terraces and bridges, and what is for somebody on the beach below, where only the stilts are.)
    solid() {
      const above = createSolid(), below = createSolid(); for (const shape of nets) { const net = { position: shape.attributes.position.array, stuff: shape.attributes.stuff.array, index: shape.index.array }; above.add(net); below.add(net, ...STILTS); } for (const one of plants.trunks) { above.post(one.x, one.z, one.r); below.post(one.x, one.z, one.r); }
      return { ...above, post(x, z, r) { above.post(x, z, r); }, clear: (x, z, r, y = 0, loose = false) => (y < BELOW ? below.clear(x, z, r) : above.clear(x, z, r, y, loose)), floor: (x, z, y) => (y < BELOW ? -Infinity : above.floor(x, z, y)) };
    },
    set({ full }) { finish.set({ samples: full ? 4 : 0, shade: full }); sea.set(full); light.shadow.mapSize.setScalar(full ? 4096 : 2048); light.shadow.map?.dispose(); light.shadow.map = null; reach = full ? 130 : 90; last = null; },
    size(w, h, ratio) { renderer.setPixelRatio(ratio); renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); sea.size(w * ratio, h * ratio); },
    ground: groundOf, sea: SEA, edge: EDGE, bed, renderer, scene, camera, light, all, stuff, finish, folk: FOLK,
    render(open = 1) { renderer.info.reset(); sky.mesh.position.copy(camera.position); if (sea.on) sea.mirror(renderer, scene, camera); finish.render(scene, camera, open); return { calls: renderer.info.render.calls, triangles: renderer.info.render.triangles, shapes: renderer.info.memory.geometries, pictures: renderer.info.memory.textures }; },
    dispose() { for (const one of held) one.dispose?.(); sky.dispose(); env.dispose(); grain.value.dispose(); finish.dispose(); renderer.dispose(); renderer.forceContextLoss(); },
  };
};
