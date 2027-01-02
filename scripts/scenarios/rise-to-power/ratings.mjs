// What the people of Rise to Power are like as it begins (HazePURPLEx, 2027-01-01: "update the rating of all the npcs, every is basic now, doesnt match"),
// read off what the scenario and the game say of each: their description, work and story. In the scenario's own data, world.nature.start
// (src/runtime/nature/index.js); what isn't written here, the game's dice give, as for everybody else.
//
//   [name, [Mind, Looks, Body, Health, Reflexes], life traits, why]
//
// The player has none, and neither have his parents: his own numbers come from theirs. Nor have children: theirs come from their parents.
import { castOf, COUNTRIES_WITH_A_CAST } from "../../../src/runtime/inPower/index.js";
import { ABROAD } from "../../../src/runtime/leadersAbroadRows.js";
import { GENES } from "../../../src/runtime/nature/genes.js";
import { LIFE } from "../../../src/runtime/nature/life.js";

export const MAIN = [
  ["Seraphina Gaskell", [8, 10, 10, 9, 10], ["loyal", "brave", "ruthless"], "Built the world's top mercenary company and leads rescues herself; the most striking of the three"],
  ["Valeria Thorne", [10, 9, 6, 7, 8], ["ruthless", "suspicious"], "Youngest ever head of MI5, built JAX; cold, controlled, always prepared"],
  ["Sophie Sterling", [8, 9, 6, 7, 6], ["loyal", "greedy"], "Talks presidents round and lies easily; lithe and graceful; loyal past reason, and money moves near her"],
  ["JAX", [10, 5, 5, 10, 10], ["loyal"], "A quantum intelligence that doesn't age; absolute loyalty"],
  ["Ingrid Lindqvist", [10, 7, 8, 8, 6], ["loyal"], "A genius in robotics and power systems; lean and athletic from climbing"],
  ["Katya Voronova", [7, 9, 9, 8, 9], ["loyal", "brave"], "Runs the team sent in when all else has failed; 6'0\", athletic, strikingly beautiful"],
  ["Livia Marchetti", [9, 8, 5, 6, 5], ["ambitious", "loyal"], "The top lawyer in Milan, has never lost a case she took on herself"],
  ["Mira Dragović", [8, 9, 8, 8, 10], ["brave", "ruthless", "suspicious"], "The most feared contract killer in Europe, and nobody knows her name"],
  ["Sir Julian Marchbank", [8, 6, 4, 5, 4], ["ambitious", "ruthless", "greedy"], "Set the price and never thought of it again; wants to be a lord and sell at the top"],
  ["Delphine Marchbank", [7, 9, 8, 6, 8], ["suspicious"], "Royal Ballet soloist until an injury; most photographed woman at every gala, hard to read"],
  ["Imogen Thursfield", [8, 8, 5, 6, 5], ["ambitious", "suspicious"], "Sharp, ambitious and guarded; tall and striking"],
  ["Saskia Lowther-Hale", [6, 9, 5, 5, 6], ["hotheaded"], "Glamorous and very sexy; bored, funny and reckless"],
  ["Clemency Ashworth", [8, 8, 4, 6, 6], ["ambitious"], "Petite, red-haired and beautiful; notices everything"],
  ["Harriet Penrose", [8, 8, 9, 8, 7], ["kind"], "Medicine at Imperial, and a rower; tall, athletic and beautiful"],
];

