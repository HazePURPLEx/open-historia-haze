/*! Open Historia — the cities of the Earth as they lie on the ground from high up and far off © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Further off than the houses of the map are drawn (scene.js), and from higher up, a city is blocks and streets, roofs and gardens, in quarters that each lie their own way. Where it is comes from how brightly the
// place is lit at night (where.js); `vTown` says how much. Nothing in it is smaller than the picture can show, so it never flickers. (By night its lamps stand along the same streets.)
import { WARM } from "./look.js";

export const CARPET = `
float lotOf(vec2 p,vec2 lot,vec2 px,float luck,out float hold){vec2 k=exp2(ceil(max(vec2(0.),log2(px*1.5/lot))));hold=1./sqrt(k.x*k.y);return chance(floor(p/(lot*k))+luck*37.+k.x*3.1);}
float strip_(float x,float size,float w,float px){float a=x/size,s=max(px/size,1e-4),b=w/size;float up=floor(a+s*.5)*b+min(fract(a+s*.5),b),lo=floor(a-s*.5)*b+min(fract(a-s*.5),b);return clamp((up-lo)/s,0.,1.);}`;
export const LAID = `vec3 wild_=diffuseColor.rgb;if(vTown>.12){
 float edge_=smoothstep(.24,.62,vTown+.42*(vast.r-.5)+.30*(wide.r-.5)),thick_=smoothstep(.45,.95,vTown+.35*(vast.g-.5));if(edge_>0.){
 // (A quarter is some two kilometres wide, and its edge is a great road that bends.)
 vec2 w_=g+700.*(texture2D(grain,g*.00011+.3).ba-.5),q_=floor(w_/2100.),in_=fract(w_/2100.);float turn_=chance(q_+4.7)*1.5708,own_=chance(q_+19.1);mat2 m_=mat2(cos(turn_),-sin(turn_),sin(turn_),cos(turn_));vec2 p=m_*w_,px=max(abs(dFdx(p))+abs(dFdy(p)),vec2(.05));px=min(px,vec2(4000.));
 vec2 block_=mix(vec2(92.,190.),vec2(120.,118.),step(.5,own_));float road_=max(max(strip_(p.x,block_.x,13.,px.x),strip_(p.y,block_.y,14.,px.y)),max(strip_(p.x,block_.x*6.,30.,px.x),strip_(p.y,block_.y*4.,30.,px.y)));{vec2 r_=min(in_,1.-in_)*2100.;road_=max(road_,clamp((19.-min(r_.x,r_.y))/max(px.x,px.y)+.5,0.,1.)*min(1.,38./max(px.x,px.y)));}
 float h1,h2,a_=lotOf(p,vec2(19.,27.),px,own_,h1),b_=lotOf(p+7.,vec2(61.,83.),px,own_+.4,h2),kind_=lotOf(p,block_,px,own_+.8,h2),green_t=mix(.52,.16,thick_);
 vec3 roof_=mix(mix(vec3(.115,.108,.10),vec3(.23,.215,.19),a_*a_),vec3(.17,.085,.06),step(.45,b_)*mix(.35,.8,h1));roof_*=.80+.40*b_;
 // (Sheds and yards in one part, a park in another.)
 roof_=mix(roof_,vec3(.25,.25,.245)*(.7+.6*b_),step(.90,kind_)*.6);vec3 tree_=mix(vec3(.036,.055,.019),vec3(.075,.10,.036),a_);float garden_=mix(green_t,step(1.-green_t,chance(floor(p/vec2(19.,27.))+own_*11.+.5)),smoothstep(.5,1.,h1));float park_=smoothstep(.60,.66,texture2D(grain,w_*.00023+own_).g);
 vec3 c_=mix(roof_,tree_,max(garden_*.85,park_));c_=mix(c_,vec3(.105,.104,.103),road_*(1.-park_*.7)*.85);c_*=.86+.28*wide.r;diffuseColor.rgb=mix(diffuseColor.rgb,c_,edge_);
 // By night: the lamps along the streets, windows between them, and the great roads brightest.
 if(townIs.z>.01){float l1,l2,s1=lotOf(p,vec2(34.,34.),px,own_+.2,l1),s2=lotOf(p,vec2(130.,130.),px*1.2,own_+.6,l2);townLit=(${WARM}*road_*(.35+1.3*s1*s1)*(.35+.9*s2)+mix(${WARM},vec3(1.,.80,.55),.6)*(1.-road_)*.30*step(.72,s1)*mix(.4,1.,l1))*(1.-park_*.9)*mix(.35,1.,thick_)*edge_*townIs.z*.55;}
 }}`;
