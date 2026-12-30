/*! Open Historia — his Things page, opened while he walks © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The very page the game has (GameUI/wornPanel.jsx), over the walk: the same body, places, bags and outfits, and whatever is moved here is moved there. The
// walk waits behind it. Whose things they are comes from outside: SavedThings.jsx has them from the save.
import React, { useEffect, useRef } from "react";
import { createRoot } from "react-dom/client";
import { WornPanel } from "../../../GameUI/wornPanel.jsx";
import "../../../GameUI/window/window.css";
import "./things.css";

/** `onClose`: back to the walk; `shuts`: the key that does it too, where there is one (whoever puts it here hears that key); `error`: what couldn't be done; the rest is WornPanel's. */
export const ThingsOver = ({ onClose, error = "", shuts = "", ...his }) => {
  const back = useRef(null); useEffect(() => { back.current?.focus({ preventScroll: true }); }, []);
  return (
    <div className="oh-walk-things" role="dialog" aria-modal="true" aria-labelledby="oh-walk-things-name" onKeyDown={(event) => { if (event.key === "Escape") { event.stopPropagation(); onClose(); } }}>
      <div className="oh-win oh-walk-things-page">
        <header><h2 id="oh-walk-things-name">Your equipment</h2><button ref={back} type="button" onClick={onClose}>Back{shuts && <> <kbd>{shuts}</kbd></>}</button></header>
        {error && <p role="alert">{error}</p>}
        <WornPanel {...his} />
      </div>
    </div>
  );
};

/** Opens it in `host`, for a walk that isn't drawn by React. `show`: something has changed. */
export const openThingsOver = (host, props) => { const root = createRoot(host), show = (next) => root.render(<ThingsOver {...next} />); show(props); return { show, shut() { root.unmount(); } }; };
