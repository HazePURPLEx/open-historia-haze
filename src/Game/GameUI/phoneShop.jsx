/*! Open Historia — his phone's Shop, and the black market behind it © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// What is sold and what buying does is runtime/shop.js's; what a drug does is runtime/drugs.js's. Only an offer to somebody asks the AI,
// one request, as a text does. The black market is behind the lock at the top of the shop.
import React, { useMemo, useState } from "react";
import { GIFTS, reachablePeople } from "../../runtime/phoneLife.js";
import { canOffer, drugWord, hisDrugs, onNow, takeOne } from "../../runtime/drugs.js";
import { BLACK_MARKET, SHELVES, SHOP, buyFrom, canPayIn, goodsPrice } from "../../runtime/shop.js";
import { TakeCash } from "./phoneMoney.jsx";
import { Act, AppBar, Buttons, Form, INK, INK_FAINT, INK_SOFT, INPUT, LINE, Labelled, PickPerson, Problem, Scroll, Section, Tabs, stroke } from "./phoneKit.jsx";
import { usePhoneWrite } from "./phoneWrite.js";
import { ruleHolds } from "../../runtime/rules/numbers.js";

const Lock = () => <svg width="18" height="18" viewBox="0 0 24 24" strokeWidth="1.8" {...stroke}><rect x="5.5" y="10.5" width="13" height="9" rx="1.8" /><path d="M8.500 10.500V8a3.500 3.500 0 0 1 7 0v2.500" /></svg>;
const Goods = ({ name, price, sub = "", children }) => (
  <div style={{ alignItems: "center", borderBottom: `1px solid ${LINE}`, display: "flex", gap: "0.6rem", padding: "0.45rem 0.95rem" }}>
    <span style={{ flex: 1, minWidth: 0 }}>
      <span style={{ color: INK, display: "block", fontSize: "0.82rem", fontWeight: 700 }}>{name}</span>
      <span style={{ color: INK_FAINT, fontSize: "0.75rem" }}>{price && <span data-no-translate>{price}</span>}{price && sub ? " · " : ""}{sub && <span>{sub}</span>}</span>
    </span>
    {children}
  </div>
);

// One of his offered to somebody, in his own words.
const Offer = ({ drug, people, onSend, onDone }) => {
  const [draft, setDraft] = useState({ name: "", text: `I've got some ${drugWord(drug)}. Want some?` });
  const ready = Boolean(draft.name && draft.text.trim());
  return (
    <Form onSubmit={() => { if (ready) onSend({ name: draft.name, text: draft.text.trim(), drug: drug.id }); }}>
      <PickPerson people={people} value={draft.name} onChange={(name) => setDraft((was) => ({ ...was, name }))} label="Who to" />
      {!people.length && <div style={{ color: INK_FAINT, fontSize: "0.75rem" }}>Nobody you've met is known to be 18 or over yet. An age goes on their card.</div>}
      <Labelled label="What you text them"><textarea rows={2} maxLength={300} value={draft.text} onChange={(event) => { const text = event.target.value; setDraft((was) => ({ ...was, text })); }} style={{ ...INPUT, resize: "none" }} /></Labelled>
      <div style={{ color: INK_FAINT, fontSize: "0.75rem" }}>They say yes or no themselves. It's one request to your AI.</div>
      <Buttons><Act quiet onClick={onDone}>Cancel</Act><Act type="submit" tone="#b45309" disabled={!ready}>Send</Act></Buttons>
    </Form>
  );
};

// `at`: the shop on the map he is in, { name, sells: its shelves }; null for the one on his phone, which has them all and the market behind it.
export const ShopApp = ({ at = null, world, date, fmt, fortune, cash = 0, purse = null, as = "", onGift, onOffer, onHome }) => {
  const [shelf, setShelf] = useState(at?.sells?.[0] || "clothes"), shelves = at?.sells ? SHELVES.filter(([key]) => at.sells.includes(key)) : SHELVES;
  const [behind, setBehind] = useState(false);
  const [done, setDone] = useState("");
  const [offering, setOffering] = useState("");
  const [taking, setTaking] = useState(false);
  const { busy, error, setError, write } = usePhoneWrite(), inCash = behind && ruleHolds(world, "n-cash"), funds = inCash ? cash : fortune;   // (the black market takes cash and nothing else, while that rule stands)
  const have = useMemo(() => hisDrugs(world), [world]);
  const on = useMemo(() => onNow(world, "", date).filter((drug) => drug.feel), [world, date]);
  const people = useMemo(() => (offering ? reachablePeople(world).filter((person) => canOffer(world, person.name, date)) : []), [world, date, offering]);
  const turn = (next) => { setBehind(next); setDone(""); setError(""); setOffering(""); setTaking(false); };
  const buy = async (goods) => {
    setDone("");
    if (await write((now, when) => { const out = buyFrom(now, when.player, { id: goods.id, date: when.date, at: behind ? "" : at?.name || "" }); return out.problem ? out : out.world; })) setDone(goods.drug ? `Bought: ${goods.name}.` : as ? `Bought: ${goods.name}. It's with ${as}'s gear, in Who you are.` : `Bought: ${goods.name}. It's with your equipment on the You screen.`);
  };
  const take = async (drug) => {
    setDone("");
    if (await write((now, at) => { const out = takeOne(now, drug.id, at.date); return out.problem ? out : out.world; })) setDone(`You've taken it: ${drug.name}. It wears off by tomorrow.`);
  };
  const row = (goods) => (
    <Goods key={goods.id} name={goods.name} price={fmt(goodsPrice(world, goods), { pence: true })} sub={goods.per ? `${goods.per} ${goods.unit}` : goods.unit || ""}>
      <Act label={`Buy ${goods.name}`} tone={behind ? "#7f1d1d" : "#b45309"} disabled={busy || (at && !behind ? !canPayIn({ bank: fortune, cash }, goodsPrice(world, goods)) : funds === null || funds < goodsPrice(world, goods))} onClick={() => void buy(goods)}>Buy</Act>
    </Goods>
  );
  return (
    <>
      <AppBar title={behind ? "Black market" : at ? <span data-no-translate>{at.name}</span> : "Shop"} back={behind ? "Shop" : ""} onHome={behind ? () => turn(false) : onHome}
        actions={behind || at ? null : <button type="button" className="oh-tap" onClick={() => turn(true)} style={{ alignItems: "center", background: "none", border: "none", color: INK_SOFT, cursor: "pointer", display: "inline-flex", fontFamily: "inherit", fontSize: "0.78rem", gap: "0.25rem", padding: "0.3rem 0" }}><Lock />Black market</button>} />
      {!behind && <Tabs at={shelf} onPick={(key) => { setShelf(key); setDone(""); setError(""); }} tabs={shelves} />}
      <div role="status" style={{ color: INK_SOFT, fontSize: "0.75rem", lineHeight: 1.4, padding: "0.45rem 0.95rem" }}>
        {inCash && <b style={{ color: INK }}>Cash only. </b>}
        {done || (inCash ? <><span data-no-translate>{as || "You"}</span>{as ? " has " : " have "}<span data-no-translate>{fmt(cash)}</span> in cash.</> : at && shelf !== "gifts" && cash > 0 ? <><span data-no-translate>{as || "You"}</span>{as ? " has " : " have "}<span data-no-translate>{fortune === null ? "—" : fmt(fortune)}</span> in the bank and <span data-no-translate>{fmt(cash)}</span> in cash.</> : as ? <><span data-no-translate>{as}</span> has <span data-no-translate>{fmt(fortune)}</span>.</> : <>You have <span data-no-translate>{fortune === null ? "—" : fmt(fortune)}</span>.</>)}
        <Problem>{error}</Problem>
        {inCash && purse?.bank > 0 && !taking && <div style={{ marginTop: "0.4rem" }}><Act tone="#0f766e" onClick={() => setTaking(true)}>Take out cash</Act></div>}
      </div>
      {behind && taking && <TakeCash purse={purse} fmt={fmt} onDone={() => setTaking(false)} />}
      <Scroll key={behind ? "behind" : shelf}>
        {!behind && shelf !== "gifts" && SHOP.filter((goods) => goods.shelf === shelf).map(row)}
        {!behind && shelf === "gifts" && GIFTS.map((gift) => <Goods key={gift.item} name={gift.item} price={fmt(gift.price)}><Act label={`Send ${gift.item} to someone`} tone="#be185d" onClick={() => onGift(gift.item)}>Send it</Act></Goods>)}
        {behind && (
          <>
            {(have.length > 0 || on.length > 0) && (
              <Section title="What you have">
                {on.map((drug) => <p key={`on-${drug.id}`} style={{ color: INK_SOFT, fontSize: "0.78rem", lineHeight: 1.45, margin: 0, padding: "0.2rem 0.95rem 0.4rem" }}><b>{drug.name}</b>: <span>{drug.feel}</span>. Till tomorrow.</p>)}
                {have.map(({ drug, item }) => (
                  <React.Fragment key={drug.id}>
                    <Goods name={drug.name} price={`× ${item.quantity}`}>
                      {drug.feel && <Act label={`Offer ${drug.name} to someone`} quiet onClick={() => setOffering(offering === drug.id ? "" : drug.id)}>Offer</Act>}
                      {drug.feel && <Act label={`Take ${drug.name}`} tone="#b45309" disabled={busy} onClick={() => void take(drug)}>Take it</Act>}
                    </Goods>
                    {offering === drug.id && <Offer drug={drug} people={people} onSend={onOffer} onDone={() => setOffering("")} />}
                  </React.Fragment>
                ))}
              </Section>
            )}
            <Section title="Drugs">{BLACK_MARKET.filter((goods) => goods.shelf === "drugs").map(row)}</Section>
            <Section title="The rest">{BLACK_MARKET.filter((goods) => goods.shelf === "rest").map(row)}</Section>
          </>
        )}
      </Scroll>
    </>
  );
};
