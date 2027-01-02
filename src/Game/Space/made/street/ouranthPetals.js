/*! Open Historia — made worlds: what the folded and the open Ouranth are made of, close up © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Pieces of shader for made/street/drifters.js. A point's colour isn't a colour here (flowers.py): vDye is how far across its petal it lies, how far along, and what it is: under .2 skin, to .4 the opal in the breast, over .5 a petal, and which.
const head = `
vec3 shine_(float t){return .5+.5*cos(6.2832*(t+vec3(.02,.36,.68)));}`;
const pearl = `
float u_=vDye.x,v_=vDye.y,x_=u_*2.-1.,what=vDye.z,id=floor(what*97.+.5)*.137;vec3 l_=vLight*lit_;float back=pow(1.-nv,2.);
if(what<.2){/* (Skin: smooth as glazed clay, with a breath of colour where one looks along it.) */
c=l_*vec3(1.05,1.03,1.05);vec3 r=seen(reflect(look,n),.10);c+=r*(.06+.80*fr)+l_*shine_(nv*.9+vAt.y*.35)*.22*back+vec3(1.,.93,.90)*pow(max(dot(reflect(look,n),normalize(vec3(-.35,.75,.55))),0.),60.)*.35;}
else if(what<.45){/* (The opal: clouds of fire that lie at different depths.) */
vec3 o=refract(look,n,.7);vec2 a=vec2(u_*1.3,v_*.6)+o.xy*.16,b=vec2(u_*.8,v_*.45)+o.xy*.34+.3;float d1=texture2D(grain,a*.55).r,d2=texture2D(grain,b*.9).g;c=mix(vec3(.80,.78,.95),shine_(d1*1.5+nv*.5+seconds*.012),.50)*(.20+1.1*pow(d2,1.8))+vec3(1.,.70,.45)*pow(d1,6.)*2.+l_*.35;c+=seen(reflect(look,n),.03)*(.08+.9*fr)+vec3(1.)*pow(max(dot(reflect(look,n),normalize(vec3(-.35,.75,.55))),0.),240.)*2.;}
else{/* (A petal: fibres of pearl that run from its stem to its tip, clouds of colour over them, and sparks where they catch the light; thin at its edges, so that light comes through.) */
float f1=texture2D(grain,vec2(x_*.34+id,v_*.030+id*.7)).r,f2=texture2D(grain,vec2(x_*.95+id*2.,v_*.075+.3)).g,f3=texture2D(grain,vec2(x_*3.1+id,v_*.11+.7)).b,cl=texture2D(grain,vec2(x_*.085+id*1.3,v_*.15+id)).r,cl2=texture2D(grain,vec2(x_*.16+id*.6,v_*.23+id*2.)).g,fibre=smoothstep(.22,.78,f1*.30+f2*.36+f3*.34);
float lies=smoothstep(.40,.72,cl*.6+cl2*.4),glint=smoothstep(.50,.80,fibre*.75+cl2*.35);vec3 m=normalize(n+(vec3(f2,f3,f1)-.5)*.22),film_=shine_(fibre*.10+nv*.7+v_*.8+id*3.+cl*1.3+cl2*.9);
c=l_*mix(vec3(.86,.83,.90),vec3(1.10,1.06,1.05),smoothstep(.0,.55,v_))*(.90+.18*fibre)*(.50+.50*smoothstep(.02,.50,v_));c*=mix(vec3(1.),.60+.80*film_,.08+.62*lies*lies);
float edge=1.-smoothstep(.0,.55,1.-abs(x_));c+=l_*vec3(.95,.86,1.)*edge*.22+l_*back*.35*mix(vec3(1.),film_*1.6,.6);
vec3 r=seen(reflect(look,m),.28);c+=r*mix(vec3(1.),film_*1.5,.35)*(.12+.20*glint+.50*pow(1.-nv,3.));
c+=(l_*.9+.05)*mix(vec3(1.,.95,.92),film_*1.8,.50)*pow(glint,3.)*(.10+1.5*lies*lies);}`;
export default { head, pearl };
