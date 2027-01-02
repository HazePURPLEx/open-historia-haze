# Open Historia — takes the grain out of light that was worked out beforehand, with Intel's Open Image Denoise (c) 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE).
# `pip install oidn` brings it. Without it bake.py goes on with its own, plainer way (`calmed`), and says so.
import ctypes
import glob
import importlib.util
import os
import numpy as np


def engine():
    found = importlib.util.find_spec("oidn")
    if not found: return None
    # (The package forgets to say where the library is that its own one needs.)
    for one in glob.glob(os.path.join(os.path.dirname(found.origin), "lib.linux*", "libtbb.so*")): ctypes.CDLL(one, mode=ctypes.RTLD_GLOBAL)
    try: import oidn
    except OSError: return None
    return oidn


def cleaned(light):
    """A picture of light [high, wide, 3] without its grain; None if there is nothing here to do it with."""
    oidn = engine()
    if oidn is None: return None
    was = np.ascontiguousarray(light, "f"); out = np.zeros_like(was); h, w = was.shape[:2]; device = oidn.NewDevice(); oidn.CommitDevice(device); f = oidn.NewFilter(device, "RTLightmap")
    oidn.SetSharedFilterImage(f, "color", was, oidn.FORMAT_FLOAT3, w, h); oidn.SetSharedFilterImage(f, "output", out, oidn.FORMAT_FLOAT3, w, h); oidn.CommitFilter(f); oidn.ExecuteFilter(f); wrong = oidn.GetDeviceError(device); oidn.ReleaseFilter(f); oidn.ReleaseDevice(device)
    if isinstance(wrong, tuple) and wrong[0]: raise RuntimeError(wrong)
    return np.maximum(out, 0)
