/*! Open Historia — the tabs of the scene screen © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// One panel in view at a time, every one of them kept, so that what is half written in one is there when he comes back to it. The arrow keys, Home and End
// go from tab to tab. `tabs`: [[key, label, panel]]; `at`: which is in view.
import React from "react";

export const Tabs = ({ label, tabs, at, set }) => {
  const row = React.useRef(null);
  const go = (event) => {
    const now = tabs.findIndex(([key]) => key === at), next = { ArrowRight: now + 1, ArrowLeft: now - 1, Home: 0, End: tabs.length - 1 }[event.key];
    if (next === undefined) return;
    event.preventDefault();
    const to = (next + tabs.length) % tabs.length;
    set(tabs[to][0]); row.current?.children[to]?.focus();
  };
  return <>
    <div ref={row} className="oh-night-tabs" role="tablist" aria-label={label} onKeyDown={go}>
      {tabs.map(([key, name]) => <button type="button" key={key} role="tab" id={`oh-night-tab-${key}`} aria-controls={`oh-night-panel-${key}`} aria-selected={key === at} tabIndex={key === at ? 0 : -1} className={key === at ? "on" : undefined} onClick={() => set(key)}>{name}</button>)}</div>
    {tabs.map(([key, , panel]) => <div key={key} className="oh-night-panel" role="tabpanel" id={`oh-night-panel-${key}`} aria-labelledby={`oh-night-tab-${key}`} tabIndex={0} hidden={key !== at}>{panel}</div>)}
  </>;
};
