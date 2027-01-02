/*! Open Historia — made worlds: photographed surfaces © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Scans of real metal, stone, rock, cloth and leather (ambientCG and Poly Haven, CC0; packed by scripts/space-age/made-worlds/real.py), laid on a thing from the three sides, so it needs no place on a picture of its own. Any shader can use them:
//   const real = createReal({ base, names: ["forged", "cliff"], size: 1024 });   its `uniforms` go to the material, `REAL` into the text of its fragment shader
//   Real s = real_(layer, at, n, metres, lean);   at: where the point lies; n: which way it looks (both of the world, or of a thing that moves); metres: how wide one picture of it lies there; lean: how strongly its bumps count, 1 as photographed
import { DataArrayTexture, LinearFilter, LinearMipmapLinearFilter, RepeatWrapping, RGBAFormat, SRGBColorSpace, UnsignedByteType } from "three";

/** What there is. */
export const SURFACES = Object.freeze(["forged", "worn", "brushed", "painted", "bronze", "rust", "plates", "cliff", "rock", "blocks", "concrete", "granite", "asphalt", "wool", "leather", "smudges"]);
const array = (data, size, deep, srgb) => { const t = new DataArrayTexture(data, size, size, deep); t.format = RGBAFormat; t.type = UnsignedByteType; if (srgb) t.colorSpace = SRGBColorSpace; t.wrapS = t.wrapT = RepeatWrapping; t.magFilter = LinearFilter; t.minFilter = LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 8; t.needsUpdate = true; return t; };
const even = (deep) => [array(new Uint8Array(4 * deep).fill(128), 1, deep, true), array(new Uint8Array(4 * deep).fill(128), 1, deep, false)];

/** `names`: which ones, in the order of their layers. They are even grey until their pictures are there (`ready`). */
export const createReal = ({ base = "/", folder = "space-age/made/real/", names = SURFACES, size = 1024 }) => {
  const uniforms = { realDye: { value: null }, realLean: { value: null } }; let now = even(names.length), gone = false; [uniforms.realDye.value, uniforms.realLean.value] = now;
  const picture = async (name) => createImageBitmap(await (await fetch(`${base}${folder}${name}.webp`)).blob(), { colorSpaceConversion: "none", premultiplyAlpha: "none" });
  const ready = (async () => {
    const dye = new Uint8Array(size * size * 4 * names.length), lean = new Uint8Array(size * size * 4 * names.length), one = size * size * 4;
    await Promise.all(names.map(async (name, n) => {
      const [a, b] = await Promise.all([picture(name), picture(`${name}-lean`)]), c = new OffscreenCanvas(size * 2, size * 2).getContext("2d", { willReadFrequently: true });
      c.drawImage(a, 0, 0, size, size); dye.set(c.getImageData(0, 0, size, size).data, n * one); c.drawImage(b, 0, 0, size * 2, size * 2); a.close(); b.close();
      for (let k = 0; k < 4; k += 1) { const from = c.getImageData((k & 1) * size, (k >> 1) * size, size, size).data; for (let i = 0, o = n * one + k; i < from.length; i += 4, o += 4) lean[o] = from[i]; }
    }));
    if (gone) return; for (const t of now) t.dispose(); now = [array(dye, size, names.length, true), array(lean, size, names.length, false)]; [uniforms.realDye.value, uniforms.realLean.value] = now;
  })();
  return { uniforms, ready, layer: (name) => names.indexOf(name), dispose() { gone = true; for (const t of now) t.dispose(); } };
};

/** For a fragment shader (WebGL 2). `dye` is its colour against its own middle (1 where it is as light as it is on the whole), `mean` that middle; `way` where its bumps look; `rough` as photographed; `high` 0 in its cracks, 1 on top. */
export const REAL = `uniform highp sampler2DArray realDye,realLean;struct Real{vec3 dye,mean,way;float rough,high;};
void realSide_(float layer,vec2 p,vec2 dx,vec2 dy,float w,vec3 across,vec3 up,inout Real s,inout vec3 t){vec3 q=vec3(p,layer);vec4 l=textureGrad(realLean,q,dx,dy);s.dye+=textureGrad(realDye,q,dx,dy).rgb*w;vec2 k=l.rg*2.-1.;t+=(across*k.x+up*k.y)*w;s.rough+=l.b*w;s.high+=l.a*w;}
Real real_(float layer,vec3 at,vec3 n,float metres,float lean){vec3 p=at/metres,dx=dFdx(p),dy=dFdy(p),w=pow(abs(n),vec3(6.));w*=step(.02,w/(w.x+w.y+w.z));w/=w.x+w.y+w.z;Real s=Real(vec3(0.),vec3(0.),n,0.,0.);vec3 t=vec3(0.),g=sign(n+1e-6);
if(w.x>0.)realSide_(layer,vec2(-p.z*g.x,p.y),vec2(-dx.z*g.x,dx.y),vec2(-dy.z*g.x,dy.y),w.x,vec3(0.,0.,-g.x),vec3(0.,1.,0.),s,t);
if(w.y>0.)realSide_(layer,vec2(p.x,-p.z*g.y),vec2(dx.x,-dx.z*g.y),vec2(dy.x,-dy.z*g.y),w.y,vec3(1.,0.,0.),vec3(0.,0.,-g.y),s,t);
if(w.z>0.)realSide_(layer,vec2(p.x*g.z,p.y),vec2(dx.x*g.z,dx.y),vec2(dy.x*g.z,dy.y),w.z,vec3(g.z,0.,0.),vec3(0.,1.,0.),s,t);
s.mean=max(textureLod(realDye,vec3(.5,.5,layer),14.).rgb,vec3(.004));s.dye/=s.mean;t-=n*dot(n,t);s.way=normalize(n+t*lean);return s;}`;