export const FAMILY = [
  ["Cecily Thursfield", [6, 7, 4, 6, 4], ["loyal"], "Runs the family's house"],
  ["Sir Rupert Thursfield", [7, 6, 4, 5, 4], ["ambitious"], "MP and junior Treasury minister"],
  ["Barnaby Thursfield", [6, 6, 8, 8, 7], ["brave"], "Army officer"],
  ["Flora Thursfield", [7, 6, 6, 7, 6], ["kind"], "Vet"],
  ["Annelise Lowther-Hale", [6, 8, 4, 5, 4], ["greedy"], "Banker's wife, collects modern art"],
  ["Piers Lowther-Hale", [7, 6, 4, 5, 4], ["ambitious", "greedy"], "Runs a private bank"],
  ["Rafe Lowther-Hale", [6, 7, 6, 6, 5], ["loyal"], "Works at the family bank"],
  ["Hugo Carrington", [5, 7, 6, 6, 6], ["hotheaded"], "Saskia's on-off boyfriend"],
  ["Philippa Ashworth", [8, 6, 4, 5, 5], ["ambitious"], "Edits a national Sunday paper"],
  ["Duncan Ashworth", [7, 5, 4, 6, 4], ["kind"], "Teaches history"],
  ["Toby Ashworth", [6, 6, 5, 6, 7], ["loyal"], "Sound engineer"],
  ["Morwenna Penrose", [6, 7, 6, 7, 5], ["kind"], "Keeps the family's garden"],
  ["Sir Jocelyn Penrose", [9, 6, 6, 7, 4], ["loyal"], "High Court judge, old Cornish family"],
  ["Jago Penrose", [5, 7, 8, 8, 7], ["brave"], "Boatbuilder"],
  ["Tamsin Penrose", [7, 7, 6, 7, 6], ["kind"], "Works for a coastal charity"],
  ["Maureen Marchbank", [6, 5, 3, 6, 3], ["kind"], "Retired schoolteacher, in her eighties"],
  ["Kenneth Marchbank", [6, 5, 5, 4, 5], ["loyal"], "Died in 2009"],
  ["Graham Marchbank", [7, 5, 4, 6, 4], ["kind"], "Runs a chemist's shop: the brother who stayed a chemist"],
  ["Judith Vasseur", [6, 8, 7, 7, 7], ["ambitious"], "Runs a ballet school"],
  ["Laurent Vasseur", [7, 7, 4, 6, 8], ["loyal"], "Cellist in an orchestra"],
  ["Camille Vasseur", [7, 8, 7, 8, 7], ["kind"], "Physiotherapist"],
  ["Astrid Kane", [7, 7, 7, 7, 9], ["brave", "kind"], "Air ambulance pilot"],
  ["Adrian Sloane", [9, 7, 5, 6, 8], ["ambitious"], "Heart surgeon"],
  ["Edmund Harcastle", [8, 4, 3, 4, 3], ["ambitious", "greedy"], "Very rich, shipping and commodities, in his sixties; bores his wife"],
  ["Rosalind Harcastle", [8, 7, 5, 6, 5], ["ambitious"], "Studies at Columbia"],
  ["Irina Voronova", [7, 7, 4, 6, 7], ["loyal"], "Teaches the piano"],
  ["Andrei Voronov", [7, 6, 8, 7, 7], ["brave"], "Retired naval engineer"],
  ["Anya Voronova", [8, 8, 5, 7, 5], ["kind"], "Translator"],
  ["Birgitta Lindqvist", [9, 6, 5, 7, 4], ["kind"], "Teaches maths"],
  ["Lars Lindqvist", [9, 6, 7, 7, 5], ["loyal"], "Retired shipyard engineer"],
  ["Elsa Lindqvist", [8, 7, 6, 7, 6], ["kind"], "Vet"],
  ["Nils Lindqvist", [6, 6, 7, 8, 7], ["brave"], "Ferry captain"],
  ["Giuliana Marchetti", [7, 7, 5, 7, 7], ["loyal"], "Retired dressmaker"],
  ["Carlo Marchetti", [8, 7, 5, 3, 5], ["loyal"], "Died in 2011, at 61"],
  ["Chiara Marchetti", [7, 8, 4, 6, 8], ["kind"], "Restores paintings"],
];

