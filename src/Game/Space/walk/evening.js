/*! Open Historia — a sky in which it is always just after sunset © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// For a world whose theme has `sky.evening`, 0 (the last light) to 1 (nearly night): amber where its sun stands on the rim of the world, rose and lilac round it, violet overhead, and the first stars. It is the sky the town of the Velune has inside (dusk/look.js), drawn a little richer, for there is more of it out here. air.js asks for it in place of its own.
// (`a` is held at 0 and above: straight opposite the sun it came out a hair under it, and a root of that is no number at all, which stood in the sky and the grass as a row of black points in white light.)
export const EVENING = `uniform vec2 evening;
vec3 eveningTo(vec3 d){float u=clamp(d.y,0.,1.),l=evening.x-1.,a=clamp(dot(normalize(d.xz+1e-5),normalize(toSun.xz+1e-5))*.5+.5,0.,1.),near_=a*a*sqrt(a),wide_=a*a*.6+.4*a;
vec3 high=mix(vec3(.085,.070,.200),vec3(.026,.024,.076),l),mid=mix(mix(vec3(.245,.190,.400),vec3(.500,.270,.400),near_),mix(vec3(.100,.080,.190),vec3(.200,.115,.210),near_),l),low=mix(mix(vec3(.400,.270,.440),vec3(1.300,.560,.190),near_),mix(vec3(.170,.115,.235),vec3(.62,.27,.13),near_),l);
vec3 c=mix(low,mid,smoothstep(.0,.05+.17*wide_,u));c=mix(c,high,smoothstep(.10,.80,u));
// (Right on the rim a line of old gold, and against it the shadow of the world itself, a dull blue band low in the other half of the sky.)
c+=vec3(1.1,.42,.09)*pow(a,14.)*exp(-u*26.)*(1.-.5*l);c=mix(c,vec3(.150,.140,.255)*(1.-.5*l),(1.-smoothstep(.0,.35,a))*exp(-u*u*170.)*.75);return c*evening.y;}`;
/** What it wants of everything that is drawn there, beside air.js airOf()'s: x 0 where there is no such sky, else 1 and how late it is; y how bright it is. */
export const eveningOf = (theme) => (theme?.sky.evening === undefined ? { x: 0, y: 0 } : { x: 1 + theme.sky.evening, y: 0.62 });
/** Bands of cloud that lie level and long, lit from below by the sun behind the rim. `c`: the sky, `w`: which way. */
export const BANDS = `vec3 banded(vec3 c,vec3 w){if(w.y<.006)return c;vec2 way=normalize(toSun.xz);float x=dot(w.xz,vec2(-way.y,way.x)),z=dot(w.xz,way),h=w.y+.012;vec2 p=vec2(x,z)/h;float a=clamp(z*.5+.5,0.,1.),off=length(p);
vec2 q=vec2(p.x*.055,p.y*.17);vec4 g1=texture2D(grain,q*.55+vec2(seconds*.0006,.13)),g2=texture2D(grain,q*1.9+g1.rg*.10+vec2(seconds*.0011,.41)),g3=texture2D(grain,q*6.1+g2.rg*.12);float n=g1.r*.55+g2.r*.29+g3.r*.16,see=smoothstep(.006,.05,w.y)*smoothstep(1.05,.30,w.y),k=smoothstep(.50,.66,n+.07*exp(-w.y*9.))*see;
float under=clamp((g1.r*.55+g2.r*.29-texture2D(grain,q*.55+vec2(seconds*.0006,.13+.012)).r*.55-texture2D(grain,q*1.9+g1.rg*.10+vec2(seconds*.0011,.41+.02)).r*.29)*9.+.5,0.,1.);
float warm=pow(a,3.)*exp(-w.y*2.6);vec3 dark=mix(vec3(.115,.090,.190),vec3(.240,.115,.170),warm),lit=mix(vec3(.300,.190,.330),vec3(1.500,.560,.215),warm);vec3 one=mix(dark,lit,under*.8+.2*(1.-k))*evening.y;return mix(c,one,k*.86);}`;
