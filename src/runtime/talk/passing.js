/*! Open Historia — who walks the streets of a city of his, and what they say as he goes by © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The game writes these lines itself, so a full street costs no request. Each stands under what has to be true of the city that day: what was built lately, what
// runs short, how far the air has come, the hour. Nobody's name is in one, so each is a whole line of the catalogue. Pure.
import { bornFromAge } from "../ages.js";
import { normalizeCircle, withPerson, withStage } from "../circle.js";
import { addGameDays } from "../gameDates.js";
import { ageOf } from "../space/age/record.js";
import { giftsAt } from "../space/age/green.js";
import { spotSaid } from "../space/age/him.js";
import { drawnAs, localsAt } from "../space/age/locals.js";
import { othersOf } from "../space/age/others.js";
import { piratesOn } from "../space/age/pirates.js";
import { runsShort } from "../space/age/runsShort.js";
import { pickOf } from "../space/age/waits.js";
import { partOfDay } from "./where.js";

const NEW = Object.freeze({
  homes: ["We got one of the new flats. It has two windows. Two!", "They're giving the new homes to people with children first. Fair enough."],
  farm: ["Did you try the tomatoes from the new farm? They taste like something.", "My sister runs the pumps at the new farm. She smells of basil all day."],
  water: ["The showers are hot since they opened the new water plant.", "The new water plant hums at night. You stop hearing it."],
  power: ["No more dim evenings since the new power field came on.", "They say the new power field could light three cities."],
  mine: ["The new mine's hiring. Hard work, good money.", "You can feel the new mine through your boots when they blast."],
  works: ["My brother started at the new works. He's never home now.", "Half of what I'm wearing was made at the new works."],
  lab: ["The lights in the new lab are on all night. What are they doing in there?", "I clean at the new lab. I'm not allowed to say a thing, so don't ask."],
  shipyard: ["Have you been down to the new shipyard? You feel very small.", "They're building something big at the new shipyard."],
  port: ["Real coffee came in at the new port this morning. Hurry.", "Every hour another ship at the new port. I still look up."],
  garrison: ["The soldiers at the new garrison are polite, at least.", "I sleep better with the new garrison there. My neighbour doesn't."],
  park: ["Meet me in the new park later? They have ducks.", "I took my shoes off in the new park. Real grass."],
  air: ["It's easier to breathe since the new air works. Or I imagine it.", "The new air works look like two giants having a talk."],
});
const SHORT = Object.freeze({ people: ["Soup again. They say there isn't enough food coming.", "The shelves were half empty this morning."], building: ["No metal, so no work today. Again."], ships: ["The ships are standing still. No fuel, they say."], energy: ["The lights went out twice last night.", "They've turned the heating down again. Feel my hands."] });
// What happened to a dome, and to those who lived there: the plot's own row (`lost`, and `on`, the day it is mended), the cards of the dead (`died`), and space's own news of a shooting (onFoot.js).
const LOST = ["We all heard the dome go. I still hear it.", "They shut the passage to the lost dome. The lights are off in there."], MENDED = ["There's air in the lost dome again. I went in and just stood there."];
const DIED = ["Somebody died here not long ago. People left flowers.", "I knew somebody who died here. I walk the long way round now."];
const SHOT = ["There was shooting here. I still look at every window.", "You heard about the shooting? Everybody knew somebody."];
// Those who aren't of the Earth (others.js), the first year he knows them, and as long as the Liss trade with him.
const MET = ["So we're not alone out here. I keep saying it out loud.", "My daughter wants to know what they eat. The others. Out there."], LISS = ["The Liss are trading with us now. Did you ever think you'd see that?"];
// A day of his that they keep every year (legend.js), on the day and in the week before it.
const HOLIDAY = ["Happy holiday! Come on, nobody works today.", "They let us all off today. My feet don't know what to do."], SOON = ["Are you coming out for the holiday? Everybody is."];
const PIRATES = ["My parcel never came. Pirates, they say.", "Somebody should do something about those pirates."];
const OPEN = ["My daughter ran outside today without a mask. She thinks that's normal.", "It rained this morning. Everybody just stood there."];
const DOMED = ["I dreamt I was outside and it was fine. Then I woke up.", "There's a crack in our dome, or it's a scratch. I look at it every day."];
const HOURS = Object.freeze({ day: ["Morning! Is it morning? I just came off a shift.", "I'm late, I'm late.", "Lunch at the usual place?"], evening: ["One drink. One. I mean it this time.", "Look at that light. You don't get that on Earth.", "Are you coming to the bar later?"], night: ["You're up late.", "Quiet tonight.", "Mind how you go. The lamps are out down there."] });
const HIM = ["Is that who I think it is? Don't stare.", "It's really him. Say something. No, you say something.", "He's taller than on the news.", "Thank you for all this. Really."];
const LATELY = 365, SADLY = 90;

/** Every line that is true there now: the newest thing first. */
export const linesNow = (world, colony, { date, hour }) => {
  const since = addGameDays(date, -LATELY), built = [...colony.plots].filter((one) => !one.was && !one.lost && one.on <= date && one.on > since).sort((a, b) => b.on.localeCompare(a.on))[0], short = runsShort(world, date).find((one) => one.out);
  const lost = colony.plots.filter((one) => one.lost && one.lost <= date), died = normalizeCircle(world?.circle).people.some((one) => one.status === "dead" && one.died && one.died <= date && one.died > addGameDays(date, -SADLY) && one.where.toLowerCase() === spotSaid(world, colony.id, date).toLowerCase());
  const others = othersOf(world), day = (many) => addGameDays(date, many).slice(-5), kept = (ageOf(world).legend || []).filter((one) => one?.yearly && one.on && one.yearly.since <= date && (!one.yearly.at || [colony.id, colony.base].includes(one.yearly.at))).map((one) => one.on.slice(-5));
  return [...(kept.includes(day(0)) ? HOLIDAY : [1, 2, 3, 4, 5, 6, 7].some((many) => kept.includes(day(many))) ? SOON : []), ...(lost.some((one) => one.on > date) ? LOST : lost.some((one) => one.on > since) ? MENDED : []), ...(ageOf(world).told.some((one) => one.what === "shot" && one.id === colony.id && one.on <= date && one.on > addGameDays(date, -SADLY)) ? SHOT : []), ...(died ? DIED : []), ...(others.some((one) => one.met && one.met <= date && one.met > since) ? MET : []), ...(others.some((one) => one.id === "liss" && one.traded && one.traded <= date && one.traded > since) ? LISS : []), ...(built ? NEW[built.what] || [] : []), ...(short ? SHORT[short.line] || [] : []), ...(piratesOn(world, date)?.took ? PIRATES : []), ...(giftsAt(world, colony.place, date).open ? OPEN : DOMED), ...HOURS[partOfDay(hour)], ...HIM];
};
/** What somebody says as he goes by; another line each time he meets them (`times`). */
export const saysNow = (world, colony, name, { date, hour, times = 0 }) => { const lines = linesNow(world, colony, { date, hour }); return lines[(pickOf(`${name} ${date}`, lines.length) + times) % lines.length]; };
/** Those who are out in the street: [{ name, who: "her" | "him", age, good, born }], the same all year. All are grown up (locals.js). */
export const streetFolk = (colony, date, many) => localsAt(`street ${colony.id}`, date, many).map(({ who }) => ({ ...who, drawn: drawnAs(who.name), age: Number(date.split("-")[0]) - Number(who.born.split("-")[0]) }));
/** Somebody he has stopped to talk to, among the people he knows from then on, as whoever he meets is. */
export const metHere = (world, colony, { name, born = "", age = 0, role }, date) => {
  const circle = normalizeCircle(world?.circle);
  if (circle.people.some((one) => one.name.toLowerCase() === name.toLowerCase())) return world;
  const place = spotSaid(world, colony.id, date);
  return { ...world, circle: withPerson(circle, withStage({ name, group: "people", role, where: place, met: `in the street in ${colony.name}`, born: born || bornFromAge(age, date) }, "met", date)) };
};
