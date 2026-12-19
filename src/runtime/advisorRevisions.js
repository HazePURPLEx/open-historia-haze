// Resolve edits on the player's own clauses before assigning step IDs. Never
// interpret model corrections, quoted examples or a previous turn as edits.
const marker = /^(?:wait|actually|sorry|on second thought|no|scratch that)[,!: ]+/i;
const stop = /^(?:(?:please )?(?:do not|don['’]t) (?:do (?:that|it)|go ahead)|cancel (?:it|that)|forget (?:it|that)|scratch that|never ?mind|disregard (?:it|that)|stop|wait)[.!]*$/i;
const day = /\b(?:today|tomorrow|tonight|(?:mon|tues|wednes|thurs|fri|satur|sun)day|\d{4}-\d\d-\d\d)\b/i;
export const needsRevision = text => /(?:[.,;!—]|\bbut)\s*(?:wait|actually|sorry|on second thought|no,|forget it|never ?mind|scratch that|disregard|cancel that|make that|don't do that)\b|\binstead\b/i.test(text);

export function reviseClauses(parts, sources) {
  const kept=[];
  for (const raw of parts) {
    const edit = raw.trim();
    const replacement = edit.replace(marker,"").replace(/(?:\s+instead)?[.!]*$/i,"").trim();
    if (stop.test(replacement)) { kept.pop(); continue; }
    if (/^(?:forget|cancel|disregard) (?:everything|all of (?:that|it))$/i.test(replacement)) {
      kept.length=0;
      continue;
    }
    if (!marker.test(edit) && !/\binstead[.!]*$|^make that\b/i.test(edit)) { kept.push(raw); continue; }
    const prior = kept.pop() || "";
    if (!replacement || /[?[\]]/.test(replacement)) continue;
    const target = replacement.replace(/^make (?:that|it) /i,"");
    if (day.exec(target)?.[0]===target && day.test(prior)) {
      kept.push(prior.replace(day,target));
      continue;
    }
    // Resolve "the blue one" against the last product. A price authorised
    // for a different product is not a budget for the replacement.
    const product=prior.match(/\b(?:buy|purchase|get) .+?\b([\p{L}-]+)(?: for £[\d.,]+)?[.!]*$/iu);
    if (product && /^(?:get|buy|purchase) /i.test(target)) {
      const resolved=target.replace(/^get /i,"Buy ").replace(/\bone\b/i,product[1]);
      sources.set(resolved,edit);
      kept.push(resolved);
    }
    else kept.push(target);
  }
  return kept;
}