// The invented people of Power (src/runtime/inPower).
export const IN_POWER = [
  ["Denise Okafor", [6, 6, 5, 6, 4], ["kind", "hotheaded"], "Runs the food bank alone; shouts at developers"],
  ["Martin Hale", [6, 6, 4, 5, 4], ["ambitious"], "Wants a seat at the top table"],
  ["Philippa Crane", [7, 6, 4, 5, 4], ["ambitious", "greedy"], "Wants a job worth having after politics"],
  ["Gethin Pryce", [6, 5, 8, 5, 5], ["loyal", "suspicious"], "Steelworker; trusts nobody who hasn't had burnt hands"],
  ["Marcus Ashdown-Reid", [8, 6, 4, 5, 4], ["ambitious", "greedy"], "Hedge fund; wants a peerage"],
  ["Dame Honor Whitcombe", [9, 5, 3, 6, 4], ["loyal"], "Plans for everything and keeps the machine running"],
  ["Bev Sutcliffe", [7, 5, 4, 3, 4], ["brave", "kind"], "Cut her own pay before the libraries; gets her way with ministers"],
  ["Keith Tranter", [5, 4, 6, 5, 5], ["hotheaded"], "Coach operator; reads the accounts aloud"],
  ["Isla MacRae", [7, 7, 7, 8, 6], ["ambitious", "brave"], "Swims in the Forth on New Year's Day"],
  ["Fergal Donnelly", [7, 5, 6, 5, 5], ["loyal", "suspicious"], "Fixer who sits old enemies at one table"],
  ["Rosalind Lacey", [8, 6, 3, 4, 5], ["ambitious", "ruthless"], "Editor after one big story"],
  ["Rupert Bellamy", [5, 5, 5, 6, 5], ["ruthless"], "Collecting letters to bring down his own side"],
  ["Tobi Adeyemi", [9, 7, 4, 6, 6], ["ambitious"], "Called a by-election to eleven votes"],
  ["Canon Grace Nkemelu", [8, 6, 4, 6, 4], ["brave", "kind"], "Sleeps a night on the street with those who do"],
  ["Renée Delacroix", [6, 7, 6, 6, 5], ["brave", "hotheaded"], "Waded into a flooded school"],
  ["Clay Harlan", [6, 6, 7, 5, 7], ["loyal", "hotheaded"], "Judges a man by his boots; a fair shot, nearly"],
  ["Adaeze Whitlock", [9, 7, 5, 6, 5], ["ambitious", "brave"], "Beat four professors without raising her voice"],
  ["Garrett Voss", [8, 6, 5, 6, 5], ["ruthless", "greedy"], "Wants to own the next thing"],
  ["Marisol Reyes", [7, 7, 8, 8, 8], ["brave"], "Carried a child four miles to a road"],
  ["Tom Lindqvist", [6, 6, 7, 6, 6], ["loyal", "kind"], "Union man and hockey coach"],
  ["Winifred Prescott-Lane", [7, 7, 2, 5, 3], ["ambitious"], "In her seventies; backs candidates"],
  ["Isaiah Bell", [7, 7, 8, 8, 6], ["ambitious", "kind"], "Youngest mayor, and ploughs the snow himself"],
  ["Ruth Castellan", [10, 5, 3, 5, 6], ["ambitious"], "Federal appeals judge; ninety pages, and right"],
  ["Duke McAllister", [6, 5, 4, 4, 5], ["greedy"], "Cries on air, then sells a mattress"],
  ["Grace Tanaka-Hill", [10, 7, 4, 6, 6], ["hotheaded"], "Called a county to nine votes; quits by text"],
  ["Samia Benhaddou", [7, 7, 7, 7, 5], ["brave", "kind"], "Fourteen floors on foot; fixes the school roofs"],
  ["Édouard de Lauzier", [6, 5, 2, 4, 2], ["greedy"], "Asleep in the Senate with his eyes open"],
  ["Yann Kerbrat", [5, 6, 8, 7, 5], ["hotheaded"], "Farmer; tipped nine tonnes of artichokes on the steps"],
  ["Clémence Martinet", [9, 8, 5, 6, 6], ["brave", "ruthless"], "Says what nobody else will; rewrites speeches in the car"],
  ["Bruno Vasseur", [5, 5, 8, 4, 6], ["brave", "kind"], "Former miner; takes the boys fishing"],
  ["Hélène Delorme", [9, 6, 4, 6, 5], ["loyal"], "Engineer first; stopped a train to look at a bolt"],
  ["Serge Abitbol", [9, 5, 3, 5, 4], ["brave", "suspicious"], "Magistrate; made coffee for those who followed him"],
  ["Inès Roussel", [8, 7, 9, 9, 9], ["loyal", "brave"], "Special forces colonel; eleven back out of eleven"],
  ["Ange Costa", [7, 6, 5, 5, 5], ["greedy", "suspicious"], "Hotels, boats and most of a town"],
  ["Mathilde Faure", [8, 6, 4, 3, 4], ["brave"], "Was sued by two ministers in a week"],
  ["Moussa Traoré", [7, 7, 8, 7, 7], ["brave", "kind"], "Former referee; stood between the boys and the riot vans"],
  ["Ilse Brandauer", [8, 5, 5, 7, 7], ["loyal"], "Sends a machine back over a hundredth of a millimetre"],
  ["Deniz Yıldız", [7, 8, 6, 7, 6], ["ambitious", "kind"], "Knocked on every door of a block"],
  ["Dr Konrad Falkenrath", [9, 5, 4, 6, 3], ["suspicious"], "Nothing happens that he hasn't written down first"],
  ["Wiebke Petersen", [7, 6, 8, 5, 8], ["brave", "hotheaded"], "Harbour pilot; brings giants in through fog"],
  ["Jörg Hartwig", [6, 5, 7, 5, 5], ["brave", "kind"], "Stood in the hall's door until light"],
  ["Leonie von Arx", [9, 8, 5, 6, 6], ["ruthless", "greedy"], "Moved eight billion before lunch"],
  ["Maximilian Adler", [8, 6, 5, 5, 5], ["brave", "suspicious"], "Engineer turned witness; asks if your phone is off"],
  ["Miriam Kleinschmidt", [10, 6, 4, 6, 5], ["kind"], "Runs Europe's biggest robotics institute"],
  ["Hans-Peter Otte", [7, 4, 6, 5, 4], ["loyal"], "Not one job lost"],
  ["Theresa Lang", [8, 5, 4, 7, 4], ["brave", "kind"], "Forty beds in the cloister, whatever Rome says"],
  ["Shen Meiling", [9, 7, 5, 7, 5], ["ambitious"], "A road finished in nine days"],
  ["Luo Jianguo", [6, 5, 7, 5, 4], ["loyal"], "Carried his driver's coffin; shuts nothing"],
  ["Fang Yulan", [9, 5, 3, 2, 4], ["brave"], "Professor; sent the minister his own air"],
  ["Qiu Wenbo", [9, 7, 5, 6, 5], ["ambitious"], "Made four billion from telephones, owns a rocket"],
  ["Ma Tiezhu", [8, 6, 8, 8, 8], ["ambitious", "loyal"], "Colonel; had a contractor arrested for a bribe"],
  ["Gao Lihua", [9, 4, 3, 6, 4], ["suspicious"], "Drinks water at a table of the drunk and remembers it all"],
  ["Wen Xiaomei", [8, 7, 6, 7, 7], ["brave", "suspicious"], "Learnt the labour law by heart; eleven hundred sat down at once"],
  ["Father Paul Deng", [7, 5, 4, 6, 4], ["brave", "kind"], "Says Mass in a noodle shop with the shutters down"],
  ["Vivian Ho", [9, 8, 5, 7, 5], ["brave"], "Spoke against a bill for nine hours"],
  ["Bao Dalai", [6, 6, 9, 9, 7], ["brave"], "Herder; won the wrestling at fifty-one"],
  ["Tamara Orlova", [6, 6, 4, 6, 4], ["ambitious"], "Governor with a model of a stadium"],
  ["General Arkady Belov", [7, 4, 6, 6, 5], ["ruthless", "suspicious"], "Retired general who wants one more war"],
  ["Vera Zimina", [8, 5, 6, 6, 5], ["brave"], "Shut a furnace on her own say"],
  ["Lev Gurevich", [8, 6, 3, 5, 4], ["greedy", "suspicious"], "Rich as long as he's let"],
  ["Dasha Sorokina", [8, 7, 6, 7, 8], ["brave", "hotheaded"], "Flies drones over officials' houses"],
  ["Bair Dugarov", [7, 6, 7, 7, 6], ["brave"], "Reads out the missing trees in the Duma"],
  ["Father Ilya Morozov", [8, 5, 6, 8, 5], ["suspicious"], "An abbot who wants silence"],
  ["Ksenia Liang", [8, 8, 6, 7, 6], ["brave"], "Runs a port, does business standing up"],
  ["Gleb Panin", [9, 7, 4, 4, 4], ["ruthless"], "Writes what the television says"],
  ["Ludmila Voronova", [6, 5, 5, 6, 4], ["brave", "kind"], "Looks for forty-one boys; bakes for the guards"],
  ["Rita Timofeeva", [6, 5, 7, 6, 5], ["brave", "hotheaded"], "Took the director's chair into the yard"],
  ["Nouf al-Dosari", [8, 7, 4, 6, 6], ["brave"], "The only one who'd read the papers"],
  ["Prince Turki bin Rashid", [4, 7, 5, 6, 5], ["ambitious"], "A falcon for the price of a hospital"],
  ["Dr Huda al-Shammari", [9, 6, 6, 8, 5], ["brave", "suspicious"], "Forty days in the Empty Quarter; right about the well"],
  ["Colonel Fahd al-Otaibi", [7, 6, 8, 7, 8], ["brave", "kind"], "Sleeps in his boots, shared his water with a prisoner"],
  ["Sheikh Saeed al-Ghamdi", [7, 6, 4, 6, 4], ["ambitious"], "Eleven million followers, and wants to be loved by all"],
  ["Reem al-Qahtani", [9, 6, 6, 8, 8], ["brave", "kind"], "Delivered twins in a lift"],
  ["Omar Bawazir", [6, 5, 5, 4, 4], ["loyal"], "Kept seventy thousand men on, on a promise"],
  ["Majed al-Harbi", [8, 7, 4, 6, 8], ["brave"], "Games designer; films on a warehouse wall"],
  ["Sheikh Mishal al-Anazi", [7, 6, 5, 7, 4], ["loyal"], "Kept his word to a guest"],
  ["Layla Mansour", [8, 7, 5, 6, 5], ["brave", "loyal"], "At the prison gate every Tuesday"],
];

