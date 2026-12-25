/*! Open Historia — her own page on the Character screen © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// "Maybe even a whole panel just for Sophie and her addiction" (HazePURPLEx, 2026-12-17), and then the same for Valeria and
// Seraphina (the Mirrors plan, 2026-12-20). Any of the women from his past lives who cannot do without one thing
// (runtime/mirrorsRecords.js `craves`): how long it has been, what only the two of them know, the words they use in front
// of people, what she puts at his disposal, and where her record has them, the women she picks out, her husband and the
// money she is taking from him. A section her record has nothing for is not shown. Buttons put his words in the Advisor's
// box; the story and the scenes change what stands here.
//
// Flat colours in each one's own: honey for the Paragon's, crimson for the Warlord's, sea green for the Architect's, on
// dark. No gradient, nothing purple.

import React, { useMemo, useState } from "react";
import { togetherWith } from "../../runtime/household.js";
import { HerSentence } from "./herSentence.jsx";
import { cravingOf, mirrorsOf } from "../../runtime/mirrors.js";
import { askAdvisor } from "../../runtime/quickCommands.js";
import { useRuntimeState } from "../../runtime/useRuntimeState.js";

// Each one's colours: her accent, the light text beside it, the dark text on her accent, and her lines at low strength.
const LOOK = {
  paragon: { accent: "#f2b84b", cream: "#fbf3df", ink: "#241703", rgb: "242,184,75", softRgb: "251,243,223" },
  warlord: { accent: "#e5484d", cream: "#f6e9e7", ink: "#2a0b0c", rgb: "229,72,77", softRgb: "246,233,231" },
  architect: { accent: "#2bb5a0", cream: "#e3f4f1", ink: "#04201c", rgb: "43,181,160", softRgb: "227,244,241" },
};
const styleOf = (form) => {
  const look = LOOK[form] || LOOK.paragon;
  const line = `rgba(${look.rgb},0.22)`;
  return {
    look, line,
    soft: { color: `rgba(${look.softRgb},0.66)`, fontSize: "0.92rem", lineHeight: 1.5 },
    card: { background: `rgba(${look.rgb},0.05)`, border: `1px solid ${line}`, borderRadius: "14px", padding: "0.85rem 0.95rem" },
    button: (strong = false) => ({ background: strong ? look.accent : "transparent", border: `1px solid ${look.accent}`, borderRadius: "999px", color: strong ? look.ink : look.cream, cursor: "pointer", fontFamily: "inherit", fontSize: "0.9rem", fontWeight: 700, minHeight: "2rem", padding: "0.3rem 0.95rem" }),
    title: { color: look.cream, fontSize: "0.92rem", fontWeight: 800, marginBottom: "0.35rem" },
  };
};
const HONEY = LOOK.paragon.accent;
const PICK_LABEL = { picked: "She has her eye on her", asked: "Asked", agreed: "She said yes", refused: "She said no", done: "Joined you both" };
const PICK_TONE = { picked: HONEY, asked: "#fde68a", agreed: "#86efac", refused: "rgba(251,243,223,0.5)", done: "#4ade80" };
// How long without, in each one's own manner.
const CRAVING_SAID = {
  paragon: { content: "Content. For now.", "thinking about it": "She is thinking about it.", restless: "Restless. She has crossed her legs twice this meeting.", "can't concentrate": "She can't concentrate on anything else.", "climbing the walls": "Climbing the walls." },
  warlord: { content: "Sated. For now.", "thinking about it": "She is thinking about it.", restless: "Restless. She has put two recruits on the mat this morning.", "can't concentrate": "She can't think about anything else.", "climbing the walls": "Spoiling for it." },
  architect: { content: "Composed. For now.", "thinking about it": "She is thinking about it.", restless: "Restless. She has given every order in the building twice.", "can't concentrate": "She can't concentrate on a single brief.", "climbing the walls": "Waiting for your orders, and not patiently." },
};
// What the gauge is: the Paragon's a jar of honey, the Warlord's a blade, the Architect's a sealed file; fuller the
// longer it has been.
const Gauge = ({ form, share, look, shown }) => {
  const fill = shown ? <rect x="14" y={34 + 0.64 * share} width="62" height={64 - 0.64 * share} rx="6" fill={look.accent} /> : null;
  if (form === "warlord") return (
    <svg viewBox="0 0 90 110" width="86" height="105" aria-hidden="true">
      <path d="M38 6 H52 V24 H38 Z" fill={look.cream} />
      <path d="M26 24 H64 V30 H26 Z" fill={look.cream} />
      <path d="M34 30 H56 V92 L45 104 L34 92 Z" fill={`rgba(${LOOK.warlord.softRgb},0.08)`} stroke={look.cream} strokeWidth="2.5" />
      {shown && <path d={`M36 ${32 + 0.58 * share} H54 V91 L45 101 L36 91 Z`} fill={look.accent} />}
    </svg>
  );
  if (form === "architect") return (
    <svg viewBox="0 0 90 110" width="86" height="105" aria-hidden="true">
      <path d="M12 16 H40 L46 24 H78 V100 H12 Z" fill={`rgba(${LOOK.architect.softRgb},0.08)`} stroke={look.cream} strokeWidth="2.5" />
      <rect x="36" y="52" width="18" height="14" rx="2" fill="none" stroke={look.cream} strokeWidth="2.5" />
      {fill}
    </svg>
  );
  return (
    <svg viewBox="0 0 90 110" width="86" height="105" aria-hidden="true">
      <rect x="22" y="6" width="46" height="13" rx="4" fill={look.cream} />
      <path d="M20 24 H70 Q80 30 80 42 V90 Q80 102 68 102 H22 Q10 102 10 90 V42 Q10 30 20 24 Z" fill="rgba(251,243,223,0.08)" stroke={look.cream} strokeWidth="2.5" />
      {fill}
    </svg>
  );
};

const selectHousehold = (world) => world?.household ?? null;

// `form`: whose page (warlord, architect or paragon); without one, the first of them who has a craving of her own.
export const MirrorTab = ({ form = "", date = "", fmt }) => {
  const household = useRuntimeState("world", selectHousehold);
  const her = useMemo(() => mirrorsOf({ household }).find((mirror) => mirror.craves && (!form || mirror.form === form)), [household, form]);
  const together = useMemo(() => (her ? togetherWith(household, her.name) : null), [household, her]);
  const [told, setTold] = useState(false);
  if (!her) return null;
  const { look, line: LINE, soft, card, button, title } = styleOf(her.form);
  const CREAM = look.cream;
  const said = CRAVING_SAID[her.form] || CRAVING_SAID.paragon;
  const tease = her.code?.[0]?.says;
  const first = her.name.split(" ")[0];
  const known = her.knows === "yes";
  const craving = cravingOf(her, date);
  const given = together?.acts?.find((act) => act.name.toLowerCase() === String(her.feeds || "").toLowerCase())?.count || 0;
  const married = her.husband && !her.husband.left;
  return (
    <div data-oh-mirror-page={her.form} data-oh-sophie={her.form === "paragon" ? "" : undefined} style={{ display: "grid", gap: "0.8rem" }}>
      <section style={{ ...card, alignItems: "center", display: "flex", flexWrap: "wrap", gap: "0.9rem 1.4rem" }} aria-label={her.name}>
        <Gauge form={her.form} share={craving?.share || 0} look={look} shown={Boolean(known && craving)} />
        <div style={{ flex: "1 1 16rem" }}>
          <div data-no-translate style={{ color: CREAM, fontSize: "1.25rem", fontWeight: 800 }}>{her.name}</div>
          <div style={{ color: look.accent, fontSize: "0.98rem", fontWeight: 700 }}>{!known ? (her.knows === "suspects" ? "She is starting to wonder about you." : "She has no idea you are back. Nobody has seen to her in a very long time.") : craving ? said[craving.word] : ""}</div>
          <div style={soft}>{known ? (craving?.days === null ? "You have not given it to her in this life yet." : craving?.days === 0 ? "You saw to her today." : `${craving?.days} ${craving?.days === 1 ? "day" : "days"} since you last saw to her.`) : <span data-no-translate>{her.job}</span>}{known && given > 0 ? ` ${given} ${given === 1 ? "night" : "nights"} of it so far.` : ""}</div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: "0.45rem", marginTop: "0.6rem" }}>
            {known
              ? <><button type="button" style={button(true)} onClick={() => askAdvisor(`SEX > ${her.name}`)}>See to her</button>{tease && <button type="button" style={button()} onClick={() => askAdvisor(`I text ${first}: "${tease}"`)}>Tease her</button>}</>
              : <button type="button" style={button(true)} onClick={() => askAdvisor(`I go to where ${her.name} will be tonight, so that we meet.`)}>Cross her path</button>}
          </div>
        </div>
      </section>

      {/* Each card as tall as it needs, not as its neighbour: the secret stood half empty beside the code (2026-12-20). */}
      <div style={{ alignItems: "start", display: "grid", gap: "0.8rem", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 18rem), 1fr))" }}>
        {!known && her.recognise && <section style={card} aria-label="What she knows you by"><div style={title}>What she knows you by</div><HerSentence name={her.name} sentence={her.recognise} look={soft} button={button(true)} /></section>}
        {her.secret && (
          <section style={card} aria-label="Your secret">
            <div style={title}>Your secret</div>
            {told ? <div data-no-translate style={{ ...soft, whiteSpace: "pre-line" }}>{her.secret}</div> : <div style={soft}>Nobody else alive knows this. Not the other two, not JAX.</div>}
            <button type="button" style={{ ...button(), marginTop: "0.55rem" }} aria-expanded={told} onClick={() => setTold(!told)}>{told ? "Put it away" : "Remember it"}</button>
          </section>
        )}
        {her.code?.length > 0 && (
          <section style={card} aria-label="What you say in front of people">
            <div style={title}>In front of people</div>
            <div style={{ ...soft, marginBottom: "0.4rem" }}>Press one to say it. Only the two of you know what it means.</div>
            {her.code.map((line) => (
              <button key={line.says} type="button" disabled={!known} onClick={() => askAdvisor(`I say to ${first}, where others can hear: "${line.says}"`)} style={{ background: "transparent", border: "none", borderTop: `1px solid ${LINE}`, cursor: known ? "pointer" : "default", display: "block", fontFamily: "inherit", padding: "0.4rem 0", textAlign: "left", width: "100%" }}>
                <span data-no-translate style={{ color: CREAM, display: "block", fontSize: "0.96rem", fontWeight: 700 }}>{`“${line.says}”`}</span>
                <span data-no-translate style={soft}>{line.means}</span>
              </button>
            ))}
          </section>
        )}
        {known && her.offers && (
          <section style={card} aria-label="At your disposal">
            <div style={title}>At your disposal</div>
            <div data-no-translate style={soft}>{her.offers}</div>
            <button type="button" style={{ ...button(), marginTop: "0.55rem" }} onClick={() => askAdvisor(`I ask ${first} what she can do for me.`)}>Ask what she can do</button>
          </section>
        )}
        {her.picks && <section style={card} aria-label="The women she picks">
          <div style={title}>The women she picks</div>
          <div style={soft}>{known ? "She finds them, asks them plainly, and each decides for herself. You return the favour." : "She used to find them for the two of you, as you did for her. Once she knows you, she will again."}</div>
          {(her.picks || []).slice().reverse().map((pick) => (
            <div key={pick.name} style={{ borderTop: `1px solid ${LINE}`, marginTop: "0.45rem", paddingTop: "0.45rem" }} data-oh-pick="">
              <div style={{ display: "flex", flexWrap: "wrap", gap: "0.3rem 0.6rem", justifyContent: "space-between" }}><span data-no-translate style={{ color: CREAM, fontSize: "0.84rem", fontWeight: 700 }}>{pick.name}</span><span style={{ color: PICK_TONE[pick.status], fontSize: "0.86rem", fontWeight: 700 }}>{PICK_LABEL[pick.status]}</span></div>
              {pick.about && <div data-no-translate style={soft}>{pick.about}</div>}
              {pick.said && <div data-no-translate style={soft}>{`“${pick.said}”`}</div>}
              {["agreed", "done"].includes(pick.status) && <button type="button" style={{ ...button(), marginTop: "0.35rem" }} onClick={() => askAdvisor(`SEX > ${her.name} and ${pick.name}`)}>The three of you</button>}
            </div>
          ))}
          {known && <button type="button" style={{ ...button(), marginTop: "0.55rem" }} onClick={() => askAdvisor(`I ask ${first} who she has her eye on for us.`)}>Ask who she has found</button>}
        </section>}
        {her.husband && (
          <section style={card} aria-label="Her husband and his money">
            <div style={title}>{married ? "Her husband" : "Her freedom"}</div>
            <div style={soft}><span data-no-translate style={{ color: CREAM, fontWeight: 700 }}>{her.husband.name}</span>{married && her.husband.about ? <span data-no-translate>{`, ${her.husband.about}`}</span> : null}{married ? "." : her.husband.since ? <>: left him on <span data-no-translate>{her.husband.since}</span>, with a settlement and a very sad face.</> : ": left him."}</div>
            <div style={{ marginTop: "0.5rem" }}><div style={soft}>In the account only you two know</div><div data-no-translate style={{ color: look.accent, fontSize: "1.35rem", fontWeight: 800 }}>{fmt(her.hidden || 0)}</div>{married && known && her.monthly > 0 && <div style={soft}>About <span data-no-translate>{fmt(her.monthly)}</span> of his goes in every month. He has not noticed.</div>}</div>
            {known && (
              <div style={{ display: "flex", flexWrap: "wrap", gap: "0.4rem", marginTop: "0.55rem" }}>
                {her.hidden > 0 && <button type="button" style={button()} onClick={() => askAdvisor(`I ask ${first} to send me some of the money she has put away.`)}>Have some sent over</button>}
                {married && <button type="button" style={button()} onClick={() => askAdvisor(`I ask ${first} to leave ${her.husband.name}.`)}>Ask her to leave him</button>}
              </div>
            )}
          </section>
        )}
      </div>
    </div>
  );
};

// The page as it was first: the one of them who craves.
export const SophieTab = (props) => <MirrorTab {...props} />;
