// The kinds of horns, ears, tails and wings there are (parts.js makes them). By themselves, so that naming one needn't bring three.js.

// `real`: cut off a finished model and fetched when somebody wears it (real.js). `late`: not among those the AI is told of when it describes somebody (page/describe.js).
export const KINDS = [
  { key: "horn", label: "Horn", place: "temples", both: true, colour: "#4a3b32" }, { key: "ram", label: "Curled horn", place: "temples", both: true, colour: "#5b4a3c" }, { key: "unicorn", label: "Twisted horn", place: "forehead", both: false, colour: "#e8dcc4" },
  { key: "ridged", label: "Ridged horn", place: "temples", both: true, colour: "#2b2a29", real: true, late: true },
  { key: "elf", label: "Pointed ear", place: "ears", both: true, colour: "skin" }, { key: "cat", label: "Cat ear", place: "crown", both: true, colour: "hair" }, { key: "bunny", label: "Bunny ear", place: "crown", both: true, colour: "#d9c9b8" },
  { key: "antenna", label: "Antenna", place: "forehead", both: true, colour: "skin" }, { key: "fin", label: "Fin", place: "crown", both: false, colour: "#4c8a86" }, { key: "spikes", label: "Row of spikes", place: "spine", both: false, colour: "#54443a" },
  { key: "tail", label: "Tail", place: "lowerback", both: false, colour: "skin" }, { key: "fluffy", label: "Bushy tail", place: "lowerback", both: false, colour: "hair" }, { key: "devil", label: "Pointed tail", place: "lowerback", both: false, colour: "#8a2f2a" },
  { key: "bat", label: "Bat wing", place: "upperback", both: true, colour: "#3a2a2a" }, { key: "feather", label: "Feathered wing", place: "upperback", both: true, colour: "#e9e4da" },
  { key: "tentacle", label: "Tentacle", place: "upperback", both: true, colour: "skin" }, { key: "listener", label: "Listening ear", place: "ears", both: true, colour: "skin" },
  { key: "gem", label: "Gem", place: "forehead", both: false, colour: "#58c7b8" }, { key: "drawn", label: "Draw your own", place: "crown", both: false, colour: "skin" },
  { key: "free", label: "Drawn part", place: "chest", both: false, colour: "skin" },
];
