/*! Open Historia — how bare ground and rock look from a metre away to the horizon © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Sand lies in the hollows and blows into ripples, stones and crusts show where it is thin, layers of rock show where it is steep. Everything is worked out
// from the place and the slope, so one look serves any net of points, near or far, of any world: its colours come from ground/soils.js.
import { Color, MeshStandardMaterial } from "three";
import { coldOf, mix, step } from "../ground/land.js";
import { FAR, SKY } from "./air.js";
import { OVER, RIM } from "./stuff.js";

const HEAD = `varying vec3 vAt,vOut;uniform sampler2D grain;uniform vec3 dust,sand,rust,cliff,moss,olive,leaf,beach;uniform float sea,life,snow;${SKY}${FAR}
float layers(vec3 p,float w){float y=p.y+16.*(texture2D(grain,p.xz*.0019).r-.5)+5.*(texture2D(grain,p.xz*.0083).g-.5)+w*.9;return .68*smoothstep(.3,.7,texture2D(grain,vec2(y*.031,.37)).r)+.32*smoothstep(.35,.65,texture2D(grain,vec2(y*.137,.71)).r);}`;
// Where water stands beside it: moss in cushions on the humps, black mud lower down, wet where the water was a moment ago, and a rim of slime along it.
const BOG = `{vec3 rock_=c;float up_=vDry+.30*(fine.r-.5)+.10*(tiny.r-.5),cushion=smoothstep(.32,.68,fine.g*.6+tiny.g*.4);float peat=smoothstep(.52,.38,mid.r*.5+fine.r*.5),flower=smoothstep(.50,.60,mid.b*.55+fine.b*.45)*smoothstep(.3,.8,up_);c=mix(c,beach*1.5*(.6+.7*tiny.g),peat*.6*(1.-cushion*.6));c=mix(c,olive*(.45+.8*tiny.g)*(.6+.8*cushion),flower*.85);c*=.50+.85*cushion*smoothstep(.2,.7,up_);c=mix(c,moss*(.35+.9*tiny.g)*(.55+.9*fine.r),.62*(1.-flower)*(1.-peat*.7));float mud=1.-smoothstep(.10,.48,up_);c=mix(c,beach*(.55+.8*tiny.r),mud*.92);float slime=smoothstep(-.12,.02,up_)*smoothstep(.30,.10,up_)*smoothstep(.42,.62,mid.g*.5+fine.b*.5);c=mix(c,leaf*(.45+.7*tiny.g),slime*.8);wet_=max(1.-smoothstep(.02,.42,up_),.62*smoothstep(.50,.62,fine.b*.6+tiny.r*.4)*(1.-cushion));wet_*=1.-.5*slime;lit_=smoothstep(-.05,.03,up_)*smoothstep(.15,.05,up_)*(.25+.75*smoothstep(.45,.62,mid.r*.5+fine.g*.5))*(.35+.65*smoothstep(.42,.6,tiny.b));c=mix(c,rock_,bare);wet_*=1.-bare;}`;
const rgb = (hex) => ({ value: new Color(hex) });
/** `soil`: soilOf(place); `sea`: how high the water stands, in metres. */
export const lookOf = (soil, bars, sea, heightOfSnow) => ({ dust: rgb(soil.dust), sand: rgb(soil.sand), rust: rgb(soil.rust), cliff: rgb(soil.cliff), moss: rgb(soil.moss), olive: rgb(soil.olive), leaf: rgb(soil.leaf), beach: rgb(soil.beach), sea: { value: sea }, life: { value: bars.life }, snow: { value: bars.water > 0.1 ? heightOfSnow(mix(0.9, 2.9, step(-30, 14, coldOf(bars)))) : 9999 } });

