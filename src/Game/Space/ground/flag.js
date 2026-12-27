/*! Open Historia — the flag over a country's base © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import { CanvasTexture, CylinderGeometry, DoubleSide, Group, Mesh, MeshLambertMaterial, PlaneGeometry, SRGBColorSpace } from "three";

const HIGH = 1.15, LONG = 0.66, TALL = 0.42;
/** A pole with a flag on it, standing on the ground: its `colour` at first, and the picture at `src` once that is here (`ready` is called then). Kept stiff by a bar along its top, as one is where no wind blows. */
export const flagOn = ({ colour = "#8d9aa6", src = "" }, ready) => {
  const all = new Group(), canvas = document.createElement("canvas"); canvas.width = 240; canvas.height = 152; const g = canvas.getContext("2d"); g.fillStyle = colour; g.fillRect(0, 0, 240, 152);
  const cloth = new PlaneGeometry(LONG, TALL, 14, 1), at = cloth.attributes.position; for (let n = 0; n < at.count; n += 1) at.setZ(n, Math.sin((at.getX(n) / LONG + 0.5) * 9) * 0.022); cloth.computeVertexNormals();
  const picture = new CanvasTexture(canvas); picture.colorSpace = SRGBColorSpace; picture.anisotropy = 4;
  const steel = new MeshLambertMaterial({ color: "#d9dde0" }), pole = new Mesh(new CylinderGeometry(0.014, 0.018, HIGH, 8), steel), bar = new Mesh(new CylinderGeometry(0.009, 0.009, LONG, 6).rotateZ(Math.PI / 2), steel), flag = new Mesh(cloth, new MeshLambertMaterial({ map: picture, side: DoubleSide, emissive: "#ffffff", emissiveMap: picture, emissiveIntensity: 0.28 }));
  pole.position.y = HIGH / 2; bar.position.set(LONG / 2, HIGH - 0.02, 0); flag.position.set(LONG / 2 + 0.012, HIGH - 0.03 - TALL / 2, 0); for (const one of [pole, bar, flag]) { one.castShadow = true; all.add(one); }
  if (src) { const image = new Image(); image.crossOrigin = "anonymous"; image.onload = () => { g.drawImage(image, 0, 0, 240, 152); picture.needsUpdate = true; ready?.(); }; image.src = src; }
  return { all, drop() { picture.dispose(); for (const one of [pole, bar, flag]) { one.geometry.dispose(); one.material.dispose(); } } };
};
