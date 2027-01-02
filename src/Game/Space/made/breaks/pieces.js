/*! Open Historia — the Fate Engine: how a broken thing is drawn © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// All pieces of a thing are one net and one call. Where each piece is stands in a small picture of numbers, so a hundred pieces that fly cost no more than one that lies. Outside they look to a hair as the thing did before (look.js draws them,
// and its grain stays where it was on the stone, however it turns); where they broke one sees what is inside; and a crack that has not gone through yet is a dark line on the whole.
import { BufferAttribute, DataTexture, FloatType, InstancedBufferAttribute, InstancedBufferGeometry, Mesh, NearestFilter, RGBAFormat, Vector2, Vector3 } from "three";
import { thingLook, thingShade } from "../look.js";
import { SKINS, WIDE } from "../skins.js";
import { INSIDES } from "./kinds.js";

const LINE = 32, GONE = 9;
const MOVED = `attribute float piece,rim;uniform highp sampler2D moves_;varying vec3 vRest,vRestN;varying float vRim,vCrack,vIn;vec4 mq_,mt_;void moved(){ivec2 m_=ivec2(int(mod(piece+.5,${LINE}.))*2,int((piece+.5)/${LINE}.));mq_=texelFetch(moves_,m_,0);mt_=texelFetch(moves_,m_+ivec2(1,0),0);}vec3 spun(vec3 v){return v+2.*cross(mq_.xyz,cross(mq_.xyz,v)+mq_.w*v);}`;
const PUT = `vRest=transformed-dyeAt.xyz;vRim=rim;vIn=rim<0.?1.:0.;vCrack=mt_.w;transformed=mt_.w>${GONE - 1}.?dyeAt.xyz-vec3(0.,60.,0.):spun(vRest)+mt_.xyz+dyeAt.xyz;`;
// What is inside. (`vIn` says so, not `vRim`: at a smoothed edge that one runs a little past its end, which left bright dots along every crack.) `n_`: which way the break faces there; `deep_`: how far under its old outside, in metres.
const INNER = `if(vIn>.5){vec3 n_=abs(normalize(vRestN)),p_=vRest;float deep_=max(0.,-vRim);vec2 g_=n_.y>.62?p_.xz:n_.x>n_.z?p_.zy:p_.xy;vec2 gx_=dFdx(g_),gy_=dFdy(g_);vec4 a_=textureGrad(skins,vec3(g_/insideOf.y,insideOf.x),gx_/insideOf.y,gy_/insideOf.y)-.5,b_=textureGrad(skins,vec3(g_/insideOf.w+.37,insideOf.z),gx_/insideOf.w,gy_/insideOf.w)-.5;vec4 w_=texture2D(grain,p_.xz*.21+p_.y*vec2(.13,.31)),t_=texture2D(grain,g_*2.3);
fresh_=vec2(a_.r*1.1+b_.r*1.5,a_.g*1.1+b_.g*1.5);float high_=a_.b*.95+b_.b*1.35;
if(insideAs<.5){/* (Stone: fresh, paler than its skin, laid down in layers, and for a hand's breadth under the skin still stained by it.) */float lay_=texture2D(grain,vec2(p_.y*.55+w_.r*.20,.31)).r+.5*texture2D(grain,vec2(p_.y*2.1+w_.r*.33,.77)).g-.75;vec3 in_=insideHue*(1.+.42*lay_+.30*(w_.g-.5));c=mix(outsideHue*.9,in_,smoothstep(.004,.07+.10*w_.r,deep_))*(1.+high_);c*=1.+.22*(t_.g-.5)*close;c*=.80+.20*smoothstep(-.28,.02,high_);}
else if(insideAs<1.5){/* (Ice: clear, blue where it is deep, white where it splintered.) */float white_=smoothstep(.50,.72,w_.r*.55+t_.r*.35+a_.a*.25);c=mix(insideHue,vec3(.86,.94,.97),.18+.72*white_)*(1.+.35*high_);glow_=c*sunlit*(.07+.16*max(0.,dot(normalize(vAt-eye),toSun)));}
else if(insideAs<2.5){/* (Wood: pale, in long threads.) */float th_=texture2D(grain,vec2((p_.x+p_.z)*7.,p_.y*.33)).g;c=insideHue*(.62+.76*th_)*(1.+.4*high_);}
else if(insideAs<3.5){c=insideHue*(.75+.5*t_.g)*(1.+.3*high_);}
else{/* (Built: cement with stones in it.) */float st_=smoothstep(.56,.62,t_.r);c=mix(insideHue,insideHue*vec3(.74,.71,.68)*(.75+.5*w_.g),st_)*(1.+.35*high_);fresh_*=.4;}rough_in_=1.;}
else if(vCrack>.01&&vRim<.09){float w_=vCrack*.016+.0015,e_=fwidth(vRim)+.0015,j_=(texture2D(grain,vRest.xz*1.7+vRest.y*.9).g-.5)*.010,r_=vRim+j_;c*=1.-.90*smoothstep(w_+e_,w_*.35,r_)*min(1.,w_*2.4/e_);c*=1.-.22*smoothstep(.07,.0,r_)*vCrack;}`;
const SURFACE = { stone: ["rock", 2.3, "gravel", 0.9], ice: ["ice", 2.6, "ice", 0.7], wood: ["bark", 1.1, "wood", 0.6], metal: ["plaster", 2, "plaster", 0.6], built: ["plaster", 1.6, "gravel", 0.8] };
const spin = (s) => { s.vertexShader = s.vertexShader.replace("#include <common>", `#include <common>\n${MOVED}`).replace("#include <project_vertex>", `${PUT}VAT_\n#include <project_vertex>`); };

