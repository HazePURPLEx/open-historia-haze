// What a city's screen does once he has gone on from it in his menus: it goes back to the map, and the game stays up. Read through the React compiler, as the game itself is built: that compiler looks at what a handler uses while the page is drawn.
import assert from "node:assert/strict";
import fs from "node:fs";
import { createRequire } from "node:module";
import test from "node:test";
import { fileURLToPath } from "node:url";
import { cityBy } from "../../../runtime/space/age/greatCities.js";

const require = createRequire(import.meta.url), { transformSync: babel } = require("@babel/core"), { transformSync: esbuild } = require("esbuild"), { createElement } = require("react"), { renderToStaticMarkup } = require("react-dom/server");
const url = new URL("./CityWalk.jsx", import.meta.url);

/** The screen with the save given, and everything round it (the 3D, the seat, the sounds) left out. */
const screen = (save) => {
  const code = esbuild(babel(fs.readFileSync(url, "utf8"), { filename: fileURLToPath(url), babelrc: false, configFile: false, parserOpts: { plugins: ["jsx"] }, plugins: ["babel-plugin-react-compiler"] }).code, { loader: "jsx", jsx: "automatic", format: "cjs", define: { "import.meta.env": "{}" } }).code;
  const none = new Proxy({}, { get: (_, key) => (key === "__esModule" ? true : key === "SEES" ? 60 : () => null) }), mod = { exports: {} };
  const given = (id) => (!id.startsWith(".") ? (id === "react-dom" ? { createPortal: (what) => what } : require(id)) : id.endsWith("greatCities.js") ? { ...none, cityBy, saysInCity: () => "", folkInCity: () => [] } : id.endsWith("useSeat.js") ? { useSeat: () => "map", useSlowTime() {} } : id.endsWith("useRuntimeState.js") ? { useRuntimeState: (key, pick) => pick(save[key]) } : none);
  new Function("require", "module", "exports", "document", code)(given, mod, mod.exports, { body: {} }); return mod.exports.default;
};

test("a city he has left is drawn without a fault, whatever became of him", () => {
  const gameDate = "2016-05-12";
  for (const save of [{ world: {}, game: { gameDate } }, { world: null, game: null }]) assert.match(renderToStaticMarkup(createElement(screen(save), { place: "p:r373-6:3", onShip() {}, onEnd() {} })), /oh-station/);
});
