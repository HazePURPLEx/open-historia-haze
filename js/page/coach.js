// The first time, and only then: one line at a time saying what to press next, until he has made a move of his own. It goes when he says so.
import { button, el } from "./ui.js";
import { note } from "./keep.js"; import { thing } from "./scene.js";
export const createCoach = (app) => {
  const box = el("div", { class: "coach", role: "status", hidden: true }), words = el("span"), skip = button("Hide tips", () => end(), { class: "quiet" }); box.append(words, skip); let step = null, base = 0;
  const seen = () => thing(note.read("maker-seen")) || {}, clear = () => { app.clearTop = box.hidden ? 0 : 54; app.root.style.setProperty("--clear", `${app.clearTop}px`); }, end = () => { step = null; box.hidden = true; clear(); note.write("maker-seen", { ...seen(), coach: 1 }); };
  // Each: what to say, and how it is known that it's done.
  const STEPS = [
    [() => `This is ${app.move.name}. Press Stop, then change anything you like.`, () => !app.playing],
    [() => "Press him or her to take hold.", () => app.sel],
    [() => "Pull any round handle. The rest of the body follows.", () => app.dirty],
    [() => "Good. Now press Add pose.", () => app.move.poses.length > base],
    [() => "Change them again: they'll move from the last pose into this one.", () => { const l = app.move.poses, a = l[app.p - 1]; return a && JSON.stringify([a.him, a.her, a.links]) !== JSON.stringify([app.pose.him, app.pose.her, app.pose.links]); }],
    [() => "Press Play to watch it.", () => app.playing],
    [() => "That's a move of your own. Save keeps it, and Words is where you choose what sets it off.", () => app.id],
  ];
  const look = () => { if (step === null || app.closed) return; while (step < STEPS.length && STEPS[step][1]()) { step += 1; if (step === 3) base = app.move.poses.length; } if (step >= STEPS.length) { end(); return; } const say = STEPS[step][0](); if (words.textContent !== say) words.textContent = say; box.hidden = app.fitting || Boolean(app.colours?.on); clear(); };
  return { box, look, get on() { return step !== null; }, begin() { if (seen().coach || step !== null) return; step = app.playing ? 0 : 1; base = app.move.poses.length; look(); }, end };
};