/** What one broken thing is drawn with. */
const lookOf = (all, reach, moves, { inside, hue, outside }) => {
  const own = { moves_: { value: moves }, insideAs: { value: INSIDES[inside] }, outsideHue: { value: new Vector3(...outside) }, insideOf: { value: null }, insideHue: { value: new Vector3(...hue) } }, [a, wa, b, wb] = SURFACE[inside]; own.insideOf.value = { x: SKINS.indexOf(a), y: wa, z: SKINS.indexOf(b), w: wb, isVector4: true };
  const look = thingLook(all, null, reach), first = look.onBeforeCompile; look.onBeforeCompile = (s, r) => {
    first(s, r); Object.assign(s.uniforms, own); spin(s); s.vertexShader = s.vertexShader.replace("VAT_", "vAt=transformed;").replace("#include <defaultnormal_vertex>", "moved();vRestN=objectNormal;objectNormal=spun(objectNormal);\n#include <defaultnormal_vertex>");
    s.fragmentShader = s.fragmentShader.replace("#include <common>", "#include <common>\nvarying vec3 vRest,vRestN;varying float vRim,vCrack,vIn;uniform highp vec4 insideOf;uniform vec3 insideHue,outsideHue;uniform float insideAs;").replace("vec4 near_=texture2D(grain,vAt.xz*.23+vAt.y*vec2(.19,.13)),tiny=texture2D(grain,vAt.zy*.9+vAt.x*.37);", "vec4 near_=texture2D(grain,vRest.xz*.23+vRest.y*vec2(.19,.13)),tiny=texture2D(grain,vRest.zy*.9+vRest.x*.37);vec2 fresh_=vec2(0.);float rough_in_=0.;")
      .replace("diffuseColor.rgb=c;diffuseColor.a*=leafy_;", `${INNER}\ndiffuseColor.rgb=c;diffuseColor.a*=leafy_;`).replace("vec3 N=inverseTransformDirection(normal,viewMatrix);", "if(vIn>.5){vec3 up_=abs(normal.y)<.9?vec3(0.,1.,0.):vec3(1.,0.,0.),s_=normalize(cross(up_,normal));normal=normalize(normal+(s_*fresh_.x+cross(normal,s_)*fresh_.y)*1.5);}vec3 N=inverseTransformDirection(normal,viewMatrix);");
  }; look.customProgramCacheKey = () => "made-thing-broken"; look.needsUpdate = true;
  const shade = thingShade(all), then = shade.onBeforeCompile; shade.onBeforeCompile = (s, r) => { then(s, r); Object.assign(s.uniforms, { moves_: own.moves_, reachOf: reach }); s.vertexShader = s.vertexShader.replace("#include <begin_vertex>", "#include <begin_vertex>\nmoved();vRestN=vec3(0.);"); spin(s); s.vertexShader = s.vertexShader.replace("VAT_", ""); }; shade.customProgramCacheKey = () => "made-shade-broken"; return { look, shade };
};

