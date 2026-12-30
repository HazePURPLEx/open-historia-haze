/*! Open Historia — a tableland of flat layers of rock, and the canyons cut down through it © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// For a world whose theme has `canyons` (runtime/space/age/worldThemes.js): { apart: how far apart the great ones lie about, deep: how deep they are, both in metres }. The rock lies in layers as flat as water, the same ones all over the
// world: hard ones that stand up as cliffs, and soft ones between that lie back as slopes. So wherever something is cut down, both its sides, and every tower left standing in it, have the same steps at the same heights. The layers are cut here
// and coloured in STRATA below by the same list, so a pale band always lies on the ledge it lies on. The floors are level and dry: a ship can stand there. Pure.
const clamp = (v, low, high) => (v < low ? low : v > high ? high : v), mix = (a, b, t) => a + (b - a) * t, smooth = (from, to, v) => { const t = clamp((v - from) / (to - from), 0, 1); return t * t * (3 - 2 * t); };
/** The layers from the lowest up, and then again from the first: [how thick, how much of that is the soft rock at its foot, the colour of the soft rock, that of the hard rock]. The colours as light, red, green and blue. */
export const LAYERS = Object.freeze([
  [34, 0.46, [0.2, 0.058, 0.028], [0.34, 0.112, 0.05]], [52, 0.34, [0.24, 0.07, 0.032], [0.42, 0.17, 0.085]], [22, 0.5, [0.13, 0.038, 0.024], [0.3, 0.088, 0.04]],
  [44, 0.4, [0.27, 0.085, 0.04], [0.47, 0.165, 0.062]], [70, 0.3, [0.19, 0.055, 0.028], [0.39, 0.135, 0.06]], [28, 0.55, [0.42, 0.2, 0.105], [0.58, 0.31, 0.16]],
  [38, 0.42, [0.16, 0.046, 0.026], [0.36, 0.11, 0.046]], [60, 0.36, [0.25, 0.075, 0.034], [0.45, 0.18, 0.09]], [26, 0.5, [0.12, 0.036, 0.022], [0.27, 0.078, 0.036]],
]);
const ALL = LAYERS.reduce((sum, [thick]) => sum + thick, 0);
/** A height in even ground, as the layers have it: where the ground is steep it comes out in cliffs and slopes, and where it is level it stays level. `fine`: how far apart the ground's points lie, in metres: further off the cliffs lean a little more, or they would come out as a row of teeth. */
export const layered = (h, fine = 0) => {
  const from = Math.floor(h / ALL) * ALL; let low = from; for (const [thick, soft] of LAYERS) {
    if (h < low + thick) { const t = (h - low) / thick, lies = mix(0.86, 0.62, smooth(3, 30, fine)); return low + thick * (t < lies ? (t / lies) * soft : soft + ((t - lies) / (1 - lies)) * (1 - soft)); } low += thick;
  } return h;
};
// Half as wide as they are at their floor and at their rim, in metres: of the great ones, and of those that run into them.
const GREAT = [150, 520], SIDE = [34, 250], it = { high: 0, floor: 0 };
/** `X`, `Y`, `Z`: a place on the globe in metres; `land`: how high the ground lies there, `level`: with its hills left out. Gives { high: how high it is with the canyons cut into it, floor: how much of a canyon's floor it is, 1 to 0 }, the same object each time. */
export const canyoned = (ripple, X, Y, Z, land, level, fine, { apart, deep }) => {
  const line = (far, n) => Math.abs(ripple(X / far + n, Y / far, Z / far + 2 * n) + 0.3 * ripple(X / (far * 0.31), Y / (far * 0.31) + n, Z / (far * 0.31))) * far * 0.8, d1 = line(apart, 5), d2 = line(apart * 0.36, 19);
  let high = land, floor = 0; if (d1 < 900 || d2 < 420) {
    // (Water once ran down its sides: spurs stand out between hollows, finer ones on the flanks of the last. The floor keeps clear of them.)
    let spurs = 0; for (const [far, much] of [[310, 150], [118, 62], [43, 20], [15, 5]]) if (far > fine * 1.6) spurs += (Math.abs(2 * ripple(X / far + 7, Y / far + 3, Z / far)) - 0.36) * much;
    const wall = (d, [from, to]) => { const u = clamp((d - from) / (to - from), 0, 1); return clamp((d + spurs * (0.22 + 0.78 * u) * ((to - from) / 370) - from) / (to - from), 0, 1); };
    // (Here and there a tower was left standing in a great one, off its middle.)
    const left = fine < 130 && d1 > 70 && d1 < 420 ? smooth(0.2, 0.275, ripple(X / 640 + 23, Y / 640, Z / 640 + 5) + spurs * 0.00042) * smooth(70, 130, d1) * smooth(-0.05, 0.08, ripple(X / 7900, Y / 7900 + 4, Z / 7900)) * 0.86 : 0;
    const a = Math.max(wall(d1, GREAT), left), b = wall(d2, SIDE), down = deep * (0.85 + 0.5 * (ripple(X / (apart * 2.7), Y / (apart * 2.7) + 9, Z / (apart * 2.7)) + 0.5)), its = down * mix(0.96, 0.42, smooth(350, 2100, d1)), foot = level - down + (land - level) * 0.06, one = mix(foot, land, a), two = mix(land - its, land, b);
    high = Math.min(one, two); floor = Math.max(1 - smooth(0, 0.05, a), (1 - smooth(0, 0.08, b)) * smooth(0.5, 0.1, (two - foot) / deep));
  }
  it.high = mix(layered(high, fine), high, floor); it.floor = floor; return it;
};

