/*! Open Historia — money told of but not filed © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Whether an Advisor reply tells of money changing hands without filing it (Game/AI/main.jsx runs its missed-records
// check on such a reply, whatever else the reply filed). Pure, and runs in bare node.

// A reply that tells of money changing hands (a sum, and a word that spends or earns it) but files nothing that moves
// his Fortune: a price on what he bought, a sale, or a fortune line. "Fifteen pounds, taken from the student account"
// with only the company filed left his Fortune where it was (HazePURPLEx's log, 2026-12-13), and the check did not run
// because the reply had filed something.
const MONEY_SUM = /(?:[£$€]\s?\d[\d,.]*(?:\s?(?:k|m|bn|million|billion|thousand))?|\b\d[\d,.]*\s?(?:pounds?|quid|dollars?|euros?|grand)\b|\b(?:a|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|fifteen|twenty|thirty|forty|fifty|sixty|seventy|eighty|ninety|hundred|thousand)[\w-]*\s+(?:pounds?|quid|dollars?|euros?|grand)\b)/i;
const MONEY_MOVES = /\b(?:paid|pays?|paying|spent|spends?|spending|cost|costs|charged?|fee|taken from|took from|withdr[ae]w\w*|transferr?\w*|wired|bought|buys?|sold|sells?|earn(?:ed|s)?|received|deposit\w*|lent|borrow\w*|owes?|gave|handed)\b/i;
const FILES_MONEY = /\[STATS\][^\n]*\bfortune\b|\bprice\s*:\s*[£$€]?\s?\d|\[CHARACTER\][^\n]*\b(?:sell|sold|buy|bought|money)\b/i;
export const spendsWithoutFiling = (text) => {
    const said = String(text ?? "");
    const prose = said.split("\n").filter((line) => !/^\s*(?:[-*>]\s*)?\[[A-Z]+\]/.test(line)).join("\n");
    return MONEY_SUM.test(prose) && MONEY_MOVES.test(prose) && !FILES_MONEY.test(said);
};
