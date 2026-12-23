/*! Open Historia — what a company of his is known for © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// "What you're known for: one thing for each company. You say it, or it's read from how you run it" (docs/integration/business-rework/
// plan.md, step 3, which HazePURPLEx said yes to). What he says leans into its sums, in the four ways below, each a little better off than
// a company known for nothing and none of them a punishment. What is only read from how it is run changes no sum of its own: he pays for it
// already, in its wage or its price.
//
// `known` on a venture is one of these keys. Pure, and it knows nothing of ventures.js, which reads it in every sum.
//
//   crowd   how many customers it can have (its locations, its people, everyone it can reach)
//   takes   what each of them pays, beside its price
//   growth  how fast it finds them; stay: how many leave
//   wage    what its people are paid, beside its wage; work: how much each of them does
//   supply  what it pays suppliers and landlords
// Every size is a first guess.
export const KNOWN = Object.freeze({
  cheap: { label: "Cheap", also: ["low prices", "good value"], crowd: 1.25, takes: 0.9, growth: 1.3, stay: 0.85, does: "A quarter more customers, each paying a tenth less. It grows faster, and where it's big prices ease for everybody." },
  best: { label: "The best", also: ["best", "quality", "luxury"], crowd: 0.75, takes: 1.3, growth: 0.85, does: "A quarter fewer customers, each paying nearly a third more. Its name goes ahead of it when it opens abroad." },
  good: { label: "Good to work for", also: ["good employer", "a good employer", "good place to work"], wage: 1.15, work: 1.15, growth: 1.15, does: "You pay more and get better people, who do more. It grows faster, and you're loved where you hire." },
  feared: { label: "Not to be crossed", also: ["feared", "fear"], supply: 0.9, growth: 1.15, does: "Suppliers and landlords charge a tenth less, and rivals give way. People in power are careful of it." },
});
const fold = (value) => String(value ?? "").replace(/\s+/g, " ").trim().toLowerCase();
// One of the four by its key or its own words; "" for "as it's run"; null where it is none of them.
export const knownSaid = (value) => {
  const said = fold(value);
  if (!said || ["none", "nothing", "as it's run", "as it is run", "-"].includes(said)) return "";
  return Object.keys(KNOWN).find((key) => key === said || fold(KNOWN[key].label) === said || KNOWN[key].also.includes(said)) || null;
};
const between = (value, least, most) => Math.min(most, Math.max(least, value));
const by = (venture, what) => KNOWN[venture?.known]?.[what] || 1;
export const crowdBy = (venture) => by(venture, "crowd");
export const growthBy = (venture) => by(venture, "growth");
export const stayBy = (venture) => by(venture, "stay");
export const workBy = (venture) => by(venture, "work");
export const supplyBy = (venture) => by(venture, "supply");
// (One that is cheap by its own price already gives away no more of it, and one that pays well already pays no more again.)
export const takesBy = (venture, usual = 0, asked = 0) => { const takes = by(venture, "takes"); return takes < 1 && usual > 0 && asked > 0 ? between((takes * usual) / asked, takes, 1) : takes; };
export const wageBy = (venture, usual = 0) => { const wage = by(venture, "wage"); return wage > 1 && usual > 0 && venture?.wage > 0 ? between((wage * usual) / venture.wage, 1, wage) : wage; };
