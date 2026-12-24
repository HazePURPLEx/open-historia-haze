/*! Open Historia — what stays set from one beat to the next © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// His powers with a setting, how strong each one's drive is, and what they use, on the scene screen: each kept at once, and told to the next beat.
import React from "react";
import { useRuntimeState } from "../../../runtime/useRuntimeState.js";
import { normalizeCharacter, powerReadiness, settingsOf, withPowerSetting } from "../../../runtime/character.js";
import { onBirthControl, withBirthControl } from "../../../runtime/expecting.js";
import { mutateWorldState } from "../../../runtime/gameState.js";
import { LIBIDO_STEPS, libidoOf, libidoStep, withLibido, withoutLibido } from "../../../runtime/sceneDrive.js";

const selectCharacter = (world) => world?.character ?? null;
const keep = (change, what) => mutateWorldState(change).catch((failure) => console.warn(`[scene] ${what} could not be set:`, failure?.message || failure));

// His powers with a setting (runtime/character.js settingsOf), changed here at any time: the next beat is told of it, and
// it stays set for the next night ("a toggle during sex", HazePURPLEx, 2026-12-16).
export const ScenePowers = ({ busy }) => {
  const stored = useRuntimeState("world", selectCharacter), date = useRuntimeState("game", (game) => String(game?.gameDate ?? ""));
  const powers = React.useMemo(() => normalizeCharacter(stored).powers.filter((power) => power.settings), [stored]);
  if (!powers.length) return null;
  return (
    <section aria-label="His powers"><h2>His powers</h2>
      {powers.map((power) => {
        const ready = powerReadiness(power, date);
        return <div className="oh-night-seg" key={power.id} data-oh-power={power.name} role="group" aria-label={power.name}><span data-no-translate>{power.name}</span>
          {settingsOf(power).map((word) => <button type="button" key={word} data-no-translate aria-pressed={power.setting === word} disabled={Boolean(busy)} onClick={() => void keep((world) => ({ ...world, character: withPowerSetting(world.character, power.id, word) }), "the power")}>{word}</button>)}
          {ready && !ready.ready ? <small>{`Not ready until ${ready.from || "later"}`}</small> : null}</div>;
      })}
    </section>
  );
};

const DRIVE_WORDS = { low: "Low", medium: "Medium", high: "High", "very high": "Very high" };
export const DriveRow = ({ label, person, world, busy }) => {
  const { libido, from } = libidoOf(world, person), step = libidoStep(libido);
  const set = (next) => void keep((latest) => (next ? withLibido(latest, person, LIBIDO_STEPS.find(([key]) => key === next)[1]) : withoutLibido(latest, person)), "the drive");
  return <div className="oh-night-seg" role="group" aria-label={label}><span>{label}</span>
    {LIBIDO_STEPS.map(([key]) => <button type="button" key={key} aria-pressed={step === key} disabled={Boolean(busy)} onClick={() => set(key)}>{DRIVE_WORDS[key]}</button>)}
    {from === "you" ? <button type="button" disabled={Boolean(busy)} onClick={() => set("")}>As written</button> : null}</div>;
};
// A condom is the night's own setting; the pill is hers, on her record, as her page has it: it stays from one night to the next.
export const Protection = ({ household, name, value, set }) => {
  const pill = onBirthControl(household, name), onPill = (on) => void keep((world) => ({ ...world, household: withBirthControl(world.household, name, on) }), "the pill");
  return <div className="oh-night-seg" role="group" aria-label="Protection"><span>Protection</span>
    <button type="button" aria-pressed={value === "none" && !pill} onClick={() => { set("none"); if (pill) onPill(false); }}>None</button>
    <button type="button" aria-pressed={value === "used"} onClick={() => set(value === "used" ? "none" : "used")}>Condom</button>
    <button type="button" aria-pressed={pill} onClick={() => onPill(!pill)}>Pill</button></div>;
};
