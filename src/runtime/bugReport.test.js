/*! Open Historia — a bug report, filled in: tests © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import test, { beforeEach } from "node:test";
import assert from "node:assert/strict";
import { appOf, bugReportBody, bugReportUrl, forgetBuild, readBuild, screenOf, systemOf, versionOf } from "./bugReport.js";
import { REPORT_BUG_URL } from "./communityLinks.js";

const FIREFOX = "Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:146.0) Gecko/20100101 Firefox/146.0";
const APP = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) open-historia-fate/0.0.9 Chrome/140.0.0.0 Electron/38.1.0 Safari/537.36";
const json = (body) => new Response(JSON.stringify(body), { headers: { "content-type": "application/json" } });
beforeEach(forgetBuild);

test("it opens a new issue on our own repository, that the team finds by its title", () => {
  const url = new URL(bugReportUrl({ scenario: "Fate: Rise to Power 1.2", date: "2016-01-01", agent: FIREFOX }));
  assert.equal(`${url.origin}${url.pathname}`, REPORT_BUG_URL);
  assert.equal(REPORT_BUG_URL, "https://github.com/HazePURPLEx/open-historia-haze/issues/new");
  assert.deepEqual([...url.searchParams.keys()], ["title", "body"], "no labels: GitHub shows a player who may not set them no page at all");
  assert.equal(url.searchParams.get("title"), "[Bug] ");
  const body = url.searchParams.get("body");
  for (const line of ["**What happened?**", "**What should have happened?**", "- System: Windows", "- Scenario: `Fate: Rise to Power 1.2`", "- Game date: 2016-01-01"]) assert.ok(body.includes(line), line);
  assert.equal(bugReportUrl({}, ""), "", "nowhere to report to: no button");
});

test("the screen is told by its own name, never by who or what is on it", () => {
  assert.equal(screenOf({ mapMode: "political" }), "Map (Political)");
  assert.equal(screenOf({ mapMode: "net", drawer: "Advisor" }), "Advisor, over Map (The Net)");
  assert.equal(screenOf({ space: true, mapMode: "political" }), "Space");
  assert.equal(screenOf({ panel: "people", spot: { screen: "people", tab: "circle", name: "Maya Osei", said: "Maya Osei" } }), "People (circle), over Map");
  assert.equal(screenOf({ panel: "social", spot: { screen: "phone", app: "texts", who: "Maya Osei" } }), "Phone (texts), over Map");
  assert.equal(screenOf({ panel: "business", spot: { screen: "business", tab: "osei", one: "Osei Ltd" } }), "Business, over Map", "a company's page is not named");
  assert.equal(screenOf({ panel: "power", spot: { screen: "people", tab: "circle" } }), "Power, over Map", "a spot of another screen is not this one's page");
  assert.equal(screenOf({ panel: "people", spot: { screen: "people", tab: "Maya Osei" } }), "People, over Map");
  assert.equal(screenOf({ panel: "constructor" }), "Map");
});

test("which system, app and version", async () => {
  assert.deepEqual(systemOf(FIREFOX), { system: "Windows", browser: "Firefox 146" });
  assert.deepEqual(systemOf(APP), { system: "Windows", browser: "" });
  assert.equal(systemOf("Mozilla/5.0 (Linux; Android 15) AppleWebKit/537.36 Chrome/140.0 Mobile Safari/537.36").system, "Android");
  assert.equal(systemOf(FIREFOX.replace("Firefox", "Chrome/143.0 Safari/537.36 Edg")).browser, "Edge 146");
  assert.equal(systemOf("").system, "Not known");
  assert.equal(appOf({ kind: { app: "desktop", channel: "test" } }), "Test client");
  assert.equal(appOf({ env: { VITE_OH_WEB: true, VITE_OH_NATIVE: true } }), "Android app");
  assert.equal(versionOf({ made: { commit: "1a9697e56aa3", day: "2026-12-27" }, kind: { build: "18123456789" } }), "1a9697e56 of 2026-12-27, build 18123456789");
  assert.equal(versionOf({ kind: { build: "181" } }), "build 181");
  assert.equal(versionOf({ made: { commit: "/home/jo/game", day: "x" } }), "Not known");
  const asked = [];
  const fetchImpl = async (url) => { asked.push(url); return url === "/build.json" ? json({ commit: "1a9697e56aa3", day: "2026-12-27" }) : json({ app: "local" }); };
  assert.deepEqual(await readBuild({ fetchImpl }), { app: "Local copy", version: "1a9697e56 of 2026-12-27" });
  await readBuild({ fetchImpl });
  assert.deepEqual(asked, ["/build.json", "/api/app-kind"], "once a page, and nobody but this computer");
});

test("without its build file, or a server that answers, there is still a report", async () => {
  const page = async () => new Response("<!doctype html>", { headers: { "content-type": "text/html" } });
  assert.deepEqual(await readBuild({ fetchImpl: page }), { app: "Local copy", version: "Not known" });
  forgetBuild();
  assert.equal((await readBuild({ fetchImpl: async () => { throw new Error("no"); } })).version, "Not known");
});

test("a scenario's name can't call anybody on GitHub, link or break out of its line", () => {
  const line = bugReportBody({ scenario: "Mine` @somebody\n# [x](https://evil.example)" }).split("\n").find((each) => each.startsWith("- Scenario"));
  assert.equal(line, "- Scenario: `Mine @somebody # [x](https://evil.example)`");
  assert.ok(bugReportUrl({ scenario: "ü".repeat(5000) }).length < 2500, "and the address stays short enough for GitHub");
});
