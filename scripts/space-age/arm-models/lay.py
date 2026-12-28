"""What every weapon goes through (bake.py, rifles.py): fewer triangles, laid out flat anew, and its pictures taken from the full model."""
import json, os, struct, subprocess, tempfile
import cv2, numba, numpy as np, trimesh, xatlas
from PIL import Image
from scipy.spatial import cKDTree
from trimesh.ray.ray_pyembree import RayMeshIntersector

SIZE = 2048


@numba.njit(cache=True)
def paint(xy, tri, depth, high, wide):
    """Which triangle lies at each pixel, and where in it; the nearest one where several do."""
    who = np.full((high, wide), -1, np.int32); ba = np.zeros((high, wide), np.float32); bb = np.zeros((high, wide), np.float32); far = np.full((high, wide), -1e9)
    for t in range(len(tri)):
        a, b, c = xy[tri[t, 0]], xy[tri[t, 1]], xy[tri[t, 2]]; area = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])
        if abs(area) < 1e-12: continue
        x0, x1 = max(0, int(min(a[0], b[0], c[0]) - 1)), min(wide - 1, int(max(a[0], b[0], c[0]) + 1)); y0, y1 = max(0, int(min(a[1], b[1], c[1]) - 1)), min(high - 1, int(max(a[1], b[1], c[1]) + 1))
        for y in range(y0, y1 + 1):
            for x in range(x0, x1 + 1):
                px, py = x + 0.5, y + 0.5; u = ((b[0] - px) * (c[1] - py) - (b[1] - py) * (c[0] - px)) / area; v = ((c[0] - px) * (a[1] - py) - (c[1] - py) * (a[0] - px)) / area; w = 1 - u - v
                if u < -1e-6 or v < -1e-6 or w < -1e-6: continue
                d = u * depth[tri[t, 0]] + v * depth[tri[t, 1]] + w * depth[tri[t, 2]]
                if d > far[y, x]: far[y, x] = d; who[y, x] = t; ba[y, x] = u; bb[y, x] = v
    return who, ba, bb


def smooth(points, tri):
    """Which way each point faces: the triangles round it, the large ones more."""
    n = np.cross(points[tri[:, 1]] - points[tri[:, 0]], points[tri[:, 2]] - points[tri[:, 0]]); out = np.zeros_like(points)
    for k in range(3): np.add.at(out, tri[:, k], n)
    return out / np.maximum(np.linalg.norm(out, axis=1, keepdims=True), 1e-12)


def placed(back, idx, uv, at):
    """Slivers that got no place of their own on the sheet take one spot of what lies beside them, so that they look like it."""
    bad = (uv <= 1e-9).all(1)[idx].any(1)
    if not bad.any(): return back, idx, uv
    good = np.unique(idx[~bad]); old = back[idx[bad]]; spot = uv[good][cKDTree(at[back[good]]).query(at[old].mean(1))[1]]; many = len(back); extra = np.arange(old.size, dtype=idx.dtype).reshape(-1, 3) + many
    back, idx, uv = np.concatenate([back, old.reshape(-1)]), np.concatenate([idx[~bad], extra]), np.concatenate([uv, np.repeat(spot, 3, 0)]); kept, idx = np.unique(idx, return_inverse=True); return back[kept], idx.reshape(-1, 3), uv[kept]


def light(own, tris, part, names, many):
    """Lightens it part by part and lays all of it out on one sheet: what the head of the file says of it, the file's body, and each part as (points, uv, corners, ways)."""
    told, data, low, atlas = dict(parts={}), b"", [], xatlas.Atlas()
    with tempfile.TemporaryDirectory() as work:
        for k, one in enumerate(names):
            ids, idx = np.unique(tris[part == k], return_inverse=True); _, first, again = np.unique(own[ids], axis=0, return_index=True, return_inverse=True); own[ids[first]].astype("<f4").tofile(f"{work}/{one}.pos"); again.reshape(-1)[idx.reshape(-1)].astype("<u4").tofile(f"{work}/{one}.idx")
        json.dump(many, open(f"{work}/parts.json", "w")); subprocess.run(["node", os.path.join(os.path.dirname(os.path.abspath(__file__)), "lighten.mjs"), work], check=True); shapes = []
        for one in names:
            at, idx = np.fromfile(f"{work}/{one}.pos", "<f4").reshape(-1, 3), np.fromfile(f"{work}/{one}.low", "<u4"); ids, idx = np.unique(idx, return_inverse=True); shapes.append((at[ids], idx.reshape(-1, 3).astype(np.uint32))); atlas.add_mesh(*shapes[-1])
    chart, pack = xatlas.ChartOptions(), xatlas.PackOptions(); chart.max_iterations = 2; chart.normal_deviation_weight = 1.0; pack.resolution = SIZE; pack.padding = 5; pack.bilinear = True; pack.bruteForce = False; atlas.generate(chart, pack); print("laid out anew:", atlas.chart_count, "pieces,", atlas.atlas_count, "sheets", atlas.width, atlas.height, round(float(atlas.utilization) * 100), "% used")
    lo, hi = own.min(0), own.max(0)
    for k, one in enumerate(names):
        back, idx, uv = atlas[k]; at, tri = shapes[k]; way = smooth(at.astype(np.float64), tri.astype(np.int64)); back, idx, uv = placed(back, idx, uv, at); spots = at[back]; assert len(back) < 65536; low.append((spots, uv, idx.astype(np.int64), way[back])); told["parts"][one] = dict(at=len(data), points=len(back), corners=int(idx.size))
        data += np.round((spots - lo) / (hi - lo) * 65535).astype("<u2").tobytes() + np.round(np.clip(uv, 0, 1) * 65535).astype("<u2").tobytes() + idx.astype("<u2").tobytes(); data += b"\0" * (-len(data) % 4)
    told.update(low=[round(float(x), 6) for x in lo], high=[round(float(x), 6) for x in hi]); return told, data, low


