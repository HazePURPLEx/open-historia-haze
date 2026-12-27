/*! Open Historia — the galaxy's figures in words © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
const short = (value) => (value < 10 ? String(Math.round(value * 10) / 10) : String(Math.round(value)));
export const manySaid = (value) => (value >= 1e9 ? `${short(value / 1e9)} billion` : value >= 1e6 ? `${short(value / 1e6)} million` : Math.round(value).toLocaleString("en-GB"));
export const lightYears = (value) => `${(Math.round(value / 100) * 100).toLocaleString("en-GB")} light years`;
export const shareSaid = (share) => (share >= 1 ? "Full" : share < 0.01 ? "Just begun" : `${Math.min(99, Math.floor(share * 100))}% full`);
