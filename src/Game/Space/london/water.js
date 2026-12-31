/*! Open Historia — London: the Thames at night © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import { BufferAttribute, BufferGeometry, Mesh, ShaderMaterial } from "three";
import { HEAD } from "./look.js";

/** Black water that carries the lights of both banks as long broken columns. `level`: how high it lies. */
export const createRiver = (all, level, size = 5200) => {
  const g = new BufferGeometry(); g.setAttribute("position", new BufferAttribute(new Float32Array([-size, level, 60, size, level, 60, size, level, -size, -size, level, -size]), 3)); g.setIndex([0, 1, 2, 0, 2, 3]);
  const mesh = new Mesh(g, new ShaderMaterial({ side: 2, toneMapped: false, uniforms: all, vertexShader: "varying vec3 vAt;void main(){vAt=position;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}",
    fragmentShader: `${HEAD}varying vec3 vAt;void main(){if(over>-5.)discard;vec3 look=vAt-eye;float off=length(look);look/=off;vec2 p=vAt.xz,t=vec2(seconds*.35,seconds*.22);vec4 a=texture2D(grain,p*.011+t*.02),b=texture2D(grain,p*.043-t*.05),c=texture2D(grain,p*.17+t.yx*.09),d=texture2D(grain,p*.61+t*.12);
vec2 s=(a.rg-.5)*.10+(b.ba-.5)*.16+(c.rg-.5)*.17*smoothstep(500.,60.,off)+(d.ba-.5)*.14*smoothstep(140.,20.,off);vec3 n=normalize(vec3(s.x,1.,s.y));vec2 u=gl_FragCoord.xy/dots;float flat_=clamp(-look.y,0.,1.);vec2 lean=vec2(s.x*.16,s.y*(.10+.5*flat_));float far_=smoothstep(30.,900.,off),long_=mix(.15,.045,far_);
vec3 m=vec3(0.);float sum=0.,j=hash_(gl_FragCoord.xy);for(int i=-6;i<=6;i++){float k=(float(i)+j-.5)/6.,q=exp(-k*k*1.6);vec2 v=u+lean+vec2(k*s.x*.03,k*long_);m+=min(open_(textureLod(river,clamp(vec2(v.x,1.-v.y),.003,.997),1.2+1.6*far_).rgb),vec3(4.5))*q;sum+=q;}m/=sum;
float nv=clamp(dot(-look,n),0.,1.),F=.02+.98*pow(1.-nv,5.);F=min(F,.78);vec3 q=vec3(.0045,.0055,.0050)*(1.+a.r)+m*F*(.72+.6*(b.r-.5)+.7*(c.g-.5));gl_FragColor=vec4(press(hazed(q,vAt)),1.);}` })); mesh.frustumCulled = false; return mesh;
};
