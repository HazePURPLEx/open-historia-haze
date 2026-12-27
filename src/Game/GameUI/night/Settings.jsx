/*! Open Historia — what stays set from one beat to the next © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// His powers with a setting, how strong each one's drive is, and what they use, on the scene screen: each kept at once, and told to the next beat.
import React from "react";
import { useRuntimeState } from "../../../runtime/useRuntimeState.js";
import { powerReadiness, scenePowers, settingsOf, withPowerSetting } from "../../../runtime/character.js";
import { onBirthControl, withBirthControl } from "../../../runtime/expecting.js";
import { mutateWorldState } from "../../../runtime/gameState.js";
import { LIBIDO_STEPS, libidoOf, libidoStep, withLibido, withoutLibido } from "../../../runtime/sceneDrive.js";

const selectCharacter = (world) => world?.character ?? null;
const keep = (change) => mutateWorldState(change).catch((failure) => console.warn("[scene] that could not be set:", failure?.message || failure));

// A power that is only on or off is a switch: [off, on] as its own card writes them, or nothing where it has more settings than those.
const switchOf = (words) => {
  const [off, on] = ["off", "on"].map((key) => words.find((word) => word.toLowerCase() === key));
  return words.length === 2 && off && on ? [off, on] : [];
};
// His powers with a setting (runtime/character.js settingsOf), changed here at any time: the next beat is told of it, and
// it stays set for the next night ("a toggle during sex", HazePURPLEx, 2026-12-16).
export const ScenePowers = ({ busy }) => {
  const stored = useRuntimeState("world", selectCharacter), date = useRuntimeState("game", (game) => String(game?.gameDate ?? ""));
  const powers = React.useMemo(() => scenePowers(stored), [stored]);
  if (!powers.length) return null;
  const choose = (power, word) => void keep((world) => ({ ...world, character: withPowerSetting(world.character, power.id, word) }));
  return (
    <section aria-label="Your powers"><h2>Your powers</h2><div className="oh-night-powers">
      {powers.map((power) => {
        const ready = powerReadiness(power, date), words = settingsOf(power), [off, on] = switchOf(words), isOn = power.setting === on;
        return <div className="oh-night-power" key={power.id} data-oh-power={power.name}><span data-no-translate>{power.name}{ready && !ready.ready ? <small>{`Not ready until ${ready.from || "later"}`}</small> : null}</span>
          {on ? <button type="button" role="switch" className="oh-night-switch" aria-checked={isOn} aria-label={power.name} disabled={Boolean(busy)} onClick={() => choose(power, isOn ? off : on)}><i aria-hidden="true" /></button>
            : <select aria-label={power.name} value={power.setting} disabled={Boolean(busy)} onChange={(event) => choose(power, event.target.value)} data-no-translate>{words.map((word) => <option key={word} value={word}>{word}</option>)}</select>}</div>;
      })}</div>
    </section>
  );
};

const DRIVE_WORDS = { low: "Low", medium: "Medium", high: "High", "very high": "Very high" };
export const DriveRow = ({ label, person, world, busy }) => {
  const { libido, from } = libidoOf(world, person), step = libidoStep(libido);
  const set = (next) => void keep((latest) => (next ? withLibido(latest, person, LIBIDO_STEPS.find(([key]) => key === next)[1]) : withoutLibido(latest, person)));
  return <div className="oh-night-seg" role="group" aria-label={label}><span>{label}</span>
    {LIBIDO_STEPS.map(([key]) => <button type="button" key={key} aria-pressed={step === key} disabled={Boolean(busy)} onClick={() => set(key)}>{DRIVE_WORDS[key]}</button>)}
    {from === "you" ? <button type="button" disabled={Boolean(busy)} onClick={() => set("")}>As written</button> : null}</div>;
};
// A condom is the night's own setting; the pill is hers, on her record, as her page has it: it stays from one night to the next.
export const Protection = ({ household, name, value, set }) => {
  const pill = onBirthControl(household, name), onPill = (on) => void keep((world) => ({ ...world, household: withBirthControl(world.household, name, on) }));
  return <div className="oh-night-seg" role="group" aria-label="Protection"><span>Protection</span>
    <button type="button" aria-pressed={value !== "used" && !pill} onClick={() => { set("none"); if (pill) onPill(false); }}>None</button>
    <button type="button" aria-pressed={value === "used"} onClick={() => set(value === "used" ? "none" : "used")}>Condom</button>
    <button type="button" aria-pressed={pill} onClick={() => onPill(!pill)}>Pill</button></div>;
};
