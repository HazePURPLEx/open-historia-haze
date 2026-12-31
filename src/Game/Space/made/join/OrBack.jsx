/*! Open Historia — back out of a made city where something in it goes wrong © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import { Component } from "react";

// (Should something in the city go wrong, he is back where he came from: the game itself goes on.)
export default class OrBack extends Component {
  constructor(props) { super(props); this.state = { wrong: false }; }
  static getDerivedStateFromError() { return { wrong: true }; }
  componentDidCatch(error) { console.error("[city]", error); this.props.onWrong(); }
  render() { return this.state.wrong ? null : this.props.children; }
}
