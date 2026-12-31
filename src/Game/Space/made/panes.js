/*! Open Historia — made worlds: clear glass one looks through © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// `panes` of a description: [{ shell: { r, high, lobes }, at: [x, z], turn, size }] for domes like shells (shellGlass.js) and [{ walk: [z from, z to], x }] for covered ways. The glass is hardly there where one looks straight through it, mirrors the sky at a slant, has frost
// at its foot where the ice outside lies against it, fine bars between its panes, and by dusk and night it carries the warm light of what burns under it. One call for all of it; its ribs are shapes like all others.
import { BufferAttribute, BufferGeometry, Mesh, ShaderMaterial } from "three";
import { shellOf, walkAt } from "./shellGlass.js";

/** `air`: look.js AIR. */
export const createPanes = (say, all, air) => {
  const pos = [], nor = [], on = [], index = [];
  const sheet = (at, nu, nv, tell) => { const first = pos.length / 3; for (let j = 0; j <= nv; j += 1) for (let i = 0; i <= nu; i += 1) { const [p, n] = at(i / nu, j / nv); pos.push(...p); nor.push(...n); on.push(...tell(i / nu, j / nv, p)); } for (let j = 0; j < nv; j += 1) for (let i = 0; i < nu; i += 1) { const a = first + j * (nu + 1) + i, b = a + 1, c = a + nu + 1; index.push(a, b, c, b, c + 1, c); } };
  for (const one of say.panes) {
    if (one.walk) { const [z0, z1] = one.walk, long = z1 - z0, x = one.x ?? 0; sheet((u, v) => { const [a, y] = walkAt(u, 0.05), [b, w] = walkAt(Math.min(1, u + 0.01), 0.05), [c, q] = walkAt(Math.max(0, u - 0.01), 0.05), l = Math.hypot(b - c, w - q) || 1; return [[x + a, y, z0 + v * long], [-(w - q) / l, (b - c) / l, 0]]; }, 22, 2, (u, v, p) => [u * 4, (v * long) / 2, 2.6 + p[1] * 3, 0]); continue; }
    const { at: [x, z], turn = 0, size = 1 } = one, dome = shellOf(one.shell), c = Math.cos(turn), s = Math.sin(turn), bars = one.shell.r > 60 ? [4, 46] : [2, 14];
    sheet((u, v) => { const [p, n] = dome.at(u, v); return [[x + (p[0] * c - p[2] * s) * size, p[1] * size, z + (p[0] * s + p[2] * c) * size], [n[0] * c - n[2] * s, n[1], n[0] * s + n[2] * c]]; }, one.shell.lobes * 6, 44, (u, v, p) => [u * one.shell.lobes * bars[0], v * bars[1], one.shell.r > 60 ? p[1] : 1.6 + p[1] * 1.6, size < 1 ? 1 : 0.35]);
  }
  const g = new BufferGeometry(); g.setAttribute("position", new BufferAttribute(new Float32Array(pos), 3)); g.setAttribute("normal", new BufferAttribute(new Float32Array(nor), 3)); g.setAttribute("on", new BufferAttribute(new Float32Array(on), 4)); g.setIndex(new BufferAttribute(new Uint32Array(index), 1));
  // (Light that leaves the glass is added, what lies behind it is dimmed by so much as the glass covers: premultiplied, as the sea has it.)
  const m = new ShaderMaterial({ uniforms: all, transparent: true, depthWrite: false, side: 2, premultipliedAlpha: true, blending: 5, blendSrc: 201, blendDst: 205,
    vertexShader: "attribute vec4 on;varying vec3 vAt,vN;varying vec4 vOn;void main(){vAt=position;vN=normal;vOn=on;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}",
    fragmentShader: `precision highp float;varying vec3 vAt,vN;varying vec4 vOn;${air}
    float bar_(float x,float half_){float w=max(fwidth(x),1e-5),d=min(fract(x),1.-fract(x));return smoothstep(half_+w,half_,d)*min(1.,half_*2.2/w+.12)*smoothstep(.9,.35,w);}
    void main(){vec3 v=vAt-eye;float off=length(v);v/=off;vec3 n=normalize(vN);bool out_=dot(n,v)<0.;if(!out_)n=-n;vec4 a=texture2D(grain,vAt.xz*.21+vAt.y*.17),b=texture2D(grain,vOn.xy*.11),k=texture2D(grain,vec2(vAt.x+vAt.z,vAt.y*1.3)*.047);
    /* (Old glass: no two panes lie quite the same way, so the sky breaks at every bar.) */ vec2 id_=floor(vOn.xy);vec2 lean_=fract(sin(vec2(dot(id_,vec2(12.9898,78.233)),dot(id_,vec2(39.346,11.135))))*43758.5)-.5;vec3 m_=normalize(n+vec3(lean_.x,0.,lean_.y)*.035+(vec3(b.b,.5,b.a)-.5)*.02);
    float t=1.-abs(dot(m_,v)),f=.035+.80*pow(t,4.6);vec3 r=reflect(v,m_);r.y=abs(r.y);vec3 sky_=skyAt(r);float s=pow(max(dot(r,toSun),0.),700.)*step(0.,toSun.y);
    vec3 light=sky_*f+sunlit*s*2.4;float solid=f*.9;
    /* (A breath of mother of pearl at a slant.) */ vec3 pearl=.5+.5*cos(6.2832*(t*1.6+b.g*.5+vec3(0.,.33,.67)));light+=pearl*sky_*.05*t*t;
    /* (Frost: thick at the foot, in ferns that climb up from the bars.) */ float up=vOn.z,fern=k.r*.55+a.g*.35+.25*(1.-smoothstep(0.,.22,min(fract(vOn.x),1.-fract(vOn.x))))*step(.1,vOn.w),frost=smoothstep(.30,.95,fern+.62-up*.17)*.85*smoothstep(7.,1.5,up);
    vec3 white=(rim*.62+sunlit*.30*max(.25,dot(n,toSun)))*vec3(.95,1.,1.04)+vec3(1.,.66,.38)*lamps*.16;light=mix(light,white*frost,frost*.8)+white*frost*.2;solid=mix(solid,1.,frost*.86);
    /* (What burns under it, seen from outside: most where one looks along the glass, and low down.) */ if(out_){float w_=lamps*(.05+.30*t*t)*(.45+.55*exp(-up*.05))*(.7+.6*b.r);light+=vec3(1.,.63,.30)*w_*mix(1.,3.4,smoothstep(.5,1.,vOn.w));solid=min(1.,solid+w_*.25);}
    float w_l=mix(.35,1.,smoothstep(0.,.3,vOn.w)),line=max(bar_(vOn.x,.022*w_l),bar_(vOn.y,.020*w_l));vec3 gold=vec3(.62,.44,.22)*(rim*.55+sunlit*.35)+vec3(1.,.62,.30)*lamps*.10;light=mix(light,gold,line*.85);solid=mix(solid,1.,line*.85);
    vec3 c=light/max(solid,.02);c=shown(hazed(c,vAt));gl_FragColor=vec4(c,1.);\n#include <colorspace_fragment>\ngl_FragColor=vec4(gl_FragColor.rgb*solid,solid);}` });
  const mesh = new Mesh(g, m); mesh.frustumCulled = false; mesh.renderOrder = 11; mesh.userData.dry = true; return { meshes: [mesh], dispose() { g.dispose(); m.dispose(); } };
};
