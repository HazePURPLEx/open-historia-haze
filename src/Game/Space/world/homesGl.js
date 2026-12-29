/*! Open Historia — how the homes of the other peoples are drawn © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The worlds of the machines, and the one home of each of the other great powers, drawn as exoticGl.js draws the exotic ones: a program for each, made the first time one is looked at.
// The same four places in the picture: `head`, `ground`, `light`, `end`. Those that are no ball of ground at all (`end` alone) are followed along the line of sight, step by step or shell by shell.

// A ball laid out in squares: six faces, each cut into squares, and those into smaller ones, as often as chance has it. `its`: three numbers of the square's own; back come how high it stands, how far
// to its nearest edge (in balls), how large it is, and how often it was cut.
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
  // The city the machines keep. Its builders are gone; every street is swept, every light is on, and the seas stand in square basins.
  11: { reach: 1.16, head: SQUARES + `
    // (Round six squares the streets are rings and rays; everywhere else they run straight.)
    float hub_(vec3 w,out float a,out float d){vec3 q=abs(w);vec3 c=q.x>q.y&&q.x>q.z?vec3(1.,0.,0.):q.y>q.z?vec3(0.,1.,0.):vec3(0.,0.,1.);c*=sign(dot(w,c));d=acos(clamp(dot(w,c),-1.,1.));vec3 e1=c.yzx,e2_=cross(c,e1);a=atan(dot(w,e2_),dot(w,e1))/6.2831853;return st(.262,.260,d);}
    // (What is left of its seas and forests, each in its own square, large or small.)
    float pool_(vec3 w,out float shore,out float kind_){vec2 u;int f=face_(w,u);shore=0.;kind_=0.;for(int i=0;i<3;i++){float s=i==0?4.:i==1?8.:16.;vec3 k=h3(ivec3(ivec2(floor(u*s)),f*97+3+i));if(k.x>(i==0?.95:i==1?.94:.95)){vec2 q=abs(fract(u*s)-.5);shore=(.5-max(q.x,q.y))/s*.785;kind_=k.y;return 1.;}}return 0.;}
    vec4 plan(vec3 w,out vec3 its,out float hub,out float basin){float a,d;hub=hub_(w,a,d);basin=0.;
      if(hub>.5){float ring=floor(d*42.),many=8.*pow(2.,floor(log2(1.+ring*1.1)));vec2 g=vec2(a*many,d*42.);float sz=1./42.;for(int i=0;i<4;i++){its=h3(ivec3(ivec2(floor(g)),i+50));if(i>0&&its.x>.5||sz*R<9.)break;if(i<3){g*=2.;sz*=.5;}}vec2 q=fract(g);q=min(q,1.-q);float e_=min(q.x*sz*1.2,q.y*sz);return vec4(.10+its.y*.30+.9*st(.030,.0,d)+.30*st(.010,.0,abs(d-.13)),e_,sz,1.);}
      vec4 s=square(w,8.,7,.56,its);float sh_,kind_;basin=pool_(w,sh_,kind_);return s;}
    float roads(vec3 w,float px,out float small){float a,d,hub=hub_(w,a,d);if(hub>.5){float ring=abs(fract(d*21.+.5)-.5)/21.,many=d>.13?64.:32.,ray=abs(fract(a*many+.5)-.5)/many*6.2831853*sin(d);small=min(abs(fract(d*84.+.5)-.5)/84.,abs(fract(a*many*4.+.5)-.5)/many/4.*6.2831853*sin(d));return min(ring,ray);}small=net_(w,64.);return net_(w,16.);}`, ground: `
    vec3 its,sunw=unturned(SUN),toSun=normalize(sunw-wp*dot(sunw,wp));float hub,basin,small,px=1./R;vec4 sq=plan(wp,its,hub,basin);float road=roads(wp,px,small),main_=hub>.5?9.:net_(wp,4.);{float a,d;hub_(wp,a,d);main_=min(main_,abs(d-.261));}
    vec2 u0;int f0=face_(wp,u0);float shore,kind_;pool_(wp,shore,kind_);float bank=basin;basin*=st(.0040,.0040+px,shore);
    float ward=fbm(wp*3.2+4.,4);// (Black stone and steel, cold in the light: the same city one stands in on the ground, open/streets.js.)
    vec3 stone=mix(vec3(.030,.036,.044),vec3(.092,.108,.128),its.z*.5+.5*ward);stone=mix(stone,vec3(.010,.012,.016),step(.86,its.y)*.8*(1.-hub));stone=mix(stone,vec3(.145,.170,.200),step(.965,its.x)*.8);stone=mix(stone,vec3(.100,.118,.140),hub*.5);stone*=.90+.16*n1;
    // (Nearer by, the quarters, the wards in them and at last the single blocks: each only while a square of it is wide enough to be seen.)
    vec2 qu=u0*3072.,fw_=max(fwidth(qu),vec2(1e-6));float wq=max(fw_.x,fw_.y);
    {float a_=1.-st(.12,.45,wq),b_=1.-st(.12,.45,wq*5.),c_=1.-st(.10,.40,wq*40.);
      if(a_>0.){vec3 k=h3(ivec3(ivec2(floor(qu)),f0*97+61));stone*=mix(1.,.45+1.1*k.y*k.y+.25*step(.9,k.x),a_);}
      if(b_>0.){vec3 k=h3(ivec3(ivec2(floor(qu*5.)),f0*97+62));stone*=mix(1.,.40+1.25*k.y*k.y+.9*step(.94,k.x),b_);}
      if(c_>0.){vec2 g=qu*40.;vec3 k=h3(ivec3(ivec2(floor(g)),f0*97+63));vec2 q=abs(fract(g)-.5);stone*=mix(1.,(.55+.9*k.y)*(1.15-.9*st(.34,.40,max(q.x,q.y))),c_);}}
    vec2 fine_=abs(fract(u0*8.*32.)-.5);float rows=st(.30,.40,max(fine_.x,fine_.y));stone*=1.-.30*rows*st(1.6,3.2,R*.785/256.);
    float shade=1.,slope=max(.05,dot(wp,sunw))/max(.12,length(sunw-wp*dot(sunw,wp)));for(int i=1;i<8;i++){vec3 k;float h2_,b2_,away=.0011*float(i)*(1.+.35*float(i));vec4 s2=plan(normalize(wp+toSun*away),k,h2_,b2_);shade=min(shade,1.-st(0.,.10,(b2_>.5?-.1:s2.x)-(basin>.5?-.1:sq.x)-away*slope*30.));}
    float edge_=st(px*1.5,px*.2,sq.y);col=stone*(1.-.26*edge_);col=mix(col,vec3(.030,.036,.044),st(.0014+px*.8,.0010,road)*.6);col=mix(col,vec3(.050,.060,.072),st(.0030+px*.6,.0022,main_));
    vec3 wet=mix(vec3(.004,.030,.050),vec3(.012,.090,.115),st(.020,.004,shore));if(kind_>.66)wet=mix(vec3(.030,.055,.024),vec3(.060,.085,.036),n2)*(.7+.6*n1);col=mix(col,wet,basin);ex=0.;shine=basin*step(kind_,.66);`,
    light: `
    {o=col*(li*max(0.,mu)*st(-.05,.1,mu)*mix(.14,1.,shade)+vec3(.012,.016,.026)*dl*2.);vec3 hv=normalize(SUN+vec3(0.,0.,1.));float q=max(0.,dot(n,hv));o+=li*((pow(q,500.)*2.4+pow(q,46.)*.14)*shine+(1.-shine)*(pow(q,60.)*.05+pow(q,900.)*step(.86,its.z)*1.6)*shade)*st(0.,.15,mu);
    // The lights, never out: every street a line, every crossing a point, the great roads brightest.
    float late=st(.17,-.10,mu);if(late>0.){float w1=max(px*.7,.0011),w2=max(px*.45,.0005),busy=.25+1.15*st(.36,.66,ward);vec2 c=floor(u0*512.);float win=step(.60,hs(ivec3(ivec2(c),f0+31)))*st(1.5,3.2,R*.785/512.)+.30*st(3.2,1.5,R*.785/512.);
      float l1=st(w1*2.2,0.,main_),l2=st(w2*2.2,0.,road),l3=st(w2*1.7,0.,small)*st(3.,9.,R*.785/64.);vec3 warm_=vec3(.62,.84,1.);
      vec3 glow_=warm_*(l1*1.9+exp(-main_*150.)*.15+(l2*1.05+exp(-road*330.)*.10)*busy+l3*.30*busy)+vec3(.80,.90,1.)*win*.16*busy*(.4+.9*its.y);if(hub>.5){float a,d;hub_(wp,a,d);glow_=glow_*1.25+warm_*exp(-d*26.)*1.5;}glow_*=1.-basin;glow_+=warm_*st(px*1.8,0.,abs(shore-.0040))*.8*bank*(1.-hub);o+=glow_*late;}
    // (By day only the thinnest of them: the great roads, and nearer by the avenues round every quarter.)
    {vec3 cold_=vec3(.62,.84,1.);float day_=1.-.7*late,ml=st(max(px*.8,.0007),0.,main_),rl=st(max(px*.6,.00035),0.,road);
      vec2 qv=abs(fract(qu+.5)-.5),at_=floor(qu+.5);vec2 l_=vec2(st(fw_.x*.85,0.,qv.x),st(fw_.y*.85,0.,qv.y))*(1.-st(.05,.22,wq));vec2 how=vec2(h3(ivec3(int(at_.x),int(floor(qu.y/6.)),f0+71)).x,h3(ivec3(int(at_.y),int(floor(qu.x/6.)),f0+72)).x);how=.10+.90*how*how*how;float crowd=.35+1.3*st(.38,.66,fbm(wp*70.+3.,3)),far_=st(.05,.22,wq);
      float specks=step(.80,h3(ivec3(ivec2(floor(qu*40.)),f0+73)).x)*(1.-st(.10,.45,wq*40.))+.2*(st(.10,.45,wq*40.))*(1.-st(.3,1.2,wq*5.));
      o+=cold_*(1.-basin)*day_*(ml*.42+rl*.20+(max(l_.x*how.x,l_.y*how.y)*.26+specks*.055+far_*.012*(1.-st(2.,9.,wq)))*crowd);}}`, end: "" },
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
    float canyon(vec3 w,int o_){vec3 b=w+(vec3(fbm(w*2.1,5),fbm(w*2.1+9.,5),fbm(w*2.1+17.,5))-.5)*.62+(vec3(fbm(w*13.+1.,2),fbm(w*13.+8.,2),fbm(w*13.+15.,2))-.5)*.075;return ridge(b*1.45+3.,o_)*.66+ridge(b*4.3+1.,o_)*.34;}
    // (How high it stands: tableland, cut down in steps to the floor. hold_: how much of a town lies there: they keep to the rims and the upper steps, and break up into spots at their edges.)
    float land_(vec3 w,int o_,out float cut_,out float hold_){float c0=canyon(w,o_);cut_=st(.655,.80,c0);float gully=ridge(w*17.+4.,o_),steps_=cut_*4.+(gully-.6)*.9*cut_*(1.-cut_)*4.,s=clamp((floor(steps_)+st(.30,1.,fract(steps_)))/4.,0.,1.);float h_=fbm(w*9.,o_)*.22+(gully-.6)*.16*(1.-cut_*.7)-s;
      hold_=st(.03,.12,cut_)*st(.62,.30,cut_)*st(.51,.60,fbm(w*21.+13.,4));if(hold_>0.)hold_*=st(.44,.62,hold_*.30+.70*fbm(w*150.+3.,o_));return h_;}`, ground: `
    float cut_,hold_;float h0=land_(wp,6,cut_,hold_),e_=max(.0016,1.1/R);vec3 sunw=unturned(SUN),t1=normalize(cross(wp,vec3(.1,1.,.2))),t2=cross(wp,t1);float ca,cb;float hx=land_(normalize(wp+t1*e_),6,ca,cb)-h0,hy=land_(normalize(wp+t2*e_),6,ca,cb)-h0;
    vec3 nw=normalize(wp-(t1*hx+t2*hy)/e_*.021);vec3 toSun=normalize(sunw-wp*dot(sunw,wp));float slope=max(.06,dot(wp,sunw))/max(.10,length(sunw-wp*dot(sunw,wp))),shade=1.;for(int i=1;i<10;i++){float away=.0026*float(i)*(1.+float(i)*.24);float ht=land_(normalize(wp+toSun*away),4,ca,cb);shade=min(shade,1.-st(.02,.14,ht-h0-away*slope*28.));}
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
    float reef(vec3 w,out vec3 its,out vec2 c1){vec3 b=w+(vec3(fbm(w*3.,4),fbm(w*3.+9.,4),fbm(w*3.+17.,4))-.5)*.5;c1=cell(b*3.1,its);float ring=exp(-pow((c1.x-.20-.16*its.x)/.055,2.))*step(.30,its.y);return fbm(b*2.4+5.,6)*.62+.34*fbm(w*13.,5)+ring*.17-.03;}
    vec2 town(vec3 w,vec3 c,float size,out float a){vec3 e1=normalize(cross(c,vec3(0.,1.,.01))),e2_=cross(c,e1);vec2 q=vec2(dot(w,e1),dot(w,e2_))/size;float d=dot(w,c)<0.?9.:length(q);a=atan(q.y,q.x);return vec2(d,0.);}`, ground: `
    vec3 its;vec2 c1;float up_=reef(wp,its,c1),e_=max(.002,1.2/R);float px=1./R;vec3 deep_=vec3(.002,.13,.17),mid_=vec3(.010,.37,.38),shoal=vec3(.16,.64,.56),sand=vec3(.74,.68,.52);
    float far_=st(.33,.555,up_),rip=ridge(wp*46.+n2*2.,3);vec3 water=mix(deep_,mid_,st(.0,.55,far_));water=mix(water,shoal,st(.45,.98,far_));water=mix(water,vec3(.015,.24,.20),st(.50,.72,fbm(wp*17.,4))*st(.2,.8,far_)*.55);water*=.86+.22*n1+.12*(rip-.6)*far_;
    float dry=st(.565,.578,up_),green_=st(.590,.612,up_+(n1-.5)*.02);vec3 leaf=mix(vec3(.05,.17,.045),vec3(.16,.27,.07),n1);leaf=mix(leaf,vec3(.34,.12,.10),st(.62,.70,fbm(wp*20.+3.,3))*.6);col=mix(mix(water,sand,dry),leaf,green_);col=mix(col,vec3(.80,.86,.82),st(.012,.0,abs(up_-.566))*.5);
    // The towns: white flowers of piers and roofs on the shallows, each with its lagoon, and causeways between them.
    float pier=0.,lamp=0.;for(int i=0;i<16;i++){float f=float(i);float y_=1.-(f+.5)/8.*.92-.04,th=f*2.399963;vec3 c=normalize(vec3(sqrt(max(0.,1.-y_*y_))*cos(th),y_*.72,sqrt(max(0.,1.-y_*y_))*sin(th)));vec3 k=h3(ivec3(i,9,4));float size=.055+.050*k.x,a;vec2 t=town(wp,c,size,a);if(t.x>1.15)continue;
      float petals=5.+floor(k.y*4.),curl=a+t.x*1.1*(k.z>.5?1.:-1.),leaf_=.62+.36*abs(cos(curl*petals*.5)),w_=px/size;float rim_=st(.030+w_,.030,abs(t.x-leaf_)),rib=st(.030+w_,.012,abs(sin(curl*petals*.5))*t.x/petals*2.)*step(.20,t.x)*step(t.x,leaf_),rings=st(.016+w_,.008,abs(fract(t.x*6.)-.5)/6.)*step(t.x,leaf_)*step(.22,t.x),hub=st(.150,.138,abs(t.x-.05)),roof_=step(.45,hs(ivec3(ivec2(floor(vec2(a*petals*3.,t.x*22.))),i)))*step(t.x,leaf_-.05)*step(.24,t.x)*(1.-st(.35,.55,abs(sin(curl*petals*.5))));
      float it=max(max(rim_,rib),max(max(rings*.7,hub),roof_*.75));pier=max(pier,it);lamp=max(lamp,max(max(rim_,rib)*1.,max(rings*.6,max(hub*1.3,roof_*.55))));}
    col=mix(col,vec3(.86,.85,.80),pier*.92);ex=0.;shine=(1.-dry)*(1.-pier);`,
    light: `
    {vec3 sunw=unturned(SUN);vec3 hv=normalize(SUN+vec3(0.,0.,1.));float q=max(0.,dot(normalize(n+vec3((n1-.5)*.06,(n2-.5)*.06,0.)),hv));o=col*(li*max(0.,mu)*st(-.05,.1,mu)+sky*.05*dl)+li*shine*(pow(q,180.)*.75+pow(q,18.)*.07)*st(0.,.15,mu);
    // (High thin cloud and a few great white wheels.)
    vec3 bend_=vec3(fbm(wp*2.3+drift,4),fbm(wp*2.3+7.+drift,4),fbm(wp*2.3+15.,4))-.5;vec3 cq=wp;for(int i=0;i<3;i++){vec3 c=normalize(i==0?vec3(.5,.55,.62):i==1?vec3(-.75,-.35,.5):vec3(.1,-.6,-.8));float d=acos(clamp(dot(cq,c),-1.,1.)),am=2.6*exp(-d*d*16.);float cs_=cos(am),sn_=sin(am);cq=cq*cs_+cross(c,cq)*sn_+c*dot(c,cq)*(1.-cs_);}
    float puff=fbm(cq*vec3(3.2,4.6,3.2)+bend_*1.3+3.,7),fine_=fbm(cq*17.+bend_*4.,4),c_=st(.535,.70,puff+(fine_-.5)*.20),veil_=st(.48,.72,fbm(cq*vec3(4.,13.,4.)+bend_*2.+20.,5))*.28;float sh=st(.535,.70,fbm(normalize(cq+(sunw-wp*dot(sunw,wp))*.012)*vec3(3.2,4.6,3.2)+bend_*1.3+3.,5));o*=1.-.45*sh*(1.-c_);vec3 cw_=li*(max(0.,mu)*.95+.03)*mix(.66,1.02,st(.55,.85,puff))*st(-.10,.25,mu)+sky*.05*dl;o=mix(o,cw_,max(c_*.94,veil_));
    float late=st(.12,-.10,mu);o+=vec3(1.,.74,.40)*lamp*late*1.05*(1.-c_*.8);o+=vec3(.02,.42,.46)*st(.50,.57,up_)*(1.-dry)*st(.50,.72,fbm(wp*24.+drift*6.,4))*late*.55*(1.-c_*.8);}`, end: `
    // The ring of docks: white, narrow, with green under glass in it, and a lamp at every berth.
    {vec3 ax=normalize(AXIS),nv=seen(ax);float t=-(nv.x*p.x+nv.y*p.y)/nv.z;vec3 q=vec3(p,t);float d=length(q),front=r<1.?sqrt(1.-r2):-9.;float px=1./R/max(.10,abs(nv.z));
      if(d>1.38&&d<1.54&&t<EYE&&(r>1.||t>front)){vec3 w=own(q),e1=normalize(cross(ax,vec3(1.,0.,.2))),e2_=cross(ax,e1);float a=atan(dot(w,e2_),dot(w,e1))/6.2831853+drift*2.;float main_=st(.0085+px*.7,.0085,abs(d-1.45)),rail=max(st(.0010+px*.5,.0010,abs(d-1.472)),st(.0010+px*.5,.0010,abs(d-1.430))),stay=st(.10,.04,abs(fract(a*300.)-.5))*step(abs(d-1.451),.021);float seg=floor(a*220.),k=hs(ivec3(int(seg),2,6)),berth=step(.80,k)*step(abs(d-1.482),.010+.010*hs(ivec3(int(seg),5,6)))*st(.30,.22,abs(fract(a*220.)-.5));
        float shadow=1.;{float along_=dot(q,SUN);vec3 off=q-SUN*along_;if(along_<0.)shadow=st(.98,1.02,length(off));}float cover=clamp(main_+rail*.55+stay*.22+berth*.8,0.,1.)*clamp((1.56-d)*40.,0.,1.);
        vec3 white_=mix(vec3(.80,.79,.75),vec3(.55,.56,.55),step(.6,hs(ivec3(int(floor(a*640.)),1,3)))*.6);white_=mix(white_,vec3(.10,.26,.08)*(.7+.7*hs(ivec3(int(floor(a*5000.)),4,int(d*700.)))),step(.35,k)*st(.0055,.0045,abs(d-1.45)));float face=.30+.70*abs(dot(nv,SUN));vec3 its_=white_*(1.25*face*shadow+.015);float point_=st(.30,.12,abs(fract(a*640.)-.5))*st(.003+px,.0,abs(d-1.4595));its_+=vec3(1.,.78,.45)*point_*mix(1.6,.35,shadow);o=mix(o,its_,cover);whole=max(whole,cover);}}` },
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
});
