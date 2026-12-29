/*! Open Historia — mist over still water, and the small lights that drift in it © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// For a world whose theme has it (runtime/space/age/worldThemes.js). The mist is wide soft sheets that turn towards him; none is so near, or seen so much from above, that he would see it is one. The lights are something small
// and alive: they bob over the water by themselves (the graphics card moves them), by day faint and by night bright. What stands where comes from strewn.js's squares, so it is the same each time.
import { BufferAttribute, BufferGeometry, Color, Group, InstancedBufferAttribute, InstancedMesh, Matrix4, PlaneGeometry, Points, ShaderMaterial } from "three";
import { hash } from "../ground/land.js";
import { FAR, SKY } from "./air.js";
import { createField } from "./strewn.js";
import { OVER } from "./stuff.js";

const SHEETS = 160, LIGHTS = 420, put = new Matrix4();
/** `all`: what the rest of the picture is drawn with (scene.js); `theme`. Put `group` in the scene, say whose ground it is with `from({ height, sea })` and call `near(x, z)` before each picture. */
export const createMist = (all, theme) => {
  const group = new Group(), sheet = new PlaneGeometry(1, 1), light = { value: new Color(theme.colours.light) }; sheet.translate(0, 0.5, 0);
  const soft = new ShaderMaterial({ transparent: true, depthWrite: false, ...OVER, uniforms: { ...all, much: { value: theme.sky.mist } }, vertexShader: `varying vec2 q;varying vec3 vAt;varying float own;attribute float id;void main(){q=uv;own=id;vec3 at=(modelMatrix*vec4(instanceMatrix[3].xyz,1.)).xyz;vec2 to=normalize(cameraPosition.xz-at.xz+1e-4);
    vec3 p=at+vec3(to.y,0.,-to.x)*position.x*instanceMatrix[0].x+vec3(0.,position.y*instanceMatrix[1].y,0.);vAt=p;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
    fragmentShader: `precision highp float;varying vec2 q;varying vec3 vAt;varying float own;uniform sampler2D grain;uniform float much;${SKY}${FAR}void main(){float off=length(vAt.xz-cameraPosition.xz);vec2 g=vec2(q.x*.55+own*7.+seconds*.0022,q.y*.16+own*3.);float n=texture2D(grain,g).r*.6+texture2D(grain,g*2.7+seconds*.003).r*.4;
    float side=smoothstep(0.,.32,q.x)*smoothstep(1.,.68,q.x),up=smoothstep(0.,.16,q.y)*smoothstep(1.,.18,q.y),a=side*up*smoothstep(.30,.68,n)*smoothstep(9.,38.,off)*smoothstep(330.,190.,off)*.55*much*(1.-thins.y);vec3 v=normalize(vAt-cameraPosition);a*=smoothstep(.36,.12,-v.y);if(a<.004)discard;
    vec3 c=skyBare(normalize(vec3(v.x,.05,v.z)))*1.12;gl_FragColor=vec4(c*a,a);}` });
  const sheets = new InstancedMesh(sheet, soft, SHEETS), ids = new InstancedBufferAttribute(new Float32Array(SHEETS), 1); sheet.setAttribute("id", ids); sheets.frustumCulled = false; sheets.renderOrder = 8; sheets.count = 0;
  const dots = new BufferGeometry(), at = new BufferAttribute(new Float32Array(LIGHTS * 4), 4); dots.setAttribute("position", new BufferAttribute(new Float32Array(LIGHTS * 3), 3)); dots.setAttribute("at", at);
  const glow = new ShaderMaterial({ transparent: true, depthWrite: false, ...OVER, uniforms: { ...all, light, tall: { value: 900 } }, vertexShader: `attribute vec4 at;uniform float seconds,tall;uniform vec3 toSun;varying float much;void main(){float k=at.w*6.283,t=seconds*(.16+.2*at.w);vec3 p=(modelMatrix*vec4(at.xyz,1.)).xyz+vec3(sin(t+k)*1.3+sin(t*.37+k*3.)*1.1,sin(t*.83+k*5.)*.45,cos(t*.71+k*2.)*1.4);
    vec4 e=viewMatrix*vec4(p,1.);gl_Position=projectionMatrix*e;float far=-e.z;gl_PointSize=clamp(tall*projectionMatrix[1][1]*.075/max(far,.1),2.,60.);much=(.55+.45*sin(seconds*(.7+at.w)+k*7.))*smoothstep(.8,2.2,far)*smoothstep(75.,40.,far)*mix(1.5,.7,smoothstep(-.05,.3,toSun.y));}`,
    fragmentShader: "precision highp float;uniform vec3 light;varying float much;void main(){float r=length(gl_PointCoord-.5)*2.;float core=smoothstep(.30,.10,r),halo=pow(max(0.,1.-r),2.5)*.32;gl_FragColor=vec4((light*halo+mix(light,vec3(1.),.55)*core*1.3)*much,(core*.6)*much);}" });
  const lights = new Points(dots, glow); lights.frustumCulled = false; lights.renderOrder = 9; dots.setDrawRange(0, 0); group.add(sheets, lights);
  let fields = [], last = null, busy = true;
  const draw = (x, z) => {
    const rows = fields[0].round(x, z).slice(0, SHEETS); sheets.count = rows.length; rows.forEach((one, n) => { sheets.setMatrixAt(n, put.makeScale(one.wide, one.tall, 1).setPosition(one.x, one.y, one.z)); ids.setX(n, one.id); }); sheets.instanceMatrix.needsUpdate = ids.needsUpdate = true;
    const small = fields[1].round(x, z).slice(0, LIGHTS); small.forEach((one, n) => at.setXYZW(n, one.x, one.y, one.z, one.id)); at.needsUpdate = true; dots.setDrawRange(0, small.length);
  };
  return {
    group,
    from({ height, sea, seed = 0 }) {
      const water = typeof sea === "function" ? sea : () => sea; last = null; busy = true;
      fields = [createField({ cell: 21, reach: 320, seed: 610 + (seed % 97), make(x, z, i, j) { const y = height(x, z), over = water(x, z); if (y > over + 0.5) return null; return { x, z, y: over - 0.15, wide: 34 + 34 * hash(i, j, 611), tall: 2.6 + 3.6 * hash(i, j, 612), id: hash(i, j, 613) }; } }),
        createField({ cell: 4.4, reach: 62, seed: 620 + (seed % 97), make(x, z, i, j) { if (hash(i, j, 621) > 0.62) return null; const y = height(x, z), over = water(x, z), up = Math.max(y, over); if (y > over + 1.1) return null; return { x, z, y: up + 0.7 + 2.6 * hash(i, j, 622) ** 1.6, id: hash(i, j, 623) }; } })];
    },
    /** He is at x, z. `now`: everything at once. `tall`: how many points high the picture is. */
    near(x, z, now = false, tall = 900) { glow.uniforms.tall.value = tall; if (!fields.length) return; const was = busy, until = now ? Infinity : performance.now() + 1; busy = false; for (const one of fields) if (!one.work(x, z, until, () => performance.now())) { busy = true; break; } if (now || !last || (was && !busy) || Math.hypot(x - last.x, z - last.z) > 5) { last = { x, z }; draw(x, z); } },
    dispose() { for (const one of [sheet, soft, sheets, dots, glow]) one.dispose(); },
  };
};
