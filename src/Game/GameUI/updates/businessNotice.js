/*! Open Historia — company update for the opening notice and update history. */
import { NOTICE_UPDATES as notices, UPDATES as history } from "./notes.js";

export const businessNotice = {
  id: "2026-12-company-operations",
  date: "2026-12-19",
  kind: "minor",
  banners: [{
    title: "Run a company from Ventures",
    items: [
      "Start a robotics firm, complete any required research and choose when to launch.",
      "Hire executives, set a spending limit and put JAX or a specialist AI in charge of production.",
      "See what customers owe, which bills are overdue and how much your business is worth.",
      "Review private share agreements and track your holdings alongside personal cash.",
    ],
  }],
};

const includeBusiness = list => Object.freeze([businessNotice, ...list.filter(item => item.id !== businessNotice.id)]
  .sort((a,b) => b.date.localeCompare(a.date)));
export const NOTICE_UPDATES = includeBusiness(notices);
export const UPDATES = includeBusiness(history);
