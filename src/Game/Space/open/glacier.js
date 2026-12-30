/*! Open Historia — the ground of ordinary worlds of ice © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Snow, blown hard; bare ice in the hollows where the wind has swept it clean, with white cracks going down into it; and walls of old ice wherever the land breaks off, blue where it is cut and white where snow lies on a ledge. It comes last of all in the ground's sums (ownGround.js).
// Every world has it in the colours it is painted with: blue, or brown and cream where the ice is dirty. Pure.
const three = (list) => `vec3(${list.map((v) => v.toFixed(4)).join(",")})`, mix = (a, b, t) => a.map((v, n) => v + (b[n] - v) * t);
export const ICE_HEAD = `
vec3 plate_(vec2 p){vec2 i=floor(p),f=fract(p);float a=9.,b=9.;vec2 id=vec2(0.);for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 o=vec2(x,y),q=i+o,r=fract(sin(vec2(dot(mod(q,512.),vec2(127.1,311.7)),dot(mod(q,512.),vec2(269.5,183.3))))*43758.5453),v=o+.12+.76*r-f;float d=dot(v,v);if(d<a){b=a;a=d;id=r;}else if(d<b)b=d;}return vec3(sqrt(b)-sqrt(a),id);}`;
/** `low`, `mid`, `high`, `patch`: the colours it is painted with, as light. */
export const iceOf = ([low, mid, high, patch]) => { const white = mix(high, [0.86, 0.92, 0.97], 0.35), deep = mix(low, patch, 0.35), blue = mix(low, mid, 0.55); return `vec3 map_=c;{float h_=vAt.y+dot(vAt.xz,vAt.xz)/(2.*globe)+zero+22.*(wide.g-.5)+9.*(mid.b-.5),px_=max(length(gx),length(gy)),wall_=smoothstep(.10,.30,steep+.06*(mid.r-.5));
  // (Snow, in long low drifts across the wind, a little grey where it is thin.)
  vec3 snow_=mix(${three(mix(white, mid, 0.3))},${three(white)},smoothstep(.32,.62,wide.r*.45+mid.r*.35+fine.g*.2))*(.88+.12*fine.r+.06*(tiny.r-.5)*some);float ridge_=dot(g,vec2(.86,.51))*3.1+(mid.g-.5)*16.+(fine.r-.5)*3.;
  // (Swept ice. By noise of four sizes, one of them turned: from high up the same patches lay in rows. It lies on level ground, but how level that is changes from corner to corner of the ground's net: without noise in it the ice ended in points and diamonds.)
  float clear_=smoothstep(.56,.64,wide.g*.28+texture2D(grain,vec2(.8*g.x+.6*g.y,.8*g.y-.6*g.x)*.00137+.4).g*.36+mid.b*.22+vast.r*.22+.05*(fine.g-.5))*(1.-wall_)*(1.-smoothstep(.01,.06,1.-N.y+.12*(mid.r-.42)+.16*(fine.b-.42)));vec3 ice_=mix(${three(deep)},${three(blue)},smoothstep(.3,.7,mid.r*.6+fine.b*.4))*(.8+.3*wide.b);
  float crack_=0.;if(px_<1.2){vec2 at_=g+.9*(mid.rg-.5)+.12*(fine.rg-.5);vec3 one=plate_(at_*.31),two=plate_(at_*1.3+7.);float w_=.035+px_*.4;crack_=max(smoothstep(w_,0.,one.x),.55*smoothstep(w_*1.6,0.,two.x)*smoothstep(.4,.7,mid.a+.2*(fine.g-.5)))*smoothstep(1.2,.2,px_);ice_*=.86+.28*one.y;}ice_=mix(ice_,${three(white)}*.8,crack_*.7);
  // (Its walls: year upon year of snow pressed to ice, dark lines of dust between, and hollows where it has run and frozen again.)
  vec2 side_=N.xz*N.xz/max(1e-4,dot(N.xz,N.xz));float run_=texture2D(grain,vec2(g.y*.021+.09*wide.r,h_*.0085+.05*wide.b)).r*side_.x+texture2D(grain,vec2(g.x*.021+.09*wide.r,h_*.0085+.05*wide.b)).r*side_.y,thin_=texture2D(grain,vec2(g.y*.09,h_*.031+.3)).g*side_.x+texture2D(grain,vec2(g.x*.09,h_*.031+.3)).g*side_.y;
  float years_=(texture2D(grain,vec2(h_*.013,.37)).r-.5)*smoothstep(12.,3.,px_)+.7*(texture2D(grain,vec2(h_*.07+.02*mid.r,.71)).g-.5)*smoothstep(2.4,.5,px_);vec3 cut_=mix(${three(deep)},mix(${three(blue)},${three(mid)},.5),smoothstep(.25,.78,run_*.45+thin_*.25+mid.g*.3+years_*.35));
  cut_=mix(cut_,${three(white)}*.92,smoothstep(.50,.76,run_*.35+thin_*.15+wide.a*.15+(1.-steep)*.55)*.85);cut_*=1.+.22*years_;
  c=mix(mix(snow_,ice_,clear_),cut_,wall_);rough_=mix(mix(.92,.13,clear_),.38,wall_);flat_=mix(mix(.35,.12,clear_),.7,wall_);lies+=vec2(.86,.51)*cos(ridge_)*.16*(1.-clear_)*(1.-wall_)*smoothstep(1.5,.4,fwidth(ridge_));
  // (Light goes some way into old ice before it comes back.)
  glow_=(${three(blue)}*wall_*(.5+run_)+${three(blue)}*.5*clear_)*.09;
  // (From high up it has the colours of the world as it is seen from space, or it changes at once where one picture takes over from the other.)
  float up_=smoothstep(1500.,14000.,length(cameraPosition+vec3(0.,globe,0.))-globe);c=mix(c,map_*1.45,up_);glow_*=1.-up_;rough_=mix(rough_,1.,up_);}`; };
