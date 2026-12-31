/*! Open Historia — made worlds: the home of the Liss © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Warm seas no deeper than a tree is high, towns like flowers on them, and a thin ring of docks. A blue sun and a green one, close together.
export const RING = `vec3 hangs(vec3 c,vec3 w){if(w.y<0.)return c;vec3 pole=normalize(vec3(-.30,.52,.66)),stand=vec3(0.,1.,0.);float down=dot(w,pole),t=-dot(stand,pole)/(abs(down)<1e-4?1e-4:down),thin=smoothstep(.0,.16,w.y);
if(t>0.&&t<9.){vec3 q=stand+w*t,e1=normalize(cross(pole,vec3(0.,1.,0.))),e2=cross(pole,e1);float r=length(q),a=atan(dot(q,e1),dot(q,e2)),e=min(fwidth(r),.02)+.0008,on=smoothstep(1.690-e,1.690,r)*smoothstep(1.724+e,1.724,r)*.9,out_=smoothstep(1.732-e,1.732,r)*smoothstep(1.748+e,1.748,r)*.6,s=fract(a*46.),id=fract(sin(floor(a*46.)*12.9898)*43758.5),dock=step(.35,id)*smoothstep(1.744-e,1.744,r)*smoothstep(1.756+.012*id+e,1.756+.012*id,r)*step(.22,s)*step(s,.48+.3*id)*.4;c=mix(c,c*.6+vec3(.75,.74,.70)*.55,max(on,max(out_,dock))*thin*.8);}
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
