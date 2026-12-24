// Transient per-skip totals. The save only keeps 24 venture history rows, and
// a delegated skip can settle up to 60 windows. Keep integer pennies here.
export function addWindowResults(totals, record) {
  for (const venture of record?.ventures || []) {
    totals.set(venture.id, (totals.get(venture.id) || 0) + Math.round(venture.earned * 100));
  }
}

export function periodResult(venture, previous, { from, to, totals }) {
  if (totals?.has(venture.id)) return totals.get(venture.id) / 100;
  // Standalone recap builders may only have the dated snapshots.
  const rows = venture.history.filter(row => row.date > from && row.date <= to);
  if (rows.length) return rows.reduce((sum, row) => sum + Math.round(row.earned * 100), 0) / 100;
  if (venture.history.length || (previous && previous.earned === venture.earned)) return 0;
  return venture.earned;
}

// Only old settlement rows lack a venture ID. Do not charge a namesake on
// a stale ID or assign the same outstanding cost to two ventures.
export function withVentureArrears(record, entry, short) {
  const rows = record?.ventures || [];
  const matches = rows.filter(v => entry.ventureId ? v.id === entry.ventureId : v.name === entry.name);
  if (matches.length !== 1) return record;
  const [debtor] = matches;
  // (No more than anybody gives it credit for: ventures.js CREDIT_MONTHS.)
  if (entry.credit > 0) short = Math.min(short, entry.credit);
  return { ...record, ventures: rows.map(v => v === debtor
    ? { ...v, owed: short, ...(v.last ? { last: { ...v.last, short } } : {}) } : v) };
}
