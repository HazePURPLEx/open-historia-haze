/*! Open Historia — the face of somebody who matters in space © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The photo he put there himself first (GameUI/people/FacePhoto.jsx), then the one the game draws (faceDrawn.js), and their initials while there is neither.
import React from "react";
import { usePhoto } from "../../../runtime/personPhotos.js";
import { drawnAge, familyFrom } from "../../../runtime/space/age/officers.js";
import { useDrawnFace } from "./faceDrawn.js";

export function PersonFace({ one, date, big = false }) {
  const photo = usePhoto(one.name), face = useDrawnFace({ name: one.name, who: one.who, age: drawnAge(one.born, date), from: familyFrom(one.name) }, !photo), src = photo || face;
  return <span className="oh-aloft-face" data-big={big ? "" : undefined} aria-hidden="true">{src ? <img alt="" src={src} draggable={false} /> : one.name.split(" ").map((word) => word[0]).join("")}</span>;
}
