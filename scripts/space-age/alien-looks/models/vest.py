# A plain neck band under the chin and smooth cloth over the chest, for a person mixed from two sculpts whose neck is torn at the seam and whose chest is bare skin between the halves of a cape.
# <light body .blend> <who>; "vest" in own-bodies.json: {"axis": [x, y] of the middle of neck and chest, "neck": [low, high at the front, high at the back], "off": how much wider than the neck, "wide": never wider than this, "chest": [half width in degrees, low, high], "like": [x, y, z] of the black cloth, "cape": [x, y, z] of the cape's own colour, "hem": height above which small holes in the cape are closed, "deep", "bare": how far from the middle and how light the bare chest is, "off_robe": boxes whose crumbs go, "specks": boxes [x from the middle, y, z, how light] where light specks become cloth}
import bpy, bmesh, sys, os, json, math, numpy as np
from mathutils import Vector
from mathutils.bvhtree import BVHTree
f, who = sys.argv[1:3]; m = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "own-bodies.json")))[who]["vest"]
bpy.ops.wm.open_mainfile(filepath=f); o = max((o for o in bpy.data.objects if o.type == "MESH"), key=lambda o: len(o.data.vertices)); me = o.data
i = [q for q in me.materials[0].node_tree.nodes if q.type == "BSDF_PRINCIPLED"][0].inputs["Base Color"].links[0].from_node.image; w, h = i.size; pic = np.empty(w * h * 4, np.float32); i.pixels.foreach_get(pic); pic = pic.reshape(h, w, 4)[..., :3].max(2)
b = bmesh.new(); b.from_mesh(me); U = b.loops.layers.uv.active; band = b.verts.layers.float.get("band") or b.verts.layers.float.new("band"); b.verts.ensure_lookup_table(); b.faces.ensure_lookup_table(); T = BVHTree.FromBMesh(b)
P = np.array([v.co[:] for v in b.verts]); C = np.array([q.calc_center_median()[:] for q in b.faces]); tone = lambda c_: pic[int(c_.y % 1 * h) % h, int(c_.x % 1 * w) % w]
def patch(at, dark):
    """A small piece of the picture of the cloth at this place: smooth, one colour, and with a size, so that light on it has a direction."""
    d = np.linalg.norm(C - np.array(at), axis=1)
    for k in np.argsort(d):
        c_ = sum((l[U].uv for l in b.faces[k].loops), Vector((0, 0))) / len(b.faces[k].loops)
        if (tone(c_) < 0.2) == dark: print("cloth from", C[k].round(3), "tone", round(float(tone(c_)), 3)); return c_
black, cape = patch(m["like"], True), patch(m["cape"], False); small = 5e-4
def paint(q, c_):
    for k, l in enumerate(q.loops): l[U].uv = c_ + Vector(((k in (1, 2)) * small, (k > 1) * small))
ax, ay = m["axis"]
# small holes in the hem of cape and collar, through which one sees its dark inside
hem = [e for e in b.edges if e.is_boundary and min(e.verts[0].co.z, e.verts[1].co.z) > m["hem"]]; new = bmesh.ops.holes_fill(b, edges=hem, sides=80)["faces"]; made = set(new)
for q in new:
    near_ = [l[U].uv.copy() for v in q.verts for l in v.link_loops if l.face not in made and l.face.is_valid]; q.smooth = True; paint(q, near_[0] if near_ else cape)
print("holes in the hem", len(new)); b.verts.index_update(); b.faces.ensure_lookup_table(); T = BVHTree.FromBMesh(b)
# the chest: what one sees first, looking outward from its middle
half, low, high = m["chest"]; on = []
def first(v): d = Vector((v.co.x - ax, v.co.y - ay, 0)); hit = T.ray_cast(Vector((ax, ay, v.co.z)), d.normalized()); return hit[0] is not None and hit[3] > d.length - 0.004 and d.length < m["deep"] - 0.02
for v in b.verts:
    if not low < v.co.z < high: continue
    d = Vector((v.co.x - ax, v.co.y - ay, 0)); a = math.degrees(math.atan2(d.x, -d.y))
    if abs(a) > half: continue
    hit = T.ray_cast(Vector((ax, ay, v.co.z)), d.normalized())
    if hit[0] is not None and hit[3] > d.length - 0.004 and d.length < m["deep"] and tone(sum((l[U].uv for l in b.faces[hit[2]].loops), Vector((0, 0))) / len(b.faces[hit[2]].loops)) > m["bare"]: on.append(v)
