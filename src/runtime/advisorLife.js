/*! Open Historia — reading the player's orders about his time, his people and the work he hands over © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// One clause of an order to the chief Advisor, as plain English, read into a typed operation for runtime/commitments.js
// ("Separate ordinary conversation from instructions", the Roboticist sprint, priority 1). Only what reads as a plain
// instruction is taken: talk about a plan ("imagine moving in with Sophie"), a question or a conditional never reaches
// here (advisorCommands.js advisorIntent turns them away first), and a clause that matches nothing returns null, so the
// rest of the order is read as it always was. Pure.

// The verbs that may open one of these clauses: advisorCommands.js splits an order into clauses before each.
export const LIFE_VERBS = "acquire|raise|cut|also|approve|authorise|authorize|go|sign|switch|make|suspend|resume|unpause|reactivate|allow|give|remove|take|keep|protect|block|reserve|hold|handle|deal|only|coordinate|arrange|organise|organize|plan|help|support|sort|let|get|ask|tell|continue|carry|develop|build|upgrade|improve|establish|start|found|set|create|form|recruit|find|headhunt|bring|invite|remind|reschedule|shift|change|push|call|drop|scrap|withdraw|stop|end|pause";

const PART = "(mornings?|afternoons?|evenings?|nights?)";
const DAY = "(today|tonight|tomorrow|(?:this |next |on )?(?:monday|tuesday|wednesday|thursday|friday|saturday|sunday)|\\d{4}-\\d\\d-\\d\\d)";
const TIME = "(\\d{1,2}(?:[:.]\\d\\d)?\\s*(?:am|pm)?|\\d{1,2}:\\d\\d)";
const ROLE = "(CEO|CFO|CTO|COO|CMO|chief executive(?: officer)?|managing director|chief financial officer|chief technology officer|chief operating officer|chief marketing officer)";
const EVENT_WORDS = "event|party|gala|fundraiser|ball|dinner|reception|launch|auction|concert|show|benefit|exhibition|celebration|evening";
const WORD_NUMBERS = { a: 1, an: 1, one: 1, two: 2, three: 3, four: 4, half: 0.5 };

const singular = (part) => String(part || "").toLowerCase().replace(/s$/, "");
const cleanWith = (value) => String(value || "").trim().replace(/^(?:my|our|the)\s+/i, "").replace(/[.!]+$/, "");
const roleOf = (value) => {
  const text = String(value || "").toLowerCase();
  if (/^(ceo|chief executive|chief executive officer|managing director)$/.test(text)) return "CEO";
  if (/financial/.test(text)) return "CFO";
  if (/technology/.test(text)) return "CTO";
  if (/operating/.test(text)) return "COO";
  if (/marketing/.test(text)) return "CMO";
  return text.toUpperCase();
};
// "24:00"-style clock from "7pm", "7.30 pm", "19:00".
export const clockOf = (said) => {
  const match = String(said || "").trim().toLowerCase().match(/^(\d{1,2})(?:[:.](\d\d))?\s*(am|pm)?$/);
  if (!match) return "";
  let hour = Number(match[1]);
  const minute = Number(match[2] || 0);
  if (match[3] === "pm" && hour < 12) hour += 12;
  if (match[3] === "am" && hour === 12) hour = 0;
  return hour > 23 || minute > 59 || (!match[2] && !match[3]) ? "" : `${String(hour).padStart(2, "0")}:${String(minute).padStart(2, "0")}`;
};
const budgetOf = (said) => {
  const match = String(said || "").match(/£\s*([\d.,]+)\s*(k|m)?/i);
  if (!match) return 0;
  const value = Number(match[1].replace(/,/g, "")) * (match[2]?.toLowerCase() === "k" ? 1e3 : match[2]?.toLowerCase() === "m" ? 1e6 : 1);
  return Number.isFinite(value) ? value : 0;
};

// One clause → { kind, ... } for commitments.js applyCommitmentOp, or null.
export const lifeClause = (source) => {
  // "Also invite Valeria", "invite Valeria too": the same order for one more.
  const s = String(source || "").trim().replace(/[.!]+$/, "").replace(/\s+/g, " ").replace(/^also[, ]+/i, "").replace(/,?\s+(?:too|as well|also)$/i, "");
  const said = s;
  if (/ next month$/i.test(s)) {
    const event = lifeClause(s.slice(0,-11));
    if (event?.domain === "event" && /\blaunch$/i.test(event.what) && !event.budget) return {...event, nextMonth:true, said};
  }
  // Payroll is the business orders' own (advisorEmployment.js).
  if (/\bpayroll\b/i.test(s)) return null;
  let m;
  // Time kept free: "keep my evenings free for family", "protect my mornings", "block out my evenings for the kids".
  m = s.match(new RegExp(`^(?:keep|protect|block(?: out)?|reserve|hold) (?:all |my |all my |the )?${PART}(?: (?:free|clear|protected|open|sacred))?(?: (?:for|with) (.{1,60}))?(?: (?:every day|daily|on weekdays|at weekends|on weekends))?$`, "i"));
  if (m) {
    const every = /weekdays/i.test(s) ? "Mon, Tue, Wed, Thu, Fri" : /weekends/i.test(s) ? "Sat, Sun" : "daily";
    return { kind: "protect", part: singular(m[1]), with: cleanWith(m[2]), every, said };
  }
  // A standing permission for routine decisions.
  if (/^(?:handle|take care of|deal with|make) (?:the |all |any |my )?(?:routine|day[- ]to[- ]day|everyday|minor|small|ordinary) (?:decisions|matters|things|stuff|choices|admin|calls)(?: (?:yourself|for me|on my behalf|without me))?$/i.test(s)
    || /^only (?:bring|ask|show|send|give) me (?:the )?(?:decisions|things|matters|questions|calls)(?: (?:that|which))? (?:really )?(?:need|require) me$/i.test(s)) {
    return { kind: "policy", scope: "routine", said };
  }
  // Research carried on: "let my research team carry on", "have the lab keep going on robotics", "continue my research".
  m = s.match(/^(?:let|have|tell|get) (?:my |the |our )?(research team|team|lab|labs|scientists|researchers|[\p{L}][\p{L}\d-]{1,30}) (?:to )?(?:carry on|continue|keep going|keep working|keep researching|press on)(?: (?:with|on|researching) (.{1,60}))?$/iu);
  if (m && /research team|team|lab|labs|scientists|researchers/i.test(m[1])) return { kind: "delegate", domain: "research", assignee: "research team", focus: cleanWith(m[2]), said };
  if (m) return { kind: "delegate", domain: "research", assignee: m[1], focus: cleanWith(m[2]), said };
  m = s.match(/^(?:continue|keep|carry on)(?: with)? (?:my |the |our )?research(?: (?:on|into|in) (.{1,60}))?(?: going)?$/i);
  if (m) return { kind: "delegate", domain: "research", assignee: "research team", focus: cleanWith(m[1]), said };
  // A new, dedicated researcher is distinct from upgrading an existing intelligence.
  if (/^(?:build|develop|create) (?:a |an )?(?:new )?(?:advanced )?(?:research AI|AI for research|AI to (?:help with|work on) research)$/i.test(s))
    return { kind:"delegate", domain:"ai", what:"Advanced AI", researchBuild:true, direct:true, said };
  // Developing his AI: "continue developing my advanced AI", "build a better AI", "upgrade my AI".
  m = s.match(/^(?:continue|keep|carry on)? ?(?:developing|building|improving|upgrading|working on|develop|build|improve|upgrade) (?:my |an? |the |our )?((?:advanced |core |better |more advanced |new )?(?:AI|artificial intelligence)(?: [\p{L}\d-]{1,20})?)$/iu);
  if (m) return { kind: "delegate", domain: "ai", what: m[1], said };
  // Continuing named work of his: "continue developing the exoskeleton".
  m = s.match(/^(?:continue|keep) (?:developing|researching|working on) (?:my |the |our )?(.{2,60})$/i);
  if (m) return { kind: "delegate", domain: "research", assignee: "research team", focus: cleanWith(m[1]), said };
  // An event someone organises: "coordinate Sophie's event", "arrange Sophie's charity event with a budget of £20k",
  // "have Sophie organise a charity gala", "let Sophie plan the fundraiser".
  m = s.match(new RegExp(`^(?:coordinate|arrange|organise|organize|plan|run|help with|support|set up|sort out) ([\\p{L}][\\p{L} .-]{0,40}?)['’]s ((?:[\\p{L}-]+ ){0,4}?(?:${EVENT_WORDS}))(?: (?:with|on) a budget of (£\\s*[\\d.,]+\\s*[km]?))?$`, "iu"));
  if (m) return { kind: "delegate", domain: "event", assignee: m[1], what: m[2], budget: budgetOf(m[3]), said };
  m = s.match(new RegExp(`^(?:let|have|get|ask) ([\\p{L}][\\p{L} .-]{0,40}?) (?:to )?(?:organise|organize|arrange|plan|run|host|throw|coordinate|put on) (?:a |an |the |her |his |their )?((?:[\\p{L}-]+ ){0,4}?(?:${EVENT_WORDS}))(?: (?:with|on) a budget of (£\\s*[\\d.,]+\\s*[km]?))?$`, "iu"));
  if (m) return { kind: "delegate", domain: "event", assignee: m[1], what: m[2], budget: budgetOf(m[3]), said };
  // A company founded: "establish a robotics company", "set up a holding company called Aldwych Holdings".
  m = s.match(/^(?:establish|start|found|set up|create|form) (?:a |an |my |the )?(?:new )?(?:([\p{L} &-]{2,40}?) )?(company|firm|business|startup|start-up)(?: called (.{1,60}))?$/iu);
  if (m) return { kind: "delegate", domain: "company", industry: (m[1] || "").trim(), name: (m[3] || "").trim(), said };
  // A director recruited: "recruit an excellent CEO", "find a cautious CFO for Aldwych Robotics".
  m = s.match(new RegExp(`^(?:recruit|find|headhunt|bring in|get) (?:me |us )?(?:an? |the )?(?:(excellent|great|top|good|strong|experienced|cautious|ambitious|first-class)[, ]+(?:and )?)?(?:(cautious|ambitious|excellent|good|experienced)[, ]+)?${ROLE}(?: (?:for|at|of|to run) (.{1,60}))?$`, "i"));
  if (m) {
    const words = [m[1], m[2]].map((word) => String(word || "").toLowerCase());
    return { kind: "delegate", domain: "recruit", role: roleOf(m[3]), company: (m[4] || "").trim(), quality: words.find((word) => !["cautious", "ambitious"].includes(word) && word) || "", style: words.find((word) => ["cautious", "ambitious"].includes(word)) || "", said };
  }
  // An invitation: "invite Sophie for Friday", "invite Sophie Sterling to dinner on Saturday evening at 8pm".
  m = s.match(new RegExp(`^invite ([\\p{L}][\\p{L} .'’-]{0,50}?)(?: (?:to|for) (?!(?:today|tonight|tomorrow|this|next|on|monday|tuesday|wednesday|thursday|friday|saturday|sunday|\\d)\\b)([\\p{L} -]{2,40}?))? (?:for |on |this |next )?${DAY}(?: ${PART})?(?: at ${TIME})?$`, "iu"));
  if (m) return { kind: "invite", person: m[1].trim(), what: m[2] ? `${m[2].trim()[0].toUpperCase()}${m[2].trim().slice(1)} with ${m[1].trim()}` : "", when: m[3].replace(/^on /i, ""), part: m[3].toLowerCase() === "tonight" ? "evening" : singular(m[4]), time: clockOf(m[5]), said };
  // A reminder: "remind me an hour before", "remind me 30 minutes before it", "remind me to call the bank tomorrow at 9am".
  m = s.match(/^remind me (an?|one|two|three|four|half an|\d{1,3}) (hours?|minutes?|mins?|days?) (?:before|beforehand)(?: (?:it|that|then|the .{1,40}))?$/i);
  if (m) {
    const count = /half/i.test(m[1]) ? 0.5 : WORD_NUMBERS[m[1].toLowerCase()] ?? Number(m[1]);
    const unit = /^h/i.test(m[2]) ? 60 : /^d/i.test(m[2]) ? 1440 : 1;
    return { kind: "reminder", linked: true, minutes: Math.round(count * unit), said };
  }
  m = s.match(new RegExp(`^remind me (?:to |about |of )?(.{2,80}?) (?:on )?${DAY}(?: at ${TIME})?$`, "i"));
  if (m) return { kind: "reminder", text: m[1], when: m[2].replace(/^on /i, ""), time: clockOf(m[3]) || "09:00", said };
  // Moving what he arranged: "move it to Saturday", "reschedule Sophie's invitation to next Tuesday evening".
  m = s.match(new RegExp(`^(?:move|reschedule|shift|change|push) (it|that|this|(?:the |my )?.{1,50}?|[\\p{L}]+['’]s .{1,40}?) (?:back |forward )?to ${DAY}(?: ${PART})?(?: at ${TIME})?$`, "iu"));
  if (m) return { kind: "amend", target: /^(it|that|this)$/i.test(m[1]) ? "" : m[1], when: m[2].replace(/^on /i, ""), part: singular(m[3]), time: clockOf(m[4]), said };
  // Investing: "buy a 15% stake in Kinetix plc", "make a takeover offer for Kinetix plc at a 30% premium through Aldwych
  // Holdings", "set Kinetix plc's dividend to 60%", "give JAX a £50k trading mandate in robotics and energy, keeping
  // £10k in my account", "stop the trading mandate".
  m = s.match(/^(?:buy|take|acquire|build) (?:a |an )?(\d{1,2}(?:\.\d+)?)% (?:stake|holding|share) (?:in|of) (.{2,60})$/i);
  if (m) return { kind: "invest", action: "stake", percent: Number(m[1]), name: m[2], said };
  m = s.match(/^(?:make|launch|put in) (?:a |an )?(?:takeover |buyout |acquisition )?(?:offer|bid) for (.{2,60}?)(?: at (?:a |an )?(\d{1,3})% premium)?(?: (?:through|via|using) (.{2,60}))?$/i)
    || s.match(/^(?:take over|buy out|acquire) (.{2,60}?)(?: at (?:a |an )?(\d{1,3})% premium)?(?: (?:through|via|using) (.{2,60}))?$/i);
  if (m && !/\b(?:stake|company|firm|business)$/i.test(m[1])) return { kind: "invest", action: "takeover", name: m[1], premium: m[2] ? Number(m[2]) / 100 : null, company: m[3] || "", said };
  m = s.match(/^(?:set|raise|cut|change) (.{2,60}?)['’]s (?:dividend|payout)(?: payout)? to (\d{1,2})%(?: of earnings)?$/i);
  if (m) return { kind: "invest", action: "board", name: m[1], payout: Number(m[2]) / 100, said };
  m = s.match(/^(?:give|let) ([\p{L}][\p{L}\d-]{0,30}) (?:a |an )?(£\s*[\d.,]+\s*[km]?) (?:trading |investment )?mandate(?: (?:in|for|across) (.{2,80}?))?(?:,? (?:keeping|keep|and keep|leaving) (£\s*[\d.,]+\s*[km]?) (?:in my account|aside|untouched))?$/iu)
    || s.match(/^(?:let|have) ([\p{L}][\p{L}\d-]{0,30}) (?:manage|invest|trade) (£\s*[\d.,]+\s*[km]?)(?: of (?:my )?(?:money|investments))?(?: (?:in|for|across) (.{2,80}?))?(?:,? (?:keeping|keep|and keep|leaving) (£\s*[\d.,]+\s*[km]?) (?:in my account|aside|untouched))?$/iu);
  if (m) return { kind: "invest", action: "mandate", manager: m[1], budget: budgetOf(m[2]), sectors: (m[3] || "").split(/,\s*|\s+and\s+/i).map((part) => part.trim()).filter(Boolean), floor: m[4] ? budgetOf(m[4]) : 0, said };
  m = s.match(/^(?:stop|end|cancel|revoke) (?:the |my |([\p{L}][\p{L}\d-]{0,30})['’]s )?(?:trading |investment )?mandates?$/iu);
  if (m) return { kind: "invest", action: "mandateStop", manager: m[1] || "", said };
  // A company's standing policy: "set Northgate Robotics to delegate with £25k protected and a £60k ceiling",
  // "put Aldwych Holdings on conserve". And a waiting decision approved: "approve the second line".
  m = s.match(/^(?:set|put|run|switch) (.{2,60}?) (?:on|to) (conserve|conservative|grow|growth|delegate|delegated|delegation)(?: (?:mode|strategy|policy))?(?:,? with (£\s*[\d.,]+\s*[km]?) (?:protected|in reserve|kept back|reserved))?(?:,? (?:and )?(?:an? )?(?:spending )?(?:ceiling|limit) of (£\s*[\d.,]+\s*[km]?)|,? (?:and )?(?:an? )?(£\s*[\d.,]+\s*[km]?) (?:spending )?(?:ceiling|limit))?$/i);
  if (m) return { kind: "company", action: "policy", company: m[1], mode: /^conserv/i.test(m[2]) ? "conserve" : /^grow/i.test(m[2]) ? "grow" : "delegate", reserve: m[3] ? budgetOf(m[3]) : null, ceiling: m[4] || m[5] ? budgetOf(m[4] || m[5]) : null, said };
  m = s.match(/^(?:approve|authorise|authorize|go ahead with|sign off) (?:the )?(.{2,80})$/i);
  if (m) return { kind: "company", action: "approve", what: m[1], said };
  // His AIs: "put Atlas on research", "assign Atlas to Northgate Robotics as its finance specialist", "pause Atlas",
  // "resume Atlas", "revoke Atlas's trading permission", "let Atlas trade again", "make Atlas a research specialist".
  m = s.match(/^(?:put|assign|set) (?!payroll\b|the\b|my\b)([\p{L}][\p{L}\d-]{0,30}) (?:on|to) (research|trading|everything|running everything|.{2,60}?)(?: as (?:its |the |their )?(research|management|finance|engineering|operations|marketing) specialist)?$/iu);
  if (m) return { kind: "ai", action: "assign", name: m[1], job: m[2].replace(/^running (?!everything)/i, ""), specialty: (m[3] || "").toLowerCase(), said };
  m = s.match(/^(pause|suspend|resume|unpause|reactivate) ([\p{L}][\p{L}\d-]{0,30})$/iu);
  if (m) return { kind: "ai", action: /^(pause|suspend)$/i.test(m[1]) ? "pause" : "resume", name: m[2], said };
  m = s.match(/^(?:revoke|withdraw|remove|take away) ([\p{L}][\p{L}\d-]{0,30})['’]s (research|researching|trading|trade|hiring|hire|spending|spend|management|managing|manage) (?:permission|access|rights?)$/iu);
  if (m) return { kind: "ai", action: "forbid", name: m[1], permission: m[2], said };
  m = s.match(/^(?:let|allow) ([\p{L}][\p{L}\d-]{0,30}) (research|trade|hire|spend|manage)(?: again)?$/iu) || s.match(/^give ([\p{L}][\p{L}\d-]{0,30}) (research|trading|hiring|spending|management) (?:permission|access|rights?)(?: again)?$/iu);
  if (m) return { kind: "ai", action: "permit", name: m[1], permission: m[2], said };
  m = s.match(/^make ([\p{L}][\p{L}\d-]{0,30}) (?:a|an|our|my) (research|management|finance|engineering|operations|marketing) specialist$/iu);
  if (m) return { kind: "ai", action: "specialise", name: m[1], specialty: m[2].toLowerCase(), said };
  m = s.match(/^(?:cancel|revoke|stop) (?:my |the )?research (?:order )?(?:on|in|for) (.{1,60})$/i);
  if (m) return { kind:"cancel", researchFocus:cleanWith(m[1]), revoke:true, direct:true, said };
  // Cancelling or revoking: "cancel it", "cancel Sophie's invitation", "call off the dinner", "revoke Atlas's authority",
  // "stop the research".
  m = s.match(/^(?:revoke|withdraw|end|stop|pause) ([\p{L}][\p{L}\d .-]{0,40}?)['’]s (?:authority|permissions?|access|delegation|task|work|mandate)$/iu)
    || s.match(/^(?:revoke|withdraw|stop|end|pause) (?:the |my )?(.{1,50}?) (?:delegation|task|mandate|order)$/i)
    || s.match(/^stop (?:the |my )?((?:[\p{L}]+ ){0,3}research)$/iu);
  if (m && !/payroll/i.test(m[1])) return { kind: "cancel", target: m[1], revoke: true, said };
  m = s.match(/^(?:cancel|call off|drop|scrap|withdraw) (it|that|this|(?:the |my )?.{1,50}|[\p{L}]+['’]s .{1,40})$/iu);
  if (m && !/^(?:payroll|the payroll)/i.test(m[1])) return { kind: "cancel", target: /^(it|that|this)$/i.test(m[1]) ? "" : m[1], said };
  return null;
};