/** The ground. `bog`: a drowned land (open/bog.js), by the colour of what glows along its water; each point with `dry`: how high it lies over the water beside it. `more`: GLSL put in before anything else, and what it asks for (the pieces of open ground slide into each other there). `rim`: as in stuff.js. */
export const groundStuff = (all, look, { vertex = "", head = "", uniforms = {}, key = "", rim = null, bog = false } = {}) => {
  const m = new MeshStandardMaterial({ roughness: 1, ...(rim ? OVER : {}) });
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, all, look, uniforms, rim ? { rim } : {}, bog ? { shine: rgb(bog) } : {}); s.vertexShader = s.vertexShader.replace("#include <common>", `#include <common>\nvarying vec3 vAt,vOut;${head}${bog ? "attribute float dry;varying float vDry;" : ""}`).replace("#include <begin_vertex>", `#include <begin_vertex>\nvOut=normal;${bog ? "vDry=dry;" : ""}${vertex}`).replace("#include <project_vertex>", "#include <project_vertex>\nvAt=(modelMatrix*vec4(transformed,1.)).xyz;");
    s.fragmentShader = s.fragmentShader.replace("#include <common>", `#include <common>\n${HEAD}${rim ? RIM : ""}${bog ? "varying float vDry;float wet_=0.,lit_=0.;uniform vec3 shine;" : ""}`)
      .replace("#include <color_fragment>", `vec2 g=vAt.xz;float off=length(vAt-cameraPosition),close=smoothstep(26.,3.,off),some=smoothstep(150.,20.,off);
      vec4 tiny=texture2D(grain,g*.9),dot_=texture2D(grain,g*2.7+.4),fine=texture2D(grain,g*.17+.3),mid=texture2D(grain,g*.021+.1),wide=texture2D(grain,g*.0031+.6),vast=texture2D(grain,g*.00043+.2);
      vec3 N=normalize(vOut);float steep=1.-N.y,loose=smoothstep(.34,.66,wide.r*.45+mid.r*.35+vast.r*.2)*smoothstep(.16,.03,steep);
      // Sand, crust, and rock in layers.
      vec3 crust=mix(dust,rust,smoothstep(.45,.75,mid.g*.5+wide.g*.5)*.6)*(.66+.42*fine.r+.24*(tiny.r-.5));vec3 fill=mix(dust,sand,.72)*(.86+.16*fine.g+.10*(mid.r-.5));vec3 c=mix(crust,fill,loose);
      float bands=layers(vAt,mid.r);vec3 stone=mix(cliff*.62,mix(cliff,sand,.38)*1.05,bands)*(.72+.45*fine.r+.25*(tiny.g-.5)*some);float bare=smoothstep(.09,.24,steep+.10*(fine.r-.5)+.05*(mid.r-.5));c=mix(c,stone,bare);
      // Gravel where the sand is thin: single stones with a dark side, near him only.
      vec2 cell=g*7.;vec2 at_=floor(cell),in_=fract(cell)-.5;float luck=fract(sin(dot(at_,vec2(12.9898,78.233)))*43758.5453);vec2 o=(vec2(fract(luck*17.),fract(luck*31.))-.5)*.5;float r_=.10+.26*fract(luck*7.),d_=length((in_-o)*vec2(1.,.8+.5*fract(luck*53.)));float peb=step(luck,.42*(1.-loose*.85))*smoothstep(r_,r_*.72,d_)*close;c=mix(c,mix(cliff,sand,fract(luck*91.))*(.62+.5*fract(luck*23.)),peb);c*=1.-.35*step(luck,.42*(1.-loose*.85))*smoothstep(r_*1.5,r_,d_)*(1.-smoothstep(r_,r_*.72,d_))*close;
      c=mix(c,vec3(dot(c,vec3(.3,.5,.2)))*vec3(1.10,1.,.88),.24);
      // (Where things live, rock is grey with weather and lichen, green gets up the slopes by gullies and ledges, and from far off woods are dark on them.)
      float distant=smoothstep(180.,700.,off),torn=(wide.r-.5)*.5+(mid.r-.5)*.8+(mid.g-.5)*.5+(fine.r-.5)*.4;c=mix(c,vec3(dot(c,vec3(.35,.5,.15)))*mix(vec3(1.06,1.,.92),vec3(.86,1.,.78),smoothstep(.45,.65,mid.g)),${bog ? "0." : ".62*life"});
      float grow=smoothstep(.98-life*1.05,1.10-life*1.0,wide.r*.35+mid.r*.35+fine.g*.3)*step(.02,life)*smoothstep(.52,.32,steep-.1*life+torn*mix(.18,.55,distant));vec3 green=mix(mix(moss,olive,mid.g),leaf*.8,smoothstep(.4,.9,life*.7+wide.g*.5));green*=.5+.55*tiny.g+.3*fine.r;float woods=distant*life*smoothstep(.47,.56,wide.g*.45+mid.r*.35+mid.g*.2+.25*(steep-.12))*smoothstep(snow,snow-60.,vAt.y);green=mix(green,leaf*(.30+.30*fine.r+.25*mid.b),woods*.85);c=mix(c,green*.72,grow);
      float shore=smoothstep(sea+5.,sea+1.5,vAt.y+3.*(mid.r-.5));c=mix(c,beach*(.8+.3*fine.r),shore*step(-300.,sea));c=mix(c,vec3(.86,.89,.93),smoothstep(snow,snow+${rim ? "60." : "18."},vAt.y+22.*(mid.r-.5)+70.*distant*(wide.r-.5))*smoothstep(${rim ? ".62,.24" : ".5,.2"},steep+torn*.3*distant));
      ${bog ? BOG : ""}
      diffuseColor.rgb=c;
      // Ripples the wind made: long, a hand high, across it, and only where sand lies.
      vec2 wind=normalize(vec2(.86,.51)+.5*(wide.ba-.5));float ph=dot(g,wind)*8.2+(mid.r-.5)*26.+(fine.r-.5)*2.2;float rip=cos(ph)*loose*(1.-grow)*(1.-shore)*smoothstep(60.,8.,off)*.30*smoothstep(.35,.6,mid.g*.6+wide.r*.4);
      vec2 lean=(tiny.ba-.5)*(1.2-.7*loose)*some+(dot_.ba-.5)*.5*close+(fine.ba-.5)*(1.5-.9*loose)*smoothstep(500.,40.,off)+(mid.ba-.5)*(1.+.8*distant*steep)+(wide.ba-.5)*2.2*distant*smoothstep(.02,.2,steep)${bog ? "+(texture2D(grain,g*.34+.3).ba-.5)*1.5*some" : ""}+wind*rip+(in_-o)/r_*peb*-1.1;vec3 leans=(viewMatrix*vec4(-lean.x,0.,-lean.y,0.)).xyz;`)
      .replace("#include <normal_fragment_maps>", "normal=normalize(normal+leans);").replace("#include <roughnessmap_fragment>", bog ? "float roughnessFactor=mix(1.,.30,wet_);" : "#include <roughnessmap_fragment>").replace("#include <opaque_fragment>", `${bog ? "outgoingLight+=shine*lit_*.42;" : ""}outgoingLight=seenFar(outgoingLight,vAt,cameraPosition);${rim ? "diffuseColor.a=within(vAt);" : ""}\n#include <opaque_fragment>`);
  }; m.customProgramCacheKey = () => `walk-ground${key}${rim ? "-rim" : ""}${bog ? "-bog" : ""}`; return m;
};
/** Loose rock, set down many times: the same stone as the ground's, dusty on top and dark where it meets the ground. */
export const rockStuff = (all, look) => {
  const m = new MeshStandardMaterial({ roughness: 1 });
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, all, look); s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vAt,vOut;varying float vFoot;").replace("#include <project_vertex>", "#include <project_vertex>\n{vec4 q=vec4(transformed,1.);vec3 o=normal;\n#ifdef USE_INSTANCING\nq=instanceMatrix*q;o=mat3(instanceMatrix)*o;vFoot=(q.y-instanceMatrix[3].y)/length(instanceMatrix[1].xyz);\n#endif\nvAt=(modelMatrix*q).xyz;vOut=normalize(o);}");
    s.fragmentShader = s.fragmentShader.replace("#include <common>", `#include <common>\nvarying float vFoot;${HEAD}`)
      .replace("#include <color_fragment>", `vec3 N=normalize(vOut),w=pow(abs(N),vec3(4.));w/=w.x+w.y+w.z;float off=length(vAt-cameraPosition),some=smoothstep(120.,10.,off);
      vec4 fine=texture2D(grain,vAt.zy*.34)*w.x+texture2D(grain,vAt.xz*.34)*w.y+texture2D(grain,vAt.xy*.34)*w.z,tiny=texture2D(grain,vAt.zy*1.7)*w.x+texture2D(grain,vAt.xz*1.7)*w.y+texture2D(grain,vAt.xy*1.7)*w.z,mid=texture2D(grain,vAt.xz*.05+vAt.y*.03);
      vec3 c=mix(cliff*.88,mix(cliff,dust,.55)*1.15,smoothstep(.3,.7,fine.r*.7+mid.r*.3))*(.80+.40*tiny.r);c*=.86+.22*vColor.r;c=mix(c,vec3(dot(c,vec3(.3,.5,.2)))*vec3(1.12,1.,.86),.5);
      float lies=smoothstep(.55,.88,N.y+.35*(fine.g-.5));c=mix(c,mix(dust,sand,.6)*(.82+.25*fine.r),lies*(1.-.6*life)*.8);c=mix(c,mix(moss,olive,fine.r)*.55,smoothstep(.45,.8,N.y*.6+fine.g*.5)*life*.65);
      // (What the wind blew up against its foot is the ground itself.)
      c=mix(mix(vec3(dot(sand,vec3(.35,.45,.2))),mix(dust,sand,.6),.55)*(.55+.25*fine.r),c,smoothstep(-.12,.34,vFoot+.22*(fine.g-.5)));diffuseColor.rgb=c;vec3 lean=vec3((fine.ba-.5)*1.5+(tiny.ba-.5)*1.1*some,0.);vec3 leans=(viewMatrix*vec4(lean.x*(1.-abs(N.x)),lean.y*(1.-N.y*N.y),lean.y*(1.-abs(N.z)),0.)).xyz;`)
      .replace("#include <normal_fragment_maps>", "normal=normalize(normal+leans);")
      // (Its dark side has the light that the ground round it throws back.)
      .replace("#include <lights_fragment_end>", "#include <lights_fragment_end>\n#if NUM_DIR_LIGHTS > 0\nreflectedLight.indirectDiffuse+=directionalLights[0].color*sqrt(max(toSun.y,0.))*mix(vec3(dot(sand,vec3(.35,.45,.2))),sand,.35)*(.75-.45*vOut.y)*.85*BRDF_Lambert(material.diffuseColor);\n#endif")
      .replace("#include <opaque_fragment>", "outgoingLight=seenFar(outgoingLight,vAt,cameraPosition);\n#include <opaque_fragment>");
  }; m.customProgramCacheKey = () => "walk-rock"; return m;
};
