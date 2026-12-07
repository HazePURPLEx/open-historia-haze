#!/usr/bin/env node
/*! Open Historia — a personal mod manager © 2026 HazePURPLEx, AGPL-3.0-or-later (see LICENSE). */
// A mod is a set of changes to the game, kept as a patch file in mods/ and
// listed in mods/mods.json. This puts together a playable copy of the game:
// the base (the game version the mods sit on), every mod that is on, in
// order, and this manager, on its own branch ("modded" unless mods.json says
// otherwise). Nothing here touches any other branch.
//
//   npm run mods                        list the mods, and which are on
//   npm run mods -- on <id>             switch a mod on
//   npm run mods -- off <id>            switch a mod off
//   npm run mods -- add <id> <branch> [name]
//                                       make a mod from a branch: everything it changes on top of the game
//   npm run mods -- update              fetch the newest base
//   npm run mods -- build [--offline]   build the modded copy, then: npm run build
//   npm run mods -- catalog             rebuild the text catalog (needs npm ci first)
//
// The text catalog (public/lang/catalog-en.json) is never part of a mod: it is
// rebuilt from the code after the mods go in, so two mods never clash over it.

import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";

const run = (command, args, { cwd, allowFail = false, quiet = false } = {}) => {
  try {
    return execFileSync(command, args, { cwd, encoding: "utf8", stdio: ["ignore", "pipe", quiet ? "ignore" : "pipe"], maxBuffer: 1 << 28 }).trim();
  } catch (error) {
    if (allowFail) return null;
    const why = (error.stderr || error.stdout || error.message || "").toString().trim();
    throw new Error(`${command} ${args.join(" ")} failed${why ? `:\n${why}` : ""}`);
  }
};

const ROOT = run("git", ["rev-parse", "--show-toplevel"], { allowFail: true });
if (!ROOT) {
  console.error("Run this from inside the game's folder (a git checkout).");
  process.exit(1);
}
const git = (args, options = {}) => run("git", args, { cwd: ROOT, ...options });
// Git with no line-ending conversion (Windows turns LF into CRLF on checkout by default, and a patch
// written with one never fits files written with the other).
const rawGit = (args, options = {}) => git(["-c", "core.autocrlf=false", "-c", "core.eol=lf", ...args], options);
// A patch as written, with any CRLF a Windows checkout put into it taken back out.
const readPatch = (file) => readFileSync(file, "utf8").replace(/\r\n/g, "\n");
const MODS = path.join(ROOT, "mods");
const CONFIG = path.join(MODS, "mods.json");
const CATALOG = "public/lang/catalog-en.json";
// What a mod never carries: the catalog, and the manager itself.
const LEFT_OUT = [`:(exclude)${CATALOG}`, ":(exclude)mods", ":(exclude)scripts/mods.mjs"];

const readConfig = () => {
  if (!existsSync(CONFIG)) throw new Error("No mods/mods.json here. Switch to the branch that has the mod manager (mods, or modded).");
  return JSON.parse(readFileSync(CONFIG, "utf8"));
};
const saveConfig = (config) => writeFileSync(CONFIG, `${JSON.stringify(config, null, 2)}\n`);
const baseRef = (config) => `refs/remotes/mods-base/${config.base.branch}`;
const modOf = (config, id) => {
  const mod = config.mods.find((entry) => entry.id === id);
  if (!mod) throw new Error(`There is no mod "${id}". These are: ${config.mods.map((entry) => entry.id).join(", ") || "none yet"}.`);
  return mod;
};
const fetchBase = (config) => {
  console.log(`Fetching the base: ${config.base.repo} (${config.base.branch})…`);
  git(["fetch", "--no-tags", config.base.repo, `+refs/heads/${config.base.branch}:${baseRef(config)}`]);
};
const haveBase = (config) => git(["rev-parse", "--verify", "--quiet", baseRef(config)], { allowFail: true, quiet: true }) !== null;
// Changes to mods/ itself (switching mods on and off, a new mod) are fine: the build carries them over.
const clean = () => git(["status", "--porcelain", "--untracked-files=no", "--", ".", ":(exclude)mods"]) === "";
// Every file in mods/, as it is now, to put back after the branch changes.
const readMods = () => readdirSync(MODS, { withFileTypes: true }).filter((entry) => entry.isFile()).map((entry) => [entry.name, readFileSync(path.join(MODS, entry.name))]);
// A commit needs a name and an email; if git has none set, the mods sign as "mods".
const identity = () => (git(["config", "user.email"], { allowFail: true, quiet: true }) ? [] : ["-c", "user.name=mods", "-c", "user.email=mods@localhost"]);

