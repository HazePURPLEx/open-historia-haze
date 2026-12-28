"""Writes a body with its bones, colours and moves into one light file that the game (three.js) can open. python light-model.py <folder of the boned bodies> <who> <out.glb> <move,move,...>   The moves are done on the spot; a walk says in its name how many metres a second it goes."""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import bpy; bpy.ops.wm.read_factory_settings(use_empty=True); from robot_moves import *
bodies, who, out, moves = sys.argv[1:5]; S = bpy.context.scene; S.render.fps = 24; b = Body(f"{bodies}/{who}-b.blend", who, TALL[who], TURNED.get(who, {})); b.arm.name = who; b.arm.animation_data_create()
for q in b.arm.pose.bones: q.rotation_mode = "QUATERNION"
for name in moves.split(","):
    f, long_ = MOVES[f"{who}-{name}"]; n = round(long_ * 24); speed = abs(f(b, long_)[1][1]) / long_; act = bpy.data.actions.new(f"{name} {speed:.2f}" if speed > 0.01 else name); b.arm.animation_data.action = act; was = {}
    for k in range(n + 1):
        p, _, face = f(b, long_ * k / n); p.pop("shot", 0); b.put(p, (0, 0), face)
        for q in b.arm.pose.bones:
            r = q.rotation_quaternion.copy()
            if q.name in was and r.dot(was[q.name]) < 0: r.negate(); q.rotation_quaternion = r
            was[q.name] = r; q.keyframe_insert("rotation_quaternion", frame=k)
            if q.name == "hips": q.keyframe_insert("location", frame=k)
    t = b.arm.animation_data.nla_tracks.new(); t.name = act.name; t.strips.new(act.name, 0, act); b.arm.animation_data.action = None
for o in list(S.objects): o.select_set(o in b.all)
bpy.ops.export_scene.gltf(filepath=out, use_selection=True, export_format="GLB", export_image_format="WEBP", export_image_quality=88, export_animation_mode="NLA_TRACKS", export_force_sampling=False, export_yup=True, export_apply=False, export_optimize_animation_size=True); print(out, round(os.path.getsize(out) / 1e6, 1), "MB,", sum(len(o.data.polygons) for o in b.all if o.type == "MESH"), "triangles", flush=True)
