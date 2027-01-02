import assert from "node:assert/strict";
import test from "node:test";
import { POWERS } from "../age/others.js";
import { ownerRow } from "./rows.js";

test("every people with a page of its own says what it wants", () => { for (const id of Object.keys(POWERS)) assert.ok(ownerRow(`other:${id}`)?.aim, id); });
