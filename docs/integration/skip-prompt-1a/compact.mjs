// Offline experiment for the stock 6.5 fixture. Never import this into the running game.
import { createHash } from 'node:crypto';
import { normalizePerson, personStatsText } from '../../../src/runtime/person.js';
import { FOCUS_INTRO } from '../../../src/Game/AI/regionVocab.js';

export const hash = text => createHash('sha256').update(text).digest('hex');
const stockStats = 'b3d0f43278194713abcb4cd1f73efb99ad9a4268d117f926b8aa0c30e5d6b35d';

// Only the explanatory prose changes. Render the current values and the game's
// "never write a line" and routine/research ownership instructions as usual.
const short = {
  publicProfile: '0 unknown, 25 local, 50 national, 75+ global. Press, widely shared posts, public success or scandal +1–3, viral or public powers +5–15. Never refile JAX publicity or automatic decay (~1.5/month). More reach, faster reactions, less privacy.',
  partners: 'Distinct partners from night reports. A long list draws curiosity and jealous exes.',
  wives: 'Public to families, friends and press. Where only one legal marriage is allowed, another legal marriage is bigamy.',
  children: 'Public and permanent. Families, schools and press know them. They need him.',
  warlord: 'All three voices: 0–24 faint, 25–49 whisper, 50–74 insistent, 75–100 loud in big moments. Stronger voices speak more and tempt their menu choice, never act for him. Each +1–3 on its choices, −1–2/month otherwise. Warlord: force, appetite, intimidation, violence, bold sex, thrill seeking.',
  architect: 'Voice of schemes, leverage, patience, secrecy, using or buying people, money and control.',
  paragon: 'Voice of mercy, protection, honesty, sacrifice, kept promises and selfless help.',
  stress: '0–24 calm, 25–49 strained (temper, sleep), 50–74 overloaded (mistakes, arguments), 75+ burnout (health, judgement, ties). Trouble, grief, danger, loneliness, failure, lost sleep +3–10. Rest, support, stable home, exercise, wins −2–6. Automatic ~4/month toward 10 and +8 for unpaid bills. He decides.',
  fitness: '0–24 unfit, 25–49 ordinary, 50–74 athletic, 75+ elite. Fights, chases, sport, stamina, recovery. Body research and training automatic. Hard feat +1–3, inactivity −1–3/month, serious illness or injury lowers it.',
  intellect: '0–24 slow, 25–49 ordinary, 50–74 sharp, 75+ brilliant. Learning, exams, technical work, detecting lies/flaws, Mind research. Mind advances and study routines automatic. Course passed or hard problem solved +1–3. Only serious injury, alcohol or drugs lower it.',
  charm: '0–24 awkward, 25–49 ordinary, 50–74 magnetic, 75+ irresistible. Persuasion, attraction, access, first impressions. Social advances automatic. Social wins +1–3, public humiliation or cruelty −1–3.',
  business: '0–24 green, 25–49 ordinary, 50–74 shrewd, 75+ natural. Negotiations, ventures, investments, spotting bad deals. Money advances automatic. Good deal/growth +1–3, costly mistake −1–3.',
  connections: 'Access, favours and discreet deals, distinct from fame. 0–24 nobody, 25–49 useful names, 50–74 connected, 75+ almost anyone. Favour/contact/circle +1–3, powerful patron +5, burned contact or toxic reputation −2–5.',
  underworld: '0–24 unknown, 25–49 known, 50–74 respected, 75+ feared. Work, payment or kept word +2–5. Betrayal, police cooperation or failure −3–10. Access to criminal services and Mira (Tišina), also rivals, offers and police interest.',
  health: 'Medical record first. Illness/injury lowers it, recovery restores it. May delay exertion. Never invent injury.',
  energy: 'Shifts/travel drain, rest restores. Below 30 show fatigue, offer rescheduling. Never cancel for him.',
  happiness: 'Grief, purpose and relationships affect tone and support. Never choose his feelings, goals or actions.',
  reputation: 'Trust distinct from fame. Reliability earns referrals, broken promises cost invitations.',
  politicalInfluence: 'Community, organising and office build access to meetings, endorsements and coalitions. Never grant office automatically.',
  scientificReputation: 'Credibility distinct from ability. Publication, replication and collaboration attract labs. Private inventions stay private.',
  leadership: 'Team experience affects delegation, loyalty and who follows him.',
  financialCredibility: 'Reliability distinct from wealth. Use repayments and arrears in talks. Never grant loans or transfers from a score.',
  suspicion: 'Witnesses and evidence, never fame or wealth. Never expose secrets or identity without a plausible link.',
  ringControl: 'Practice improves precision and restraint with existing powers. Never grant powers, reveal the ring or bypass Vault rules.',
};

