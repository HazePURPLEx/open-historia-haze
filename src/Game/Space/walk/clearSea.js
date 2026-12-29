/*! Open Historia — a clear jade sea with cliffs standing in it © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// For a world whose theme has `columns` (runtime/space/age/worldThemes.js). Fine dust of the stone hangs in the water and makes it green; close by one sees the columns go on under it, further out only the green. What stands over it is seen in it, broken up by small waves: the picture for that is brine.js createMirror's.
import { MeshStandardMaterial } from "three";
import { FAR, GLINT, SKY } from "./air.js";
import { OVER } from "./stuff.js";

/** `globe`: { value: half across the world in metres }; `mirror`: createMirror().uniforms. Each point has `over`: how deep the sea is there, and `spot`: where it lies (open/tiles.js). `level`: it lies on level land whose metres go along x and z (basaltLand.js). */
export const seaStuff = (all, globe, mirror, { level = false } = {}) => {
  const m = new MeshStandardMaterial({ roughness: 1, metalness: 0, transparent: true, ...OVER });
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, all, mirror, { globe }); s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nattribute float over;attribute vec2 spot;uniform float globe;varying vec3 vAt,vAlong,vAcross;varying vec2 vSpot;varying float vOver;")
      .replace("#include <project_vertex>", `#include <project_vertex>\nvAt=(modelMatrix*vec4(transformed,1.)).xyz;vOver=over;vSpot=spot;${level ? "vAlong=vec3(1.,0.,0.);vAcross=vec3(0.,0.,1.);" : `{vec3 p=normalize(vAt+vec3(0.,globe,0.))*mat3(modelMatrix),b=abs(p),r,u;if(b.z>=b.x&&b.z>=b.y){r=vec3(sign(p.z),0.,0.);u=vec3(0.,1.,0.);}else if(b.x>=b.y){r=vec3(0.,0.,-sign(p.x));u=vec3(0.,1.,0.);}else{r=vec3(1.,0.,0.);u=vec3(0.,0.,-sign(p.y));}vAlong=mat3(modelMatrix)*normalize(r-p*dot(p,r));vAcross=mat3(modelMatrix)*normalize(u-p*dot(p,u));}`}`);
    s.fragmentShader = s.fragmentShader.replace("#include <common>", `#include <common>\nvarying vec3 vAt,vAlong,vAcross;varying vec2 vSpot;varying float vOver;uniform sampler2D grain,brMirror;uniform mat4 brMirrorAt;uniform float brMuch;${SKY}${FAR}${GLINT}
vec2 lean_(vec2 g,float k,vec2 way,float px){return (texture2D(grain,g*k+way*seconds).ba-.5)*smoothstep(.22,.06,px*k);}`)
      .replace("#include <color_fragment>", `vec2 g=vSpot;float off=length(vAt-cameraPosition),px=max(length(dFdx(g)),length(dFdy(g)));vec3 look_=normalize(vAt-cameraPosition);
        // Waves: a long low swell, and small ones on it, each only from as near as it is wider than a point of the picture.
        vec2 ripples=lean_(g,.0041,vec2(.0006,.0011),px)*.10+lean_(g,.0167,vec2(.0021,-.0013),px)*.085+lean_(g,.0713,vec2(-.0061,.0083),px)*.075+lean_(g,.2901,vec2(.017,.021),px)*.055+lean_(g,.9103,vec2(-.041,.033),px)*.028;
        float deep_=max(0.,vOver),path_=deep_*(1.+.75/max(.35,-look_.y+.25)),body_=1.-exp(-path_*.34);vec3 jade=mix(vec3(.120,.330,.262),vec3(.016,.120,.116),smoothstep(.3,13.,deep_));jade=mix(jade,vec3(.010,.074,.086),smoothstep(14.,60.,deep_));jade*=1.+1.2*(ripples.y+ripples.x);
        // Foam along every foot, and lace drawn out from it.
        vec4 f1=texture2D(grain,g*.0531+vec2(seconds*.0021,0.)),f2=texture2D(grain,g*.2107-vec2(0.,seconds*.0043)),f3=texture2D(grain,g*.0077);float lace_=1.-abs(2.*(f2.r*.62+f1.g*.38)-1.),near_=smoothstep(1.9,.1,vOver+.9*(f1.b-.5)),swash_=smoothstep(7.,.5,vOver)*smoothstep(.45,.62,f3.r);float foam_=clamp(smoothstep(.84,.99,lace_)*(near_*.62+swash_*.22)+smoothstep(.45,.02,vOver+.5*(f2.g-.5))*.16*smoothstep(.40,.58,f1.r),0.,1.)*smoothstep(5000.,1200.,off)*step(-.35,vOver);
        diffuseColor.rgb=mix(jade,vec3(.72,.74,.70),foam_);`)
      .replace("#include <opaque_fragment>", `{vec3 v=look_,n=normalize(vec3(0.,1.,0.)-vAlong*ripples.x-vAcross*ripples.y),r=reflect(v,n);r.y=abs(r.y)+.004;float F=.021+.979*pow(1.-max(-dot(v,n),0.),5.);F*=1.-.30*smoothstep(300.,4000.,off);
        vec3 back=skyBare(normalize(r));
        if(brMuch>0.){vec4 p=brMirrorAt*vec4(vAt-(vAlong*ripples.x+vAcross*ripples.y)*min(off,260.)*vec3(1.,1.,1.)*.95,1.);vec2 u=p.xy/max(p.w,1e-4)*.5+.5;if(p.w>0.&&all(greaterThan(u,vec2(.002)))&&all(lessThan(u,vec2(.998)))){vec4 m_=texture2D(brMirror,u);back=mix(back,m_.rgb,brMuch*min(1.,m_.a*2.));}}
        vec3 sun_=vec3(0.);
#if NUM_DIR_LIGHTS > 0
        {vec3 light_=directionalLights[0].color;float lies_=max(dot(geometryNormal,directionalLights[0].direction),.001),open_=clamp(reflectedLight.directDiffuse.g/max(1e-6,light_.g*lies_*RECIPROCAL_PI*material.diffuseColor.g),0.,1.);sun_=light_*glint(-v,g)*open_*.8;}
#endif
        F=mix(F,0.,foam_);float a_=max(foam_,body_);float all_=a_*(1.-F)+F;float shore_=smoothstep(-.02,.05,vOver);outgoingLight=(outgoingLight*a_*(1.-F)+back*F+sun_)/max(all_,.02);diffuseColor.a=vOver<-.45?0.:all_*mix(.55,1.,shore_);outgoingLight=seenFar(outgoingLight,vAt,cameraPosition);}\n#include <opaque_fragment>`);
  }; m.customProgramCacheKey = () => `clear-sea${level ? "-level" : ""}`; return m;
};