const three = (list) => `vec3(${list.map((v) => v.toFixed(4)).join(",")})`, N = LAYERS.length;
/** In the ground's sums (walk/groundLook.js), last of all: the same layers in their colours. `zero`: how high the place everything is counted from lies over the world's own zero, in metres. */
/** `its`: the layers, as thick as LAYERS has them, in colours of their own. */
export const strataOf = (its) => `{float h_=vAt.y+dot(vAt.xz,vAt.xz)/(2.*globe)+zero,wob=(mid.r-.5)*2.6+(fine.r-.5)*.8,at_=mod(h_+wob,${ALL.toFixed(1)}),low_=0.;vec3 soft_=vec3(0.),hard_=vec3(0.);float share=0.,thick_=1.;
  const vec4 how[${N}]=vec4[${N}](${its.map(([thick, soft]) => `vec4(${thick.toFixed(1)},${soft.toFixed(2)},0.,0.)`).join(",")});const vec3 softs[${N}]=vec3[${N}](${its.map((one) => three(one[2])).join(",")}),hards[${N}]=vec3[${N}](${its.map((one) => three(one[3])).join(",")});
  int k_=0;for(int n=0;n<${N - 1};n++){float up_=low_+how[n].x;if(k_==n&&at_>=up_){low_=up_;k_=n+1;}}thick_=how[k_].x;share=how[k_].y;soft_=softs[k_];hard_=hards[k_];
  float px=max(fwidth(h_),.02),t_=(at_-low_)/thick_,edge_=max(.02,px/thick_),cliff_=smoothstep(share-edge_,share+edge_,t_)*smoothstep(1.+edge_*.4,1.-edge_,t_),wall_=smoothstep(.07,.22,steep);
  // (Thin beds in it, each a little lighter or darker, and gone where they are finer than a point.)
  float beds=(texture2D(grain,vec2(h_*.021,.37)).r-.5)*smoothstep(9.,2.,px)+(texture2D(grain,vec2(h_*.11,.71)).g-.5)*smoothstep(1.8,.4,px)+.8*(texture2D(grain,vec2(h_*.52,.13)).r-.5)*smoothstep(.4,.08,px);
  vec3 rock_=mix(soft_,hard_,cliff_)*(1.+1.5*beds)*mix(1.,clamp(dot(c,vec3(.4,.4,.2))/.11,.35,1.9),.62)*(.86+.28*wide.r);
  // (What ran down over the cliffs for a million years left them black: long dark tongues from the ledge above.)
  vec2 side_=N.xz*N.xz/max(1e-4,dot(N.xz,N.xz));float tongue=texture2D(grain,vec2(g.y*.034,h_*.0021)).r*side_.x+texture2D(grain,vec2(g.x*.034,h_*.0021)).r*side_.y,finer=texture2D(grain,vec2(g.y*.15,h_*.006+.4)).g*side_.x+texture2D(grain,vec2(g.x*.15,h_*.006+.4)).g*side_.y;
  float black=smoothstep(.50,.68,tongue*.65+finer*.35)*cliff_*smoothstep(.25,.55,steep)*smoothstep(-.1,.6,(t_-share)/(1.-share));rock_=mix(rock_,vec3(.050,.021,.016)*(.7+.6*fine.r),black*.72);
  // (Under each ledge it is dark, and dust lies on top of it.)
  rock_*=1.-.42*cliff_*smoothstep(share+.16,share,t_)*smoothstep(6.,1.,px)-.25*(1.-cliff_)*smoothstep(.84,1.,t_/share)*smoothstep(6.,1.,px);
  // (The dust between, seen from further off, lies in long soft drifts and not in spots.)
  vec3 drift_=mix(dust,sand,.18+.5*smoothstep(.3,.7,vast.r*.5+wide.r*.3+mid.r*.2))*(.80+.22*wide.g)*mix(1.,.72,smoothstep(.10,.045,vHue.r));c=mix(c,drift_*mix(1.,grit.z,.5),smoothstep(30.,260.,off)*.8);
  c=mix(c,rock_,wall_*.94);}`;
export const STRATA = strataOf(LAYERS);
