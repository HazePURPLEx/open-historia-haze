/*! Open Historia — the business part of his recap as it is kept © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Read by schedule.js (which keeps the recaps) and recapBusiness.js (which makes them): no imports, so neither waits on
// the other. Pure.
const list = (value) => (Array.isArray(value) ? value : []);
const oneLine = (value, most = 160) => String(value ?? "").replace(/\s{2,}|[^\S ]/g, " ").trim().slice(0, most);
const num = (value) => (Number.isFinite(Number(value)) ? Math.round(Number(value) * 10000) / 10000 : 0);
export const normalizeBusinessRecap = (raw) => {
  if (!raw || typeof raw !== "object") return null;
  const rows = (value, most, shape) => list(value).map(shape).filter(Boolean).slice(0, most);
  const kept = {
    ventures: rows(raw.ventures, 12, (row) => (oneLine(row?.name, 80) ? { name: oneLine(row.name, 80), users: num(row.users), change: num(row.change), unit: oneLine(row.unit, 40), earned: num(row.earned), ...(num(row.opened) > 0 ? { opened: num(row.opened) } : {}), ...(row.launched ? { launched: true } : {}) } : null)),
    companies: rows(raw.companies, 8, (row) => (oneLine(row?.name, 80) ? { name: oneLine(row.name, 80), bank: row.bank === null ? null : num(row.bank), bankChange: num(row.bankChange), worth: num(row.worth), worthChange: num(row.worthChange), ...(num(row.price) ? { price: num(row.price), priceChange: num(row.priceChange) } : {}) } : null)),
    news: rows(raw.news, 16, (row) => (oneLine(row?.what, 120) ? { kind: oneLine(row.kind, 12), what: oneLine(row.what, 120), went: oneLine(row.went, 40), good: row.good === true, users: num(row.users), venture: oneLine(row.venture, 80), fame: num(row.fame), paid: num(row.paid), headline: oneLine(row.headline, 160) } : null)),
    waiting: rows(raw.waiting, 12, (row) => (oneLine(row?.who, 100) && ["investors", "press", "deals"].includes(row.tab) ? { tab: row.tab, who: oneLine(row.who, 100), kind: oneLine(row.kind, 12), what: oneLine(row.what, 100), money: num(row.money), percent: num(row.percent), until: oneLine(row.until, 20) } : null)),
  };
  return Object.values(kept).some((entries) => entries.length) ? kept : null;
};
