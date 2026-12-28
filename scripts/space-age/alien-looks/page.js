// One picture at a time: ?what=<key>&w=&h= . `window.ready` is set when it stands.
import { pictures as bodies } from "./pictures.js";
import { spaces } from "./space.js";
import { three } from "./halls.js";
import { figures } from "./figures.js";
import { war } from "./war.js";
const pictures = { ...bodies, ...spaces, "three-ordin": three, war, figures }, ask = new URLSearchParams(location.search), canvas = document.querySelector("canvas"), w = Number(ask.get("w") || 800), h = Number(ask.get("h") || 800);
canvas.width = w; canvas.height = h; const began = performance.now();
pictures[ask.get("what")](canvas, w, h, ask).then((told) => { window.told = { ms: Math.round(performance.now() - began), ...told }; window.ready = true; }).catch((e) => { console.error(e.stack); window.ready = true; });
