// The window: the city a long way off, out of focus, and rain on the glass. Drops sit, gather and run; what is behind them is bent.
import * as THREE from "three";
export const createGlass = (city, [half, low, high, z], frosty = 1) => {
  const uniforms = { city: { value: city }, t: { value: 0 }, rain: { value: 1 }, bright: { value: 1.15 } };
  const material = new THREE.ShaderMaterial({ uniforms, vertexShader: "varying vec3 at; varying vec2 on; void main(){ vec4 w = modelMatrix * vec4(position,1.); at = w.xyz; on = w.xy; gl_Position = projectionMatrix * viewMatrix * w; }", fragmentShader: `
    uniform sampler2D city; uniform float t, rain, bright; varying vec3 at; varying vec2 on;
    float h1(vec2 p){ p = fract(p * vec2(123.34, 345.45)); p += dot(p, p + 34.345); return fract(p.x * p.y); }
    // A layer of drops: x,y how far the light is bent, z how much of a drop is here.
    vec3 sitting(vec2 p, float n, float s){ vec2 q = p * n, c = floor(q), f = fract(q) - .5; float r = h1(c + s), r2 = h1(c + s + 7.1); vec2 d = f - (vec2(r, r2) - .5) * .7; float size = mix(.06, .24, r * r2) * step(.45, h1(c + s + 3.3)); float life = .5 + .5 * sin(t * .08 * (r + .3) + r2 * 40.); size *= .55 + .45 * life; float m = smoothstep(size, size * .55, length(d)); return vec3(d / max(size, .001) * m, m); }
    vec3 running(vec2 p, float n, float s){
      vec2 q = p * vec2(n, n * .22); float col = floor(q.x), r = h1(vec2(col, s)); q.y += t * mix(.035, .10, r) + r * 9.; float cell = floor(q.y), r2 = h1(vec2(col, cell + s)), f = fract(q.y), x = fract(q.x) - .5;
      x -= (r2 - .5) * .5 + sin(q.y * 9. + r * 30.) * .06; float head = .16 + .12 * sin(t * .6 + r2 * 20.) * r2; vec2 d = vec2(x, (f - head) * 4.6 / 1.); float size = mix(.10, .20, r2) * step(.38, r2);
      float m = smoothstep(size, size * .5, length(d)); float tail = smoothstep(size * .55, size * .15, abs(x)) * smoothstep(head, head + .06, f) * smoothstep(1., head + .1, f) * step(.38, r2); return vec3(d / max(size, .001) * m, m + tail * .28); }
    void main(){
      vec3 way = normalize(at - cameraPosition); vec2 look = at.xy + way.xy / max(.15, -way.z) * 9.;
      vec3 a = sitting(on, 26., 1.) * .8 + sitting(on, 47., 2.) * .5, b = running(on, 9., 5.) + running(on + 3.7, 15., 9.) * .8; vec3 d = (a + b) * rain;
      vec2 uv = vec2(look.x / 15. + .5, (look.y + 3.1) / 8.2); uv -= d.xy * vec2(.05, .10); float fog = clamp(.35 - d.z * .4, 0., 1.);
      vec3 c = textureLod(city, uv, 0.).rgb; vec3 soft = textureLod(city, uv, 3.6).rgb; c = mix(c, soft, fog); c *= 1. + d.z * .35; c += vec3(.010, .014, .020) * fog; c *= mix(.86, 1., smoothstep(0., .5, abs(d.z)));
      gl_FragColor = vec4(c * bright, 1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }` });
  material.toneMapped = true; const g = new THREE.PlaneGeometry(half * 2, high - low), mesh = new THREE.Mesh(g, material); mesh.position.set(0, (low + high) / 2, z); void frosty;
  return { mesh, set: (t, rain) => { uniforms.t.value = t; uniforms.rain.value = rain; }, dispose: () => { g.dispose(); material.dispose(); } };
};
