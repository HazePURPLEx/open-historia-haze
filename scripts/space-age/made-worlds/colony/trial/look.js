/*! Open Historia — the trial of a colony one walks in: how somebody of it is dressed, for their light double © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import { suited } from "../../../../../src/Game/Space/human/suits.js";
import { newcomer } from "../../../../../src/SceneMaker/js/people/newcomer.js";
import { WHO } from "./settlers.js";

export const dressed = async ({ nth, drawn }) => (WHO[nth] ? newcomer(drawn, WHO[nth].name, { age: WHO[nth].age }) : suited({ drawn, name: drawn === "her" ? "Eva Lindqvist" : "Omar Bell", age: 35 }, "/", { role: "worker", dust: "#b0623a" }));
