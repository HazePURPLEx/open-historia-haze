// Narrow validations for everyday actions that use the existing record readers.
// The player supplies the target and every material value. The provider can
// choose wording and a record format, never new powers, money or consent.
import { fortuneOf, powerIsOff, powerReadiness, wornIdentity } from "./character.js";
import { beginBuild, BUILD_SIZES } from "./workshopRecords.js";
import { techAtWork } from "./techAtWork.js";
import { addGameDays } from "./gameDates.js";

const fold = s => String(s ?? "").normalize("NFKC").toLowerCase().replace(/[^\p{L}\p{N}]+/gu," ").trim();
const mentions = (text,value) => !!fold(value) && (" "+fold(text)+" ").includes(" "+fold(value)+" ");
const exists = (rows,name) => Array.isArray(rows) && rows.some(row => fold(row?.name) === fold(name));

// The workshop alone derives a parts cost from the established build size.
// Each policy lists its authorised arguments, grounded in the player's words.
const operations = new Map([
  ["[character] build add", {verbs:"build construct assemble make", fields:"name size does quantity"}],
  ["[science] research update", {verbs:"pause resume continue", fields:"tech funding", target:"tech"}],
  ["[character] study add", {verbs:"enrol enroll join study start attend begin take", fields:"name subject kind started", collection:w=>w.character?.studies}],
  ["[character] job add", {verbs:"accept join start begin take", fields:"name role started", collection:w=>w.character?.jobs}],
  ["[household] contact add", {verbs:"meet introduce exchange save add", fields:"name met", collection:w=>w.household?.contacts}],
  ["[circle] add", {verbs:"befriend add meet", fields:"name met", collection:w=>w.circle?.people}],
  ["[science] research start", {verbs:"start begin research investigate pursue", fields:"tech lab", target:"tech"}],
  ["[schedule] plan add", {verbs:"plan schedule book reserve attend visit practise practice", fields:"what where date time", target:"what"}],
  ["[venture] add", {verbs:"begin build develop create start", fields:"name kind platform", collection:w=>w.ventures?.ventures}],
  ["[ai] update", {verbs:"assign delegate put have set switch", fields:"name job"}],
  ["[character] item carry", {verbs:"tuck slide slip stow stash secure", fields:"name"}],
  ["[character] item leave", {verbs:"leave drop unpack", fields:"name at"}],
  ["[character] item unwear", {verbs:"remove take change", fields:"name"}],
  ["[character] outfit wear", {verbs:"wear change put", fields:"name"}],
]);

function fieldsOf(parts,allowed) {
  const fields = Object.create(null);
  for (const part of parts) {
    const m = part.trim().match(/^([a-z]+):\s*([^|\r\n\[\];<>]+)$/i);
    if (!m) return null;
    const field = m[1].toLowerCase();
    if (!allowed.includes(field) || field in fields) return null;
    fields[field] = m[2].trim();
  }
  return fields;
}

