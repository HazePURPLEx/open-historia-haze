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
EDGE = 0.1 # A round one has this much of its other end at each end, so that a player's own gap at the start of an MP3 is never heard.
def loud(path): return float(re.findall(r"I:\s+(-?[\d.]+) LUFS", subprocess.run(["ffmpeg", "-i", path, "-af", "ebur128", "-f", "null", "-"], capture_output=True, text=True).stderr)[-1])
def one(job):
    name, folder = job; make, want, round_ = ALL[name]; x = make(); path = os.path.join(folder, name + ".wav")
    if round_: k = len(x); x = high(np.concatenate([x[-SR:], x, x[: n_of(EDGE)]]), 24)[SR - n_of(EDGE):]
    else: x = high(x, 24); x *= np.clip((len(x) - np.arange(len(x))) / n_of(0.3), 0, 1)[:, None]
    write = lambda y: wavfile.write(path, SR, (np.clip(y, -1, 1) * 32767).astype(np.int16))
    x /= np.abs(x).max() * 1.05; write(x); y = x
    for _ in range(3):
        x *= 10 ** ((want - loud(path)) / 20); y = x.copy(); over = np.abs(y) > 0.7; y[over] = np.sign(y[over]) * (0.7 + 0.22 * np.tanh((np.abs(y[over]) - 0.7) / 0.22)); write(y); 
        if abs(loud(path) - want) < 0.3: break
        x = x.copy()
    return f"{name}: {len(y) / SR:.2f} s, {loud(path)} LUFS, peak {np.abs(y).max():.2f}, squeezed {100 * np.mean(np.abs(x) > 0.7):.2f}%"
if __name__ == "__main__":
    folder = sys.argv[1]; os.makedirs(folder, exist_ok=True); names = sys.argv[2:] or list(ALL)
    with ProcessPoolExecutor(4) as pool:
        for said in pool.map(one, [(n, folder) for n in names]): print(said, flush=True)
