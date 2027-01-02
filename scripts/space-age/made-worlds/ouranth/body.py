# Open Historia — made worlds: the Ouranth's own finished body, standing still, for their avenue (c) 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE).
# Nothing about the body is changed: it is taken as the game has it (public/space-age/races/ouranth.glb), in one moment of one of its own moves. They hardly ever move, so one moment is enough.
import os
import bpy
import numpy as np
import clay

GLB = os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../../../public/space-age/races/ouranth.glb"); HAD = {}; USED = (("stand", 1.3), ("talk", 3.0))


def taken(move, second):
    """Points, normals, triangles, colour, light of its own and how rough, for that moment."""
    if (move, second) in HAD: return HAD[move, second]
    bpy.ops.wm.read_factory_settings(use_empty=True); bpy.ops.import_scene.gltf(filepath=os.environ.get("OURANTH_GLB", GLB)); rig = next(o for o in bpy.data.objects if o.type == "ARMATURE"); body = bpy.data.objects["ouranth"]; rig.animation_data_create(); [rig.animation_data.nla_tracks.remove(t) for t in list(rig.animation_data.nla_tracks)]; act = bpy.data.actions[move]; rig.animation_data.action = act
    if hasattr(rig.animation_data, "action_slot") and len(act.slots): rig.animation_data.action_slot = act.slots[0]
    bpy.context.scene.frame_set(int(1 + second * bpy.context.scene.render.fps)); o = body.evaluated_get(bpy.context.evaluated_depsgraph_get()); me = o.to_mesh(); me.calc_loop_triangles(); m = np.array(o.matrix_world)
    p = np.empty(len(me.vertices) * 3, "f"); me.vertices.foreach_get("co", p); p = p.reshape(-1, 3) @ m[:3, :3].T + m[:3, 3]; t = np.empty(len(me.loop_triangles) * 3, "i4"); me.loop_triangles.foreach_get("vertices", t); t = t.reshape(-1, 3); nl = np.empty(len(me.loops) * 3, "f"); me.corner_normals.foreach_get("vector", nl); li = np.empty(len(me.loops), "i4"); me.loops.foreach_get("vertex_index", li); n = np.zeros_like(p); np.add.at(n, li, nl.reshape(-1, 3) @ m[:3, :3].T); uv = np.empty(len(me.loops) * 2, "f"); me.uv_layers[0].data.foreach_get("uv", uv); at = np.zeros((len(p), 2), "f"); at[li] = uv.reshape(-1, 2)
    def seen(name): i = bpy.data.images[name]; w, h = i.size; a = np.empty(w * h * 4, "f"); i.pixels.foreach_get(a); a = a.reshape(h, w, 4)[..., :3]; return a[np.clip((at[:, 1] % 1 * h).astype(int), 0, h - 1), np.clip((at[:, 0] % 1 * w).astype(int), 0, w - 1)]
    light = lambda c: np.where(c <= .04045, c / 12.92, ((c + .055) / 1.055) ** 2.4); HAD[move, second] = out = (p, clay.unit(n), t, light(seen("ouranth-colour")), light(seen("ouranth-glow")), seen("ouranth-rough")[:, 1]); return out


def stands(n, at, turn, move="stand", second=1.3, over=.34, k=1.):
    """One of them, floating a little over the ground at `at`; turn 0 looks back along the street."""
    p, w, t, dye, glow, rough = taken(move, second); p = p - [0, 0, p[:, 2].min()]; gold = (dye[:, 0] - dye[:, 2] > .20 * np.maximum(dye[:, 0], .1)) & (dye[:, 0] > dye[:, 1] * 1.12); shines = glow.max(1) > .30; kind = np.where(shines[t].sum(1) > 1, 2, np.where(gold[t].sum(1) > 1, 1, 0)); n.push((*at, over), turn, k)
    for some, mat in ((0, clay.PEARL), (1, clay.GOLD), (2, clay.GLOW)):
        own, i = np.unique(t[kind == some], return_inverse=True)
        if len(own): n.add(p[own], w[own], i.reshape(-1, 3), np.clip(dye[own] * 1.7 + .07, 0, .95) if some == 0 else np.clip(dye[own], 0, 1), mat, np.clip(rough[own], .16, .6), glow[own] * 2.4 if some == 2 else None)
    return n.pop()
