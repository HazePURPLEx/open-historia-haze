// The wars going on when the game begins, 1 January 2016, for Fate: London, Roboticist 6.7
// (docs/integration/the-map/README.md, step 6). Each keeps the areas it was fought in (`zones`, by the map's own names), since
// one side of each holds no country on this map: the story tells them, and the map marks the ground.
//
// Where: International Crisis Group, CrisisWatch 150 (1 February 2016) and its issues for December 2015; the Geneva Academy's War
// Report 2016; for Ramadi and what Islamic State still held, AFP and NPR, 28 and 29 December 2015. `hurt` (how badly hit the
// ground is as the game begins, 0 to 100) is a guess, and so is which of the map's broad areas a front falls in.
export const WARS_OF_2016 = Object.freeze([
  { id: "war-syria", title: "The Syrian civil war", sideA: ["Syria"], sideB: ["Syrian opposition", "Islamic State"], startedDate: "2011-07-29", status: "active",
    cause: "An uprising against Bashar al-Assad that became a war", country: "Syria",
    zones: { Aleppo: 75, "Al-Bab": 45, Idlib: 40, Homs: 65, Hama: 25, Latakia: 15, "Ar-Raqqa": 40, "Deir ez-Zor": 45, Izra: 35 } },
  { id: "war-iraq-is", title: "The war with Islamic State in Iraq", sideA: ["Iraq"], sideB: ["Islamic State"], startedDate: "2014-01-01", status: "active",
    cause: "Islamic State took Mosul and much of the west", country: "Iraq", zones: { Mosul: 35, "Ar Rutbah": 60, Tikrit: 40, Kirkuk: 20 } },
  { id: "war-yemen", title: "The war in Yemen", sideA: ["Yemen", "Saudi Arabia"], sideB: ["Houthis"], startedDate: "2015-03-26", status: "active",
    cause: "The Houthis took the capital, and Saudi Arabia came in for the government", country: "Yemen", zones: { "Sa dah": 55, Haija: 40, "Sana a": 35, "Ta izz": 60, Marib: 30 } },
  { id: "war-donbas", title: "The war in eastern Ukraine", sideA: ["Ukraine"], sideB: ["Donetsk and Luhansk separatists"], startedDate: "2014-04-12", status: "ceasefire",
    cause: "Armed separatists, backed by Russia, took the east", country: "Ukraine", zones: { Donetsk: 50, Horlivka: 45, Luhansk: 40, Alchevsk: 35 } },
  { id: "war-afghanistan", title: "The war with the Taliban", sideA: ["Afghanistan"], sideB: ["Taliban"], startedDate: "2015-01-01", status: "active",
    cause: "The Taliban fight on against the government after most foreign troops left", country: "Afghanistan", zones: { "Lashkar Gah": 40, Kandahar: 25, Kunduz: 35, Jalalabad: 20 } },
  { id: "war-libya", title: "The war in Libya", sideA: ["Libya"], sideB: ["Islamic State in Libya"], startedDate: "2014-05-16", status: "active",
    cause: "Rival governments, and Islamic State in Sirte", country: "Libya", zones: { Benghazi: 45, Sirte: 40, Damah: 25 } },
  { id: "war-somalia", title: "The war with al-Shabaab", sideA: ["Somalia"], sideB: ["al-Shabaab"], startedDate: "2009-01-31", status: "active",
    cause: "Al-Shabaab fights the government and the African Union's troops", country: "Somalia", zones: { Mogadishu: 35, Baidoa: 30, Kismayo: 25 } },
  { id: "war-boko-haram", title: "The war with Boko Haram", sideA: ["Nigeria"], sideB: ["Boko Haram"], startedDate: "2009-07-26", status: "active",
    cause: "Boko Haram's rising in the north-east", country: "Nigeria", zones: { Maiduguri: 45, Yola: 15 } },
  { id: "war-south-sudan", title: "The war in South Sudan", sideA: ["South Sudan"], sideB: ["Machar's opposition"], startedDate: "2013-12-15", status: "ceasefire",
    cause: "The president and his former deputy turned on each other", country: "South Sudan", zones: { Bentiu: 45, Malakal: 50 } },
]);

// As the world keeps them: { wars, damage: { "<area id>": how badly hit } }. `regions`: the map's own features.
export const warsForWorld = (regions) => {
  const idOf = (country, name) => {
    const found = regions.filter((one) => one.properties.owner === country && one.properties.name === name);
    if (found.length !== 1) throw new Error(`${country}: ${found.length} areas called ${name}`);
    return String(found[0].properties.id);
  };
  const damage = {};
  const wars = WARS_OF_2016.map(({ zones, country, ...war }) => {
    const ids = Object.entries(zones).map(([name, hurt]) => { const id = idOf(country, name); damage[id] = hurt; return id; });
    return { ...war, endedDate: null, lastUpdatedDate: "2016-01-01", note: "", sourceEventIds: [], storylineIds: [], createdRound: 0, updatedRound: 0, zones: ids };
  });
  return { wars, damage };
};