const list = () => {
  const config = readConfig();
  console.log(`Base: ${config.base.repo} (${config.base.branch})`);
  console.log(`Builds to the branch: ${config.buildBranch}\n`);
  if (config.mods.length === 0) console.log("No mods yet. Make one with: npm run mods -- add <id> <branch> [name]");
  config.mods.forEach((mod, index) => {
    const needs = mod.needs?.length ? `  (needs ${mod.needs.join(", ")})` : "";
    console.log(`${String(index + 1).padStart(2)}. [${mod.enabled ? "on " : "off"}] ${mod.id}: ${mod.name}${needs}`);
  });
};

const toggle = (id, enabled) => {
  const config = readConfig();
  const mod = modOf(config, id);
  mod.enabled = enabled;
  if (enabled) for (const need of mod.needs ?? []) if (!modOf(config, need).enabled) console.log(`Note: ${id} needs ${need}, which is off. Switch it on too.`);
  if (!enabled) for (const other of config.mods) if (other.enabled && other.needs?.includes(id)) console.log(`Note: ${other.id} needs ${id}, so it will be skipped while ${id} is off.`);
  saveConfig(config);
  console.log(`${id} is now ${enabled ? "on" : "off"}. Run: npm run mods -- build`);
};

const add = (id, branch, name) => {
  if (!id || !branch) throw new Error("Usage: npm run mods -- add <id> <branch> [name]");
  if (!/^[a-z0-9][a-z0-9-]*$/.test(id)) throw new Error("A mod's id is lower-case letters, numbers and dashes, like my-mod.");
  const config = readConfig();
  if (config.mods.some((mod) => mod.id === id)) throw new Error(`There is already a mod "${id}".`);
  if (!haveBase(config)) fetchBase(config);
  // Only what the branch itself adds: measured from where it left this copy, so a branch started on the
  // modded copy doesn't take the other mods with it; it needs them instead.
  const from = git(["merge-base", "HEAD", branch]);
  const onBase = from === git(["rev-parse", baseRef(config)]) || git(["merge-base", "--is-ancestor", from, baseRef(config)], { allowFail: true, quiet: true }) !== null;
  const needs = onBase ? [] : config.mods.filter((mod) => mod.enabled).map((mod) => mod.id);
  const patch = git(["diff", "--binary", "--full-index", from, branch, "--", ".", ...LEFT_OUT]);
  if (!patch) throw new Error(`${branch} changes nothing on top of the base.`);
  const file = `${id}.patch`;
  writeFileSync(path.join(MODS, file), `${patch}\n`);
  config.mods.push({ id, name: name || id, file, enabled: true, needs });
  saveConfig(config);
  console.log(`Made the mod ${id} from ${branch} (mods/${file})${needs.length ? `, on top of ${needs.join(", ")}` : ""}. It is on. Commit mods/ to keep it, then: npm run mods -- build`);
};

const catalog = ({ commit = true } = {}) => {
  if (!existsSync(path.join(ROOT, "node_modules", "@babel", "parser"))) {
    console.log("Skipped the text catalog: run npm ci first, then npm run mods -- catalog.");
    return;
  }
  run(process.execPath, ["scripts/i18n/build-catalog.mjs"], { cwd: ROOT });
  if (commit && git(["status", "--porcelain", "--", "public/lang"]) !== "") {
    git(["add", "public/lang"]);
    git([...identity(), "commit", "-q", "-m", "Mods: text catalog rebuilt"]);
    console.log("Rebuilt the text catalog.");
  }
};