export function advisorAuthority(steps, date, reviewed, player) {
  // Capture the exact proposals before passing them to the writer. No callback
  // may approve a different step, a rewritten line or a provider-supplied flag.
  const original = new Map(steps.map(s=>[s.id,{text:s.text,lines:[...s.lines]}]));
  return (step,line,world) => {
    const request = original.get(step.id);
    if (!request || request.text !== step.text || !request.lines.includes(line)) return false;
    if (typeof reviewed === "function" && reviewed(step,line,world) === true) return true;
    // Item purchase/carry/wear validation belongs to the transactional writer.
    // Never widen an operation into a second effect through a different reader.
    if (new Set(request.lines).size !== 1) return false;
    const [head,...parts] = line.split("|");
    const op = head.trim().toLowerCase();
    const rule = operations.get(op);
    if (!rule) return false;
    const text = request.text;
    if (/[?"“”\[\]\n]|\b(?:or|if|unless|instead|without|after|before|not|never|maybe|might)\b/i.test(text)) return false;
    // The action can follow a setting or movement in a performed scene.
    // Keep all values confined to the action, not a product mentioned earlier.
    const action=text.replace(/^(?:i|we) (?:walk|head|go|step|sit|stand)\b[^,.!?]*?(?:,\s*|\s+and\s+)(?:then )?/i,"");
    const verb = fold(action).replace(/^(?:i |we |please )+/,"").split(" ")[0];
    if (!rule.verbs.split(" ").includes(verb)) return false;
    const fields = fieldsOf(parts,rule.fields.split(" "));
    const target = fields?.[rule.target || "name"];
    if (!target || target.length > 80 || target.includes(",") || !mentions(action,target)) return false;
    if (rule.collection && exists(rule.collection(world),target)) return false;
    for (const [key,value] of Object.entries(fields)) {
      if (key === "started") { if (value !== date) return false; continue; }
      if (key === "date") {
        const expected = mentions(text,"tomorrow") ? addGameDays(date,1) : mentions(text,"today") ? date : null;
        if (expected ? value !== expected : !text.includes(value)) return false;
      } else if (op==="[science] research update" && key==="funding") {
        if (value!==(verb==="pause"?"paused":"normal")) return false;
      } else if (!mentions(action,value)) return false;
    }
    switch (op) {
      case "[character] build add": {
        const c=world.character;
        if (!c?.powers?.some(p=>p.act==="build" && !powerIsOff(p) && powerReadiness(p,date)?.ready!==false)) return false;
        if (!Object.hasOwn(BUILD_SIZES,fields.size) || !fields.does || wornIdentity(c) ||
            c.builds?.some(b=>b.status==="building" || fold(b.name)===fold(target))) return false;
        const {workshop,parts}=techAtWork(world), build=beginBuild(c.builds || [],{...fields,workshop,parts},date);
        if (!build || !(fortuneOf(world,player)>=build.cost)) return false;
        const caps=[...action.matchAll(/£\s*(\d+(?:,\d{3})*(?:\.\d\d)?)(?![\d.,]\d|\w)/g)];
        if (/£|\bbudget\b/i.test(action) && (caps.length!==1 || Number(caps[0][1].replaceAll(",",""))<build.cost)) return false;
        return /\b(?:called|named)\b/i.test(action) && !/\b(?:idea|proposal|design for|plans? for|model of|ask|offer|estimate)\b/i.test(action);
      }
      case "[science] research update":
        return !!fields.funding && world.science?.research?.some(r=>fold(r.tech)===fold(target));
      case "[character] job add": return !!fields.role && mentions(text,"job") && !/[£$€]|\b(?:salary|pay|wages)\b/i.test(text);
      case "[character] study add": return /\b(course|study|degree|college|university|school|apprenticeship|enrol|enroll)\b/i.test(text);
      case "[science] research start": return exists(world.science?.tree,target) && (!fields.lab || exists(world.science?.labs,fields.lab));
      case "[schedule] plan add": return !!fields.date && !/\b(with|invite|together|partner|meeting)\b/i.test(text);
      case "[ai] update": return exists(world.character?.ais,target) && fields.job?.toLowerCase()==="research";
      case "[venture] add": return !!fields.kind && mentions(text,fields.kind);
      case "[character] item carry": {
        const matches = (world.character?.possessions || []).filter(item=>fold(item.name)===fold(target));
        return matches.length===1 && !matches[0].heldBy && /\b(?:into|in|inside) my (?:bag|satchel|pocket|wallet|jacket)\b/i.test(text);
      }
      case "[character] item leave":
      case "[character] item unwear": return exists(world.character?.possessions,target);
      case "[character] outfit wear": return exists(world.character?.outfits,target);
      case "[circle] add": return mentions(text,"friend") || mentions(text,"befriend");
      case "[household] contact add": return verb === "meet" || mentions(text,"contact") || mentions(text,"numbers");
      default: return false;
    }
  };
}
