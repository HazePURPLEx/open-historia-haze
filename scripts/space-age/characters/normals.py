#!/usr/bin/env python3
"""Mends points that face nowhere.

    /tmp/venv/bin/python scripts/space-age/characters/normals.py <file.glb> [more files]

Where two sides of a thin lock of hair meet in one point, the ways they face can cancel out to nothing. The game's light then has no answer there, and the point is drawn as a
black speck with white round it. Each such point is given the way the largest triangle beside it faces. Nothing else in the file changes, and it stays as large as it was.
"""
import json
import struct
import sys

import numpy as np

KINDS = {5120: "i1", 5121: "u1", 5122: "<i2", 5123: "<u2", 5125: "<u4", 5126: "<f4"}
PARTS = {"SCALAR": 1, "VEC2": 2, "VEC3": 3, "VEC4": 4}


def rows(data, told, start, number):
    """A view of one table of the file, that can be written to."""
    one = told["accessors"][number]
    view = told["bufferViews"][one["bufferView"]]
    kind, parts = np.dtype(KINDS[one["componentType"]]), PARTS[one["type"]]
    step = view.get("byteStride", kind.itemsize * parts)
    return np.ndarray((one["count"], parts), kind, data, start + view.get("byteOffset", 0) + one.get("byteOffset", 0), (step, kind.itemsize)), one


def mend(path):
    data = bytearray(open(path, "rb").read())
    long = struct.unpack("<I", data[12:16])[0]
    told, start, mended = json.loads(data[20:20 + long]), 28 + long, 0
    for mesh in told["meshes"]:
        for part in mesh["primitives"]:
            normal, one = rows(data, told, start, part["attributes"]["NORMAL"])
            most = np.iinfo(normal.dtype).max if normal.dtype.kind == "i" else 1
            lost = np.linalg.norm(normal / most, axis=1) < 0.3
            if not lost.any():
                continue
            at = rows(data, told, start, part["attributes"]["POSITION"])[0].astype(float)
            faces = rows(data, told, start, part["indices"])[0].reshape(-1, 3).astype(int)
            faces = faces[lost[faces].any(axis=1)]
            way = np.cross(at[faces[:, 1]] - at[faces[:, 0]], at[faces[:, 2]] - at[faces[:, 0]])
            size = np.linalg.norm(way, axis=1)
            best = {}
            for n in np.argsort(size):
                if size[n] > 0:
                    for point in faces[n]:
                        best[point] = way[n] / size[n]
            for point in np.flatnonzero(lost):
                normal[point] = np.round(best.get(point, np.array([0.0, 1.0, 0.0])) * most).astype(normal.dtype) if most != 1 else best.get(point, np.array([0.0, 1.0, 0.0]))
                mended += 1
    open(path, "wb").write(data)
    print(path, mended, "points mended")


for each in sys.argv[1:]:
    mend(each)
