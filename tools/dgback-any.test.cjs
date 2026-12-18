// ↩ Back to persona for any policy (beta 34407): DgTrial.inferOwnGroup reads the
// persona's own group off its other policies; dgFor names the persona's deploy group.
// Run: node --test tools/dgback-any.test.cjs
require("./brand-global.cjs");
const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs"), vm = require("node:vm"), path = require("node:path");
const root = path.resolve(__dirname, "..");
const box = { console, Set, Map, JSON, Math, Date, Array, Object, Number, String, RegExp, Error };
vm.createContext(box);
for (const f of ["render.js", "import.js", "dgtrial.js"]) { try { vm.runInContext(fs.readFileSync(path.join(root, "js", f), "utf8"), box, { filename: f }); } catch (e) { /* import.js may need a host */ } }
vm.runInContext("globalThis.D = DgTrial; globalThis.Render = Render;", box);
const D = box.D;

test("inferOwnGroup: the most common single group wins, ids and deploy groups do not count", () => {
  const sa = ["CA-ServiceAccounts (group)"];
  assert.equal(D.inferOwnGroup([sa, sa, ["fd490c38-67c2-4495-95cc-fbcd9c000000"], ["CAD-SEC-U-DG-SA (group)"]]), "CA-ServiceAccounts");
});
test("inferOwnGroup: several includes, roles or nothing: no guess", () => {
  assert.equal(D.inferOwnGroup([["A (group)", "B (group)"], ["All users"], []]), null);
  assert.equal(D.inferOwnGroup([]), null);
  assert.equal(D.inferOwnGroup(null), null);
});
test("dgFor is exported and does not throw on an unknown name", () => {
  assert.equal(typeof D.dgFor, "function");
  assert.equal(D.dgFor("CA200-Internals-AllApps-AnyPlatform-MFA"), "CAD-SEC-U-DG-INT");
});
