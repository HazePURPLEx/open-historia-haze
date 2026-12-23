/*! Open Historia — every country's armed forces © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Three numbers and how worn out they are, for all 202 countries (docs/integration/THE-PLAN.md, piece 4; HazePURPLEx said yes to
// it, 2026-12-22). Before, no country in his game had an army figure while Britain was at peace, so all were equally strong.
//
//   size       how many people it has under arms, in thousands
//   quality    how well trained, armed and led: 50 is an ordinary army
//   reach      how much of it can fight far from home, in a hundred
//   condition  what a war uses up: 100 is fresh
//   called     how many it has called up, in thousands
//
//   world.forces   { "<country>": { size, quality, reach, condition, called } }: only of those a war or he has touched. Anyone
//                  else is as the table has them, and a country it lacks is reckoned from its people.
//
// Pure.

// size | people, thousands | quality | reach | n: nuclear weapons. Size: the World Bank's armed forces personnel with
// paramilitary, 2016 (MS.MIL.TOTL.P1, from the IISS Military Balance, CC BY 4.0), by geofactbook.com; Taiwan by the Military
// Balance of 2014. People: the World Bank, 2016 (SP.POP.TOTL, CC BY 4.0). QUALITY AND REACH ARE FIRST GUESSES.
const TABLE = Object.freeze([
  "Afghanistan|323|34701|30|3;Albania|8.5|2689|40|3;Algeria|317|40851|48|8;Andorra||72|40|3;Angola|117|29183|35|3;Antigua and Barbuda|0.2|90|40|3;Argentina|105|43900|45|12;Armenia|49.1|2992|45|3;",
  "Australia|57.8|24191|74|35;Austria|22.4|8737|55|8;Azerbaijan|82|9758|45|3;Bahamas|1.3|388|40|3;Bahrain|19.5|1424|35|3;Bangladesh|221|160812|42|3;Barbados|0.6|280|40|3;Belarus|155|9469|50|3;",
  "Belgium|33.8|11331|60|25;Belize|1.5|365|40|3;Benin|9.8|11698|40|3;Bhutan||748|40|3;Bolivia|71.2|11180|40|3;Bosnia and Herzegovina|10.5|3473|40|3;Botswana|9|2235|40|3;Brazil|730|203218|50|20;",
  "Brunei|12.1|428|45|3;Bulgaria|31.3|6894|48|3;Burkina Faso|11.4|19335|40|3;Burundi|51|11239|40|3;Cambodia|191|15853|30|3;Cameroon|23.4|23454|30|3;Canada|67.5|36111|74|35;Cape Verde|1.2|513|40|3;",
  "Central African Republic|8.2|4714|25|3;Chad|39.9|15115|40|3;Chile|122|18267|55|12;China|2695|1387790|60|40|n;Colombia|481|47438|50|8;Comoros||742|40|3;Costa Rica|9.8|4867|40|3;Croatia|18.6|4107|50|3;",
  "Cuba|75.5|11266|50|3;Cyprus|15.8|1237|35|3;Czech Republic|23.2|10566|55|8;DR Congo|134|83956|25|3;Denmark|16.1|5728|70|25;Djibouti|13.1|1038|40|3;Dominica||70|40|3;Dominican Republic|71|10551|40|3;",
  "East Timor|1.3|1228|40|3;Ecuador|40.8|16505|40|3;Egypt|836|101645|45|12;El Salvador|41.5|6201|40|3;Equatorial Guinea|1.4|1508|40|3;Eritrea|202|3125|25|3;Estonia|6.4|1316|50|3;Ethiopia|138|106718|45|3;",
  "Fiji|3.5|919|40|3;Finland|24.2|5495|70|8;France|306|66724|77|60|n;Gabon|6.7|2100|40|3;Gambia|0.8|2284|40|3;Georgia|26.1|3728|42|3;Germany|179|82349|66|25;Ghana|15.5|29357|40|3;Greece|145|10776|55|12;",
  "Grenada||115|40|3;Guatemala|43|16269|40|3;Guinea|12.3|12073|40|3;Guinea-Bissau|4.5|1832|25|3;Guyana|3.4|764|40|3;Haiti|0.2|10671|25|3;Honduras|22.7|9412|40|3;Hungary|39.8|9760|50|8;",
  "Iceland|0.2|335|40|3;India|2981|1343944|45|25|n;Indonesia|676|264627|45|12;Iran|563|83812|42|8;Iraq|209|38470|30|3;Ireland|9.1|4763|55|8;Israel|184|8546|80|20|n;Italy|357|60115|66|35;",
  "Ivory Coast|25|25989|40|3;Jamaica|4|2810|40|3;Japan|261|127076|70|25;Jordan|116|10006|55|8;Kazakhstan|70.5|18364|45|3;Kenya|29.1|48140|35|3;Kiribati||118|40|3;Kosovo||1778|40|3;Kuwait|22.6|4004|35|8;",
  "Kyrgyzstan|20.4|6175|30|3;Laos|129|6909|30|3;Latvia|5.3|1960|48|3;Lebanon|80|6323|35|3;Lesotho|2|2130|40|3;Liberia|2|4756|40|3;Libya||6632|25|3;Liechtenstein||38|40|3;Lithuania|29.6|2877|48|3;",
  "Luxembourg|1.5|582|50|3;Macedonia|15.6|1906|40|3;Madagascar|21.6|26100|40|3;Malawi|14.9|17558|40|3;Malaysia|134|31790|45|12;Maldives||443|40|3;Mali|17.8|19191|30|3;Malta|2.1|455|40|3;",
  "Marshall Islands||48|40|3;Mauritania|20.9|4087|40|3;Mauritius|2.5|1264|40|3;Mexico|336|122251|40|3;Micronesia||109|40|3;Moldova|7.5|2803|40|3;Mongolia|17.5|3089|40|3;Montenegro|12.1|625|40|3;",
  "Morocco|246|35023|48|12;Mozambique|11.2|27337|30|3;Myanmar|513|51496|35|3;Namibia|15.9|2439|40|3;Nauru||11|40|3;Nepal|159|27955|25|3;Netherlands|41.3|17030|70|25;New Zealand|9|4714|66|12;",
  "Nicaragua|12|6233|40|3;Niger|10.7|20686|30|3;Nigeria|200|195444|35|3;North Korea|1469|25698|42|8|n;Norway|23.9|5235|70|25;Oman|47|4391|45|3;Pakistan|936|220139|50|12|n;Palau||18|40|3;",
  "Palestine||4367|40|3;Panama|22.1|4029|40|3;Papua New Guinea|3.6|8962|40|3;Paraguay|25.4|6249|40|3;Peru|158|30866|45|3;Philippines|166|106736|35|3;Poland|178|37970|55|12;Portugal|74.5|10325|55|20;",
  "Qatar|21.5|2477|45|8;Republic of the Congo|12|5223|40|3;Romania|149|19702|50|8;Russia|1454|145015|60|50|n;Rwanda|35|11919|48|3;Saint Kitts and Nevis||47|40|3;Saint Lucia||176|40|3;",
  "Saint Vincent and the Grenadines||106|40|3;Samoa||203|40|3;San Marino||33|40|3;Saudi Arabia|252|30954|45|20;Senegal|18.6|15035|40|3;Serbia|31.9|7058|48|3;Seychelles|0.8|95|40|3;",
  "Sierra Leone|8.5|7205|40|3;Singapore|148|5607|70|12;Slovakia|15.8|5431|50|3;Slovenia|13.2|2065|50|3;Solomon Islands||662|40|3;Somalia|19.8|14349|25|3;South Africa|81.4|57260|45|12;",
  "South Korea|634|51218|70|25;South Sudan|185|10830|25|3;Spain|198|46458|60|35;Sri Lanka|305|21209|42|3;Sudan|124|41260|25|3;Suriname|1.9|588|40|3;Swaziland||1150|40|3;Sweden|30.6|9923|70|12;",
  "Switzerland|20.9|8373|60|8;Syria|308|19194|42|3;São Tomé and Príncipe||204|40|3;Taiwan|290|23500|60|8;Tajikistan|16.3|8866|30|3;Tanzania|28.4|53824|40|3;Thailand|455|70860|45|12;Togo|9.3|7201|40|3;",
  "Tonga||106|40|3;Trinidad and Tobago|4|1354|40|3;Tunisia|47.8|11529|40|3;Turkey|512|79278|60|25;Turkmenistan|41.5|6360|30|3;Uganda|46.4|38799|35|3;Ukraine|292|45617|42|3;",
  "United Arab Emirates|63|8935|55|20;United Kingdom|150|65606|80|65|n;United States|1348|324353|85|98|n;Uruguay|25.4|3379|45|3;Uzbekistan|68|31285|40|3;Vanuatu||272|40|3;Venezuela|273|30766|35|3;",
  "Vietnam|522|94000|55|8;Yemen|20|32109|25|3;Zambia|16.5|16914|40|3;Zimbabwe|50.8|14600|30|3",
].join("").split(";").reduce((all, row) => {
  const [name, size, people, quality, reach, nuclear] = row.split("|");
  if (name) all[name] = Object.freeze({ size: size === "" ? null : Number(size), people: people === "" ? null : Number(people), quality: Number(quality), reach: Number(reach), nuclear: nuclear === "n" });
  return all;
}, {}));

const clean = (value) => String(value ?? "").replace(/\s+/g, " ").trim();
const num = (value, least, most) => (typeof value === "number" && Number.isFinite(value) ? Math.max(least, Math.min(most, value)) : null);
const PEOPLE = 300;       // thousands, for a country whose people nobody counted
const SHARE = 0.004;      // of its people under arms, for one with no figure: the middle of those that have one

export const normalizeForces = (raw) => Object.fromEntries(Object.entries(raw && typeof raw === "object" && !Array.isArray(raw) ? raw : {}).flatMap(([name, force]) => {
  const [size, quality, reach, condition, called] = [num(force?.size, 0, 1e5), num(force?.quality, 1, 100), num(force?.reach, 0, 100), num(force?.condition, 0, 100), num(force?.called, 0, 1e5)];
  return clean(name) && [size, quality, reach].every((value) => value !== null) ? [[clean(name), { size, quality, reach, condition: condition ?? 100, called: called ?? 0 }]] : [];
}));
// A country's forces as they stand: what the world has of them, else the table's. Always an army, however small.
export const armyOf = (world, name) => {
  const first = TABLE[name] || {}, people = first.people ?? PEOPLE;
  const kept = world?.forces?.[name];
  const base = kept || { size: first.size ?? Math.max(0.1, people * SHARE), quality: first.quality ?? 40, reach: first.reach ?? 3, condition: 100, called: 0 };
  return { ...base, people, nuclear: Boolean(first.nuclear) };
};
const lean = ({ size, quality, reach, condition, called }) => ({ size, quality, reach, condition, called });
export const withArmies = (world, armies) => ({ ...world, forces: { ...world.forces, ...Object.fromEntries(Object.entries(armies).map(([name, force]) => [name, lean(force)])) } });

// What one of its soldiers counts for beside an ordinary one's 1.
export const worthOf = (quality) => (quality / 50) ** 2;
// What a share of it weighs in a war, in ordinary soldiers (thousands): away from home, only as much as its reach allows.
export const weightOf = (force, share, away = false) => force.size * worthOf(force.quality) * (force.condition / 100) * share * (away ? force.reach / 100 : 1);

// --- In words -------------------------------------------------------------------------------------------------------------
const word = (value, steps) => steps.find(([most]) => value < most)[1];
export const sizeWord = (size) => word(size, [[10, "tiny"], [60, "small"], [300, "medium-sized"], [1000, "large"], [Infinity, "huge"]]);
export const qualityWord = (quality) => word(quality, [[35, "poor"], [58, "ordinary"], [74, "good"], [Infinity, "excellent"]]);
export const reachWord = (reach) => word(reach, [[8, "can only fight at home"], [30, "can fight beside its neighbours"], [55, "can send some of it far"], [Infinity, "can fight almost anywhere"]]);
export const conditionWord = (condition) => word(condition, [[30, "broken"], [55, "worn"], [80, "tired"], [Infinity, "fresh"]]);
export const armyText = (force) => `A ${sizeWord(force.size)} army, ${qualityWord(force.quality)}, ${reachWord(force.reach)}. ${conditionWord(force.condition).replace(/^./, (first) => first.toUpperCase())}.`;