// --- Real people ---
// By their public office and nothing else, and nothing that says ill of anybody: Mind, and for soldiers, pilots and sportsmen Body, Reflexes and Brave.
// Their Looks and Health are left to the game's dice.
const LEARNED = ["Angela Merkel", "Barack Obama", "Elizabeth Warren", "Ashraf Ghani", "Zhou Xiaochuan", "Elvira Nabiullina", "Ali al-Naimi", "Ibrahim al-Assaf", "Michelle Bachelet", "Tabaré Vázquez", "Ameenah Gurib-Fakim", "Rafael Correa", "Alassane Ouattara",
  "Arthur Peter Mutharika", "Luis Guillermo Solís", "Jorge Carlos Fonseca", "Frauke Petry", "Ursula von der Leyen", "Wolfgang Schäuble", "Frank-Walter Steinmeier", "Sahra Wagenknecht", "Lee Hsien Loong", "Tony Tan", "Haider al-Abadi", "Fuad Masum",
  "Giorgi Margvelashvili", "Ahmet Davutoğlu", "Prokopis Pavlopoulos", "Ma Ying-jeou", "Aníbal Cavaco Silva", "Heinz Fischer", "Alpha Condé", "Ólafur Ragnar Grímsson", "Rui Maria de Araújo", "Miro Cerar", "President Gjorge Ivanov", "Sergio Mattarella", "Keith Rowley",
  "Keith Mitchell", "Li Keqiang", "John Magufuli", "Akihito", "President Ellen Johnson Sirleaf", "Kenny Anthony", "Ralph Gonsalves", "President Dalia Grybauskaitė", "Arseniy Yatsenyuk", "Michael D. Higgins", "Hage Geingob"];
