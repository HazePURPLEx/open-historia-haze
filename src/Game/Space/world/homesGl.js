/*! Open Historia — how the homes of the other peoples are drawn © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The worlds of the machines, and the one home of each of the other great powers, drawn as exoticGl.js draws the exotic ones: a program for each, made the first time one is looked at.
// The same four places in the picture: `head`, `ground`, `light`, `end`. Those that are no ball of ground at all (`end` alone) are followed along the line of sight, step by step or shell by shell.

// A ball laid out in squares: six faces, each cut into squares, and those into smaller ones, as often as chance has it. `its`: three numbers of the square's own; back come how high it stands, how far
// to its nearest edge (in balls), how large it is, and how often it was cut.
import { PLACES_HEAD } from "../made/planet/space.js";
import { youngParts } from "./youngGl.js";

// (`own` is the colour of its map where the ground is drawn: there the way from what he sees to the ball itself is called this.)
// (`st` may run down as well as up in these.)
const UNTURNED = "\n#undef st\n#define st(a,b,v) clear_(a,b,v)\nfloat clear_(float a,float b,float v){float t=clamp((v-a)/(b-a),0.,1.);return t*t*(3.-2.*t);}\nvec3 unturned(vec3 v){return own(v);}\n";
const SQUARES = UNTURNED + `
int face_(vec3 w,out vec2 u){vec3 a=abs(w);int f;if(a.x>=a.y&&a.x>=a.z){f=w.x>0.?0:1;u=w.yz/a.x;}else if(a.y>=a.z){f=w.y>0.?2:3;u=w.xz/a.y;}else{f=w.z>0.?4:5;u=w.xy/a.z;}u=atan(u)*1.27323954;return f;}
vec4 square(vec3 w,float first,int most,float cut,out vec3 its){vec2 u;int f=face_(w,u);float s=first,high_=0.,part=1.;int i=0;for(;i<most;i++){vec2 c=floor(u*s);its=h3(ivec3(ivec2(c),f*97+i*7));high_+=its.y*part;part*=.5;if(i>0&&its.x>cut||.785/s*R<5.)break;if(i<most-1)s*=2.;}
  vec2 q=fract(u*s);float e_=min(min(q.x,1.-q.x),min(q.y,1.-q.y));return vec4(high_/2.,e_/s*.785,.785/s,float(i));}
// Straight roads between the squares: how far to the nearest line of a net with so many to a face.
float net_(vec3 w,float s){vec2 u;face_(w,u);vec2 q=abs(fract(u*s+.5)-.5);return min(q.x,q.y)/s*.785;}`;
// A ball laid out in triangles, twenty large ones, each cut into so many along its edge (a multiple of three): the middle of the one a point is in, and how far to its edge.
const TRIANGLES = UNTURNED + `
const vec3 NC=vec3(-.5,-.80901699,.30901699);
const vec3 FIVE=vec3(.52573111,0.,.85065081),THREE_=vec3(0.,.35682209,.93417236);
mat3 folded(inout vec3 q){mat3 m=mat3(1.);for(int i=0;i<5;i++){vec2 s=vec2(q.x<0.?-1.:1.,q.y<0.?-1.:1.);q.xy*=s;m[0].xy*=s;m[1].xy*=s;m[2].xy*=s;float t=-2.*min(0.,dot(q,NC));q+=t*NC;if(t>0.)for(int k=0;k<3;k++)m[k]-=2.*dot(m[k],NC)*NC;}return m;}
vec4 triangle(vec3 w,float edge){float many=edge*.7557684;vec3 q=w;mat3 m=folded(q);vec3 n_=THREE_,f=q/dot(q,n_);vec3 ex_=normalize(FIVE-n_*dot(FIVE,n_)),ey_=cross(n_,ex_);vec2 g=vec2(dot(f,ey_),dot(f,ex_))*many;
  mat2 to=mat2(1.,0.,-.57735027,1.15470054);vec2 a=to*g,b=floor(a),c=a-b;float up=c.x+c.y>1.?1.:0.;vec2 mid=b+mix(vec2(1./3.),vec2(2./3.),up);vec3 bar=up<.5?vec3(c,1.-c.x-c.y):vec3(1.-c,c.x+c.y-1.);
  vec2 back=mat2(1.,0.,.5,.8660254)*mid/many;vec3 c3=normalize(n_+ey_*back.x+ex_*back.y);return vec4(normalize(transpose(m)*c3),min(bar.x,min(bar.y,bar.z))*.8660254/many);}`;

export const homeParts = (odd) => { const it = odd > 100 ? youngParts(odd - 100) : HOMES[odd]; return it && odd > 100 ? { ...it, head: UNTURNED + it.head } : it; };

export const HOMES = Object.freeze({
  // The city the machines keep. Its builders are gone; every street is swept, every light is on. Black from pole to pole, and no sea is left: districts of every size, avenues as thin as hairs of which only some are lit,
  // and the light gathered round the great towers. It is the same city one stands in on the ground (open/streets.js).
  11: { reach: 1.16, head: SQUARES + `
    // The avenues of one net, so many to a face: each runs on for a while and ends, and only a part of them is lit. \`w_\`: how much of a square one point of the screen is.
    float ways_(vec2 u,vec2 w_,float n,int f,float part){vec2 q=u*n,w=min(w_*n,vec2(1.));float far_=1.-st(.07,.24,max(w.x,w.y));if(far_<=0.)return 0.;vec2 d=abs(fract(q+.5)-.5),at=floor(q+.5);vec3 a=h3(ivec3(int(at.x),int(floor(q.y/7.+at.x*.37)),f*13+int(n))),b=h3(ivec3(int(at.y),int(floor(q.x/7.+at.y*.37)),f*13+int(n)+5));
      return far_*max(step(1.-part,a.x)*(.25+.75*a.y*a.y)*st(w.x*.9,w.x*.1,d.x),step(1.-part,b.x)*(.25+.75*b.y*b.y)*st(w.y*.9,w.y*.1,d.y));}
    // Lit windows, as many squares to a face as the screen can show: \`much\` of them, each as bright as chance has it.
    float panes_(vec2 u,int f,float much,float e_){float n=exp2(e_);vec3 k=h3(ivec3(ivec2(floor(u*n)),f*31+int(e_)));return step(1.-much,k.x)*(.25+1.5*k.y*k.y*k.y);}
    // How near the next of the great towers is (in balls), and how large that one is.
    float tower_(vec2 u,int f,out float large){vec2 q=u*22.,c=floor(q);float best=9.;large=0.;for(int i=-1;i<2;i++)for(int k=-1;k<2;k++){vec2 at=c+vec2(i,k);vec3 h=h3(ivec3(ivec2(at),f*41+19));if(h.x<.62)continue;float d=length(at+.15+.7*h.yz-q)/22.*.785;if(d<best){best=d;large=(h.x-.62)/.38;}}return best;}`, ground: `
    vec3 its,sunw=unturned(SUN),toSun=normalize(sunw-wp*dot(sunw,wp));float px=1./R;vec2 u0;int f0=face_(wp,u0);
    vec2 fw_=clamp(fwidth(u0),vec2(px*.5),vec2(px*1.7/max(z,.10)));/* (Where two faces meet, fwidth is of no use.) */vec4 sq=square(wp,56.,5,.42,its);float large,near_t=tower_(u0,f0,large),core_=(.35+.65*large)*exp(-near_t/(.010+.016*large));
    // (Where it is crowded and where it is quiet: great regions, and smaller ones in them.)
    float region=fbm(wp*3.1+4.,4),part_=fbm(wp*17.+9.,4),crowd=clamp(st(.34,.70,region*.55+part_*.45)*.8+.75*core_,0.,1.3)*(.55+.75*its.y);
    // (Black stone and steel, no two districts of quite the same height and tone.)
    float tone_=mix(.5,its.z,st(2.,6.,sq.z*R));vec3 stone=mix(vec3(.020,.024,.030),vec3(.074,.086,.102),clamp(tone_*.45+.75*(part_-.25)+.25*core_,0.,1.));stone*=(.80+.40*n1)*mix(vec3(1.),vec3(1.05,1.40,1.85),st(6000.,60000.,R));
    // (Nearer by, the quarters, the wards in them and at last the single blocks: each only while a square of it is wide enough to be seen.)
    vec2 qu=u0*3072.;float wq=max(fw_.x,fw_.y)*3072.;
    {float a_=1.-st(.12,.45,wq),b_=1.-st(.12,.45,wq*5.),c_=1.-st(.10,.40,wq*40.);
      if(a_>0.){vec3 k=h3(ivec3(ivec2(floor(qu)),f0*97+61));stone*=mix(1.,.45+1.1*k.y*k.y+.25*step(.9,k.x),a_);}
      if(b_>0.){vec3 k=h3(ivec3(ivec2(floor(qu*5.)),f0*97+62));stone*=mix(1.,.40+1.25*k.y*k.y+.9*step(.94,k.x),b_);}
      if(c_>0.){vec2 g=qu*40.;vec3 k=h3(ivec3(ivec2(floor(g)),f0*97+63));vec2 q=abs(fract(g)-.5);stone*=mix(1.,(.55+.9*k.y)*(1.15-.9*st(.34,.40,max(q.x,q.y))),c_);}}
    // (What stands higher throws its shadow over what lies next to it.)
    float shade=1.,slope=max(.05,dot(wp,sunw))/max(.12,length(sunw-wp*dot(sunw,wp)));for(int i=1;i<5;i++){vec3 k;float away=.00035*float(i)*(1.+.5*float(i));vec4 s2=square(normalize(wp+toSun*away),56.,5,.42,k);shade=min(shade,1.-.8*st(0.,.35,s2.x-sq.x-away*slope*90.));}
    col=stone*(1.-.35*st(px*1.6,px*.2,sq.y)*st(3.,9.,sq.z*R));ex=0.;shine=0.;`,
    light: `
    {float day_=st(-.26,.34,mu);o=col*(li*day_*(.16+.84*max(0.,mu))*mix(.25,1.,shade)+vec3(.012,.016,.026)*dl*2.);vec3 hv=normalize(SUN+vec3(0.,0.,1.));float q=max(0.,dot(n,hv));o+=li*(pow(q,26.)*.022+pow(q,160.)*.05*its.z)*shade*st(0.,.15,mu);
    // The lights, never out. By day only the brightest of them come through.
    vec3 cold=vec3(.62,.84,1.),pale=vec3(1.,.93,.82);float late=st(.40,-.24,mu),e_=clamp(log2(R*.80),6.,17.),f_=floor(e_),flat_z=st(.10,.55,z),much=.05+.50*crowd,mean=much*.62;
      float panes=mix(mean,mix(panes_(u0,f0,much,f_),panes_(u0,f0,much,f_+1.),e_-f_),flat_z)*(.30+crowd);
      float ways=ways_(u0,fw_,56.,f0,.30)*.9+ways_(u0,fw_,224.,f0,.16+.30*crowd)*.75+ways_(u0,fw_,896.,f0,.14+.36*crowd)*.65+ways_(u0,fw_,3072.,f0,.55)*.55;
      float tall=large*(st(px*1.5,0.,near_t)*1.6+exp(-near_t*260.)*.50+exp(-near_t*70.)*.10);
      o+=(mix(cold,pale,.25*its.x)*panes*mix(.014,.26,late)+cold*ways*(.35+.8*crowd)*mix(.10,.46,late)+cold*tall*mix(.10,.80,late));}`, end: "" },
  // The forge of the machines' fleet: a whole world turned into one engine. Drums of black iron, one on the other, each turning by itself, and the fire they turn round.
  12: { reach: 1.12, head: SQUARES + `
    const int DRUMS=11;
    float slot(float y,out float n_){float t=(y+1.)*.5*float(DRUMS);t+=.34*sin(t*2.1);n_=floor(t);float f=fract(t);return min(f,1.-f)/float(DRUMS)*2.;}
    float iron(vec3 w,out float drum,out float turn_){float gap=slot(w.y,drum);float k=hs(ivec3(int(drum),3,8));turn_=atan(w.z,w.x)+drift*(k>.5?9.:-7.)*(.5+k);float teeth=step(.5,fract(turn_*(18.+floor(k*4.)*6.)/6.2831853*6.));float g=(k>.72?.046:.007+.010*k)+.007*teeth;float flat_=length(w)-1.;return max(flat_,g-gap);}`,
    ground: "", light: "", end: `
    if(r<1.){vec3 sunw=own(SUN);float t=sqrt(1.-r2),drum,turn_,d=1.;bool hit=false,core=false;vec3 w;float hot_=0.;
      for(int i=0;i<64;i++){w=own(vec3(p,t));d=iron(w,drum,turn_);float in_=length(w)-.80;hot_+=exp(-max(0.,in_)*20.)*.012;if(d<.0012){hit=true;break;}if(in_<.002){core=true;break;}t-=max(.0015,min(d,in_)*.7);if(t<-1.)break;}
      vec3 fire=vec3(1.6,.42,.06);o=vec3(0.);whole=1.;
      if(core){float m=fbm(w*9.+vec3(0.,drift*20.,0.),5);o=mix(vec3(.55,.045,.004),vec3(3.0,1.05,.20),st(.36,.74,m));}
      else if(hit){float deep=st(.995,.93,length(w)),lat=(w.y+1.)*.5*float(DRUMS);vec2 g=vec2(turn_/6.2831853,w.y);float nr=floor(mix(40.,84.,hs(ivec3(int(drum),1,1))));vec3 k=vec3(0.),k1_=vec3(0.);float e_=9.,sz=1.,tall=0.,pt=1.;vec2 s=vec2(nr,nr/3.);
        for(int i=0;i<6;i++){vec2 c=floor(g*s);k=h3(ivec3(ivec2(c),int(drum)*31+i));if(i==1)k1_=k;tall+=k.y*pt;pt*=.55;vec2 q=fract(g*s);vec2 far_=min(q,1.-q)/s*vec2(6.2831853*sqrt(max(.02,1.-w.y*w.y)),1.);e_=min(far_.x,far_.y);sz=1./s.y;if(i>0&&k.x>.62||sz*R<5.)break;if(i<5)s*=2.;}
        float px=1./R,seam=st(px*1.5,px*.2,e_),m0=max(0.,dot(normalize(w),sunw));vec3 nn_=normalize(normalize(w)+(k-.5)*.10+(k1_-.5)*.10),vv=own(vec3(0.,0.,1.)),hv=normalize(sunw+vv);float spec=pow(max(0.,dot(nn_,hv)),mix(24.,130.,k.z));
        vec3 metal=mix(vec3(.030,.031,.034),vec3(.115,.112,.108),k.y);metal=mix(metal,vec3(.16,.062,.028),step(.86,k.z)*.7);metal*=.75+.5*fbm(w*60.,4);
        vec3 li=vec3(1.25,1.2,1.12);float day_=st(-.04,.22,dot(normalize(w),sunw));o=metal*li*(m0*1.25+.010)*(1.-.55*seam)*(1.-.8*deep)+li*spec*mix(.05,.5,k.z)*day_*(1.-seam)*(1.-deep);
        // (Hatches that stand open, and the glow that comes out of every slot.)
        float gate=step(.955,k.x)*step(sz,.012)*st(.50,.62,fbm(w*4.+20.,3)+.08)*st(px*.6,px*1.8,e_);float breath=.7+.3*sin(drift*60.+k.y*40.);o+=fire*gate*(.7+1.1*k.z)*breath;float gap=slot(w.y,lat);o+=fire*(st(.0,.35,deep)*(.30+1.5*deep*deep)+exp(-gap*60.)*.10)*(.5+.8*fbm(vec3(turn_*5.,drum,drift*10.),2))*(.55+.45*step(.5,fract(turn_*90.)));
        float row_=st(px*1.1,0.,abs(gap-.034))*step(.55,hs(ivec3(int(floor(turn_*110.)),int(drum),5)));o+=vec3(1.,.62,.28)*row_*mix(.25,1.1,st(.2,-.1,m0));}
      o+=fire*min(.5,hot_)*.9;o*=clamp((1.-r)*R+.2,0.,1.);}
    else{float hgt=r-1.;o=vec3(1.,.34,.08)*exp(-hgt/.012)*.10;}` },
  // The mind of the machines: a world that was taken apart to be thought with. Three shells, open, one inside the other, round one light; what it thinks runs along them.
  13: { reach: 1.3, head: TRIANGLES + `
    // One shell: twelve round openings, each with a ring in its edge and blades across it, and plates between. Back come how much of it is there, how near a seam, how far from an opening, and its kind of plate.
    vec4 shell(vec3 w,int k_,float px,out float line){vec3 q=w;folded(q);float five=acos(clamp(dot(q,FIVE),-1.,1.)),three=acos(clamp(dot(q,THREE_),-1.,1.)),hole=k_==0?.355:.44,out_=five-hole;vec4 tri=triangle(w,k_==0?12.:6.);vec3 f=q-FIVE*dot(q,FIVE);float a=atan(f.y,dot(f,vec3(.85065081,0.,-.52573111)));
      float k=hs(ivec3(round(tri.xyz*400.)));line=0.;
      if(k_==0){float plate=st(-px,px,out_)*(1.-step(.985,k));float iris=st(.018+px,.018,abs(out_+.045))+st(.0035+px,.0035,abs(out_+.095)),n_=30.,ray=abs(fract(a*n_/6.2831853)-.5)/n_*6.2831853*sin(five);iris=max(iris,st(.0030+px,.0030,ray)*step(-.10,out_)*step(out_,.0));line=st(px*1.6,.0,abs(out_-.008))*1.6+st(px*1.4,0.,abs(out_+.027))*.9+st(px*1.4,0.,abs(three-.115))*1.2+st(px*1.3,0.,abs(three-.09))*.6;return vec4(max(plate,min(1.,iris)),tri.w,out_,k);}
      float strut=st(.013+px,.013,q.y)+st(.020+px,.020,abs(out_))+st(.0045+px,.0045,abs(out_+.12))+st(.05+px,.05,three);line=st(px*1.6,.0,abs(out_))*1.5+st(px*1.5,0.,q.y)*1.2;return vec4(min(1.,strut),.03,out_,k);}`,
    ground: "", light: "", end: `
    {vec3 cold=vec3(.42,.84,1.),pure=vec3(.90,.98,1.);o=vec3(0.);float core=.36,px=1./R;float rad[3]=float[3](1.,.80,.60);vec3 sum=vec3(0.);float left=1.;
      for(int i=0;i<6;i++){bool front=i<3;int k_=front?i:5-i;float rr=rad[k_];
        if(i==3){if(r<core){float zc=sqrt(core*core-r2)/core;vec3 wc=own(vec3(p,zc*core))/core;float m=fbm(wc*5.+drift*20.,5),v_=st(.70,.95,ridge(wc*4.+m*1.5-drift*12.,4));sum+=left*(mix(cold,pure,st(.1,.9,zc))*(1.1+2.6*zc*zc)*(.62+.6*m)+pure*v_*1.6);left=0.;whole=1.;break;}
          // (Its light hangs in the whole of the inside.)
          sum+=left*cold*(exp(-(r-core)*6.5)*.80+.012)*st(1.,.9,r);}
        if(r>=rr)continue;float zz=sqrt(rr*rr-r2)*(front?1.:-1.);vec3 v=vec3(p,zz)/rr,w=own(v);float spin=drift*(k_==0?3.:k_==1?-22.:30.)+float(k_)*.9,c=cos(spin),s_=sin(spin);w=k_==2?vec3(w.x,w.y*c-w.z*s_,w.y*s_+w.z*c):vec3(w.x*c-w.z*s_,w.y,w.x*s_+w.z*c);
        float pw=px/max(.20,abs(v.z))/rr,line;vec4 s=shell(w,k_,pw,line);float cover=clamp(s.x,0.,1.)*clamp((rr-r)*R,0.,1.);
        vec3 fine_=triangle(w,k_==0?48.:24.).xyz;float grain_=hs(ivec3(round(fine_*900.)));vec3 metal=mix(vec3(.040,.046,.054),vec3(.115,.125,.135),s.w*.7+.3*grain_)*(.85+.3*fbm(w*40.,3));float seam=st(pw*2.,pw*.3,s.y);vec3 its;
        // What it thinks: rings of light that run out from every opening, along the seams of the plates.
        vec4 way=triangle(w,k_==0?48.:24.);float net=st(pw*1.4,0.,way.w)*st(2.,6.,.03*R),run=pow(fract(s.z*2.2-drift*70.+.10*s.w),12.)+.6*pow(fract(s.z*1.3-drift*41.+.45+.2*grain_),16.),busy=st(.42,.66,fbm(w*2.6+drift*9.,4));
        if(front){float m0=max(0.,dot(v,SUN));vec3 hv=normalize(SUN+vec3(0.,0.,1.)),nn_=normalize(v+(vec3(s.w,grain_,fract(s.w*7.))-.5)*.05);its=metal*(1.-.5*seam)*(vec3(1.3,1.27,1.2)*m0*(k_==0?1.:.25)+.012)+vec3(1.1)*pow(max(0.,dot(nn_,hv)),90.)*.42*(k_==0?1.:.2)*(1.-seam);its+=cold*(k_==0?.0:.30/(rr*rr))*(.25+.35*st(.12,.0,abs(s.z)));its+=cold*exp(-max(0.,s.z)*46.)*(k_==0?.16:.0);}
        else its=metal*cold*(1.35/(.30+rr))*(1.-.4*seam);
        its+=mix(cold,pure,.35)*(net*(.04+1.2*run)*(.15+busy)*st(-.02,.05,s.z)+line*(.55+.7*run))*(front?1.:.4)+vec3(1.,.72,.36)*step(.988,grain_)*.9*(k_==0?1.:0.);
        sum+=left*its*cover;left*=1.-cover;}
      o=sum;whole=r<1.?1.-left*st(.999,.80,r)*.35:0.;if(r>=1.)o=cold*exp(-(r-1.)/.035)*.05;}` },
  // The home of the Hurn: rust, wind, and canyons as deep as mountains are high. Five houses, and each has cut its hold into the rock.
  14: { reach: 1.16, head: UNTURNED + `
    // (Lamps, a few points of the screen each however near he is.)
    float lamps_(vec3 w){float e_=log2(R/1.5),f=floor(e_),a=st(.80,.93,n3(w*exp2(f)+3.)),b=st(.80,.93,n3(w*exp2(f+1.)+3.));return mix(a,b,fract(e_));}
    float canyon(vec3 w,int o_){vec3 b=w;for(int i=0;i<6+still;i++){int k=i<3?i:i-3;float v=fbm(i<3?w*2.1+(k==0?0.:k==1?9.:17.):w*13.+(k==0?1.:k==1?8.:15.),i<3?5:2)-.5;b+=v*(i<3?.62:.075)*vec3(k==0,k==1,k==2);}float all=0.;for(int i=0;i<2+still;i++)all+=ridge(i==0?b*1.45+3.:b*4.3+1.,o_)*(i==0?.66:.34);return all;}
    // (How high it stands: tableland, cut down in steps to the floor. hold_: how much of a town lies there: they keep to the rims and the upper steps, and break up into spots at their edges.)
    float land_(vec3 w,int o_,out float cut_,out float hold_){float c0=canyon(w,o_);cut_=st(.655,.80,c0);float gully=ridge(w*17.+4.,o_),steps_=cut_*4.+(gully-.6)*.9*cut_*(1.-cut_)*4.,s=clamp((floor(steps_)+st(.30,1.,fract(steps_)))/4.,0.,1.);float h_=fbm(w*9.,o_)*.22+(gully-.6)*.16*(1.-cut_*.7)-s;
      hold_=st(.03,.12,cut_)*st(.62,.30,cut_)*st(.51,.60,fbm(w*21.+13.,4));if(hold_>0.)hold_*=st(.44,.62,hold_*.30+.70*fbm(w*150.+3.,o_));return h_;}`, ground: `
    // (How high it is here, a step to either side, and nine steps towards the Sun, which tell what lies in the shade: all in one loop, so that Windows' compiler writes the canyons out once and not four times.)
    float cut_=0.,hold_=0.,h0=0.,hx=0.,hy=0.,e_=max(.0016,1.1/R),shade=1.;vec3 sunw=unturned(SUN),t1=normalize(cross(wp,vec3(.1,1.,.2))),t2=cross(wp,t1),toSun=normalize(sunw-wp*dot(sunw,wp));float slope=max(.06,dot(wp,sunw))/max(.10,length(sunw-wp*dot(sunw,wp)));
    for(int i=0;i<12+still;i++){float n_=float(i-2),away=.0026*n_*(1.+n_*.24),ca,cb,ht=land_(i==0?wp:normalize(wp+(i==1?t1*e_:i==2?t2*e_:toSun*away)),i<3?6:4,ca,cb);if(i==0){h0=ht;cut_=ca;hold_=cb;}else if(i==1)hx=ht-h0;else if(i==2)hy=ht-h0;else shade=min(shade,1.-st(.02,.14,ht-h0-away*slope*28.));}
    vec3 nw=normalize(wp-(t1*hx+t2*hy)/e_*.021);
    float layer=.5+.5*sin(h0*34.+fbm(wp*6.,3)*4.);vec3 rust=mix(vec3(.24,.058,.022),vec3(.47,.165,.062),fbm(wp*4.+2.,6));rust=mix(rust,vec3(.085,.026,.018),st(.46,.66,fbm(wp*2.6+31.,6))*.9);rust=mix(rust,vec3(.58,.31,.16),st(.60,.80,fbm(vec3(wp.x*5.,wp.y*15.,wp.z*5.)+(n2-.5)*2.,5))*.40);
    vec3 wallrock=mix(vec3(.12,.036,.022),vec3(.42,.19,.105),layer*.6+.4*n1);col=mix(rust,wallrock,st(.04,.25,cut_));col=mix(col,mix(vec3(.060,.022,.015),vec3(.20,.075,.035),fbm(wp*30.,4)),st(.70,.98,cut_)*.95);col*=.70+.6*n1;
    // (Nearer by: the lesser canyons between the great ones, hundreds of them, each with a dark side and a light one.)
    float lesser=0.;for(int i=0;i<3;i++){float s=i==0?150.:i==1?560.:2300.,k=st(1.6,6.,R/s);if(k<=0.)break;vec3 w=wp*s+(n2-.5)*2.;float a=fbm(w+5.,4)-.5,b=fbm(w+5.+toSun*.10,4)-.5,in_=st(.062,.022,abs(a))*st(.42,.54,fbm(wp*s*.16+7.,3));lesser=max(lesser,in_*k);col*=1.+k*in_*clamp((abs(b)-abs(a))*14.,-.55,.55);}
    col=mix(col,col*vec3(.50,.40,.38),lesser*.8);
    // (Towns of black stone, from here no more than soot along the rims; low down one sees that it is roofs, with lanes between.)
    float soot=.62+.5*fbm(wp*170.+9.,4),built=0.;vec3 stone=mix(vec3(.040,.026,.022),vec3(.105,.062,.046),fbm(wp*320.,3));if(hold_>.02){float s=5200.,k=st(3.,9.,R/s);if(k>0.){vec3 its;vec2 c1=cell(wp*s,its);built=k;stone*=mix(1.,(.55+1.1*its.x)*mix(.45,1.,st(.02,.16,c1.y-c1.x)),k);}}
    col=mix(col,stone,clamp(hold_*soot*1.15,0.,.9));ex=0.;shine=0.;`,
    light: `
    {float m1=dot(nw,sunw);o=col*(li*max(0.,m1)*st(-.05,.1,mu)*mix(.05,1.,shade)+vec3(.05,.022,.012)*dl);float storm=st(.55,.76,fbm(vec3(wp.x*2.4,wp.y*6.5,wp.z*2.4)+vec3(drift*3.,0.,0.)+(n2-.5)*.7,6))*st(.75,.25,abs(wp.y+.1));o=mix(o,vec3(.60,.29,.145)*li*max(0.,mu),storm*.45);
    float late=st(.14,-.10,mu),busy=.25+1.3*st(.42,.66,fbm(wp*20.,4));vec3 fire=vec3(1.,.42,.11);float many=st(.40,.66,fbm(wp*110.+4.,4))*busy,lamps=hold_*(lamps_(wp)*2.6*many+.016*many*many*hold_);
    o+=fire*lamps*(late*1.15+.012)*(1.-storm*.7);
    // (On the floors of the deepest canyons the forges never go out.)
    float forge=st(.93,1.,cut_)*st(.55,.70,fbm(wp*8.+5.,4));o+=(vec3(1.,.22,.04)*forge*(.22+1.5*st(.80,.95,ridge(wp*40.+n1,3))))*(late*.8+.14);}`, end: "" },
  // The home of the Liss: one warm sea no deeper than a tree is high, with reefs, sand and gardens in it, towns on stilts, and a ring of docks as thin as a thread.
  15: { reach: 1.62, head: UNTURNED + `
    const vec3 AXIS=vec3(.30,.93,-.10);
    // How much there is to see of what is so fine (so many to a ball's half width), from close by only: over the station and lower. From farther off the ball is as it always was.
    float near_by_(float fine){return st(900.,2600.,R)*(1.-st(.10,.60,fine/R));}
    // Noise of so many sizes, folded into crests (1) or not (0).
    float folded_(vec3 q,int many,float fold){float s=0.,a=.5,t=0.;for(int i=0;i<many+still;i++){float v=n3(q);s+=a*mix(v,1.-abs(v*2.-1.),fold);t+=a;a*=mix(.5,.56,fold);q=vec3(q.x*1.6+q.y*1.2+7.1,-q.x*1.2+q.y*1.6+3.3,q.z*2.01+1.7);}return s/t;}
    float reef(vec3 w,out vec3 its,out vec2 c1){vec3 b=w+(vec3(fbm(w*3.,4),fbm(w*3.+9.,4),fbm(w*3.+17.,4))-.5)*.5;c1=cell(b*3.1,its);float ring=exp(-pow((c1.x-.20-.16*its.x)/.055,2.))*step(.30,its.y);return fbm(b*2.4+5.,6)*.62+.34*fbm(w*13.,5)+ring*.17-.03;}
    vec2 town(vec3 w,vec3 c,float size,out float a){vec3 e1=normalize(cross(c,vec3(0.,1.,.01))),e2_=cross(c,e1);vec2 q=vec2(dot(w,e1),dot(w,e2_))/size;float d=dot(w,c)<0.?9.:length(q);a=atan(q.y,q.x);return vec2(d,0.);}
    // Their towns and wild places, each where one comes down to it (made/planet/).
    ${PLACES_HEAD}`, ground: `
    vec3 its;vec2 c1;float up_=reef(wp,its,c1),e_=max(.002,1.2/R);float px=1./R;vec3 slope_=wp;places_(wp,vec2(n1,n2)-.5,up_,tint_,shines_);
    // (Close by: its coasts run in and out, there are bars and pools before them, and the floor of the sea shows patch by patch. Three sizes of that, its banks of sand, and the hills of its land here, a little to the east and a little to the north: all in one loop, or Windows' compiler takes ten seconds over it.)
    vec3 east_=normalize(cross(vec3(0.,1.,.01),wp)),north_=cross(wp,east_);float bits_[7],step_=max(1.6/R,.00008),sees_=near_by_(110.),sees2_=near_by_(760.),sees3_=near_by_(4600.);
    for(int i=0;i<7+still;i++){bits_[i]=.5;float much_=i==1?sees2_:i==2?sees3_:i>3&&up_<.535?0.:sees_;if(much_>0.){vec3 q=i==0?wp*110.:i==1?wp*760.+5.:i==2?wp*4600.+10.:i==3?wp*34.+2.:(wp+(i==5?east_*step_:i==6?north_*step_:vec3(0.)))*64.+3.;bits_[i]=mix(.5,folded_(q,i>3?7:3,i>3?1.:0.),i<3?much_:1.);}}
    up_+=(bits_[0]-.5)*.050+(bits_[1]-.5)*.016+(bits_[2]-.5)*.005;vec3 deep_=vec3(.002,.13,.17),mid_=vec3(.010,.37,.38),shoal=vec3(.16,.64,.56),sand=vec3(.74,.68,.52);
    float far_=st(.33,.555,up_);if(sees_>0.){/* (Banks of pale sand, beds of weed, and deep blue ways between them.) */far_=clamp(mix(far_,far_*st(.30,.62,bits_[3])*1.12+(bits_[0]-.5)*.55+(bits_[1]-.5)*.28,sees_),0.,1.);}float rip=ridge(wp*46.+n2*2.,3);vec3 water=mix(deep_,mid_,st(.0,.55,far_));water=mix(water,shoal,st(.45,.98,far_));water=mix(water,vec3(.015,.24,.20),st(.50,.72,fbm(wp*17.,4))*st(.2,.8,far_)*.55);water*=.86+.22*n1+.12*(rip-.6)*far_;water*=1.+far_*((bits_[1]-.5)*.55+(bits_[2]-.5)*.45);
    float dry=st(.565,.578,up_),green_=st(.590,.612,up_+(n1-.5)*.02),near_=st(1500.,6000.,R);if(near_>0.)green_=max(green_,near_*.95*st(.568,.580,up_)*st(.30,.44,fbm(wp*420.,5)*.65+n2*.35));/* (Close by, what grows between the sand of its shores: open/height.js has the same.) */vec3 leaf=mix(vec3(.05,.17,.045),vec3(.16,.27,.07),n1);leaf=mix(leaf,vec3(.34,.12,.10),st(.62,.70,fbm(wp*20.+3.,3))*.6);
    // (Its land close by: hills that stand in the light, dark woods in their valleys, meadows on the slopes, bare stone on the crests, and gardens.)
    if(sees_>0.&&up_>.560){
      float rise_=st(.568,.61,up_)*sees_,crest=bits_[4]+(bits_[1]-.5)*.35;slope_=normalize(wp-(east_*(bits_[5]-bits_[4])+north_*(bits_[6]-bits_[4]))/step_*mix(.024,.012,st(9000.,60000.,R))*rise_);
      vec3 wood=mix(vec3(.016,.080,.022),vec3(.042,.145,.035),bits_[2]),meadow=mix(vec3(.09,.20,.045),vec3(.20,.27,.08),n1),stone=vec3(.36,.32,.25);
      vec3 land_=mix(wood,meadow,st(.50,.66,crest+(bits_[0]-.5)*.5));land_=mix(land_,stone,st(.76,.90,crest)*rise_);land_=mix(land_,vec3(.30,.10,.085),st(.60,.68,fbm(wp*20.+3.,3))*st(.56,.44,crest)*.55);leaf=mix(leaf,land_*(.75+.5*bits_[1]),sees_);}
    col=mix(mix(water,sand,dry),leaf,green_);{float surf=mix(.012,.0035,sees2_);col=mix(col,vec3(.80,.86,.82),st(surf,.0,abs(up_-.566))*mix(.5,.5*st(.40,.62,bits_[1]),sees2_));}
    col=mix(col,tint_.rgb,clamp(tint_.a,0.,1.));
    // The floating towns: rafts of white roofs, each cluster grown its own way, with water between them; some so small that one only sees their lights by night. (The nearest one is looked for first and drawn once.)
    float pier=0.,lamp=0.;{vec2 at_=vec2(9.);float of_=0.,size=1.;vec3 k=vec3(0.);for(int i=0;i<16+still;i++){float f=float(i),y_=1.-(f+.5)/8.*.92-.04,th=f*2.399963;vec3 c=normalize(vec3(sqrt(max(0.,1.-y_*y_))*cos(th),y_*.72,sqrt(max(0.,1.-y_*y_))*sin(th)));if(i==2)c=SPOTS[0].xyz;/* (The capital's.) */vec3 k_=h3(ivec3(i,9,4));float s_=i==2?.050:.010+.034*k_.x*k_.x,a;vec2 t=town(wp,c,s_,a);if(t.x<length(at_)){at_=t.x*vec2(cos(a),sin(a));of_=f;size=s_;k=k_;}}
    if(length(at_)<1.6){float w_=px/size,turn_=k.y*6.2831853;vec2 q=mat2(cos(turn_),-sin(turn_),sin(turn_),cos(turn_))*at_;vec3 id=vec3(q,of_*3.7);
      // Where it has grown: longer one way than the other, arms out along the shallows, a harbour or two bitten out of it.
      float arm=n3(id*vec3(2.1,2.1,1.)+3.),bite=n3(id*vec3(3.3,3.3,1.)+20.),grown=st(.86,.42,length(q*vec2(.80,1.15+.7*k.z))+(arm-.5)*1.15)*st(.26,.40,bite),heart=st(.62,.10,length(q-vec2(.12,-.08)))*grown;
      vec3 one,small,tiny_;vec2 c2=cell(vec3(q*9.,of_),one),c3=cell(vec3(q*26.,of_+.5),small);float see2=st(.09,.03,w_),see3=st(.034,.012,w_);
      float raft=mix(.42,st(.03,.09+w_*9.,c2.y-c2.x)*step(.34-.30*heart,one.x),see2),see4=st(.010,.0035,w_),own_=.20+.34*small.x+.10*heart,roofs=mix(.50,st(own_+.03+w_*13.,own_-.03-w_*13.,c3.x+(n3(id*vec3(60.,60.,1.))-.5)*.22)*(.62+.38*small.z)*step(.18-.15*heart,small.y),see3);
      if(see4>0.){vec2 c4=cell(vec3(q*96.,of_+.2),tiny_);roofs*=mix(1.,mix(.34,1.12,st(.05,.16,c4.y-c4.x)*step(.28,tiny_.x)*(.55+.45*tiny_.y)),see4);}
      pier=grown*raft*roofs*(.55+.45*heart);
      // By night: single lamps, close together in its heart, few at its edge.
      float dots=mix(.10,st(.30,.10,c3.x)*step(.50-.25*heart,small.y)*1.5,see3);lamp=(st(.98,.5,length(q)+(arm-.5)*1.1)*.16+grown*(.35+1.3*heart))*dots*(.6+.8*one.y);}}
    col=mix(col,vec3(.84,.83,.77),clamp(pier,0.,.9));ex=0.;shine=(1.-dry)*(1.-pier);`,
    light: `
    {vec3 sunw=unturned(SUN);vec3 hv=normalize(SUN+vec3(0.,0.,1.));float q=max(0.,dot(normalize(n+vec3((n1-.5)*.06,(n2-.5)*.06,0.)),hv));o=col*(li*(max(0.,dot(slope_,sunw))*.86+.14*max(0.,mu))*st(-.05,.1,mu)+sky*.05*dl)+li*shine*(pow(q,180.)*.75+pow(q,18.)*.07)*mix(1.,.10+.9*bits_[1]*bits_[2],sees2_)*st(0.,.15,mu);
    // (High thin cloud and a few great white wheels.)
    vec3 bend_=vec3(fbm(wp*2.3+drift,4),fbm(wp*2.3+7.+drift,4),fbm(wp*2.3+15.,4))-.5;vec3 cq=wp;for(int i=0;i<3;i++){vec3 c=normalize(i==0?vec3(.5,.55,.62):i==1?vec3(-.75,-.35,.5):vec3(.1,-.6,-.8));float d=acos(clamp(dot(cq,c),-1.,1.)),am=2.6*exp(-d*d*16.);float cs_=cos(am),sn_=sin(am);cq=cq*cs_+cross(c,cq)*sn_+c*dot(c,cq)*(1.-cs_);}
    float puff=fbm(cq*vec3(3.2,4.6,3.2)+bend_*1.3+3.,7);
    // (Close by the great sheets are banks of single clouds, with the sea between them.)
    float thick_=0.;{float all_=near_by_(26.);if(all_>0.){float a_[3];for(int i=0;i<3+still;i++){float f_=i==0?26.:i==1?210.:1700.,k_=near_by_(f_);a_[i]=k_>0.?(fbm(cq*f_+bend_*4.+float(i)*7.,3)-.5)*k_:0.;}puff+=a_[0]*.42+a_[1]*.20+a_[2]*.08-.085*all_;thick_=a_[0]*.7+a_[1]*1.1+a_[2]*.9;}}
    float fine_=fbm(cq*17.+bend_*4.,4),c_=st(.535,.70,puff+(fine_-.5)*.20),veil_=st(.48,.72,fbm(cq*vec3(4.,13.,4.)+bend_*2.+20.,5))*.28;float sh=st(.535,.70,fbm(normalize(cq+(sunw-wp*dot(sunw,wp))*.012)*vec3(3.2,4.6,3.2)+bend_*1.3+3.,5));o*=1.-.45*sh*(1.-c_);vec3 cw_=li*(max(0.,mu)*.95+.03)*mix(.66,1.02,st(.55,.85,puff))*st(-.10,.25,mu)*(1.+1.5*thick_)+sky*.05*dl;veil_*=1.-.6*near_by_(26.);o=mix(o,cw_,max(c_*.94,veil_));
    float late=st(.12,-.10,mu);o+=vec3(1.,.74,.40)*lamp*late*1.05*(1.-c_*.8);o+=shines_.rgb*shines_.a*late*(1.-c_*.8);o+=vec3(.02,.42,.46)*st(.50,.57,up_)*(1.-dry)*st(.50,.72,fbm(wp*24.+drift*6.,4))*late*.55*(1.-c_*.8);}`, end: `
    // The ring of docks: white, narrow, with green under glass in it, and a lamp at every berth.
    // (\`wd\`, \`wa\`: how much of it one point of the picture takes in, outward and along it. Whatever is finer than that is drawn as it is on the whole, and it is never thinner than its own height, so that it stays one line from anywhere.)
    {vec3 ax=normalize(AXIS),nv=seen(ax);float nz=nv.z<0.?min(nv.z,-.012):max(nv.z,.012),t=-(nv.x*p.x+nv.y*p.y)/nz;vec3 q=vec3(p,t);float d=length(q),front=r<1.?sqrt(1.-r2):-9.;vec2 dz=-nv.xy/nz;vec3 al=normalize(cross(vec3(nv.xy,nz),q));
      float wd=length(q.xy+q.z*dz)/d/R,wa=length(al.xy+al.z*dz)/d/R/6.2831853,thick=.0008*max(0.,wd*R-1.);
      #define BAND(at_,half_) clamp((min(d+wd*.5,(at_)+(half_))-max(d-wd*.5,(at_)-(half_)))/wd,0.,1.)
      if(d>1.42-wd-thick&&d<1.505+wd+thick&&t<EYE&&(r>1.||t>front)){vec3 w=own(q),e1=normalize(cross(ax,vec3(1.,0.,.2))),e2_=cross(ax,e1);float a=atan(dot(w,e2_),dot(w,e1))/6.2831853+drift*2.;float main_=BAND(1.45,.0085+thick+wd*.35),rail=max(BAND(1.472,.001+wd*.25),BAND(1.430,.001+wd*.25)),stay=mix(st(.10,.04,abs(fract(a*300.)-.5)),.14,st(.25,.6,wa*300.))*step(abs(d-1.451),.021);float seg=floor(a*220.),k=hs(ivec3(int(seg),2,6)),of_=st(.3,.7,wa*220.);float long_=.010+.010*hs(ivec3(int(seg),5,6));float berth=mix(step(.80,k)*BAND(1.482,long_)*st(.30,.22,abs(fract(a*220.)-.5)),.10*BAND(1.482,.012),of_);
        float shadow=1.;{float along_=dot(q,SUN);vec3 off=q-SUN*along_;if(along_<0.)shadow=st(.98,1.02,length(off));}float cover=clamp(main_+rail*.55+stay*.22+berth*.8,0.,1.);
        float even=st(.3,.7,wa*640.);vec3 white_=mix(vec3(.80,.79,.75),vec3(.55,.56,.55),mix(step(.6,hs(ivec3(int(floor(a*640.)),1,3))),.4,even)*.6);white_=mix(white_,vec3(.10,.26,.08)*(.7+.7*mix(hs(ivec3(int(floor(a*5000.)),4,int(d*700.))),.5,st(.3,.7,wa*5000.))),mix(step(.35,k)*st(.0055,.0045,abs(d-1.45)),.65*.55,max(of_,st(.004,.010,wd))));float face=.30+.70*abs(dot(nv,SUN));vec3 its_=white_*(1.25*face*shadow+.015);float point_=mix(st(.30,.12,abs(fract(a*640.)-.5)),.42,even)*mix(st(.003+1./R,.0,abs(d-1.4595)),.55,st(.004,.010,wd));its_+=vec3(1.,.78,.45)*point_*mix(1.6,.35,shadow);o=mix(o,its_,cover);whole=max(whole,cover);}}` },
  // The home of the Thrum: there was a living world here. They have eaten it from the inside, and what is left is a rind full of holes, with the brood burning in the middle.
  16: { reach: 1.75, head: UNTURNED + `
    vec4 hole_(int i){vec3 k=h3(ivec3(i,5,i*3+2));float y_=1.-(float(i)+.5)/13.;float th=float(i)*2.399963+k.x*.8;float s=sqrt(max(0.,1.-y_*y_));return vec4(s*cos(th),y_,s*sin(th),mix(.10,.40,pow(k.y,1.7))*(i<4?1.25:1.));}
    float rind(vec3 w,int fine){float l_=length(w);float bump_=fbm(w*5.,fine)-.5,d=l_-1.+(.055*bump_);d=max(d,.70+.12*(fbm(w*3.+8.,3)-.5)-l_);float carve=9.;for(int i=0;i<26;i++){vec4 h_=hole_(i);vec3 a=w-h_.xyz*clamp(dot(w,h_.xyz),.45,1.1);carve=min(carve,length(a)-h_.w*(1.+.5*bump_)*mix(.72,1.12,st(.65,1.02,l_)));}
      // (What they left standing, as thin as they dared: threads and pillars from wall to wall.)
      return max(d,-carve);}
    float brood(vec3 w){return length(w)-.30-.10*(fbm(w*7.+drift*8.,3)-.5);}
    float strand(vec3 w){float d=9.;for(int i=0;i<9;i++){vec3 a=normalize(h3(ivec3(i,21,7))-.5),b=normalize(h3(ivec3(7,i,33))-.5);vec3 q=w-a*.12*sin(float(i)*3.);float t=dot(q,a);d=min(d,length(q-a*t+b*.05*sin(t*6.+float(i)))-(.012+.040*t*t));}return max(d,length(w)-.86);}`,
    ground: "", light: "", end: `
    {o=vec3(0.);whole=0.;vec3 sunw=own(SUN),amber=vec3(1.7,.62,.10);float glow_=0.;
     if(r<1.04){float t=sqrt(max(0.,1.04*1.04-r2)),d=1.;int what=0;vec3 w;for(int i=0;i<72;i++){w=own(vec3(p,t));float a=rind(w,3),b=brood(w),c=strand(w);d=min(a,min(b,c));glow_+=.0060/(.05+max(0.,b)*max(0.,b)*9.);if(d<.0025){what=d==a?1:d==b?2:3;break;}t-=max(.004,d*.72);if(t<-1.05)break;}
       if(what>0){whole=1.;float l_=length(w);vec2 e=vec2(max(.003,1./R),0.);vec3 g=what==1?vec3(rind(w+e.xyy,5),rind(w+e.yxy,5),rind(w+e.yyx,5))-rind(w,5):what==2?w:vec3(strand(w+e.xyy),strand(w+e.yxy),strand(w+e.yyx))-strand(w);vec3 nw=normalize(g);
         float outer=st(.90,.975,l_),mu_=dot(nw,sunw),shade=1.;if(what==1&&mu_>0.&&outer<.99){vec3 q=w+nw*.012;for(int i=0;i<16;i++){q+=sunw*.055;if(rind(q,2)<.004&&length(q)<1.03){shade=0.;break;}}}else if(what!=1)shade=0.;
         float pit=ridge(w*13.,4),comb=0.;vec3 its;vec2 cc=cell(w*(what==1?46.:26.),its);comb=st(.02,.16,cc.y-cc.x);
         vec3 crust=mix(vec3(.040,.028,.023),vec3(.165,.112,.074),fbm(w*6.+3.,5)*outer);crust=mix(crust,vec3(.028,.020,.017),st(.60,.80,pit));crust*=.55+.65*comb;crust*=.75+.5*n3(w*90.);
         o=crust*(vec3(1.3,1.22,1.1)*max(0.,mu_)*shade+vec3(.010,.009,.009));vec3 hv=normalize(sunw+own(vec3(0.,0.,1.)));o+=vec3(1.,.9,.75)*(pow(max(0.,dot(nw,hv)),30.)*.20+pow(max(0.,dot(normalize(nw+(its-.5)*.35),hv)),160.)*.9)*shade*comb;
         // The brood's own light on the walls round it, and through them where they are thin.
         float facing_=max(0.,dot(nw,-normalize(w)))*.8+.2;o+=mix(vec3(.55,.30,.14),crust*4.,.5)*amber*facing_*(1.-outer)*.34/(.10+l_*l_)*(.35+.65*comb);float cellar=step(.86,its.x)*st(.13,.30,cc.y-cc.x)*(1.-outer);o+=amber*cellar*.8*(.6+.4*sin(drift*50.+its.y*30.));
         o+=amber*step(.972,its.x)*st(.12,.28,cc.y-cc.x)*outer*.6*st(.35,-.05,dot(normalize(w),sunw));
         if(what==2){float m=fbm(w*16.+drift*12.,4);vec3 f=own(vec3(0.,0.,1.));o=mix(vec3(.75,.12,.015),vec3(3.,1.55,.45),st(.34,.70,m))*(.55+.75*max(0.,dot(normalize(w),f)))*(1.-.65*(1.-comb));}
         if(what==3)o+=amber*.20*comb/(.15+l_*2.);}}
     o+=amber*min(1.6,glow_)*.20*(r<1.04?1.:0.);
     // (The swarm: more of them than there are stars to see behind them, going in and coming out.)
     for(int k=0;k<4;k++){float f=float(k),in_=.35+.20*f,c=cos(in_*3.+f),s=sin(in_*3.+f);vec2 q=mat2(c,s,-s,c)*p;q.y*=2.1+.7*f;float d=length(q),a=atan(q.y,q.x)/6.2831853;float behind=step(0.,(mat2(c,s,-s,c)*p).y);if(whole>.5&&behind>.5)continue;float band=exp(-pow((d-1.30-.10*f)/(.10+.05*f),2.))*(.35+.65*st(.35,.7,fbm(vec3(a*9.,d*4.,f*5.),3)));vec2 g=vec2(a*(420.+90.*f)+drift*400.*(1.+f*.2),d*120.);ivec2 c0=ivec2(floor(g));float h_=hs(ivec3(c0,k+3));vec2 at_=fract(g)-.5-(vec2(hs(ivec3(c0,k+40)),hs(ivec3(c0,k+70)))-.5)*.6;float dot_=st(.30,.06,length(at_*vec2(1.,1.4)))*step(1.-band*.55,h_);vec3 its_=mix(vec3(.42,.27,.15),amber*.7,step(.80,hs(ivec3(c0,k+90))));o=mix(o,its_,dot_*.9);whole=max(whole,dot_*.9);}}` },
  // The home of the Ouranth: a star that is nearly out, and round it the shell they were building when they fell asleep. Half of it is there.
  17: { reach: 1.5, head: TRIANGLES + `
    float built_(vec3 c){float side=dot(c,normalize(vec3(-.52,.30,.10)));return side+.42*(fbm(c*2.3+4.,4)-.5)+.10*(hs(ivec3(round(c*500.)))-.5);}
    vec4 plate_(vec3 w,float px){vec4 t=triangle(w,15.);float b=built_(t.xyz),there=step(-.05,b),frame=step(-.30,b);float open_=step(.93,hs(ivec3(round(t.xyz*500.))+7));vec4 big=triangle(w,3.);float beam=st(.0060+px,.0060,big.w)*step(-.55,built_(big.xyz)+.25*(fbm(w*3.,3)-.5)),thin=st(.0016+px,.0016,t.w)*frame;float full=there*(1.-open_)*st(.0012,.0012+px,t.w),tone_=hs(ivec3(round(t.xyz*500.))+3);
      // (Near by the great beams are girders: a rail on either side and one along the middle, struts between them, and plates over part of it.)
      float all_=beam,close_=st(.0034,.0012,px);if(beam>.01&&close_>0.){vec4 m=triangle(w,130.);float rail=max(st(.0044-px,.0044,big.w),st(.0011+px,.0011,big.w)),strut=st(.0006+px,.0006,m.w)*.9,luck=hs(ivec3(round(m.xyz*5000.))+9),shut=step(.44,luck)*st(.0002,.0002+px,m.w);tone_=mix(tone_,max(rail*.75,shut*(.28+.34*luck)),close_*all_);beam*=mix(1.,max(rail,max(strut,shut)),close_);}
      return vec4(max(full,max(beam,thin*.9)),t.w,tone_,all_);}`,
    ground: "", light: "", end: `
    {o=vec3(0.);whole=0.;float px=1./R,left=1.,core=.40;vec3 sum=vec3(0.),ember=vec3(1.5,.50,.12);vec3 cool=vec3(.34,.42,.52);
      // Hoops, one in the other, that once turned. (Of none of it is anything seen that lies behind him: when he comes down on it and looks up, his sky is black.)
      for(int i=0;i<8;i++){bool front=i<4;int k_=front?i:7-i;if(i==4&&r<core&&sqrt(core*core-r2)<EYE){vec3 v=vec3(p,sqrt(core*core-r2))/core,w=own(v);float m=fbm(w*4.+drift*3.,6),vein=st(.80,.97,ridge(w*3.4+m+drift*2.,5)),gr=fbm(w*22.,4);vec3 s=mix(vec3(.24,.040,.010),vec3(1.05,.30,.06),st(.35,.72,m))*(.7+.6*gr);s+=vec3(2.4,1.35,.45)*vein;s*=.42+.70*v.z;sum+=left*s;left=0.;whole=1.;break;}
        if(k_==0||k_==1){float rr=k_==0?1.:.86;if(r>=rr)continue;float zz=sqrt(rr*rr-r2)*(front?1.:-1.);if(zz>EYE)continue;vec3 v=vec3(p,zz)/rr,w=own(v);float pw=px/max(.16,abs(v.z))/rr;vec4 s=vec4(0.);if(k_==0)s=plate_(w,pw);else{float lat=dot(w,normalize(vec3(.35,.92,.15)));float b=abs(fract(lat*3.5+.5)-.5)/3.5;s=vec4(st(.012+pw,.012,b)*step(-.30,dot(w,vec3(-.5,.2,.3))+.3*fbm(w*2.,3)-.1),.02,.5,1.);}
          float cover=s.x*clamp((rr-r)*R,0.,1.);if(cover<.002)continue;vec3 slate=mix(vec3(.030,.034,.040),vec3(.105,.115,.130),s.z)*(.75+.5*fbm(w*26.,4));float seam=st(pw*2.2,pw*.4,s.y)*(1.-s.w),rough=fbm(w*70.,3);vec3 its;
          if(front){float m0=max(0.,dot(v,SUN));vec3 hv=normalize(SUN+vec3(0.,0.,1.));its=slate*(1.-.6*seam)*(vec3(1.15,1.2,1.3)*m0+.016)*(.7+.6*rough)+cool*pow(max(0.,dot(normalize(v+(vec3(s.z,rough,s.z*.5)-.5)*.10),hv)),34.)*.22*(1.-seam);its+=ember*st(.020,.0,abs(s.y-.0))*.0;}
          // (From inside it is lit by the star, and only by it.)
          else its=slate*ember*(k_==0?4.2:5.)*(.35+.65*rough)*(1.-.55*seam)*(.55+.45*abs(v.z));
          sum+=left*its*cover;left*=1.-cover;}
        else{float f=float(k_);vec3 ax=normalize(k_==2?vec3(.30,.80,.52):vec3(-.55,.62,.45)),nv=seen(ax);float t=-(nv.x*p.x+nv.y*p.y)/nv.z;if((t>0.)!=front||t>EYE)continue;vec3 q=vec3(p,t);float d=length(q),rr=k_==2?.70:.56;float pw=px/max(.12,abs(nv.z));float cover=st(.020+pw,.020,abs(d-rr));if(cover<.002)continue;float edge_=st(.0,.02,.02-abs(d-rr));vec3 its=vec3(.055,.060,.068)*(ember*1.5+vec3(1.)*max(0.,.3+.5*dot(normalize(q),SUN))*.6)*(.6+.8*n3(own(q)*60.))+ember*.06*(1.-edge_);sum+=left*its*cover;left*=1.-cover;}}
      // (The star's own light in the dust round it; none of it when he stands on the shell and looks away from the star.)
      sum+=ember*left*(exp(-max(0.,r-core)*9.)*.42+exp(-max(0.,r-core)*3.)*.09)*smoothstep(0.,.35,EYE);
      // (A few hoops outside, broken off where the work stopped, and what drifts there still. Too near to be drawn so simply for a ship low over the shell.)
      for(int i=0;i<3;i++){float f=float(i);vec3 ax=normalize(i==0?vec3(.20,.95,-.18):i==1?vec3(-.72,.60,.32):vec3(.60,.70,.38)),nv=seen(ax);float t=-(nv.x*p.x+nv.y*p.y)/nv.z;vec3 q=vec3(p,t),w=own(q);float d=length(q),rr=1.12+.13*f;bool hid=r<1.&&t<0.;float pw=px/max(.10,abs(nv.z));vec3 e1=normalize(cross(ax,vec3(1.,0.,.3))),e2_=cross(ax,e1);float a=atan(dot(w,e2_),dot(w,e1));float done_=max(1.4+f*.6-a,a-2.6-f*.1);if(done_<0.||t>EYE)continue;
        // (Two beams with struts between, plated where the work was furthest: towards its ends the plates get fewer, then the struts, and one beam runs out before the other.)
        float e_=(d-rr)/.0065,c_=a*150.,side_=step(0.,e_),near_=st(.6,.15,pw/.0065);ivec3 c0=ivec3(int(floor(c_)),i,3);float beam=st(1.+pw/.0065,1.,abs(e_))*st(.62-pw/.0065,.62,abs(e_))*step(.10*hs(ivec3(int(side_),i,8)),done_),strut=st(.30,.16,abs(abs(fract(c_*.5)*2.-1.)*2.-1.-e_))*step(abs(e_),1.)*step(.06+.30*hs(c0+1),done_),plated=step(abs(e_),1.)*step(.15+.9*hs(c0),done_);
        float cover=max(plated,mix(.45*step(abs(e_),1.+pw/.0065)*step(.1,done_),max(beam,strut*.9),near_))*smoothstep(0.,.35,EYE)*(hid?left:1.);if(cover<.002)continue;float m0=.30+.70*max(0.,dot(normalize(q),SUN));vec3 its=vec3(.085,.095,.11)*m0*(.55+.9*fbm(vec3(a*38.,e_*1.5,f*7.),4))*mix(1.,.72+.28*st(.0,.08,min(fract(c_),1.-fract(c_))),near_*plated);its*=mix(.62,1.,plated)*(.86+.28*hs(c0+5));its*=mix(1.,.45+.55*st(.0,.10,min(1.-abs(e_),min(fract(c_),1.-fract(c_))*1.1)),near_*plated);its+=ember*(.018+.16*exp(-(1.+e_)*5.))*(.6+.5*fbm(vec3(a*90.,e_*2.,f),3));sum=mix(sum,its,cover);left*=1.-cover;}
      o=sum;whole=r<1.5?max(whole,1.-left):0.;}` },
  // The home of the Naiun: one sea with no shore. All that shows of its floor is how blue it is, darkest over the deeps. Their towns follow the backs of the drowned mountains, and by night they shine up through the water in long bent chains.
  18: { reach: 1.16, head: UNTURNED + `
    // (How near the back of a drowned mountain range is, 0 to 1; \`o_\`: how finely.)
    float back_(vec3 w,int o_){vec3 b=w+(vec3(fbm(w*1.3+2.,4),fbm(w*1.3+11.,4),fbm(w*1.3+19.,4))-.5)*.9;return max(ridge(b*1.15+3.,o_),ridge(b*2.7+8.,o_)*.92);}
    // (Towns of one size, so many across the ball: a core and the shine round it in the water. \`many\`: how much of them is there.)
    vec2 towns_(vec3 w,float s,float wide,float many,float px){vec3 its;vec2 c=cell(w*s,its);float on=step(1.-many,its.x)*(.3+.7*its.y),d=c.x,least=px*s*.62,k=max(wide*(.6+.8*its.z),least);return on*vec2(exp(-d*d/(k*k)*2.)*min(1.,wide*wide/(k*k)*3.),exp(-d*d/(k*k)*.16)*st(.50,.28,d));}`, ground: `
    vec3 sunw=unturned(SUN);float px=1./R,range_=back_(wp,6),crest=st(.60,.93,range_),deep_=st(.62,.30,fbm(wp*1.5+31.,5)*.55+range_*.35);
    col=mix(vec3(.010,.052,.120),vec3(.003,.014,.044),deep_);col=mix(col,vec3(.020,.120,.185),crest*(.45+.55*n1));col=mix(col,vec3(.045,.220,.250),st(.90,1.,range_+.06*(n2-.5))*.7);
    // (Currents: long pale streaks bent round each other, as wind and cold water draw them.)
    vec3 run_=wp*vec3(3.,7.5,3.)+(vec3(fbm(wp*3.+4.,4),fbm(wp*3.+13.,4),fbm(wp*3.+22.,4))-.5)*3.4;col*=.82+.42*fbm(run_,5);col+=vec3(.004,.012,.018)*st(.60,.80,ridge(run_*1.4,4));ex=0.;shine=1.;`,
    light: `
    {vec3 hv=normalize(SUN+vec3(0.,0.,1.));float q=max(0.,dot(normalize(n+vec3((n1-.5)*.05,(n2-.5)*.05,0.)),hv));o=col*(mix(li,vec3(dot(li,vec3(.34)))*vec3(.8,1.,1.25),.6)*max(0.,mu)*st(-.05,.1,mu)*1.25+sky*.05*dl+vec3(.05,.08,.14)*st(.05,-.25,mu)*.35)+mix(li,vec3(dot(li,vec3(.34))),.5)*(pow(q,220.)*.60+pow(q,22.)*.040)*st(0.,.15,mu);
    // The lights of the towns, along the backs of the mountains.
    float late=st(.16,-.12,mu),a1=abs(fbm(wp*1.5+5.,4)-.5),a2=abs(fbm(wp*3.4+17.,4)-.5),gate_=st(.40,.52,fbm(wp*3.+3.,3)),lane=max(st(.040,.006,a1)*(.35+.65*gate_),st(.036,.005,a2)*gate_),line_=max(st(.012,.001,a1)*(.35+.65*gate_),st(.012,.001,a2)*gate_);vec2 t1=towns_(wp,46.,.085,.75*lane,px),t2=towns_(wp+3.1,120.,.095,lane,px),t3=towns_(wp+7.7,330.,.12,lane,px)*st(300.,900.,R);
    float thread=(line_*1.4+lane*.35)*(.25+1.5*st(.42,.70,fbm(wp*60.,4)));vec3 water_=vec3(.03,.36,.62),core_=vec3(.42,.95,1.05);
    vec3 glow_=water_*(t1.y*.62+t2.y*.34+t3.y*.16+thread*.30)+core_*(t1.x*1.15+t2.x*.80+t3.x*.55);
    // (Cloud: torn bands, and a few great wheels. They hide the lights, or are lit by them from under.)
    vec3 bend_=vec3(fbm(wp*2.1+drift+5.,4),fbm(wp*2.1+12.+drift,4),fbm(wp*2.1+20.,4))-.5;vec3 cq=wp;for(int i=0;i<3;i++){vec3 c=normalize(i==0?vec3(-.35,.62,.70):i==1?vec3(.72,-.45,.53):vec3(-.5,-.3,-.8));float d=acos(clamp(dot(cq,c),-1.,1.)),am=3.1*exp(-d*d*22.);float cs_=cos(am),sn_=sin(am);cq=cq*cs_+cross(c,cq)*sn_+c*dot(c,cq)*(1.-cs_);}
    float puff=fbm(cq*vec3(2.7,5.2,2.7)+bend_*1.5+8.,7),fine_=fbm(cq*19.+bend_*4.,4),c_=st(.560,.74,puff+(fine_-.5)*.22),veil_=st(.50,.75,fbm(cq*vec3(3.6,12.,3.6)+bend_*2.+27.,5))*.22,near_=st(26000.,3500.,R);c_*=near_;veil_*=near_;float sh=near_*st(.560,.74,fbm(normalize(cq+(sunw-wp*dot(sunw,wp))*.012)*vec3(2.7,5.2,2.7)+bend_*1.5+8.,5));o*=1.-.45*sh*(1.-c_);
    vec3 lw_=mix(li,vec3(dot(li,vec3(.34)))*vec3(.92,1.,1.12),.75),cw_=lw_*(max(0.,mu)*.92+.02)*mix(.62,1.,st(.55,.85,puff))*st(-.10,.25,mu)+sky*.05*dl+vec3(.010,.016,.028)*st(.05,-.25,mu);o=mix(o,cw_,max(c_*.93,veil_));
    o+=glow_*(late*.95+.03)*(1.-c_*.86)*(1.-veil_*.8);
    // (Close by, at night, it is as bright as the sea that is drawn round the ship, so that no dark edge stands along the horizon.)
    o+=vec3(.026,.041,.090)*late*st(1.03,1.002,EYE);}`, end: "" },
});
