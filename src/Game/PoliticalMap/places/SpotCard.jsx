/*! Open Historia — a bar, a bank or a shop's card: going there, and what there is to do © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Everything on it says before he presses what it costs and does (runtime/townPlaces.js), is a line of his own in the history of changes with its Undo, and asks the AI for nothing.
// What needs him there is only told of till he is.
import React, { useMemo, useState } from "react";
import { purseOf } from "../../../runtime/character.js";
import { findPerson, neverMet } from "../../../runtime/circle.js";
import { formatGameDateReadable } from "../../../runtime/gameDates.js";
import { earthNow, onEarthBy, withHimBack } from "../../../runtime/goOnEarth.js";
import { payInCash, reachablePeople, takeOutCash } from "../../../runtime/phoneLife.js";
import { drunkNow } from "../../../runtime/taking.js";
import { closeness, mayMeet } from "../../../runtime/talk/evening.js";
import { drinkCosts, drinksToday, isThere, placeSaid, trainedToday, weeklyAt, withDrink, withHimAt, withoutWeekly, withPlanThere, withTraining, withWeekly } from "../../../runtime/townPlaces.js";
import { GetRow, STAYS, Stay } from "../../Getting/GetRow.jsx";
import { DateInput } from "../../GameUI/dateInput.jsx";
import { askForEvening } from "../../GameUI/evening/eveningOpen.js";
import { useMoney } from "../../GameUI/power/AreaPart.jsx";
import { useSaid } from "../../GameUI/power/useSaid.js";
import { goTo } from "../../GameUI/window/trail.js";
import { barValue, hasYourStats } from "../../../runtime/yourStats.js";
import { outTonight } from "../../../runtime/whoIsOut.js";
import { farSaid } from "./inTown.js";
import { DO_LOOKS } from "./looks.js";
import { ownLines } from "./OwnPlace.jsx";
import { Close, Line } from "./PlaceParts.jsx";

const NIGHTS = STAYS.filter(([key]) => key !== "lives"), PARTS = [["", "Any time"], ["morning", "Morning"], ["afternoon", "Afternoon"], ["evening", "Evening"], ["night", "Night"]];
// What he would do there, as his plan begins: his to change.
const FIRST = { bar: "Drinks", food: "A meal", bank: "The bank", shop: "Shopping", hotel: "A night at the hotel", gym: "Training", out: "A night out", home: "", job: "Work" }, OF_KIND = { gym: "training", job: "work" };
// Where he can be with somebody (talk/evening.js), by the kind of place.
const WITH = { bar: "bar", food: "bar", out: "bar", gym: "gym", shop: "shop" }, withAt = ({ kind, one }) => (kind === "bar" && one === "Pub" ? "pub" : WITH[kind]);
// Whoever could come: grown up, met, and not against him (talk/evening.js looks once more before it begins). `against`: somebody against him too, who is at work with him whether they like it or not.
export const whoMayCome = (world, date, { against = false } = {}) => reachablePeople(world).filter(({ name }) => { const card = findPerson(world.circle, name, { loose: false }), may = mayMeet(world, name, date); return card && !neverMet(card) && (against || closeness(world, name) > 0) && (may.ok || may.needsAge.length > 0); }).map(({ name }) => name);

function Cash({ purse, fmt, back, said, onDone, change }) {
  const [amount, setAmount] = useState(""), has = Number(back ? purse.cash : purse.bank) || 0;
  return <form className="oh-spot-form" onSubmit={(event) => { event.preventDefault(); void said.write(change(Number(amount)), onDone); }}>
    <label><span>How much</span><input type="number" min="0" step="0.01" inputMode="decimal" value={amount} onChange={(event) => setAmount(event.target.value)} autoFocus /></label>
    <p><span>{back ? "In your pocket:" : "In your bank:"}</span> <span data-no-translate="">{fmt(has, { pence: true })}</span></p>
    <button type="submit" disabled={said.busy || !(Number(amount) > 0)}>{back ? "Pay it in" : "Take it out"}</button>
  </form>;
}
export function PlanIt({ kind, date, people, said, onDone, where }) {
  const [plan, setPlan] = useState({ what: FIRST[kind], day: date, part: kind === "out" ? "evening" : "", who: "" }), set = (key) => (event) => { const { value } = event.target; setPlan((was) => ({ ...was, [key]: value })); };
  return <form className="oh-spot-form" onSubmit={(event) => { event.preventDefault(); void said.write((was) => withPlanThere(was, where, { ...plan, kind: OF_KIND[kind] ? OF_KIND[kind] : plan.who ? "social" : "other" }), onDone); }}>
    <label><span>What</span><input value={plan.what} maxLength={120} onChange={set("what")} /></label>
    <label><span>Day</span><DateInput value={plan.day} min={date} onChange={(day) => setPlan((was) => ({ ...was, day }))} /></label>
    <label><span>When</span><select value={plan.part} onChange={set("part")}>{PARTS.map(([key, label]) => <option key={key} value={key}>{label}</option>)}</select></label>
    <label><span>Who with</span><select value={plan.who} onChange={set("who")}><option value="">Nobody</option>{people.map((name) => <option key={name} value={name} data-no-translate="">{name}</option>)}</select></label>
    <button type="submit" disabled={said.busy || !plan.what.trim() || !plan.day}>Put it in your week</button>
  </form>;
}
export function Company({ people, onPick }) {
  const [who, setWho] = useState(people[0] || "");
  if (!people.length) return <p className="oh-spot-note">You know nobody yet who could come.</p>;
  return <form className="oh-spot-form" onSubmit={(event) => { event.preventDefault(); onPick(who); }}>
    <label><span>Who</span><select value={who} onChange={(event) => setWho(event.target.value)}>{people.map((name) => <option key={name} value={name} data-no-translate="">{name}</option>)}</select></label>
    <button type="submit">Be with them</button>
  </form>;
}

const WEEKLY = [[1, "Once a week"], [2, "Twice a week"], [3, "Three days a week"], [5, "Five days a week"], [7, "Every day"]];
function Weekly({ has, said, onSave, onStop }) {
  const [days, setDays] = useState(3);
  return <form className="oh-spot-form" onSubmit={(event) => { event.preventDefault(); onSave(days); }}>
    <label><span>How often</span><select value={days} onChange={(event) => setDays(Number(event.target.value))}>{WEEKLY.map(([many, label]) => <option key={many} value={many}>{label}</option>)}</select></label>
    <button type="submit" disabled={said.busy}>{has ? "Change it" : "Put it in your schedule"}</button>
    {has && <button type="button" disabled={said.busy} onClick={onStop}>Stop training here</button>}
  </form>;
}

/** At the top of a place's card: when he would be there, or that he is, and the press that takes him. `back`: he can be taken from here by "Go home". `stays`: he is asked how many nights. `home`: it is where he lives, and the press says so. */
export function GoThere({ here, world, date, said, onGo, onBack, back = here, stays = false, home = false }) {
  const [open, setOpen] = useState(false), [stay, setStay] = useState("7"), now = earthNow(world, date), by = here ? null : onEarthBy(world, date);
  const until = !here || !now ? "" : now.until === date ? "until tonight" : now.until ? `until ${formatGameDateReadable(now.until, "D MMMM YYYY")}` : now.went ? "until you say" : "";
  if (here) return <GetRow line={["You are here", until, true]} busy={said.busy} ways={back ? [{ key: "back", label: "Go home", press: onBack }] : []} />;
  const line = by.problem ? null : by.on === date ? ["You would be there", "Today", true] : ["You would be there on", formatGameDateReadable(by.on, "D MMMM YYYY")];
  return <GetRow line={line} problem={by.problem} busy={said.busy} ways={by.problem ? [] : [{ key: "go", label: home ? "Go home" : "Go there", open: stays ? open : undefined, press: () => (stays ? setOpen(!open) : onGo(1)) }]}>
    {stays && open && <div className="oh-get-form"><Stay stays={NIGHTS} value={stay} busy={said.busy} onChange={setStay} /><button type="button" className="oh-get-go" disabled={said.busy} onClick={() => onGo(stay)}>Go</button></div>}
  </GetRow>;
}

