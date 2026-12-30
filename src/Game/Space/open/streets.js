/*! Open Historia — the streets of a city that covers a whole world © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// For a world whose theme has `streets` (runtime/space/age/worldThemes.js): { lng, lat } of the first landing place. The world is level and paved all over, and laid out in one net of blocks and streets, over the six faces of the globe as the ground's pieces are (tiles.js). Every five
// kilometres it is the same again: a great square where ships come down, two avenues that cross in it, a great tower at the end of one of them, and between them blocks that stand the higher the more often their numbers can be halved. walk/blocks.js puts the towers there, and the
// colours below draw the pavement and its lines of light. Pure.
import { faceAt, PERIOD } from "./tiles.js";

/** From one block to the next, how wide a block is, and after how many it is the same again; how many blocks to each side of its middle a square and a great tower keep free, and how many blocks from the square the tower stands. */
export const PITCH = 125, BLOCK = 97, AGAIN = 40, FREE = 2, TOWER = 13;
const RAD = Math.PI / 180, wrap = (n) => ((((n + AGAIN / 2) % AGAIN) + AGAIN) % AGAIN) - AGAIN / 2, twos = (n) => { let k = 0; while (n && n % 2 === 0) { n /= 2; k += 1; } return k; };
/** Where the pattern begins: the numbers of the block the first landing place lies on, so that it is the middle of a square. */
export const beginOf = ({ lng, lat }, radius) => { const a = lng * RAD, b = lat * RAD, at = faceAt(Math.sin(a) * Math.cos(b), Math.sin(b), Math.cos(a) * Math.cos(b), radius, [0, 0, 0], true); return [Math.floor(at[1] / PITCH), Math.floor(at[2] / PITCH)]; };
/** What lies at block i, j: { what: "square", "tower" (its middle where `heart`), "avenue" or "block", rank: how high it stands, 0 to 5, u, v: how far from the middle of the square }. */
export const lotOf = (i, j, [i0, j0]) => {
  const u = wrap(i - i0), v = wrap(j - j0), far = Math.abs(u), n = Math.abs(v);
  if (far <= FREE && n <= FREE) return { what: "square", rank: 0, u, v }; if (far <= FREE && Math.abs(v - TOWER) <= FREE) return { what: "tower", heart: !u && v === TOWER, rank: 0, u, v };
  if (!u || !v) return { what: "avenue", rank: 0, u, v }; return { what: "block", rank: Math.min(5, twos(far) + twos(n)), u, v };
};

