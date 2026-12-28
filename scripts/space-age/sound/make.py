"""python make.py <folder> [names]: makes the samples, as WAV, and says how loud each is."""
import sys, os, re, subprocess
from concurrent.futures import ProcessPoolExecutor
import numpy as np
from scipy.io import wavfile
import effects, music, techno
from kit import SR, high, n_of
# name: how it is made, how loud (LUFS), and whether it goes round
ALL = {"exploring": (music.exploring, -20, True), "battle": (music.battle, -15, True), "techno-dive": (techno.dive, -15, True), "techno-dark": (techno.dark, -15, True), "black-hole": (effects.black_hole, -20, True), "hyperdrive": (effects.hyperdrive, -16, False),
       **{f"{s}-engine": (getattr(effects, f"{s}_engine"), -19, False) for s in ("kestrel", "anvil", "splinter", "bastion")},
       "kestrel-guns": (effects.kestrel_guns, -17, False), "anvil-gun": (effects.anvil_gun, -16, False), "splinter-beam": (effects.splinter_beam, -18, False), "bastion-missiles": (effects.bastion_missiles, -17, False)}
SHIPS = ("kestrel", "anvil", "splinter", "bastion")
# What the game plays (public/audio/space): each thing by itself. An engine at W and at Shift with W.
GAME = {**{f"{s}-{n}": (effects.engine_round(s, b), -20, True) for s in SHIPS for n, b in (("flying", 0.62), ("full", 1.2))}, "way-begins": (effects.way_begins, -17, False), "way": (effects.way_round, -20, True), "way-ends": (effects.way_ends, -18, False), "beam": (effects.beam_round, -20, True), "beam-opens": (effects.beam_opens, -22, False),
        **{f"bolt-{k + 1}": ((lambda k=k: effects.alone(effects.bolt(100 + k), send=0.16)), -19, False) for k in range(3)}, "slug": (lambda: effects.alone(effects.slug(160), hall=2.2, tail=2), -17, False), **{f"missile-{k + 1}": ((lambda k=k: effects.alone(effects.missile(240 + 3 * k))), -20, False) for k in range(2)},
        **{f"burst-{k + 1}": ((lambda k=k: effects.alone(effects.boom(180 + 80 * k, 2.8, 50 - 8 * k, 2800, 0.5 + 0.2 * k), send=0.45, hall=2.4, tail=2)), -18, False) for k in range(2)}, "hit": (lambda: effects.alone(effects.tick()), -24, False), "bump": (lambda: effects.alone(effects.thud()), -20, False)}
EVERY = {**ALL, **GAME}
EDGE = 0.1 # A round one has this much of its other end at each end, so that a player's own gap at the start of an MP3 is never heard.
def loud(path): return float(re.findall(r"I:\s+(-?[\d.]+) LUFS", subprocess.run(["ffmpeg", "-i", path, "-af", "ebur128", "-f", "null", "-"], capture_output=True, text=True).stderr)[-1])
def one(job):
    name, folder = job; make, want, round_ = EVERY[name]; x = make(); path = os.path.join(folder, name + ".wav")
    if round_: k = len(x); x = high(np.concatenate([x[-SR:], x, x[: n_of(EDGE)]]), 24)[SR - n_of(EDGE):]
    else: x = high(x, 24); x *= np.clip((len(x) - np.arange(len(x))) / n_of(0.3), 0, 1)[:, None]
    write = lambda y: wavfile.write(path, SR, (np.clip(y, -1, 1) * 32767).astype(np.int16))
    x /= np.abs(x).max() * 1.05; write(x); y = x
    for _ in range(3): # (as loud as wanted, and whatever would then be too high is rounded off)
        x *= 10 ** ((want - loud(path)) / 20); y = x.copy(); over = np.abs(y) > 0.7; y[over] = np.sign(y[over]) * (0.7 + 0.22 * np.tanh((np.abs(y[over]) - 0.7) / 0.22)); write(y); 
        if abs(loud(path) - want) < 0.3: break
        x = x.copy()
    return f"{name}: {len(y) / SR:.2f} s, {loud(path)} LUFS, peak {np.abs(y).max():.2f}, squeezed {100 * np.mean(np.abs(x) > 0.7):.2f}%"
if __name__ == "__main__":
    folder = sys.argv[1]; os.makedirs(folder, exist_ok=True); names = sys.argv[2:] or list(ALL)
    with ProcessPoolExecutor(4) as pool:
        for said in pool.map(one, [(n, folder) for n in names]): print(said, flush=True)
