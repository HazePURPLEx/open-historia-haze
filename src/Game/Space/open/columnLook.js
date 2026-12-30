/*! Open Historia — how columns of basalt look, from a hand's breadth away to the horizon © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// For a world whose theme has `columns`. Near by each point of the ground knows which column it is on (columnShapes.js: `pillar` and `broad`). Further off the ground is plain, and the same columns are looked for here in the same places: their tops as plates, their sides as upright stripes.
// Black where it broke, brown and grey where it has weathered, wet and dark as high as the tide comes, with pale lines of salt where it stood longest.
import { ALONG, DEEP, OUT_OF, ROWS, WIDE } from "./columns.js";
import { FAR, LONG } from "./columnShapes.js";
import { PLATES } from "./sulphur.js";

const n = (v) => (Number.isInteger(v) ? `${v}.` : String(v));
/** How high the highest tide of the year stands, and that of most days, in metres. */
export const TIDES = Object.freeze([15.5, 12.4]);
export const STONE_VERTEX = "vPillar=pillar;";
/** Columns go down into level ground slowly, over more than half of the way out to where that takes their place: so there is no line where they end. */
export const STONE_SINKS = "mix(.78,.50,step(.2,pillar.z))";
export const STONE_HEAD = `${PLATES}
vec2 own_lean=vec2(0.);
// The column under a place: x and z what it was thrown, y how far it is to its edge, in metres.
vec3 column_(vec2 g){int row=int(floor(g.y/${n(DEEP)}));float a=99.,b=99.;vec2 A=vec2(0.),B=vec2(1.);uint own=0u;for(int k=0;k<9;k++){int j=row+k/3-1;float s=.5*float(j&1);int i=int(floor(g.x/${n(WIDE)}-s))+k%3-1;uint h=sown_(ivec2((i%${ALONG}+${ALONG})%${ALONG},(j%${ROWS}+${ROWS})%${ROWS}),61);
vec2 to=vec2((float(i)+.5+s+${n(OUT_OF)}*(float(h&255u)/255.-.5))*${n(WIDE)},(float(j)+.5)*${n(DEEP)}+${n(OUT_OF * WIDE)}*(float((h>>8)&255u)/255.-.5))-g;float d=dot(to,to);if(d<a){b=a;B=A;a=d;A=to;own=h;}else if(d<b){b=d;B=to;}}return vec3(float((own>>16)&255u)/255.,(b-a)*.5/max(.01,distance(A,B)),float(own>>24)/255.);}`;
/** What the ground's sums would look up in photographs of sand, crust, gravel and cliffs: nothing of it is seen here, where all is stone of one kind, and it costs more than all the rest. */
export const NO_SAND = Object.freeze(["if(off<220.){if(loose>.05)sandy", "if(close>0.){vec4 s=scan(", "if(steps>0.){vec4 s=strewn(", "if(field_>0.){vec4 s=strewn(", "if(bare>0.){vec3 q="].map((line) => [line, line.replace(/if\([^)]*\)/, "if(false)")]));
/** Last of all in the ground's sums. \`vPillar\`: what it was thrown; how far from its edge (a top, in metres) or how far along (a side, 0 to 1); 0 plain ground, about a half a top, 1 a side; how wide that side is. \`vOwn\`: of a top how much stands over it and how far it stands out, of a side how high over the one before it and how far under its own top; of plain ground how much of a cliff stands over it, and how near it is to the edge of one. */
export const STONE = `{float side_=step(.75,vPillar.z),top_=step(.2,vPillar.z)*(1.-side_),plain_=1.-side_-top_,w_=max(1e-4,min(max(length(dFdx(vAt)),length(dFdy(vAt))),off*.004)),hy=vAt.y-sea+dot(vAt.xz,vAt.xz)/(2.*globe),wall_=max(side_,plain_*smoothstep(.20,.40,steep));bool turned_=abs(dot(N,along))>abs(dot(N,across));float t_=turned_?g.y:g.x;vec3 way_=turned_?across:along;
  float luck_=vPillar.x,edge_=vPillar.y,shut_=0.,up_=99.,down_=99.,own2_=fract(vPillar.x*7.31),face_=0.;
  float by_=side_>.5?exp2((1.-vPillar.z)*255./8.):top_>.5?exp2(max(0.,(128./255.-vPillar.z)*255./8.)):1.,plate_1=max(plain_,max(step(1.5,by_),top_*step(.518,vPillar.z)));
  if(side_>.5){float long_=vPillar.w*${n(LONG)}*by_;edge_=min(vPillar.y,1.-vPillar.y)*long_;if(by_>1.5){float many_=max(1.,floor(long_/${n(WIDE)}+.5)),k_=vPillar.y*many_,i_=min(floor(k_),many_-1.);uint h_=sown_(ivec2(int(i_),int(luck_*255.+.5)),75);luck_=float(h_&255u)/255.;own2_=float((h_>>8)&255u)/255.;face_=k_-i_-.5;edge_=(.5-abs(face_))*long_/many_;}up_=vOwn.x*${n(FAR)};down_=vOwn.y*${n(FAR)};}else if(top_>.5)shut_=vOwn.x*${n(FAR)};
  if(side_>.5){}else if(wall_>.5&&plain_>.5){float k_=t_/${n(WIDE)},i_=floor(k_);uint h_=sown_(ivec2(int(mod(i_,${n(ALONG)})),turned_?3:4),71);luck_=float(h_&255u)/255.;own2_=float((h_>>8)&255u)/255.;face_=fract(k_)-.5;edge_=(.5-abs(face_))*${n(WIDE)};}
  else if(plate_1>.5&&off<900.&&w_<.76){vec3 q_=column_(g);luck_=q_.x;edge_=q_.y;own2_=fract(q_.x*7.31);}else if(plate_1>.5){edge_=.4;own2_=.5;}
  // (What is finer than a point of the picture runs together.)
  float one_=plate_1>.5?smoothstep(.75,.25,w_):1.;luck_=mix(.5,luck_,one_);
  vec4 a1=fine,a2=tiny,a3=mid;if(wall_>.5){a1=texture2D(grain,vec2(t_*.17,hy*.045+luck_*3.*one_));a2=texture2D(grain,vec2(t_*.9,hy*.55+own2_));a3=texture2D(grain,vec2(t_*.021,hy*.0062));}
  float g1=smoothstep(.30,.70,mix(a1.r,a3.r,smoothstep(.4,2.5,w_))),g2=smoothstep(.32,.68,mix(a2.r,.5,smoothstep(.12,.5,w_))),b_=smoothstep(.32,.68,a3.g*.6+a1.g*.4);
  // (From further off a level field of tops is patched as the lava ran: turned pictures of two sizes, so that none is seen twice.)
  if(wall_<.5){float broad_=smoothstep(.04,.5,w_);if(broad_>0.){float p_=texture2D(grain,mat2(.6,.8,-.8,.6)*g*.0115).r,q_=texture2D(grain,mat2(.8,-.6,.6,.8)*g*.0035).g,s_=texture2D(grain,mat2(-.6,.8,.8,.6)*g*.0005).b;float all_=smoothstep(.24,.76,p_*.26+q_*.40+s_*.34);b_=mix(b_,all_,.8*broad_);g1=mix(g1,mix(g1,p_,.5),broad_);g1=mix(g1,.5,.7*smoothstep(.35,2.,w_));}}
  vec3 its=mix(vec3(.052,.055,.060),vec3(.128,.126,.122),g1*.58+luck_*.42);
  float tide_=hy+2.6*(b_-.5)+1.1*(g1-.5)+.5*(g2-.5),high_=smoothstep(17.,13.,tide_),wet_=max(smoothstep(2.0,.4,tide_),.30*high_);
  // The rock itself, from a photograph: pores, chips and grains.
  vec2 q2=wall_>.5?vec2(t_,vAt.y):g;vec4 r1=vec4(0.,0.,1.,.5),r2=r1;float near1=smoothstep(110.,30.,off),near2=smoothstep(22.,6.,off);if(near1>0.)r1=scan(q2+vec2(luck_*17.,own2_*9.)*one_,dFdx(q2),dFdy(q2),.42,3.);if(near2>0.)r2=scan(q2.yx+own2_*5.,dFdx(q2.yx),dFdy(q2.yx),1.55,3.);
  vec2 rough2=r1.xy*1.15*near1+r2.yx*.85*near2;float shine_=mix(1.,r1.z,.62*near1)*mix(1.,r2.z,.45*near2);
  float joint_=0.;
  if(wall_<.5){
    its=mix(its,vec3(.285,.272,.250),(.25+.62*luck_)*smoothstep(.25,.75,b_*.5+g1*.5));its=mix(its,vec3(.265,.170,.090),smoothstep(.58,.80,b_*.5+g2*.3+own2_*.2)*.50);
    // The edges are worn round, and chipped.
    float e_=edge_+.05*(a2.g-.5)*near1-.03*r1.w*near1,rim_=smoothstep(.10,.0,e_)*smoothstep(.10,.02,w_);if(top_>.5&&by_<1.5&&w_<.05){vec2 de_=vec2(dFdx(edge_),dFdy(edge_));float D_=gx.x*gy.y-gx.y*gy.x;if(abs(D_)>1e-12)own_lean+=clamp(vec2(gy.y*de_.x-gx.y*de_.y,gx.x*de_.y-gy.x*de_.x)/D_,-1.,1.)*rim_*.75;}
    its*=1.+.25*rim_*(.5+g2);its*=1.-.62*smoothstep(max(.035,w_*.9),0.,edge_)*smoothstep(.7,.15,w_)*mix(.6,1.,plate_1);
    // Hair cracks over the tops.
    float crack_=abs(texture2D(grain,g*.31+luck_*5.).g*.6+a2.b*.4-.5);its*=1.-.55*smoothstep(.014,.003,crack_)*smoothstep(.03,.006,w_);
    its*=1.-.60*clamp(shut_/1.1,0.,1.)-(.35+.30*smoothstep(250.,700.,off))*plain_*vOwn.x;
    // (Where the columns aren't drawn one by one, one would still see their sides, looking along them, and against the light those are dark; and here and there some stand higher than the rest. The last ones that are drawn have sunk into the level ground: columnShapes.js CLOSE.)
    float alone_=plain_>.5?1.:by_>1.5?0.:smoothstep(55.,110.,off);if(alone_>0.){vec3 v_=normalize(vAt-cameraPosition);float low_=1.-smoothstep(.03,.42,-v_.y),to_=.5+.5*dot(normalize(v_.xz+1e-5),normalize(toSun.xz+1e-5)),k_=smoothstep(14000.,3000.,off)*alone_;vec4 l1_=texture2D(grain,mat2(.8,-.6,.6,.8)*g*.0335),l2_=texture2D(grain,mat2(.6,.8,-.8,.6)*g*.1205);its*=mix(1.,mix(.60,.30,to_)*(.62+.80*smoothstep(.30,.70,l1_.g*.55+l2_.r*.45)),low_*k_)*mix(1.,.88,k_);}
  }else{
    // Seams run across a column every step or so; what fell away left it a little narrower there.
    float line_=hy/(.62+.55*own2_)+own2_*7.,j_=.5-abs(fract(line_)-.5);uint h_=sown_(ivec2(int(mod(floor(line_),997.)),int(luck_*255.)),73);joint_=smoothstep(.05,.0,j_)*step(.35,float(h_&255u)/255.)*smoothstep(.20,.03,w_)*one_;its*=1.-.55*joint_;
    its=mix(its,vec3(.172,.118,.078),smoothstep(.46,.80,a1.b*.5+b_*.5)*.60);its*=mix(1.,.66+.68*luck_,one_);
    // (Bundles of columns, and the streaks that rain has left on them: those are what is seen from far off.)
    float bundle_=texture2D(grain,vec2(t_*.047,hy*.0031)).r*.6+texture2D(grain,vec2(t_*.0093,hy*.0017)).g*.4;its*=1.+2.6*(bundle_-.5)*mix(.45,1.,1.-one_);its*=1.-.45*(1.-one_)*smoothstep(.47,.38,texture2D(grain,vec2(t_*.0231+.3,hy*.0009)).b);
    float gap_=smoothstep(.17,.0,edge_)*smoothstep(1.1,.3,w_);its*=1.-.62*gap_*mix(1.,.75,side_);its*=mix(.42,1.,smoothstep(-.4,3.2,up_));its*=1.+.30*smoothstep(.22,.0,down_)*(g2-.1);
    if(plate_1>.5){its*=1.-.18*smoothstep(.5,1.5,w_);rough2.x+=-face_*2.1*one_*smoothstep(.9,.3,w_)+(luck_-.5)*.8*one_;}
  }
  // Salt, where the highest tides stood.
  its=mix(its,vec3(.43,.41,.37),(smoothstep(1.5,.0,abs(tide_-${n(TIDES[0])}))*.55+smoothstep(.8,.0,abs(tide_-${n(TIDES[1])}))*.32)*smoothstep(.25,.62,g1*.5+b_*.5)*smoothstep(9000.,3000.,off)*(1.-.85*plain_*(1.-wall_)*smoothstep(.05,.3,vOwn.x)*smoothstep(250.,700.,off)));
  its*=vec3(.86,.95,1.08)*shine_*mix(1.,.50,wet_);
  // Weed and crusts, as far up as the sea comes every day.
  its=mix(its,vec3(.052,.060,.030)*(.6+g2),smoothstep(1.7,.3,tide_)*smoothstep(.45,.75,a1.g*.6+a2.b*.4+.08)*.55);
  float film_=0.;
  // Rain stands in some of the tops, and in hollows of all of them that the spray reaches.
  if(top_>.5&&off<105.){float in_=edge_+.42*(a1.b-.5)+.22*(a2.g-.5),pool_=step(.50,own2_)*smoothstep(.20,.225,in_-.10*fract(luck_*3.7))*smoothstep(-.05,.35,hy)*smoothstep(.9,.2,shut_);film_=pool_*smoothstep(105.,50.,off);its*=1.-.45*film_;rough2*=1.-.97*film_;own_lean*=1.-film_;}
  float damp_=max(wet_,.30*smoothstep(.60,.74,a1.r*.5+a2.g*.5)*(1.-wall_))*(1.-film_)*(1.-.85*plain_*smoothstep(.02,.2,vOwn.x)*smoothstep(250.,700.,off));
  // From far off it has the colour the picture from space has there.
  its=mix(its,vHue*(.72+.35*vast.r+.25*wide.r),plain_*smoothstep(2500.,14000.,off)*.8);
  // (What the sunlit stone round about throws back: without it a cliff in the shade is black.)
  glow_+=its*sunTint*vec3(1.,.82,.66)*(.42*wall_*(.4+.6*smoothstep(-.5,6.,up_))+.06)*smoothstep(-.06,.14,toSun.y);
  c=its;bare=wall_;if(wall_>.5)juts=way_*rough2.x*.95+vec3(0.,1.,0.)*(rough2.y*.8);else own_lean+=rough2*.75;flat_=0.;if(top_<.5&&wall_<.5)flat_=.12;rough_=mix(mix(.94,.42,damp_),.035,film_);}`;