const build = ({ offline }) => {
  const config = readConfig();
  if (!clean()) throw new Error("You have changes to the game that aren't committed. Commit or stash them first, so nothing is lost.");
  // Everything the build needs, read before the branch changes under us: the mods folder as it is now
  // (with any mods just switched on or off), and the manager itself.
  const modFiles = readMods();
  const managerScript = readFileSync(path.join(ROOT, "scripts", "mods.mjs"));
  const patches = new Map(config.mods.filter((mod) => mod.enabled).map((mod) => [mod.id, readPatch(path.join(MODS, mod.file))]));
  if (!offline) fetchBase(config);
  else if (!haveBase(config)) throw new Error("No base fetched yet: run without --offline once.");
  const base = git(["rev-parse", "--short", baseRef(config)]);
  rawGit(["checkout", "-q", "-f", "-B", config.buildBranch, baseRef(config)]);
  const work = mkdtempSync(path.join(tmpdir(), "oh-mods-"));
  const applied = [];
  const skipped = [];
  try {
    for (const mod of config.mods) {
      if (!mod.enabled) continue;
      const missing = (mod.needs ?? []).filter((need) => !applied.includes(need));
      if (missing.length) {
        skipped.push(`${mod.id} (needs ${missing.join(", ")})`);
        continue;
      }
      const file = path.join(work, `${mod.id}.patch`);
      writeFileSync(file, patches.get(mod.id));
      const ok = rawGit(["apply", "--3way", "--index", "--whitespace=nowarn", file], { allowFail: true }) !== null;
      const clashes = git(["diff", "--name-only", "--diff-filter=U"]);
      if (!ok || clashes) {
        rawGit(["reset", "-q", "--hard"]);
        skipped.push(`${mod.id} (doesn't fit this version of the game${clashes ? `: ${clashes.split("\n").join(", ")}` : ""})`);
        continue;
      }
      git([...identity(), "commit", "-q", "-m", `Mod: ${mod.id}\n\n${mod.name}`]);
      applied.push(mod.id);
    }
  } finally {
    rmSync(work, { recursive: true, force: true });
  }
  // The manager and the mods folder come along, so the modded copy can be rebuilt from itself.
  mkdirSync(MODS, { recursive: true });
  for (const [name, content] of modFiles) writeFileSync(path.join(MODS, name), content);
  writeFileSync(path.join(ROOT, "scripts", "mods.mjs"), managerScript);
  const packagePath = path.join(ROOT, "package.json");
  const pack = JSON.parse(readFileSync(packagePath, "utf8"));
  if (pack.scripts?.mods !== "node scripts/mods.mjs") {
    pack.scripts = { ...pack.scripts, mods: "node scripts/mods.mjs" };
    writeFileSync(packagePath, `${JSON.stringify(pack, null, 2)}\n`);
  }
  git(["add", "mods", "scripts/mods.mjs", "package.json"]);
  git([...identity(), "commit", "-q", "-m", "Mods: the mod manager"]);
  catalog();
  console.log(`\nBuilt ${config.buildBranch}: the base (${base}) with ${applied.length ? applied.join(", ") : "no mods"}.`);
  if (skipped.length) console.log(`Skipped: ${skipped.join("; ")}.`);
  console.log("Next: npm ci (the first time, or after an update), then npm run build, then start the game as usual.");
};

const [command = "list", ...rest] = process.argv.slice(2);
try {
  if (command === "list") list();
  else if (command === "on") toggle(rest[0], true);
  else if (command === "off") toggle(rest[0], false);
  else if (command === "add") add(rest[0], rest[1], rest.slice(2).join(" "));
  else if (command === "update") fetchBase(readConfig());
  else if (command === "build") build({ offline: rest.includes("--offline") });
  else if (command === "catalog") catalog();
  else throw new Error(`No command "${command}". Try: list, on, off, add, update, build, catalog.`);
} catch (error) {
  console.error(error.message);
  process.exit(1);
}
