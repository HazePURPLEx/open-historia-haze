/*! Open Historia — rocks with ore in them on open ground, and the pieces cut out of them, drawn © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The same veins as in the asteroids (fly/mine/ore.js), in the light and the air of the place (walk/air.js). The stone is that of the hills there, and its dust lies on it.
import { Color, DynamicDrawUsage, Group, InstancedBufferAttribute, InstancedMesh, Matrix4, MeshStandardMaterial, Vector3 } from "three";
import { LOOPED } from "../../works/real/kit.js";
import { lumpOf } from "../../zoom/rocks.js";
import { LOOK, VEINS } from "../../fly/mine/ore.js";
import { FAR, SKY } from "../air.js";

const SHAPES = 5, FLATS = { how: 4, hot: 4, core: 4, rim: 4, rock: 4 };
const stuffOf = (all, soil) => {
  const m = new MeshStandardMaterial({ roughness: 1, metalness: 0 }), three = (hex) => { const { r, g, b } = new Color(hex); return `vec3(${[r, g, b].map((v) => v.toFixed(4)).join()})`; };
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, all, { still: { value: 0 } });
    s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nattribute vec4 how,hot,core,rim,rock;varying vec3 vAt,vQ,vUp;flat varying vec4 h_,w_,c1_,c2_,c3_;").replace("#include <project_vertex>", "#include <project_vertex>\nvAt=(modelMatrix*instanceMatrix*vec4(transformed,1.)).xyz;vQ=position;vUp=normalize(mat3(instanceMatrix)*normal);h_=how;w_=hot;c1_=core;c2_=rim;c3_=rock;");
    s.fragmentShader = s.fragmentShader.replace("#include <common>", `#include <common>\nvarying vec3 vAt,vQ,vUp;flat varying vec4 h_,w_,c1_,c2_,c3_;${SKY}${FAR}${LOOPED}${VEINS}float in_=0.,shine_=0.,rough_=1.,ofar_=0.;vec3 lean_=vec3(0.),heat_=vec3(0.),through_=vec3(0.);`)
      .replace("#include <color_fragment>", `#include <color_fragment>
      {float big_=h_.w,near_=1.-smoothstep(5.,30.,distance(vAt,cameraPosition));vec3 o=vQ*3.2+h_.x*50.;float a=cloudy(o,5),g=mix(.5,cloudy(o*5.3,4),near_),k=mix(.5,cloudy(o*17.,3),near_);
      lean_=vec3(cloudy(o+vec3(.16,0.,0.),5),cloudy(o+vec3(0.,.16,0.),5),cloudy(o+vec3(0.,0.,.16),5))-cloudy(o,5);vec3 fine_=vec3(cloudy(o*5.3+vec3(.2,0.,0.),3),cloudy(o*5.3+vec3(0.,.2,0.),3),cloudy(o*5.3+vec3(0.,0.,.2),3))-cloudy(o*5.3,3);
      vec3 vein=veinAt(vQ,h_.x,h_.y),face=faceAt(vQ*mix(26.,8.,h_.y>.5?1.:0.)+h_.x*9.);in_=vein.x*step(-.5,h_.y);float halo=vein.z*step(-.5,h_.y);
      vec3 stone_=mix(${three(soil.cliff)},c3_.rgb*1.15,c3_.a*(h_.y>.5?1.:.62))*(.45+.85*a)*(.72+.5*g)*(.85+.3*k);stone_=mix(stone_,mix(stone_,c2_.rgb,.6),halo*(1.-in_)*.8);stone_*=1.-.4*halo*(1.-in_)*smoothstep(.35,.65,g);
      vec3 ore_=mix(c2_.rgb,c1_.rgb,smoothstep(.10,.75,vein.y+(g-.5)*.9))*(.6+.6*a)*(.72+.5*k);shine_=c1_.a*smoothstep(.05,.6,vein.y)*in_;rough_=mix(.96,mix(.62,mix(.42,.24,h_.z),max(shine_,c2_.a)),in_);
      diffuseColor.rgb=mix(stone_,ore_,in_);lean_=-lean_*(2.2-.8*in_)-fine_*1.1*near_+face*.34*in_*h_.z*mix(.4,1.,near_);
      // (Dust lies on what looks up, thicker in its dents and at its foot, and never on what was only just cut.)
      float dust_=smoothstep(.45,.92,normalize(vUp+lean_*.5).y+(g-.5)*.5)*(h_.y>.5?0.:1.)*(.85-.45*in_)*(1.-w_.w);dust_=max(dust_,(h_.y>.5?0.:1.)*smoothstep(-.05,-.42,vQ.y+(g-.5)*.4)*.8);diffuseColor.rgb=mix(diffuseColor.rgb,${three(soil.dust)}*(.72+.5*k),dust_);in_*=1.-dust_;shine_*=1.-dust_;rough_=mix(rough_,1.,dust_);lean_*=1.-.5*dust_;
      if(w_.w>.01){float off=length(normalize(vQ)-w_.xyz)*max(.7,big_*.8),crack=1.-smoothstep(0.,.06,abs(cloudy(vQ*6.+31.,4)-.5)),heat=w_.w*(exp(-off*off*90.)*1.4+crack*exp(-off*off*14.)*.85+in_*exp(-off*off*18.)*.25);diffuseColor.rgb*=1.-.6*w_.w*exp(-off*off*20.);heat_=vec3(1.5,.30,.035)*smoothstep(.08,.55,heat)*1.6+vec3(1.3,.85,.30)*smoothstep(.5,1.1,heat)*2.2+vec3(.9,.9,.8)*smoothstep(1.,1.5,heat)*2.;}
      through_=c1_.rgb*c2_.a*in_*(.3+.7*k);}`)
      .replace("#include <roughnessmap_fragment>", "float roughnessFactor=rough_;").replace("#include <metalnessmap_fragment>", "float metalnessFactor=shine_*.92;").replace("#include <normal_fragment_maps>", "normal=normalize(normal+mat3(viewMatrix)*lean_);")
      .replace("#include <emissivemap_fragment>", "#include <emissivemap_fragment>\ntotalEmissiveRadiance+=heat_;").replace("#include <opaque_fragment>", "{vec3 n_=inverseTransformDirection(normal,viewMatrix);outgoingLight+=through_*sunTint*(.10+.22*max(0.,.5+.5*dot(n_,toSun)))*airy.y;}outgoingLight=seenFar(outgoingLight,vAt,cameraPosition);\n#include <opaque_fragment>");
  };
  m.customProgramCacheKey = () => `dig-${soil.cliff}-${soil.dust}`; return m;
};
/** `all`: what everything there is drawn with (walk/scene.js); `soil`: ground/soils.js; `most`: of each shape. `set(rocks, pieces)`: each { good, at, turn, r, shape, seed, rich (0 a rock, 1 a piece, -1 with nothing in it any more), hot, heat }. */
export const createOreLook = (all, soil, { rocks: most = 12, pieces: loose = 16 } = {}) => {
  const group = new Group(), stuff = stuffOf(all, soil), put = new Matrix4(), size = new Vector3();
  const row = (fine, many) => Array.from({ length: SHAPES }, (_, n) => { const shape = lumpOf(n, fine), own = Object.fromEntries(Object.entries(FLATS).map(([name, wide]) => { const it = new InstancedBufferAttribute(new Float32Array(many * wide), wide); it.setUsage(DynamicDrawUsage); shape.setAttribute(name, it); return [name, it]; })), mesh = new InstancedMesh(shape, stuff, many); mesh.frustumCulled = false; mesh.castShadow = mesh.receiveShadow = true; mesh.count = 0; group.add(mesh); return { mesh, own, many }; });
  const large = row(28, most), small = row(5, loose), add = ({ mesh, own, many }, { good, at, turn, r, seed, rich, hot = null, heat = 0 }) => {
    const n = mesh.count; if (n >= many) return; mesh.count += 1; const { core, rim, metal, glints, clear, rock } = LOOK[good]; mesh.setMatrixAt(n, put.compose(at, turn, size.setScalar(r)));
    own.how.setXYZW(n, seed, rich, glints, r); own.hot.setXYZW(n, hot?.x || 0, hot?.y || 0, hot?.z || 0, heat); own.core.setXYZW(n, ...core, metal); own.rim.setXYZW(n, ...rim, clear); own.rock.setXYZW(n, ...rock);
  };
  return {
    group, set(rocks, pieces) { for (const one of [...large, ...small]) one.mesh.count = 0; for (const one of rocks) add(large[one.shape], one); for (const one of pieces) add(small[one.shape], one); for (const { mesh, own } of [...large, ...small]) { mesh.visible = mesh.count > 0; if (!mesh.count) continue; mesh.instanceMatrix.needsUpdate = true; for (const it of Object.values(own)) it.needsUpdate = true; } },
    dispose() { group.removeFromParent(); for (const { mesh } of [...large, ...small]) { mesh.geometry.dispose(); mesh.dispose(); } stuff.dispose(); },
  };
};
