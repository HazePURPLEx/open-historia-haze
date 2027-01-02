/*! Open Historia — made worlds: what only the special worlds have in their sky © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// A description may say `over: { look: "aurora", way }`. `withOver(made, say)` puts it into the scene of createMade (../scene.js) as light over the sky that is there; nothing of the scene itself is changed. `way`: where the curtains are brightest, in degrees.
import { AdditiveBlending, BackSide, Mesh, ShaderMaterial, SphereGeometry, Vector2 } from "three";
import { AIR } from "../look.js";

const AURORA = `
float rays(float a,float s){return texture2D(grain,vec2(a*.9+s*.37+seconds*.0011,s*.61+seconds*.0007)).r*.6+texture2D(grain,vec2(a*3.7-seconds*.0023,s*.23+.4)).g*.4;}
// One curtain: a ribbon that hangs over the land at so many kilometres, wound like a river. Its foot is sharp and its rays go up.
vec3 curtain(vec3 w,float from,float s,float wide){vec3 sum=vec3(0.);float own=fract(sin(dot(floor(gl_FragCoord.xy),vec2(12.9898,78.233)))*43758.5);for(int i=0;i<40;i++){float h=(float(i)+own)/40.,y=from*(1.+h*1.7);vec2 p=w.xz/max(w.y,.02)*y;vec2 q=vec2(dot(p,vec2(-go.y,go.x)),dot(p,go));float bend=(texture2D(grain,vec2(q.x*.010+s*.3,s+seconds*.0006)).r-.5)*13.+(texture2D(grain,vec2(q.x*.034+s,.7+seconds*.0011)).g-.5)*3.6,off=(q.y-s*15.-bend)/(wide*1.3);if(abs(off)>3.)continue;
  float ray=rays(q.x*.035,s),much=exp(-off*off)*smoothstep(.26,.74,ray)*smoothstep(80.,14.,abs(q.x))*smoothstep(0.,.05,h)*exp(-h*2.5);vec3 hue=mix(vec3(.10,1.,.46),mix(vec3(.06,.66,.86),vec3(.95,.13,.30),smoothstep(.36,.72,h)),smoothstep(.14,.36,h));sum+=hue*much;}return sum*.055;}
void main(){vec3 w=normalize(vWay);if(w.y<.012)discard;vec3 c=curtain(w,2.6,.62,.42)*1.25+curtain(w,3.1,1.55,.62)+curtain(w,3.6,-.9,.66)*.55;c+=vec3(.05,.55,.30)*.028*smoothstep(.02,.35,w.y)*smoothstep(1.,.35,w.y)*(.6+.8*max(dot(normalize(w.xz),go),0.));c*=smoothstep(.012,.10,w.y);gl_FragColor=vec4(c*power*fades,1.);\n#include <colorspace_fragment>\n}`;
// (`fades`: how much of it is left, from high up. `finished`: whether a last step makes a picture of it afterwards, as in the game.)
const meshOf = (uniforms, { way: at, power = 2.3 }, head, finished) => {
  const way = (at * Math.PI) / 180, m = new ShaderMaterial({ uniforms: { ...uniforms, go: { value: new Vector2(Math.sin(way), -Math.cos(way)) }, power: { value: power }, fades: { value: 1 } }, transparent: true, blending: AdditiveBlending, depthWrite: false, depthTest: true, side: BackSide, vertexShader: "varying vec3 vWay;void main(){vWay=position;vec4 p=projectionMatrix*mat4(mat3(viewMatrix))*vec4(position,1.);gl_Position=p.xyww;}", fragmentShader: `precision highp float;varying vec3 vWay;uniform vec2 go;uniform float power,fades;${head}${finished ? AURORA.replace("\n#include <colorspace_fragment>\n", "") : AURORA}` });
  const mesh = new Mesh(new SphereGeometry(1, 48, 24), m); mesh.frustumCulled = false; mesh.renderOrder = 7; return mesh;
};
export const withOver = (made, say) => { if (say.over?.look !== "aurora") return made; const mesh = meshOf(made.all, say.over, AIR, false), end = made.dispose; made.scene.add(mesh); return Object.assign(made, { dispose() { mesh.geometry.dispose(); mesh.material.dispose(); end.call(made); } }); };
/** The same for the game's own picture (../join/overIn.js). `all`: what that shares. */
export const curtains = ({ grain, seconds }, over) => meshOf({ grain, seconds }, over, "uniform sampler2D grain;uniform float seconds;", true);
