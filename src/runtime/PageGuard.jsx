/*! Open Historia — a guard round one page: a fault in it closes that page and never the game © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// (ErrorBoundary.jsx is the last one, round the whole game.) Each page, map and part of the main screen has one of these. What faulted is taken away, the log has it, and a small card says which page it was.
import React from "react";
import { createPortal } from "react-dom";
import { CrashReportButton, noteCrash } from "./ErrorBoundary.jsx";
import "./pageGuard.css";

// (One under the other, should there be two.)
const cards = () => { let all = document.getElementById("oh-page-guards"); if (!all) { all = document.createElement("div"); all.id = "oh-page-guards"; document.body.append(all); } return all; };

// `name`: the page, in the player's words. `onClose`: shuts it, so that it is made afresh when he opens it again. `again`: once this changes, it is tried afresh by itself. `behind`: what lies where a map was, which can't be closed. `onFault`: what else is to know of it.
export class PageGuard extends React.Component {
  state = { error: null, componentStack: "", tries: 0, told: false };
  static getDerivedStateFromError = (error) => ({ error, told: false });
  componentDidCatch(error, info) { this.setState({ componentStack: noteCrash(error, info, this.props.name) }); this.props.onFault?.(); }
  componentDidUpdate(was) { if (this.state.error && was.again !== this.props.again) this.setState({ error: null, tries: 0 }); }
  close = () => { this.setState({ told: true }); this.props.onClose?.(); };
  render() {
    const { error, componentStack, tries, told } = this.state, { name, children, behind = null } = this.props; if (!error) return children;
    const card = <div className="oh-page-guard" role="alert">
      <b>{name}</b><p>{behind ? "This had a fault and can't be shown. Your game is safe." : "This had a fault and was closed. The rest of the game goes on."}</p>
      <div>{tries ? <button type="button" onClick={() => window.location.reload()}>Reload the game</button> : <button type="button" onClick={() => this.setState({ error: null, tries: 1 })}>Try again</button>}{!behind && <button type="button" data-quiet="" onClick={this.close}>Close</button>}<CrashReportButton error={error} componentStack={componentStack} /></div>
    </div>;
    return <>{behind}{!told && createPortal(card, cards())}</>;
  }
}
