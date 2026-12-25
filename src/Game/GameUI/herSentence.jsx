/*! Open Historia — the one sentence she knows him by © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// For a woman from his past lives who does not know him yet, on her page in People and on the Mirrors' own (runtime/mirrors.js herSentence):
// what it is, and a press that puts it in a text to her, for him to send.
import React from "react";
import { openTextsWith } from "./personOpen.js";

export const HerSentence = ({ name, sentence, role = "", look = {}, button = undefined }) => (sentence ? (
  <div>
    <p style={{ margin: 0, ...look }}>Text her this and she knows it's you, sure or not:</p>
    <p data-no-translate style={{ fontWeight: 700, margin: "0.3rem 0 0.55rem", ...look }}>{`\u201c${sentence}\u201d`}</p>
    <button type="button" className={button ? undefined : "oh-tap"} style={button} onClick={() => openTextsWith({ name, role, draft: sentence })}>Put it in a text</button>
  </div>
) : null);
