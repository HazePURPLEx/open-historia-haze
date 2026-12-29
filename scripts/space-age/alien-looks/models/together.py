# blender-python together.py <out.blend> <who> <part.blend> <part.blend> ...   Light parts of one person (gown, bust, arms) as one body, each with its own pictures. Run after mend.py on each and before own-bones.py; the first is the body itself.
import sys, bpy
out, who, *parts = sys.argv[1:]; bpy.ops.wm.open_mainfile(filepath=parts[0]); S = bpy.context.scene; o = S.objects[who]; got = [o]
for f in parts[1:]:
    with bpy.data.libraries.load(f) as (a, b): b.objects = [n for n in a.objects if n.startswith(who)]
    for q in b.objects: S.collection.objects.link(q); q.data.uv_layers[0].name = o.data.uv_layers.active.name; got.append(q)
[q.select_set(q in got) for q in S.objects]; bpy.context.view_layer.objects.active = o; bpy.ops.object.join(); print("together", len(o.data.polygons), "triangles", [m.name for m in o.data.materials], flush=True); bpy.ops.file.pack_all(); bpy.ops.wm.save_as_mainfile(filepath=out)