got = set(on)
for _ in range(m.get("grow", 8)):   # (and what hangs together with it, into the shade under the cape)
    got |= {u for v in got for u in (e.other_vert(v) for e in v.link_edges) if low < u.co.z < high and u.normal.dot(v.normal) > 0.8 and first(u)}
on = list(got); inner = [v for v in on if all(e.other_vert(v) in got for e in v.link_edges)]
for _ in range(m.get("rounds", 250)):
    new = [sum((e.other_vert(v).co for e in v.link_edges), Vector()) / len(v.link_edges) for v in inner]
    for v, c_ in zip(inner, new): v.co = c_
for v in inner: v.co += Vector((v.co.x - ax, v.co.y - ay, 0)).normalized() * 0.006
n = 0
for q in b.faces:
    if all(v in got for v in q.verts): paint(q, black); q.smooth = True; n += 1
print("chest", n)
# the band: round the neck, as wide as the neck is
z0, zf, zb = m["neck"]; around = 48; high_ = 14; A = np.linspace(0, 2 * math.pi, around, endpoint=False); R = np.full((high_, around), np.nan); Z = np.zeros((high_, around))
for k in range(high_):
    for j, a in enumerate(A):
        top = zf + (zb - zf) * (1 + math.cos(a)) / 2; Z[k, j] = z0 + (top - z0) * k / (high_ - 1); hit = T.ray_cast(Vector((ax, ay, Z[k, j])), Vector((math.sin(a), math.cos(a), 0)))
        if hit[0] is not None and hit[3] < 0.12: R[k, j] = hit[3]
for k in range(high_): R[k] = np.where(np.isnan(R[k]), np.nanmedian(R[k]), R[k])
for _ in range(6): B_ = np.pad(R, ((1, 1), (0, 0)), "edge"); B_ = np.maximum(R, (B_[:-2] + B_[2:]) / 2); R = np.maximum(B_ * 0.5 + (np.roll(R, 1, 1) + np.roll(R, -1, 1)) * 0.25, R * 0.98)
print("neck wide", R[[0, 7, 13]].mean(1).round(3)); R = np.minimum(R + m["off"], m["wide"]); rows = [(R[k], Z[k]) for k in range(high_)]; rows += [(R[-1] - 0.002, Z[-1] + 0.004), (R[-1] - 0.007, Z[-1] + 0.003), (R[-1] - 0.012, Z[-1] - 0.02)]; ring = []
for r_, z_ in rows: ring.append([b.verts.new((ax + r_[j] * math.sin(A[j]), ay + r_[j] * math.cos(A[j]), z_[j])) for j in range(around)])
fresh = []
for v in (v for q in ring for v in q): v[band] = 1
for k in range(len(ring) - 1):
    for j in range(around): q = b.faces.new((ring[k][j], ring[k + 1][j], ring[k + 1][(j + 1) % around], ring[k][(j + 1) % around])); q.smooth = True; paint(q, black); fresh.append(q)
b.normal_update()
if sum(q.normal.dot(q.calc_center_median() - Vector((ax, ay, q.calc_center_median().z))) for q in fresh[:around * 8]) < 0: bmesh.ops.reverse_faces(b, faces=fresh)
# crumbs on the robe
gone = []
for x0, x1, y0, y1, z0_, z1_ in m.get("off_robe", []): gone += [v for v in b.verts if x0 < v.co.x < x1 and y0 < v.co.y < y1 and z0_ < v.co.z < z1_]
bmesh.ops.delete(b, geom=list(set(gone)), context="VERTS"); print("crumbs", len(gone))
n = 0
for x0, x1, y0, y1, z0_, z1_, how in m.get("specks", []):   # (light specks a hand has left on the cloth: they take the cloth's colour)
    for q in b.faces:
        c = q.calc_center_median()
        if x0 < abs(c.x) < x1 and y0 < c.y < y1 and z0_ < c.z < z1_ and max(tone(l[U].uv) for l in q.loops) > how: paint(q, black); n += 1
print("specks", n); bmesh.ops.triangulate(b, faces=[q for q in b.faces if len(q.verts) > 3]); b.to_mesh(me); b.free(); bpy.ops.wm.save_as_mainfile(filepath=f)
