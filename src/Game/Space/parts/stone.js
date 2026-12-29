/*! Open Historia — bare rock, near and far © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// One photographed piece of rock ("Rock Face 03" by Dario Barresi and Rico Cilliers, Poly Haven, CC0; 2.7 metres of it), laid on from three sides in its real size, and again larger for what is further off, so that it
// neither smears on a slope nor shows its edges. `await stoneReady()`, then `stoneOf()` for the uniforms and STONE for the shader.
import { RepeatWrapping, TextureLoader } from "three";

const FROM = `${import.meta.env?.BASE_URL || "/"}space-age/surfaces/`; let kept = null, made = null;
const picture = async (name) => { const one = await new TextureLoader().loadAsync(`${FROM}${name}.webp`); one.wrapS = one.wrapT = RepeatWrapping; one.anisotropy = 8; return one; };
export const stoneReady = () => (kept ||= Promise.all([picture("rock-skin"), picture("rock-bumps")]).then(([skin, bumps]) => { made = { stoneSkin: { value: skin }, stoneBumps: { value: bumps } }; return made; }).catch((error) => { kept = null; throw error; }));
export const stoneOf = () => made;
// stoneAt: `p` in metres, `N` the way the rock faces there, `off` metres to the eye. `tone`: how bright and how warm it is there beside the middling of it (1); `face`: which way its grain faces.
export const STONE = `uniform sampler2D stoneSkin,stoneBumps;
void stoneLay(vec3 p,vec3 w,float size,float much,inout vec3 tone,inout vec3 lean){if(much<=.001)return;vec3 q=p/size;vec3 c=texture2D(stoneSkin,q.zy).rgb*w.x+texture2D(stoneSkin,q.xz).rgb*w.y+texture2D(stoneSkin,q.xy).rgb*w.z;vec2 a=texture2D(stoneBumps,q.zy).xy*2.-1.,b=texture2D(stoneBumps,q.xz).xy*2.-1.,d=texture2D(stoneBumps,q.xy).xy*2.-1.;tone*=mix(vec3(1.),c/vec3(.513,.412,.315),much);lean+=(vec3(0.,a.y,a.x)*w.x+vec3(b.x,0.,b.y)*w.y+vec3(d,0.)*w.z)*much;}
void stoneAt(vec3 p,vec3 N,float off,out vec3 tone,out vec3 face){vec3 w=pow(abs(N),vec3(4.));w/=w.x+w.y+w.z;tone=vec3(1.);vec3 lean=vec3(0.),other=vec3(0.);
stoneLay(p,w,2.7,1.-smoothstep(18.,60.,off),tone,lean);stoneLay(p+7.,w,71.,.8,tone,lean);
// (The middle size is turned a little, so that nothing repeats in step.)
const float c=.814,s=.581;vec3 n=vec3(N.x*c-N.z*s,N.y,N.x*s+N.z*c),v=pow(abs(n),vec3(4.));v/=v.x+v.y+v.z;stoneLay(vec3(p.x*c-p.z*s,p.y,p.x*s+p.z*c),v,13.,.75*(1.-smoothstep(120.,420.,off)),tone,other);lean+=vec3(other.x*c+other.z*s,other.y,-other.x*s+other.z*c);
tone=pow(tone,vec3(.85));face=normalize(N+(lean-N*dot(lean,N))*1.25);}`;
