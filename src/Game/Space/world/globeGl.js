/*! Open Historia — a world turning green, seen from space © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// "visible terraforming" (HazePURPLEx, 2026-12-26). One ball, drawn a point at a time by the graphics card from the maps of worldMaps.js and four numbers:
// air, warmth, water and life. Water stands wherever the ground is lower than the sea, so the lowest fills first; ice, green, cloud, the blue of the rim
// and the ice at the poles all follow from the numbers. The recipe is docs/integration/space-age/look/globe.c, that of the film he was shown.
// createGlobe(canvas) throws where there is no WebGL 2; worldSkin.js draws the same world without it.
import { lissOpen } from "../../../runtime/space/madeSwitch.js";
import { oddParts } from "./exoticGl.js";
import { growsOf } from "./worldLook.js";

export const NOISE = `
uniform highp int still;
float hs(ivec3 p){uint n=uint(p.x)*374761393u+uint(p.y)*668265263u+uint(p.z)*2246822519u;n=(n^(n>>13))*1274126177u;return float((n^(n>>16))&0xffffffu)/16777216.;}
float n3(vec3 p){ivec3 i=ivec3(floor(p));vec3 f=fract(p);f=f*f*f*(f*(f*6.-15.)+10.);
return mix(mix(mix(hs(i),hs(i+ivec3(1,0,0)),f.x),mix(hs(i+ivec3(0,1,0)),hs(i+ivec3(1,1,0)),f.x),f.y),mix(mix(hs(i+ivec3(0,0,1)),hs(i+ivec3(1,0,1)),f.x),mix(hs(i+ivec3(0,1,1)),hs(i+ivec3(1,1,1)),f.x),f.y),f.z);}
float fbm(vec3 p,int o){float s=0.,a=.5,t=0.;for(int i=0;i<o+still;i++){s+=a*n3(p);t+=a;a*=.5;p=vec3(p.x*1.6+p.y*1.2+7.1,-p.x*1.2+p.y*1.6+3.3,p.z*2.01+1.7);}return s/t;}`;
// (A made world's map is a coarse one: with this its lakes of lava get ragged shores, dark rafts of crust that float on them, thin rivers round about, and they throw their light on the land beside them. Until the Liss are open they are plain: runtime/space/madeSwitch.js.)
const LAKES = `if(grain>0.){float halo=(1.-textureLod(base,vec2(uv.x,v)+(vec2(n2,fbm(wp*9.,3))-.5)*vec2(.05,.09),4.7).a)*1.275;if(halo+glow>.004&&own.b<own.r+.02){int few=R>700.?5:R>260.?4:3;float rough=fbm(wp*26.+5.,few)-.5,web=1.-abs(fbm(wp*13.+n2*.30,few)*2.-1.),lake=st(.24,.52,glow+rough*.95*st(0.,.22,glow)),raft=st(.46,.62,fbm(wp*38.+9.,few))*.72,run=st(.925,.985,web)*st(.008,.10,halo)*st(.34,.54,n2+(n1-.5)*.4)*.78;
      float t=max(lake*(1.-raft*st(1.1,.5,glow+rough*.5)),run);o+=(col*1.8+.006)*vec3(1.,.22,.04)*(halo*11.+st(0.,.5,glow)*1.4);o+=vec3(1.,.13,.012)*t*1.1+vec3(1.,.42,.07)*t*t*1.1+vec3(.6,.5,.22)*t*t*t*t*n1*1.3;glow=0.;}}`;
const fragmentOf = (odd) => `#version 300 es
precision highp float;precision highp int;
uniform sampler2D heights,rivers,clouds,base,lamps;uniform float lamped;uniform vec2 size,middle;uniform float R,lon,tilt,air,warm,wat,life,drift,sea,merc,veil,torn,iced,roof,mud,brine;uniform vec3 veilColour,seaTint,grows[4],tinge,paint;uniform float grain,frost,even;uniform vec4 pits[16];uniform int pitCount;uniform vec3 before;uniform vec4 towns[8];uniform int townCount;out vec4 done;
const float PI=3.14159265,EYE=1e9;uniform vec3 SUN;
#define st(a,b,v) smoothstep(a,b,v)
${NOISE}
float down(float a,float b,float v){return 1.-smoothstep(b,a,v);}
vec3 lin(vec3 c){return mix(c/12.92,pow((c+.055)/1.055,vec3(2.4)),step(.04045,c));}
vec3 hex(int h){return lin(vec3(float((h>>16)&255),float((h>>8)&255),float(h&255))/255.);}vec3 aired(vec3 c){return grows[0].g>0.?vec3(dot(c,vec3(.3,.45,.35)))*pow(tinge,vec3(4.)):c;}vec3 grows_(int n,int h){return grows[n].g>0.?grows[n]:hex(h);}
vec3 tone(vec3 c){c=max(c,0.)*.8;c=c*(2.51*c+.03)/(c*(2.43*c+.59)+.14);c=clamp(c,0.,1.);return mix(c*12.92,1.055*pow(c,vec3(1./2.4))-.055,step(.0031308,c));}
${odd.head}
float high(vec2 p){vec3 t=textureLod(heights,p,0.).rgb*255.;return -8000.+8.*(t.r*16.+t.g/17.);}
void main(){
  vec2 p=(gl_FragCoord.xy-middle)/R;float r2=dot(p,p),r=sqrt(r2);if(before.z>0.&&length(p-before.xy)<before.z){done=vec4(0.);return;}float bl=st(.12,.62,air);
  vec3 tau=mix(vec3(.085,.05,.028),vec3(.0272,.0612,.1564),bl)*pow(air,.45)*1.05+.02,sky=mix(vec3(.80,.46,.27),vec3(.30,.52,1.),bl);
  tau=mix(tau,veilColour*.12,veil);sky=mix(sky,veilColour,veil);
  vec3 o=vec3(0.);float whole=0.;
  if(r<1.){
    float ct=cos(tilt),sn=sin(tilt),z=sqrt(1.-r2);vec3 n=vec3(p,z);float y1=p.y*ct+z*sn,z1=-p.y*sn+z*ct,la=asin(clamp(y1,-1.,1.)),turn=atan(p.x,z1),lo=turn+lon,cla=max(.08,cos(la)),lad=degrees(la);
    vec2 uv=vec2(lo/(2.*PI)+.5,.5-la/PI);vec3 wp=vec3(cos(la)*cos(lo),y1,cos(la)*sin(lo));
    vec2 e=1./vec2(textureSize(heights,0));float hh=high(uv),wide_=fwidth(hh),dx=high(uv+vec2(e.x/cla,0.))-high(uv-vec2(e.x/cla,0.)),dy=high(uv-vec2(0.,e.y))-high(uv+vec2(0.,e.y));
    // (Coarser maps are stretched over more ground: their slopes are as steep all the same.)
    float fine=2048.*e.x;dx/=fine;dy/=fine;
    float n1=fbm(wp*60.,4),n2=fbm(vec3(wp.x*14.+9.,wp.y*14.,wp.z*14.+2.),4),lk=textureLod(heights,uv,0.).b*2550.;vec2 rw=textureLod(rivers,uv,0.).rg;float rv=rw.x,ws=rw.y;
    float lkOn=st(.30,.65,wat);bool isSea=hh<sea,isLake=!isSea&&lkOn>.02&&lk>mix(1700.,430.,lkOn);
    float temp=mix(-52.,15.,warm)+30.*(cos(la)*cos(la)-.45)-(isSea?0.:max(0.,(hh+2000.)/1000.)*3.4*st(.1,.8,air))+(n2-.5)*9.;
    // The ground, and how it comes to life.
    float v=merc>.5?clamp(.5-log(tan(PI/4.+clamp(la,-1.4748,1.4748)/2.))/(2.*PI),.0003,.9997):uv.y;/* (Seen small, as fine as there are points to show it: rivers of lava broke up into squares.) */vec4 own=textureLod(base,vec2(uv.x,v),max(0.,log2(float(textureSize(base,0).x)/(2.*PI*R*max(z,.25)))));vec3 col=lin(own.rgb)*paint*vec3(.92,.98,1.06);col=mix(col,grows[0],even);float glow=(1.-own.a)*1.275*mix(1.,veil,torn),cold=iced*(1.-torn*min(1.,veil*1.05));
    // (A made world's map is a coarse one: close to, its ground has a grain of its own.)
    if(grain>0.)col*=1.+grain*((fbm(wp*140.,4)-.5)*1.1+(n1-.5)*.7);
    float moist=clamp(ws*1.5+.44*(n2-.5)+.10*wat+.62*mud,0.,1.);col*=mix(1.,.66,st(.25,.8,moist)*st(.2,.6,wat));
    float ok=st(-7.,6.,temp)*st(.05,.42,moist+life*.33+(n1-.5)*.35)*down(9000.,3500.,hh),grow=st(0.,1.,life*1.45+(n2-.5)*.55-(1.-moist)*.95)*ok;
    vec3 grass=mix(grows_(1,0x8c8a4c),grows_(1,0x6f8443),n2),g=mix(grows_(0,0x85703f),grass,st(.12,.45,grow+(n1-.5)*.3));g=mix(g,mix(grows_(2,0x37562f),grows_(2,0x28482a),st(14.,26.,temp)),st(.42,.80,grow*mix(.7,1.15,moist)+(n1-.5)*.55));
    col=mix(col,g*(.75+.5*n1),st(0.,.42,grow));
    if(rv>0.&&lkOn>0.)col=mix(col,vec3(.03,.11,.15),st(.10,.6,rv)*lkOn*.85*st(-10.,-2.,temp));
    float snow=down(-9.,-20.,temp+(n1-.5)*14.+(n2-.5)*10.)*st(.10,.32,air)*st(.08,.30,wat)*mix(.65,1.,down(-14.,-26.,temp));col=mix(col,vec3(.84,.89,.94),snow*.94*cold);
    // (From the first year there is something to see: frost creeps out from the poles as soon as there is air to carry it, and thaws with the warmth.)
    float edge=84.-44.*pow(clamp((air-.01)/.15,0.,1.),.6);col=mix(col,vec3(.80,.85,.90),st(edge,edge+11.,abs(lad)+(n2-.5)*16.+(n1-.5)*9.)*.78*down(2.,-14.,temp)*st(.008,.02,air)*cold);
    // (Without its star all of it is under frost, thinnest where the ground is steep.)
    if(frost>0.)col=mix(col,mix(vec3(.60,.71,.80),vec3(.86,.91,.95),n1),frost*(.90-.45*st(.35,.75,n2)-.5*min(1.,abs(dx+dy)/2600.)));
    float ex=5.5,shine=0.;
    vec3 dry_=mix(col,grows_(3,0xc9b083),.55*step(.15,wat));if(isSea||isLake){float d=isSea?sea-hh:lk;vec3 wc=mix(mix(hex(0x3c9a9e),hex(0x0f5478),st(20.,520.,d)),hex(0x062a4e),st(420.,2600.,d))*seaTint*(.86+.28*n2);float ice=down(-5.,-13.,temp+(n1-.5)*13.)*iced;col=mix(wc,mix(vec3(.62,.76,.84),vec3(.88,.92,.95),n1),ice);shine=1.-ice;ex=.12+ice*.8;if(brine>.5){float in_=st(0.,clamp(wide_*1.6,45.,90.),d);col=mix(dry_,col,in_);shine*=in_;}}
    else if(hh<sea+110.&&wat>.15)col=mix(col,grows_(3,0xc9b083),.55*(1.-(hh-sea)/110.));
    float cap=mix(80.5,84.5,warm)+(n2-.5)*7.,k=st(cap,cap+1.6,abs(lad));col=mix(col,vec3(.88,.91,.94),k*(1.-.9*st(.55,.95,warm)-.1*step(.995,warm))*cold);
    ${odd.ground}
    vec3 east=vec3(cos(turn),0.,-sin(turn)),n0=vec3(-sin(la)*sin(turn),cos(la),-sin(la)*cos(turn)),north=vec3(n0.x,n0.y*ct-n0.z*sn,n0.y*sn+n0.z*ct),e2=vec3(east.x,-east.z*sn,east.z*ct);
    // Where a mountain of metal struck (weapons/onMap.js, craters): a dark floor, a bright rim, and rays of dust far over the ground round it.
    vec2 dent=vec2(0.);for(int i=0;i<pitCount;i++){vec3 t=wp-pits[i].xyz;float d=length(t)/pits[i].w;if(d<3.4){vec2 to=vec2(dot(t,vec3(-sin(lo),0.,cos(lo))),dot(t,vec3(-sin(la)*cos(lo),cos(la),-sin(la)*sin(lo))))/max(length(t),1e-5);float a=atan(to.y,to.x),rough=fbm(wp*34./pits[i].w*.12,4)-.5,k=d+rough*.22,ray=st(.52,.8,fbm(vec3(to*4.2,pits[i].x*9.),3)+.1*sin(a*11.))*down(3.3,1.,d)*st(.95,1.15,k);
      col=mix(col,col*.34+vec3(.018,.014,.012),down(.92,.7,k)*(isSea?.0:1.));col=mix(col,vec3(.52,.47,.42)*(.8+n1*.5),(isSea?.0:1.)*(st(.74,.9,k)*down(1.2,.98,k)*.62+ray*.5));dent+=to*(st(.55,.86,k)*down(1.,.9,k)*.95-st(.92,1.02,k)*down(1.45,1.05,k)*.6-.5*down(.12,.02,abs(d-.1))*(isSea?.0:1.));}}
    vec3 nn=normalize(n-e2*(dx*ex/26800.+dent.x)-north*(dy*ex/26800.+dent.y));float mu=dot(n,SUN),ml=dot(nn,SUN);
    // Cloud, and its shadow.
    float cover=st(.10,.85,air)*st(.05,.55,wat),th=mix(.80,.535,cover);vec2 cu=uv+vec2(drift,0.);float cd=textureLod(clouds,cu,0.).r+(n1-.5)*.05,k1=st(th,th+.13,cd)*mix(.55,.97,cover),k2=st(.60,.80,textureLod(clouds,uv+vec2(drift*1.6+.3,0.),0.).g)*.40*st(.01,.42,air)*(1.-torn*min(1.,veil*4.)),shd=st(th,th+.13,textureLod(clouds,cu-vec2(.0035/cla,.0025),0.).r)*.55*cover;
    float dl=st(-.06,.28,mu);vec3 li=exp(-tau/(max(mu,0.)+.10))*1.25;
    o=col*(li*max(0.,ml)*st(-.05,.1,mu)*(1.-shd)+sky*(.012+.055*air)*dl);
    if(shine>0.){vec3 hv=normalize(SUN+vec3(0.,0.,1.)),wn=normalize(n+vec3((n1-.5)*.05,(n2-.5)*.05,0.));float q=max(0.,dot(wn,hv)),s=pow(q,260.)*.85+pow(q,26.)*.05;o+=li*s*shine*(1.-shd)*(1.-k1)*st(0.,.15,mu)+sky*pow(1.-z,4.)*.12*dl*shine*air;}
    vec3 cw=li*.80*st(-.10,.75,mu+(cd-.62)*.8)*mix(.72,1.,st(th,th+.3,cd))+sky*.06*dl;cw*=grows[0].g>0.&&wat<.01?pow(tinge,vec3(3.))*.3:tinge;o=mix(o,cw,k1);o=mix(o,cw,k2*(1.-k1));
    ${odd.light}
    // Ground that is hot enough to shine by itself, brightest where it is thinnest.
    ${lissOpen() ? LAKES : ""}
    if(glow>.004)o+=(own.b>own.r?vec3(.012,.10,.17)*(.3+1.1*n1):mix(vec3(1.,.12,.01),vec3(1.,.62,.2),glow*(.55+.9*n1)))*pow(glow,1.4)*(.55+1.1*n1)*2.4*(1.-k1*.7);
    // A world that hides under its own cloud until it has cooled.
    if(veil>0.){float w=textureLod(clouds,torn>0.?vec2(uv.x+drift*8.,uv.y):vec2(uv.x+drift*2.,uv.y*.8+.1),0.).g;
      // (Torn: long streaks of it with gaps between, thick in the middle and thin at the edges, and a little haze everywhere.)
      float w2=w+(n1-.5)*.10,thick=st(.42,.92,w2),lean=torn>0.?w-textureLod(clouds,vec2(uv.x+drift*8.-.004/cla,uv.y-.004),0.).g:0.;o=mix(o,veilColour*mix(.72+.5*w,.30+.52*thick+.14*(n1-.5)+clamp(lean*1.6,-.16,.2),torn)*mix(li,vec3(dot(li,vec3(.34))),torn)*(max(0.,mu)*.85+torn*.02),veil*mix(1.,.05+.85*thick,torn));}
    // A roof with a sky under it, for one too small to hold its air.
    if(roof>0.){vec2 c=vec2(lad/7.5,degrees(lo)*cla/7.5);float line=1.-min(st(0.,.05,abs(fract(c.x)-.5)*2.),st(0.,.05,abs(fract(c.y+floor(c.x)*.5)-.5)*2.));o+=vec3(.55,.68,.8)*line*roof*.10*max(0.,mu);}
    // The Earth after dark: its ground by the light of the stars, and its towns as they are seen from up there.
    float dark=down(.10,-.10,mu);if(lamped>0.&&dark>0.){float t=textureLod(lamps,uv,max(0.,log2(4096./(2.*PI*R*max(z,.1))))).r;o+=(mix(vec3(dot(col,vec3(.3,.5,.2)))*vec3(.050,.066,.095),vec3(.0024,.0054,.0125),isSea?1.:0.)+vec3(1.,.55,.20)*pow(t,1.35)*5.*(1.-k1*.75))*dark;}
    // The lights of his towns, after dark.
    if(dark>0.){float lights=0.;for(int i=0;i<townCount;i++){float d=distance(wp,towns[i].xyz)/towns[i].w;if(d<1.)lights+=pow(1.-d,1.4)*(hs(ivec3(floor(wp*560.)))>.5?1.:.16)*st(.30,.62,fbm(wp*70.,3)+.35*(1.-d));}if(!isSea||isLake)o+=vec3(1.,.62,.26)*min(1.,lights)*dark*1.1*(1.-k1*.8);}
    // The air over it.
    float pv=1./(z+.11)-.55;vec3 ti=mix(tau,vec3(tau.y*.9,tau.y,tau.z*.62),bl),ab=1.-exp(-ti*pv*.40),sl=mix(vec3(1.25,.42,.16),vec3(1.1),st(-.06,.34,mu));
    o=o*(1.-ab)+aired(ab*mix(sky,vec3(.62,.78,1.),.55*bl*(1.-veil)))*sl*st(-.18,.50,mu)*.85;
    whole=1.;/* (Its last points go over into the air that begins there, and not into black: that was a dotted line all round it.) */float side=dot(p,SUN.xy)/r;o=mix(aired((1.-exp(-tau*8.))*sky)*mix(vec3(1.25,.42,.16),vec3(1.1),st(-.30,.10,side))*st(-.45,.45,side)*.95,o,clamp((1.-r)*R+.2,0.,1.));
  }else{float hgt=r-1.;if(hgt<.13){float mu=dot(p,SUN.xy)/r,d=exp(-hgt/.0085)*.9+exp(-hgt/.022)*.10;vec3 ab=1.-exp(-tau*8.*d),sl=mix(vec3(1.25,.42,.16),vec3(1.1),st(-.30,.10,mu));o=aired(ab*sky)*sl*st(-.45,.45,mu)*.95*(1.-st(.08,.13,hgt));}}
  ${odd.end}
  vec3 c=tone(o);done=vec4(c,max(whole*clamp((1.-r)*R+.5,0.,1.),max(c.r,max(c.g,c.b))));
}`;
const VERTEX = "#version 300 es\nin vec2 at;void main(){gl_Position=vec4(at,0.,1.);}";
const PLAIN = ["R", "lon", "tilt", "air", "warm", "wat", "life", "drift", "sea", "merc", "veil", "torn", "iced", "roof", "grain", "frost", "mud", "brine", "even"];

const LIT = [-.62, .34, .71].map((v) => v / Math.hypot(.62, .34, .71));

export const createGlobe = (canvas) => {
  const gl = canvas.getContext("webgl2", { alpha: true, premultipliedAlpha: true, antialias: false, powerPreference: "high-performance" }); if (!gl) throw new Error("no WebGL 2");
  const made = (type, text) => { const one = gl.createShader(type); gl.shaderSource(one, text); gl.compileShader(one); return one; };
  const vertex = made(gl.VERTEX_SHADER, VERTEX), MAPS = ["heights", "rivers", "clouds", "base"]; gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  // (Asked for first and used later: whoever asks how it went, or draws with it, before the graphics card has it ready makes the whole game wait. `ready` below says when that is.)
  const beside = gl.getExtension("KHR_parallel_shader_compile"), begun = new Map(), begin = (odd) => { if (!begun.has(odd)) { const parts = oddParts(odd), program = gl.createProgram(), own = made(gl.FRAGMENT_SHADER, fragmentOf(parts)); gl.attachShader(program, vertex); gl.attachShader(program, own); gl.bindAttribLocation(program, 0, "at"); gl.linkProgram(program); begun.set(odd, { parts, program, own }); } return begun.get(odd); };
  const programOf = (odd) => {
    const { parts, program, own } = begin(odd); if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(program) || gl.getShaderInfoLog(own) || "a shader failed");
    gl.useProgram(program); [...MAPS, "lamps", "bands"].forEach((name, n) => gl.uniform1i(gl.getUniformLocation(program, name), n));
    return { program, reach: parts.reach, spot: Object.fromEntries([...PLAIN, "size", "middle", "SUN", "before", "veilColour", "seaTint", "grows", "tinge", "paint", "towns", "townCount", "pits", "pitCount", "lamped"].map((name) => [name, gl.getUniformLocation(program, name)])) };
  };
  // (One for every world, and one more for each exotic kind once one of it is looked at: exoticGl.js.)
  const programs = new Map(); begin(0); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  let merc = 0, lamps = null, bands = null; const worn = [];
  return {
    // Whether a world of that kind can be drawn at once.
    ready: (odd = 0) => programs.has(odd) || !beside || Boolean(gl.getProgramParameter(begin(odd).program, beside.COMPLETION_STATUS_KHR)),
    // The maps of one world (worldMaps.js).
    wear: (maps) => {
      MAPS.forEach((name, n) => {
        const { w, h, data } = maps[name]; gl.activeTexture(gl.TEXTURE0 + n); if (worn[n]) gl.deleteTexture(worn[n]); worn[n] = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, worn[n]); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(data.buffer, data.byteOffset, data.byteLength));
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); if (name === "base") gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, name === "base" ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      });
      merc = maps.base.merc ? 1 : 0;
      // (Only the Earth is lit all over: zoom/earthMaps.js `lights`.)
      if (lamps) gl.deleteTexture(lamps); lamps = null; if (bands) gl.deleteTexture(bands); bands = null;
      // (And only the world of glass has a line of colours: glassGl.js.)
      if (maps.bands) { const { w, h, data } = maps.bands; gl.activeTexture(gl.TEXTURE0 + MAPS.length + 1); bands = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, bands); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(data.buffer, data.byteOffset, data.byteLength)); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); }
      if (maps.lights) {
        const { w, h, data } = maps.lights; gl.activeTexture(gl.TEXTURE0 + MAPS.length); lamps = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, lamps); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1); gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, w, h, 0, gl.RED, gl.UNSIGNED_BYTE, data); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 4); gl.generateMipmap(gl.TEXTURE_2D);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      }
    },
    // One picture. `look`: { R, x, y (in points of the canvas, y up), lon, tilt (radians), bars, sea, drift, veil, veilColour, roof, seaTint (its water against ours), grain (0 to 1), towns: [[x, y, z, size]], pits: the same, of craters, before: [x, y, r], a ball that stands before it, in its own radii, odd: which exotic kind (exotic.js), if any }.
    draw: (look) => {
      const { width, height } = canvas, { bars, towns = [], pits = [] } = look, all = { ...look, air: bars.air, warm: bars.warmth, wat: bars.water, life: bars.life, frost: bars.frost, merc };
      const odd = look.odd || 0; if (!programs.has(odd)) programs.set(odd, programOf(odd)); const { program, spot, reach: far } = programs.get(odd); gl.useProgram(program);
      gl.viewport(0, 0, width, height); gl.uniform3fv(spot.SUN, look.sun || LIT); gl.uniform3fv(spot.before, look.before || [0, 0, 0]);
      const reach = look.R * far + 2; gl.disable(gl.SCISSOR_TEST); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.enable(gl.SCISSOR_TEST); gl.scissor(Math.max(0, Math.floor(look.x - reach)), Math.max(0, Math.floor(look.y - reach)), Math.ceil(reach * 2) + 2, Math.ceil(reach * 2) + 2);
      for (const name of PLAIN) gl.uniform1f(spot[name], all[name] || 0); gl.uniform1f(spot.lamped, lamps ? 1 : 0);
      gl.uniform2f(spot.size, width, height); gl.uniform2f(spot.middle, look.x, look.y); gl.uniform3fv(spot.veilColour, look.veilColour || [0, 0, 0]); gl.uniform3fv(spot.seaTint, look.seaTint || [1, 1, 1]); gl.uniform3fv(spot.grows, growsOf(look.grows)); gl.uniform3fv(spot.tinge, look.tinge || [1, 1, 1]); gl.uniform3fv(spot.paint, look.paint || [1, 1, 1]);
      const few = towns.slice(0, 8), flat = new Float32Array(32); few.forEach((one, n) => flat.set(one, n * 4)); gl.uniform4fv(spot.towns, flat); gl.uniform1i(spot.townCount, few.length); const struck = pits.slice(0, 16), dug = new Float32Array(64); struck.forEach((one, n) => dug.set(one, n * 4)); gl.uniform4fv(spot.pits, dug); gl.uniform1i(spot.pitCount, struck.length); gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
    destroy: () => gl.getExtension("WEBGL_lose_context")?.loseContext(),
  };
};
