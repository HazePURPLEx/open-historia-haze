# The Moon's real heights, for look/prep.c: python moon.py, then ./prep 60, then python nova_pack.py <folder>
# Read from the map of NASA's laser altimeter LOLA that the US Geological Survey keeps (8 GB: only 2,048 of its 46,080 rows are fetched, each averaged across).
# The whole Moon is set 500 m lower, so that the numbers of the game bring it as much sea as Mars; the shape is as measured.
import urllib.request, numpy as np
from concurrent.futures import ThreadPoolExecutor
MAP = "https://asc-pds-services.s3.us-west-2.amazonaws.com/mosaic/Lunar_LRO_LOLA_Global_LDEM_118m_Mar2014.tif"
W, H, START, ROWS = 92160, 46080, 738233, 2048
out, edge = np.zeros((ROWS, 2048), np.float32), np.linspace(0, W, 2049).round().astype(int)
def row(n):
    at = START + int((n + 0.5) * H / ROWS) * W * 2
    for left in range(4, -1, -1):
        try:
            data = urllib.request.urlopen(urllib.request.Request(MAP, headers={"Range": f"bytes={at}-{at + W * 2 - 1}"}), timeout=40).read(); break
        except OSError:
            if not left: raise
    out[n] = np.add.reduceat(np.frombuffer(data, "<i2") * 0.5, edge[:-1]) / np.diff(edge)
with ThreadPoolExecutor(24) as pool: list(pool.map(row, range(ROWS)))
((out[0::2] + out[1::2]) / 2 - 500).astype(np.float32).tofile("h.f4")
