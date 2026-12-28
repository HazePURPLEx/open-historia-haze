/*! Open Historia — a picture of one of a people he has met, at home © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// public/space-age/<id>.webp. On their own page (PeopleCard.jsx), and on the card after the skip in which they came (HappenedPicture.jsx). The young peoples on theirs (life/YoungCard.jsx).
import React from "react";
import "./others.css";

export const PeoplePicture = ({ id }) => <img className="oh-people-picture" src={`${import.meta.env?.BASE_URL || "/"}space-age/${id}.webp`} width="960" height="550" alt="" />;
