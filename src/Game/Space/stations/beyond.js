/*! Open Historia — what hangs in space round a station, for whoever looks out of it © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The flight's own picture (fly/scene.js) from where the station hangs, drawn once on the six sides of a box, as the station stands: up is y, its harbour at -z. The harbour, whose mouth looks along -x, turns it by HALL, a street by streetOut.
import { BackSide, CanvasTexture, LinearFilter, Matrix3, Matrix4, Mesh, Quaternion, ShaderMaterial, SphereGeometry, Vector3, WebGLRenderer } from "three";
import { craftOf, createFly } from "../fly/scene.js";
import { drawnOnce } from "../zoom/sunCoat.js";
import { roundStreet } from "./look.js";
import { hangs, overOf } from "./near.js";

const V = (a) => new Vector3(...a);
const FACES = [[[0, 0, 1], [0, 1, 0], [1, 0, 0]], [[0, 0, -1], [0, 1, 0], [-1, 0, 0]], [[1, 0, 0], [0, 0, 1], [0, 1, 0]], [[1, 0, 0], [0, 0, -1], [0, -1, 0]], [[-1, 0, 0], [0, 1, 0], [0, 0, 1]], [[1, 0, 0], [0, 1, 0], [0, 0, -1]]]; // (right, up, ahead)

/** `place`: what fly/places.js placeToFly gives; `mark`: where the station hangs there, { lng, lat }; `side`: how many points each side has. Gives { mesh, sun: the way to the Sun as the station stands }. */
export const createBeyond = ({ place, mark, side = 1024 }) => {
  const a = (mark.lng * Math.PI) / 180, b = (mark.lat * Math.PI) / 180, ball = place.balls[0], { at, turn } = hangs(V([Math.sin(a) * Math.cos(b), Math.sin(b), Math.cos(a) * Math.cos(b)]), ball.r + ball.low + overOf(mark.size));
  const canvas = document.createElement("canvas"), renderer = new WebGLRenderer({ canvas, preserveDrawingBuffer: true }), fly = createFly(canvas, { place: { ...place, marks: [], from: "" }, craft: craftOf("anvil"), on: renderer }), sheet = document.createElement("canvas"), pen = sheet.getContext("2d"); sheet.width = side * 3; sheet.height = side * 2; fly.size(side, side, 1);
  drawnOnce(() => FACES.forEach(([right, top, ahead], n) => { fly.beyond({ at, turn: turn.clone().multiply(new Quaternion().setFromRotationMatrix(new Matrix4().makeBasis(V(right), V(top), V(ahead).negate()))), fov: 90, left: 0 }); pen.drawImage(canvas, (n % 3) * side, Math.floor(n / 3) * side); }));
  fly.dispose(); const map = new CanvasTexture(sheet); map.generateMipmaps = false; map.minFilter = LinearFilter; map.flipY = false; renderer.dispose(); renderer.forceContextLoss();
  const mesh = new Mesh(new SphereGeometry(1, 32, 16), new ShaderMaterial({ side: BackSide, depthTest: false, depthWrite: false, uniforms: { map: { value: map }, spin: { value: 0 }, how: { value: new Matrix3() }, r: { value: FACES.map((one) => V(one[0])) }, u: { value: FACES.map((one) => V(one[1])) }, f: { value: FACES.map((one) => V(one[2])) } }, vertexShader: "varying vec3 d;uniform float spin;uniform mat3 how;void main(){float c=cos(spin),s=sin(spin);d=how*vec3(position.x*c+position.y*s,position.y*c-position.x*s,position.z);vec4 p=projectionMatrix*mat4(mat3(viewMatrix))*vec4(position,1.);gl_Position=p.xyww;}", fragmentShader: `varying vec3 d;uniform sampler2D map;uniform vec3 r[6],u[6],f[6];void main(){vec3 w=normalize(d);int k=0;float best=-2.;for(int i=0;i<6;i++){float t=dot(w,f[i]);if(t>best){best=t;k=i;}}vec2 q=vec2(0.);for(int i=0;i<6;i++)if(i==k)q=vec2(dot(w,r[i]),-dot(w,u[i]))/best;q=clamp(q*.5+.5,.5/${side}.,1.-.5/${side}.);vec2 at=(vec2(float(k-(k/3)*3),float(k/3))+q)/vec2(3.,2.);vec3 c=pow(textureLod(map,at,0.).rgb,vec3(2.2));float l=dot(c,vec3(.333)),lit=smoothstep(.2,.7,l);c=max(mix(vec3(l),c,1.+.5*lit),0.);gl_FragColor=vec4(c*(1.25+.15*lit),1.);}` })); mesh.frustumCulled = false; mesh.renderOrder = -10;
  return { mesh, place, mark, sun: V(place.sun).applyQuaternion(turn.clone().invert()).toArray(), dispose: () => { map.dispose(); mesh.geometry.dispose(); mesh.material.dispose(); } };
};
/** How the harbour stands in the station: along x where the station's axis is along z, its mouth at -x. */
export const HALL = new Matrix3().setFromMatrix4(new Matrix4().makeRotationY(-Math.PI / 2));
/** The same for a street of it: as it lies round whoever stands there, the way out to space. */
export const streetOut = (size, second) => new Matrix3().setFromMatrix4(new Matrix4().makeRotationFromQuaternion(roundStreet(size, second).invert()));
