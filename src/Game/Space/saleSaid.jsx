/*! Open Historia — what one sale of his from space brings, in words © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The same on the list of everything he sells (Sales.jsx) and on the card of the country that buys it (CountriesPage.jsx).
import React from "react";
import { comes, fromColonies } from "../../runtime/space/age/aloft.js";
import { saleMonth } from "../../runtime/space/age/sales.js";
import { daySaid, moneySaid } from "./spaceView.js";

export const saleSaid = (world, one, date) => (!one.country ? "Nobody has it now" : one.what === "power" ? (one.on > date ? <>Ready on <span data-no-translate="">{daySaid(one.on)}</span></> : `${moneySaid(saleMonth(world, one, date))} a month`) : comes(world, one.what, date) ? (one.what === "medicine" || fromColonies(world, date).metal ? "From your colonies" : "From your Freighters") : one.what === "medicine" ? "Nothing yet: it takes a laboratory in a colony, and a Freighter that trades with the Earth" : "Nothing yet: no Freighters bring any");
