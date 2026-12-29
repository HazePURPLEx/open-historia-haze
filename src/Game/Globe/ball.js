/*! Open Historia — a world as a ball under the map © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The ground, sea, clouds and air of the Globe, on a canvas under the map's own. For each point of the screen the shader works out which place of the ball is there, by the
// same sums as PoliticalMap/onBall.js, and looks its colour up in the world's pictures (`look`: earth.js) and in the countries as the map has just painted them flat
// (`wear`). The way of Space/fly/earth.js: its air is added up along the line of sight. The sun stands over his shoulder, wherever he turns it, so that what he looks at is in daylight.
import { EARTH_KM, latOf, lngOf } from "../PoliticalMap/geometry.js";
import { aim, sizeOf, spotOn } from "../PoliticalMap/onBall.js";

const PIECES = 24, POINTS = 1024, LEVELS = 4, AT_ONCE = 5, FADE_MS = 260;
// The pieces are fetched from this near, in pixels to a radius of the ball: further off the picture of the whole world is as sharp as the screen.
const PIECES_FROM = 1500;
const VERTEX = "#version 300 es\nvoid main(){vec2 p=vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.);gl_Position=vec4(p,0.,1.);}";
const FRAGMENT = `#version 300 es
precision highp float;precision highp sampler2D;precision highp sampler2DArray;
uniform sampler2D world,sky,index,worn;uniform sampler2DArray pieces;uniform float fade[${PIECES}];
uniform vec2 screen;uniform vec2 middle;uniform float lens,far,lng,cover,near;uniform vec3 sun,air;uniform vec4 box;uniform float has,round_;out vec4 seen;
const float PI=3.14159265,H=.00125,AIR=1.0125;
float dice(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
vec3 through(float mu,float deep){return exp(-air*vec3(1.35,1.05,1.)*deep*.16/(max(mu,0.)+.06))*smoothstep(-.09,.06,mu);}
// (Clouds, water and lights lie one above the other in one picture: a third of it each, kept off each other's edges.)
float third(vec2 uv,float n,float level){float edge=.5*exp2(level)/2048.;return textureLod(sky,vec2(uv.x,(n+clamp(uv.y,edge,1.-edge))/3.),level).r;}
vec3 dice3(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.xxy+p.yxx)*p.zyx);}
// (The stars of the skies on foot: Space/walk/heavensOn.js.)
vec3 starry(vec3 w,float many,float part,float bright,float pix){vec3 a=abs(w);float f;vec2 u;if(a.x>a.y&&a.x>a.z){f=w.x>0.?0.:1.;u=w.yz/a.x;}else if(a.y>a.z){f=w.y>0.?2.:3.;u=w.xz/a.y;}else{f=w.z>0.?4.:5.;u=w.xy/a.z;}
vec2 g=(u*.5+.5)*many,i=floor(g);vec3 d=dice3(vec3(i,f*17.+many));if(d.x>part)return vec3(0.);vec3 e=dice3(vec3(i.yx+3.,f*31.+many));vec2 q=((i+.12+.76*e.xy)/many)*2.-1.;vec3 s;float o=mod(f,2.)<.5?1.:-1.;if(f<1.5)s=vec3(o,q);else if(f<3.5)s=vec3(q.x,o,q.y);else s=vec3(q,o);
float l=length(normalize(s)-w),big=max(pix*.80,.00042),power=bright*(.10+pow(d.y,9.)*2.6)*min(1.,.00000060/(pix*pix)+.35);vec3 tint=e.z<.12?vec3(1.,.70,.48):e.z<.35?vec3(1.,.90,.76):e.z<.75?vec3(1.):vec3(.76,.86,1.);return tint*power*(exp(-l*l/(big*big))+.05*pow(d.y,12.)*exp(-l/(big*3.2)));}
vec3 stars(vec3 d){float pix=1./lens;return .42*(starry(d,20.,.34,1.5,pix)+starry(d,62.,.30,.50,pix)+starry(d,150.,.26,.20,pix));}
void main(){
  vec2 at=vec2(gl_FragCoord.x-screen.x*.5,gl_FragCoord.y-screen.y*.5)/lens;vec3 d=normalize(vec3(at,-1.)),eye=vec3(0.,0.,far),o=vec3(0.);
  float b=dot(eye,d),in_=b*b-(far*far-AIR*AIR),hit=b*b-(far*far-1.);vec3 out_=vec3(d.x,d.y*middle.y+d.z*middle.x,d.z*middle.y-d.y*middle.x);
  float ca=cos(lng),sa=sin(lng);vec3 dark_=vec3(.0006,.0010,.0020),sky_=stars(vec3(out_.x*ca+out_.z*sa,out_.y,out_.z*ca-out_.x*sa))+dark_;
  if(in_<0.||b>0.){seen=vec4(pow(sky_,vec3(.4545)),1.);return;}
  float from=max(0.,-b-sqrt(in_)),to=-b+sqrt(in_);bool meets=hit>0.;vec4 land=vec4(0.);float day=1.;
  if(meets){
    vec2 a=at;float all=1.+dot(a,a),t=(far-sqrt(max(0.,far*far-all*(far*far-1.))))/all;to=t*sqrt(all);
    vec3 n=vec3(t*a.x,t*a.y,far-t);float high=n.y*middle.y+n.z*middle.x,turn=atan(n.x,n.z*middle.y-n.y*middle.x),lat=asin(clamp(high,-1.,1.));
    vec2 uv=vec2((turn+lng)/(2.*PI)+.5,.5-lat/PI);float slant=max(.04,dot(n,-d)),foot=to/lens/sqrt(slant),level=max(0.,log2(foot*8192./(2.*PI)));
    vec3 g=textureLod(world,uv,level).rgb;float water=smoothstep(.35,.65,third(uv,1.,max(0.,level-1.)));
    if(near>0.){vec2 p=vec2(fract(uv.x)*32.,uv.y*16.);float layer=floor(texelFetch(index,ivec2(p),0).r*255.+.5);if(layer<${PIECES}.){vec3 fine=textureLod(pieces,vec3(fract(p),layer),max(0.,log2(foot*32768./(2.*PI)))).rgb;g=mix(g,fine,fade[int(layer)]*near);}}
    // (The sea from near: evened out over sea alone, or the squares its picture was packed in show.)
    if(near>0.&&water>.02){vec4 sea=vec4(0.);for(float i=0.;i<16.;i+=1.){float r=9.*sqrt((i+.5)/16.),w=i*2.39996;vec2 q=uv+r*vec2(cos(w),sin(w))/vec2(8192.,4096.);sea+=vec4(textureLod(world,q,1.5).rgb,1.)*max(.0001,third(q,1.,0.)-.4)*exp(-r*r/50.);}g=mix(g,sea.rgb/sea.a,water*near);}
    float mu=dot(n,sun);vec3 own=g*g*1.55;{float l=dot(own,vec3(.3,.55,.15));own*=1./(1.+max(0.,l-.22)*1.5);}own=mix(own,own*vec3(1.06,1.,.86),(1.-water)*.6);
    vec3 light=through(mu,1.)*1.6,up=vec3(.05,.1,.2)*smoothstep(-.12,.5,mu)+vec3(.010,.014,.024);
    float cloud=cover>0.?third(uv,0.,max(0.,level-1.))*cover:0.,shade=cover>0.?third(uv+vec2(-.0011,-.0014),0.,max(0.,level-.4))*cover:0.;
    o=own*(light*max(0.,mu)*(1.-.55*shade)+up*1.1);
    vec3 half_=normalize(sun-d);float sp=pow(max(0.,dot(n,half_)),110.);o+=light*sp*water*.045*(1.-.85*near)*(1.-shade)*smoothstep(0.,.15,mu);o+=vec3(.03,.07,.15)*pow(1.-slant,4.)*water*smoothstep(-.05,.3,mu);
    float lump=cover>0.?third(uv+vec2(-.0007,-.0009),0.,max(0.,level-1.))*cover:0.;vec3 white=(light*(.36+.64*smoothstep(-.05,.6,mu))*clamp(.74+(cloud-lump)*1.5,.3,1.15)*smoothstep(-.06,.2,mu)+up*.9)*.5;o=mix(o,white,clamp(cloud,0.,.95));
    float dark=smoothstep(.10,-.10,mu);if(dark>0.){float l=third(uv,2.,max(0.,level-1.)),e=l*l;e=e*1.3+pow(l,6.)*3.;o+=mix(vec3(1.,.50,.17),vec3(1.,.80,.52),smoothstep(.45,.95,l))*e*dark*(1.-cloud*.8);}
    day=smoothstep(-.15,.2,mu);
    if(has>0.){float y=-log(tan(PI*.25+clamp(lat,-1.4835,1.4835)*.5));vec2 q=vec2(turn*box.y+box.x,y*box.w+box.z);if(round_>0.)q.x=fract(q.x);if(q.x>0.&&q.y>0.&&q.x<1.&&q.y<1.&&abs(lat)<1.4835){vec2 S=vec2(textureSize(worn,0));land=textureLod(worn,q,max(0.,log2(foot/max(.05,cos(lat))*box.y*S.x)-.35));}}
  }
  float deep=0.,path=to-from;vec3 sent=vec3(0.);
  for(float i=0.;i<9.;i+=1.){float e=(i+.5)/9.,a=meets?1.-pow(1.-e,2.2):e,da=(meets?2.2*pow(1.-e,1.2):1.)/9.;vec3 p=eye+d*(from+path*a);float r=length(p),thin=exp(-(r-1.)/H),thick=thin*path*da/H*.42;deep+=thick;sent+=through(dot(p,sun)/r,thin)*thick*exp(-air*deep*.05);}
  float mu_=dot(d,sun);vec3 veil=exp(-air*deep*.05);o=o*veil+sent*air*.020*(.75+.75*mu_*mu_)+sent*vec3(1.,.85,.7)*.008*pow(max(0.,mu_),24.)*3.;
  // (Never darker than the dark behind it: its shaded side goes over into space without a ring.)
  if(!meets)o+=(sky_-dark_)*exp(-deep*.12);
  vec3 x=max(o*1.085,0.);x=mix(vec3(dot(x,vec3(.3,.55,.15))),x,1.16);x=max(x,0.);x=clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);x=max(pow(x,vec3(1./2.2)),pow(dark_,vec3(.4545)));
  land*=mix(.45,1.,day);x=x*(1.-land.a)+land.rgb;seen=vec4(x+(dice(vec3(gl_FragCoord.xy,3.))-.5)/255.,1.);
}`;

const pictureOf = async (url, size = null) => { const answer = await fetch(url); if (!answer.ok) throw new Error(`${url}: ${answer.status}`); return createImageBitmap(await answer.blob(), { premultiplyAlpha: "none", colorSpaceConversion: "none", ...size }); };

// `redraw()`: something new has come and the picture is to be drawn again. Null where the computer can't draw it.
export const createBall = (canvas, look, { redraw = () => {}, still = () => false } = {}) => {
  const gl = canvas.getContext("webgl2", { alpha: false, antialias: false, depth: false, powerPreference: "high-performance" });
  if (!gl) return null;
  const made = (kind, source) => { const one = gl.createShader(kind); gl.shaderSource(one, source); gl.compileShader(one); if (!gl.getShaderParameter(one, gl.COMPILE_STATUS) && !gl.isContextLost()) throw new Error(gl.getShaderInfoLog(one)); return one; };
  const program = gl.createProgram();
  gl.attachShader(program, made(gl.VERTEX_SHADER, VERTEX)); gl.attachShader(program, made(gl.FRAGMENT_SHADER, FRAGMENT)); gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
  const own = {}, uniform = (name) => (own[name] ??= gl.getUniformLocation(program, name)), nothing = gl.createVertexArray();
  const texture = (unit, kind, { min = gl.LINEAR, mag = gl.LINEAR, across = gl.CLAMP_TO_EDGE } = {}) => { const one = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(kind, one); gl.texParameteri(kind, gl.TEXTURE_MIN_FILTER, min); gl.texParameteri(kind, gl.TEXTURE_MAG_FILTER, mag); gl.texParameteri(kind, gl.TEXTURE_WRAP_S, across); gl.texParameteri(kind, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); return one; };
  const smooth = gl.LINEAR_MIPMAP_LINEAR, dot = new Uint8Array([3, 9, 18, 255]);
  gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
  const world = texture(0, gl.TEXTURE_2D, { min: smooth, across: gl.REPEAT }); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, dot);
  const sky = texture(1, gl.TEXTURE_2D, { min: smooth, across: gl.REPEAT }); gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, 1, 1, 0, gl.RED, gl.UNSIGNED_BYTE, new Uint8Array(1));
  const index = texture(2, gl.TEXTURE_2D, { min: gl.NEAREST, mag: gl.NEAREST }), where = new Uint8Array(512).fill(255); gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, 32, 16, 0, gl.RED, gl.UNSIGNED_BYTE, where);
  const worn = texture(3, gl.TEXTURE_2D, { min: smooth }); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4));
  let pieces = null, gone = false, box = null;
  // (Memory for the pieces only once he is near enough to need one.)
  const room = () => { if (pieces) return; pieces = texture(4, gl.TEXTURE_2D_ARRAY, { min: smooth }); gl.texStorage3D(gl.TEXTURE_2D_ARRAY, LEVELS, gl.RGB8, POINTS, POINTS, PIECES); };

  const whole = (url, one, unit, inside, format) => pictureOf(url).then(async (picture) => {
    if (gone) return;
    const most = gl.getParameter(gl.MAX_TEXTURE_SIZE), long = Math.max(picture.width, picture.height), fits = long > most ? await createImageBitmap(picture, { resizeWidth: Math.round((picture.width * most) / long), resizeHeight: Math.round((picture.height * most) / long) }) : picture;
    gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, one); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
    gl.texImage2D(gl.TEXTURE_2D, 0, inside, format, gl.UNSIGNED_BYTE, fits); gl.generateMipmap(gl.TEXTURE_2D); picture.close(); redraw();
  }).catch((error) => console.warn("[globe] a picture could not be read", error));
  void whole(look.world, world, 0, gl.RGB8, gl.RGB); void whole(look.sky, sky, 1, gl.R8, gl.RED);

  // The pieces: those on the screen, the nearest to its middle first. One that hasn't been looked at for longest makes room for the next.
  const held = new Map(), asked = new Set(), failed = new Set(), free = Array.from({ length: PIECES }, (_, at) => at), fades = new Float32Array(PIECES);
  let wanted = [], drawn = 0;
  const wantedIn = (view) => {
    const by = new Map();
    for (let a = 0; a <= 20; a += 1) for (let b = 0; b <= 12; b += 1) {
      const px = (view.width * a) / 20, py = (view.height * b) / 12, [x, y] = spotOn(view, px, py);
      if (Math.abs(y) > 1e8) continue;
      const col = Math.min(31, Math.max(0, Math.floor(((lngOf(x) + 180) / 360) * 32))), row = Math.min(15, Math.max(0, Math.floor(((90 - latOf(y)) / 180) * 16))), away = Math.hypot(px - view.width / 2, py - view.height / 2), id = row * 32 + col;
      if (look.pieces[row][col] === "1" && !(by.get(id) <= away)) by.set(id, away);
    }
    return [...by].sort((a, b) => a[1] - b[1]).slice(0, PIECES).map(([id]) => id);
  };
  const fetchNext = () => {
    for (const id of wanted) {
      if (asked.size >= AT_ONCE) return;
      if (held.has(id) || asked.has(id) || failed.has(id)) continue;
      asked.add(id);
      const url = look.piece(id % 32, Math.floor(id / 32));
      pictureOf(url).then(async (picture) => {
        const all = [picture]; for (let level = 1; level < LEVELS; level += 1) all.push(await createImageBitmap(picture, { resizeWidth: POINTS >> level, resizeHeight: POINTS >> level, resizeQuality: "medium" }));
        if (gone) return;
        room();
        let layer = free.pop();
        if (layer === undefined) { const old = [...held].filter(([one]) => !wanted.includes(one)).sort((a, b) => a[1].used - b[1].used)[0]; if (old) { layer = old[1].layer; held.delete(old[0]); where[old[0]] = 255; } }
        if (layer === undefined) return;
        gl.activeTexture(gl.TEXTURE4); gl.bindTexture(gl.TEXTURE_2D_ARRAY, pieces); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
        all.forEach((one, level) => { gl.texSubImage3D(gl.TEXTURE_2D_ARRAY, level, 0, 0, layer, POINTS >> level, POINTS >> level, 1, gl.RGB, gl.UNSIGNED_BYTE, one); one.close(); });
        held.set(id, { layer, used: performance.now(), since: performance.now() }); where[id] = layer;
        gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, index); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, 32, 16, gl.RED, gl.UNSIGNED_BYTE, where);
      }).catch((error) => { failed.add(id); console.warn("[globe] a piece of the ground could not be read", error); }).finally(() => { asked.delete(id); if (!gone) { fetchNext(); redraw(); } });
    }
  };

  // Down from over his left shoulder; the nearer he is, the steeper, so that a country is evenly lit.
  const sunOver = (size) => { const low = Math.max(0, Math.min(1, 1 - Math.log2(size / 700) / 2)), way = [-0.2 - 0.22 * low, 0.26 + 0.12 * low, 0.93 - 0.08 * low], long = Math.hypot(...way); return way.map((one) => one / long); };

  return {
    // What it wears: a canvas the map was painted on, and the flat view it was painted by (from its middle, in kilometres).
    wear: (picture, flat) => {
      gl.activeTexture(gl.TEXTURE3); gl.bindTexture(gl.TEXTURE_2D, worn); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, picture); gl.generateMipmap(gl.TEXTURE_2D);
      box = { x: flat.x, y: flat.y, wide: flat.width / flat.k, high: flat.height / flat.k, round: flat.width / flat.k >= 2 * Math.PI * EARTH_KM - 1 };
    },
    draw: (view) => {
      const wide = Math.round(view.width * view.ratio), high = Math.round(view.height * view.ratio), size = sizeOf(view), { sin, cos, far } = aim(view);
      if (canvas.width !== wide || canvas.height !== high) { canvas.width = wide; canvas.height = high; }
      const now = performance.now(), close = size > PIECES_FROM;
      wanted = close ? wantedIn(view) : [];
      for (const id of wanted) { const one = held.get(id); if (one) one.used = now; }
      fetchNext();
      let coming = false;
      for (const { layer, since } of held.values()) { fades[layer] = still() ? 1 : Math.min(1, (now - since) / FADE_MS); if (fades[layer] < 1) coming = true; }
      gl.viewport(0, 0, wide, high); gl.useProgram(program); gl.bindVertexArray(nothing);
      if (!pieces) room();
      ["world", "sky", "index", "worn", "pieces"].forEach((name, unit) => gl.uniform1i(uniform(name), unit));
      gl.uniform2f(uniform("screen"), wide, high); gl.uniform2f(uniform("middle"), sin, cos); gl.uniform1f(uniform("lens"), aim(view).lens * view.ratio); gl.uniform1f(uniform("far"), far); gl.uniform1f(uniform("lng"), view.x / EARTH_KM);
      gl.uniform1f(uniform("near"), close ? Math.min(1, (size - PIECES_FROM) / 300) : 0); gl.uniform1f(uniform("cover"), 0.6 * Math.max(0, Math.min(1, 1.6 - size / 900)));
      gl.uniform3fv(uniform("sun"), sunOver(size)); gl.uniform3fv(uniform("air"), look.air); gl.uniform1fv(uniform("fade"), fades); gl.uniform1f(uniform("has"), box ? 1 : 0); gl.uniform1f(uniform("round_"), box?.round ? 1 : 0);
      if (box) { const middle = box.x + Math.round((view.x - box.x) / (2 * Math.PI * EARTH_KM)) * 2 * Math.PI * EARTH_KM; gl.uniform4f(uniform("box"), (view.x - middle) / box.wide + 0.5, EARTH_KM / box.wide, 0.5 - box.y / box.high, EARTH_KM / box.high); }
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      drawn += 1;
      if (coming) redraw();
    },
    // (For the tests: how many pictures it has drawn, and whether all it wants has come.)
    state: () => ({ drawn, waiting: asked.size, held: held.size, wanted: wanted.length }),
    destroy: () => { gone = true; for (const one of [world, sky, index, worn, pieces]) gl.deleteTexture(one); gl.deleteProgram(program); gl.getExtension("WEBGL_lose_context")?.loseContext(); },
  };
};
