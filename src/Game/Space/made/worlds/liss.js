/*! Open Historia — made worlds: the home of the Liss © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Warm seas no deeper than a tree is high, towns like flowers on them, and a thin ring of docks. A blue sun and a green one, close together.
// The docks that go round the whole planet, as one sees them from the ground: a hull of cream plates between gold rails, its windows and the gardens under glass on the inside, ribs on its flat side, piers with ships at them outside, towers
// hanging down. The rest of the shader is the other moon. (Straight in `c`, so that lissHours.js can lay it over another sky.)
export const RING = `float dkIn(float v,float a,float b,float e){return smoothstep(a-e,a+e,v)*smoothstep(b+e,b-e,v);}float dkLot(float n){return fract(sin(n*12.9898)*43758.5453);}
vec3 hangs(vec3 c,vec3 w){if(w.y<0.)return c;const float R=1.690,H=.0215,W=.052,N=168.;vec3 pole=normalize(vec3(-.30,.52,.66)),stand=vec3(0.,1.,0.),e1=normalize(cross(pole,stand)),e2=cross(pole,e1),gold=vec3(.92,.66,.30),cream=vec3(.93,.87,.76);float sp=dot(stand,pole),wp=dot(w,pole),thin=smoothstep(.01,.20,w.y);
{vec3 s0=stand-pole*sp,w0=w-pole*wp;float A=dot(w0,w0),B=dot(s0,w0),t=(-B+sqrt(max(B*B-A*(dot(s0,s0)-R*R),0.)))/A,t2=(H-sp)/(wp<-1e-3?wp:-1e-3);vec3 q=stand+w*t,p=stand+w*t2;float z=dot(q,pole),r=length(p-pole*H),e=clamp(fwidth(z),.0004,.012),e_=clamp(fwidth(r),.0004,.02),
a=atan(dot(q,e1),-dot(q,e2))*N/6.2831853,b=atan(dot(p,e1),-dot(p,e2))*N/6.2831853,ea=clamp(fwidth(a),.004,2.),eb=clamp(fwidth(b),.004,2.),far_=1.-.45*smoothstep(1.,2.5,t),on=0.;vec3 hull=vec3(0.),lit=vec3(0.),n=-normalize(q-pole*z);
if(abs(z)<H+.06){float v=z/H,ev=e/H,s=fract(a),id=floor(a),f=fract(a*9.),fd=floor(a*9.),ef=ea*9.,l=dkLot(fd),near=smoothstep(.8,.2,ef);on=dkIn(z,-H,H,e);hull=cream*(.92+.16*(l-.5)*near)*(1.-.22*near*(1.-dkIn(f,.05,.95,ef)))*(.58+.46*sqrt(max(1.-v*v,0.)));hull*=1.-.42*smoothstep(ea,-ea,abs(s-.5)-.03);
hull=mix(hull,gold,.9*max(dkIn(v,.74,1.1,ev),max(dkIn(v,-1.1,-.80,ev),dkIn(v,.06,.13,ev))));float glass=dkIn(v,.20,.62,ev)*mix(.85,dkIn(f,.10,.90,ef),near)*dkIn(s,.06,.94,ea);hull=mix(hull,mix(vec3(.16,.30,.22),vec3(.30,.52,.50),l),glass*.85);
float rows=0.;for(int k=0;k<3;k++){float y=-.10-.22*float(k),u=a*(41.+7.*float(k)),o=dkLot(floor(u)+float(k)*71.);rows=max(rows,dkIn(v,y-.06,y+.05,ev)*mix(.42,dkIn(fract(u),.2,.8,ea*44.)*step(.45,o),smoothstep(.5,.1,ea*44.)));}hull=mix(hull,vec3(.16,.19,.22),rows*.7);lit+=rows*mix(vec3(1.,.70,.36),vec3(.45,.95,1.),step(.86,dkLot(floor(a*41.)+5.)))*1.5+glass*vec3(.10,.50,.42)*(.25+.5*l);
float gate=smoothstep(ea,-ea,abs(abs(s-.5)-.10)-.022)*step(mod(id,7.),.5);hull=mix(hull,gold*1.1,gate*.9);lit+=smoothstep(ea,-ea,abs(s-.5)-.075)*step(mod(id,7.),.5)*dkIn(v,-.7,.62,ev)*vec3(1.,.66,.30)*.7;
float o_=dkLot(id+7.),drop=o_>.45?.014+.040*o_*dkLot(id+3.):1e-4,tip=(-H-z)/drop,wide_=mix(.085,.012,smoothstep(0.,.35,tip))*(1.-.7*tip),hang=o_>.45?step(z,-H+e)*step(tip,1.)*smoothstep(ea,-ea,abs(s-.5)-wide_):0.;hull=mix(mix(cream*.9,gold,step(.5,tip)),hull,on);lit+=(1.-on)*hang*vec3(1.,.72,.38)*(.3+.7*step(.5,fract(tip*7.)));on=max(on,hang);hull*=.42+.80*max(dot(n,toSun),0.);}
if(wp<-1e-3&&r>R){float s=fract(b),id=floor(b),f=fract(b*9.),ef=eb*9.,l=dkLot(floor(b*9.)+31.),near=smoothstep(.8,.2,ef),v=(r-R)/W,ev=e_/W,flat_=dkIn(v,-.05,1.,ev);vec3 top_=cream*mix(.66,.56+.22*l,near)*(1.-.30*near*(1.-dkIn(f,.06,.94,ef)))*(1.-.4*smoothstep(eb,-eb,abs(s-.5)-.03));top_=mix(top_,vec3(.20,.24,.28),.7*dkIn(v,.30,.70,ev)*mix(.7,dkIn(f,.14,.86,ef),near));top_=mix(top_,gold,.9*max(dkIn(v,.90,1.02,ev),max(dkIn(v,.18,.24,ev),dkIn(v,.74,.78,ev))));
float pier=step(.35,dkLot(id+11.))*smoothstep(eb,-eb,abs(s-.5)-.018)*dkIn(v,.95,2.1,ev),g=b*3.,gs=fract(g)-.5,gd=floor(g),x=gs/.30,ship=step(.66,dkLot(gd+19.))*smoothstep(ev*2.,-ev*2.,abs(v-1.45-.55*dkLot(gd+4.))-.085*(1.-x*x)*(x>0.?1.:.72+.28*step(-.8,x)))*step(abs(x),1.);vec3 out_=mix(gold*.8,vec3(.96,.93,.88),ship);float edge=max(flat_,max(pier,ship));top_=mix(out_,top_,flat_);top_*=.44+.72*max(dot(pole,toSun),0.);lit=vec3(1.,.70,.36)*flat_*dkIn(v,.46,.54,ev)*1.3*mix(.4,step(.55,dkLot(floor(b*37.)))*dkIn(fract(b*37.),.2,.8,eb*37.),smoothstep(.5,.1,eb*37.))+(1.-flat_)*(ship*smoothstep(-.7,-1.,x)*vec3(.4,.9,1.)*2.+pier*vec3(1.,.7,.36)*.6*step(.6,fract(v*6.)));hull=mix(hull,top_,edge);on=max(on,edge);}
c=mix(c,c*mix(.36,.42,lamps)+hull*mix(.74,.46,lamps)+lit*mix(.06,1.25,lamps),clamp(on,0.,1.)*thin*far_*.95);}
vec3 m=normalize(vec3(-.52,.36,-.75));float b=dot(w,m),r=.082,q=sqrt(max(0.,1.-b*b));if(b>0.&&q<r){vec3 n=normalize((w-m*b)/r-m*sqrt(max(0.,1.-q*q/(r*r))));float lit=smoothstep(-.1,.5,dot(n,toSun));c+=vec3(.52,.50,.44)*lit*(.55+.6*texture2D(grain,n.xy*.5).r)*thin*smoothstep(r,r*.98,q);}return c;}`;

export default {
  name: "Home of the Liss", seed: 61, base: -8.6,
  art: { inks: ["#2a2f3a", "#275a70", "#4f9490", "#b5583c", "#d29a45", "#eadfc8"] },
  sea: { at: -3, colour: "#2a9c9c", drink: [0.15, 0.030, 0.026], foam: "#ffffff" },
  sky: { top: "#2a68ad", rim: "#c2d5da", warm: "#ffd9a4", far: 5200, deep: 700, light: { colour: "#ffe9cb", strong: 5.0, from: [28, 146] }, suns: [{ from: [29, 148], colour: "#8fc4ff", wide: 0.034 }, { from: [25, 139], colour: "#a6ffc4", wide: 0.026 }], shade: ["#b2c9de", "#bfae8e", 1.12], clouds: { many: 26 }, hangs: RING },
  land: [
    { shape: "rolling", high: 3.2, wide: 190 },
    { shape: "islands", every: 620, wide: [70, 250], high: [14, 95], chance: 0.62 },
    { shape: "stacks", every: 170, wide: [16, 46], high: [30, 125], chance: 0.6 },
  ],
  ground: [
    { colours: ["#e2cfa4", "#f3e6c8"], wide: 40 },
    { skin: "gravel", colours: ["#2f6f62", "#4a7f5c"], below: [-1.2, -2.6], patch: [34, 0.52, 0.60], much: 0.8 },
    { skin: "grass", colours: ["#5c6b38", "#a09a5c"], above: [1.4, 2.6], wide: 22 },
    { skin: "grass", colours: ["#43582f", "#6f7c42"], above: [1.8, 5], patch: [60, 0.42, 0.56], much: 0.8 },
    { colours: ["#a8977a", "#efe2c4"], steep: [0.24, 0.40], bands: 2.6 },
    { skin: "gravel", colours: ["#8f7f5c", "#c4b184"], above: [1.6, 3], patch: [26, 0.56, 0.66], much: 0.7 },
    { skin: "grass", colours: ["#4d6036", "#8a8d50"], above: [14, 26], steep: [0.42, 0.30], much: 0.9 },
    { skin: "rock", colours: ["#5c7a5a", "#7d9a68"], below: [2.2, 0.4], steep: [0.3, 0.4] },
  ],
  dyes: { leaf: ["#39512f", "#8a9550"], grass: ["#535f34", "#a59f63"], bark: ["#8a6a4a", "#c3a27a"], fan: ["#9f4a38", "#cf7a50", "#e8c08a"], accent: ["#e08a3a"], flower: ["#d9694f", "#efe2c0", "#dba93f"], weed: ["#2f7f5c", "#8fcf7a"], reef: ["#c96a5c", "#f2b79a"], soil: ["#4a3524"], shell: ["#e9dcc6", "#d3b89c", "#cf8a70", "#b5634c"], glass: ["#1f8f97"], metal: ["#7d5a38", "#b98d58"], wood: ["#86694c", "#a5865f"], stone: ["#a99a80", "#c9bb9f"], tile: ["#4a8583", "#b97250"], pool: ["#2fc0c0"], lamp: ["#ffd79a"], fruit: ["#e2532f", "#f2b134", "#7fae3c", "#f3e3c0", "#a83232"] },
  grows: [
    { net: "tall", shape: "palm", kinds: 2, every: 9, above: [1.3, 26], level: 0.7, patch: [70, 0.36, 0.6], size: [0.85, 1.35], clear: 2.4 },
    { net: "tall", shape: "crown", kinds: 2, every: 10, above: [6, 160], level: 1.1, patch: [80, 0.4, 0.62], size: [0.7, 1.3], clear: 5 },
    { net: "tall", shape: "cups", every: 13, above: [0.9, 14], level: 0.6, patch: [40, 0.45, 0.66], size: [0.7, 1.6], clear: 1.6 },
    { net: "tall", shape: "rock", kinds: 2, every: 26, above: [-6, 40], size: [0.6, 3.4], sink: 0.35, tints: ["#cfc6ad", "#b9b299"], chance: 0.5, clear: 3 },
    { net: "mid", shape: "bush", every: 5, above: [1.8, 90], level: 0.9, patch: [30, 0.42, 0.62], size: [0.6, 1.5], clear: 1.2 },
    { net: "mid", shape: "fern", every: 4, above: [1.6, 60], level: 0.8, patch: [22, 0.42, 0.6], size: [0.7, 1.4], clear: 0.7 },
    { net: "mid", shape: "coral", every: 6, above: [-9, -1.6], patch: [36, 0.46, 0.6], size: [0.7, 1.9] },
    { net: "mid", shape: "brain", every: 9, above: [-9, -1.4], patch: [36, 0.44, 0.6], size: [0.5, 1.7] },
    { net: "mid", shape: "weed", every: 5, above: [-9, -2.6], patch: [46, 0.48, 0.58], size: [0.7, 1.3] },
    { net: "low", shape: "grass", every: 0.8, above: [1.7, 90], level: 0.9, size: [0.7, 1.3], clear: 0.25 },
    { net: "low", shape: "flower", every: 2.6, above: [1.8, 60], level: 0.7, patch: [16, 0.5, 0.62], size: [0.8, 1.4], clear: 0.4 },
  ],
  wears: ["#e6e2d8", "#1f4e79", "#2a5d86", "#e2dccb"],
  // What they call out to whoever walks there: fixed lines.
  says: {
    greet: ["Calm water to you.", "Good tide, stranger.", "First time under two suns?", "You came down with the light, didn't you?", "Welcome to the quay."],
    stare: ["Look. An Earth walker.", "It really has no lines on its skin.", "So small, the ears.", "Don't stare, little fin.", "They say they come from one sun only."],
    aside: ["Mind your step.", "After you.", "Careful, the stones are wet.", "I am carrying glass.", "Go on, go on."],
    sell: ["Sweet reef fruit, picked this morning!", "Lamps that burn under water!", "Cloth from the Weavers' Yard, feel it!", "Fresh from the second tide!", "Jars for oil, jars for salt!", "Try one, it costs nothing to try."],
  },
  towns: { plan: "rings", places: { port: "harbour" }, every: 2300, chance: 0.75, seed: 61, square: 34, level: 80, path: 2.3, bridge: 2.6, shore: 26, near: ["tower", "homes", "garden", "homes", "market", "tower", "garden", "homes"], far: ["homes", "tower", "homes", "port", "tower", "homes", "homes", "tower", "homes", "tower", "homes", "homes"], tones: ["#ffffff", "#f6dcc8", "#efc9b8", "#d9e6da", "#f3e4bd"], cloths: ["#4f8480", "#cf9a48", "#b5583c", "#e6dabf"], garden: ["fern", "cups"], trees: ["palm0", "crown0"] },
};
