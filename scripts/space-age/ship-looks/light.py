import bpy,sys
f,o,tris=sys.argv[1],sys.argv[2],int(sys.argv[3]); bpy.ops.wm.read_factory_settings(use_empty=True); bpy.ops.import_scene.gltf(filepath=f)
for x in [x for x in bpy.data.objects if x.type=='MESH']:
    bpy.context.view_layer.objects.active=x; me=x.data
    import bmesh; b=bmesh.new(); b.from_mesh(me); bmesh.ops.remove_doubles(b,verts=b.verts,dist=1e-5); b.to_mesh(me); b.free()
    d=x.modifiers.new("d","DECIMATE"); d.ratio=tris/len(me.polygons); d.use_collapse_triangulate=True; bpy.ops.object.modifier_apply(modifier="d"); print("NOW",len(me.polygons), len(me.vertices))
bpy.ops.file.pack_all(); bpy.ops.wm.save_as_mainfile(filepath=o)