/** `rows`: breakAsked.js's; `row`: how the thing stood there (spread.js); `many`: how many pieces. */
export const createPieces = ({ made, rows, row, many, inside = "stone", hue, outside = hue, far = 420 }) => {
  const g = new InstancedBufferGeometry(), high = Math.ceil(many / LINE), data = new Float32Array(LINE * 2 * high * 4), moves = new DataTexture(data, LINE * 2, high, RGBAFormat, FloatType); moves.minFilter = moves.magFilter = NearestFilter; moves.generateMipmaps = false; for (let n = 0; n < many; n += 1) data[n * 8 + 3] = 1; moves.needsUpdate = true;
  const points = rows.rim.length, laid = new Float32Array(points * 4), skin = new Float32Array(points * 2); for (let n = 0; n < points; n += 1) { laid[n * 4] = rows.on[n * 2]; laid[n * 4 + 1] = rows.on[n * 2 + 1]; laid[n * 4 + 2] = laid[n * 4 + 3] = 1; skin[n * 2] = rows.skin[n]; } const small = (from, k) => { const out = new k(from.length), by = k === Int8Array ? 127 : 255; for (let n = 0; n < out.length; n += 1) out[n] = Math.round(from[n] * by); return out; };
  g.setAttribute("position", new BufferAttribute(rows.position, 3)); g.setAttribute("normal", new BufferAttribute(small(rows.normal, Int8Array), 3, true)); g.setAttribute("dye", new BufferAttribute(small(rows.dye, Uint8Array), 3, true)); g.setAttribute("stuff", new BufferAttribute(rows.stuff, 4)); g.setAttribute("laid", new BufferAttribute(laid, 4)); g.setAttribute("skin", new BufferAttribute(skin, 2)); g.setAttribute("piece", new BufferAttribute(Uint8Array.from(rows.piece), 1)); g.setAttribute("rim", new BufferAttribute(rows.rim, 1)); g.setIndex(new BufferAttribute(rows.index, 1));
  g.setAttribute("dyeAt", new InstancedBufferAttribute(Float32Array.from(row.slice(0, 4)), 4)); g.setAttribute("sizes", new InstancedBufferAttribute(new Float32Array([1, 1]), 2)); g.setAttribute("dyes", new InstancedBufferAttribute(Float32Array.from(row.slice(6, 10)), 4)); g.instanceCount = 1;
  const { look, shade } = lookOf(made.all, { value: new Vector2(0, far) }, moves, { inside, hue, outside }), mesh = new Mesh(g, look); mesh.customDepthMaterial = shade; mesh.castShadow = mesh.receiveShadow = true; mesh.frustumCulled = false; mesh.matrixAutoUpdate = false; mesh.userData.unshot = true; mesh.name = "broken"; made.scene.add(mesh);
  return {
    mesh, triangles: rows.index.length / 3,
    /** Where a piece is: its middle [x, y, z] in the world, how it is turned [x, y, z, w], how cracked its edges are, 0 to 1. `mid`: where its middle was. */
    puts(n, at, turn, crack, mid) { const o = n * 8, [a, b, c, w] = turn, [x, y, z] = mid, tx = 2 * (b * z - c * y), ty = 2 * (c * x - a * z), tz = 2 * (a * y - b * x); data[o] = a; data[o + 1] = b; data[o + 2] = c; data[o + 3] = w; data[o + 4] = at[0] - row[0] - (x + w * tx + b * tz - c * ty); data[o + 5] = at[1] - row[1] - (y + w * ty + c * tx - a * tz); data[o + 6] = at[2] - row[2] - (z + w * tz + a * ty - b * tx); data[o + 7] = crack; moves.needsUpdate = true; },
    cracks(n, much) { data[n * 8 + 7] = much; moves.needsUpdate = true; }, hides(n) { data[n * 8 + 7] = GONE; moves.needsUpdate = true; },
    dispose() { mesh.removeFromParent(); g.dispose(); look.dispose(); shade.dispose(); moves.dispose(); },
  };
};
