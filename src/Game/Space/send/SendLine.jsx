/*! Open Historia — the line at the top of the map while he has something picked to send: press where it is to go with the right button © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// `bare`: its name stands over it already, on its own card.
// `its`: what a press where he points would do (movers.js, `sees`), or null where he points at nothing.
import React from "react";
import { useTime } from "../../Live/clock.js";
import { daySaid, spanSaid } from "../spaceView.js";

export function SendLine({ mover, its, error = "", bare = false }) {
  const { runs } = useTime(), own = mover.kind === "own", name = own ? <b>Your ship</b> : <b data-no-translate="">{mover.name}</b>;
  if (error && !its) return <p role="alert">{error}</p>;
  if (!its && mover.going && !runs) return <p>{name} <span>is on its way to</span> <b>{mover.going}</b>. <span>Time is paused: press play and it flies</span></p>;
  // (His own ship's card says where it leaves for, and when: here only what it waits for.)
  if (!its && mover.leaves && bare && own) return runs ? null : <p>Time is paused: press play and it sets off</p>;
  if (!its && mover.leaves && (bare || !runs)) return <p>{name} <span>leaves for</span> <b>{mover.leaves.to}</b> <span>on</span> <b data-no-translate="">{daySaid(mover.leaves.on)}</b>{!runs && <>. <span>Time is paused: press play and it sets off</span></>}</p>;
  if (!its) return bare ? <p>Right-click where it should go</p> : <p>{name}: <span>right-click where it should go</span></p>;
  if (its.state === "no") return bare ? <p>{its.problem}</p> : <p>{name}: <span>{its.problem}</span></p>;
  if (its.state === "there") return <p>{name} <span>is there already</span></p>;
  if (its.state === "told") return <p>{name} <span>is on its way there</span></p>;
  return <p>{name} <span>to</span> <b>{its.name}</b>: {its.days > 0 ? <><span>there on</span> <b data-no-translate="">{daySaid(its.due)}</b>, <span>{`in ${spanSaid(its.days)}`}</span></> : <span>there today</span>}{its.first && <>. <span>It calls at</span> <b>{its.first}</b> <span>first</span></>}{its.note && <>. <span>{its.note}</span></>}</p>;
}
