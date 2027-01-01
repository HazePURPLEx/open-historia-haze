/*! Open Historia — what somebody is like © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The five things somebody is born with, each a number from 1 to 10, and what life made of them, in plain words: the same strip for everybody, him too
// (runtime/nature; "make a trait system and give it to everyone", HazePURPLEx, 2027-01-01). Pressed, one says what it does and where it came from, and
// is set there by hand.
import React, { useMemo, useState } from "react";
import { GENES, GENE_LABEL } from "../../../runtime/nature/genes.js";
import { LIFE, LIFE_LABEL } from "../../../runtime/nature/life.js";
import { natureOf, withNatureSet } from "../../../runtime/nature/index.js";
import { geneDoes, lifeDoes } from "../../../runtime/nature/atWork.js";
import { useRuntimeState } from "../../../runtime/useRuntimeState.js";
import { looksBadge } from "../circleKit.jsx";
import { dayOf } from "../window/kit.js";
import { usePeople } from "./usePeople.js";
import "./nature.css";

const TEN = Object.freeze([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
const setBy = (on) => <p className="oh-nature-set">Set by you{typeof on === "string" && on ? <>, <span data-no-translate>{dayOf(on)}</span></> : null}</p>;

/** Just the numbers and words that stand out, for a line in a list: "Genius, Greedy"; "" where there is nothing. */
export const natureSaid = (world, who, date) => { const one = natureOf(world, who, date); return one ? [...GENES.map((gene) => one.genes[gene]?.word), ...one.life.map((key) => LIFE_LABEL[key])].filter(Boolean).join(", ") : ""; };

/** `who`: "you", the id of a card, or { id, name }. `read`: only to be looked at. */
export function Nature({ world, who, date = "", player = "", read = false }) {
  const game = useRuntimeState("game"), { write, busy, locked, error } = usePeople({ game, circle: null });
  const one = useMemo(() => natureOf(world, who, date), [world, who, date]), [open, setOpen] = useState("");
  if (!one) return null;
  const him = who === "you", off = busy || locked || read, set = (change) => void write((now) => withNatureSet(now, who, change, { date, player })), press = (key) => setOpen(open === key ? "" : key);
  const gene = GENES.includes(open) ? one.genes[open] : null, life = one.life;
  const turn = (key) => set({ life: life.includes(key) ? life.filter((each) => each !== key) : [...life, key] });
  return <div className="oh-nature">
    <div className="oh-nature-five" role="group" aria-label="Born with">{GENES.filter((key) => one.genes[key]).map((key) => <button type="button" key={key} aria-expanded={open === key} onClick={() => press(key)}>
      <span>{GENE_LABEL[key]}</span><b style={looksBadge(one.genes[key].n)}><i data-no-translate>{one.genes[key].n}</i>{one.genes[key].word && <> <em>{one.genes[key].word}</em></>}</b>
    </button>)}</div>
    {gene && <div className="oh-nature-open">
      {geneDoes(world, open, gene.step, him ? "you" : "").map((line) => <p key={line}>{line}</p>)}
      {gene.from?.map(({ half, name }, at) => name && <p key={at}><span data-no-translate>{half}</span> from <span data-no-translate>{name}</span></p>)}
      {gene.byHand && setBy(gene.byHand)}
      {!read && !locked && <div className="oh-nature-pick" role="radiogroup" aria-label={GENE_LABEL[open]}>{TEN.map((n) => <button type="button" key={n} role="radio" aria-checked={n === gene.n} disabled={off} data-no-translate="" onClick={() => set({ gene: open, n })}>{n}</button>)}
        {gene.byHand && <button type="button" data-back="" disabled={off} onClick={() => set({ gene: open, n: 0 })}>Put back to <span data-no-translate>{gene.own}</span></button>}</div>}
    </div>}
    {one.grown !== "child" && <div className="oh-nature-life">{life.map((key) => <button type="button" key={key} aria-expanded={open === key} onClick={() => press(key)}>{LIFE_LABEL[key]}</button>)}
      {!read && !locked && <button type="button" data-quiet="" aria-expanded={open === "change"} onClick={() => press("change")}>{life.length ? "Change" : "Add a trait"}</button>}</div>}
    {life.includes(open) && <div className="oh-nature-open">{lifeDoes(world, open).map((line) => <p key={line}>{line}</p>)}{one.lifeByHand && setBy(one.lifeByHand)}</div>}
    {open === "change" && one.grown !== "child" && <div className="oh-nature-open"><div className="oh-nature-pick" role="group" aria-label="Traits">{LIFE.map((key) => <button type="button" key={key} aria-pressed={life.includes(key)} disabled={off} title={lifeDoes(world, key)[0]} onClick={() => turn(key)}>{LIFE_LABEL[key]}</button>)}
      {one.lifeByHand && <button type="button" data-back="" disabled={off} onClick={() => set({ life: null })}>Put back what they had</button>}</div>{one.lifeByHand && setBy(one.lifeByHand)}</div>}
    {error && <p className="oh-nature-no" role="alert">{error}</p>}
  </div>;
}
