# python cut.py <folder of apart.py> <name> <y> <to>   Takes away what lies lower than y, in the measure of the file: the clod of earth or the plinth a plant was made with. The pictures go along.
import glob, os, shutil, sys
import numpy as np
f, n, y, to = sys.argv[1], sys.argv[2], float(sys.argv[3]), sys.argv[4]
z = np.load(f"{f}/{n}.npz"); P, U, F = z["P"], z["U"], z["F"]; os.makedirs(to, exist_ok=True)
F = F[(P[F][:, :, 1] > y).all(1)]; u, G = np.unique(F, return_inverse=True); np.savez(f"{to}/{n}.npz", P=P[u], U=U[u], F=G.reshape(-1, 3).astype(np.int32))
for g in glob.glob(f"{f}/*.*g"): os.path.exists(f"{to}/{os.path.basename(g)}") or shutil.copy(g, to)
print(n, len(z["F"]), len(F))
