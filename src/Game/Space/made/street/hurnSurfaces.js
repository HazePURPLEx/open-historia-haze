/*! Open Historia — made worlds: what the Hurn's street is made of © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Pieces of shader for street.js. Its file says of each point which photographed surface it has (real.js): 32 and more what is dull, 64 and more what is of metal, in the order of REAL; scripts/space-age/made-worlds/hurn/street.py has the same list.
const REAL = ["forged", "worn", "painted", "bronze", "rust", "plates", "cliff", "blocks", "concrete", "granite", "wool", "leather", "smudges"];
// How many metres one picture of each covers, and how strongly its bumps count.
const WIDE = [1.5, 2.2, 1.7, 1.1, 1.8, 2.6, 5.2, 2.4, 3.0, 1.6, 0.5, 0.7, 2.6], LEAN = [1.3, 1.2, 0.9, 1.1, 1.2, 1.2, 1.7, 1.3, 1, 0.7, 0.9, 1, 0], SMUDGES = REAL.length - 1;
const row = (name, rows) => `float ${name}(float l){${rows.map((v, n) => `if(l<${n}.5)return ${v.toFixed(2)};`).join("")}return 1.;}`;

const head = `${row("metresOf", WIDE)}${row("leanOf", LEAN)}
// (Light from around falls on a bump's near side more than on its far side: how much more, the picture of what is around tells.)
float leaning(vec3 n,vec3 m){return clamp((lum(seen(m,.72))+.004)/(lum(seen(n,.72))+.004),.42,2.1);}
vec3 marks(vec3 at,vec3 n,float metres){Real s=real_(${SMUDGES}.,at,n,metres,0.);return s.dye*s.mean;}
`;
const solid = `float l=kind-32.,metal=0.;if(l>=32.){l-=32.;metal=1.;}Real s=real_(l,vAt,n,metresOf(l),leanOf(l));vec3 m=s.way,mark=marks(vAt,n,2.7);if(dot(m,look)>-.02)m=normalize(m-look*(dot(m,look)+.04));
/* (The same picture far wider, so that no wall repeats itself to the eye.) */ Real far_=real_(l,vAt+3.7,n,metresOf(l)*5.3,0.);vec3 dye=mix(vec3(lum(s.dye)),s.dye,.85)*mix(vec3(1.),vec3(lum(far_.dye)),.55);
float k=leaning(n,m),deep=mix(.55,1.1,smoothstep(.05,.6,s.high)),soot=mix(.55,1.,smoothstep(-.05,.9,vAt.y+(mark.g-.3)*1.2))*(1.-.45*smoothstep(.18,.6,mark.g)*(1.-abs(n.y)));
rough=clamp(s.rough*.85+(rough-.42)*.7+(mark.r-.25)*.45,.07,1.);
if(metal>.5){vec3 F0=clamp(vDye.rgb*dye*2.1,0.,1.);vec3 q=seen(reflect(look,m),rough*.92);float f=pow(1.-clamp(-dot(look,m),0.,1.),5.);c=vLight*dye*k*deep*.72*soot+q*(F0+(1.-F0)*f*(1.-rough)*.8)*mix(.7,1.25,deep)*soot+q*mark.b*.06*near_;}
else{float f=pow(1.-clamp(-dot(look,m),0.,1.),5.),open_=smoothstep(0.,.22,lum(vLight/max(vDye.rgb,vec3(.03))));c=vLight*dye*k*deep*soot+seen(reflect(look,m),rough)*(.035+(1.-rough)*.6*f)*open_;}`;
// The floor: great plates of dark iron and stone, worn bright where many walk, with narrow joints and bolts in their corners, wet with polish; the mirror of the street breaks up on their scratches.
const floor = `if(over_>-9e3)discard;vec3 look=vAt-eye;float off=length(look);look/=off;const vec2 SLAB=vec2(3.1,2.35);vec2 p_=vec2(vAt.x+.3,-vAt.z),w=fwidth(p_);float row_=floor(p_.y/SLAB.y);p_.x+=mod(row_,2.)*SLAB.x*.5;vec2 id=vec2(floor(p_.x/SLAB.x),row_),f=p_-id*SLAB,e=min(f,SLAB-f);float a=hash_(id),b=hash_(id+9.1),px=max(w.x,w.y),edge_=min(e.x,e.y),near_=smoothstep(.40,.03,px);
/* (Some plates are cut in two.) */ float cut=step(.62,a)*step(.001,a);edge_=mix(edge_,min(edge_,abs(f.x-SLAB.x*.5)),cut);float half_=cut*step(SLAB.x*.5,f.x);b=fract(b+half_*.37);
float seam=1.-smoothstep(.006,.012+px,edge_),bevel=(smoothstep(.045,.008,edge_)-seam)*near_,bolt=length(e-vec2(.14));bolt=(1.-smoothstep(.030,.030+px,bolt))*near_*step(b,.55);
vec3 up=vec3(0.,1.,0.),turned=vAt+vec3(a*7.,0.,b*5.);Real s=real_(5.,turned,up,2.9,1.),g=real_(9.,turned,up,1.7,.6),h_=real_(0.,turned,up,1.9,1.);float stone=step(.70,b);vec3 mark=marks(vAt,up,3.3),wide_=marks(vAt,up,13.);
vec3 dye=mix(mix(s.dye,h_.dye,.5),g.dye,stone),way=normalize(mix(mix(s.way,h_.way,.5),g.way,stone));vec3 l=texture2D(ground,vec2((vAt.x-lies.x)/(lies.y-lies.x),(-vAt.z-lies.z)/(lies.w-lies.z))).rgb;
l=mix(vec3(lum(l)),l,.75);vec3 c=l*(.72+.5*a)*mix(vec3(1.),dye,.9)*(1.-.35*smoothstep(.2,.6,mark.r));c*=1.-.8*seam*mix(.4,1.,near_)*min(1.,.014/max(px,.003)+.1);c*=1.+.9*bevel;
float rough=clamp(.16+.30*(mix(mix(s.rough,h_.rough,.5),g.rough*.6,stone)-.35)+.42*(mark.r-.22)+.25*(wide_.r-.25)+.10*b,.05,.7);rough=clamp(rough+.35*seam*near_,.05,.75);vec2 lean=(vec2(a,b)-.5)*.008+way.xz*vec2(.11,-.11)*near_+bolt*vec2(.03,.02);vec2 u=gl_FragCoord.xy/dots_+vec2(lean.x*.8,lean.y*1.2);
float long_=(.040+.42*rough)*mix(.65,1.25,smoothstep(1.,14.,off));vec3 t=vec3(0.);float sum=0.,lod=1.2+rough*8.;for(int i=-5;i<=5;i++){float k=float(i)/5.,q=exp(-k*k*1.6);vec2 v=u+vec2(k*.012*rough,k*long_);t+=open_(textureLod(mirror,clamp(v,.002,.998),lod*(.55+.45*abs(k))).rgb)*q;sum+=q;}t/=sum;
float nv=clamp(-look.y,0.,1.),F=.10+.75*pow(1.-nv,3.6);F*=1.-.55*rough;c=c*(1.-F*.5)+t*F*(1.-.6*seam*near_)*mix(vec3(1.),dye,.5)+t*bevel*.10+t*mark.b*.10*near_;c=mix(c,c*.6+t*.25,bolt*.6);`;

/** What a world of theirs brings along as `surfaces`. */
export const HURN_SURFACES = Object.freeze({ real: REAL, head, solid, floor });
