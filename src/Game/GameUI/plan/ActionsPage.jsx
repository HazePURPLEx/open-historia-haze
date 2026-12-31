/*! Open Historia — Plan's Actions © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// What he does on the next skip, in his words and in order, and a box for the next one (docs/integration/one-look/plan.md). The orders, and
// all that is done with them, are the Actions panel's (actions.jsx ActionsPanel, which draws this in place of itself): they happen exactly as
// they are written.
import React, { useEffect, useState } from "react";
import { filedFateLabel } from "../../../runtime/filedEvents.js";
import { buildActionDisplayText } from "../../../runtime/gameState.js";
import { uiString } from "../../../runtime/translator.js";
import { useAiOff } from "../../../runtime/aiSwitch.js";
import { ORDER_MAX_CHARS } from "../../../multiplayer/game/messages.js";
import { EarthWaits } from "../../Space/EarthWaits.jsx";
import { TURN_RUNNING_NOTE } from "../../AI/simulationStatus.js";
import { onWantedPlan, takeDraft } from "./plan.js";
import { AiOffNote } from "../aiOffNote.jsx";
import { ActionEditor, AiFailureNote, StandingGoal, aiFailureIncident, genericSuggestionsSaid } from "../actions.jsx";

const LONG = 260;
function Order({ row, at, refusal, shared, onEdit, onRemove }) {
  const { order, block, locked, terms } = row, [editing, setEditing] = useState(false), [whole, setWhole] = useState(false);
  if (editing) return <li><ActionEditor action={order} blocked={block} sharedGame={shared} onSave={onEdit} onCancel={() => setEditing(false)} /></li>;
  const said = buildActionDisplayText(order), title = order.title && order.title !== said && !said.startsWith(order.title.replace(/\.\.\.$/, "")) ? order.title : "", long = said.length > LONG;
  return <li className="oh-order-row">
    <span aria-hidden="true">{at + 1}</span>
    <div>
      {title && <b data-no-translate>{title}</b>}
      <p data-no-translate data-long={long && !whole ? "" : undefined}>{said}</p>
      {long && <button type="button" className="oh-win-quiet" aria-expanded={whole} onClick={() => setWhole((was) => !was)}>{whole ? "Show less" : "Read all of it"}</button>}
      {terms && <em>{terms}</em>}
      {order.happened && <em data-happened="">It happened: the next time skip writes it as done, as you wrote it.</em>}
      {order.overdue && <em role="status" data-overdue=""><span>Overdue: the last time skip gave this order no outcome. The next one answers it first.</span>{refusal?.note && <span>{` ${filedFateLabel(refusal.fate)}: ${refusal.note}`}</span>}</em>}
    </div>
    <span className="oh-plan-press">
      <button type="button" className="oh-win-quiet" data-action-edit="true" disabled={Boolean(block)} title={block || undefined} aria-label={`Edit action ${at + 1}`} onClick={() => setEditing(true)}>Edit</button>
      <button type="button" className="oh-win-quiet" data-danger="" disabled={locked} title={locked ? TURN_RUNNING_NOTE : undefined} aria-label={`Remove action ${at + 1}`} onClick={onRemove}>Remove</button>
    </span>
  </li>;
}

export function ActionsPage(panel) {
  const { game, sharedGame, isTouch, orders, refused, inputRef, inputValue, write, handleKeyDown, handleSubmit, isSubmitting, handleImprove, handleStopImprove, isImproving, improveFailure, happened, setHappened, fiscalNote, saveError,
    handleDelete, handleEdit, onOpenAdvisor, refreshSuggestions, isSuggesting, hasRequestedSuggestions, suggestionError, suggestionFallback, fellBack, suggestions, queued, handleQueueSuggestion } = panel;
  // (Words from another page, his three lives or the years to come: after whatever he had begun himself, and not twice.)
  useEffect(() => { const take = () => { const words = takeDraft(); if (words) { const had = inputRef.current?.value ?? ""; if (!had.trim()) write(words); else if (!had.includes(words.trim())) write(`${had.trim()}\n${words}`); inputRef.current?.focus(); } }; take(); return onWantedPlan(take); }, [write, inputRef]);
  const [goal, setGoal] = useState(true), empty = !inputValue.trim(), off = useAiOff();
  return <div className="oh-plan-parts oh-acts">
    <section className="ohc-card" aria-label="On your next skip">
      <small>On your next skip</small>
      <EarthWaits kind="actions" />
      <AiOffNote><span>You're playing without AI. What you write here waits on the list, and is played once the AI is on again.</span></AiOffNote>
      {orders.length === 0 ? !off && <p>Nothing yet. Write what you do, and it happens on the next time skip.</p>
        : <ol>{orders.map((row, at) => <Order key={row.order.id || row.index} row={row} at={at} refusal={refused[row.order.id] ?? null} shared={sharedGame} onEdit={(fields) => handleEdit(row.order.id, fields)} onRemove={() => void handleDelete(row.index)} />)}</ol>}
      <textarea ref={inputRef} rows={3} aria-label="Your action" className="actions-composer" placeholder={isTouch ? "Enter your action…" : "Enter your action…  (Shift+Enter for a new line)"} maxLength={sharedGame ? ORDER_MAX_CHARS : undefined}
        value={inputValue} enterKeyHint="enter" onChange={(event) => write(event.target.value)} onKeyDown={handleKeyDown} />
      <div className="oh-acts-press">
        <button type="button" className="oh-plan-do" disabled={empty || isSubmitting || isImproving} onClick={() => void handleSubmit()}>{isSubmitting ? "Adding…" : "Add an action"}</button>
        {!off && <button type="button" className="oh-win-quiet" disabled={empty && !isImproving} title="Improve action text" onClick={() => (isImproving ? handleStopImprove() : void handleImprove())}>{isImproving ? "Stop improving" : "Improve it"}</button>}
        {/* What the box holds is something that already happened (text pasted from an [EVENT SUMMARY] is, by itself):
            the time skip writes it as done, not as his attempt. Not in a shared game, where orders are the host's. */}
        {!sharedGame && <label title="Something that already happened, as you write it: the next time skip writes it as an event, as done, instead of as something you try"><input type="checkbox" checked={happened} onChange={() => setHappened((value) => !value)} /><span>It happened</span></label>}
        {sharedGame && inputValue.length > ORDER_MAX_CHARS * 0.8 && <span data-no-translate aria-live="polite">{`${inputValue.length}/${ORDER_MAX_CHARS}`}</span>}
      </div>
      {fiscalNote && <p role="status">{fiscalNote}</p>}
      {saveError && <p role="alert" className="oh-plan-wrong">{saveError}</p>}
      {improveFailure && <AiFailureNote incident={aiFailureIncident("improve-failed", "Improve action failed", improveFailure)}>{improveFailure.reason ? `Improve failed, so your text was left as you wrote it: ${improveFailure.reason}` : "Improve failed, so your text was left as you wrote it."}</AiFailureNote>}
    </section>
    {!off && <section aria-label="Ideas"><small>Ideas</small>
      <div className="oh-win-top">
        {/* The Advisor, with a first message in its box, not sent: it can add, change and take away Actions from there (advisor.jsx). */}
        <button type="button" onClick={() => onOpenAdvisor(uiString("Let's brainstorm a plan of concrete actions for this round. Ask me what I'm trying to accomplish, then propose specific ones we can queue."))}>Brainstorm</button>
        <button type="button" disabled={isSuggesting} onClick={() => void refreshSuggestions()}>{isSuggesting ? "Thinking of some…" : "AI Suggestions"}</button>
      </div>
      {suggestionError && !isSuggesting && <AiFailureNote incident={aiFailureIncident("suggestions-error", "AI suggestions failed", { reason: suggestionError })}>{`The AI suggestions could not be generated: ${suggestionError}`}</AiFailureNote>}
      {!suggestionError && hasRequestedSuggestions && !isSuggesting && suggestions.length === 0 && <p>No AI suggestions generated yet.</p>}
      {fellBack && !isSuggesting && <AiFailureNote incident={suggestionFallback ? aiFailureIncident("suggestions-fallback", "AI suggestions fell back", suggestionFallback) : null}>{genericSuggestionsSaid(suggestionFallback)}</AiFailureNote>}
      {suggestions.map((topic) => <article key={topic.id} className="ohc-card" data-no-translate>
        <h3>{topic.title}</h3>{topic.description && <p>{topic.description}</p>}
        {topic.actions.map((action) => { const has = queued?.has(action.id), title = action.title && action.title !== action.text ? action.title : "";
          return <div key={action.id} className="oh-acts-idea"><div>{title && <b>{title}</b>}<p>{action.text}</p></div><button type="button" className="oh-win-quiet" disabled={has} onClick={() => void handleQueueSuggestion(action)}>{has ? "✓ Added" : "Add it"}</button></div>; })}
      </article>)}
    </section>}
    <section className="oh-acts-goal"><StandingGoal country={game.country} round={game.round} gameDate={game.gameDate} isOpen open={goal} onToggle={() => setGoal((was) => !was)} /></section>
  </div>;
}
