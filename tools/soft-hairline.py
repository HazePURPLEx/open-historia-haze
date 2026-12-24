"""His hairline: where the hair begins, each style is given how near its edge is, and the skin how much of the hair's colour shows on it.
Run once after fit-hair.py, on any style: python3 tools/soft-hairline.py [him] [short swept ...]
Into <who>.hair-<style>.bin go `ha`'s fourth number (1 at the very edge .. 0 two centimetres in, and wherever hair stands off the head) and `edge`, one number for
each point of the head (a half at the edge, 1 two centimetres under the hair, 0 two centimetres out on the skin, and on the ears). The hair itself is laid
down onto the skin at its edge, where it stood half a centimetre off and one could look in under it. A style without all this is drawn as it was (people/materials.js)."""
import gzip, json, struct, sys, os, glob
import numpy as np
from PIL import Image
from scipy.spatial import cKDTree
A = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'assets', 'people', '')
TYPES = dict(u8=np.uint8, i8=np.int8, u16=np.uint16, f32=np.float32)
def read(path):
    b = gzip.open(path).read(); n = struct.unpack('<I', b[:4])[0]; head = json.loads(b[4:4 + n]); out = {}
    for e in head['arrays']:
        raw = b[4 + n + e['o']:4 + n + e['o'] + e['len']]; r = np.frombuffer(raw, np.uint8); c = int(np.prod(e['shape']))
        if e['m'] == 'raw': a = np.frombuffer(raw, TYPES[e['t']]).reshape(e['shape'])
        else:
            z = r[:c].astype(np.int64) | (r[c:2 * c].astype(np.int64) << 8)
            if e.get('b') == 3: z |= r[2 * c:3 * c].astype(np.int64) << 16
            d = (z >> 1) ^ -(z & 1); a = np.cumsum(d).reshape(e['shape']) if e['m'] == 'tri' else (np.cumsum(d.reshape(c // e['shape'][0], -1), 1).T * (e.get('s') or 1)).reshape(e['shape'])
        out[e['n']] = (a, e, raw)
    return head['meta'], out
def write(path, meta, parts): # every other array goes back byte for byte
    rows, blobs, off = [], [], 0
    for e, raw in parts:
        while off % 4: blobs.append(b'\0'); off += 1
        rows.append({**e, 'o': off, 'len': len(raw)}); blobs.append(raw); off += len(raw)
    h = json.dumps(dict(meta=meta, arrays=rows), separators=(',', ':')).encode(); h += b' ' * ((4 - (len(h) + 4) % 4) % 4)
    open(path, 'wb').write(gzip.compress(struct.pack('<I', len(h)) + h + b''.join(blobs), 9, mtime=0))
def packed(a): # whole numbers as differences, low bytes then high bytes
    q = np.diff(a.T.astype(np.int64), axis=1, prepend=0).ravel(); z = ((q << 1) ^ (q >> 63)).astype(np.uint16); return (z & 255).astype(np.uint8).tobytes() + (z >> 8).astype(np.uint8).tobytes()
def spread(P, F, step, rng): # points all over a surface, about `step` apart: where, and in which triangle
    a, b, c = (P[F[:, k]] for k in range(3)); area = np.linalg.norm(np.cross(b - a, c - a), axis=1) / 2; n = rng.poisson(area / step ** 2 * 1.6) + 1; t = np.repeat(np.arange(len(F)), n)
    u = rng.random((len(t), 2)); u = np.where(u.sum(1, keepdims=True) > 1, 1 - u, u); w = np.c_[1 - u.sum(1), u]; return (P[F[t]] * w[..., None]).sum(1), t, w
FAR = .02 # metres from the edge, either way
soft = lambda lo, hi, x: (lambda k: k * k * (3 - 2 * k))(np.clip((x - lo) / (hi - lo), 0, 1))
who = sys.argv[1] if len(sys.argv) > 1 else 'him'; only = sys.argv[2:]
_, body = read(A + who + '.bin'); V = body['pos'][0][body['headV'][0].ravel()]; F = body['headI'][0]
# the ears stand out from the side of the head: what is further out than the head just above and in front of them
top = V[:, 1].max(); side = np.abs(V[:, 0]); tip = np.argmax(np.where(V[:, 1] > top - .20, side, 0)); mid = np.abs(V[tip]); round_ = np.linalg.norm((np.c_[side, V[:, 1:]] - np.r_[mid[0], V[tip, 1:]]) * [.3, 1, 1.25], axis=1) < .036
wall = np.median(side[(np.abs(V[:, 1] - V[tip, 1] - .045) < .008) & (np.abs(V[:, 2] - V[tip, 2]) < .02) & (side > .04)]); ear = round_ & (side > wall - .001)
print('ears', int(ear.sum()), 'points, tip', V[tip].round(3), 'wall', wall.round(3))
im = np.asarray(Image.open(A + 'hair.webp').convert('RGB')).astype(float); S = im.shape[0] // 2; much = im[:S, :S, 0] / 255 # (how much hair, the first of its four pictures)
for path in sorted(glob.glob(A + who + '.hair-*.bin')):
    key = path.split('.hair-')[1][:-4]
    if only and key not in only: continue
    rng = np.random.default_rng(7); meta, h = read(path)
    if meta.get('laid'): print(who, key, 'is done already'); continue
    P, I, uv = h['pos'][0], h['I'][0], h['uv'][0] / 32767
    skin, t, _w = spread(V, F, .0012, rng); hair, th, w = spread(P, I, .0016, rng)
    at = (uv[I[th]] * w[..., None]).sum(1); hair = hair[much[np.clip((at[:, 1] * S).astype(int), 0, S - 1), np.clip((at[:, 0] * S).astype(int), 0, S - 1)] > .4]
    # covered is what lies straight under it (hair stands a few millimetres off the skin)
    tree = cKDTree(skin); d, i = tree.query(hair); covered = cKDTree(skin[i[d < .010]]).query(skin)[0] < .0018
    # single spots, of either kind, are not an edge
    for _ in range(2): share = covered[tree.query(skin, k=24)[1]].mean(1); covered = share > .5
    near = cKDTree(skin[covered]); bare = cKDTree(skin[~covered])
    lift = tree.query(P)[0]; to = bare.query(P)[0]; in_ = np.sqrt(np.maximum(0, to ** 2 - lift ** 2)); low = 1 - soft(.008, .014, lift); edge = np.clip(1 - in_ / FAR, 0, 1) * (1 - soft(.012, .020, lift))
    foot = skin[tree.query(P, k=6)[1]].mean(1); down = low * (1 - soft(0, .013, in_)) * .85; laid = P + (foot - P) * down[:, None]; meta['laid'] = 1
    e = h['ha'][1]; ha = h['ha'][0].copy(); ha[:, 3] = np.round(edge * 255)
    under = np.clip(.5 + (bare.query(V)[0] - near.query(V)[0]) / FAR / 2, 0, 1) * ~ear; new = dict(ha=packed(ha), pos=packed(np.round(laid / h['pos'][1]['s']))); parts = [(x[1], new.get(n, x[2])) for n, x in h.items()]
    parts.append((dict(n='edge', m='raw', t='u8', shape=[len(V)]), np.round(under * 255).astype(np.uint8).tobytes())); was = os.path.getsize(path); write(path, meta, parts)
    print(who, key, f'{was // 1024} -> {os.path.getsize(path) // 1024} KB, at the edge {(edge > .5).mean():.0%} of its points')
