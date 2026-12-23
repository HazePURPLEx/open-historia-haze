import { drawCouple, POSES } from "./figures.js";
import { STILLS, drawHands, drawStill } from "./stills.js";
// The room, drawn as light on cloth: a wall with their two shadows, a candle, and silk that moves. No picture files and no people.
// It knows nothing of the game: `room.set({...})` is told what is going on, and draws it.
const QUAD = `#version 300 es
in vec2 p; out vec2 uv; void main(){ uv = p; gl_Position = vec4(p, 0., 1.); }`;
const NOISE = `
float hash(vec2 p){ p = fract(p*vec2(123.34, 456.21)); p += dot(p, p+45.32); return fract(p.x*p.y); }
float noise(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*f*(f*(f*6.-15.)+10.); return mix(mix(hash(i),hash(i+vec2(1,0)),f.x), mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x), f.y)*2.-1.; }
float fbm(vec2 p){ float a=.5, s=0.; for(int i=0;i<4;i++){ s+=a*noise(p); p=mat2(1.6,1.2,-1.2,1.6)*p; a*=.5; } return s; }`;
// 1. How high the cloth is, over the bed: folds, pulled about by what is happening in the middle of it.
const HEIGHT = `#version 300 es
precision highp float; in vec2 uv; out vec4 o; uniform vec2 drag, mid; uniform float mess, tense, wave, amp, seed; ${NOISE}
float ridge(float n){ return 1. - sqrt(n*n + .03); }
void main(){
  vec2 P = vec2(uv.x*2.2, (uv.y*.5+.5)*3.2); vec2 d = P - mid; float r = length(d*vec2(1.,1.1)), f = exp(-r*r*2.2);
  vec2 Q = P - drag*f; vec2 w = vec2(noise(Q*1.3+seed), noise(Q*1.3+19.+seed*.7));
  // Satin lies in long soft folds that run together and swirl, with a few fine creases where it has been pulled.
  float big = fbm(Q*vec2(.8,1.1)+w*.5+seed*.3);
  float u = (Q.y*.86+Q.x*.42)*6.2 + 3.1*w.x + 1.6*big*2., u2 = (Q.x*.9-Q.y*.38)*8.6 + 2.8*w.y + 2.2*big;
  float k1 = .5+.5*noise(Q*.9+31.), k2 = .5+.5*noise(Q*1.4+57.);
  float a = pow(.5+.5*sin(u), 1.7), b = pow(.5+.5*sin(u2), 2.4), c = ridge(noise(Q*vec2(5.2,3.4)+w*2.2+3.));
  float h = big*.30 + a*(.10+.17*k1) + b*(.03+.12*k2)*(.45+.75*mess) + pow(c,3.)*(.012+.055*mess)*(.3+f);
  // Pulled tight, it goes into long creases that run the way it is being pulled.
  float pull = dot(Q,vec2(.94,-.34))*17.+noise(Q*vec2(1.5,.7)+5.)*4.2; h += pow(.5+.5*sin(pull),3.)*tense*.10*exp(-r*r*.9)*(.55+.45*noise(Q*1.9+71.));
  h += sin(r*11.-wave)*exp(-r*2.1)*amp*.05*smoothstep(.04,.42,r);
  h -= f*.16;
  o = vec4(h, 0., 0., 1.);
}`;
// 2. The light on it.
const LIGHT = `#version 300 es
precision highp float; in vec2 uv; out vec4 o;
uniform sampler2D H, S; uniform vec2 res, mid; uniform float t, cam, flick, heat, flare, dawn, sore, flame, shade; ${NOISE}
float ht(vec2 P){ return texture(H, vec2(P.x/2.2, P.y/3.2*2.-1.)*.5+.5).r; }
float hb(vec2 P){ return textureLod(H, vec2(P.x/2.2, P.y/3.2*2.-1.)*.5+.5, 5.).r; }
vec3 aces(vec3 x){ return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.); }
void main(){
  float asp = res.x/res.y, side = min(asp, 1.55); vec2 s = vec2(uv.x*asp, uv.y);
  float hor = mix(-.22, 1.5, cam); float v = hor - s.y;
  vec3 warm = mix(vec3(1.,.56,.24), vec3(1.,.34,.12), heat*.55), col; warm = mix(warm, vec3(1.,.82,.74), sore*.7);
  float power = flick*(1.+heat*.35)*flame; vec3 lamp = warm*power, cool = mix(vec3(.062,.060,.058), vec3(.62,.59,.54), dawn);
  vec2 can = vec2(side*.72+cam*1.1, hor+.34);
  if(v < 0.){
    // The wall, and their shadows on it.
    vec2 w = vec2(s.x, s.y-hor); float d = length((w-vec2(can.x,.42))*vec2(.62,.8));
    float rough = fbm(w*3.)*.10+fbm(w*22.)*.035; float glow = 1./(1.+d*d*3.4);
    vec3 base = vec3(.44,.36,.31)*(1.+rough);
    // Light from one candle: the shadow leans and swells with the flame, sharp at their feet and softer towards their heads.
    vec2 q = (w-vec2(-side*.17, .0))/mix(1.03, 1.13, smoothstep(.8,1.2,asp)); q.x += (flick-1.)*.12*q.y; q *= 1.+(flick-1.)*.06; float soft = .0028+.0040*clamp(q.y,0.,1.2), sh = 0.;
    for(int i=0;i<14;i++){ float n = float(i), rr = sqrt((n+.5)/14.); vec2 k = q+vec2(cos(n*2.4),sin(n*2.4))*rr*soft*1.5; sh += textureLod(S, vec2(k.x/2.4+.5, (k.y+.06)/1.2), 1.).r; }
    sh = sh/14.*shade*smoothstep(-.02,.05,q.y+.03);
    col = base*(lamp*glow*1.25*(1.-sh*.86) + cool*.34);
    col *= .42+.58*smoothstep(0.,.16,-v);
  } else {
    float z = .46/(v+.155); vec2 P = mix(vec2(s.x*(.42+z*.42), z), vec2(s.x*(.66-.06*s.y), .78+s.y*.56+s.y*s.y*.05), smoothstep(.35,1.,cam)); float e = .005;
    float h = ht(P), hx = ht(P+vec2(e,0))-ht(P-vec2(e,0)), hy = ht(P+vec2(0,e))-ht(P-vec2(0,e));
    vec3 N = normalize(vec3(-hx/(2.*e)*.40, -hy/(2.*e)*.40, 1.));
    N.xy += (vec2(noise(P*260.),noise(P*260.+9.)))*.018; N = normalize(N);
    vec3 X = vec3(P, h*.55), L0 = vec3(mix(1.15,.92,cam)*min(side,1.), mix(2.3,1.42,cam), mix(.95,.72,cam)), L = L0-X; float ld = length(L); L /= ld;
    vec3 V = normalize(vec3(-P.x*.5, -.9, .95)), Hh = normalize(L+V);
    float sha = 0.; vec2 dir = normalize(L.xy); float up = L.z/max(length(L.xy),.05); float jt = hash(gl_FragCoord.xy); for(int i=0;i<16;i++){ float k = (float(i)+jt)*.017+.006; sha = max(sha, ((ht(P+dir*k)-h)*.42 - up*k)/(.018+k*.16)); } sha = 1.-smoothstep(0.,1.,sha)*.88;
    float ao = clamp(1.-(hb(P)-h)*2.3, .30, 1.12);
    float dif = pow(max(dot(N,L)*.72+.28, 0.),1.5); vec3 T = normalize(vec3(.92,.38,0.)-N*dot(N,vec3(.92,.38,0.))); float th = dot(T,Hh);
    float sp = pow(max(dot(N,Hh),0.),9.)*.20 + pow(max(dot(N,Hh),0.),34.)*.26 + pow(max(dot(N,Hh),0.),140.)*.16 + pow(sqrt(max(1.-th*th,0.)),60.)*max(dot(N,L),0.)*.20;
    float rim = pow(1.-max(dot(N,V),0.),3.);
    vec3 silk = mix(vec3(.165,.012,.020), vec3(.25,.046,.040), dawn); float fall = 1./(1.+ld*ld*mix(.95,1.15,cam));
    vec3 M = normalize(vec3(-.75,.5,.7)); float md = max(dot(N,M),0.), ms = pow(max(dot(N,normalize(M+V)),0.),26.);
    vec3 lit = lamp*vec3(1.,1.12,1.45); col = silk*(lit*dif*sha*fall*mix(4.4,2.7,cam)) + lit*vec3(1.,.55,.46)*sp*sha*fall*mix(1.4,.86,cam) + silk*lamp*rim*.35 + cool*(silk*md*1.7+vec3(.95,.9,.88)*ms*.16) ;
    col *= ao; col += silk*warm*heat*.35*exp(-dot(P-mid,P-mid)*3.);
    col *= mix(.25+.75*smoothstep(0.,.26,v), 1., cam);
  }
  // The table it stands on, dark wood with the light along its edge.
  { vec2 q = s-vec2(can.x-.19, hor-.215); float on = smoothstep(0.,.003,q.x)*smoothstep(.003,0.,q.y); if(on>0.){ float grain = fbm(vec2(s.x*3.,s.y*46.)); vec3 wood = vec3(.075,.042,.026)*(1.+grain*.5); float edge = smoothstep(-.030,-.004,q.y); float near = 1./(1.+pow((s.x-can.x)*3.2,2.)); vec3 tb = wood*(lamp*(edge*2.6*near+.10)+cool*1.2) + lamp*vec3(1.,.7,.45)*smoothstep(.006,.0,abs(q.y+.004))*near*.35; col = mix(col, tb, on); }
    float topq = smoothstep(.0,.003,q.x-.018)*smoothstep(-.001,.002,q.y)*smoothstep(.030,.026,q.y-(q.x-.018)*.0); vec3 tt = vec3(.10,.055,.033)*(lamp*2.3/(1.+pow((s.x-can.x)*5.,2.))+cool); col = mix(col, tt, topq); }
  // The candle: wax, and a flame that leans with the air.
  { vec2 q = s-can; float bodyw = .046, top = -.115; float wob = noise(vec2(t*2.3,3.))*.012*(1.+heat*2.)+noise(vec2(t*7.,8.))*.004*(1.+heat*3.);
    float m = smoothstep(bodyw,bodyw-.004,abs(q.x))*smoothstep(top+.004,top,q.y)*step(-.538,q.y); float round = sqrt(max(1.-pow(q.x/bodyw,2.),0.));
    vec3 wax = vec3(.86,.72,.55)*(.16+.55*round*flick*flame*exp((q.y-top)*3.2)+cool*.8) + warm*flame*exp((q.y-top)*13.)*.62; col = mix(col, wax, m);
    float wick = smoothstep(.0035,.0015,abs(q.x))*step(top,q.y)*step(q.y,top+.035); col = mix(col, vec3(.02), wick*(1.-flame*.5));
    float H1 = (.150+heat*.075)*(.92+.08*flick)*max(flame,.001); vec2 g = vec2(q.x-wob*pow(max((q.y-top)/H1,0.),1.4)*2., (q.y-top-.012)/H1);
    float wd = .0245*sqrt(clamp(g.y*3.2,0.,1.))*pow(clamp(1.-g.y,0.,1.),.62)*1.35; float fl = smoothstep(wd,wd*.45,abs(g.x))*step(0.,g.y)*step(g.y,1.);
    vec3 fc = mix(vec3(1.,.42,.06), vec3(1.,.90,.62), smoothstep(wd,wd*.15,abs(g.x))*smoothstep(1.,.25,g.y)); fc = mix(vec3(.12,.24,.9), fc, smoothstep(.0,.26,g.y));
    col += fc*fl*2.6*flame; float gd = length(vec2(g.x, q.y-top-.075)); col += lamp*(.020/(gd*gd+.018)*.22+exp(-gd*5.5)*.13);
    float sm = (1.-flame)*smoothstep(.02,.0,abs(q.x-noise(vec2(q.y*4.-t*.5,2.))*.05*max(q.y-top,0.)*4.))*smoothstep(top,top+.05,q.y)*exp(-(q.y-top)*3.2)*step(top,q.y); col += vec3(.5,.55,.6)*sm*.10*shade; }
  col *= 1.+flare*1.6; col += vec3(1.,.50,.20)*flare*(.10+.42*exp(-dot(s,s)*1.5));
  col *= 1.-.42*pow(length(uv*vec2(.78,.82)),2.6);
  col = aces(col*1.12); col = pow(col, vec3(1./2.2)); col += (hash(gl_FragCoord.xy+fract(t)*91.)-.5)*.028; o = vec4(col,1.);
}`;

