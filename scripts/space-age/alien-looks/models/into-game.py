"""A boned body with its moves as one file for the game: metres, feet on 0, facing +z, `walk <metres a second>`, `stand` and `talk` inside, each a round that closes; and a copy for far away.
python into-game.py <folder of boned bodies> <out folder> <who> [far]"""
import sys, os; sys.path.insert(0, __file__.rsplit("/", 2)[0] + "/film"); from idles import *; sys.path.insert(0, __file__.rsplit("/", 1)[0]); from moves_in import *
bodies, out, who = sys.argv[1:4]; far = "far" in sys.argv[4:]; bpy.ops.wm.read_factory_settings(use_empty=True); S = bpy.context.scene; S.render.fps = 30; os.makedirs(out, exist_ok=True)
b = Body(f"{bodies}/{who}-b.blend", who, TALLS[who]); walk = WALKS[who](b); beat = walk.beat; moves = [(f"walk {abs(walk.long_) * b.scale / beat:.2f}", lambda t: (walk(2 * beat + t)[0], None, None), beat)]
for kind in ("stand", "talk") if who not in ("hunter", "knight") else ("stand",):   # (the hive doesn't talk, nor does the iron knight)
    act, long_ = idle(b, who, kind); moves.append((kind, act, long_))
import json, lids; eyes = json.load(open(__file__.rsplit("/", 1)[0] + "/own-bodies.json")).get(who, {}).get("lids"); names, back = lids.hang(b, eyes) if eyes and not far else ([], 0)
k, floor = b.scale, b.floor; poses = {}
for name, act, long_ in moves:   # (each round closes: the last picture is the first)
    n = max(2, round(long_ * (15 if far else 30))); rows = []
    for i in range(n + 1): b.put(act(long_ * (i % n) / n)[0]); rows.append({q.name: q.matrix_basis.copy() for q in b.arm.pose.bones})
    if name.startswith("walk") and who in HANGS:   # (hair and cloth come round to where they were over the last quarter)
        for i in range(n + 1): b.put(act(long_ * i / n)[0]); raw = {q.name: q.matrix_basis.copy() for q in b.arm.pose.bones}; b.put(walk(beat + long_ * i / n)[0]); was = {q.name: q.matrix_basis.copy() for q in b.arm.pose.bones}; u = min(1, max(0, (i / n - 0.7) / 0.3)); u = u * u * (3 - 2 * u); rows[i] = {q: raw[q].lerp(was[q], u) for q in raw}
    for i in range(n + 1): rows[i].update({q: lids.pose(b, q, back, lids.shut(long_ * i / n, lids.WHEN.get(name, []))) for q in names})
    poses[name] = (n, long_, rows)
for q in b.arm.pose.bones: q.matrix_basis = Matrix.Identity(4); q.rotation_mode = "QUATERNION"
M = Matrix.Scale(k, 4) @ Matrix.Translation((0, 0, -floor)); b.arm.scale = (1, 1, 1); b.arm.location = (0, 0, 0); b.arm.rotation_euler = (0, 0, 0); b.arm.data.transform(M)
for o in b.all:
    if o.type == "MESH": o.matrix_parent_inverse = Matrix.Identity(4); o.data.transform(M @ o.matrix_basis if o != b.skin else M); o.matrix_basis = Matrix.Identity(4)
for o in [o for o in b.all if o.type not in ("MESH", "ARMATURE")]: bpy.data.objects.remove(o)
bpy.context.view_layer.update()
if far:
    m = b.skin.modifiers.new("less", "DECIMATE"); m.ratio = 12000 / max(12000, len(b.skin.data.polygons)); bpy.context.view_layer.objects.active = b.skin; b.skin.modifiers.move(len(b.skin.modifiers) - 1, 0); bpy.ops.object.modifier_apply(modifier="less")
    for near_ in (0.004, 0.007, 0.011):   # (lace and loose edges don't let themselves be thinned: points close to each other become one first)
        if len(b.skin.data.polygons) < 13000: break
        for kind in ("WELD", "DECIMATE"):
            m = b.skin.modifiers.new("less", kind); b.skin.modifiers.move(len(b.skin.modifiers) - 1, 0)
            if kind == "WELD": m.merge_threshold = near_
            else: m.ratio = 12000 / max(12000, len(b.skin.data.polygons))
            bpy.ops.object.modifier_apply(modifier="less")
for i in bpy.data.images:
    most = 512 if far else 2048
    if i.size[0] > most: i.scale(most, most)
path = f"{out}/{who}{'-far' if far else ''}.glb"; write(b.arm, poses, k, S.render.fps); save(path, 2 if far else 1)
print(path, round(os.path.getsize(path) / 1e6, 2), "MB", len(b.skin.data.polygons), "triangles", [(q, v[0], round(v[1], 2)) for q, v in poses.items()], flush=True)
