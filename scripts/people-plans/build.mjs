/*! Open Historia — builds the trial page of people's plans © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// node scripts/people-plans/build.mjs <folder>: one index.html, a script and a style beside it.
import { fileURLToPath } from "node:url";
import react from "@vitejs/plugin-react";
import { build } from "vite";

// The page needs none of the models that run on the device (translator, search by meaning), so their workers stay out of it.
const noWorkers = { name: "no-workers", enforce: "pre", transform: (code, id) => code.includes("new Worker(new URL(") && !id.includes("node_modules") ? { code: code.replace(/new URL\("[^"]+", import\.meta\.url\)/g, '""'), map: null } : null };
await build({ configFile: false, root: fileURLToPath(new URL(".", import.meta.url)), base: "./", plugins: [noWorkers, react()], publicDir: false, logLevel: "warn", build: { outDir: process.argv[2], emptyOutDir: false, target: "es2022", assetsInlineLimit: 0, chunkSizeWarningLimit: 9999, rollupOptions: { output: { inlineDynamicImports: true } } } });
