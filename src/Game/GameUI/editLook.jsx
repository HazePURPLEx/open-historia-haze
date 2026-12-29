/*! Open Historia — "Edit how they look", on somebody's page and on his own © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// `portrait`: whoever has one instead (runtime/lookAlone.js lookFor), their face and everyday clothes, and in no scene. It is the same press with the same
// words for everybody: who is real isn't written on a button.
// It opens the scene maker with that one person in it (runtime/lookAlone.js says for whom). The game doesn't keep whether somebody is a man or a
// woman, so where neither his records nor the maker know, he says it once: what he saves is remembered there.
import React from "react";
import { realPolitician } from "../../runtime/inPower/index.js";
import { drawnAs, drawnOnCard } from "../../runtime/lookAlone.js";
import { useMade } from "../../runtime/makerKeep.js";
import { portraitIn } from "../../runtime/personPhotos.js";

const LookWindow = React.lazy(() => import("./LookWindow.jsx"));

export function EditLook({ name, you = "", own = false, hers = false, ready = true, why = "", world = null, date = "", born = "", origin = "", sheet = null, portrait = null }) {
  const made = useMade("people"), portraits = useMade("portraits"), [asking, setAsking] = React.useState(false), [who, setWho] = React.useState("");
  React.useEffect(() => { setAsking(false); setWho(""); }, [name]);
  const real = portrait || realPolitician(name), known = real ? real.who || portraitIn(portraits, real.name)?.who || "" : own ? "him" : drawnAs(made, name, { hers }) || drawnOnCard(world, name);
  const open = (as) => { setAsking(false); setWho(as); };
  return <>
    {asking
      ? <span role="group" aria-label={`Is ${name} a woman or a man?`} style={{ alignItems: "center", display: "inline-flex", flexWrap: "wrap", gap: "inherit" }}><button type="button" onClick={() => open("her")}>A woman</button><button type="button" onClick={() => open("him")}>A man</button><button type="button" onClick={() => setAsking(false)}>Cancel</button></span>
      : <button type="button" disabled={!ready} title={why || undefined} onClick={() => (known ? open(known) : setAsking(true))}>{own ? "Edit how you look" : "Edit how they look"}</button>}
    {!ready && why ? <small style={{ alignSelf: "center", opacity: 0.75 }}>{why}</small> : null}
    {who ? <React.Suspense fallback={null}><LookWindow name={name} who={who} you={own ? name : you} made={made} real={real && { ...real, who }} world={world} date={date} born={born} origin={origin} sheet={sheet} onClose={() => setWho("")} /></React.Suspense> : null}
  </>;
}
