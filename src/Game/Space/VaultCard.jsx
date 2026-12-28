/*! Open Historia — the Vault, on the Moon's page: its door, and what opens it © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// For him alone: nobody else in the game has a word of it (runtime/space/age/vault.js). Before he has been there it says where it is and what it takes;
// there, the door; and from then on, what it gave him.
import React, { useId, useState } from "react";
import { reduceMotionEnabled } from "../../runtime/mapSettings.js";
import { atVault, GIVES, vaultKeyOf, vaultOf, withVaultOpen } from "../../runtime/space/age/vault.js";
import { daySaid } from "./spaceView.js";
import "./vault.css";

// The door in the hillside, shut or open. Flat shapes only.
export function VaultDoor({ open, moves = false }) {
  const way = `oh-vault-${useId().replace(/[^\w-]/g, "")}`;
  return <svg className="oh-vault" data-open={open ? "" : undefined} data-moves={moves ? "" : undefined} viewBox="0 0 360 170" role="img" aria-label={open ? "The Vault, open" : "The Vault's door, shut"}>
    <rect width="360" height="170" fill="#07080a" />
    {[[24, 20], [66, 44], [118, 14], [214, 26], [262, 12], [330, 38], [300, 64], [44, 74]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="1.1" fill="#cfd4d9" />)}
    <path d="M0 112 Q60 78 110 58 Q180 34 250 58 Q302 80 360 104 V170 H0 Z" fill="#6f7276" /><path d="M0 132 Q90 108 180 118 T360 126 V170 H0 Z" fill="#85888c" />
    <path d="M108 150 V104 Q108 66 180 66 Q252 66 252 104 V150 Z" fill="#3b3f44" />
    <path d="M122 150 V106 Q122 78 180 78 Q238 78 238 106 V150 Z" fill="#d6a54b" /><path d="M150 150 V112 Q150 96 180 96 Q210 96 210 112 V150 Z" fill="#fff0c9" />
    <clipPath id={way}><path d="M122 150 V106 Q122 78 180 78 Q238 78 238 106 V150 Z" /></clipPath>
    <g clipPath={`url(#${way})`}>
      <g className="oh-vault-left"><rect x="120" y="74" width="60" height="78" fill="#1c2024" /><path d="M132 90 H170 M132 108 H170 M132 126 H170" stroke="#4a5057" strokeWidth="2" /></g>
      <g className="oh-vault-right"><rect x="180" y="74" width="60" height="78" fill="#1c2024" /><path d="M190 90 H228 M190 108 H228 M190 126 H228" stroke="#4a5057" strokeWidth="2" /></g>
      <g className="oh-vault-ring"><circle cx="180" cy="116" r="15" fill="#1c2024" stroke="#d6a54b" strokeWidth="3.5" /><circle cx="180" cy="116" r="6" fill="#07080a" /></g>
    </g>
    <path d="M96 150 H264 L282 170 H78 Z" fill="#5d6064" />
    {open && <path d="M124 150 H236 L262 170 H98 Z" fill="#c69b4c" />}
    <circle cx="62" cy="140" r="9" fill="#74777b" /><circle cx="306" cy="146" r="13" fill="#74777b" />
  </svg>;
}

export function VaultCard({ world, when, said }) {
  const { date } = when, vault = vaultOf(world), [now, setNow] = useState(false);
  if (!vault) return null;
  const has = Boolean(vaultKeyOf(world)), here = atVault(world, date);
  return <article className="oh-vault-card">
    <small>Only you know of it</small>
    <h3>The Vault</h3>
    <VaultDoor open={Boolean(vault.opened)} moves={now && !reduceMotionEnabled()} />
    {vault.opened ? <>
      <div className="oh-space-line"><span>You opened it on</span><b data-no-translate="">{daySaid(vault.opened)}</b></div>
      <p>It gave you {GIVES.join(" and ")}, the way to faster than light. Warp One is next, and you find it yourself. It holds a star too, and you know which one it is.</p>
    </> : <>
      <p className="oh-space-says">{here ? (has ? "You stand at the door, and your ring is warm." : "You stand at the door. It stays shut.") : "Under Reiner Gamma, the pale swirl nobody on the Earth can explain."}</p>
      <div className="oh-space-line"><span>You, there yourself</span><b>{here ? "Yes" : "Not yet"}</b></div>
      <div className="oh-space-line"><span data-no-translate="">{vault.key}</span><b>{has ? "You have it" : "Not yet"}</b></div>
      {here && has ? <button type="button" className="oh-space-go" disabled={said.busy} onClick={() => void said.write((was) => withVaultOpen(was, when), () => setNow(true))}>Open it</button>
        : <p>{has ? "Go yourself, and it opens the day you get there." : "Its door opens to that ring alone. It is there whenever you come back."}</p>}
      {said.error && <p role="alert" className="oh-space-no">{said.error}</p>}
    </>}
  </article>;
}
