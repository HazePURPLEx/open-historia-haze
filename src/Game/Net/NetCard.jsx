/*! Open Historia — the card at the right of the Net: a country he pressed, or his own network © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import React from "react";
import { CountryPart } from "./CountryPart.jsx";
import { YourNetwork } from "./YourNetwork.jsx";
import "./country.css";

// `country`: the one he pressed, "" for none. `neighbours`: the countries it borders, which only the map knows. `seen`: whom his cameras see. `frame`: a ref to the card, for the
// map to keep clear of it. `onOpen(country)`: he goes to one from his own network's card, where it has
// caught him (Caught.jsx). `onPlace(then)`: he presses a town on the map for something of his (YourNetwork.jsx).
export function NetCard({ country = "", neighbours, names, seen, frame, onClose, onOpen, onPlace }) {
  return <aside className="oh-flat-card oh-net-card" ref={frame} aria-live="polite">
    {country ? <CountryPart key={country} country={country} neighbours={neighbours} names={names} seen={seen} onClose={onClose} /> : <YourNetwork onPlace={onPlace} onOpen={onOpen} />}
  </aside>;
}
