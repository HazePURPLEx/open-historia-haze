"""Moves written into a boned body, and the body saved as one file for the game. Used by into-game.py and many-legs.py."""
import bpy
from mathutils import Vector
def write(arm, poses, k, fps):
    """poses: {name: (steps, seconds, [{bone: its turn from rest} for each step])}; k: how much larger the body has become since the poses were made."""
    arm.animation_data_create()
    for name, (n, long_, rows) in poses.items():
        a = bpy.data.actions.new(name); a.use_fake_user = True; arm.animation_data.action = a
        for q in arm.pose.bones:
            L, R, Z = [], [], []; last = None
            for r in rows: loc, rot, size = r[q.name].decompose(); rot = rot if last is None or rot.dot(last) >= 0 else -rot; last = rot; L.append(loc * k); R.append(rot); Z.append(size)
            T = [i * long_ * fps / n for i in range(n + 1)]
            for path, V, m in ((f'pose.bones["{q.name}"].rotation_quaternion', R, 4), (f'pose.bones["{q.name}"].location', L, 3), (f'pose.bones["{q.name}"].scale', Z, 3)):
                if path.endswith("scale") and all((v - Vector((1, 1, 1))).length < 1e-4 for v in V): continue
                if path.endswith("location") and max((v - V[0]).length for v in V) < 1e-5 and V[0].length < 1e-5: continue
                for c in range(m):
                    f = a.fcurve_ensure_for_datablock(arm, path, index=c); f.keyframe_points.add(n + 1); f.keyframe_points.foreach_set("co", [w for t, v in zip(T, V) for w in (t, v[c])]); f.update()
                    for p in f.keyframe_points: p.interpolation = "LINEAR"
    arm.animation_data.action = bpy.data.actions["stand"]
def save(path, every=1): bpy.ops.export_scene.gltf(filepath=path, export_format="GLB", export_yup=True, export_animations=True, export_animation_mode="ACTIONS", export_force_sampling=True, export_frame_step=every, export_optimize_animation_size=True, export_image_format="WEBP", export_image_quality=88, export_def_bones=False, export_extras=False, export_attributes=False, export_vertex_color="NONE", export_tangents=False)
