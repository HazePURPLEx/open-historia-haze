/*! Open Historia — the obelisks of the Ordin's city © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The model is the owner's own; scripts/space-age/kept/obelisk.mjs made it light. Its line of light is found by its colour, and shines as cold as all others here.
import { Box3, InstancedMesh, Matrix4, Vector3 } from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { FAR, SKY } from "../air.js";
import { AIR } from "./look.js";

export const FULL = 560;
/** `rows`: { x, y, z, turn, tall }. Gives the mesh, once it has come. */
export const loadObelisks = async (all, rows) => {
  const { scene } = await new GLTFLoader().loadAsync(`${import.meta.env?.BASE_URL || "/"}space-age/kept/obelisk.glb`); let from = null; scene.updateMatrixWorld(true); scene.traverse((one) => { if (one.isMesh) from ||= one; });
  const net = from.geometry.clone().applyMatrix4(from.matrixWorld), box = new Box3().setFromBufferAttribute(net.attributes.position), size = box.getSize(new Vector3()), middle = box.getCenter(new Vector3()), k = FULL / size.y; net.translate(-middle.x, -box.min.y, -middle.z).scale(k, k, k).rotateY(Math.PI);
  const skin = from.material.clone(); skin.envMapIntensity = 1.2; skin.onBeforeCompile = (s) => { Object.assign(s.uniforms, all); s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vAt;").replace("#include <project_vertex>", "#include <project_vertex>\nvAt=(modelMatrix*instanceMatrix*vec4(transformed,1.)).xyz;"); s.fragmentShader = s.fragmentShader.replace("#include <common>", `#include <common>\nvarying vec3 vAt;\n${SKY}${FAR}${AIR}`).replace("#include <emissivemap_fragment>", "float shine_=smoothstep(.08,.26,diffuseColor.b-diffuseColor.r);totalEmissiveRadiance+=vec3(.72,.90,1.)*4.2*shine_;diffuseColor.rgb*=vec3(.95,1.,1.1)*1.25;").replace("#include <opaque_fragment>", "outgoingLight=seenKept(outgoingLight,vAt,cameraPosition);\n#include <opaque_fragment>"); };
  const mesh = new InstancedMesh(net, skin, rows.length); rows.forEach(({ x, y, z, turn, tall }, n) => mesh.setMatrixAt(n, new Matrix4().makeRotationY(-turn).scale(new Vector3(tall * 0.52, tall, tall * 0.52)).setPosition(x, y, z))); mesh.frustumCulled = false; mesh.castShadow = mesh.receiveShadow = true; return { mesh, dispose() { mesh.removeFromParent(); mesh.dispose(); net.dispose(); skin.dispose(); } };
};
