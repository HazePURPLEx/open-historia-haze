/*! Open Historia — You: what he has on and where, what is on him, and his outfits © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The top of his Things (characterScreen.jsx; the inventory's plan, "The new screen", HazePURPLEx, 2026-12-25): him, with a box for every place of
// his body and one for each bag with him. A box is pressed for what is in it and what could be, or a thing is dragged onto it. Under him his
// outfits, what nobody sees, what has no place yet, and what his Advisor is told. What a press or a drop does is runtime/bodyScreen.js's, by way
// of runtime/belongings.js; he himself is HisFigure.jsx's.
import React, { useMemo, useRef, useState } from "react";
import { normalizeCharacter, onHimTold } from "../../runtime/character.js";
import { SLOTS, canBeOnHim, dressedIn, isWearingOutfit, needsPlace, outfitNamed, seenOn, withOutfitOn, withOutfitSaved, withSlot, withoutOutfit } from "../../runtime/belongings.js";
import { LEFT_SIDE, PLACE_LABEL, RIGHT_SIDE, bagKey, bagOf, bagsOnHim, howHeIs, inBox, isHeldPlace, leftText, listFor, putAt, takeOut, takeWord, whereText, withArm, withArmLook, withHidden, withLooks, withTakes } from "../../runtime/bodyScreen.js";
import { ARMS, armLookOf, factsOf, looksFor } from "../../runtime/carriedArms.js";
import { ruleNumber } from "../../runtime/rules/numbers.js";
import { drugOfItem, takesOf } from "../../runtime/taking.js";
import { hisHighText, takeOne } from "../../runtime/drugs.js";
import { normalizeSchedule, whenInDay } from "../../runtime/schedule.js";
import { useRuntimeState } from "../../runtime/useRuntimeState.js";
import { HisFigure } from "./HisFigure.jsx";
import { useCarry } from "./useCarry.js";
import { useHisPicture } from "./figurePicture.js";
import { COLOURS, hasColour, looksShown, piecesFor } from "../../runtime/figureClothes.js";
import { canOffer } from "../../runtime/mayOffer.js";
import { reachablePeople } from "../../runtime/phoneLife.js";
import { cardRoleOf } from "../../runtime/people.js";
import { answerPhoneText } from "./phoneText.js";
import { openPhoneAt } from "./personOpen.js";
import "./things.css";

export const SLOT_LABEL = { ...PLACE_LABEL, accessory: "Accessories" };
// Where a thing of his can be said to go: anywhere but the old pile.
const CHOICES = SLOTS.filter((slot) => slot !== "accessory");
const selectTaken = (world) => JSON.stringify(world?.taken ?? world?.high ?? []);
const things = (many) => `${many} thing${many === 1 ? "" : "s"}`;

// What he can say of a thing himself: where it goes, whether anybody sees it, and what it is to him. Nothing of it is read from its name.
// What a weapon of his does, in numbers: that kind, and that one of it.
const Facts = ({ item }) => {
  const blade = useRuntimeState("world", (world) => ruleNumber(world, "n-blade-harm"));
  return <p>{factsOf(item.arm, armLookOf(item), { blade }).map(([word, value], n) => <React.Fragment key={word}>{n > 0 && " · "}<span>{word}</span> <span>{value}</span></React.Fragment>)}</p>;
};
const About = ({ item, busy, change }) => {
  const takes = takesOf(item), [per, setPer] = useState(String(item.per || 1));
  const say = (word, many) => change((c) => withTakes(c, item.id, word, Math.max(1, Math.trunc(Number(many)) || 1)));
  return (
    <div className="oh-things-about">
      <label>Goes on
        <select value={item.slot && item.slot !== "accessory" ? item.slot : ""} disabled={busy} onChange={(event) => { const slot = event.target.value; if (slot) void change((c) => withSlot(c, item.id, slot)); }}>
          <option value="" disabled>Not said yet</option>
          {CHOICES.map((slot) => <option key={slot} value={slot}>{SLOT_LABEL[slot]}</option>)}
        </select>
      </label>
      {looksShown(item.slot) && piecesFor(item.slot).length > 0 && <label>Looks like
        <select value={item.looks?.piece || ""} disabled={busy} onChange={(event) => void change((c) => withLooks(c, item.id, { piece: event.target.value }))}>
          <option value="">A plain one</option>
          {piecesFor(item.slot).map((one) => <option key={`${one.at}-${one.key}`} value={one.key}>{one.label}</option>)}
        </select>
      </label>}
      {looksShown(item.slot) && hasColour(item.slot, item.looks) && <label>Colour
        <select value={item.looks?.colour || ""} disabled={busy} onChange={(event) => void change((c) => withLooks(c, item.id, { colour: event.target.value }))}>
          <option value="">As it comes</option>
          {COLOURS.map((one) => <option key={one.key} value={one.key}>{one.label}</option>)}
        </select>
      </label>}
      {!drugOfItem(item) && <label>It is something to
        <select value={takes} disabled={busy} onChange={(event) => void say(event.target.value, event.target.value === "smoke" ? 20 : event.target.value === "drink" ? 1 : 1).then(() => setPer(event.target.value === "smoke" ? "20" : "1"))}>
          <option value="">Neither drink nor smoke</option><option value="drink">Drink</option><option value="smoke">Smoke</option>
        </select>
      </label>}
      {takes && !drugOfItem(item) && <label>How many in a full one
        <input type="number" min="1" max="200" value={per} disabled={busy} onChange={(event) => setPer(event.target.value)} onBlur={() => { if (Number(per) !== (item.per || 1)) void say(takes, per); }} style={{ width: "5.5rem" }} />
      </label>}
      {!drugOfItem(item) && <label>As a weapon it is
        <select value={item.arm || ""} disabled={busy} onChange={(event) => { const kind = event.target.value; void change((c) => withArm(c, item.id, kind)); }}>
          <option value="">Not a weapon</option>
          {Object.values(ARMS).map((one) => <option key={one.id} value={one.id}>{one.name}</option>)}
        </select>
      </label>}
      {looksFor(item).length > 1 && <label>Which one it is
        <select value={armLookOf(item)} disabled={busy} onChange={(event) => { const which = event.target.value; void change((c) => withArmLook(c, item.id, which)); }}>
          {looksFor(item).map((one) => <option key={one.id} value={one.id}>{one.name}</option>)}
        </select>
      </label>}
      {item.arm && <Facts item={item} />}
      <label>Hidden: nobody you meet is told<input type="checkbox" checked={Boolean(item.secret)} disabled={busy} onChange={(event) => void change((c) => withHidden(c, item.id, event.target.checked))} /></label>
    </div>
  );
};

// A glass, a cigarette or a pill of his offered to somebody by text: they say yes or no themselves (runtime/drugs.js tookIt), and their conversation
// opens with the answer. Only whoever may be offered any is in the list (runtime/mayOffer.js).
const Share = ({ item, date, busy, onDone }) => {
  const world = useRuntimeState("world"), people = useMemo(() => reachablePeople(world).filter((person) => canOffer(world, person.name, date)), [world, date]);
  const [who, setWho] = useState(""), [text, setText] = useState(`${item.name} here. Want some?`);
  const send = (event) => {
    event.preventDefault();
    if (!who || !text.trim()) return;
    const role = cardRoleOf((world?.circle?.people || []).find((person) => person.name === who));
    answerPhoneText({ person: { author: who, role }, text: text.trim(), offer: item.id }).catch((failure) => console.warn("[things] no answer to the offer yet:", failure?.message || failure));
    openPhoneAt({ app: "text", who }); onDone();
  };
  return (
    <form className="oh-things-about" onSubmit={send}>
      <label>Who to
        <select value={who} onChange={(event) => setWho(event.target.value)}>
          <option value="">Pick someone</option>
          {people.map((person) => <option key={person.name} value={person.name} data-no-translate>{person.name}</option>)}
        </select>
      </label>
      {!people.length && <p>Nobody you've met is known to be 18 or over yet. An age goes on their card.</p>}
      <label>What you text them<input value={text} maxLength={300} onChange={(event) => setText(event.target.value)} style={{ flex: "1 1 12rem" }} /></label>
      <p>They say yes or no themselves. It's one request to your AI.</p>
      <div className="oh-things-press"><button type="button" onClick={onDone}>Cancel</button><button type="submit" data-in="" disabled={busy || !who || !text.trim()}>Send</button></div>
    </form>
  );
};

export const WornPanel = ({ sheet, schedule, date, locked, busy, write, writeWorld, figure = "" }) => {
  const picture = useHisPicture(sheet, { you: figure, date });
  const [at, setAt] = useState("");
  const [about, setAbout] = useState("");
  const [sharing, setSharing] = useState("");
  const [naming, setNaming] = useState(null);
  const list = useRef(null);
  const taken = useRuntimeState("world", selectTaken);
  const world = useMemo(() => ({ taken: JSON.parse(taken || "[]") }), [taken]);
  const items = useMemo(() => sheet.possessions.filter(canBeOnHim), [sheet]);
  const off = locked || busy;
  const change = (make) => write((c) => normalizeCharacter(make(normalizeCharacter(c))));
  const put = (item, key) => change((c) => putAt(c, item.id, key, { date }));
  const { carry, held, ghost } = useCarry({ disabled: off, onDrop: (id, key) => { void change((c) => putAt(c, id, key, { date })); } });
  const over = held?.over || "";

  const outfits = sheet.outfits || [];
  const today = normalizeSchedule(schedule).plans.find((plan) => plan.status === "planned" && plan.date === date && plan.outfit && outfitNamed(sheet, plan.outfit));
  const todays = today && outfitNamed(sheet, today.outfit);
  const now = howHeIs(world, date);
  const bags = bagsOnHim(items);
  const unsorted = items.filter(needsPlace);
  // On him, and not seen: hidden, or under what he has on.
  const unseen = items.filter((item) => item.wearing && !needsPlace(item) && !seenOn(item, items));
  const bag = bagOf(items, at), open = bag || PLACE_LABEL[at] ? at : "", inHolster = open === "holster" ? inBox(items, "holster")[0] : null;

  const show = (key) => {
    setAt((was) => (was === key ? "" : key)); setAbout(""); setSharing("");
    // (Where the two are under each other, what he pressed for is off the page.)
    requestAnimationFrame(() => { const it = list.current, him = it?.previousElementSibling; if (him && it.offsetTop >= him.offsetTop + him.offsetHeight - 4) it.scrollIntoView({ block: "start", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" }); });
  };
  const box = (key, label, here, said = "") => {
    const names = here.slice(0, here.length > 2 ? 1 : 2), one = here.length === 1 && key !== "pockets" && !said ? here[0] : null, picked = one && !off ? carry(one.id, one.name) : {};
    return (
      <button key={key} type="button" className="oh-things-place" data-oh-place={key} data-oh-drop={key} data-over={over === key ? "" : undefined} aria-pressed={open === key} {...picked} onClick={() => show(key)}>
        <span data-no-translate={key.startsWith("bag:") ? "" : undefined}>{label}</span>
        {said ? <b>{said}</b> : !here.length ? <i>Nothing</i> : names.map((item) => <b key={item.id}><span data-no-translate>{item.name}</span>{item.secret ? <em> Hidden</em> : null}</b>)}
        {!said && here.length > 2 && <b>{`and ${here.length - 1} more`}</b>}
      </button>
    );
  };
  const place = (key) => box(key, PLACE_LABEL[key], inBox(items, key));

  // One thing in the list of what he pressed. `key`: the place or the bag the list is of.
  const row = (item, key) => {
    const inIt = inBox(items, key).includes(item), inBag = key.startsWith("bag:"), worn = !inBag && !isHeldPlace(key), take = takeWord(item);
    const words = inBag ? ["Take out", "Put in"] : key === "pockets" ? ["Leave at home", "Put in"] : isHeldPlace(key) ? ["Put away", "Hold it"] : ["Take off", "Put on"];
    const press = () => (!inIt ? put(item, key) : inBag ? change((c) => takeOut(c, item.id, { date })) : put(item, isHeldPlace(key) && key !== "pockets" ? "pockets" : "home"));
    const opens = item.holds && !(inHolster === item) && bagKey(item) !== key;
    return (
      <div key={item.id} className="oh-things-row" data-oh-thing={item.id}>
        <b data-no-translate {...(off ? {} : carry(item.id, item.name))}>{item.quantity > 1 ? `${item.quantity}× ` : ""}{item.name}</b>
        <small data-no-translate>{[leftText(item), inIt && worn ? "" : whereText(item, items), item.heldBy ? `${item.heldBy}'s` : "", item.secret ? "hidden" : ""].filter(Boolean).join(" · ")}</small>
        {!locked && <div className="oh-things-press">
          <button type="button" disabled={busy} data-in={inIt ? "" : undefined} onClick={press}>{words[inIt ? 0 : 1]}</button>
          {take && (item.carried || item.wearing) && <button type="button" disabled={busy} onClick={() => void writeWorld((w) => { const out = takeOne(w, item.id, date); if (out.problem) throw new Error(out.problem); return out.world; })}>{take}</button>}
          {take && (item.carried || item.wearing) && <button type="button" aria-expanded={sharing === item.id} onClick={() => { setAbout(""); setSharing((was) => (was === item.id ? "" : item.id)); }}>Share with a friend</button>}
          {opens && <button type="button" onClick={() => { setAt(bagKey(item)); setAbout(""); }}>Open it</button>}
          <button type="button" data-quiet="" aria-expanded={about === item.id} onClick={() => { setSharing(""); setAbout((was) => (was === item.id ? "" : item.id)); }}>{about === item.id ? "Close" : "Change"}</button>
        </div>}
        {!locked && sharing === item.id && <Share key={`share-${item.id}`} item={item} date={date} busy={busy} onDone={() => setSharing("")} />}
        {!locked && about === item.id && <About key={item.id} item={item} busy={busy} change={change} />}
      </div>
    );
  };
  const others = (key, home, said) => (!locked && home.length > 0 && (
    <select value="" disabled={busy} aria-label={said} onChange={(event) => { const item = items.find((entry) => entry.id === event.target.value); if (item) void put(item, key); }}>
      <option value="">{said}</option>
      {home.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
    </select>
  ));
  const listOf = (key, title) => {
    const { here, near, home } = listFor(items, key);
    return (<>
      <h3 data-no-translate={key.startsWith("bag:") ? "" : undefined}>{title}</h3>
      {[...here, ...near].map((item) => row(item, key))}
      {!here.length && !near.length && <p>{key.startsWith("bag:") ? "Nothing in it." : "You own nothing for this yet."}</p>}
      {others(key, home, key.startsWith("bag:") || isHeldPlace(key) ? "Something else…" : "Something else you have…")}
    </>);
  };

  return (
    <section aria-label="What you have on" data-oh-worn="" className="oh-things" data-carrying={held ? "" : undefined} data-fixed={off ? "" : undefined}>
      <div className="oh-things-top"><b>On you</b><span className="oh-things-how" data-oh-how={now.clear ? "clear" : "gone"}>{now.text}</span></div>
      {todays && !isWearingOutfit(sheet, todays) && (
        <div className="oh-things-today">
          <span data-no-translate>{`${today.what}${whenInDay(today) ? ` · ${whenInDay(today)}` : ""} · ${todays.name}`}</span>
          <span className="oh-things-press"><button type="button" disabled={off} data-in="" onClick={() => change((c) => withOutfitOn(c, todays.id, { date }))}>Get dressed</button></span>
        </div>
      )}
      <div className="oh-things-two">
        <div className="oh-things-body">
          <div className="oh-things-side">{RIGHT_SIDE.map(place)}</div>
          <HisFigure picture={picture} />
          <div className="oh-things-side">{LEFT_SIDE.map(place)}</div>
          <div className="oh-things-under">
            {box("pockets", PLACE_LABEL.pockets, inBox(items, "pockets"), inBox(items, "pockets").length > 1 ? things(inBox(items, "pockets").length) : "")}
            {bags.map((item) => box(bagKey(item), item.name, [], inBox(items, bagKey(item)).length ? `${things(inBox(items, bagKey(item)).length)} in it` : "Nothing in it"))}
            {place("scent")}
          </div>
          {held && <div className="oh-things-home" data-oh-drop="home" data-over={over === "home" ? "" : undefined}>Leave it at home</div>}
        </div>
        <div className="oh-things-list" ref={list}>
          {!open && <><h3>{unsorted.length ? "Needs a place" : "Your equipment"}</h3>
            <p>{unsorted.length ? "Say where on you each goes: drag it there, or pick a place." : locked ? "Press a place to see what's in it." : "Press a place to change what's in it, or drag a thing from one to another."}</p>
            {unsorted.map((item) => (
              <div key={item.id} className="oh-things-row" data-oh-thing={item.id}>
                <b data-no-translate {...(off ? {} : carry(item.id, item.name))}>{item.name}</b>
                <small data-no-translate>{whereText(item, items)}</small>
                {!locked && <div className="oh-things-press">
                  <select value="" disabled={busy} aria-label={`Where ${item.name} goes`} onChange={(event) => { const slot = event.target.value; if (slot) void change((c) => withSlot(c, item.id, slot)); }}>
                    <option value="">Goes on…</option>
                    {CHOICES.map((slot) => <option key={slot} value={slot}>{SLOT_LABEL[slot]}</option>)}
                  </select>
                  {(item.wearing || item.carried) && <button type="button" disabled={busy} onClick={() => put(item, "home")}>Leave at home</button>}
                </div>}
              </div>
            ))}</>}
          {open && (bag ? listOf(open, bag.name) : listOf(open, PLACE_LABEL[open]))}
          {inHolster && <div style={{ marginTop: "1rem" }}>{listOf(bagKey(inHolster), `In your ${inHolster.name}`)}</div>}
        </div>
      </div>
      <div className="oh-things-foot">
        <div className="oh-things-line"><span>Outfits</span>
          {outfits.map((outfit) => {
            const on = isWearingOutfit(sheet, outfit);
            return (
              <span key={outfit.id} className="oh-things-chip" data-on={on ? "" : undefined}>
                <button type="button" disabled={off} aria-pressed={on} onClick={() => change((c) => withOutfitOn(c, outfit.id, { date }))}><span data-no-translate>{outfit.name}</span></button>
                {!locked && <button type="button" disabled={busy} aria-label={`Forget the outfit ${outfit.name}`} title="Forget this outfit" onClick={() => change((c) => withoutOutfit(c, outfit.id))}>✕</button>}
              </span>
            );
          })}
          {locked && !outfits.length && <span className="oh-things-chip">None</span>}
          {!locked && (naming === null
            ? <span className="oh-things-press"><button type="button" disabled={busy || !dressedIn(sheet).length} onClick={() => setNaming("")}>Save what I'm wearing</button></span>
            : (
              <form className="oh-things-press" onSubmit={async (event) => { event.preventDefault(); if (naming.trim() && await change((c) => withOutfitSaved(c, naming))) setNaming(null); }}>
                <input autoFocus value={naming} maxLength={40} aria-label="Outfit name" placeholder="Date night, work, gym" onChange={(event) => setNaming(event.target.value)} />
                <button type="submit" disabled={busy || !naming.trim()} data-in="">Save</button>
                <button type="button" onClick={() => setNaming(null)}>Cancel</button>
              </form>
            ))}
        </div>
        {unseen.length > 0 && <div className="oh-things-line"><span>Not seen</span>{unseen.map((item) => <span key={item.id} className="oh-things-chip" title="You have this on, but nobody you meet is told"><span data-no-translate>{item.name}</span></span>)}</div>}
        {unsorted.length > 0 && open && <div className="oh-things-line"><span>Needs a place</span><span className="oh-things-press"><button type="button" onClick={() => show(open)}>{things(unsorted.length)}</button></span></div>}
      </div>
      <div className="oh-things-told">
        <b>Your Advisor is told</b>
        <p data-no-translate>{[onHimTold(sheet).join("; ") || "Nothing on him.", hisHighText(world, date)].filter(Boolean).join(". ")}</p>
      </div>
      {held && <div className="oh-things-ghost" ref={ghost} data-no-translate>{held.name}</div>}
    </section>
  );
};