// `spot`: a place of the town he is in (inTown.js); `onMarker(spot)`: a marker of his own there; `onBack`: to the list, where he came from it; `how`: { country, place, near }, the country and the province it is in, and how many others stand near it.
export function SpotCard({ spot, town, world, date, player, round, how = {}, onMarker, onClose, onBack = null }) {
  const said = useSaid({ player, date, round, source: "You (The map)" }), fmt = useMoney(world), [open, setOpen] = useState(""), [done, setDone] = useState("");
  const where = placeSaid(spot, town), here = isThere(world, spot, town, date), purse = purseOf(world, player), people = useMemo(() => whoMayCome(world, date), [world, date]), hotel = spot.kind === "hotel";
  const turn = (key) => { setDone(""); said.setError(""); setOpen((was) => (was === key ? "" : key)); }, finish = (key) => () => { setOpen(""); setDone(key); };
  const drinks = drinksToday(world, date), felt = drunkNow(world, "", date), cost = drinkCosts(world), club = spot.one === "Nightclub", night = spot.kind === "bar" || club;
  const trained = trainedToday(world, date), weekly = spot.kind === "gym" ? weeklyAt(world, where) : null, out = useMemo(() => (here && night ? outTonight(world, spot, { town, date }) : []), [here, night, world, spot, town, date]);
  // (What a session does for him, his powers and all: by the very sum the press makes.)
  const gains = spot.kind === "gym" && !trained && hasYourStats(world) ? Math.round((barValue(withTraining(world, where, { date }).world, "fitness") - barValue(world, "fitness")) * 10) / 10 : 0;
  const shop = (sells) => goTo({ screen: "phone", app: "shop", at: { name: where, sells } });
  // (Only what he does there himself needs him there: `needs`.)
  const does = [
    night && { key: "drink", needs: true, kind: "bar", title: "Have a drink", sub: drinks ? <><span data-no-translate="">{drinks}</span> <span>{felt ? "today, and people can tell" : "today. After three, people can tell"}</span></> : "After three, people can tell", right: fmt(cost, { pence: true }), press: () => void said.write((was) => withDrink(was, player, where, { date })) },
    ...out.map(({ name }) => ({ key: `out-${name}`, needs: true, paths: DO_LOOKS.people, title: name, own: true, sub: club ? "Is here tonight. Spend the evening and dance" : "Is here tonight. Spend the evening together", press: () => askForEvening({ with: name, at: withAt(spot), place: where }) })),
    WITH[spot.kind] && { key: "evening", needs: true, paths: DO_LOOKS.people, title: club ? "Go dancing with someone" : "Be here with someone", sub: club ? "Pick who comes" : "Talk, or do something together", form: <Company people={people} onPick={(who) => askForEvening({ with: who, at: withAt(spot), place: where })} /> },
    night && { key: "new", needs: true, paths: DO_LOOKS.people, title: "Meet somebody new", sub: "Opens People. Say who you hope to meet", press: () => goTo({ screen: "people", tab: "new", find: `Somebody I meet at ${where}` }) },
    spot.kind === "food" && { key: "takeaway", needs: true, kind: "shop", title: "Get food to take with you", sub: "Opens the Shop, and it goes with your things", press: () => shop(["food"]) },
    spot.kind === "bank" && { key: "take", needs: true, kind: "bank", title: "Take out cash", sub: done === "take" ? "It's in your pocket" : "From your bank to your pocket", form: <Cash purse={purse} fmt={fmt} said={said} onDone={finish("take")} change={(amount) => (was) => takeOutCash(was, player, { amount, date })} /> },
    spot.kind === "bank" && { key: "pay", needs: true, paths: DO_LOOKS.pay, title: "Pay in cash", sub: done === "pay" ? "It's in your bank" : "From your pocket to your bank", form: <Cash back purse={purse} fmt={fmt} said={said} onDone={finish("pay")} change={(amount) => (was) => payInCash(was, player, { amount, date })} /> },
    spot.kind === "shop" && { key: "shop", needs: true, kind: "shop", title: "Buy something", sub: "Opens the Shop, and it goes with your things", press: () => shop(spot.sells || null) },
    spot.kind === "bank" && { key: "account", kind: "bank", title: "Your money", sub: "Opens your bank: statement, loans and what you owe", press: () => goTo({ screen: "phone", app: "bank" }) },
    spot.kind === "bank" && { key: "shares", paths: DO_LOOKS.shares, title: "Buy shares", sub: "Opens the market", press: () => goTo({ screen: "business", tab: "market" }) },
    spot.kind === "gym" && { key: "train", needs: true, kind: "gym", title: "Train now", sub: <><span>{trained ? "You have trained today." : "Once a day."}</span>{hasYourStats(world) && <> <span>Your Fitness is</span> <span data-no-translate="">{Math.floor(barValue(world, "fitness"))}</span></>}</>, right: gains > 0 ? `+${gains}` : null, ...(trained ? {} : { press: () => void said.write((was) => withTraining(was, where, { date })) }) },
    spot.kind === "gym" && { key: "weekly", paths: DO_LOOKS.plan, title: weekly ? "You train here every week" : "Train here every week", sub: weekly ? <span data-no-translate="">{weekly.every}</span> : "It goes in your schedule and counts by itself", form: <Weekly has={Boolean(weekly)} said={said} onSave={(days) => void said.write((was) => withWeekly(was, where, { days, date }), finish("weekly"))} onStop={() => void said.write((was) => withoutWeekly(was, where), finish("weekly"))} /> },
    ...ownLines({ spot, how: { ...how, town }, world, date, player, fmt, said, onDone: finish("own") }),
    { key: "plan", paths: DO_LOOKS.plan, title: spot.kind === "out" ? (here ? "Plan a night here" : "Plan a night there") : here ? "Plan something here" : "Plan something there", sub: done === "plan" ? "It's in your week" : "Pick a day and who with. It goes in your week", form: <PlanIt kind={spot.kind} date={date} people={people} said={said} where={where} onDone={finish("plan")} /> },
    { key: "marker", paths: DO_LOOKS.marker, title: here ? "Put a marker here" : "Put a marker there", sub: "So you find it again", press: () => onMarker(spot) },
  ].filter(Boolean);
  const go = (days) => void said.write((was) => withHimAt(was, spot, { town, stay: days }, { date }), () => setOpen(""));
  return <>
    <Close press={onClose} label="Close this place" />
    <h2 data-no-translate="">{spot.name}</h2>
    <p><span>{spot.one}</span> <span>in</span> <span data-no-translate="">{town}</span>{!here && Number.isFinite(spot.far) && <><span>, </span><span data-no-translate="">{farSaid(spot.far)}</span> <span>from you</span></>}</p>
    {onBack && <button type="button" className="oh-spot-back" onClick={onBack}>All places</button>}
    <GoThere here={here} world={world} date={date} said={said} stays={hotel} onGo={go} onBack={() => void said.write((was) => withHimBack(was))} />
    {said.error && <p role="alert" className="warn">{said.error}</p>}
    <h3>{here ? "What you can do here" : "What you can do there"}</h3>
    <div className="oh-spot-lines">{does.map(({ key, needs = false, form = null, press = null, ...line }) => { const can = here || !needs; return <React.Fragment key={key}>
      <Line {...line} busy={said.busy} press={!can ? null : form ? () => turn(key) : press} open={can && form ? open === key : undefined} />
      {can && form && open === key && form}
    </React.Fragment>; })}</div>
    {!here && does.some((one) => one.needs) && <p className="oh-spot-note">Go there first. You can plan it or mark it from here.</p>}
  </>;
}