export function statPair(world) {
  const person = normalizePerson(world.person);
  if (hash(JSON.stringify(person.stats)) !== stockStats) return null;
  const stats = person.stats.map(s => short[s.key]
    ? { ...s, description: short[s.key], simulationInfluence: '' } : s);
  return [personStatsText(world), personStatsText({ ...world, person: { ...person, stats } })];
}

// Read only the exact generated map layout. Preserve country labels, totals,
// dependencies, roster, all in-scope lines and every other section.
const header = '[Game Map Description]\nMap ownership (this IS the comma-separated region list referenced above — the region vocabulary for regionTransfers):\n' + FOCUS_INTRO + '\n';
export function mapPair(prompt, countries) {
  const start = prompt.indexOf(header);
  if (start < 0 || start !== prompt.lastIndexOf(header) || !countries?.length) return null;
  const from = start + header.length;
  const ends = ['', ' none of them changed since the last skip,'].map(extra =>
    prompt.indexOf('\nEvery other power,' + extra + ' with the regions it holds and what the records say of it:', from)
  ).filter(i => i >= 0);
  if (ends.length !== 1) return null;
  const [end] = ends;
  const keep = new Set(countries.map(c => c.toLowerCase()));
  const seen = new Set();
  const out = [];
  for (const line of prompt.slice(from, end).split('\n')) {
    const m = /^- ([^\[\]\n]+) (\[\d+ regions?\]): (.+)$/.exec(line);
    if (!m || seen.has(m[1])) return null;
    seen.add(m[1]);
    const at = m[3].indexOf('; territories: ');
    out.push(keep.has(m[1].toLowerCase()) ? line :
      '- ' + m[1] + ' ' + m[2] + (at < 0 ? '' : m[3].slice(at)));
  }
  if (!seen.has(countries[0])) return null;
  return [prompt.slice(start, end), '[Game Map Description]\nCountries in focus, with regions where his life is. Use exact names. No territorial transfers.\n' + out.join('\n')];
}

export function compact(prompt, { scope, schema, world }) {
  const same = { prompt, edits: [] };
  const impacts = schema?.properties?.events?.items?.properties?.impacts?.properties;
  if (!scope?.life || !scope.calm || scope.orders !== false || scope.amend ||
      !impacts || JSON.stringify(schema).includes('"regionTransfers"')) return same;
  // In a headless save the place index may not resolve an away date to a
  // country. Leave the whole map alone for any campaign with travel on file.
  const map = world.schedule?.away?.length ? null : mapPair(prompt, scope.countries);
  const pairs = [['map', map], ['stats', statPair(world)]];
  const edits = [];
  for (const [name, pair] of pairs) {
    if (!pair) continue;
    const [before, after] = pair;
    const index = prompt.indexOf(before);
    if (!before || index < 0 || index !== prompt.lastIndexOf(before) || before.length <= after.length) continue;
    edits.push({ name, index, before, after });
    prompt = prompt.slice(0, index) + after + prompt.slice(index + before.length);
  }
  return { prompt, edits };
}