/** In the ground's sums (walk/groundLook.js), last of all. `fromI`, `fromJ`: beginOf's. */
export const STREETS_HEAD = `float thin_(float d,float w,float px){return smoothstep(w+px*.75,max(0.,w-px*.75),abs(d))*min(1.,2.*w/max(px,.0001));}float luck_(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}`;
export const STREETS = `{vec2 pq=max(fwidth(g),vec2(.004));float px=max(length(pq)*.7,.004);vec2 cell=floor(g/${PITCH}.),f=g-(cell+.5)*${PITCH}.,uv=mod(cell-vec2(fromI,fromJ)+${AGAIN / 2}.,${AGAIN}.)-${AGAIN / 2}.,a_=abs(uv),e_=${PITCH / 2}-abs(f);
  bool square_=max(a_.x,a_.y)<${FREE}.5,tower_=a_.x<${FREE}.5&&abs(uv.y-${TOWER}.)<${FREE}.5,wayX=a_.x<.5&&!square_,wayY=a_.y<.5&&!square_;float own=luck_(cell);
  // (Slabs of black stone, each a little lighter or darker, worn and wet in places.)
  vec2 S=g/5.,s1=floor(S),fs=abs(fract(S)-.5);float gone=smoothstep(.2,2.5,px),joint=smoothstep(.485-px*.12,.497,max(fs.x,fs.y))*(1.-gone),one=mix(luck_(s1),.5,gone),worn=fine.r*.4+mid.r*.35+wide.r*.25,pool_=smoothstep(.47,.66,wide.g*.62+mid.b*.18+.20*fine.b+.05*smoothstep(.38,.49,max(fs.x,fs.y))*(1.-gone))*(1.-.85*smoothstep(.04,.45,px));
  vec3 stone=vec3(.058,.065,.075)*(.70+.6*one)*(.45+1.1*worn);stone*=1.-.6*joint;stone*=1.-.34*pool_;rough_=mix(.56+.22*fine.g+.14*one,.36,pool_*(1.-.6*joint));flat_=.05*(1.-pool_);
  // (Thin lines of light let into it, all of them straight, and none that leads nowhere.)
  float line_=0.,halo_=0.;vec2 P=uv*${PITCH}.+f;
  if(square_){float r=max(abs(P.x),abs(P.y)),ring=length(f)-24.,pc=max(dot(abs(normalize(f+.001)),pq),.004);bool pad_=mod(a_.x,2.)<.5&&mod(a_.y,2.)<.5;float pr=abs(P.x)>abs(P.y)?pq.x:pq.y;line_=max(thin_(r-292.,.10,pr),thin_(r-298.,.10,pr));halo_=min(abs(r-295.),60.);
    if(pad_){line_=max(line_,max(thin_(ring,.14,pc),max(thin_(f.x,.10,pq.x)*step(abs(f.y),24.)*step(12.,abs(f.y)),thin_(f.y,.10,pq.y)*step(abs(f.x),24.)*step(12.,abs(f.x)))));halo_=min(halo_,abs(ring));}
    else{float d=mod(a_.x,2.)<.5?f.x:mod(a_.y,2.)<.5?f.y:99.;line_=max(line_,thin_(d,.08,mod(a_.x,2.)<.5?pq.x:pq.y)*step(.4,fract((mod(a_.x,2.)<.5?f.y:f.x)/12.5)));halo_=min(halo_,abs(d));}}
  else{float dx=wayX?min(min(abs(abs(f.x)-9.5),abs(abs(f.x)-42.)),60.):e_.x,dy=wayY?min(min(abs(abs(f.y)-9.5),abs(abs(f.y)-42.)),60.):e_.y;float lx=thin_(dx,.09,pq.x),ly=thin_(dy,.09,pq.y);
    if(!wayX)lx*=mix(step(.45,fract(g.y/12.5)),.55,gone);if(!wayY)ly*=mix(step(.45,fract(g.x/12.5)),.55,gone);if(wayX&&!wayY)ly=0.;if(wayY&&!wayX)lx=0.;if(wayX&&!wayY)dy=60.;if(wayY&&!wayX)dx=60.;line_=max(lx,ly);halo_=min(dx,dy);if(tower_){line_=thin_(max(abs(P.x),abs(P.y-${TOWER * PITCH}.))-250.,.12,px);halo_=60.;}}
  vec3 cold=vec3(.72,.88,1.);glow_+=cold*(line_*3.2+.030*exp(-halo_*.35)+.008*exp(-halo_*.07))*mix(1.,.0,smoothstep(60.,200.,px));
  // (From high up a block is one roof, and the streets between them are lines of light.)
  float high_=smoothstep(4.,16.,px),roof_=square_||wayX||wayY?0.:step(14.,min(e_.x,e_.y));vec3 far_=mix(vec3(.010,.012,.015),vec3(.010,.012,.015)+vec3(.016,.019,.022)*own,roof_);stone=mix(stone,far_,high_);rough_=mix(rough_,1.,high_);flat_*=1.-high_;
  float street_=(square_?0.:max(smoothstep(8.+px,0.,e_.x),smoothstep(8.+px,0.,e_.y))*min(1.,16./max(px,1.)))+(wayX||wayY?.9*min(1.,60./max(px,1.)):0.);glow_+=cold*.055*street_*high_*(.6+.8*vast.r);
  c=stone;bare=0.;}`;
