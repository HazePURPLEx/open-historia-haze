/*! Open Historia — made worlds: the Ouranth's avenue of the captured star, with its light worked out beforehand © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// A trial street (scripts/space-age/made-worlds/ouranth/, drawn by made/street/). A hundred metres of their avenue, the star between its two horns, and the hall of memories beside it. No hour passes here: the star hangs still and the sky is black.
// What the star's own light does to the sky round it. (STAR and BIG in street.py: where it hangs, [x, height, z], and its radius.)
const STAR = [0, 92, -760], BIG = 47;
const f = (v) => v.toFixed(1), SKY = `vec3 hangs(vec3 c,vec3 w){
// (Far stars, and the arm of the galaxy across them, violet and thin.)
c=vec3(.0035,.0022,.0060);float band=dot(w,normalize(vec3(.86,-.34,.10))),arm=exp(-band*band*26.);vec2 p=vec2(atan(w.x,-w.z),w.y);vec4 a=texture2D(grain,p*vec2(.19,.27)+.13),b=texture2D(grain,p.yx*vec2(.71,.55)+.47),d=texture2D(grain,p*2.3);float cloud=smoothstep(.34,.86,a.r*.55+b.g*.33+d.r*.16);c+=vec3(.120,.036,.210)*arm*cloud*cloud*1.5+vec3(.018,.007,.036)*arm;
for(int k=0;k<2;k++){float s=k==0?120.:230.;vec3 q=floor(w*s);float n=fract(sin(dot(q,vec3(12.9898,78.233,37.719)))*43758.5),m=fract(n*917.3);vec3 o=fract(w*s)-.5;c+=mix(vec3(.80,.62,1.),vec3(1.,.90,.84),m)*step(k==0?.9965:.9950-.006*arm,n)*smoothstep(.34,.0,length(o))*(k==0?.75:.38)*(.3+m);}
// (The glow of the captured star: a hot edge, then a wide veil of ember.)
vec3 to=vec3(${STAR.map(f).join(",")})-eye;float far_=length(to),g=acos(clamp(dot(w,to/far_),-1.,1.))/asin(${f(BIG)}/far_);vec2 r=vec2(dot(w,normalize(vec3(-to.z,0.,to.x))),w.y-to.y/far_);float turn_=atan(r.y,r.x),flame=texture2D(grain,vec2(turn_*.32,g*.10-seconds*.0015)).r*.7+texture2D(grain,vec2(turn_*1.1+.3,g*.22-seconds*.003)).g*.3;
float out_=max(g-1.,0.);c+=vec3(1.7,.42,.06)*exp(-out_*22./(.25+1.5*flame*flame*1.6))*1.1+vec3(.52,.115,.018)*exp(-out_*2.5)*(.55+.5*flame)+vec3(.075,.017,.016)*exp(-out_*.62);return c;}`;

const sky = {
  top: "#06040b", rim: "#0e0812", warm: "#000000", fall: 3, far: 9000, deep: 700, light: { colour: "#ffb070", strong: 2.4, dim: 0.05, from: [14, 0] },
  suns: [{ from: [14, 0], colour: "#000000", wide: 0.0001 }], shade: ["#6c6284", "#5a4a4c", 0.5], clouds: null, hangs: SKY,
};

export default {
  name: "The avenue of the captured star", seed: 87, base: -30, street: "space-age/made/street/ouranth/", sky,
  dusk: { lamps: 0.85, glow: [1.5, 1.2, 0.76], teal: [0, 0, 0], ...sky, film: { bright: 0.95, shine: 0.16 } },
  land: [{ shape: "rolling", high: 1, wide: 190 }], ground: [{ colours: ["#16121c", "#1d1824"], wide: 40 }], grows: [], dyes: {},
};
