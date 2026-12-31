/*! Open Historia — London: the Thames at night © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import { BufferAttribute, BufferGeometry, Mesh, ShaderMaterial } from "three";
import { HEAD } from "./look.js";

/** Black water that carries the lights of both banks as long broken columns. `level`: how high it lies. */
export const createRiver = (all, level, size = 5200) => {
  const g = new BufferGeometry(); g.setAttribute("position", new BufferAttribute(new Float32Array([-size, level, 60, size, level, 60, size, level, -size, -size, level, -size]), 3)); g.setIndex([0, 1, 2, 0, 2, 3]);
  const mesh = new Mesh(g, new ShaderMaterial({ side: 2, toneMapped: false, uniforms: all, vertexShader: "varying vec3 vAt;void main(){vAt=position;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}",
    fragmentShader: `${HEAD}varying vec3 vAt;void main(){if(over>-5.)discard;vec3 look=vAt-eye;float off=length(look);look/=off;vec2 p=vAt.xz,t=vec2(seconds*.35,seconds*.22);vec4 a=texture2D(grain,p*.011+t*.02),b=texture2D(grain,p*.043-t*.05),c=texture2D(grain,p*.17+t.yx*.09),d=texture2D(grain,p*.61+t*.12);
vec2 s=(a.rg-.5)*.11+(b.ba-.5)*.15+(c.rg-.5)*.13*smoothstep(420.,40.,off)+(d.ba-.5)*.09*smoothstep(90.,15.,off);vec3 n=normalize(vec3(s.x,1.,s.y));vec2 u=gl_FragCoord.xy/dots;float flat_=clamp(-look.y,0.,1.),far_=smoothstep(30.,900.,off);vec2 lean=vec2((a.r-.5)*.035+(b.b-.5)*.05+(c.r-.5)*.045*(1.-far_),s.y*(.05+.22*flat_));float long_=mix(.24,.055,far_);
/* (Each light becomes one long soft column: many looks up and down it, each at an even, blurred picture.) */vec3 m=vec3(0.);float sum=0.;for(int i=-9;i<=9;i++){float k=float(i)/9.,q=exp(-k*k*1.5);vec2 v=u+lean*(1.+.35*k)+vec2(0.,k*long_);m+=min(open_(textureLod(river,clamp(vec2(v.x,1.-v.y),.004,.996),3.1-.7*far_).rgb),vec3(5.))*q;sum+=q;}m/=sum;
float nv=clamp(dot(-look,n),0.,1.),F=.02+.98*pow(1.-nv,5.);F=min(F,.78);vec3 q=vec3(.0045,.0055,.0050)*(1.+a.r)+m*F*(.95+.7*(b.r-.5)+.55*(c.g-.5)*smoothstep(500.,30.,off));gl_FragColor=vec4(press(hazed(q,vAt)),1.);}` })); mesh.frustumCulled = false; return mesh;
};
