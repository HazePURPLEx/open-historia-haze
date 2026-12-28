/*! Open Historia — the button that folds the card at the right of the map, and the strip it leaves © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import React from "react";
import { setFolded } from "./folded.js";
import "./fold.css";

export const FoldButton = () => <button type="button" className="oh-fold" aria-label="Fold away" title="Fold away" onClick={() => setFolded(true)}><i aria-hidden="true" /></button>;
// `name`: what the card is about. `translate`: whether that is one of the game's own words, and not a place's name.
export const FoldedStrip = ({ name, translate = false }) => <button type="button" className="oh-fold-strip" aria-expanded={false} title="Open" onClick={() => setFolded(false)}><b data-no-translate={translate ? undefined : ""}>{name}</b><span aria-hidden="true">▾</span></button>;
