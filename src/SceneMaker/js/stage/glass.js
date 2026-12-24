// The window: the city a long way off, out of focus, and rain on the glass. Drops sit, gather and run; what is behind them is bent.
import * as THREE from "three";
export const createGlass = (city, [half, low, high, z], frosty = 1) => {
  const uniforms = { city: { value: city }, t: { value: 0 }, rain: { value: 1 }, bright: { value: 1.25 } };
  const material = new THREE.ShaderMaterial({ uniforms, vertexShader: "varying vec3 at; varying vec2 on; void main(){ vec4 w = modelMatrix * vec4(position,1.); at = w.xyz; on = w.xy; gl_Position = projectionMatrix * viewMatrix * w; }", fragmentShader: `
    uniform sampler2D city; uniform float t, rain, bright; varying vec3 at; varying vec2 on;
    float h1(vec2 p){ p = fract(p * vec2(123.34, 345.45)); p += dot(p, p + 34.345); return fract(p.x * p.y); }
    float within(float d, float r){ return 1. - smoothstep(r * .5, r, d); }
    // A layer of drops: x,y how far the light is bent, z how much of a drop is here.
    vec3 sitting(vec2 p, float n, float s){ vec2 q = p * n, c = floor(q), f = fract(q) - .5; float r = h1(c + s), r2 = h1(c + s + 7.1); if (h1(c + s + 3.3) < .55) return vec3(0.); vec2 d = f - (vec2(r, r2) - .5) * .6; float size = mix(.07, .20, r * r2) * (.6 + .4 * sin(t * .08 * (r + .3) + r2 * 40.)); size = max(size, .02); float m = within(length(d), size); return vec3(d / size * m, m); }
    vec3 running(vec2 p, float n, float s){
      vec2 q = p * vec2(n, n * .22); float col = floor(q.x), r = h1(vec2(col, s)); q.y += t * mix(.035, .10, r) + r * 9.; float cell = floor(q.y), r2 = h1(vec2(col, cell + s)); if (r2 < .42) return vec3(0.); float f = fract(q.y), x = fract(q.x) - .5;
      x -= (r2 - .5) * .5 + sin(q.y * 9. + r * 30.) * .05; float head = .20 + .10 * sin(t * .6 + r2 * 20.) * r2; vec2 d = vec2(x, (f - head) * 4.55); float size = mix(.06, .11, r2);
      float m = within(length(d), size), tail = within(abs(x), size * .5) * smoothstep(head, head + .05, f) * (1. - smoothstep(head + .1, 1., f)); return vec3(d / size * m, m + tail * .30); }
    void main(){
      vec3 way = normalize(at - cameraPosition); // The city is so far off that only which way he looks matters, not where on the glass: so it keeps its shape from any side. It goes on, mirrored, past its edges.
      vec2 look = vec2(atan(way.x, max(1e-4, -way.z)), atan(way.y, length(way.xz)));
      // (Far from the glass the small drops would only be specks: they are left out as he steps back.)
      float close = smoothstep(7.5, 2.5, distance(at, cameraPosition));
      vec3 d = running(on, 5.5, 5.) + running(on + 3.7, 9., 9.) * .7 + sitting(on, 11., 1.) * .7 + sitting(on, 24., 2.) * .5 * close; d *= rain;
      vec2 uv = vec2(look.x * .80 + cameraPosition.x * .03 + .5, look.y * 2.06 + .386); uv -= d.xy * vec2(.010, .030); uv.x = 1. - abs(1. - mod(uv.x, 2.)); uv.y = min(abs(uv.y), .995); float mist = clamp(.42 - d.z * .5, 0., 1.);
      vec3 c = mix(textureLod(city, uv, .6).rgb, textureLod(city, uv, 3.2).rgb, mist); c *= 1. - .22 * smoothstep(.2, .9, d.z) + .30 * smoothstep(.35, 1., d.z) * step(0., d.y); c = pow(c, vec3(1.18)) * 1.35;
      gl_FragColor = vec4(c * bright, 1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }` });
  material.toneMapped = true; const g = new THREE.PlaneGeometry(half * 2, high - low), mesh = new THREE.Mesh(g, material); mesh.position.set(0, (low + high) / 2, z); void frosty;
  return { mesh, set: (t, rain) => { uniforms.t.value = t; uniforms.rain.value = rain; }, dispose: () => { g.dispose(); material.dispose(); } };
};
