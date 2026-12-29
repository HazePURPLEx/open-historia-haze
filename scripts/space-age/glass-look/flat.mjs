/*! Open Historia — the map of the world of glass, laid flat © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// node scripts/space-age/glass-look/flat.mjs      Draws the ball (src/Game/Space/world/glassGl.js) from straight above each place of it, and writes public/space/worlds/glass/base.webp.
import fs from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { GLASS_BALL } from "../../../src/Game/Space/world/glassGl.js";
import { NOISE } from "../../../src/Game/Space/world/globeGl.js";

const { chromium } = createRequire(import.meta.url)("playwright"), to = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../../public/space/worlds/glass"), W = 2048, H = 1024;
const text = `#version 300 es
precision highp float;precision highp int;out vec4 done;
#define st(a,b,v) smoothstep(a,b,v)
${NOISE}
float down(float a,float b,float v){return 1.-smoothstep(b,a,v);}
vec3 h3(ivec3 p){return vec3(hs(p),hs(p+ivec3(71,13,5)),hs(p+ivec3(17,131,47)));}
${GLASS_BALL.head}
void main(){vec3 c=vec3(0.);for(int i=0;i<4;i++){vec2 uv=(gl_FragCoord.xy+vec2(float(i%2),float(i/2))*.5-.25)/vec2(${W}.,${H}.);float lo=(uv.x-.5)*6.2831853,la=(uv.y-.5)*3.14159265;vec3 P=vec3(cos(la)*cos(lo),sin(la),cos(la)*sin(lo)),side=normalize(cross(P,vec3(.3,.9,.1)));c+=glass_(P,-P,normalize(P+side*.9),.0025,gl_FragCoord.xy)*.25;}
c=min(c*vec3(.80,.68,.77),vec3(1.));done=vec4(mix(c*12.92,1.055*pow(c,vec3(1./2.4))-.055,step(.0031308,c)),1.);}`;
const browser = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] }), page = await browser.newPage();
const url = await page.evaluate(async ({ text, bands, W, H }) => {
  const canvas = Object.assign(document.createElement("canvas"), { width: W, height: H }), gl = canvas.getContext("webgl2", { preserveDrawingBuffer: true }), image = new Image(); image.src = bands; await image.decode();
  const program = gl.createProgram(); for (const [type, its] of [[gl.VERTEX_SHADER, "#version 300 es\nin vec2 at;void main(){gl_Position=vec4(at,0.,1.);}"], [gl.FRAGMENT_SHADER, text]]) { const one = gl.createShader(type); gl.shaderSource(one, its); gl.compileShader(one); if (!gl.getShaderParameter(one, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(one)); gl.attachShader(program, one); } gl.linkProgram(program); gl.useProgram(program);
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, image); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); gl.viewport(0, 0, W, H);
  // (A few rows at a time: all of it at once is too long for one picture.)
  gl.enable(gl.SCISSOR_TEST); for (let y = 0; y < H; y += 64) { gl.scissor(0, y, W, 64); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.finish(); } return canvas.toDataURL("image/webp", 0.9);
}, { text, bands: `data:image/png;base64,${fs.readFileSync(path.join(to, "bands.png")).toString("base64")}`, W, H });
fs.writeFileSync(path.join(to, "base.webp"), Buffer.from(url.split(",")[1], "base64")); await browser.close(); console.log(path.join(to, "base.webp"));
