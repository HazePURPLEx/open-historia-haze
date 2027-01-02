/*! Open Historia — made worlds: the door of a great portal, as the flight and the map draw it © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The same skin of light as portal/look.js doorLook, in the lengths and with the uniforms of draw.js. Its sky is looked up in the portal's own frame.
import { CircleGeometry, DoubleSide, GLSL3, Matrix3, Mesh, RawShaderMaterial } from "three";
import { AIR, HEAD } from "./draw.js";

const VERTEX = `${HEAD} in vec3 position;uniform vec4 row0,row1,row2;uniform mat4 whole;out vec3 vOwn,vAt;void main(){vOwn=position;vec4 q=vec4(position,1.);vAt=vec3(dot(row0,q),dot(row1,q),dot(row2,q));gl_Position=whole*vec4(vAt,1.);}`;
const FRAGMENT = `${HEAD}precision highp samplerCube;in vec3 vOwn,vAt;out vec4 done;uniform vec4 row0,row1,row2;uniform vec3 eye,sun;uniform samplerCube beyond;uniform float radius,open,seconds,point,real;uniform mat3 there;
${AIR}
float dice(vec2 p){p=fract(p*vec2(.1031,.1130));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x*7.13);}float wave(vec2 p){vec2 i=floor(p),f=p-i;f=f*f*(3.-2.*f);return mix(mix(dice(i),dice(i+vec2(1.,0.)),f.x),mix(dice(i+vec2(0.,1.)),dice(i+1.),f.x),f.y);}float net(vec2 p){p+=40.;float a=wave(p)+.5*wave(p*2.1+7.),b=wave(p*1.3+3.)+.5*wave(p*2.7+5.);return pow(clamp(1.-abs(a-b)*2.4,0.,1.),5.);}
void main(){
  vec2 q=vOwn.xy/radius;float r=length(q),edge=open*1.25-r;if(r>1.||edge<0.)discard;float past_=seenPast(vAt);if(past_<.01)discard;
  vec3 X=vec3(row0.x,row1.x,row2.x),Y=vec3(row0.y,row1.y,row2.y),Z=vec3(row0.z,row1.z,row2.z),w=vAt-eye;vec3 d=normalize(vec3(dot(X,w),dot(Y,w),dot(Z,w)));
  vec2 s=q*5.+50.,t=q*21.+80.;vec2 slow=vec2(wave(s+seconds*.13),wave(s+9.-seconds*.11))-.5,small=vec2(wave(t+seconds*.3),wave(t+4.-seconds*.27))-.5,lean=slow*.014*(1.-.4*r)+small*.0022+q*pow(r,14.)*-.42;float rim=pow(r,14.);
  vec3 c=textureLod(beyond,normalize(d+vec3(lean,0.)),0.).rgb;c=c/max(1.-.4*max(c.r,max(c.g,c.b)),.02);float flat_=1.-abs(d.z),web=net(q*7.+slow*1.4+vec2(seconds*.05,0.));
  c*=1.45-.45*rim;vec3 seen=vec3(0.);if(real>0.){c=vec3(0.);vec3 g=d+vec3(lean,0.);if(d.z>0.)g=vec3(-g.x,g.y,-g.z);seen=textureLod(beyond,normalize(there*g),0.).rgb;}c+=vec3(.08,.62,.72)*(.018+.018*web*r*r+.30*pow(flat_,4.)+.50*pow(r,16.))+vec3(.55,.95,1.)*1.7*pow(r,46.);
  float young=1.-smoothstep(.0,.42,edge)*smoothstep(.55,1.,open);c+=(vec3(.35,.95,1.)*exp(-edge*7.)*2.2+vec3(1.)*exp(-edge*34.)*6.)*young*(1.-smoothstep(.9,1.,open));c+=vec3(.6,.97,1.)*(1.-smoothstep(.3,1.,open))*exp(-r*5.)*3.;
  float way=atan(q.y,q.x)*98./6.2832,px=fwidth(way);px=min(px,fwidth(fract(way*.5)*2.)+1e-3);float thread=exp(-pow((fract(way)-.5)/.13,2.))*smoothstep(.9,.35,px),comes=.6+.4*sin(r*46.+seconds*2.2+floor(way)*2.4);c+=vec3(.25,.92,.98)*thread*comes*smoothstep(.30,1.,r)*mix(.95,.10,smoothstep(.8,1.,open));
  c=tone(c);done=vec4((c+seen*(1.-c))*past_,past_);
}`;
/** `rows`: draw.js rowsOf, where it stands; `radius`: in the portal's own kilometres. */
export const createDoor = (paint, rows, radius) => {
  const [row0, row1, row2] = [0, 1, 2].map((k) => ({ value: rows.slice(k * 4, k * 4 + 4) })), own = { row0, row1, row2, beyond: { value: null }, radius: { value: radius }, open: { value: 0 }, /* (For him who may fly through: `beyond` is the true picture of the world on the other side, gate.js, and `there` turns the portal's frame into that world's.) */ real: { value: 0 }, there: { value: new Matrix3() } }, mesh = new Mesh(new CircleGeometry(radius, 128), new RawShaderMaterial({ glslVersion: GLSL3, side: DoubleSide, uniforms: { ...paint.all, ...own }, vertexShader: VERTEX, fragmentShader: FRAGMENT })); mesh.frustumCulled = false; mesh.renderOrder = 2; mesh.visible = false; mesh.userData.bare = true;
  return { mesh, own, set(open) { own.open.value = open; mesh.visible = open > 0.001; }, dispose() { mesh.geometry.dispose(); mesh.material.dispose(); } };
};
