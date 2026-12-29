/*! Open Historia — what stands behind the windows of a home © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Real rooms, shaped and lit by scripts/space-age/rooms and kept as pictures: what one sees of each through its window, and how far every dot of it lies. The pane follows the way he looks into that depth, so a room turns as he
// goes by, and nothing is built for it. Three eyes saw each room, one from straight before it and one from either side, and a look takes what the eye nearest to it saw. A room has two lights: the day through the window, and its own lamps. They are fetched once, by the first who asks; until they are there a window only has the light of its room.
import { DataArrayTexture, DataUtils, HalfFloatType, LinearFilter, LinearMipmapLinearFilter, RGBAFormat, RGFormat, UnsignedByteType } from "three";

/** The rooms there are, in the order they lie upon each other. */
export const ROOMS = Object.freeze(["living"]);
const FROM = `${import.meta.env?.BASE_URL || "/"}space-age/rooms/`, SIDE = 768, EYES = 3;
const pile = (data, side) => { const fine = data instanceof Uint16Array, map = new DataArrayTexture(data, side, side, data.length / (side * side * (data instanceof Uint16Array ? 2 : 4))); map.format = fine ? RGFormat : RGBAFormat; map.type = fine ? HalfFloatType : UnsignedByteType; map.magFilter = LinearFilter; map.minFilter = LinearMipmapLinearFilter; map.generateMipmaps = true; map.anisotropy = 4; map.needsUpdate = true; return map; };
/** What every material with windows hangs on: the same for all. `roomSkins`: its colours, and what its lamps throw on them; `roomDepths`: how deep in the room a dot lies, and what the day throws on it. */
export const homeRooms = { roomSkins: { value: pile(new Uint8Array(ROOMS.length * 4).fill(128), 1) }, roomDepths: { value: pile(new Uint16Array(ROOMS.length * 2), 1) }, furnished: { value: 0 } };

let coming = null;
const pixels = async (name, wide) => { const answer = await fetch(`${FROM}${name}.webp`); if (!answer.ok) throw new Error(`The rooms: ${answer.status}`); const one = await createImageBitmap(await answer.blob(), { colorSpaceConversion: "none", premultiplyAlpha: "none" }), side = document.createElement("canvas"); side.width = wide; side.height = SIDE; const flat = side.getContext("2d", { willReadFrequently: true, colorSpace: "srgb" }); flat.drawImage(one, 0, 0); one.close(); return flat.getImageData(0, 0, wide, SIDE).data; };
/** Fetches them, once. Without them a window is drawn plainer, so it never fails. */
export const homeRoomsReady = () => {
  if (typeof document === "undefined") return Promise.resolve(false);
  coming ??= Promise.all(ROOMS.flatMap((room) => Array.from({ length: EYES }, (_, eye) => `${room}-${eye}`)).map(async (name) => Promise.all([pixels(`${name}-colour`, SIDE), pixels(`${name}-light`, SIDE * 2), pixels(`${name}-near`, SIDE)]))).then((all) => {
    const size = SIDE * SIDE, skins = new Uint8Array(size * 4 * all.length), depths = new Uint16Array(size * 2 * all.length), half = Uint16Array.from({ length: 2048 }, (_, n) => DataUtils.toHalfFloat(n / 2047));
    all.forEach(([colour, light, near], n) => { for (let y = 0; y < SIDE; y += 1) for (let x = 0; x < SIDE; x += 1) { const to = n * size + (SIDE - 1 - y) * SIDE + x, from = (y * SIDE + x) * 4, row = (y * SIDE * 2 + x) * 4; skins[to * 4] = colour[from]; skins[to * 4 + 1] = colour[from + 1]; skins[to * 4 + 2] = colour[from + 2]; skins[to * 4 + 3] = light[row + SIDE * 4]; depths[to * 2] = half[near[from] * 8 + (near[from + 1] >> 5)]; depths[to * 2 + 1] = half[light[row] * 8]; } });
    const old = [homeRooms.roomSkins.value, homeRooms.roomDepths.value]; homeRooms.roomSkins.value = pile(skins, SIDE); homeRooms.roomDepths.value = pile(depths, SIDE); homeRooms.furnished.value = 1; for (const one of old) one.dispose(); return true;
  }).catch((error) => { console.warn("The rooms didn't come", error); coming = null; return false; });
  return coming;
};

