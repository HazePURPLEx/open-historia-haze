/*! Open Historia — the family tree © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// "we need a family tree system i think?" (HazePURPLEx, 2026-12-28; his yes to its pictures, the same day). His family over the generations, and
// anybody else's as far as the game knows it: who is whose from family/tree.js, where everybody stands from family/layout.js. Pressed, somebody is on
// the panel beside it. A long line is drawn along the one he follows, and the others are a button each. Nothing on it is sent to the AI. The one
// thing that changes the game from here is who goes on for him (Heirs.jsx).
import React, { useLayoutEffect, useMemo, useRef, useState } from "react";
import { formatGameDateReadable, isGameDate } from "../../../runtime/gameDates.js";
import { LYING, placed } from "../../../runtime/family/layout.js";
import { YOU, childKind, childrenIn, familyOf, isToYou, lineTo, otherFamilies, parentsIn, partnersIn, wholeFamily, yearsSaid } from "../../../runtime/family/tree.js";
import { mixedSaid, racesOf, traitsOf } from "../../../runtime/family/bornLook.js";
import { useMade } from "../../../runtime/makerKeep.js";
import { saidSex } from "../../../runtime/expectingRecords.js";
import { OneWindow } from "../window/OneWindow.jsx";
import { useOwnRaces } from "../raceTag.jsx";
import { OwnFaceOr, PhotoOr } from "./FacePhoto.jsx";
import { Heirs } from "./Heirs.jsx";
import { Nature } from "./Nature.jsx";
import { initials } from "./PersonPage.jsx";
import { fold, officesOf } from "./model.js";
import "./family.css";

const readable = (date) => (isGameDate(date) ? formatGameDateReadable(date, "D MMMM YYYY") : date);
const year = (date) => String(date || "").replace(/-\d\d-\d\d$/, "");
// What the two of them are, under whoever is beside: "Wife since 2027", "Together 2018 to 2024"; `short`: "Apart since 2024".
const twoSaid = (two, mine, short = false, sex = "") => {
  const since = year(two.since), until = year(two.until);
  if (two.how === "apart" && short && until) return `Apart since ${until}`;
  if (two.how === "apart") return since && until ? `Together ${since} to ${until}` : until ? `Together till ${until}` : "Not together now";
  if (two.how !== "together") return "";
  return mine ? `${sex === "boy" ? (two.wed ? "Husband" : "Boyfriend") : two.wed ? "Wife" : "Girlfriend"}${since ? ` since ${since}` : ""}` : since ? `Together since ${since}` : "Together";
};
const Rounds = ({ one, big = false }) => <span className="ft-face" data-big={big ? "" : undefined} data-dead={one.dead ? "" : undefined} data-coming={one.coming ? "" : undefined} aria-hidden="true">
  {one.coming ? "…" : one.key === YOU ? <OwnFaceOr name={one.name}>{initials(one.name) || "You"}</OwnFaceOr> : <PhotoOr name={one.name}>{initials(one.name) || "?"}</PhotoOr>}
</span>;
const Named = ({ one }) => (one.coming ? "On the way" : one.name ? <span data-no-translate>{one.name}</span> : one.key === YOU ? "You" : "Not yet named");
const linesOf = (one, card, focus) => {
  const two = card.two ? twoSaid(card.two, card.of === YOU, true, one.sex) : "";
  if (one.coming) return isGameDate(one.coming) ? `Due ${formatGameDateReadable(one.coming, "MMMM YYYY")}` : "";
  return [one.key === YOU ? "You" : "", yearsSaid(one), one.adopted ? "Adopted" : "", one.step === focus ? saidSex(one.sex, "Stepdaughter", "Stepson", "Stepchild") : "", two].filter(Boolean).join(" · ");
};
const HERE = ["", "children", "grandchildren", "great-grandchildren"];
const rowSaid = (far, mine) => (far < 0 ? (mine ? "Your parents" : "Parents") : far === 0 ? (mine ? "You" : "") : far > 3 ? `${far} generations on` : mine ? `Your ${HERE[far]}` : HERE[far][0].toUpperCase() + HERE[far].slice(1));
const countSaid = ({ after, living }) => (after === 1 ? "1 child" : `${after} people, ${living} living`);

// (One of these for each family: `key` where it stands.)
export function FamilyTree({ world, date, player, who = "", pages, onWho, onOpen, onBack, onClose }) {
  const tree = useMemo(() => familyOf(world, date, player), [world, date, player]);
  const focus = (who && tree.key(who)) || YOU, mine = focus === YOU;
  const [chosen, setChosen] = useState(focus), [open, setOpen] = useState([]), [find, setFind] = useState("");
  // (Whose family is asked for by name, and by their key where two have one name.)
  const nameOf = (key) => { const { name } = tree.people.get(key); return tree.key(name) === key ? name : key; };
  const others = useMemo(() => otherFamilies(tree), [tree]), family = useMemo(() => wholeFamily(tree, focus), [tree, focus]);
  // (The page is as wide as the window leaves it.)
  const ground = useRef(null), [room, setRoom] = useState(0);
  useLayoutEffect(() => {
    const node = ground.current; if (!node) return undefined;
    const measure = () => setRoom(Math.floor(node.clientWidth)); measure();
    const watch = new ResizeObserver(measure); watch.observe(node); return () => watch.disconnect();
  }, []);
  const drawn = useMemo(() => (room ? placed(tree, focus, { room, open }) : null), [tree, focus, room, open]);
  const one = tree.people.get(chosen) || tree.people.get(focus);
  const show = (key) => {
    const next = tree.people.get(key); if (!next) return;
    setFind("");
    const line = lineTo(tree, key, focus);
    if (line) { setOpen(line.slice(1)); setChosen(key); } else if (family.has(key)) setChosen(key); else onWho(key === YOU ? "" : nameOf(key));
  };
  const press = (card) => { if (card.open) setOpen(open.slice(0, open.indexOf(card.key))); else setOpen(lineTo(tree, card.key, focus)?.slice(1) || []); setChosen(card.key); };
  const typed = fold(find), found = typed ? [...tree.people.values()].filter((each) => each.name && fold(each.name).includes(typed)).slice(0, 8) : [];
  const generations = drawn ? new Set(drawn.rows.map((row) => row.far)).size : 0, name = mine ? "Family tree" : `${tree.people.get(focus).name}'s family`;
  return <OneWindow name={name} className="oh-people-screen ft-screen" place="family-tree" page={`tree:${focus}`} spot={{ screen: "people", tab: "tree", name: mine ? "" : tree.people.get(focus).name }} said={name} up={mine ? { said: "Home and family", go: onBack } : { said: "Family tree", go: () => onWho("") }} onClose={onClose}
    beside={<>
      <span className="ft-sub"><span data-no-translate>{readable(date)}</span> · <span data-no-translate>{family.size}</span> {family.size === 1 ? "person" : "people"}</span>
      <div className="oh-win-top" role="group" aria-label="Whose family">
        <button type="button" aria-pressed={mine} onClick={() => (mine ? show(YOU) : onWho(""))}>Your family</button>
        {others.length > 0 && <select aria-label="Another family" value={mine ? "" : others.some((each) => each.key === focus) ? focus : ""} onChange={(event) => { const next = tree.people.get(event.target.value); if (next) onWho(nameOf(next.key)); }}><option value="">Another family</option>{others.map((each) => <option key={each.key} value={each.key} data-no-translate="">{each.name}</option>)}</select>}
      </div>
      <div className="ft-find"><input type="search" aria-label="Find somebody" placeholder="Find somebody" autoComplete="off" value={find} onChange={(event) => setFind(event.target.value)} />
        {typed && <div className="ft-found">{found.map((each) => <button type="button" key={each.key} onClick={() => show(each.key)}><span data-no-translate>{each.name}</span><em>{isToYou(tree, each.key)}</em></button>)}{!found.length && <p>Nobody by that name.</p>}</div>}
      </div>
    </>}>
    <div className="ft-body">
      <div className="ft-scroll">
        <div className="ft-rows" aria-hidden="true">{drawn?.rows.map((row) => <span key={`${row.far}:${row.y}`} style={{ top: row.y }}>{rowSaid(row.far, mine)}</span>)}</div>
        <div className="ft-tree" ref={ground} style={{ height: drawn?.high || 0 }}>
          {drawn && <>
            <svg width={room} height={drawn.high} aria-hidden="true">{drawn.lines.map((line, index) => <path key={index} d={line.d} data-kind={line.kind} />)}</svg>
            {drawn.cards.map((card, index) => {
              const each = tree.people.get(card.key), said = linesOf(each, card, focus), upright = drawn.upright;
              return <React.Fragment key={`${card.key}:${index}`}>
                <button type="button" className={upright ? "ft-up" : "ft-lie"} aria-pressed={card.key === one.key} data-love={card.love ? "" : undefined} data-dead={each.dead ? "" : undefined} data-you={each.key === YOU ? "" : undefined} data-oh-tree={each.name}
                  style={upright ? { left: card.x - drawn.column / 2, top: card.y, width: drawn.column } : { left: card.x, top: card.y, width: Math.min(LYING.wide, room) }} onClick={() => setChosen(card.key)}>
                  <Rounds one={each} /><span className="ft-words"><b><Named one={each} /></b>{said && <em>{said}</em>}{each.does && <i data-no-translate>{each.does}</i>}</span>
                </button>
                {card.after > 0 && <button type="button" className="ft-more" aria-expanded={card.open} style={{ left: card.x + LYING.wide / 2, top: card.y + LYING.high - 4 }} onClick={() => press(card)}><span aria-hidden="true">{card.open ? "▾ " : "▸ "}</span>{countSaid(card)}</button>}
              </React.Fragment>;
            })}
          </>}
          {generations === 1 && drawn?.cards.length === 1 && <p className="ft-none">{mine ? "Nobody of your family is on your records yet. They show up here as they come into your story." : "The game knows nobody else of this family."}</p>}
        </div>
      </div>
      <Beside tree={tree} one={one} family={family} mine={mine} world={world} date={date} player={player} page={one.key !== YOU && pages.has(fold(one.name))} show={show} onOpen={onOpen} onWho={one.key !== focus && !one.coming && one.name ? () => onWho(one.key === YOU ? "" : nameOf(one.key)) : null} />
      <div className="ft-legend">{[["together", "Together"], ["apart", "Apart"], ["child", "Child"], ["adopted", "Adopted"], ...(drawn?.lines.some((line) => line.kind === "step") ? [["step", "Stepchild"]] : [])].map(([kind, label]) => <span key={kind}><svg width="34" height="8" aria-hidden="true"><path d="M0 4H34" data-kind={kind} /></svg>{label}</span>)}<span><i aria-hidden="true" />Passed away</span></div>
    </div>
  </OneWindow>;
}

const Who = ({ tree, keys, show, most = 12 }) => <>{keys.slice(0, most).map((key) => <span className="ft-one" key={key}><button type="button" className="oh-link" onClick={() => show(key)}><Named one={tree.people.get(key)} /></button></span>)}{keys.length > most && <span className="ft-one"><span>and</span> <span data-no-translate>{keys.length - most}</span> <span>more</span></span>}</>;
const Line = ({ label, children }) => <div className="pol-line"><span>{label}</span><b>{children}</b></div>;
// Whoever is chosen: who they are to him, what is known of their family, and the way to their page.
function Beside({ tree, one, family, mine, world, date, player, page, show, onOpen, onWho }) {
  const parents = parentsIn(tree, one.key), kids = childrenIn(tree, one.key), two = partnersIn(tree, one.key), line = lineTo(tree, one.key), tie = isToYou(tree, one.key);
  const beside = [...new Set(parents.flatMap((parent) => childrenIn(tree, parent)))].filter((key) => key !== one.key), lately = [...(one.card?.deeds || [])].slice(-3).reverse(), record = one.record || {};
  const parentSaid = (key) => (one.step === key ? saidSex(tree.people.get(key).sex, "Stepmother", "Stepfather", "Stepparent") : ({ girl: "Mother", boy: "Father" })[tree.people.get(key).sex] || (tree.people.get(key).key === YOU ? "Father" : "Parent"));
  const made = useMade("people"), own = useOwnRaces(), looks = useMemo(() => (one.dead ? "" : traitsOf(world, date, made, one.key)), [world, date, made, one]), races = useMemo(() => racesOf(tree, one.key, own), [tree, one, own]);
  const facts = one.born || one.died || parents.length || kids.length || two.length || record.raisedBy;
  return <aside className="ft-side" aria-label={one.name || "On the way"}>
    <article className="ohc-card ft-hero"><Rounds one={one} big /><h3><Named one={one} /></h3>{tie && <p className="ft-tie">{tie}</p>}{one.does && <p data-no-translate>{one.does}</p>}
      {(page || onWho || one.key === YOU) && <div className="oh-person-press">{page && <button type="button" data-strong onClick={() => onOpen(one.name)}>Open their page</button>}{onWho && <button type="button" onClick={onWho}>{one.key === YOU ? "See your family" : "See their family"}</button>}</div>}
      {!one.coming && (one.name || one.key === YOU) && <Nature key={one.key} world={world} who={one.key} date={date} player={player} />}
    </article>
    {mine && !one.coming && <Heirs key={`heir:${one.key}`} world={world} date={date} player={player} who={one.key} you={YOU} show={show} />}
    {line?.length > 2 && <article className="ohc-card"><small>From you to them</small><p className="ft-line">{line.map((key, at) => <React.Fragment key={key}>{at ? " › " : ""}<button type="button" className="oh-link" onClick={() => show(key)}>{key === YOU ? "You" : <Named one={tree.people.get(key)} />}</button></React.Fragment>)}</p></article>}
    {facts && <article className="ohc-card"><small>Family</small>
      {one.born && one.known && <Line label="Born"><span data-no-translate>{readable(one.born)}</span></Line>}
      {one.died && <Line label="Died"><span data-no-translate>{readable(one.died)}</span></Line>}
      {parents.map((key) => <Line key={key} label={parentSaid(key)}><Who tree={tree} keys={[key]} show={show} /></Line>)}
      {looks && <Line label="Looks"><span data-no-translate>{looks}</span></Line>}
      {!one.coming && races.some((race) => race.id !== "human") && <Line label="Race"><span data-no-translate>{mixedSaid(races) || races[0].name}</span></Line>}
      {record.raisedBy && <Line label="Raised by"><span data-no-translate>{record.raisedBy}</span></Line>}
      {two.map((each) => <Line key={each.with} label={each.how === "together" ? "With" : each.how === "apart" ? "Was with" : "Has a child with"}><Who tree={tree} keys={[each.with]} show={show} />{each.how && twoSaid(each, one.key === YOU) !== "Together" && <em>{twoSaid(each, one.key === YOU, false, tree.people.get(each.with)?.sex)}</em>}</Line>)}
      {beside.length > 0 && <Line label="Brothers and sisters"><Who tree={tree} keys={beside} show={show} /></Line>}
      {[["Children", (kid) => childKind(tree, kid, one.key) !== "step"], ["Stepchildren", (kid) => childKind(tree, kid, one.key) === "step"]].map(([label, theirs]) => [label, kids.filter(theirs)]).map(([label, keys]) => keys.length > 0 && <Line key={label} label={label}><Who tree={tree} keys={keys} show={show} /></Line>)}
    </article>}
    {lately.length > 0 && <article className="ohc-card"><small>Lately</small>{lately.map((deed, at) => <div className="oh-person-lately" key={at} data-no-translate><time>{isGameDate(deed.date) ? formatGameDateReadable(deed.date, "MMM YYYY") : ""}</time><span>{deed.text}</span></div>)}</article>}
    {mine && one.key === YOU && <Today tree={tree} family={family} world={world} date={date} show={show} />}
    {one.key === YOU && tree.also.length > 0 && <article className="ohc-card"><small>Also of your family</small>{tree.also.map((key) => <Line key={key} label={isToYou(tree, key).replace(/^His /, "Your ")}><Who tree={tree} keys={[key]} show={show} /></Line>)}</article>}
  </aside>;
}
// Who of his family holds an office or leads something, and how many are living.
function Today({ tree, family, world, date, show }) {
  const offices = useMemo(() => officesOf(world, date), [world, date]), living = [...family].map((key) => tree.people.get(key)).filter((one) => !one.dead && !one.coming && one.key !== YOU);
  const posts = living.map((one) => ({ one, office: offices.get(fold(one.name)) })).map(({ one, office }) => ({ one, said: office ? `${office.role}, ${office.country}` : one.card ? one.does : "" })).filter(({ said }) => said).slice(0, 8);
  if (!living.length) return null;
  return <article className="ohc-card"><small>In your family today</small>{posts.map(({ one, said }) => <div className="pol-line" key={one.key}><span data-no-translate>{said}</span><b><Who tree={tree} keys={[one.key]} show={show} /></b></div>)}<p><span data-no-translate>{living.length}</span> living</p></article>;
}
export default FamilyTree;
