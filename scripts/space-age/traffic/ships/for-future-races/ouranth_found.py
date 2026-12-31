"""The Ouranth's ships, put together out of the owner's own model of theirs (`seraph`): they stand upright and drift, crowned with blades, their many strands hanging far below. White, gold, pearl.
python ouranth_found.py [great] ..."""
import found as F; from found import *
np.seterr(all="ignore"); mix = lambda a, b, w: a * (1 - np.clip(w, 0, 1)[..., None]) + b * np.clip(w, 0, 1)[..., None]
OUT = sys.argv[sys.argv.index("to") + 1] if "to" in sys.argv else FILES
def pearl(size):
    """The owner's model painted anew: porcelain, a little grey, with a breath of rose and blue; gold where his has it, but laid as a smith lays it: along the keen edges, as a thin line beside them, and on the strands and joints that lie deep inside."""
    import pack; p = read("seraph"); c, m, f = pictures("seraph", size); v, n, _, t = p["near"]; at = laid(p, size, pack.shut_in(v, t, np.zeros(len(t)), v, n, 12)[:, 0]); q, open_ = at[..., :3].reshape(-1, 3), at[..., 3]; big = lambda s, o, k: noise(q * s, 1, o, k).reshape(size, size); d = cKDTree(edges(p)).query(q, workers=-1)[0].reshape(size, size)
    fine, cloud = big(2.2, 4, 3), big(.16, 3, 5); shine = np.clip((m[..., 0] - .3) * 2, 0, 1); band = lambda lo, hi, soft=.05: np.clip((d - lo) / soft, 0, 1) * np.clip((hi - d) / soft, 0, 1)
    rim, inlay, deep = np.clip((.30 - d) / .06, 0, 1), band(.95, 1.13) * np.clip((open_ - .3) * 6, 0, 1), np.clip((.27 - open_ + (cloud - .5) * .06) / .05, 0, 1); gold = np.maximum(np.maximum(rim, inlay), deep); groove = np.maximum(band(.28, .42), np.maximum(band(.86, .96), band(1.12, 1.22)) * np.clip((open_ - .3) * 6, 0, 1)) * (1 - deep)
    seam = np.clip(1 - np.abs(big(.42, 2, 31) - .5) / .006, 0, 1) * (1 - gold); out = np.array([.385, .375, .36]) * np.ones((size, size, 1)); out = mix(out, np.array([.36, .30, .335]), (cloud - .54) * 3); out = mix(out, np.array([.25, .29, .345]), (.46 - cloud) * 3); out = out * (.80 + .4 * fine)[..., None] * (1 - .55 * seam)[..., None]
    out = mix(out, np.array([.46, .27, .075]) * (.62 + .7 * fine)[..., None], gold); out = out * (1 - .75 * groove)[..., None]; out = mix(out, np.array([1., .86, .62]), shine * .8); high = gaussian_filter(.5 * gold + .16 * fine - .7 * groove - .45 * seam, .7); w = faced(high * (1 - shine), 3.2)
    f = np.stack([np.clip(f[..., 0] + w[..., 0] - .5, 0, 1), np.clip(f[..., 1] + w[..., 1] - .5, 0, 1), f[..., 2] * (.5 + .5 * w[..., 2])], -1).astype(np.float32)
    return [out.astype(np.float32), np.stack([shine * .5, np.clip(.34 + (fine - .5) * .3 - .06 * gold, .12, .8), gold * .85 + .04], -1).astype(np.float32), f]
def written(key, parts, tall, sheet, half=False, reach=6, lights=()):
    whole = joined(parts); v = whole["near"][0]; lo, hi = v.min(0), v.max(0); m = (lo + hi) / 2 * (0, 1, 1); k = tall / (hi[2] - lo[2]); whole = put(whole, -m * k, k); three = list(sheet)
    if half: three[1] = three[1][::2, ::2]
    save(key, whole, three, tall, OUT, folder=OUT, reach=reach, lights=[(0, 0, z * tall, r * tall, (1, .85, .6)) for z, r in lights])
def parts_of():
    p = read("seraph"); return p, closed(cut(p, lambda q: (q[:, 0] > 17) & (q[:, 1] > 2) & (q[:, 2] < 14)), lambda q: q[:, 2] > 8)
def crown(blade, at, rays, y=-4): return [both(put(put(blade, about=(24, 0, 12), size=(k * .8, k * .8, k)), (at * .42 * math.sin(math.radians(a)), y, at + at * .21 * math.cos(math.radians(a))), 1, (0, 180 + a, 0))) for a, k in rays]
def great():
    p, blade = parts_of(); parts = [put(finer(p), (0, 0, 0), (2.5, 2.5, 4.0)), *crown(finer(blade), 92, ((8, 3.6), (22, 3.1), (38, 2.5)))]
    written("ouranth-great", parts, 412, pearl(2048), True, 24, ((.2, .1),))
def pilgrim():
    """What takes many of them: a tall one, and two at its sides that lean to it."""
    p, blade = parts_of(); parts = [put(p, (0, 0, 0), (.95, .95, 1.5)), *crown(blade, 38, ((20, 1.3), (56, 1.0))), both(put(p, (27, -8, -16), (.55, .55, .95), (0, -9, 0)))]; written("ouranth-pilgrim", parts, 122, pearl(1024), False, 8, ((.2, .1),))
def warder():
    """Who watches: narrow, all blade."""
    p, blade = parts_of(); parts = [put(p, (0, 0, 0), (.62, .62, 1.25)), *crown(blade, 34, ((8, 1.7),)), both(put(blade, (11, 1, -4), (1.0, 1.0, 1.7), (0, 6, 0), about=(24, 0, 12)))]; written("ouranth-warder", parts, 46, pearl(1024), False, 4, ((.15, .1),))
def thought():
    """The smallest."""
    p, blade = parts_of(); written("ouranth-thought", [put(p, (0, 0, 0), (.6, .6, 1.15))], 20, pearl(512), False, 2, ((.2, .12),))
MADE = {"great": great, "pilgrim": pilgrim, "warder": warder, "thought": thought}
if __name__ == "__main__":
    for name, make in MADE.items():
        if name in sys.argv or not any(q in sys.argv for q in MADE): make()
