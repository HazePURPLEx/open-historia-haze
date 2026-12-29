/*! Open Historia — streets, pavements and lawns on the real ground © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The ground stays what open/scene.js draws. Here its look is told, for every point of it, where on the map it lies and what is there. Near him that comes from the four pieces round him, each a picture that
// holds the line of the nearest road as numbers (pieces.js roadsIn), so that a kerb is as sharp from a hand's breadth as from a roof; further off from a small picture of the piece from above (make.js aboveOf).
import { ClampToEdgeWrapping, DataArrayTexture, DataTexture, FloatType, HalfFloatType, LinearFilter, LinearMipmapLinearFilter, NearestFilter, RGBAFormat, Vector2, Vector3, Vector4 } from "three";
import { FINE, WIDE } from "./make.js";
import { KINDS, onNet, ROADS } from "./pieces.js";
import { WARM } from "./look.js";
import { PAVING } from "./paving.js";
import { CARPET, LAID } from "./carpet.js";
import { LAMPS } from "./written.js";

// What still water mirrors after dark: the sky over it.
const DARK = "(1.-smoothstep(.02,.25,sunTint.g))", NIGHT = "mirrored(vAt-cameraPosition)", MIRROR = "vec3 mirrored(vec3 v){v=normalize(v);v.y=min(v.y,-.002);return skyBare(vec3(v.x,-v.y,v.z))*(.02+.6*pow(1.+v.y,5.));}\n";
/** How many pieces a side are kept of what lies further off, and how many near ones there are. */
export const SPAN = 8, NEAR = 4;
const halves = Object.values(ROADS).map(({ wide }) => (wide / 2).toFixed(3)), ones = Object.values(ROADS).map(({ one }) => (one / 2).toFixed(3)), many = halves.length;
const HEAD = `uniform sampler2D townMap;uniform highp sampler2DArray townLines,townSoft,townAbove;uniform vec2 townMid,townFrom,townWay0,townWay1,townBend0,townBend1,townBend2;uniform vec3 townIs;
float halfOf(int k){float w[${many * 2}]=float[${many * 2}](${[...halves, ...ones].join(",")});return w[k];}
${PAVING}${CARPET}`;
// (`townIs`: x: how much of it is seen, y: metres to a side of a piece, z: how dark the evening is.)
const BODY = `
float townWet=0.,townHard=0.,townRough=1.;vec3 townLit=vec3(0.);vec2 townLean=vec2(0.);vec3 townTilt=vec3(0.);
${LAID}
if(townIs.x>0.){vec2 d_=vAt.xz-townMid,t_=townFrom+townWay0*d_.x+townWay1*d_.y+townBend0*(d_.x*d_.x)+townBend1*(d_.x*d_.y)+townBend2*(d_.y*d_.y);
if(t_.x>0.&&t_.y>0.&&t_.x<${SPAN}.&&t_.y<${SPAN}.){ivec2 cell_=ivec2(t_);vec4 has_=texelFetch(townMap,cell_,0);vec2 u_=t_-vec2(cell_);vec2 gx_=dFdx(t_),gy_=dFdy(t_);
 float rim_t=min(min(t_.x,t_.y),${SPAN}.-max(t_.x,t_.y)),much_=smoothstep(0.,.5,rim_t)*townIs.x;vec3 far_c=diffuseColor.rgb;float far_a=0.;
 if(has_.y>=0.){diffuseColor.rgb=mix(diffuseColor.rgb,wild_,much_);townLit*=1.-much_;vec4 s=textureGrad(townAbove,vec3(u_,has_.y),gx_,gy_);/* (Three sizes of grain that never come back together: one alone would lie in stripes.) */ vec2 g_=vec2(.8*g.x+.6*g.y,.8*g.y-.6*g.x);far_c=s.rgb*s.rgb*(.80+.16*fine.r*smoothstep(1200.,200.,off)+.08*smoothstep(1200.,200.,off)*mid.r+.16*texture2D(grain,g_*.0083).g+.16*texture2D(grain,g_.yx*.00197).r+.08*wide.g);far_a=s.a;townWet=smoothstep(.012,.026,far_c.b-far_c.r)*far_a*much_;}
 float close_=has_.x>=0.?smoothstep(900.,520.,off):0.;vec3 near_l=vec3(0.);vec3 near_c=far_c;float near_a=far_a;
 if(close_>0.){vec2 m_=u_*townIs.y,i_=u_*${FINE}.-.5,o_=floor(i_);float best=99.,side=0.,run=0.,kind=-1.;vec2 dir=vec2(1.,0.);
  for(int k=0;k<4;k++){ivec2 q=ivec2(clamp(o_+vec2(float(k&1),float(k>>1)),0.,${FINE - 1}.));vec4 l=texelFetch(townLines,ivec3(q,int(has_.x)),0);if(l.w<0.)continue;vec2 r=m_-(vec2(q)+.5)*townIs.y/${FINE}.,w=vec2(cos(l.y),sin(l.y));float s=l.x+dot(r,vec2(-w.y,w.x)),kk=mod(l.w,16.)+(l.w>15.5?${many}.:0.),e=abs(s)-halfOf(int(kk+.5));if(e<best){best=e;side=s;run=l.z+dot(r,w);dir=w;kind=l.w;}}
  vec4 soft=texture(townSoft,vec3(u_,has_.x));soft.xy=(soft.xy*255.-128.)/15.9;soft.z=(soft.z*255.-128.)/7.9;float rail_=step(7.5,mod(kind,16.))*step(mod(kind,16.),8.5),px_=max(length(fwidth(m_)),.004),rough_=1.;vec2 lean_=vec2(0.);vec3 c_;
  float walked=smoothstep(.0,-px_,soft.y)*step(.0,best),grass_=smoothstep(px_,-px_,soft.x)*step(0.,best);near_a=max(max(grass_,smoothstep(.02,.35,soft.w)),smoothstep(5.,3.,best));
  if(best<0.&&rail_<.5){c_=asphalt(m_,run,side,halfOf(int(mod(kind,16.)+(kind>15.5?${many}.:0.)+.5)),step(15.5,kind),soft.z,off,rough_,lean_);}
  else if(best<0.){c_=rails(side,run,m_,off,rough_,lean_);}
  else if(best<.30&&rail_<.5&&kind>=0.){c_=kerbstone(run,best,off,rough_,lean_);}
  else if(walked>.5){c_=grass_>.5?yard(m_,off,rough_,lean_)*1.15:(soft.w>.3&&best>4.6?slabs(m_,off,rough_,lean_):flags(m_,off,rough_,lean_));near_a=1.;}
  else if(grass_>.5){c_=lawn(m_,off,rough_,lean_);}
  else if(best<4.6&&kind>=0.&&rail_<.5)c_=flags(vec2(run,best),off,rough_,lean_);
  else if(best<4.92&&kind>=0.&&rail_<.5)c_=kerbstone(run,best-4.6,off,rough_,lean_)*.8;
  else c_=slabs(m_,off,rough_,lean_);
  // The kerb is a step: it throws a line of shadow on the road, and its edge catches the light.
  if(rail_<.5&&kind>=0.&&off<120.){vec2 out_=vec2(-dir.y,dir.x)*sign(side);float sun_=dot(normalize(toSun.xz+1e-4),out_);c_*=1.-.55*smoothstep(-.16-.12*max(0.,sun_),-.01,best)*step(best,0.)*(.45+.55*step(0.,sun_));c_*=1.+.35*smoothstep(.05,.0,abs(best-.02))*step(0.,best);townTilt=vec3(out_.x,0.,out_.y)*(smoothstep(.05,.0,abs(best-.01))*.9);}
  // (By night a pool of light under each lamp: written.js says where they stand.)
  float pool_=0.;if(townIs.z>.01&&kind>=0.&&rail_<.5&&best<30.&&off<600.){float gap_=mod(kind,16.)==${KINDS.indexOf("minor")}.?${LAMPS * 2}.:${LAMPS}.,n0_=floor(run/gap_),half_=abs(side)-best+.75;for(int k=-1;k<3;k++){float n_=n0_+float(k);vec2 d_=vec2(run-n_*gap_,side-(mod(n_,2.)>.5?half_:-half_));pool_+=pow(1.+dot(d_,d_)/16.,-1.8);}}
  near_l=${WARM}*townIs.z*(pool_*1.15+.04)*c_*close_;
  near_c=c_;townRough=mix(1.,rough_,close_*near_a);townLean=lean_*smoothstep(260.,60.,off);}
 if(close_<=0.)townRough=1.;float all_=mix(far_a,near_a,close_)*much_;diffuseColor.rgb=mix(diffuseColor.rgb,mix(far_c,near_c,close_),all_);townHard=all_;townLit=mix(townLit,near_l+far_c*${WARM}*townIs.z*.20*(1.-close_)*(1.-townWet),all_);townWet*=1.-close_;townTilt*=all_*close_;}}
`;
const picture = (n, deep, type, room, filter) => { const t = new DataArrayTexture(room, n, n, deep); t.format = RGBAFormat; t.type = type; t.magFilter = filter === NearestFilter ? NearestFilter : LinearFilter; t.minFilter = filter; t.wrapS = t.wrapT = ClampToEdgeWrapping; t.generateMipmaps = filter === LinearMipmapLinearFilter; if (t.generateMipmaps) t.anisotropy = 8; t.needsUpdate = true; return t; };

