"""Open Historia — makes the files of shops, halls and homes small without losing anything © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE).

python3 squeeze.py <file.bin> ...      in place; a file that is small already is left alone. bake.py does it by itself.
Every value stays exactly as it was. Points are put in the order the faces use them, each value is kept as the step from the point before,
the same byte of all points stands together, and gzip does the rest. src/Game/Space/made/inside/squeezed.js undoes it."""
import gzip
import json
import sys
import numpy as np

# (Which of a point's 32 bytes belong together in twos: where it is, where it lies on its surface and in the light. The others stand alone.)
TWOS, ONES = (0, 2, 4, 6, 12, 14, 24, 26), (*range(8, 12), *range(16, 24), *range(28, 32))
halves = lambda v, many: [((v >> (8 * q)) & 255).astype("u1").tobytes() for q in range(many)]


def squeeze(raw):
    if raw[:2] == b"\x1f\x8b": return raw
    long = int(np.frombuffer(raw, "<u4", 1)[0]); head = json.loads(raw[4:4 + long]); body, out, at = raw[4 + long:], [], 0
    for label, (first, many, second, count) in head["parts"].items():
        points = np.frombuffer(body, "u1", many * 32, first).reshape(many, 32); faces = np.frombuffer(body, "<u4", count, second)
        used, when = np.unique(faces, return_index=True); order = used[np.argsort(when)]; new = np.zeros(many, "i8"); new[order] = np.arange(len(order)); points, faces, many = points[order], new[faces], len(order)
        for byte in TWOS: v = points[:, byte] + (points[:, byte + 1].astype("i4") << 8); step = np.diff(v, prepend=0).astype("<i2").astype("i4"); out += halves(((step << 1) ^ (step >> 31)) & 65535, 2)
        for byte in ONES: out.append(np.diff(points[:, byte], prepend=np.zeros(1, "u1")).astype("u1").tobytes())
        # (A face's point is told as how far it is behind the first one not used yet.)
        back = np.maximum.accumulate(np.concatenate([[-1], faces]))[:-1] + 1 - faces
        if back.max() >= 1 << 24: raise ValueError(f"{label}: too many points")
        out += halves(back, 3); head["parts"][label] = [at, many, at + many * 32, count]; at += many * 32 + count * 4
    text = json.dumps({**head, "squeezed": 1}).encode(); text += b" " * (-len(text) % 4)
    return gzip.compress(np.array([len(text)], "<u4").tobytes() + text + b"".join(out), 9, mtime=0)


if __name__ == "__main__":
    for name in sys.argv[1:]:
        raw = open(name, "rb").read(); small = squeeze(raw); open(name, "wb").write(small); print(name, round(len(raw) / 1e6, 2), "->", round(len(small) / 1e6, 2), "MB")
