/*! Open Historia — copies into the page of Ismere every file its people are made of © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// node scripts/space-age/liss-system/ismere/collect.mjs <folder made by build.mjs>      (Who stands near him is drawn as a whole person, a different one each time: all of them are asked for once.)
import { serve } from "../../city-life/build.mjs";
import { browse } from "../../made-worlds/shoot.mjs";

const { server, url, missing } = await serve(process.argv[2]), browser = await browse(), page = await browser.newPage({ viewport: { width: 320, height: 180 } }); page.setDefaultTimeout(240000); page.on("pageerror", (e) => console.log("WRONG", e.message));
await page.goto(`${url}?still&hour=day&graphics=low`); await page.waitForFunction("window.walk", null, { polling: 200 }); console.log("people:", await page.evaluate(() => window.everybody())); await page.waitForTimeout(1500); console.log("missing:", [...missing]); await browser.close(); server.close();
