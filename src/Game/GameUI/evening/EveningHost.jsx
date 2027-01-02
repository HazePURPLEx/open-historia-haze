/*! Open Historia — shows the evening that was asked for © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import React, { useEffect, useState } from "react";
import { findPerson } from "../../../runtime/circle.js";
import { useMade } from "../../../runtime/makerKeep.js";
import { beginsAt, closeness, goesHome } from "../../../runtime/talk/evening.js";
import { useRuntimeState } from "../../../runtime/useRuntimeState.js";
import { trulyLives } from "../../../runtime/inPower/leaders.js";
import { drawnAs, drawnOnCard } from "../../../runtime/lookAlone.js";
import { drawnAs as namedAs, isLocalName } from "../../../runtime/space/age/locals.js";
import { Evening } from "./Evening.jsx";
import { EVENING_ASKED, takeEvening } from "./eveningOpen.js";

export default function EveningHost() {
  const [asked, setAsked] = useState(null), world = useRuntimeState("world", (value) => value), made = useMade("people");
  // (One asked for before this was loaded is waiting.)
  useEffect(() => { const take = () => { const next = takeEvening(); if (next) setAsked(next); }; take(); window.addEventListener(EVENING_ASKED, take); return () => window.removeEventListener(EVENING_ASKED, take); }, []);
  if (!asked || !world) return null;
  const name = asked.with, card = findPerson(world.circle, name, { loose: false }), hers = closeness(world, name) === 3 || goesHome(world, name);
  // (Where nothing says whether they are a woman or a man, "", the evening asks once. Whoever truly lives is not drawn at all.)
  const drawn = asked.drawn || drawnAs(made, name, { hers }) || drawnOnCard(world, name) || trulyLives(world, name)?.who || (isLocalName(name) || trulyLives(world, name) ? namedAs(name) : "");
  return <Evening key={`${name}:${asked.plan}:${asked.at}:${asked.place}`} name={name} role={card?.role || card?.title || ""} drawn={drawn} at={asked.at || beginsAt(world, name)} place={asked.place} label={asked.place} along={asked.along} plan={asked.plan} form={asked.form} there={asked.there} onClose={() => setAsked(null)} />;
}