export function createRoom(canvas) {
  const gl = canvas.getContext("webgl2", { antialias: false, alpha: false, powerPreference: "high-performance" }); if (!gl) return null;
  if (!gl.getExtension("EXT_color_buffer_float") && !gl.getExtension("EXT_color_buffer_half_float")) return null;
  const program = (fs) => { const p = gl.createProgram(); for (const [type, src] of [[gl.VERTEX_SHADER, QUAD], [gl.FRAGMENT_SHADER, fs]]) { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); gl.attachShader(p, s); } gl.bindAttribLocation(p, 0, "p"); gl.linkProgram(p); const u = {}; for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i++) { const a = gl.getActiveUniform(p, i); u[a.name] = gl.getUniformLocation(p, a.name); } return { p, u }; };
  const A = program(HEIGHT), B = program(LIGHT); const buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  const HW = 768, HH = 768, tex = gl.createTexture(), fb = gl.createFramebuffer(); gl.bindTexture(gl.TEXTURE_2D, tex); gl.texStorage2D(gl.TEXTURE_2D, 10, gl.RGBA16F, HW, HH); for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
  gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
  const FN = 1024, FW = 2048, fig = document.createElement("canvas"); fig.width = FW; fig.height = FN; const fg = fig.getContext("2d"); const st = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, st); for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
  const pose = { ...POSES.apart }; let still = "", posed = POSES.apart, look = {}, drawn = false;
  const cast = () => { fg.setTransform(1, 0, 0, 1, 0, 0); fg.fillStyle = "#000"; fg.fillRect(0, 0, FW, FN); const k = FN / 1.2; fg.setTransform(k, 0, 0, -k, FW / 2, FN - .06 * k); if (still === "moves") look.moves.draw(fg, t); else if (still === "hands") { fg.fillStyle = "#fff"; drawHands(fg, t, look.meet ?? 1); } else if (still) drawStill(fg, still, t, look); else drawCouple(fg, pose, t, look); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, st); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, fig); gl.generateMipmap(gl.TEXTURE_2D); drawn = true; };
  // `now` follows `to`, each at its own speed, so nothing ever jumps.
  const to = { together: 0, close: 0, pace: 0, heat: 0, sore: 0, dawn: 0, lit: 1, hold: 1, still: 0 }, now = { ...to, cam: 0 }; let phase = 0, seed = 1.7, mess = .15, flare = 0, tense = 0, drag = [0, 0], vel = [0, 0], hand = null, scale = 1, slow = 0, last = 0, t = 0; const EASE = { together: .55, close: .8, pace: 1.6, heat: .9, sore: 4, dawn: .35, lit: 1.2, hold: 3, still: 1.4 };
  const api = {
    set: (v) => Object.assign(to, v), stand: (name, at = null) => { still = STILLS[name] || ["hands", "moves"].includes(name) ? name : ""; posed = POSES[name] || POSES.apart; if (at) { look = at; drawn = false; } }, snap: () => Object.assign(pose, posed), burst: () => { flare = 1; tense = 1.5; }, pull: (v) => { hand = v; }, get speed() { return Math.hypot(vel[0], vel[1]); }, get phase() { return phase; },
    jump: (v) => { Object.assign(to, v); for (const k in v) now[k] = v[k]; if ("together" in v) now.cam = v.together; if ("phase" in v) phase = v.phase; if ("mess" in v) mess = v.mess; if ("tense" in v) tense = v.tense; if ("flare" in v) flare = v.flare; },
    frame(ms, { quiet = false } = {}) {
      const dt = Math.min(.05, (ms - last) / 1000 || .016); last = ms; t += dt; for (const k in to) now[k] += (to[k] - now[k]) * Math.min(1, dt * EASE[k]); const c = now.together; now.cam = Math.pow(c * c * (3 - 2 * c), 1.5);
      const RATE = { near: 1.5, hold: 1.7, kiss: 1.5, dance: 1.2, down: .85 }; for (const k in pose) pose[k] += (posed[k] - pose[k]) * Math.min(1, dt * RATE[k]);
      // The rhythm: longer and slower, or shorter and faster; with somebody new it lags behind.
      const p = now.pace, hz = (.34 + p * .55 + p * p * .75) * now.hold * (quiet ? .4 : 1); phase += dt * hz * Math.PI * 2 * (now.together > .5 ? 1 : 0); const go = now.together * (1 - now.still) * now.hold, a = (.105 + p * .055 + now.heat * .025) * Math.abs(go); const beat = Math.sin(phase) + .28 * Math.sin(phase * 2 + .6);
      const want = hand ? hand : [a * .30 * Math.sin(phase * .5 + 1), a * beat]; const stiff = 150 + p * 260, damp = 17 + (1 - now.close) * 4; for (const i of [0, 1]) { vel[i] += ((want[i] - drag[i]) * stiff - vel[i] * damp) * dt; drag[i] += vel[i] * dt; }
      mess = Math.max(.12, Math.min(1, mess + dt * (Math.abs(go) * (.012 + p * .05) - now.still * .02))); seed += dt * .012 * go * (1 + p * 2); tense += ((now.heat > .75 ? (now.heat - .75) * 3.2 : 0) * go + now.sore * .5 - tense) * Math.min(1, dt * 1.1); flare *= Math.exp(-dt * .95);
      const ratio = Math.min(devicePixelRatio || 1, 1.6) * scale, W = Math.max(2, Math.round(canvas.clientWidth * ratio)), Hh = Math.max(2, Math.round(canvas.clientHeight * ratio)); if (canvas.width !== W || canvas.height !== Hh) { canvas.width = W; canvas.height = Hh; }
      const wild = 1 + now.heat * 1.4 + p * .5, flick = 1 + (Math.sin(t * 7.3) * .025 + Math.sin(t * 12.7 + 1) * .022 + Math.sin(t * 23.1) * .014 + Math.sin(t * 3.1) * .02) * wild, mid = [.04 * now.cam, 1.05 + (.80 - 1.05) * now.cam];
      gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.viewport(0, 0, HW, HH); gl.useProgram(A.p); gl.uniform2f(A.u.drag, drag[0], drag[1]); gl.uniform2f(A.u.mid, mid[0], mid[1]); gl.uniform1f(A.u.mess, mess); gl.uniform1f(A.u.tense, tense); gl.uniform1f(A.u.wave, phase); gl.uniform1f(A.u.amp, Math.abs(go) * (.5 + p)); gl.uniform1f(A.u.seed, seed); gl.drawArrays(gl.TRIANGLES, 0, 3);
      gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tex); gl.generateMipmap(gl.TEXTURE_2D); if (now.cam < .98 || !drawn) cast(); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, st);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, W, Hh); gl.useProgram(B.p); const u = B.u; gl.uniform1i(u.H, 0); gl.uniform1i(u.S, 1); gl.uniform2f(u.res, W, Hh); gl.uniform2f(u.mid, mid[0], mid[1]);
      for (const [k, v] of Object.entries({ t, cam: now.cam, flick, heat: now.heat, flare, dawn: now.dawn, sore: now.sore, flame: now.lit, shade: 1 - now.dawn })) if (u[k]) gl.uniform1f(u[k], v); gl.drawArrays(gl.TRIANGLES, 0, 3);
      // Too slow for this phone: fewer dots, never fewer frames.
      if (dt > .028) { if (++slow > 20 && scale > .5) { scale *= .85; slow = 0; } } else slow = Math.max(0, slow - 1);
    },
  };
  return api;
}
