/*! Open Historia — what the plants and animals of other worlds are drawn with © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Their own colours and bumps (bring.js) in the light and the air of the place (walk/air.js). By night what glows does so by itself, plants lean in the wind, and what has no bones moves here as well:
//   "maw"      the mouth shuts by `bite` (0 to 1) and its head is turned by `aim`: two numbers of each one of them (`state`)
//   "lava"     the fire in the cracks of its shell swells and sinks as it breathes
//   "wyvern"   its wings let light through
//   "dragon"   the same, for a bright world
//   "cold"     the ice below throws light up at it     "sand"     the same of bright sand
//   "drifter"  opens and shuts like a bell, its arms trail     "snail"  one wave after another goes through its foot     "worm"  the same through all of it, and its head swings
import { BufferAttribute, BufferGeometry, DoubleSide, LessDepth, Matrix4, MeshStandardMaterial, ShaderMaterial, Vector3, Vector4 } from "three";
import { FAR, SKY } from "../../walk/air.js";
import { bringBark } from "./bring.js";
import { DYE } from "./dye.js";

// Where the mouth is on its plant, in the measure of its file: the hinge, and the way it looks.
const JAW = "vec3(-.005,.315,-.055)", WAY = "vec2(-.2425,.9701)";
const MOVES = {
  maw: `{float head=smoothstep(.10,.30,p.y),reach=smoothstep(.02,.09,length(p.xz-vec2(-.02,.0)))*step(.17,p.y);vec3 h=${JAW};vec2 w=${WAY};vec3 q=p-h;float fore=dot(q.xz,w),side=dot(q.xz,vec2(w.y,-w.x)),a=atan(q.y,fore),r=length(vec2(fore,q.y)),k=a>-.3?smoothstep(2.6,.7,a):smoothstep(-.95,-.5,a);k*=step(.165,p.y);float to=-.3+(a+.3)*mix(1.,.10,state.y*k);fore=cos(to)*r+state.y*.07*head;q.y=sin(to)*r;q.xz=w*fore+vec2(w.y,-w.x)*side*(1.+.10*state.y*k);p=h+q;float t=state.x*head,c=cos(t),s=sin(t);p.xz=mat2(c,-s,s,c)*p.xz;turned=mat3(c,0.,-s,0.,1.,0.,s,0.,c);}`,
  drifter: `{float beat=sin(moves*2.1),in_=smoothstep(.20,.30,p.y),low=1.-smoothstep(.02,.30,p.y);p.xz*=1.+in_*beat*.075;p.y+=in_*beat*-.012+low*beat*.006;vec2 v=vec2(sin(moves*1.6-p.y*13.+p.x*9.),cos(moves*1.3-p.y*11.+p.z*8.));p.xz+=v*low*low*.045;p.y+=sin(moves*1.9+p.x*12.+p.z*9.)*low*.012;}`,
  snail: `{float foot=1.-smoothstep(.03,.13,p.y),w=sin(p.z*34.+moves*5.);p.y+=foot*max(0.,w)*.008;p.z+=foot*cos(p.z*34.+moves*5.)*.006;float up=smoothstep(.14,.30,p.y)*smoothstep(.10,.20,p.z);p.x+=up*sin(moves*1.1+p.x*30.)*.018;p.y+=up*sin(moves*.7)*.006;}`,
  worm: `{float w=sin(p.z*20.+p.y*14.-moves*4.);p+=normal*w*.006;float fore=smoothstep(-.05,.26,p.z)*smoothstep(.07,.16,p.y);p.x+=fore*sin(moves*.8)*.05;p.y+=fore*sin(moves*1.13)*.03;}`,
};
// The bark one sees from close by: a real one's bumps (red, green) and its light and dark (blue), laid on from three sides, in metres, coarse and fine. It fades out where the plant glows and some fifteen metres off.
// (As the creases of a hide it is laid on crosswise, twice as fine as the other way.)
const barkOf = (hide) => `uniform sampler2D bark;vec3 leans_=vec3(0.);float dry_=0.;
  vec3 barked(vec2 g,vec2 gx,vec2 gy,vec3 q0,vec3 q1,vec3 n,out float lit){vec3 a=textureGrad(bark,g*.62,gx*.62,gy*.62).rgb*2.-1.,b=textureGrad(bark,g.yx*${hide}+.37,gx.yx*${hide},gy.yx*${hide}).rgb*2.-1.;lit=a.b*.65+b.b*.6;vec2 l=${hide === ".21" ? "a.xy*1.1" : "(a.xy+b.yx)*.8"};vec3 t=cross(q1,n)*gx.x+cross(n,q0)*gy.x,u=cross(q1,n)*gx.y+cross(n,q0)*gy.y;float d=max(dot(t,t),dot(u,u));return d>0.?(t*l.x+u*l.y)*inversesqrt(d):vec3(0.);}`;
const BARKED = (deep, dyed = false, fine = 1) => `{vec3 mine=vMine*${fine.toFixed(2)},mx=dFdx(mine),my=dFdy(mine),q0=dFdx(-vViewPosition),q1=dFdy(-vViewPosition),n=normalize(vNormal)*(gl_FrontFacing?1.:-1.);float near_=${deep.toFixed(2)}*own.a*(1.-smoothstep(4.,16.,distance(vAt,cameraPosition)));
  if(near_>.004){vec3 w=pow(abs(normalize(vSide)),vec3(5.));w/=w.x+w.y+w.z;float la,lb,lc;vec3 a=barked(mine.zy,mx.zy,my.zy,q0,q1,n,la),b=barked(mine.xz,mx.xz,my.xz,q0,q1,n,lb),c=barked(mine.xy,mx.xy,my.xy,q0,q1,n,lc);leans_=(a*w.x+b*w.y+c*w.z)*near_;dry_=.38*near_;float lit=la*w.x+lb*w.y+lc*w.z;diffuseColor.rgb*=max(.25,1.+1.25*near_*lit);${deep === 1 ? `float grew=texture2D(grain,vMine.xz*.13+vMine.y*.05).r+.5*texture2D(grain,vMine.xy*.6).g,moss=smoothstep(.86,1.12,grew+.22*normalize(vSide).y-.35*lit)*near_;diffuseColor.rgb=mix(diffuseColor.rgb,${dyed ? "dyed(vec3(.05,.115,.03))" : "vec3(.075,.115,.022)"}*(.7+.9*texture2D(grain,vMine.xy*2.9+vMine.z).r),moss*.85);dry_=max(dry_,.5*moss);` : ""}}}`;
// The Snapper's mouth from close by: wet folds that go down into a dark throat, and clean teeth. (By where it is on its head, and red or bone by its own picture.)
const MOUTH = `{vec3 q=vHead-${JAW};float in_=dot(q.xz,${WAY}),red=smoothstep(.02,.16,own.r-max(own.g,own.b*.75))*smoothstep(.16,.20,vHead.y),bone=smoothstep(.16,.34,min(own.r,min(own.g,own.b)))*smoothstep(.19,.22,vHead.y)*(1.-smoothstep(.0,.25,own.b-own.r*.9));
  float side=dot(q.xz,vec2(${WAY}.y,-${WAY}.x)),wob=texture2D(grain,vHead.xy*5.).r-.5,fold=sin(in_*150.+wob*9.+abs(side)*38.),deep=smoothstep(-.04,.20,in_+.02*wob);
  diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.42,.035,.05)*mix(.05,1.,deep)*(.72+.38*fold)*(.8+.5*own.r),red*.88);diffuseColor.rgb=mix(diffuseColor.rgb,mix(vec3(.50,.36,.22),vec3(.80,.74,.60),smoothstep(.3,.62,own.g)),bone*.8);wet_=red;}`;
// A breath of the Cinderhorn takes some five seconds, quicker as it walks (scene.js): the fire comes up fast and dies down slowly, from the middle of its shell outward.
const BREATH = `{float t=fract(moves*.2-.25*length(vMine.xz)/5.),b=smoothstep(0.,.35,t)*(1.-smoothstep(.35,1.,t));outgoingLight+=mix(vec3(1.,.10,.008),vec3(1.,.50,.10),b*own.r)*own.r*own.r*(1.-own.a)*(.35+5.*b)*(.6+.5*night);}`;
// The hunter over the lava: light comes through its wings, and the fire below it lights it from under. Its edges catch the Sun, so that it stands out against a dark sky.
const THROUGH = `{float thin=smoothstep(.015,.10,own.r-own.g*1.4);outgoingLight+=own.rgb*(thin*(.95-.75*night)+max(0.,-inverseTransformDirection(normal,viewMatrix).y)*vec3(1.6,.55,.22));float rim=pow(1.-abs(dot(normal,normalize(vViewPosition))),2.5),sunny=.35+.65*max(0.,dot(normalize(vAt-cameraPosition),toSun));outgoingLight+=vec3(1.,.42,.16)*rim*sunny*.55*(1.-.7*night);}`;
// (By night the sky's light would turn red into blue and ochre into green: there they keep the colour they have by day, as the ground does.)
const OWN = "outgoingLight=mix(outgoingLight,own.rgb/max(.02,dot(own.rgb,vec3(.3,.6,.1)))*dot(outgoingLight,vec3(.3,.6,.1))*.62,.72*night);";
// The dragon of the desert: the Sun shines through the skin of its wings (its picture says in the alpha where that is), and the bright sand lights it from below.
const SAIL = `{vec3 n_=inverseTransformDirection(normal,viewMatrix);float thin=1.-own.a;outgoingLight+=own.rgb*(vec3(1.05,.80,.56)*own.rgb*1.9*thin*max(0.,-dot(n_,toSun))*(1.-night)+vec3(.34,.25,.18)*max(0.,-n_.y)*(1.-.9*night));${OWN}}`;
// Thin as glass (`sheer`): the Sun comes through its leaves from behind, most at their pale tips; its foot is thick and lets none through.
const SHEER = (tall, much) => `{vec3 to=normalize(vAt-cameraPosition),n_=inverseTransformDirection(normal,viewMatrix);float up_=smoothstep(.30,1.,high_/${tall.toFixed(4)}),back=max(0.,-dot(n_,toSun)),near_=pow(max(0.,dot(to,toSun)),4.);outgoingLight+=mix(own.rgb*1.7,vec3(.74,.66,.44),.62*up_*up_)*sunTint*up_*${much.toFixed(2)}*(.10+.75*back+.95*near_)*(1.-night);}`;
// On the frozen sea the ice throws the daylight back up at them (and by night the light in it), and they have a thin bright edge, so that they don't turn black with the Sun behind them.
const COLD = `{float down=.5-.5*inverseTransformDirection(normal,viewMatrix).y,day=(1.-night)*smoothstep(-.05,.35,toSun.y),edge=pow(1.-abs(dot(normal,normalize(vViewPosition))),3.);outgoingLight+=(own.rgb*(.15+.85*down)*vec3(.20,.30,.38)+vec3(.30,.46,.56)*edge*.30)*(.10+.90*day)+own.rgb*down*down*vec3(.05,.21,.25)*night;}`;
// On bright sand the ground throws the daylight back up at them.
const SAND = `{float up_=.5-.5*inverseTransformDirection(normal,viewMatrix).y;outgoingLight+=own.rgb*vec3(.50,.36,.26)*(.18+.82*up_)*(1.-.95*night)*smoothstep(-.05,.35,toSun.y);${OWN}}`;
// The file's own colour stays in `mine_`. What shines there shines in the one light of its world, and an animal's belly is paler than its back.
const DYED = (many, glows) => `vec3 mine_=own.rgb;float hi_=max(own.r,max(own.g,own.b));own.rgb=mix(dyed(own.rgb),light_*hi_,(1.-own.a)*${Math.min(1, glows * 0.8).toFixed(2)});${many ? "" : "own.rgb=mix(own.rgb,(own.rgb+pale.rgb*(.25+hi_))*.8,.6*smoothstep(.05,-.65,normalize(vSide).y));"}`;
/** The shadow of one that flies low, in its own shape: its body thrown along the Sun's light (`toSun`) onto the slope below it. `lie`: { value: Vector4 }, how high that is: x * lie.x + z * lie.y + lie.z, and how dark (w). */
// (How deep each point of it lies is worked out from its place on the screen alone: so where one wing covers another it is drawn once and is no darker. And it lies a little nearer to the eye than the slope, or bumps of the ground would come through it: less for one who stands there, or it would lie over the animal's own feet.)
export const shadowStuff = (toSun, lie) => {
  const flat_ = { value: new Vector3() }, back = new Matrix4(), plane = new Vector4(), view = new Vector4();
  const m = new ShaderMaterial({ transparent: true, depthFunc: LessDepth, side: DoubleSide, uniforms: { toSun, lie, flat_ },
    vertexShader: "#include <common>\n#include <skinning_pars_vertex>\nuniform vec3 toSun;uniform vec4 lie;void main(){\n#include <skinbase_vertex>\n#include <begin_vertex>\n#include <skinning_vertex>\nvec4 w=modelMatrix*vec4(transformed,1.);w.xyz-=toSun*(w.y-dot(vec3(w.xz,1.),lie.xyz))/(toSun.y-dot(toSun.xz,lie.xy));gl_Position=projectionMatrix*viewMatrix*w;}",
    fragmentShader: "uniform vec4 lie;uniform vec3 flat_;void main(){gl_FragDepth=clamp(dot(vec3(gl_FragCoord.xy,1.),flat_),0.,1.);gl_FragColor=vec4(0.,0.,0.,lie.w);}" });
  m.onBeforeRender = (renderer, _, camera) => {
    const { x, y, z } = lie.value, eye = camera.matrixWorld.elements, off = eye[13] - x * eye[12] - y * eye[14], high = Math.min(1, Math.max(0, (off - z - 3) / 9)), nearer = 0.97 - 0.04 * high; plane.set(-x, 1, -y, nearer * (off - z) - off).applyMatrix4(back.multiplyMatrices(camera.matrixWorld, camera.projectionMatrixInverse).transpose());
    renderer.getCurrentViewport(view); const a = -plane.x / plane.z, b = -plane.y / plane.z, c = -plane.w / plane.z; flat_.value.set(a / view.z, b / view.w, 0.5 * (c + 1 - a - b) - (a * view.x) / view.z - (b * view.y) / view.w); m.uniformsNeedUpdate = true;
  };
  return m;
};
/** `all`: what everything there is drawn with (walk/scene.js); `it`: bringThing's; `night`: { value }, 0 by day to 1; `wind`: how far it leans at its top, in its own height; `kind`: one of MOVES; `many`: many of them in one go; `glows`: how brightly; `dull`: it never shines, like needles; `bark`: how deep its bark is where one stands before it, 0 to 1 (bring.js bringBark); `dye`: the colours of its world (dye.js dyeOf), or nothing for its own; `hide`: the same bumps as bark's as the folds of a skin, [how deep, how many times finer]; `sheer`: how much of the Sun its leaves let through. */
export const wildStuff = (all, it, { night, wind = 0, kind = "", many = true, glows = 1, dull = false, bark = 0, dye = null, sheer = 0, hide = null } = {}) => {
  const m = new MeshStandardMaterial({ map: it.map, normalMap: it.slopes, side: DoubleSide }), tall = it.high.y - it.low.y; if (hide) [bark] = hide;
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, all, { night }); if (bark) s.uniforms.bark = bringBark(); if (dye) Object.assign(s.uniforms, { dye: { value: dye.map }, pale: dye.pale, light_: dye.light }); if (!many) s.uniforms.moves = m.userData.moves;
    s.vertexShader = s.vertexShader.replace("#include <common>", `#include <common>\nvarying vec3 vAt,vMine,vSide;${sheer ? "varying float high_;" : ""}${kind === "maw" ? "varying vec3 vHead;" : ""}uniform float seconds;${many ? "" : "uniform float moves;"}${kind === "maw" ? "attribute vec2 state;" : ""}`)
      .replace("#include <beginnormal_vertex>", `#include <beginnormal_vertex>\nmat3 turned=mat3(1.);vec3 p=position;${many ? "float moves=seconds;" : ""}${MOVES[kind] || ""}vSide=normal;${kind === "maw" ? "vHead=position;" : ""}objectNormal=turned*objectNormal;`)
      .replace("#include <begin_vertex>", `vec3 transformed=p;${sheer ? `high_=p.y-(${it.low.y.toFixed(4)});` : ""}${wind && many ? `{float h=clamp(p.y/${tall.toFixed(4)},0.,1.),a=dot(instanceMatrix[3].xz,vec2(.071,.053)),g=.6+.4*sin(seconds*.31+a*.4);vec2 to=vec2(sin(seconds*1.15+a)+.45*sin(seconds*2.7+a*2.3),.7*sin(seconds*.93+a*1.3+1.)+.35*sin(seconds*3.1+a))*g;transformed.xz+=to*h*h*${(wind * tall).toFixed(5)}+vec2(sin(seconds*2.3+p.y*30.+a),cos(seconds*1.9+p.x*26.+a))*h*${(wind * tall * 0.16).toFixed(5)};}` : ""}`)
      .replace("#include <project_vertex>", "#include <project_vertex>\n{vec4 q=vec4(transformed,1.);\n#ifdef USE_INSTANCING\nq=instanceMatrix*q;\n#endif\nvAt=(modelMatrix*q).xyz;\n#ifdef USE_INSTANCING\nvMine=position*length(instanceMatrix[1].xyz);\n#else\nvMine=position*length(modelMatrix[1].xyz);\n#endif\n}");
    s.fragmentShader = s.fragmentShader.replace("#include <common>", `#include <common>\nvarying vec3 vAt,vMine,vSide;${sheer ? "varying float high_;" : ""}uniform float night;uniform sampler2D grain;${SKY}${FAR}${bark ? barkOf(hide ? ".51" : ".21") : ""}${dye ? DYE : ""}${kind === "maw" ? "varying vec3 vHead;float wet_=0.;" : ""}${kind === "lava" ? "uniform float moves;" : ""}`)
      // (Close by its skin or bark has a grain of its own, finer than the picture is.)
      .replace("#include <map_fragment>", `vec4 own=texture2D(map,vMapUv);${dye ? DYED(many, glows) : ""}vec3 flat_=abs(cross(dFdx(vMine),dFdy(vMine)));vec2 on_=flat_.x>max(flat_.y,flat_.z)?vMine.zy:flat_.y>flat_.z?vMine.xz:vMine.xy;float rough_=(texture2D(grain,on_*.9).r+texture2D(grain,on_*3.7).r-1.)*(1.-smoothstep(1.5,8.,distance(vAt,cameraPosition)));diffuseColor.rgb*=own.rgb*(1.+.75*rough_);` + (bark ? BARKED(bark, Boolean(dye), hide ? hide[1] : 1) : "") + (kind === "maw" ? (dye ? MOUTH.replaceAll("own.", "mine_.") : MOUTH) : ""))
      .replace("#include <roughnessmap_fragment>", `vec4 bumps=texture2D(normalMap,vNormalMapUv);float roughnessFactor=${dull ? "1." : `clamp(bumps.b*.95+.05+.35*rough_${bark ? "+dry_" : ""},${bark ? ".12+dry_" : ".12"},1.)`};${kind === "maw" ? "roughnessFactor=mix(roughnessFactor,.22,wet_);" : ""}${kind === "lava" || kind === "wyvern" ? "roughnessFactor=.5+.5*roughnessFactor;" : ""}`).replace("#include <normal_fragment_maps>", "{vec3 b=vec3(bumps.xy*2.-1.,0.);b.z=sqrt(max(0.,1.-dot(b.xy,b.xy)));normal=normalize(tbn*b);}".replace("*2.-1.,0.", kind === "cold" ? "*1.3-.65,0." : "*2.-1.,0.") + (bark ? "normal=normalize(normal+leans_);" : ""))
      .replace("#include <opaque_fragment>", `${kind === "lava" ? BREATH : kind === "wyvern" ? THROUGH : kind === "dragon" ? SAIL : `${kind === "cold" ? COLD : kind === "sand" ? SAND : ""}outgoingLight+=own.rgb*own.rgb*(1.-own.a)*2.*${glows.toFixed(2)}*(.10+1.9*night);`}${sheer ? SHEER(tall, sheer) : ""}outgoingLight=seenFar(outgoingLight,vAt,cameraPosition);\n#include <opaque_fragment>`);
  };
  if (!many) m.userData.moves = { value: 0 }; m.customProgramCacheKey = () => `wild-${kind}-${many}-${wind}-${tall.toFixed(3)}-${glows}-${dull}-${bark}-${Boolean(dye)}-${sheer}-${hide}`; return m;
};

