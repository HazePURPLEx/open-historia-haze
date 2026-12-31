# Open Historia — the light version of every thing, for shelves (c) 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE).
# python small.py <folder of what the peoples' files made> [names, as a pattern] [how wide the pictures are]. Writes <folder>/small/<id>.glb: only the shape for further off, and its colour, roughness and light in small pictures. pack.mjs puts them into public/space-age/things/small/.
import io
import json
import os
import re
import struct
import sys
from PIL import Image


def small(raw, wide):
    n = struct.unpack("<I", raw[12:16])[0]; j = json.loads(raw[20:20 + n]); data = raw[28 + n:]; part = lambda k: (lambda v: data[v.get("byteOffset", 0):v.get("byteOffset", 0) + v["byteLength"]])(j["bufferViews"][k])
    body, views = bytearray(), []
    def put(some, **more): body.extend(b"\0" * (-len(body) % 4)); views.append(dict(buffer=0, byteOffset=len(body), byteLength=len(some), **more)); body.extend(some); return len(views) - 1
    accessors, images, textures, materials, meshes, nodes, kept = [], [], [], [], [], [], {}
    def number(k): a = dict(j["accessors"][k]); v = j["bufferViews"][a["bufferView"]]; a["bufferView"] = put(part(a["bufferView"]), **({"target": v["target"]} if "target" in v else {})); accessors.append(a); return len(accessors) - 1
    def picture(one):
        source = j["textures"][one["index"]]["extensions"]["EXT_texture_webp"]["source"]
        if source not in kept: to = io.BytesIO(); Image.open(io.BytesIO(part(j["images"][source]["bufferView"]))).convert("RGB").resize((wide, wide), Image.LANCZOS).save(to, "WEBP", quality=86, method=6); images.append(dict(bufferView=put(to.getvalue()), mimeType="image/webp")); textures.append(dict(extensions=dict(EXT_texture_webp=dict(source=len(images) - 1)))); kept[source] = len(textures) - 1
        return dict(index=kept[source])
    for node in j["nodes"]:
        if not node["name"].endswith("-far"): continue
        (prim,), skin = j["meshes"][node["mesh"]]["primitives"], node["name"][:-4]; m = j["materials"][prim["material"]]; pbr = m.get("pbrMetallicRoughness", {}); own = dict(name=skin, doubleSided=True, pbrMetallicRoughness={})
        if "baseColorTexture" in pbr: own["pbrMetallicRoughness"] = dict(baseColorTexture=picture(pbr["baseColorTexture"]), metallicRoughnessTexture=picture(pbr["metallicRoughnessTexture"]))
        if "emissiveTexture" in m: own.update(emissiveFactor=[1, 1, 1], emissiveTexture=picture(m["emissiveTexture"]))
        materials.append(own); meshes.append(dict(primitives=[dict(attributes={k: number(v) for k, v in prim["attributes"].items()}, indices=number(prim["indices"]), material=len(materials) - 1)])); nodes.append(dict(name=skin, mesh=len(meshes) - 1))
    body.extend(b"\0" * (-len(body) % 4)); out = dict(asset=dict(version="2.0"), scene=0, scenes=[dict(nodes=list(range(len(nodes))))], nodes=nodes, meshes=meshes, materials=materials, accessors=accessors, bufferViews=views, buffers=[dict(byteLength=len(body))])
    if images: out.update(images=images, textures=textures, extensionsUsed=["EXT_texture_webp"], extensionsRequired=["EXT_texture_webp"])
    text = json.dumps(out, separators=(",", ":")).encode(); text += b" " * (-len(text) % 4); return struct.pack("<III", 0x46546C67, 2, 28 + len(text) + len(body)) + struct.pack("<II", len(text), 0x4E4F534A) + text + struct.pack("<II", len(body), 0x004E4942) + bytes(body)


if __name__ == "__main__":
    _, folder, *more = sys.argv; want, wide = re.compile(more[0] if more else "."), int(more[1]) if len(more) > 1 else 128; to = os.path.join(folder, "small"); os.makedirs(to, exist_ok=True); names = [n for n in sorted(os.listdir(folder)) if n.endswith(".glb") and want.search(n[:-4])]
    for name in names: open(os.path.join(to, name), "wb").write(small(open(os.path.join(folder, name), "rb").read(), wide))
    print(len(names), "made small")
