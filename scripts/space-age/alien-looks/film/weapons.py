"""One of the game's own hand weapons (written out of src/Game/Space/arms/models.js as plain numbers) as a thing in Blender, and put in somebody's hands."""
import bpy, json, numpy as np
from mathutils import Matrix, Vector
from moving import turn
def weapon(path):
    d = json.load(open(path)); P, T, S = (np.concatenate([np.array(p[k], np.float32).reshape(-1, n) for p in d["parts"]]) for k, n in (("pos", 3), ("tint", 3), ("stuff", 4))); P = np.stack([-P[:, 0], P[:, 2], P[:, 1]], 1); me = bpy.data.meshes.new("weapon"); n = len(P); me.from_pydata(P.tolist(), [], np.arange(n).reshape(-1, 3).tolist())
    for name, v in (("tint", np.c_[T, np.ones(n)]), ("stuff", np.c_[S[:, :2], S[:, 2:3] / 10, np.ones(n)])): a = me.attributes.new(name, "FLOAT_COLOR", "POINT"); a.data.foreach_set("color", v.astype(np.float32).ravel())
    m = bpy.data.materials.new("weapon"); m.use_nodes = True; N = m.node_tree; p = [q for q in N.nodes if q.type == "BSDF_PRINCIPLED"][0]; t = N.nodes.new("ShaderNodeAttribute"); t.attribute_name = "tint"; N.links.new(t.outputs["Color"], p.inputs["Base Color"]); t = N.nodes.new("ShaderNodeAttribute"); t.attribute_name = "stuff"; k = N.nodes.new("ShaderNodeSeparateColor"); N.links.new(t.outputs["Color"], k.inputs[0]); N.links.new(k.outputs[0], p.inputs["Roughness"]); N.links.new(k.outputs[1], p.inputs["Metallic"])
    me.materials.append(m); o = bpy.data.objects.new("weapon", me); bpy.context.scene.collection.objects.link(o); return o
def put_in_hands(o, body, gun):
    at, up, side = gun; bpy.context.view_layer.update(); a = Matrix.LocRotScale(body.arm.location, body.arm.rotation_euler, body.arm.scale); o.matrix_world = a @ Matrix.Translation(Vector(at)) @ (turn(z=side) @ turn(x=-up)).to_4x4() @ Matrix.Scale(1 / body.scale, 4)