const SERVED = ["Ian Khama", "Abdel Fattah el-Sisi", "Khalifa Haftar", "Prayut Chan-o-cha", "Muhammadu Buhari", "Paul Kagame", "Yoweri Museveni", "Salva Kiir Mayardit", "Idriss Déby", "Frank Bainimarama", "David Granger", "Ollanta Humala", "Thein Sein", "Raúl Castro",
  "Taur Matan Ruak", "King Abdullah II", "Mohammed bin Zayed Al Nahyan", "Mohamed Ould Abdel Aziz", "Isaias Afwerki", "Abdrabbuh Mansur Hadi", "Benjamin Netanyahu", "Sultan Qaboos bin Said", "Vladimir Putin", "King Felipe VI", "King Harald V"];
const CROWNED = /^(?:king|queen|sultan|emir|grand duke|prince hans-adam)\b|^(?:margrethe ii|akihito|norodom sihamoni|hassanal bolkiah|tamim bin hamad al thani|khalifa bin zayed al nahyan|abdul halim of kedah)$/i;
const NOBODY = /^(?:vacant|captains regent)|[/;]/i;

const realOnes = (world) => {
  const nameOf = (one) => String(one?.name ?? (typeof one === "string" ? one : "")).trim(), invented = new Set([...MAIN, ...IN_POWER].map(([name]) => name)), heads = [], ceremonial = new Set();
  for (const actor of Object.values(world.politicalActors.byPolity)) {
    const { headOfState, headOfGovernment } = actor.government || {}, state = nameOf(headOfState), head = nameOf(headOfGovernment), leader = nameOf(actor.leader);
    heads.push(leader, head, state); if (state && state !== head && state !== leader) ceremonial.add(state);
  }
  const cast = COUNTRIES_WITH_A_CAST.flatMap((country) => castOf(country)).filter((one) => one.real).map((one) => one.name);
  const names = new Set([...heads, ...cast, ...ABROAD.flatMap((one) => [one.was, ...one.rows.map((row) => row.name)])].filter((name) => name && name !== "-" && !invented.has(name) && !NOBODY.test(name)));
  for (const name of [...LEARNED, ...SERVED]) if (!names.has(name)) throw new Error(`Not among the world's leaders: ${name}`);
  return [...names].map((name) => {
    const crowned = CROWNED.test(name), learned = LEARNED.includes(name), served = SERVED.includes(name);
    return [name, { mind: learned ? 8 : crowned || ceremonial.has(name) ? 6 : 7, ...(served ? { body: 7, reflexes: 7 } : {}), life: [crowned ? "loyal" : "ambitious", ...(served ? ["brave"] : [])] }];
  });
};

/** world.nature.start: { "<name>": { mind, looks, body, health, reflexes, life } }, and nobody left out who is in the scenario. */
export const ratingsOf = (world) => {
  const start = Object.fromEntries(realOnes(world));
  for (const [name, numbers, life, why] of [...MAIN, ...FAMILY, ...IN_POWER]) {
    if (numbers.length !== GENES.length || numbers.some((n) => !(n >= 1 && n <= 10)) || !life.length || life.some((key) => !LIFE.includes(key)) || !why) throw new Error(`Not a rating: ${name}`);
    if (start[name]) throw new Error(`There twice: ${name}`);
    start[name] = { ...Object.fromEntries(GENES.map((gene, at) => [gene, numbers[at]])), life };
  }
  const isChild = (one) => one.born > "1998-01-01";
  const missing = [...world.circle.people.flatMap((one) => [one, ...(one.relatives || [])]), ...COUNTRIES_WITH_A_CAST.flatMap((country) => castOf(country))].filter((one) => !start[one.name] && !isChild(one)).map((one) => one.name);
  if (missing.length) throw new Error(`No rating: ${missing.join(", ")}`);
  return start;
};