def spread(one):
    """Which spots of the sheet one part covers, where each lies and which way it faces."""
    at, uv, tri, way = one; who, u, v = paint(uv.astype(np.float64) * SIZE, tri, np.zeros(len(uv)), SIZE, SIZE); seen = who >= 0; t = tri[who[seen]]; a, b = u[seen][:, None], v[seen][:, None]; mix = lambda q: q[t[:, 0]] * a + q[t[:, 1]] * b + q[t[:, 2]] * (1 - a - b); n = mix(way); return seen, mix(at.astype(np.float64)), n / np.maximum(np.linalg.norm(n, axis=1, keepdims=True), 1e-9)


def reach(own, tris, one, far=0.004):
    """From each spot of the light part straight on to the full one: { seen, which triangle, where in it }."""
    seen, at, way = spread(one); mesh = trimesh.Trimesh(own.astype(np.float64), tris, process=False); ray = RayMeshIntersector(mesh, scale_to_box=False); best, tri = np.full(len(at), 1e9), np.full(len(at), -1)
    for sign in (1, -1):
        for q in range(0, len(at), 400000):
            s = slice(q, q + 400000); hit = ray.intersects_first(at[s] - way[s] * sign * 1e-5, way[s] * sign); ok = np.nonzero(hit >= 0)[0]; t = hit[ok]; a = own[tris[t, 0]].astype(np.float64); n = np.cross(own[tris[t, 1]] - a, own[tris[t, 2]] - a); d = np.abs(((a - at[s][ok]) * n).sum(1) / np.where(np.abs((way[s][ok] * n).sum(1)) < 1e-20, 1e-20, (way[s][ok] * n).sum(1))); facing = (n * way[s][ok]).sum(1) > 0; good = facing & (d < far) & (d < best[s][ok]); g = ok[good] + q; best[g] = d[good]; tri[g] = t[good]
    lost = tri < 0
    if lost.any(): mids = own[tris].mean(1); _, near = cKDTree(mids).query(at[lost], workers=-1); tri[lost] = near
    p = own[tris[tri]].astype(np.float64); e, f, g = p[:, 1] - p[:, 0], p[:, 2] - p[:, 0], at - p[:, 0]; n = np.cross(e, f); nn = np.maximum((n * n).sum(1), 1e-24); v, w = (np.cross(g, f) * n).sum(1) / nn, (np.cross(e, g) * n).sum(1) / nn; b = np.clip(np.stack([1 - v - w, v, w], 1), 0, 1); return seen, tri, b / b.sum(1, keepdims=True)


def filled(im, seen, size, unit=False):
    """What lies between the pieces is filled from their edges, so that nothing bleeds in when they are seen small."""
    im = im.astype(np.float32); w = np.repeat(seen.astype(np.float32)[..., None], im.shape[2], 2); levels, k = [], im.shape[0]
    while k > 4: levels.append((im, w)); k //= 2; s, ws = (cv2.resize(q, (k, k), interpolation=cv2.INTER_AREA) for q in (im * w, w)); im = s / np.maximum(ws, 1e-6); w = (ws > 1e-4).astype(np.float32)
    for big, bw in reversed(levels): im = np.where(bw > 0, big, cv2.resize(im, big.shape[:2][::-1], interpolation=cv2.INTER_LINEAR))
    if size != im.shape[0]: im = cv2.resize(im, (size, size), interpolation=cv2.INTER_AREA)
    if unit: im = im / np.maximum(np.linalg.norm(im, axis=2, keepdims=True), 1e-6) * 127.5 + 127.5
    return np.clip(np.round(im), 0, 255).astype(np.uint8)


def write(out, name, told, data, seen, new):
    head = json.dumps(told, separators=(",", ":")).encode(); head += b" " * (-(len(head) + 4) % 4); open(f"{out}/{name}.bin", "wb").write(struct.pack("<I", len(head)) + head + data); new["surface"] = np.dstack([np.zeros((SIZE, SIZE), np.uint8), new["surface"][..., 1:]])
    for what, size, good in (("colour", SIZE, 84), ("faces", SIZE, 92), ("surface", SIZE // 2, 86), ("glow", SIZE // 2, 86)): Image.fromarray(filled(new[what], seen, size, what == "faces")).save(f"{out}/{name}-{what}.webp", quality=good, method=6, **(dict(exact=True) if what == "faces" else {}))
    print({f: os.path.getsize(f"{out}/{f}") for f in sorted(os.listdir(out)) if f.startswith(name)})
