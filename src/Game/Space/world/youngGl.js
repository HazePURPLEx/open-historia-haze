/*! Open Historia — how the homes of the thirty young peoples are drawn © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// One world each, and each with something of its own that tells it from any other, seen from orbit. One recipe for all of them (`youngParts`, in the four places of globeGl.js), and a row for each:
// `sea` how much of it lies under water (0 to 1), its colours, `air` its cloud, `lay` what is done to the lie of the land, `mark` what is done to its colours, `lamps` how much shines after dark
// (none while they have only fire). In a mark: `up_` how far the ground stands over the water, `land_` 1 on land, `shiny_` how much it mirrors, `glow_` what shines by itself at night.
const row = (sea, deep, shoal, low, mid, high, wood, more = {}) => Object.freeze({ sea, deep, shoal, low, mid, high, wood, air: 0.5, lamps: 0, lay: "", mark: "", freq: 1.5, warp: 0.5, ...more });

export const YOUNG = Object.freeze([
  // 1. Hills cut into steps from pole to pole, with water standing on them.
  row(0.42, [0.01, 0.07, 0.10], [0.08, 0.26, 0.26], [0.20, 0.24, 0.10], [0.17, 0.22, 0.10], [0.32, 0.31, 0.26], [0.05, 0.11, 0.05], { lamps: 0.25, far: { air: [82, 66, 42, 60] },
    lay: "{float k=st(.50,.56,h),s=h*26.;h=mix(h,(floor(s)+st(.66,1.,fract(s)))/26.,k);}",
    mark: "{float s=h0*26.,f=fract(s+.02),rim=st(.52,.70,f),pool=st(.44,.50,n3(ragged_(wp,15.,.6)+floor(s)*3.7)),hi=land_*st(.015,.05,up_);vec3 grass_=mix(vec3(.085,.13,.035),vec3(.23,.22,.075),n3(wp*22.+floor(s)*5.1));col=mix(col,grass_*(.75+.5*n1),hi*.9);col=mix(col,vec3(.085,.17,.19),pool*(1.-rim)*hi*.95);col=mix(col,vec3(.19,.155,.115)*(.7+.6*n1),rim*hi);col=mix(col,vec3(.50,.45,.36),st(.09,.0,abs(f-.52))*hi*.55);shiny_=max(shiny_,pool*(1.-rim)*hi);}" }),
  // 2. White ice, ridged in one great shell from pole to pole: whorls on whorls, a blue cliff on the inner side of each.
  row(0.0, [0, 0.05, 0.08], [0.1, 0.3, 0.36], [0.60, 0.67, 0.71], [0.72, 0.78, 0.81], [0.86, 0.89, 0.90], [0.66, 0.72, 0.77], { air: 0.14, freq: 2.2,
    lay: "{vec3 c=normalize(vec3(.35,.72,.60)),e1=normalize(cross(c,vec3(1.,0.,0.))),e2_=cross(c,e1);float d=acos(clamp(dot(w,c),-1.,1.)),q=atan(dot(w,e2_),dot(w,e1))/6.2831853+3.1*log(d+.05)+(h-.5)*.50,t=fract(q),k=fract(q*6.);h=h*.10+.44+.10*pow(t,2.)*st(1.,.95,t)*st(.02,.14,d)+.022*pow(k,2.)*st(1.,.93,k)*st(.05,.2,d);}",
    mark: "{vec3 c=normalize(vec3(.35,.72,.60)),e1=normalize(cross(c,vec3(1.,0.,0.))),e2_=cross(c,e1);float d=acos(clamp(dot(wp,c),-1.,1.)),q=atan(dot(wp,e2_),dot(wp,e1))/6.2831853+3.1*log(d+.05)+(fbm((wp+(vec3(fbm(wp*2.+S,4),fbm(wp*2.+S+9.,4),fbm(wp*2.+S+17.,4))-.5)*WARP)*FREQ+S,7)*.8+.1-.5)*.50,many=1.;col=mix(vec3(.63,.71,.76),vec3(.88,.90,.91),st(.3,.7,fbm(wp*3.+S,5)))*(.90+.16*n1);for(int k=0;k<5;k++){float wide_=(d+.05)/(3.1*many),seen_=st(3.,14.,wide_*R),t=fract(q*many+(n1-.5)*.22*float(k)),e_=max(.02,1.5/(wide_*R));if(seen_>0.){float face_=st(e_,.0,t-.10)*st(.0,e_,t),crest_=st(.45,.98,t)*st(1.,1.-e_,t);vec3 deep_=mix(vec3(.05,.27,.38),vec3(.24,.52,.62),st(.3,.7,n1));col=mix(col,deep_,face_*seen_*(k==0?.80:.42)*st(.25,.6,fbm(wp*5.*many+S,3)+.12));col=mix(col,vec3(.95,.96,.97),crest_*seen_*.5);col*=1.-.14*seen_*st(.75,.12,t)*st(.0,.12,t);}many*=6.;}}" }),
  // 3. Blue ice under strain: long dark leads side by side, right across it, and steam over them.
  row(0.0, [0, 0.05, 0.08], [0.1, 0.3, 0.36], [0.22, 0.42, 0.52], [0.40, 0.58, 0.66], [0.75, 0.83, 0.86], [0.15, 0.34, 0.45], { air: 0.3, lamps: 0.2,
    mark: "{float s=dot(wp,normalize(vec3(.35,.80,.30)))*7.+fbm(wp*1.8+S,4)*2.2,k=floor(s),f=abs(fract(s)-.5);float w_=.02+.08*hs(ivec3(int(k),4,1)),lead=st(w_,w_*.45,f+(n2-.5)*.05),thin=st(.93,.99,ridge(wp*vec3(5.,12.,5.)+S,4));col=mix(col,vec3(.85,.90,.92),st(w_*3.2,w_*1.2,f+(n1-.5)*.06)*.7);col=mix(col,vec3(.006,.045,.065),max(lead,thin*.6));shiny_=max(shiny_,lead);mist_=st(.14,.0,f)*st(.55,.75,fbm(wp*6.+S+drift,4))*.6;}" }),
  // 4. Gold grass from sea to sea, and black woods that grow in rings.
  row(0.38, [0.01, 0.06, 0.13], [0.05, 0.25, 0.32], [0.34, 0.235, 0.085], [0.43, 0.305, 0.12], [0.34, 0.24, 0.15], [0.29, 0.19, 0.06], { lamps: 0.9, freq: 1.9,
    mark: "{for(int k=0;k<2;k++){float sc=k==0?4.2:9.;vec3 its;vec2 c=cell(ragged_(wp,sc,.42),its);float r0=.16+.20*its.x,here=step(.35,its.y),ring=st(.075,.030,abs(c.x-r0))+st(.040,.018,abs(c.x-r0*.48))*.8;ring=min(1.,ring)*st(.30,.48,fbm(wp*30.+S,3)+.10);col=mix(col,vec3(.022,.040,.018)*(.6+.8*n1),ring*here*land_*st(.008,.03,up_)*.95);}}" }),
  // 5. Fields in strips, coast to coast, and one straight road round the whole of it.
  row(0.50, [0.01, 0.07, 0.12], [0.07, 0.29, 0.31], [0.22, 0.25, 0.08], [0.34, 0.31, 0.12], [0.30, 0.25, 0.18], [0.06, 0.13, 0.04], { lamps: 1.0,
    mark: "{vec3 its;vec2 c=cell(ragged_(wp,5.5,.3),its);vec3 d1=normalize(its-.5);float strip=floor(dot(wp,d1)*78.),k=hs(ivec3(int(strip),int(its.x*99.),2));vec3 f=mix(vec3(.30,.27,.07),mix(vec3(.10,.17,.045),vec3(.42,.33,.12),step(.62,k)),step(.3,k));float tilled=land_*st(.010,.02,up_)*st(.16,.10,up_)*st(.34,.40,fbm(wp*4.+S+5.,4));col=mix(col,f*(.8+.4*n1),tilled*.85);float road=land_*st(.0026+px*.7,.0014,abs(dot(wp,normalize(vec3(.18,.92,-.34)))-.05));col=mix(col,vec3(.62,.57,.46),road*.9);glow_+=vec3(1.,.72,.38)*road*(.6+.6*step(.4,fract(atan(wp.z,wp.x)*90.)));}" }),
  // 6. Two woods that never mix: red on one half of the world, blue-black on the other.
  row(0.36, [0.01, 0.05, 0.09], [0.06, 0.20, 0.24], [0.25, 0.20, 0.12], [0.28, 0.22, 0.14], [0.42, 0.38, 0.32], [0.10, 0.10, 0.06], { lamps: 0.9,
    far: { paint: ["#7a4a34", "#8a2f28", "#a08c78", "#26323c"] },
    mark: "{float side=dot(wp,normalize(vec3(.75,.25,.45)))+.30*(fbm(wp*3.+S,5)-.5),grow=land_*st(.008,.03,up_)*st(.27,.17,up_)*st(.30,.46,fbm(wp*6.+S,5));vec3 a=mix(vec3(.155,.020,.014),vec3(.27,.062,.024),n1),b=mix(vec3(.010,.030,.050),vec3(.022,.070,.085),n1);col=mix(col,mix(b,a,st(-.012,.012,side)),grow*.95);}" }),
  // 7. Under a haze as white as milk, with round holes that open and close.
  row(0.40, [0.01, 0.09, 0.12], [0.08, 0.30, 0.28], [0.16, 0.24, 0.09], [0.20, 0.27, 0.12], [0.36, 0.34, 0.28], [0.05, 0.14, 0.05], { air: 0.1,
    far: { haze: 100, paint: ["#d9dcda", "#e6e8e6", "#f2f2f0", "#7f9478"], water: 0 },
    mark: "{vec3 its;vec2 c=cell(ragged_(wp,2.6,.35)+vec3(drift*.4),its);float hole=.12+.24*its.x+.05*sin(drift*20.+its.y*9.);mist_=mix(.96,0.,st(hole+.10,hole-.05,c.x))*(.90+.10*fbm(wp*8.,4));mist_=max(mist_,st(.05,.0,abs(c.x-hole-.06))*.98);}" }),
  // 8. No land: green rafts of weed as wide as countries, wound into wheels by the sea.
  row(1.0, [0.004, 0.035, 0.085], [0.012, 0.09, 0.16], [0.1, 0.2, 0.05], [0.1, 0.2, 0.05], [0.1, 0.2, 0.05], [0.1, 0.2, 0.05], { air: 0.35, lamps: 0.3,
    far: { paint: ["#2c5a30", "#4d6f35", "#6a8040", "#1d4a6a"], water: 45 },
    mark: "{vec3 q=wp;for(int i=0;i<7;i++){float f=float(i),y_=.86-f*.28;vec3 c=normalize(vec3(sqrt(max(.05,1.-y_*y_))*cos(f*2.4+.4),y_,sqrt(max(.05,1.-y_*y_))*sin(f*2.4+.4)));float d=acos(clamp(dot(q,c),-1.,1.)),am=(i%2==0?3.4:-3.4)*exp(-d*d*13.);float cs_=cos(am),sn_=sin(am);q=q*cs_+cross(c,q)*sn_+c*dot(c,q)*(1.-cs_);}float r0=fbm(q*3.4+S+drift,6),raft=st(.50,.56,r0),edge=st(.47,.50,r0)*(1.-raft);col=mix(col,mix(vec3(.030,.105,.028),vec3(.13,.19,.045),st(.55,.72,r0+(n1-.5)*.1)),raft*.95);col=mix(col,vec3(.03,.15,.14),edge*.7);shiny_*=1.-raft;lampland_=raft;}" }),
  // 9. A sea roofed over with round floating leaves, each as wide as a county.
  row(1.0, [0.006, 0.05, 0.06], [0.02, 0.12, 0.12], [0.1, 0.2, 0.05], [0.1, 0.2, 0.05], [0.1, 0.2, 0.05], [0.1, 0.2, 0.05], { air: 0.35, lamps: 1.0,
    far: { sea: [0.5, 0.75, 0.75], paint: ["#2c4a2c", "#47602f", "#5c7038", "#6a3a2a"], water: 84 },
    mark: "{float it=0.,crowd=st(.40,.62,fbm(wp*2.6+S,5));vec3 leaf=vec3(0.);for(int k=0;k<4;k++){float sc=k==0?5.:k==1?10.:k==2?21.:43.;if(R/sc<5.)break;vec3 its;vec2 c=cell(wp*sc+float(k)*7.,its);float rad_=.12+.33*its.x,on=st(rad_+px*sc,rad_,c.x)*step(k==0?.55:.92-crowd*.85,its.y)*(1.-it),rim=st(.035,.0,abs(c.x-rad_+.02));vec3 one=mix(mix(vec3(.026,.085,.026),vec3(.085,.135,.036),its.z),vec3(.17,.068,.035),step(.90,its.z));float vein=ridge(wp*sc*3.,3);one*=.62+.45*n1+.35*vein;one=mix(one,vec3(.21,.21,.11),rim*.45);one*=1.-.4*st(.08,.0,c.x);leaf=mix(leaf,one,on);it=max(it,on);}col=mix(col,leaf,it);shiny_*=1.-it*.75;lampland_=it*step(.5,hs(ivec3(floor(wp*9.))));}" }),
  // 10. A green world full of round shafts, deeper than daylight reaches.
  row(0.22, [0.01, 0.07, 0.10], [0.07, 0.27, 0.25], [0.09, 0.19, 0.055], [0.12, 0.22, 0.07], [0.25, 0.27, 0.16], [0.04, 0.11, 0.035], {
    lay: "{vec3 its;for(int k=0;k<2;k++){vec2 c=cell(ragged_(w,k==0?3.6:9.,.10)+3.,its);float r0=.07+.30*its.x*its.x;h+=(.05*st(r0+.16,r0,c.x)-.26*st(r0+.01,r0-.06,c.x))*step(.40,its.y)*step(.44,h);}}",
    mark: "{vec3 its;for(int k=0;k<2;k++){float sc=k==0?3.6:9.;vec2 c=cell(ragged_(wp,sc,.10)+3.,its);float r0=.07+.30*its.x*its.x,on=step(.40,its.y)*step(LEVEL+.0,fbm((wp+(vec3(fbm(wp*2.+S,4),fbm(wp*2.+S+9.,4),fbm(wp*2.+S+17.,4))-.5)*WARP)*FREQ+S,5)*.8+.15);float in_=st(r0+.004,r0-.004,c.x)*on;col=mix(col,vec3(.17,.145,.10)*(.6+.5*sin(c.x*260.)),in_);col=mix(col,vec3(.002,.008,.009),st(r0*.96,r0*.62,c.x)*on);col=mix(col,vec3(.024,.09,.02),st(.10,.0,c.x-r0)*(1.-in_)*on*.6);shiny_*=1.-st(r0+.05,r0,c.x)*on;}}" }),
  // 11. Water everywhere, and in it five whirlpools that never stop.
  row(1.0, [0.008, 0.075, 0.115], [0.03, 0.17, 0.21], [0.3, 0.3, 0.2], [0.3, 0.3, 0.2], [0.3, 0.3, 0.2], [0.1, 0.2, 0.05], { air: 0.4, lamps: 0.2,
    mark: "{for(int i=0;i<12;i++){float f=float(i),y_=.88-f*.16;vec3 c=normalize(vec3(sqrt(max(.05,1.-y_*y_))*cos(f*2.4+2.2),y_,sqrt(max(.05,1.-y_*y_))*sin(f*2.4+2.2))),e1=normalize(cross(c,vec3(0.,1.,.01))),e2_=cross(c,e1);float d=acos(clamp(dot(wp,c),-1.,1.)),big=.24+.30*hs(ivec3(i,7,1)),way=i%2==0?1.:-1.;if(d<big*1.3){float a=atan(dot(wp,e2_),dot(wp,e1))*way,l_=log(d+.02),tw=a*2.+11.*l_-drift*60.,arm=.5+.5*sin(tw+(n2-.5)*1.6),foam=ridge(vec3(cos(tw*.5)*2.,sin(tw*.5)*2.,l_*5.+f)+(n1-.5)*.35,4),near_=st(big*1.25,big*.30,d);col=mix(col,vec3(.03,.15,.17),near_*.6*arm);col=mix(col,vec3(.001,.012,.024),st(big*.36,big*.04,d)*.98);col=mix(col,vec3(.50,.60,.61),st(.55,.92,foam)*(.25+.75*arm)*near_*st(big*.06,big*.22,d)*.75);}}}" }),
  // 12. Stone laid in barbs and bands, like the feathers of one bird.
  row(0.06, [0.01, 0.10, 0.12], [0.08, 0.3, 0.3], [0.33, 0.15, 0.075], [0.50, 0.29, 0.15], [0.66, 0.56, 0.42], [0.30, 0.12, 0.06], { air: 0.2, freq: 1.2,
    lay: "{vec3 its;vec3 q=ragged_(w,1.9,.55);vec2 c=cell(q,its);vec3 ax=normalize(its-.5),e=normalize(cross(ax,vec3(.3,1.,.2)));h+=.018*sin((dot(q,ax)+abs(dot(q,e))*.75)*13.*3.4558);}",
    far: { paint: ["#7c4a34", "#a5825f", "#c2a986", "#5c4a44"], style: "strata" },
    mark: "{vec3 its;vec3 q=ragged_(wp,1.9,.55);vec2 c=cell(q,its);vec3 ax=normalize(its-.5),e=normalize(cross(ax,vec3(.3,1.,.2)));float along=dot(q,ax),side=dot(q,e),t=(along+abs(side)*.75)*13.+(n2-.5)*1.2,barb=.5+.5*sin(t*6.2831853*.55),fine=.5+.5*sin(t*31.);vec3 a=mix(vec3(.185,.075,.040),vec3(.40,.285,.185),barb);a=mix(a,vec3(.075,.060,.060),st(.72,.98,.5+.5*sin(t*1.3))*.8);a*=.82+.30*fine;a=mix(a,vec3(.47,.40,.30),st(.022,.004,abs(side))*.6);col=mix(col,a*(.7+.6*n1),land_*.9);}" }),
  // 13. One cliff right round the world: high forest above it, low sea of mist beneath.
  row(0.34, [0.01, 0.08, 0.11], [0.07, 0.28, 0.27], [0.24, 0.28, 0.12], [0.10, 0.19, 0.07], [0.09, 0.17, 0.07], [0.05, 0.12, 0.045], { lamps: 0.9, air: 0.25,
    lay: "{float cut=dot(w,normalize(vec3(-.25,.90,.36)))+.42*(fbm(w*1.9+S,6)-.5);h=h*.55+.20+.24*st(-.006,.012,cut);}",
    mark: "{float cut=dot(wp,normalize(vec3(-.25,.90,.36)))+.42*(fbm(wp*1.9+S,6)-.5);col=mix(col,mix(vec3(.026,.075,.030),vec3(.20,.19,.10),st(.42,.62,fbm(wp*5.+S,6)+(n1-.5)*.1)),step(0.,cut)*.8);float river=st(.90,.98,ridge(wp*4.+S,4))*step(0.,cut);col=mix(col,vec3(.05,.13,.16),river);shiny_=max(shiny_,river);float face=st(.028,.0,abs(cut-.002));col=mix(col,mix(vec3(.10,.07,.055),vec3(.42,.35,.27),.5+.5*sin(cut*900.+n1*4.)),face);col=mix(col,vec3(.85,.89,.9),face*st(.80,.95,ridge(wp*34.+S,3))*.9);mist_=st(-.22,-.015,cut)*step(cut,.0)*st(.35,.62,fbm(wp*7.+S+drift*2.,5))*.85;}" }),
  // 14. Three round seas, all of one size, each with its ring of green.
  row(0.0, [0.01, 0.08, 0.12], [0.08, 0.31, 0.32], [0.42, 0.25, 0.12], [0.52, 0.34, 0.18], [0.60, 0.46, 0.30], [0.3, 0.18, 0.08], {
    far: { paint: ["#a47a50", "#b98f66", "#cfae88", "#8a5a34"], water: 25 },
    mark: "{float d=9.;for(int i=0;i<3;i++){float a=float(i)*2.0943951+1.1;d=min(d,acos(clamp(dot(wp,normalize(vec3(cos(a),.22,sin(a)))),-1.,1.)));}d=min(d,acos(clamp(dot(wp,vec3(0.,-1.,0.)),-1.,1.))+.42);float ragged=d+(n2-.5)*.035+(fbm(wp*5.+S,4)-.5)*.05;float sea_=st(.372,.366,ragged);vec3 water=mix(vec3(.10,.38,.37),vec3(.006,.07,.11),st(.36,.26,ragged));float green_=st(.56,.40,ragged+(fbm(wp*11.,4)-.5)*.16);col=mix(col,mix(vec3(.05,.15,.04),vec3(.17,.26,.07),n1),green_*.95);col=mix(col,vec3(.70,.62,.44),st(.016,.0,abs(ragged-.374))*.8);col=mix(col,water,sea_);shiny_=max(shiny_,sea_);}" }),
  // 15. Rivers like trees of silver, their crowns as wide as the land.
  row(0.40, [0.01, 0.07, 0.12], [0.10, 0.28, 0.28], [0.13, 0.20, 0.07], [0.20, 0.24, 0.10], [0.34, 0.30, 0.20], [0.05, 0.12, 0.04], { lamps: 0.9,
    mark: "{vec3 q=ragged_(wp,2.1,.75);float a_=1.-abs(n3(q+S)*2.-1.),b_=1.-abs(n3(q*2.9+S+4.)*2.-1.),c_=1.-abs(n3(q*7.7+S+8.)*2.-1.),d_=1.-abs(n3(q*19.+S+2.)*2.-1.),close_=st(.35,.85,a_),near_=st(.30,.8,b_)*close_;float river=max(st(.945,.965,a_),max(st(.92,.955,b_)*st(.15,.5,close_),max(st(.88,.94,c_)*st(.1,.4,near_)*.9,st(.82,.92,d_)*st(.15,.6,near_)*.6)))*land_;col=mix(col,mix(vec3(.022,.075,.026),vec3(.055,.125,.034),n1),land_*st(.1,.6,close_)*.9);col=mix(col,vec3(.38,.49,.51),river*.95);shiny_=max(shiny_,river);}" }),
  // 16. Plains of glass, where something once burned, that flash as the world turns.
  row(0.30, [0.01, 0.08, 0.10], [0.08, 0.30, 0.27], [0.18, 0.21, 0.08], [0.30, 0.25, 0.12], [0.38, 0.31, 0.21], [0.07, 0.13, 0.04], { lamps: 0.3, air: 0.3,
    mark: "{vec3 its;vec3 q=ragged_(wp,1.8,.85);vec2 c=cell(q,its);float on=step(.30,its.y)*land_,pane=st(.40,.385,c.x)*on,crack=st(.90,.98,ridge(wp*9.+S,3))+.6*st(.90,.98,ridge(wp*31.+S,3));vec3 g=mix(vec3(.006,.050,.040),vec3(.030,.135,.100),fbm(wp*7.+S,5));g=mix(g,vec3(.12,.30,.25),min(1.,crack)*.55);col=mix(col,vec3(.045,.035,.028),st(.52,.40,c.x)*on*.85);col=mix(col,g,pane*.97);shiny_=max(shiny_,pane*2.2);}" }),
  // 17. White woods on the shores of a copper sea.
  row(0.52, [0.13, 0.040, 0.012], [0.40, 0.16, 0.05], [0.58, 0.56, 0.50], [0.68, 0.67, 0.62], [0.34, 0.31, 0.28], [0.74, 0.74, 0.70], { lamps: 0.25,
    mark: "{float wood_=land_*st(.36,.52,fbm(wp*9.+S,5))*st(.24,.12,up_);col=mix(col,vec3(.80,.80,.76)*(.62+.6*n1),wood_*.9);col=mix(col,vec3(.10,.09,.08),land_*(1.-wood_)*.35);}" }),
  // 18. Two ranges of mountains curled like horns, white along the top.
  row(0.44, [0.01, 0.06, 0.11], [0.06, 0.24, 0.27], [0.11, 0.145, 0.055], [0.15, 0.165, 0.075], [0.30, 0.27, 0.23], [0.045, 0.09, 0.035], { lamps: 0.9,
    lay: "for(int i=0;i<5;i++){float t0=float(i),y_=.62-t0*.31;vec3 c=normalize(vec3(sqrt(1.-y_*y_)*cos(t0*2.4+.9),y_,sqrt(1.-y_*y_)*sin(t0*2.4+.9))),e1=normalize(cross(c,vec3(0.,1.,.01))),e2_=cross(c,e1);float d=acos(clamp(dot(w,c),-1.,1.))+(h-.5)*.10;if(d<.70){float a=atan(dot(w,e2_),dot(w,e1))*(i%2==0?1.:-1.),t=(log(max(d,.02))/.42-a)/6.2831853,f=abs(fract(t+.5)-.5)*d*2.4,in_=st(.70,.56,d)*st(.03,.07,d);h=mix(h,.55+(h-.5)*.25,st(.68,.46,d));h+=.40*st(.36*d,.0,f)*in_*(.45+.55*ridge(w*11.,5));}}",
    mark: "{col=mix(col,vec3(.13,.105,.09)*(.7+.6*n1),st(.13,.20,up_));col=mix(col,vec3(.88,.91,.93),st(.24,.31,up_+(n1-.5)*.05));}" }),
  // 19. Bare stone, and all that lives is down in the cracks: green threads over the whole of it.
  row(0.0, [0.01, 0.10, 0.10], [0.08, 0.3, 0.3], [0.34, 0.27, 0.20], [0.44, 0.36, 0.27], [0.55, 0.48, 0.38], [0.24, 0.19, 0.14], { air: 0.15, lamps: 0.3,
    lay: "h-=.20*st(.84,.95,ridge(b*2.9+S,4))+.10*st(.86,.96,ridge(b*8.+S,3));",
    mark: "{vec3 b=wp+(vec3(fbm(wp*2.+S,4),fbm(wp*2.+S+9.,4),fbm(wp*2.+S+17.,4))-.5)*WARP;float a=st(.86,.95,ridge(b*2.9+S,4)),c=st(.88,.96,ridge(b*8.+S,3));col=mix(col,vec3(.10,.065,.04),max(st(.78,.86,ridge(b*2.9+S,4)),c)*.75);col=mix(col,mix(vec3(.03,.16,.035),vec3(.12,.34,.07),n1),max(a,c*.75));col=mix(col,vec3(.03,.24,.26),st(.96,.985,ridge(b*2.9+S,4)));}" }),
  // 20. Dark red rock with lakes of quicksilver.
  row(0.30, [0.30, 0.32, 0.34], [0.42, 0.44, 0.45], [0.17, 0.045, 0.028], [0.27, 0.085, 0.045], [0.40, 0.19, 0.11], [0.09, 0.03, 0.02], { air: 0.12, freq: 2.6,
    mark: "{col=mix(col,vec3(.03,.018,.016),st(.022,.0,abs(up_-.004))*.85);shiny_*=1.9;}" }),
  // 21. More pond than land: a hundred thousand round pools, each with its own colour.
  row(0.12, [0.01, 0.08, 0.09], [0.07, 0.24, 0.22], [0.10, 0.17, 0.05], [0.15, 0.20, 0.07], [0.24, 0.24, 0.12], [0.05, 0.11, 0.035], {
    mark: "{for(int k=0;k<4;k++){float sc=k==0?6.:k==1?13.:k==2?27.:55.;if(R/sc<5.)break;vec3 its;vec2 c=cell(ragged_(wp,sc,.50)+float(k)*5.,its);float r0=.10+.30*its.x*its.x+(k==0?.0:.05),here=step(k==0?.45:.30,its.y),on=st(r0+px*sc,r0,c.x)*here;vec3 pool=mix(vec3(.010,.060,.072),mix(vec3(.060,.105,.026),vec3(.135,.062,.026),step(.74,its.z)),step(.55,its.z));pool=mix(pool,pool*1.9+.012,st(r0-.10,r0,c.x));col=mix(col,vec3(.030,.055,.022),st(r0+.10,r0,c.x)*here*.7);col=mix(col,pool,on);shiny_=max(shiny_,on*.9);}}" }),
  // 22. A black sea, white beaches, and after dark every wave that breaks is lit.
  row(0.72, [0.006, 0.010, 0.014], [0.025, 0.05, 0.055], [0.80, 0.77, 0.70], [0.30, 0.31, 0.24], [0.42, 0.41, 0.36], [0.09, 0.13, 0.07], { air: 0.4, freq: 2.3,
    mark: "{col=mix(col,vec3(.85,.83,.77),land_*st(.045,.012,up_));float swell_=pow(.5+.5*sin(up_*230.+drift*160.+(n2-.5)*5.),7.);glow_+=vec3(.05,.75,.95)*(1.-land_)*st(-.17,-.0,up_)*swell_*(.35+.9*n1)*1.2;}" }),
  // 23. A shell of ice with a chain of round open seas in it, blue to the bottom.
  row(0.0, [0, 0.05, 0.08], [0.1, 0.3, 0.36], [0.60, 0.68, 0.73], [0.74, 0.80, 0.83], [0.88, 0.91, 0.92], [0.52, 0.63, 0.70], { air: 0.3, lamps: 0.25,
    mark: "{float best=9.;for(int i=0;i<15;i++){float f=float(i),a=f*.4189;vec3 c=normalize(vec3(cos(a),.42*sin(a*2.+.6),sin(a)));float k=hs(ivec3(i,3,3));best=min(best,acos(clamp(dot(wp,c),-1.,1.))/(.10+.10*k));}best+=(n2-.5)*.22+(fbm(wp*12.+S,4)-.5)*.25;float open_=st(1.02,.98,best);col=mix(col,vec3(.30,.55,.62),st(1.35,1.0,best)*.6);col=mix(col,mix(vec3(.05,.40,.45),vec3(.004,.07,.13),st(.95,.45,best)),open_);shiny_=max(shiny_,open_);float crack=st(.92,.985,ridge(wp*3.6+S,4));col=mix(col,vec3(.22,.45,.55),crack*.7*(1.-open_));}" }),
  // 24. Towns in rings round every lake, so that at night it is all circles of light.
  row(0.34, [0.01, 0.06, 0.10], [0.06, 0.25, 0.27], [0.07, 0.15, 0.06], [0.10, 0.17, 0.08], [0.24, 0.24, 0.18], [0.035, 0.09, 0.04], { lamps: 0.5,
    mark: "{for(int k=0;k<3;k++){float sc=k==0?3.6:k==1?8.:17.;if(R/sc<7.)break;vec3 its;vec2 c=cell(ragged_(wp,sc,.32)+S,its);float r0=.09+.20*its.x,on=step(.42,its.y)*land_*st(.0,.02,up_),lake=st(r0+px*sc,r0,c.x)*on;col=mix(col,mix(vec3(.05,.17,.18),vec3(.008,.055,.085),st(r0,r0*.6,c.x)),lake);shiny_=max(shiny_,lake);float town_=0.;for(int j=1;j<4;j++)town_+=st(.018+px*sc*.6,.006,abs(c.x-r0-.042*float(j)))*(1.1-.25*float(j));col=mix(col,vec3(.20,.185,.16),min(1.,town_)*.5*on);glow_+=vec3(1.,.66,.32)*town_*on*(.10+1.5*st(.42,.75,n3(wp*R*.34)));}}" }),
  // 25. Cloud in even stripes from pole to pole, never broken, green between.
  row(0.40, [0.01, 0.09, 0.11], [0.08, 0.32, 0.28], [0.10, 0.20, 0.06], [0.15, 0.23, 0.08], [0.32, 0.30, 0.20], [0.04, 0.12, 0.04], { lamps: 1.0, air: 0.0,
    mark: "{float la_=asin(clamp(wp.y,-1.,1.)),wob=fbm(vec3(wp.x*2.2,wp.y*7.,wp.z*2.2)+S+drift*2.,6)-.5,s=la_*3.5+wob*.55;float f=abs(fract(s)-.5),curl=fbm(ragged_(wp*vec3(1.,2.2,1.),7.,1.6)+drift*3.,6)-.5;mist_=st(.17,.36,f+curl*.42)*.97;}" }),
  // 26. Copper-red jungle round a turquoise sea.
  row(0.48, [0.006, 0.20, 0.22], [0.10, 0.52, 0.46], [0.36, 0.105, 0.035], [0.30, 0.075, 0.030], [0.46, 0.26, 0.14], [0.20, 0.035, 0.020], { lamps: 0.3,
    far: { paint: ["#8a3a26", "#7c2f20", "#a8714e", "#4e3a24"] },
    mark: "{float w_=land_*st(.008,.02,up_);col=mix(col,mix(vec3(.16,.030,.018),vec3(.30,.105,.036),fbm(wp*24.+S,4)),w_*.8);col=mix(col,vec3(.045,.060,.022),w_*st(.50,.66,fbm(wp*5.+S+9.,6))*.85);col=mix(col,vec3(.74,.62,.42),land_*st(.010,.0,up_)*.9);}" }),
  // 27. A golden sea, so shallow that the light comes back up from its floor.
  row(0.86, [0.20, 0.115, 0.012], [0.62, 0.43, 0.09], [0.70, 0.58, 0.32], [0.20, 0.24, 0.08], [0.32, 0.30, 0.18], [0.06, 0.13, 0.05], { air: 0.45, freq: 2.0,
    far: { paint: ["#64491f", "#86662a", "#a8853c", "#596a54"], water: 0 },
    mark: "{float rip=ridge(wp*13.+(n2-.5)*2.+S,4);col=mix(col,vec3(.75,.56,.16),(1.-land_)*st(.70,.92,rip)*.45);col=mix(col,vec3(.05,.12,.07),(1.-land_)*st(.58,.72,fbm(wp*5.+S+4.,5))*.7);}" }),
  // 28. Land of black six-sided stones, as if laid by hand, with moss in the joints.
  row(0.46, [0.01, 0.08, 0.11], [0.06, 0.28, 0.27], [0.055, 0.055, 0.058], [0.10, 0.10, 0.105], [0.20, 0.20, 0.20], [0.03, 0.03, 0.03], { air: 0.4,
    mark: "{vec3 its;vec2 u;vec3 a_=abs(wp);u=a_.x>a_.y&&a_.x>a_.z?wp.yz/a_.x:a_.y>a_.z?wp.xz/a_.y:wp.xy/a_.z;u=atan(u)*1.2732;for(int k=0;k<2;k++){float sc=k==0?13.:39.;if(R/sc<9.)break;vec2 g=u*sc,r_=vec2(1.,1.7320508),h_=r_*.5,a=mod(g,r_)-h_,c=mod(g-h_,r_)-h_,q=dot(a,a)<dot(c,c)?a:c;vec2 id=g-q;q=abs(q);float e=.5-max(dot(q,normalize(r_)),q.x),tone_=hs(ivec3(ivec2(round(id*4.)),k));float on=land_*st(.008,.02,up_);col=mix(col,mix(vec3(.030,.030,.034),vec3(.17,.17,.175),tone_)*(.7+.6*n1),on*(k==0?.85:.45));col=mix(col,vec3(.060,.125,.030),st(k==0?.10:.12,.03,e+(n1-.5)*.04)*on*(k==0?.95:.5));}}" }),
  // 29. Sand in rings round rings, blown by winds that meet over the same spots for ever.
  row(0.0, [0.01, 0.1, 0.1], [0.1, 0.3, 0.3], [0.60, 0.40, 0.26], [0.72, 0.53, 0.37], [0.84, 0.70, 0.54], [0.46, 0.27, 0.16], { air: 0.12,
    lay: "{vec3 its;vec2 c=cell(w*1.55+S+(h-.5)*.35,its);h=h*.35+.33+.035*sin(c.x*88.)*st(.02,.10,c.y-c.x)+.05*c.x;}",
    mark: "{vec3 its;vec2 c=cell(wp*1.55+S+(fbm(wp*FREQ+S,5)*.8+.12-.5)*.35,its);float r_=.5+.5*sin(c.x*88.);col=mix(col,vec3(.36,.18,.10),pow(1.-r_,3.)*.55);col=mix(col,vec3(.90,.80,.66),pow(r_,5.)*.55);col=mix(col,vec3(.24,.12,.075),st(.10,.02,c.y-c.x)*.6);col=mix(col,vec3(.10,.05,.035),st(.045,.03,c.x));}" }),
  // 30. Winter on one half, and between the snow and the green a belt of woods in autumn that goes round with the year.
  row(0.42, [0.01, 0.06, 0.11], [0.06, 0.24, 0.28], [0.10, 0.19, 0.06], [0.13, 0.20, 0.08], [0.30, 0.28, 0.20], [0.04, 0.11, 0.04], { lamps: 0.3,
    far: { paint: ["#5d7a3c", "#a5622c", "#e4e9ec", "#4a6a34"] },
    mark: "{float cold=dot(wp,normalize(vec3(-.30,.86,.40)))+(fbm(wp*3.6+S,5)-.5)*.40+up_*.5;float belt=st(.02,.10,cold)*st(.36,.28,cold);vec3 leaf=mix(vec3(.27,.050,.014),vec3(.40,.20,.03),st(.10,.25,cold+(n1-.5)*.10));col=mix(col,leaf*(.6+.7*n1),belt*land_*.95);float snow_=st(.30,.38,cold+(n1-.5)*.06);col=mix(col,vec3(.86,.89,.92),snow_*mix(st(.50,.58,cold),1.,land_));shiny_*=1.-snow_*st(.50,.58,cold);}" }),
]);

// The same colours for the small ball it is from far off. (`far`: where the mark covers so much that the ground's own colours would be wrong: { paint, sea, water, haze }.)
const hex = (c) => `#${c.map((v) => Math.round(255 * Math.min(1, v * 0.9) ** (1 / 2.2)).toString(16).padStart(2, "0")).join("")}`, SHOAL = [44, 126, 138];
export const youngBall = (n) => { const it = YOUNG[n - 1]; return { paint: [it.low, it.mid, it.high, it.wood].map(hex), sea: it.shoal.map((v, k) => (255 * (v * 0.6) ** (1 / 2.2)) / SHOAL[k]), water: it.sea * 100, haze: it.air * 90, thin: [12, 19, 20, 29].includes(n), ...it.far }; };

const V = (c) => `vec3(${c.map((n) => n.toFixed(4)).join(",")})`, F = (n) => n.toFixed(4);
export const youngParts = (n) => {
  const it = YOUNG[n - 1]; if (!it) return null; const level = it.sea >= 1 ? 9 : it.sea <= 0 ? -9 : 0.335 + it.sea * 0.40, sea = level > 5 || level < -5 ? 0.55 : level;
  return { reach: 1.16, head: `
#define S ${F(n * 13.7 % 61)}
#define LEVEL ${F(level)}
#define WARP ${F(it.warp)}
#define FREQ ${F(it.freq)}
vec3 ragged_(vec3 w,float sc,float by){vec3 q=w*sc;return q+(vec3(fbm(q*.9+S+3.,5),fbm(q*.9+S+13.,5),fbm(q*.9+S+23.,5))-.5)*by;}
float lay(vec3 w){vec3 b=w+(vec3(fbm(w*2.+S,4),fbm(w*2.+S+9.,4),fbm(w*2.+S+17.,4))-.5)*WARP;float h=fbm(b*FREQ+S,7)*.80+.20*ridge(b*FREQ*2.6+S,5);${it.lay}return h;}`, ground: `
    float e_=max(.0024,1.3/R),px=1./R,h0=lay(wp),up_=LEVEL>5.?h0-.75:LEVEL<-5.?h0-.42:h0-LEVEL,land_=LEVEL>5.?0.:LEVEL<-5.?1.:st(-px*.6-.0006,px*.6+.0006,up_),shiny_=1.-land_,mist_=0.,lampland_=-1.;vec3 glow_=vec3(0.),sunw=unturned(SUN),t1=normalize(cross(wp,vec3(.1,1.,.2))),t2=cross(wp,t1);
    float hx=lay(normalize(wp+t1*e_))-h0,hy=lay(normalize(wp+t2*e_))-h0;vec3 nw=normalize(wp-(t1*hx+t2*hy)/e_*.115*land_);
    vec3 its0=mix(${V(it.low)},${V(it.mid)},st(.01,.10,up_));its0=mix(its0,${V(it.high)},st(.11,.24,up_+(n2-.5)*.05));its0=mix(its0,${V(it.wood)},st(.47,.60,fbm(wp*4.6+S+3.,5)+(n1-.5)*.08)*st(.20,.10,up_)*.85);its0*=.72+.56*n1;
    vec3 water=mix(${V(it.deep)},${V(it.shoal.map((n) => n * 0.72))},LEVEL>5.?st(.38,.72,h0)*.8:st(-.11,-.0,up_))*(.88+.2*n2);col=mix(water,its0,land_);col=mix(col,mix(${V(it.low)},vec3(.62,.55,.40),.5),land_*st(.007,.0,up_)*.6);
    ${it.mark}
    ex=0.;shine=0.;`, light: `
    {o=col*(li*max(0.,dot(nw,sunw))*st(-.05,.1,mu)+sky*.045*dl);vec3 hv=normalize(SUN+vec3(0.,0.,1.));float q=max(0.,dot(normalize(n+vec3((n1-.5)*.05,(n2-.5)*.05,0.)),hv));o+=li*shiny_*(pow(q,240.)*.85+pow(q,24.)*.06)*st(0.,.15,mu);
    vec3 cq=wp;for(int i=0;i<3;i++){float f=float(i)+S;vec3 c=normalize(vec3(cos(f*2.1),.55*sin(f*3.7),sin(f*2.1)));float d=acos(clamp(dot(cq,c),-1.,1.)),am=2.4*exp(-d*d*15.);float cs_=cos(am),sn_=sin(am);cq=cq*cs_+cross(c,cq)*sn_+c*dot(c,cq)*(1.-cs_);}
    vec3 bend_=vec3(fbm(wp*2.3+S+drift,4),fbm(wp*2.3+S+7.,4),fbm(wp*2.3+S+15.,4))-.5;float puff=fbm(cq*vec3(3.1,4.8,3.1)+bend_*1.3+S,7)+(fbm(cq*17.+bend_*4.,4)-.5)*.14,much=${F(it.air)},th=mix(.78,.50,much),c_=much>.01?st(th,th+.17,puff)*.94:0.;
    float sh=much>.01?st(th,th+.17,fbm(normalize(cq+(sunw-wp*dot(sunw,wp))*.012)*vec3(3.1,4.8,3.1)+bend_*1.3+S,5)):0.;o*=1.-.42*sh*(1.-c_);c_=max(c_,mist_);vec3 cw_=li*(max(0.,mu)*.95+.03)*mix(.68,1.02,st(.5,.85,puff+mist_*.2))*st(-.10,.25,mu)+sky*.05*dl;o=mix(o,cw_,c_);
    o=mix(vec3(dot(o,vec3(.3,.59,.11))),o,.84);float late=st(.12,-.10,mu),lamps=${F(it.lamps)};if(late>0.){float on=lampland_>=0.?lampland_:land_*st(.0,.01,up_);float f_=log2(R/2.4),k=floor(f_),a=st(.72,.90,n3(wp*exp2(k)+3.)),b=st(.72,.90,n3(wp*exp2(k+1.)+3.)),dot_=mix(a,b,fract(f_)),busy=st(.50,.68,fbm(wp*6.+S+31.,5))*st(.16,.03,LEVEL>5.?0.:up_);o+=(vec3(1.,.66,.32)*on*lamps*busy*(dot_*2.0+.10)+glow_)*late*(1.-c_*.85);}}`, end: "" };
};
