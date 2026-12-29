"""A found body with its bones, colours and moves -> two light files the game opens: near and far.
python found-body.py <folder with alien-looks/film> <boned body.blend> <who> <out folder> <key> [triangles near] [triangles far]
`who`: man | woman (hurn_moves.py). Moves: walk, stand (breathing, its weight going over), blow; a walk says in its name how many metres a second it goes."""
import sys, os; tools, blend, who, out, key = sys.argv[1:6]; near, far = (int(v) for v in (sys.argv[6:8] or (52000, 20000))); sys.path.insert(0, tools)
import bpy, bmesh, math, numpy as np; bpy.ops.wm.read_factory_settings(use_empty=True); from hurn_moves import *; from robot_moves import still
S = bpy.context.scene; S.render.fps = 24; b = Body(blend, who, TALL[who]); b.arm.name = key; b.arm.animation_data_create(); V = bpy.context.view_layer
stands = {k: v for k, v in (stand_him if who == "man" else stand_her).items()}; tail = lambda b, t, p, o: {"tail": [(0.45 * math.sin(2.2 * i / 9 + 0.35 * math.sin(2 * math.pi * p - 0.5 * i)), math.cos(1.2 * i / 9), -0.9 + 1.5 * i / 9 + 0.06 * math.sin(4 * math.pi * p - 0.4 * i)) for i in range(len(b.tails))]}
run = (walk(0.86, 0.66, 5, 0.09, 30, 18), 0.66) if who == "man" else (walk(0.90, 0.64, 4, 0.08, 32, 13, True), 0.64)
moves = {"walk": MOVES[f"{who}-walk"], "run": run, "stand": (still(stands, 1.3, 6.0, 16, over=0.028, tilt=2.2, late=0.2 if who == "man" else 0.6, more=tail if who == "woman" else None), 6.0), "blow": MOVES[f"{who}-blow"]}
for q in b.arm.pose.bones: q.rotation_mode = "QUATERNION"
for name, (f, long_) in moves.items():
    n = round(long_ * 24); speed = abs(f(b, long_)[1][1]) / long_; act = bpy.data.actions.new(f"{name} {speed:.2f}" if speed > 0.01 else name); b.arm.animation_data.action = act; was = {}
    for k in range(n + 1):
        p, _, face = f(b, long_ * k / n); b.put(p, (0, 0), face)
        for q in b.arm.pose.bones:
            r = q.rotation_quaternion.copy()
            if q.name in was and r.dot(was[q.name]) < 0: r.negate(); q.rotation_quaternion = r
            was[q.name] = r; q.keyframe_insert("rotation_quaternion", frame=k)
            if q.name == "hips": q.keyframe_insert("location", frame=k)
    t = b.arm.animation_data.nla_tracks.new(); t.name = act.name; t.strips.new(act.name, 0, act); b.arm.animation_data.action = None
mesh = [o for o in b.all if o.type == "MESH"]; total = sum(len(o.data.polygons) for o in mesh)
def weld(tiny, rings):
    """Points on top of each other become one; where a surface is all small rings (mail, chains), which nothing else can make simpler, those nearer than `rings` do too."""
    for o in mesh:
        g = bmesh.new(); g.from_mesh(o.data); bmesh.ops.remove_doubles(g, verts=g.verts, dist=tiny); g.normal_update(); g.verts.ensure_lookup_table()
        rough = np.array([1 - sum((f.normal for f in v.link_faces), Vector()).length / max(1, len(v.link_faces)) for v in g.verts]); next_ = [[e.other_vert(v).index for e in v.link_edges] for v in g.verts]
        for _ in range(12): rough = np.array([(rough[k] + rough[n].sum()) / (1 + len(n)) if n else rough[k] for k, n in enumerate(next_)])
        many = [v for v in g.verts if rough[v.index] > 0.16]; print(o.name, "rings", len(many), "of", len(g.verts))
        if rings and many: bmesh.ops.remove_doubles(g, verts=many, dist=rings)
        g.to_mesh(o.data); g.free()
def smaller(to, px):
    have = sum(len(o.data.polygons) for o in mesh)
    for o in mesh:
        m = o.modifiers.new("less", "DECIMATE"); m.ratio = min(1, to / have); V.objects.active = o
        with bpy.context.temp_override(object=o, active_object=o): bpy.ops.object.modifier_move_to_index(modifier="less", index=0); bpy.ops.object.modifier_apply(modifier="less")
    for i in bpy.data.images:
        to_ = px // 2 if "rough" in i.name else px   # (how rough it is needs no such fine picture)
        if i.size[0] > to_: i.scale(to_, to_)
def write(path, quality):
    for o in list(S.objects): o.select_set(o in b.all)
    bpy.ops.export_scene.gltf(filepath=path, use_selection=True, export_format="GLB", export_image_format="WEBP", export_image_quality=quality, export_animation_mode="NLA_TRACKS", export_force_sampling=False, export_yup=True, export_apply=False, export_optimize_animation_size=True)
    print("WROTE", path, round(os.path.getsize(path) / 1e6, 2), "MB", sum(len(o.data.polygons) for o in mesh), "of", total)
os.makedirs(out, exist_ok=True); weld(1e-5, 0.0045); smaller(near, 2048); write(f"{out}/{key}.glb", 82); weld(1e-4, 0.012); smaller(far, 1024); write(f"{out}/{key}-far.glb", 75)
