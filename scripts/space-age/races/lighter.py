"""A body the game can open already (GLB with bones and moves) -> two lighter files for races/found.js: near and far.
python lighter.py <body.glb> <out folder> <key> <triangles near> <triangles far> [pixels near]
Its moves are kept as they are; pieces of their own (signs, a number) keep all their triangles, and the far file is without the moves nobody sees from there."""
import sys, os, bpy; src, out, key, near, far = sys.argv[1:6]; near, far, px = int(near), int(far), int((sys.argv[6:7] or [1024])[0])
SEEN = ("walk", "run", "stand", "blow")
def write(path, to, px, quality, all_):
    bpy.ops.wm.read_factory_settings(use_empty=True); bpy.context.scene.render.fps = 24; bpy.ops.import_scene.gltf(filepath=src); V = bpy.context.view_layer
    # (What the importer draws bones with is no piece of the body.)
    mesh = [o for o in bpy.data.objects if o.type == "MESH" and any(m.type == "ARMATURE" for m in o.modifiers)]; arm = next(o for o in bpy.data.objects if o.type == "ARMATURE")
    for o in [o for o in bpy.data.objects if o.type == "MESH" and o not in mesh and o.parent is None]: bpy.data.objects.remove(o)
    # (Each stuff by itself: thinned as one, a smooth dress would give nearly all of its triangles to a finely cut face.)
    for o in [o for o in mesh if len(o.data.materials) > 1]:
        with bpy.context.temp_override(object=o, active_object=o, selected_objects=[o], selected_editable_objects=[o]): bpy.ops.mesh.separate(type="MATERIAL")
    mesh = [o for o in bpy.data.objects if o.type == "MESH" and any(m.type == "ARMATURE" for m in o.modifiers)]
    big = [o for o in mesh if len(o.data.polygons) > 2000]; have = sum(len(o.data.polygons) for o in big); small = sum(len(o.data.polygons) for o in mesh) - have
    for o in big:
        V.objects.active = o
        with bpy.context.temp_override(object=o, active_object=o):
            bpy.ops.object.mode_set(mode="EDIT"); bpy.ops.mesh.select_all(action="SELECT"); bpy.ops.mesh.remove_doubles(threshold=1e-5); bpy.ops.object.mode_set(mode="OBJECT")
            m = o.modifiers.new("less", "DECIMATE"); m.ratio = min(1, (to - small) / have); bpy.ops.object.modifier_move_to_index(modifier="less", index=0); whole = o.data.copy(); goal = len(whole.polygons) * m.ratio; bpy.ops.object.modifier_apply(modifier="less")
            # (Hair of many loose bits can't be thinned: all of it would come out of the smooth face among them. Such a piece stays whole.)
            if all_ and len(o.data.polygons) > goal * 1.25: o.data = whole; print("WHOLE", o.name, len(whole.polygons))
    for i in bpy.data.images:
        if max(i.size) > px: i.scale(px * i.size[0] // max(i.size), px * i.size[1] // max(i.size))
    if not all_ and arm.animation_data:
        for t in list(arm.animation_data.nla_tracks):
            if t.name.split(" ")[0] not in SEEN: arm.animation_data.nla_tracks.remove(t)
    for o in bpy.context.scene.objects: o.select_set(o is arm or o in mesh or o.type == "EMPTY")
    bpy.ops.export_scene.gltf(filepath=path, use_selection=True, export_format="GLB", export_image_format="WEBP", export_image_quality=quality, export_animation_mode="NLA_TRACKS", export_force_sampling=False, export_yup=True, export_apply=False, export_optimize_animation_size=True)
    print("WROTE", path, round(os.path.getsize(path) / 1e6, 2), "MB", sum(len(o.data.polygons) for o in mesh), [t.name for t in arm.animation_data.nla_tracks])
os.makedirs(out, exist_ok=True); write(f"{out}/{key}.glb", near, px, 84, True); write(f"{out}/{key}-far.glb", far, px // 2, 75, False)