/** What the ground's look is told. `uniforms` and `told(shader)` go into it (open/scene.js); `has(cells)`: which piece lies where; `lies(...)`: where they are from here. */
export const createFloor = () => {
  const lines = picture(FINE, NEAR, HalfFloatType, new Uint16Array(FINE * FINE * 4 * NEAR), NearestFilter), soft = picture(FINE, NEAR, undefined, new Uint8Array(FINE * FINE * 4 * NEAR), LinearFilter), above = picture(WIDE, SPAN * SPAN, undefined, new Uint8Array(WIDE * WIDE * 4 * SPAN * SPAN), LinearMipmapLinearFilter), map = new DataTexture(new Float32Array(SPAN * SPAN * 4).fill(-1), SPAN, SPAN, RGBAFormat, FloatType); map.needsUpdate = true;
  for (const one of [soft, above]) one.type = 1009; const v = () => ({ value: new Vector2() }), uniforms = { townMap: { value: map }, townLines: { value: lines }, townSoft: { value: soft }, townAbove: { value: above }, townMid: v(), townFrom: v(), townWay0: v(), townWay1: v(), townBend0: v(), townBend1: v(), townBend2: v(), townIs: { value: new Vector3(0, 1500, 0) } }, p = new Vector4();
  const put = (texture, layer, data) => { texture.image.data.set(data, layer * data.length); texture.addLayerUpdate(layer); texture.needsUpdate = true; };
  return {
    uniforms, near: (layer, floor) => { put(lines, layer, floor.lines); put(soft, layer, floor.soft); }, far: (layer, data) => put(above, layer, data),
    /** `cells`: for each place of the span, row by row, [near layer or -1, far layer or -1]. */
    has(cells) { const { data } = map.image; cells.forEach(([a, b], n) => { data[n * 4] = a; data[n * 4 + 1] = b; }); map.needsUpdate = true; },
    /** `there(x, z)`: the place on the globe under a spot here, one long; `x`, `z`: where he is; `corner`: the first piece of the span; `wide`: metres to a side. The map isn't flat, so it bends a little. */
    lies(there, x, z, corner, wide) {
      const S = 1500, at = (a, b) => { p.copy(there(x + a, z + b)); const [u, w] = onNet(p.x, p.y, p.z); return [u - corner[0], w - corner[1]]; }, o = at(0, 0), e = at(S, 0), w = at(-S, 0), s = at(0, S), n = at(0, -S), se = at(S, S); uniforms.townMid.value.set(x, z); uniforms.townFrom.value.set(...o); const set = (key, take) => uniforms[key].value.set(take(0), take(1));
      set("townWay0", (k) => (e[k] - w[k]) / (2 * S)); set("townWay1", (k) => (s[k] - n[k]) / (2 * S)); set("townBend0", (k) => (e[k] + w[k] - 2 * o[k]) / (2 * S * S)); set("townBend2", (k) => (s[k] + n[k] - 2 * o[k]) / (2 * S * S)); set("townBend1", (k) => (se[k] - e[k] - s[k] + o[k]) / (S * S)); uniforms.townIs.value.y = wide;
    },
    /** The ground's look with the streets in it: `shader` as open/scene.js has it. */
    told(shader, changed) {
      Object.assign(shader.uniforms, uniforms); shader.vertexShader = changed(shader.vertexShader, [["varying float vPatch;", "varying float vPatch,vTown;"], ["vPatch=broad.x;", "vPatch=broad.x;vTown=broad.y;"]]); shader.fragmentShader = changed(shader.fragmentShader, [["void main() {", `${HEAD}${MIRROR}varying float vTown;\nvoid main() {`], ["// Ripples the wind made,", `${BODY}\n// Ripples the wind made,`], ["vec3 leans=(viewMatrix*vec4(-(along*lean.x+across*lean.y+juts*bare),0.)).xyz;", "vec3 leans=(viewMatrix*vec4(-mix(along*lean.x+across*lean.y+juts*bare,vec3(townLean.x,0.,townLean.y),townHard)+townTilt,0.)).xyz;leans*=1.-townWet;"], ["#include <emissivemap_fragment>", "#include <emissivemap_fragment>\ntotalEmissiveRadiance+=townLit;normal=normalize(mix(normal,(viewMatrix*vec4(normalize(vAt+vec3(0.,globe,0.)),0.)).xyz,townWet));"], ["outgoingLight=seenFar(outgoingLight,vAt,cameraPosition);", `{float dark_=townWet*${DARK};if(dark_>0.)outgoingLight=mix(outgoingLight,totalDiffuse*.2+${NIGHT},dark_);}outgoingLight=seenFar(outgoingLight,vAt,cameraPosition);`], ["#include <roughnessmap_fragment>", "float roughnessFactor=mix(mix(1.,townRough,townHard),.13,townWet);"]]);
    },
    /** The colour of the water on it: a river in a town is brown and green with what it carries, not the blue of the sea. */
    wet(shader, changed) { Object.assign(shader.uniforms, uniforms); /* (It breaks white on a beach, not along the walls of a harbour.) */ shader.fragmentShader = shader.fragmentShader.replace("foam=clamp(foam,0.,1.)*", "foam=clamp(foam,0.,1.)*(1.-quiet_)*"); shader.fragmentShader = changed(shader.fragmentShader, [["void main() {", `${HEAD}${MIRROR}float quiet_=0.;\nvoid main() {`], /* (After dark it mirrors the night sky, not the light the houses are lit by.) */ ["outgoingLight=seenFar(outgoingLight,vAt,cameraPosition);", `{float dark_=townIs.x*${DARK};if(dark_>0.)outgoingLight+=(${NIGHT}-reflectedLight.indirectSpecular)*dark_;}outgoingLight=seenFar(outgoingLight,vAt,cameraPosition);`], ["float hold=smoothstep(", `if(townIs.x>0.){vec2 d_=vAt.xz-townMid,t_=townFrom+townWay0*d_.x+townWay1*d_.y+townBend0*(d_.x*d_.x)+townBend1*(d_.x*d_.y)+townBend2*(d_.y*d_.y);if(t_.x>0.&&t_.y>0.&&t_.x<${SPAN}.&&t_.y<${SPAN}.){ivec2 cell_=ivec2(t_);float has_=texelFetch(townMap,cell_,0).y;if(has_>=0.){quiet_=townIs.x;vec4 s_=textureGrad(townAbove,vec3(t_-vec2(cell_),has_),dFdx(t_),dFdy(t_));float rim_t=min(min(t_.x,t_.y),${SPAN}.-max(t_.x,t_.y));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.018,.043,.054)*(.8+.4*texture2D(grain,g*.004).r),s_.a*townIs.x*smoothstep(0.,.5,rim_t));}}}float hold=smoothstep(`]]); },
    dispose() { for (const one of [lines, soft, above, map]) one.dispose(); },
  };
};
