/*! Open Historia — Berrotur stone, water and fine gold © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import { BackSide, Color, DataTexture, LinearFilter, Mesh, MeshStandardMaterial, RedFormat, ShaderMaterial, SphereGeometry } from "three";

export const surface = { stone: 100, polish: 101, gold: 102, water: 103, leaf: 104, light: 105, paving: 106, screen: 107, record: 108 };
export const grey = "#c2c4be", slate = "#485058", gold = "#d9a250", teal = "#257d76", lamp = "#ffbf68";

// One static map of the warm light cast by the door stones and the ramp ends.
// Heights are measured relative to each shelf so the glow stays down near the paving.
function spill(lamps) {
  const size = 768, data = new Uint8Array(size * size);
  for (const [x, , z] of lamps) {
    const px = size / 2 + x * 4, pz = size / 2 + z * 4;
    for (let i = -22; i <= 22; i++) for (let j = -22; j <= 22; j++) {
      const k = (Math.floor(pz) + i) * size + Math.floor(px) + j;
      data[k] = Math.min(255, data[k] + 230 * Math.exp(-(i * i + j * j) / 86));
    }
  }
  const map = new DataTexture(data, size, size, RedFormat);
  map.minFilter = map.magFilter = LinearFilter;
  map.needsUpdate = true;
  return map;
}

const noise = `
float cell(vec2 p) {
  vec3 q = fract(p.xyx * vec3(.1031,.1030,.0973));
  q += dot(q,q.yzx + 33.33);
  return fract((q.x+q.y)*q.z);
}
float grain(vec2 p) {
  vec2 i=floor(p), f=fract(p);
  f=f*f*(3.-2.*f);
  return mix(mix(cell(i),cell(i+vec2(1,0)),f.x),mix(cell(i+vec2(0,1)),cell(i+1.),f.x),f.y);
}
float veins(vec2 p) {
  return grain(p)*.58+grain(p*2.4)*.25+grain(p*6.8)*.12+grain(p*17.)*.05;
}
`;

const vary = "varying vec3 rock, here; varying vec4 info;";
const finishStone = `
vec2 p=here.xz + here.y*vec2(.56,1.22);
float k=floor(info.x+.5), r=length(here.xz), farAway=length(cameraPosition-here);
float closeUp=1.-smoothstep(20.,80.,farAway);
float bed=veins(p*.48), grit=grain(p*84.)-.5;
vec3 c=rock*(.78+.42*bed+.12*grit*closeUp);
vec3 fire=vec3(1.,.46,.12);
float shine=0., gloss=.64, metal=0.;
if(k==${surface.stone}.) {
  // Gilt fissures follow the grain through walls and roof.
  float vein=abs(veins(p*.33+vec2(bed*.58,.0))-.49);
  float w=min(.04,fwidth(vein));
  c*=.78+.27*smoothstep(.005,.044,vein)+.14*grain(p*5.);
  float fillet=1.-smoothstep(.002,.006+w,vein);
  c=mix(c,vec3(.77,.43,.11),fillet*.88);
  metal=fillet*.46;
} else if(k==${surface.paving}.) {
  // Radial joints, with a stagger between courses of flagstones.
  float course=r/.93, tiles=max(10.,floor(course*.28)*10.);
  vec2 q=vec2(atan(here.z,here.x)*tiles/6.2831853+mod(floor(course),2.)*.5,course);
  vec2 edge=abs(fract(q+.5)-.5);
  float joint=min(edge.x*1.9,edge.y);
  c*=.68+.22*cell(floor(q))+.13*grain(p*6.);
  c*=.52+.48*smoothstep(.004,.021,joint);
  gloss=.45+bed*.28;
} else if(k==${surface.gold}.) {
  metal=.54; gloss=.24+.16*bed;
  c*=1.+grit*.38;
  shine=.036+night*.14;
} else if(k==${surface.light}.) {
  shine=.68+night*2.7;
} else if(k==${surface.screen}.) {
  vec2 q=info.zw*vec2(3.,8.);
  float line=min(abs(fract(q.x+q.y)-.5),abs(fract(q.x-q.y)-.5));
  float wire=(1.-smoothstep(.015,.056,line))*closeUp;
  c=mix(c*.41,vec3(.48,.26,.073),wire);
  shine=(.013+night*.41)*(.16+pow(sin(info.w*3.14159),2.))*(1.-wire)*(.5+.5*bed);
  gloss=.21;
} else if(k==${surface.record}.) {
  vec2 q=info.zw*vec2(3.,9.);
  vec2 f=fract(q);
  float groove=step(.22,cell(floor(q)))*step(.38,f.x)*step(f.x,.63)*step(.13,f.y)*step(f.y,.86);
  c=mix(c,vec3(.78,.48,.18),groove);
  shine=groove*(.25+night);
} else if(k==${surface.water}.) {
  float wave=veins(p*vec2(1.3,5.4));
  vec3 ray=normalize(here-cameraPosition);
  float f=pow(1.-abs(ray.y),3.);
  // Intersect the reflected view with the two circular banks. Their height and
  // the wave slope decide how much of the sky the still water can return.
  if(r<86.) {
    float inner=r<40.?17.:50., outer=inner+13.;
    vec2 across=normalize(ray.xz+vec2(.0001));
    float along=dot(here.xz,across);
    float chord=along*along-r*r;
    bool uphill=along<0. && chord+inner*inner>0.;
    float run=uphill ? -along-sqrt(max(.0,chord+inner*inner)) : sqrt(max(.0,chord+outer*outer))-along;
    float height=run*(abs(ray.y)/max(.001,length(ray.xz))+.095*(wave-.5));
    float line=height-(uphill?2.14:.54);
    float blur=.065+.022*run;
    f*=.16+.84*smoothstep(-blur,blur,line);
    shine+=exp(-abs(line)/blur)*(.23+.63*night);
  }
  c*=.37+.72*wave;
  totalEmissiveRadiance+=mix(vec3(.37,.66,.74),vec3(.056,.13,.16),night)*f*(.45+wave);
  gloss=.19;
} else if(k==${surface.leaf}.) {
  c*=1.22+.72*grain(p*2.);
  totalEmissiveRadiance+=c*(.15-.1*night);
} else if(k==${surface.polish}.) {
  c*=.68+.64*veins(p*vec2(2.,.25)); gloss=.38;
}
float pool=texture2D(spill,here.xz/192.+.5).r;
float above=here.y-1.6*(1.-smoothstep(17.,30.,r))-1.6*(1.-smoothstep(50.,63.,r));
totalEmissiveRadiance+=fire*(shine+night*pool*exp(-.45*abs(above-1.))*c*1.65);
diffuseColor.rgb=c;
roughnessFactor=gloss;
metalnessFactor=metal;
`;

// Meshes are authored in world metres. Keep Three's lighting and shadow calculations.
export function masonry(lamps, night) {
  const map = spill(lamps);
  const material = new MeshStandardMaterial();
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, { night, spill: { value: map } });
    shader.vertexShader = vary + "attribute vec3 tint; attribute vec4 stuff;\n" + shader.vertexShader.replace(
      "#include <begin_vertex>", "#include <begin_vertex>\nrock=tint; here=position; info=stuff;");
    shader.fragmentShader = vary + "uniform float night; uniform sampler2D spill;\n" + noise +
      shader.fragmentShader.replace("#include <emissivemap_fragment>", finishStone);
  };
  material.addEventListener("dispose", () => map.dispose());
  return material;
}

export function heavens(night, sun) {
  const sky = new Mesh(new SphereGeometry(1, 48, 24), new ShaderMaterial({
    side: BackSide, depthWrite: false, depthTest: false,
    uniforms: { night, sun: { value: sun }, haze: { value: new Color("#ffdfad") } },
    vertexShader: `varying vec3 ray;
      void main(){ ray=position; gl_Position=projectionMatrix*vec4(mat3(viewMatrix)*position,1.); }`,
    fragmentShader: `varying vec3 ray; uniform float night; uniform vec3 sun,haze;
      ${noise}
      void main(){
        vec3 d=normalize(ray);
        float h=max(d.y,0.), s=max(dot(d,sun),0.);
        vec3 noon=mix(vec3(.87,1.03,1.),vec3(.055,.31,.42),smoothstep(0.,.69,h));
        vec3 dark=mix(vec3(.052,.091,.115),vec3(.003,.009,.03),smoothstep(0.,.54,h));
        vec2 sky=d.xz/(h+.22);
        vec2 star=sky*142.;
        dark+=step(.995,cell(floor(star)))*(1.-smoothstep(.0,.21,length(fract(star)-.5)))*h*4.;
        vec3 c=mix(noon,dark,night);
        float cloud=smoothstep(.50,.78,veins(sky*vec2(1.8,3.4)))*smoothstep(.01,.32,h);
        c=mix(c,mix(vec3(1.42,1.36,1.2),vec3(.055,.085,.11),night),cloud*.74);
        c+=haze*(pow(s,7.)*.43+pow(s,210.)*2.+smoothstep(.9997,.99992,s)*14.)*(1.-night);
        gl_FragColor=vec4(c,1.);
      }`,
  }));
  sky.frustumCulled = false;
  sky.renderOrder = -1;
  return sky;
}