/** Two flat pictures that cross, one wide and one high, for a tree far off. Which tree it is comes with each of them (`cell`: its column and row on the picture, 8 by 3; the view from the side is three rows on). */
export const flatShape = () => {
  const g = new BufferGeometry(), pos = [], nor = [], uv = [], index = [];
  for (const side of [0, 1]) { const n = pos.length / 3; for (const [u, v] of [[0.02, 0], [0.98, 0], [0.98, 0.99], [0.02, 0.99]]) { const a = u - 0.5; pos.push(...(side ? [0, v, -a] : [a, v, 0])); const l = Math.hypot(a * 0.9, 1, 0.25); nor.push(...(side ? [0.25 / l, 1 / l, (-a * 0.9) / l] : [(a * 0.9) / l, 1 / l, 0.25 / l])); uv.push(u, 1 - v + side * 3); } index.push(n, n + 1, n + 2, n, n + 2, n + 3); }
  g.setAttribute("position", new BufferAttribute(Float32Array.from(pos), 3)); g.setAttribute("normal", new BufferAttribute(Float32Array.from(nor), 3)); g.setAttribute("uv", new BufferAttribute(Float32Array.from(uv), 2)); g.setIndex(index); return g;
};
export const flatStuff = (all, map, tone = 1.5) => {
  const m = new MeshStandardMaterial({ map, alphaTest: 0.4, alphaToCoverage: true, side: DoubleSide, roughness: 0.95 });
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, all);
    s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nattribute vec2 cell;varying vec3 vAt;uniform float seconds;").replace("#include <uv_vertex>", "#include <uv_vertex>\nvMapUv=(uv+cell)/vec2(8.,6.);")
      .replace("#include <begin_vertex>", "vec3 transformed=position;transformed.x+=sin(seconds*1.15+dot(instanceMatrix[3].xz,vec2(.071,.053)))*position.y*position.y*.012;").replace("#include <project_vertex>", "#include <project_vertex>\nvAt=(modelMatrix*instanceMatrix*vec4(transformed,1.)).xyz;");
    s.fragmentShader = s.fragmentShader.replace("#include <common>", `#include <common>\nvarying vec3 vAt;${SKY}${FAR}`).replace("#include <map_fragment>", `#include <map_fragment>\n{vec2 a=dFdx(vMapUv)*vec2(1024.,1536.),b=dFdy(vMapUv)*vec2(1024.,1536.);float l=.5*log2(max(max(dot(a,a),dot(b,b)),1.));diffuseColor.a=min(1.,diffuseColor.a*(1.+l*.35));diffuseColor.rgb*=${tone.toFixed(2)};}`)
      .replace("#include <normal_fragment_begin>", "vec3 normal=normalize(vNormal);vec3 nonPerturbedNormal=normal;float faceDirection=1.;").replace("#include <opaque_fragment>", "outgoingLight-=reflectedLight.directSpecular*.9;outgoingLight=seenFar(outgoingLight,vAt,cameraPosition);\n#include <opaque_fragment>");
  }; m.customProgramCacheKey = () => `wild-flat-${tone}`; return m;
};
