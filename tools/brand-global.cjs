// Test helper: the bundled baselines' published name (js/branding.js
// BASELINE_BRAND) as a Node global, so a test that evaluates a data or tool
// file on its own — new Function(read("js/…")) — finds it the way the page
// does, where branding.js loads first. Read from branding.js, never retyped,
// so switching the name stays a one-line change. A test that runs files in its
// own vm context passes it in: vm.createContext({ BASELINE_BRAND, … }).
const fs = require("node:fs");
const path = require("node:path");
const src = fs.readFileSync(path.join(__dirname, "..", "js", "branding.js"), "utf8");
globalThis.BASELINE_BRAND = new Function(src + ";return BASELINE_BRAND;")();
module.exports = globalThis.BASELINE_BRAND;
