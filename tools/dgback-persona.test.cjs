// ↩ Back to persona for a whole persona (beta 34104, Pjotr 16 Dec 2026:
// "should also have an option to do it per persona"). Render.listRows and
// Render.groupedCards put ↩ Back to persona (n) on a persona header when n of
// its policies sit on a deployment group (opts.onTrial), and nothing else.
// Run: node --test tools/dgback-persona.test.cjs
const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs"), vm = require("node:vm"), path = require("node:path");
const root = path.resolve(__dirname, "..");
const box = { console, Set, Map, JSON, Math, Date, Array, Object, Number, String, RegExp, Error };
vm.createContext(box);
vm.runInContext(fs.readFileSync(path.join(root, "js/render.js"), "utf8"), box, { filename: "render.js" });
vm.runInContext("globalThis.R = Render;", box);
const { R } = box;

const P = (name, dg) => ({ id: name, name, state: "enabledForReportingButNotEnforced", dg: !!dg,
  grant: { mode: "grant", controls: [] }, session: [], users: { inc: [], exc: [] }, apps: { inc: [], exc: [] }, conditions: [], raw: {} });
const pols = () => [
  P("CA000-Global-AllApps-AnyPlatform-BLOCK-UnsupportedPlatforms", true),
  P("CA001-Global-AllApps-AnyPlatform-BLOCK-LegacyAuth"),
  P("CA200-Internals-AllApps-AnyPlatform-MFA", true),
  P("CA201-Internals-AllApps-AnyPlatform-BLOCK-HighRisk", true),
  P("CA202-Internals-AllApps-AnyPlatform-SIF"),
  P("CA400-GuestUsers-AllApps-AnyPlatform-MFA"),
];
const onTrial = (p) => p.dg;
// Every persona folded: the headers are what is under test, not the rows
// (those need the app's LABELS).
const ALL = () => new Set(["0", "200", "400"]);
const buttons = (html) => [...html.matchAll(/data-dgbackkey="([^"]+)"[^>]*>([^<]*)</g)].map((m) => [m[1], m[2]]);

test("list: one ↩ Back to persona (n) per persona with a policy on a deployment group", () => {
  const html = R.listRows(pols(), new Set(), "all", "", ALL(), { onTrial });
  assert.deepEqual(buttons(html), [["0", "↩ Back to persona (1)"], ["200", "↩ Back to persona (2)"]]);
});

test("cards: the same buttons on the persona headers", () => {
  const html = R.groupedCards(pols(), new Set(), ALL(), { onTrial });
  assert.deepEqual(buttons(html), [["0", "↩ Back to persona (1)"], ["200", "↩ Back to persona (2)"]]);
});

test("the count follows the search filter", () => {
  const html = R.listRows(pols(), new Set(), "all", "mfa", ALL(), { onTrial });
  assert.deepEqual(buttons(html), [["200", "↩ Back to persona (1)"]]);
});

test("no onTrial, or nobody on a deployment group: no button, the old call shape still works", () => {
  assert.deepEqual(buttons(R.listRows(pols(), new Set(), "all", "", ALL())), []);
  assert.deepEqual(buttons(R.groupedCards(pols(), new Set(), ALL(), { onTrial: () => false })), []);
  assert.deepEqual(buttons(R.listRows(pols(), new Set(), "all", "", ALL(), { onTrial: () => { throw new Error("x"); } })), []);
});
