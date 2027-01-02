# Open Historia: packs the trial app into zips of less than 500 MB each, all with the same folder in them. (c) 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE).
#   python3 scripts/space-age/trial-app/pack.py <the app's folder, named as it shall be unpacked> <folder for the zips>
# The program itself is in the first. The last holds parts.json, which says what belongs into which zip: with it first.cjs tells whoever starts the app which one hasn't been unpacked.
import json, os, sys, zipfile

MOST = 480 << 20
PACKED = (".bin", ".webp", ".jpg", ".png", ".mp3", ".ogg", ".gz", ".br", ".avif", ".woff2")
app, out = (os.path.abspath(each) for each in sys.argv[1:3]); name = os.path.basename(app); os.makedirs(out, exist_ok=True)
files = sorted((os.path.relpath(os.path.join(at, one), app) for at, _, ones in os.walk(app) for one in ones), key=lambda one: (one.startswith("resources/app/dist"), one)); parts, pack = [], None
for one in files:
    size = os.path.getsize(os.path.join(app, one))
    if pack is None or pack.fp.tell() + size > MOST:
        if pack: pack.close()
        parts.append([]); pack = zipfile.ZipFile(os.path.join(out, f"{name.replace(' ', '-')}-part-{len(parts)}.zip"), "x", zipfile.ZIP_DEFLATED, compresslevel=5)
    if one == files[0]: pack.writestr(f"{name}/resources/app/in-parts", "")
    pack.write(os.path.join(app, one), f"{name}/{one}", zipfile.ZIP_STORED if one.endswith(PACKED) else zipfile.ZIP_DEFLATED); parts[-1].append(one)
pack.writestr(f"{name}/resources/app/parts.json", json.dumps(parts)); pack.close(); print(len(parts), "zips,", len(files), "files")
