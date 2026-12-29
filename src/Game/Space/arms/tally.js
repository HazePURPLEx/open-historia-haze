/*! Open Historia — what a fight on foot came to, gathered for the save © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// A fight tells one thing after another (fight.js `tell`). Here they are kept until it has been quiet for a while, he opens something or he goes, and then written down
// in one go (runtime/space/age/onFoot.js withFoughtOn). Whoever had no air left is counted with their dome, not by themselves. A robot is nobody, and isn't counted. Pure.
export const QUIET = 10;

/** `lives(one)`: whether somebody lives there, or is a guest. */
export const createTally = ({ quiet = QUIET, lives = () => true } = {}) => {
  let killed = [], lost = [], choked = [], still = 0; const written = new Set();
  return {
    get empty() { return !killed.length && !lost.length; },
    told(what, more) {
      if (what === "man" && !more.row?.built) { if (more.choked) choked.push({ name: more.name || "", x: more.x, z: more.z }); else killed.push({ name: more.name || "", lives: lives(more) }); still = 0; }
      if (what === "lost" && !lost.includes(more)) { lost.push(more); still = 0; }
    },
    /** Some time goes by. Whether it has been quiet for long enough to write it down. */
    due(dt) { still += dt; return still >= quiet && (killed.length > 0 || lost.length > 0); },
    /** { killed, lost }, and it begins again. `air`: leak.js. When he goes (`leaves`), a dome with a pane gone loses its air behind him. */
    take(air = null, leaves = false) {
      const all = leaves && air ? [...new Set([...lost, ...air.leaking()])].filter((at) => !written.has(at)) : lost, under = (one) => air?.domes[air.under(one.x, one.z)]?.at ?? -1, named = choked.filter(({ name }) => name).map((one) => ({ ...one, at: under(one) }));
      // (Whoever dies in a dome that was written down before is among its dead already: only their card is left to say so.)
      const done = { killed: [...killed, ...named.filter(({ at }) => written.has(at)).map(({ name }) => ({ name, counted: true }))], lost: all.map((at) => ({ at, names: named.filter((one) => one.at === at).map(({ name }) => name) })) };
      for (const at of all) written.add(at); choked = choked.filter((one) => !written.has(under(one))); killed = []; lost = []; still = 0; return done;
    },
  };
};
