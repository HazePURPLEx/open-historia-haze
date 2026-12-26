/*! Open Historia — his own photo in the place of somebody's initials © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import React, { useEffect, useRef, useState } from "react";
import { dropPhoto, keepPhoto, useOwnFace, usePhoto } from "../../../runtime/personPhotos.js";
import { supplierNamed } from "../../../runtime/turf/supplierList.js";

// Goes inside whatever round the initials are in, and fills it.
const Filled = ({ photo }) => <img alt="" src={photo} draggable={false} style={{ borderRadius: "inherit", display: "block", height: "100%", objectFit: "cover", objectPosition: "50% 20%", width: "100%" }} />;
// The six suppliers have a face from the start (tools/scene-maker-cast/suppliers.mjs), till he puts a photo there.
const drawnFace = (name) => { const one = supplierNamed(name); return one ? `${import.meta.env?.BASE_URL || "/"}suppliers/${one.id}.webp` : ""; };
export function PhotoOr({ name, children }) {
  const photo = usePhoto(name) || drawnFace(name);
  return photo ? <Filled photo={photo} /> : children;
}
// His own round, on his own pages.
export function OwnFaceOr({ name, children }) {
  const photo = useOwnFace(name);
  return photo ? <Filled photo={photo} /> : children;
}

const Camera = () => <svg aria-hidden="true" viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M4 8h3.2l1.6-2.5h6.4L16.8 8H20a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1z" /><circle cx="12" cy="13.2" r="3.3" /></svg>;

// The big face on somebody's page: pressed, he picks a photo for them; where there is one, to change it or take it off.
export function FacePick({ name, children }) {
  const photo = usePhoto(name), file = useRef(null), whole = useRef(null), [open, setOpen] = useState(false), [busy, setBusy] = useState(false), [wrong, setWrong] = useState("");
  useEffect(() => { setOpen(false); setWrong(""); }, [name]);
  useEffect(() => {
    if (!open) return undefined;
    const away = (event) => { if (!whole.current?.contains(event.target)) setOpen(false); }, key = (event) => { if (event.key === "Escape") { event.stopPropagation(); setOpen(false); whole.current?.querySelector("button")?.focus(); } };
    document.addEventListener("pointerdown", away); document.addEventListener("keydown", key, true);
    return () => { document.removeEventListener("pointerdown", away); document.removeEventListener("keydown", key, true); };
  }, [open]);
  const run = async (work) => { setOpen(false); setBusy(true); setWrong(""); try { await work(); } catch (error) { console.warn("The photo could not be kept.", error); setWrong(error?.said || "The photo couldn't be saved. Try again."); } finally { setBusy(false); } };
  const pick = () => { setOpen(false); file.current?.click(); };
  const take = (event) => {
    const chosen = event.target.files?.[0]; event.target.value = ""; if (!chosen) return;
    void run(async () => {
      const { smallPicture } = await import("../../../SceneMaker/js/page/keep.js"); let small = "";
      try { small = await smallPicture(chosen); } catch { /* said below */ }
      if (!small) throw Object.assign(new Error(), { said: "That picture can't be opened. Try a JPEG or a PNG." });
      await keepPhoto(name, small);
    });
  };
  return <span className="oh-face-pick" ref={whole}>
    <button type="button" className="oh-face-press" disabled={busy} aria-label={photo ? `Photo of ${name}` : `Add a photo of ${name}`} title={photo ? "Change the photo" : "Add a photo"} aria-expanded={photo ? open : undefined} onClick={() => (photo ? setOpen(!open) : pick())}>{children}<i><Camera /></i></button>
    <input accept=".gif,.jpeg,.jpg,.png,.webp" hidden onChange={take} ref={file} type="file" />
    {open && <span className="oh-face-menu"><button type="button" onClick={pick}>Change the photo</button><button type="button" onClick={() => run(() => dropPhoto(name))}>Take it off</button></span>}
    {wrong && <em role="alert">{wrong}</em>}
  </span>;
}
