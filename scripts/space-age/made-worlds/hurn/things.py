# Open Historia — made worlds: real things for the Hurn's street, turned into plain points (c) 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE).
# python things.py <shared-props> <out.npz>     needs: pip install bpy numpy
# Each comes from Poly Haven (CC0, credits in things-credits.txt): thinned out, with the colour of its own picture on its points. street.py `thing` sets them down; their surfaces are the street's own photographed ones.
import json, os, sys
import bpy
import numpy as np

# name: how many triangles at most
WANTED = {"Barrel_01": 1400, "barrel_03": 1400, "barrel_stove": 3000, "metal_toolbox": 2600, "metal_tool_chest": 3200, "tool_cart": 5200, "bench_vice_01": 2800, "drill_press_01": 5200, "portable_welding_cart": 5200, "pipe_wrench": 1000, "crowbar_01": 500, "adjustable_wrench": 800, "worn_metal_rack": 3000, "steel_frame_shelves_01": 2600,
          "hand_truck": 3000, "industrial_storage_cart": 4200, "brass_goblets": 3600, "metal_stool_01": 2400, "metal_jerrycan_green": 2000, "propane_tank": 1800, "old_military_compressor": 5600, "metal_trash_can": 2400, "power_box_01": 3000, "utility_box_02": 2400, "old_military_crate": 3600, "caged_hanging_light": 4200, "modular_industrial_pipes_01": 6000}


def one(path, most):
    bpy.ops.wm.read_factory_settings(use_empty=True); bpy.ops.import_scene.gltf(filepath=path); out = []; meshes = [o for o in bpy.context.scene.objects if o.type == "MESH"]; total = sum(len(o.data.loop_triangles) or sum(len(p.vertices) - 2 for p in o.data.polygons) for o in meshes)
    for o in meshes:
        if total > most: m = o.modifiers.new("less", "DECIMATE"); m.ratio = most / total
        me = o.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh(); me.calc_loop_triangles(); v = np.array([o.matrix_world @ q.co for q in me.vertices]); w = np.array(o.matrix_world.to_3x3().inverted().transposed()); N = np.array([c.vector for c in me.corner_normals]) @ w.T; I = np.array([l.vertex_index for l in me.loops]); uv = np.array([u.uv for u in me.uv_layers[0].data]); T = np.array([t.loops for t in me.loop_triangles]); which = np.zeros(len(I), int)
        for p in me.polygons: which[p.loop_start:p.loop_start + p.loop_total] = p.material_index
        C = np.full((len(I), 3), .3)
        for k, s in enumerate(o.material_slots):
            b = next((n for n in s.material.node_tree.nodes if n.type == "BSDF_PRINCIPLED"), None) if s.material else None; a = b and b.inputs["Base Color"]; on = which == k
            if not a or not on.any(): continue
            if not a.links: C[on] = a.default_value[:3]; continue
            n = a.links[0].from_node
            while n.type != "TEX_IMAGE": n = next(q.links[0].from_node for q in n.inputs if q.links)
            i = n.image; i.scale(256, 256); px = np.empty(256 * 256 * 4, "f"); i.pixels.foreach_get(px); px = px.reshape(256, 256, 4)[..., :3]; px = np.where(px <= .04045, px / 12.92, ((px + .055) / 1.055) ** 2.4); q = np.floor((uv[on] % 1) * 256).astype(int) % 256; C[on] = px[q[:, 1], q[:, 0]]
        key = np.hstack([I[:, None], np.round(N * 8).astype(int)]); _, first, back = np.unique(key, axis=0, return_index=True, return_inverse=True); back = back.reshape(-1); D = np.stack([np.bincount(back, C[:, c]) for c in range(3)], 1) / np.bincount(back)[:, None]; out.append((v[I[first]], N[first], back[T], D))
    at = np.cumsum([0] + [len(q[0]) for q in out]); p = np.concatenate([q[0] for q in out]); low, high = p.min(0), p.max(0); p = p - [(low[0] + high[0]) / 2, (low[1] + high[1]) / 2, low[2]]   # (it stands at its own middle)
    return p, np.concatenate([q[1] for q in out]), np.concatenate([q[2] + a for q, a in zip(out, at)]), np.concatenate([q[3] for q in out])


if __name__ == "__main__":
    folder, to = sys.argv[1:3]; rows = {r["id"]: r for r in json.load(open(os.path.join(folder, "props.json")))}; held = {}; said = []
    for name, most in WANTED.items():
        r = rows[name]; f = os.path.join(folder, r["file"]); p, n, t, c = one(f, most); held |= {f"{name}.p": p.astype("f"), f"{name}.n": np.round(n / np.maximum(np.linalg.norm(n, axis=1, keepdims=True), 1e-6) * 127).astype("i1"), f"{name}.t": t.astype("u2"), f"{name}.c": np.round(np.sqrt(np.clip(c, 0, 1)) * 255).astype("u1")}; said.append(f'{r["credit"]}, {r["page"]}'); print("thing", name, len(p), len(t), (p.max(0) - p.min(0)).round(2).tolist(), c.mean(0).round(2).tolist(), flush=True)
    np.savez_compressed(to, **held); open(to.replace(".npz", "-credits.txt"), "w").write("The things that stand about in the Hurn's street (things.npz), thinned out by things.py. All CC0.\n" + "\n".join(said) + "\n")
