/*! Open Historia — how old she is, asked as she goes on his web © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import React, { useState } from "react";
import { withSaidAge } from "../../../runtime/saidAge.js";
import { putOnWeb, webGate } from "../../../runtime/theWeb.js";

// Puts somebody on the web, asking for her age first where nothing says it, as before a scene: { asks: whose age, or "", age, setAge, put(name) }, `put` true once she is on it.
export const usePutOn = ({ world, date, setError, write }) => {
  const [asked, setAsked] = useState({ name: "", known: "" }), [age, setAge] = useState("");
  const put = async (name) => {
    const known = asked.name === name ? asked.known : "";
    if (!known) { const [needs] = webGate(world, name, { date }).needsAge; if (needs) { setError(""); setAge(""); setAsked({ name, known: needs }); return false; } }
    const done = await write((now, when) => putOnWeb(known ? withSaidAge(now, known, age, when.date) : now, name, {}, when));
    if (done) { setAsked({ name: "", known: "" }); setAge(""); }
    return done;
  };
  return { asked, age, setAge, put };
};
export const AskAge = ({ name, age, onAge }) => <label className="oh-web-age"><span>{`How old is ${name}? It isn't on their page yet.`}</span> <input type="number" min={1} max={120} required autoFocus value={age} onChange={(event) => onAge(event.target.value)} aria-label={`How old is ${name}?`} /></label>;
