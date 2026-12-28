# Open Historia - makes public/space-age/pirates/ from the asteroid the pirates live in. (c) 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE).
# python3 scripts/space-age/pirates/rock.py riven-asteroid-light.glb        (needs numpy and Pillow; the model is a Meshy one, CC0)
# rock.bin: how long the words are (4 bytes), the words (JSON: how many of each, and where the lamps are), then places, normals, uv and corners. It is turned so that its deepest crater, where they
# go in, faces +z. src/Game/Space/fly/battle/lair.js reads it.
import io, json, struct, sys
from pathlib import Path
import numpy as np
from PIL import Image

out = Path(__file__).resolve().parents[3] / "public/space-age/pirates"; out.mkdir(parents=True, exist_ok=True)
raw = Path(sys.argv[1]).read_bytes(); long = struct.unpack("<I", raw[12:16])[0]; gltf = json.loads(raw[20:20 + long]); rest = raw[28 + long:]
part = lambda n: rest[gltf["bufferViews"][n].get("byteOffset", 0):][:gltf["bufferViews"][n]["byteLength"]]
shape = gltf["meshes"][0]["primitives"][0]; corners = np.frombuffer(part(gltf["accessors"][shape["indices"]]["bufferView"]), np.uint16)
row = np.frombuffer(part(gltf["accessors"][shape["attributes"]["POSITION"]]["bufferView"]), np.float32).reshape(-1, 8); at, normal, uv = row[:, :3], row[:, 3:6], row[:, 6:8]
MOUTH = np.array([0.592, 0.735, 0.33]); z = MOUTH / np.linalg.norm(MOUTH); x = np.cross([0, 1, 0], z); x /= np.linalg.norm(x); turn = np.stack([x, np.cross(z, x), z]); at, normal = at @ turn.T, normal @ turn.T
high = np.linalg.norm(at, axis=1); way = at / high[:, None]
ground = lambda d, wide=1.2: float(high[(way @ d) > np.cos(np.radians(wide))].mean()) if ((way @ d) > np.cos(np.radians(wide))).any() else float(high[np.argmax(way @ d)])
spot = lambda off, round_: np.array([np.sin(off) * np.cos(round_), np.sin(off) * np.sin(round_), np.cos(off)]); RAD = np.pi / 180
# The lamps: [x, y, z, how large, which: 0 warm, 1 red, 2 cold]. In the hollows round the way in, a few together, as windows are.
lamps, dice = [], np.random.default_rng(11); lamp = lambda d, size, kind: lamps.append([round(float(v), 4) for v in d * (ground(d) + 0.003)] + [size, kind])
for n in range(6): lamp(spot(15.5 * RAD, n * 60 * RAD + 0.3), 1.5, 1)
hollows = [d for d in (spot(o * RAD, r * RAD) for o in range(20, 96, 4) for r in range(0, 360, 9)) if ground(d, 7) - ground(d, 2) > 0.022]; chosen = []
for d in hollows:
    if len(chosen) < 11 and all(d @ c < np.cos(17 * RAD) for c in chosen): chosen.append(d)
for d in chosen:
    along = np.cross(d, dice.normal(size=3)); along /= np.linalg.norm(along); down = np.cross(d, along)
    for n in range(int(dice.integers(3, 8))): p = d + along * (n - 2.5) * 0.012 + down * 0.014 * int(dice.integers(0, 2)); lamp(p / np.linalg.norm(p), 0.8, 2 if len(lamps) % 9 == 0 else 0)
words = json.dumps({"spots": len(at), "corners": len(corners), "ground": round(ground(np.array([0, 0, 1.0]), 4), 4), "lamps": lamps}).encode(); words += b" " * (-len(words) % 4); pad = lambda b: b + b"\0" * (-len(b) % 4)
(out / "rock.bin").write_bytes(struct.pack("<I", len(words)) + words + pad(np.round(at * 32767).astype("<i2").tobytes()) + pad(np.round(normal * 127).astype("i1").tobytes()) + pad(np.round(np.clip(uv, 0, 1) * 65535).astype("<u2").tobytes()) + corners.astype("<u2").tobytes())
for name, n in (("rock", 0), ("rock-bumps", 1)): Image.open(io.BytesIO(part(gltf["images"][n]["bufferView"]))).convert("RGB").save(out / f"{name}.webp", quality=78, method=6)
print(len(lamps), "lamps", *(f"{one.name} {one.stat().st_size // 1024} KB" for one in sorted(out.iterdir())))
