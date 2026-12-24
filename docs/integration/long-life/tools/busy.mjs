// A stand-in that tells things, the same every time: people met, deals, updates, nights, small news.
const FIRST = "Amara,Bella,Cora,Dana,Esme,Freya,Greta,Hana,Isla,Jade,Kira,Lena,Maud,Nora,Oona,Petra,Quinn,Rhea,Sana,Tess".split(","), LAST = "Aldous,Brandt,Calder,Doyle,Easton,Farrow,Grieve,Hobbs,Imber,Jarrow,Kemp,Lomax,Marsden,Nettle,Orme,Pike,Quarles,Rudd,Selby,Thorn".split(",");
const add = (d, n) => { const x = new Date(`${d}T00:00Z`); x.setUTCDate(x.getUTCDate() + n); return x.toISOString().slice(0, 10); };
export const busy = ({ from, to, world }) => {
  const [y, m] = to.split("-").map(Number), k = (y - 2016) * 12 + m, who = (j) => `${FIRST[(k * 3 + j) % 20]} ${LAST[(k * 7 + j * 5) % 20]}${k > 40 ? ` ${["Vane", "Frost", "Gale"][k % 3]}` : ""}`, lines = [], mid = add(from, 9) < to ? add(from, 9) : to;
  for (let j = 0; j < 3; j += 1) lines.push(`circle add | name: ${who(j)} | group: people | role: ${["Buyer for a chain of shops", "Neighbour", "Engineer"][j]} | where: London | standing: warm`);
  const people = world.circle.people.filter((p) => p.group === "people" && p.status !== "dead");
  const old = people[k % people.length]; if (old) lines.push(`circle update | name: ${old.name} | standing: close | feels: glad you kept in touch in ${to.slice(0, 7)} | deed: rang you about the ${["harbour", "market", "school", "theatre"][k % 4]}`);
  lines.push(`circle update | name: Tom Ashby | deed: opened a workshop, the ${k}th | orders: done`);
  lines.push(`venture update | name: Wave | audience: +${500 + k * 10} | quality: ${Math.min(95, 60 + (k % 30))} | momentum: ${["rising", "steady", "falling"][k % 3]}${k % 3 === 0 ? ` | release: Update ${k}` : ""}`);
  if (k % 2 === 0) lines.push(`deal add | with: ${LAST[k % 20]} Freight ${k} | about: loaders for depot ${k} | venture: Northline Loaders`, `deal offer | with: ${LAST[k % 20]} Freight ${k} | amount: ${10000 + k * 100} | every: month`);
  if (k % 4 === 0) lines.push(`deal update | with: ${LAST[(k - 2 + 20) % 20]} Freight ${k - 2} | they accept: yes`);
  if (k % 3 === 0) lines.push(`night | with: Elena Park | dates: ${mid}`);
  const events = [{ date: mid, title: `${["Dockers", "Teachers", "Drivers", "Nurses"][k % 4]} call off a strike in Leeds`, description: `Talks end late in the evening in ${to.slice(0, 7)}, and work goes on as before.`, importance: "minor", kind: "world", tags: [], impacts: {} },
    { date: to, title: `Northline shows loader number ${k}`, description: `Rowan Marsh's company shows a new loader at the docks in ${to.slice(0, 7)}. Trade papers like it.`, importance: "minor", kind: "world", tags: [], impacts: {}, playerRelated: true }];
  return { events, characterUpdates: lines.join("\n") };
};
