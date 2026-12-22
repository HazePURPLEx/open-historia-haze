/*! Open Historia — company reporting windows. AGPL-3.0-or-later. */
import { addGameDays, diffGameDays, isGameDate } from "./gameDates.js";

const money = n => Math.round(n * 100) / 100;
const unknown = () => ({ from: null, to: null, days: null, operatingResult: null, changePerDay: null, cashDelta: null });

// History closes on date. Earlier versions stored days only on the latest
// trade. Never infer the first interval from the length of the next one.
function windowAt(venture, index) {
  const rows = venture.history;
  const row = rows?.at(index);
  if (!isGameDate(row?.date)) return null;
  const last = index === -1 ? venture.last : null;
  const days = row.days ?? last?.days;
  const from = row.from ?? (days != null ? addGameDays(row.date, -days) : rows.at(index - 1)?.date);
  const span = diffGameDays(from, row.date);
  if (!(span > 0) || (days != null && days !== span)) return null;
  // The old earned field is after stake and arrears. Use the actual last
  // operating breakdown when present, never the venture's running totals.
  const result = row.operatingResult ?? (Number.isFinite(last?.revenue) && Number.isFinite(last?.spent)
    ? last.revenue - last.spent : null);
  return { from, to: row.date, days: span, result };
}

function commonWindow(ventures, index) {
  const rows = ventures.map(v => windowAt(v, index));
  const first = rows[0];
  if (!first || rows.some(r => r?.from !== first.from || r?.to !== first.to)) return null;
  const total = rows.every(r => Number.isFinite(r.result)) ? money(rows.reduce((sum, r) => sum + r.result, 0)) : null;
  return { from: first.from, to: first.to, days: first.days, operatingResult: total };
}

export function companyPeriod(world, company, ventures, cashDeltaOf) {
  const now = commonWindow(ventures, -1);
  if (!now) return unknown();
  const previous = commonWindow(ventures, -2);
  const comparable = previous?.to === now.from && previous.operatingResult !== null && now.operatingResult !== null;
  const cash = cashDeltaOf?.(world, company, now.from, now.to);
  return {
    ...now,
    changePerDay: comparable ? money(now.operatingResult / now.days - previous.operatingResult / previous.days) : null,
    cashDelta: Number.isFinite(cash) ? money(cash) : null,
  };
}
