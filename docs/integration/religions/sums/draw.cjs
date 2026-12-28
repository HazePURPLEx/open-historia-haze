const { chromium } = require("playwright"), fs = require("fs");
(async () => {
  const { table, KEYS } = await import("/tmp/rel/table.mjs"), { provinceTable } = await import("/home/user/open-historia-haze/src/runtime/regions/provinces.js");
  const geo = JSON.parse(fs.readFileSync("/home/user/open-historia-haze/server/seed/bundled/rise-to-power/assets/regions.geojson"));
  const areaP = {}; for (const p of provinceTable()) for (const a of p.areas) areaP[a] = [p.id, p.from];
  const t = table(), COL = { C: "#4d86c6", M: "#3f9a6a", N: "#a9b0b5", H: "#d9843b", B: "#d8b638", J: "#7fc4dd", F: "#a5633f", O: "#59636b" };
  const lead = Object.fromEntries(Object.entries(t).map(([c, o]) => { const [k, v] = Object.entries(o.shares).sort((a, b) => b[1] - a[1])[0]; return [c, [k, v]]; }));
  const feats = geo.features.map((f) => ({ id: String(f.properties.id), g: f.geometry.type === "Polygon" ? [f.geometry.coordinates] : f.geometry.coordinates })).filter((f) => areaP[f.id]).map((f) => ({ g: f.g, p: areaP[f.id][0], c: areaP[f.id][1] }));
  const font = fs.readFileSync("/home/user/open-historia-haze/src/assets/fonts/figtree-latin-wght-normal.woff2").toString("base64");
  const b = await chromium.launch(), page = await b.newPage({ viewport: { width: 1400, height: 760 }, deviceScaleFactor: 2 });
  await page.setContent(`<style>@font-face{font-family:Figtree;src:url(data:font/woff2;base64,${font});font-weight:300 900}*{box-sizing:border-box}body{margin:0;background:#10161b;color:#f3f1ea;font:16px/1.45 Figtree}#r{position:relative;overflow:hidden;background:#10161b}canvas{display:block}
  .pill{background:#1a2128;border:1px solid #4d5963;border-radius:99px;padding:6px 14px;font-weight:600;font-size:15px}.on{background:#ffc04a;border-color:#ffc04a;color:#12171c}
  .key{position:absolute;display:flex;gap:16px;background:#1a2128;border-radius:99px;padding:7px 16px;font-size:14px}.key i{display:inline-block;width:14px;height:14px;border-radius:4px;margin-right:7px;vertical-align:-2px}
  .card{position:absolute;background:#1a2128;border:1px solid #333d46;border-radius:16px;padding:18px 20px}.soft{color:#b3bac0}h3{margin:0;font-size:22px;font-weight:800}
  .bar{height:9px;border-radius:5px;background:#2a333b;margin:3px 0 9px}.bar b{display:block;height:9px;border-radius:5px}.row{display:flex;justify-content:space-between;font-size:15px}</style><div id=r></div>`);
  await page.evaluate(() => document.fonts.load("600 16px Figtree"));
  const world = { w: 1400, h: 700, box: [-170, 180, 78, -56] };
  await page.evaluate(({ feats, lead, COL, world }) => {
    const merc = (la) => Math.log(Math.tan(Math.PI / 4 + (la * Math.PI) / 360)), mix = (a, b, s) => { const p = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)), A = p(a), B = p(b); return `rgb(${A.map((v, i) => Math.round(v + (B[i] - v) * s))})`; };
    window.map = (w, h, [x0, x1, y1, y0], colour, line) => {
      const c = document.createElement("canvas"); c.width = w * 2; c.height = h * 2; c.style.width = w + "px"; c.style.height = h + "px"; const g = c.getContext("2d"); g.scale(2, 2); g.fillStyle = "#10161b"; g.fillRect(0, 0, w, h);
      const s = Math.min(w / (x1 - x0), (h * 1) / ((merc(y1) - merc(y0)) * 180 / Math.PI)), ox = (w - s * (x1 - x0)) / 2, X = (lo) => ox + (lo - x0) * s, Y = (la) => ((merc(y1) - merc(Math.max(-80, Math.min(84, la)))) * 180 / Math.PI) * s;
      for (const f of feats) { const col = colour(f); if (!col) continue; g.fillStyle = col; g.strokeStyle = col; g.lineWidth = line; g.beginPath(); for (const poly of f.g) for (const ring of poly) { ring.forEach(([lo, la], i) => (i ? g.lineTo(X(lo), Y(la)) : g.moveTo(X(lo), Y(la)))); g.closePath(); } g.fill(); g.stroke(); }
      return { c, g, X, Y };
    };
    window.feats = feats; window.mix = mix;
    const r = document.getElementById("r"); r.style.width = world.w + "px"; r.style.height = world.h + "px";
    const m = window.map(world.w, world.h, world.box, (f) => { const l = lead[f.c]; return l ? mix("#59636b", COL[l[0]] || COL.O, 0.25 + 0.75 * Math.min(1, Math.max(0, (l[1] - 25) / 65))) : "#2a333b"; }, 0.5);
    r.append(m.c);
    r.insertAdjacentHTML("beforeend", `<div class=key style="left:50%;transform:translateX(-50%);bottom:16px;white-space:nowrap">${[["C", "Christianity"], ["M", "Islam"], ["H", "Hinduism"], ["B", "Buddhism"], ["J", "Judaism"], ["F", "Traditional and folk"], ["N", "No religion"]].map(([k, n]) => `<span><i style="background:${COL[k]}"></i>${n}</span>`).join("")}</div>`);
  }, { feats, lead, COL, world });
  await page.locator("#r").screenshot({ path: "/tmp/rel/world.png" });
  // --- The UK: a religion of his after two years and five.
  const uk2 = JSON.parse(fs.readFileSync("/tmp/rel/uk2.json")), uk5 = JSON.parse(fs.readFileSync("/tmp/rel/uk.json"));
  await page.evaluate(({ uk2, uk5 }) => {
    const r = document.getElementById("r"); r.innerHTML = ""; r.style.width = "1400px"; r.style.height = "640px";
    const steps = [0.05, 0.3, 1, 3, 6, 10, 20], shade = (v) => mix("#4a4230", "#ffc04a", Math.max(0, Math.min(1, v / 18)));
    [[uk2, "After 2 years", 0], [uk5, "After 5 years", 400]].forEach(([by, name, left]) => {
      const m = map(400, 640, [-8.6, 2.2, 59.2, 49.6], (f) => (f.p in by ? shade(by[f.p]) : f.c === "Ireland" || f.c === "France" ? "#1e262d" : null), 0.6); m.c.style.cssText += `;position:absolute;left:${left}px;top:0`; r.append(m.c);
      r.insertAdjacentHTML("beforeend", `<div style="position:absolute;left:${left + 20}px;top:18px;font-weight:800;font-size:20px">${name}</div>`);
    });
    r.insertAdjacentHTML("beforeend", `<div class=key style="left:20px;bottom:16px"><span class=soft>Of the people there</span>${[[1, "1%"], [5, "5%"], [10, "10%"], [15, "15%"]].map(([v, n]) => `<span><i style="background:${shade(v)}"></i>${n}</span>`).join("")}</div>`);
  }, { uk2, uk5 });
  // The two cards.
  const gb = Object.entries(t["United Kingdom"].shares).sort((a, b) => (a[0] === "O") - (b[0] === "O") || b[1] - a[1]);
  await page.evaluate(({ gb, KEYS, COL, pct, n }) => {
    const r = document.getElementById("r"), COLS = { ...COL, S: "#59636b" };
    r.insertAdjacentHTML("beforeend", `<div class=card style="left:830px;top:18px;width:545px"><div style="display:flex;justify-content:space-between;align-items:center"><h3>New Dawn</h3><span class=pill>Yours</span></div><div class=soft style="margin:2px 0 12px">Founded in London, January 2016</div>
      <div class=row><span>Followers, January 2021</span><b>${n}</b></div><div class=row><span>Of the United Kingdom</span><b>${pct}</b></div>
      <div style="display:flex;gap:8px;margin-top:14px"><span class="pill on">Begin it somewhere else</span><span class=pill>Build a place of worship</span></div></div>
      <div class=card style="left:830px;top:240px;width:545px"><div style="display:flex;justify-content:space-between;align-items:center"><h3>United Kingdom</h3><span class=soft>January 2016</span></div><div class=soft style="margin:2px 0 12px">One official religion, all others free</div>${gb.map(([k, v]) => `<div class=row><span>${KEYS[k]}</span><b>${v.toFixed(1)}%</b></div><div class=bar><b style="width:${v}%;background:${COLS[k]}"></b></div>`).join("")}</div>`);
  }, { gb, KEYS, COL, ...JSON.parse(fs.readFileSync("/tmp/rel/after5.json")) });
  await page.locator("#r").screenshot({ path: "/tmp/rel/uk.png" });
  await b.close();
})();