// p: where on the opening, big: the room's size, d: the way he looks (right, up, in). Needs `dice`, `indoors` and `lamps`. A room is as high as one upstairs: on the ground floor it lies a little over the street.
// A dot of a picture is where the line from an eye before the window to that point of the room goes through the window; so a straight look is a straight line on it, along which z / (e + z) grows evenly (z: how deep in the room, e: how far before the window the eye stands, both in depths of the room).
// The three stand where scripts/space-age/rooms/made.py has them: before the middle, and to the left and right of it half as far from the window. The left one sees whatever looks to the right by .34 or more, and so on.
export const HOME = `uniform highp sampler2DArray roomSkins,roomDepths;uniform float furnished;
vec3 home(vec2 p,vec3 big,vec3 d,float luck){float on=max(step(.62,fract(luck*23.3)),lamps*step(.40,luck)*2.),own=fract(luck*37.1),hang=fract(luck*47.3);vec3 glow=vec3(.30,.27,.22)*indoors+vec3(.46,.31,.18)*on;if(furnished<.5)return glow;
float which=min(floor(fract(luck*11.73)*${ROOMS.length}.),${ROOMS.length - 1}.)*${EYES}.,turned=step(.5,fract(luck*71.9));vec3 size=vec3(big.x,3.4,big.z);p.y-=big.y>3.5?.42:0.;vec2 o=p/size.xy;vec3 v=d/size;if(turned>.5){o.x=1.-o.x;v.x=-v.x;}v=mix(v,vec3(1e-4),step(abs(v),vec3(1e-4)));
vec2 wall=((step(0.,v.xy)-o)/v.xy);float t=min(min(wall.x,wall.y),1./max(v.z,1e-3)),z=min(1.,t*v.z);
// (From the eye that sees it best: across the picture, from where he looks in to where the look leaves the room. m: how far along it goes, 1 at the far wall.)
float slant=v.x/max(v.z,1e-3),left=step(.34,slant),right=step(slant,-.34),e=1.-.5*(left+right);which+=left+2.*right;vec2 eye=vec2(.5-.67*left+.67*right,.5);float w1=z/(e+z),m=w1*(1.+e);vec2 along=(eye-o+v.xy*t/max(z,1e-4)*e)*w1,gx=dFdx(o)*.8,gy=dFdy(o)*.8;float a=0.,b=1.;bool behind=false;
// (Step by step until the look is deeper than what stands there, then back to where that begins. Where the depth leaps, a thing only stands before what is behind it: the look goes on behind it, so that no edge is drawn out into a smear.)
for(int k=1;k<=32;k++){float s=float(k)/32.,g=s*m-textureLod(roomDepths,vec3(o+along*s,which),0.).r;if(g<0.)behind=false;else if(!behind){float lo=a,hi=s,over=g;for(int n=0;n<6;n++){float c=(lo+hi)*.5,e=c*m-textureLod(roomDepths,vec3(o+along*c,which),0.).r;if(e>=0.){hi=c;over=e;}else lo=c;}ivec3 dot_=ivec3((o+along*hi)*float(${SIDE})-.5,int(which));vec4 round_=vec4(texelFetch(roomDepths,dot_,0).r,texelFetch(roomDepths,dot_+ivec3(1,0,0),0).r,texelFetch(roomDepths,dot_+ivec3(0,1,0),0).r,texelFetch(roomDepths,dot_+ivec3(1,1,0),0).r);vec2 two=vec2(min(min(round_.x,round_.y),min(round_.z,round_.w)),max(max(round_.x,round_.y),max(round_.z,round_.w)));if(over<.045&&two.y-two.x<.03){b=hi;break;}behind=true;}a=s;}
vec2 at=clamp(o+along*b,.002,.998);vec4 seen=textureGrad(roomSkins,vec3(at,which),gx,gy);vec3 c=seen.rgb*seen.rgb;vec2 l=vec2(textureGrad(roomDepths,vec3(at,which),gx,gy).g,seen.a);l*=l*4.;
c*=l.x*vec3(.95,.97,1.)*indoors*1.15+l.y*on*vec3(1.12,.90,.70)*.72;
// A blind part of the way down, or curtains drawn back, just behind the glass.
float s=.10/max(d.z,1e-3);vec2 w=p+d.xy*s;if(hang<.20){float foot=size.y*(.40+2.2*hang);if(w.y>foot){float f=fract(w.y/.052);c=w.y<foot+.035?vec3(.42,.10,.03)*(indoors*.8+on*.5):vec3(.60,.59,.55)*(.55+.45*smoothstep(.0,.55,f))*(indoors*.75+on*.55);}}
else if(hang>.62){float side=min(w.x,big.x-w.x)-.30,wide=.18+.45*own;if(side<wide){float f=sin((w.x+.015*sin(w.y*2.1+luck*9.))*46.+1.3*sin(w.x*17.)),e=smoothstep(0.,.03,wide-side);vec3 cloth=own<.34?vec3(.52,.49,.43):own<.67?vec3(.20,.23,.26):vec3(.40,.15,.07);c=mix(c,cloth*(.62+.38*f)*(.94+.06*sin(w.y*190.))*(indoors*.75+on*.60),e);}}
return c;}
`;