"""python make.py <folder> [names]: makes the samples, as WAV, and says how loud each is."""
import sys, os, re, subprocess
from concurrent.futures import ProcessPoolExecutor
import numpy as np
from scipy.io import wavfile
import effects, music, techno
from kit import SR, high, n_of
# name: how it is made, how loud (LUFS), and whether it goes round
ALL = {"exploring": (music.exploring, -20, True), "battle": (music.battle, -15, True), "techno-dive": (techno.dive, -15, True), "techno-dark": (techno.dark, -15, True), "black-hole": (effects.black_hole, -20, True), "hyperdrive": (effects.hyperdrive, -16, False),
       **{f"{s}-engine": (getattr(effects, f"{s}_engine"), -19, False) for s in ("kestrel", "anvil", "splinter", "bastion")},
       "kestrel-guns": (effects.kestrel_guns, -17, False), "anvil-gun": (effects.anvil_gun, -16, False), "splinter-beam": (effects.splinter_beam, -18, False), "bastion-missiles": (effects.bastion_missiles, -17, False)}
SHIPS = ("kestrel", "anvil", "splinter", "bastion")
# What the game plays (public/audio/space): each thing by itself. An engine at W and at Shift with W.
GAME = {**{f"{s}-{n}": (effects.engine_round(s, b), -20, True) for s in SHIPS for n, b in (("flying", 0.62), ("full", 1.2))}, "beam": (effects.beam_round, -20, True), "beam-opens": (effects.beam_opens, -22, False),
        **{f"bolt-{k + 1}": ((lambda k=k: effects.alone(effects.bolt(100 + k), send=0.16)), -19, False) for k in range(3)}, "slug": (lambda: effects.alone(effects.slug(160), hall=2.2, tail=2), -17, False), **{f"missile-{k + 1}": ((lambda k=k: effects.alone(effects.missile(240 + 3 * k))), -20, False) for k in range(2)},
        **{f"burst-{k + 1}": ((lambda k=k: effects.alone(effects.boom(180 + 80 * k, 2.8, 50 - 8 * k, 2800, 0.5 + 0.2 * k), send=0.45, hall=2.4, tail=2)), -18, False) for k in range(2)}, "hit": (lambda: effects.alone(effects.tick()), -24, False), "bump": (lambda: effects.alone(effects.thud()), -20, False)}
EVERY = {**ALL, **GAME}
EDGE = 0.1 # A round one has this much of its other end at each end, so that a player's own gap at the start of an MP3 is never heard.
def loud(path): return float(re.findall(r"I:\s+(-?[\d.]+) LUFS", subprocess.run(["ffmpeg", "-i", path, "-af", "ebur128", "-f", "null", "-"], capture_output=True, text=True).stderr)[-1])
def one(job):
    name, folder = job; make, want, round_ = EVERY[name]; x = make(); path = os.path.join(folder, name + ".wav")
    if round_: k = len(x); x = high(np.concatenate([x[-SR:], x, x[: n_of(EDGE)]]), 24)[SR - n_of(EDGE):]
    else: x = high(x, 24); x *= np.clip((len(x) - np.arange(len(x))) / n_of(0.3), 0, 1)[:, None]
    write = lambda y: wavfile.write(path, SR, (np.clip(y, -1, 1) * 32767).astype(np.int16))
    x /= np.abs(x).max() * 1.05; write(x); y = x
    for _ in range(3): # (as loud as wanted, and whatever would then be too high is rounded off)
        x *= 10 ** ((want - loud(path)) / 20); y = x.copy(); over = np.abs(y) > 0.7; y[over] = np.sign(y[over]) * (0.7 + 0.22 * np.tanh((np.abs(y[over]) - 0.7) / 0.22)); write(y); 
        if abs(loud(path) - want) < 0.3: break
        x = x.copy()
    return f"{name}: {len(y) / SR:.2f} s, {loud(path)} LUFS, peak {np.abs(y).max():.2f}, squeezed {100 * np.mean(np.abs(x) > 0.7):.2f}%"
if __name__ == "__main__":
    folder = sys.argv[1]; os.makedirs(folder, exist_ok=True); names = sys.argv[2:] or list(ALL)
    with ProcessPoolExecutor(4) as pool:
        for said in pool.map(one, [(n, folder) for n in names]): print(said, flush=True)
