// Builds js/baselineLimonitData.js — ENCA's own copy of the Limon-IT
// baseline policies as raw Graph objects — from a raw export of the
// reference tenant (devcf), read with GET calls only.
//
//   node tools/build-limonit-bundle.cjs <export.json> [out.js]
//
// The export is { source, policies, groups, namedLocations, authStrengths,
// authContexts, termsOfUse, roles, apps }. Only the policies whose name is in
// js/baselineData.js are taken (the catalog decides which version is the
// baseline; older copies a tenant still holds are not). The 🚨 E-Admins
// (CA1100–CA1105) are left out: ENCA carries them in js/eadminsData.js and
// 🚨 Create E-Admins deploys them. Groups, locations and strengths are kept
// only when a taken policy references them; their ids are the reference
// tenant's and are never written into another tenant — the import turns
// them into names (Importer.prepareBundle).
"use strict";
const fs = require("fs");
const path = require("path");
const root = path.join(__dirname, "..");
const [src, out = path.join(root, "js", "baselineLimonitData.js")] = process.argv.slice(2);
if (!src) { console.error("usage: node tools/build-limonit-bundle.cjs <export.json> [out.js]"); process.exit(2); }
const x = JSON.parse(fs.readFileSync(src, "utf8"));
const BASELINE = new Function(fs.readFileSync(path.join(root, "js", "baselineData.js"), "utf8") + ";return BASELINE;")();
const clean = (s) => String(s || "").replace(/^\(?(NEW|UP)\)\s*/i, "").trim();
const isEAdmin = (n) => /^CA110[0-5]-/.test(n);
const names = new Set(BASELINE.policies.map((p) => clean(p.name)).filter((n) => !isEAdmin(n)));
// no null keys (a Graph read carries them, a create does not need them)
const prune = (o) => {
  if (Array.isArray(o)) return o.map(prune);
  if (o && typeof o === "object") {
    const r = {};
    for (const [k, v] of Object.entries(o)) { if (v === null || /@odata\.context$/.test(k)) continue; r[k] = prune(v); }
    return r;
  }
  return o;
};
const policies = [];
for (const n of names) {
  const p = x.policies.find((q) => clean(q.displayName) === n);
  if (!p) throw new Error(`the export has no policy named ${n}`);
  policies.push({ displayName: n, state: "disabled", conditions: prune(p.conditions), grantControls: p.grantControls ? prune(p.grantControls) : null, sessionControls: p.sessionControls ? prune(p.sessionControls) : null });
}
policies.sort((a, b) => (+/CA(\d+)/.exec(a.displayName)[1]) - (+/CA(\d+)/.exec(b.displayName)[1]) || a.displayName.localeCompare(b.displayName));
const text = JSON.stringify(policies);
const used = (re) => new Set([...text.matchAll(re)].map((m) => m[0].toLowerCase()));
const ids = used(/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/gi);
const keep = (list) => (list || []).filter((g) => ids.has(String(g.id).toLowerCase())).map((g) => prune(g));
const groups = keep(x.groups);
const namedLocations = keep(x.namedLocations);
const authStrengths = keep(x.authStrengths);
const authContexts = (x.authContexts || []).filter((c) => new RegExp(`"${c.id}"`).test(text)).map(prune);
// Terms of use: the export could not read the agreements (Agreement.Read.All),
// so only the two referenced ones are listed, by the name the catalog gives them
const touName = { "f200eeb3-b90d-4bec-92f3-b6c3c6df1535": "Terms of use Internals Minor insider risk", "0b600ece-735d-4013-a3dc-ae82db78c37b": "Terms of use for Externals" };
const termsOfUse = (x.termsOfUse && x.termsOfUse.length ? x.termsOfUse : Object.entries(touName).map(([id, displayName]) => ({ id, displayName }))).filter((t) => ids.has(t.id));
const missing = [...ids].filter((i) => ![...groups, ...namedLocations, ...authStrengths, ...termsOfUse].some((o) => o.id.toLowerCase() === i)
  && !(x.roles && x.roles[i]) && !Object.keys(x.roles || {}).some((r) => r.toLowerCase() === i) && !Object.keys(x.apps || {}).some((a) => a.toLowerCase() === i));
if (missing.length) console.warn("ids with no dependency record:", missing);
const data = { policies, groups, namedLocations, authStrengths, authContexts, termsOfUse };
const head = `// ======================================================================
// Limon-IT baseline — ENCA's own copy of the policies (beta 34706).
//
// Pjotr, 21 Dec: "bouw enca net zoals smb basic dat de policies direct vanuit
// enca gedployed en geupdate kunnen worden". js/baselineData.js only DESCRIBES
// the baseline (a catalog of cards); what 📥 Import creates and 🔄 Update
// tenant PATCHes needs the Graph definitions. They were read, GET only, from
// the reference tenant (${x.source && x.source.tenant}) on ${x.source && x.source.read}, the ${policies.length} policies of the
// catalog, by name — never a guess from the prose. Same shape as
// js/baselineSmbData.js and js/eadminsData.js (a raw backup bundle), so the
// import and the update take it like any ZIP.
//
// ONE EXCEPTION: CA020 (Graph tools, 24 Dec 2026) and its groups were added
// by hand to the export; the reference tenant does not hold that policy.
//
// NOT HERE: the six 🚨 E-Admins (CA1100–CA1105, js/eadminsData.js, 🚨 Create
// E-Admins) and the older copies a tenant may still hold. The group, location
// and strength ids are the reference tenant's and are never written into a
// tenant: the import turns them into names. Terms of use are looked up by
// name and must already exist (the agreements could not be read from the
// reference tenant: Agreement.Read.All was missing — so the two names come from the catalog).
// RE-CUT: node tools/build-limonit-bundle.cjs <export.json> — then walk
// tools/baseline-limonit.test.cjs; it fails when this file and
// js/baselineData.js disagree on a name.
// ======================================================================
`;
const body = `const BASELINE_LIMONIT_DATA = (() => {
  const DATA = ${JSON.stringify(data)};
  const source = ${JSON.stringify({ tenant: x.source && x.source.tenant, read: x.source && x.source.read })};
  // A fresh copy every time: the importer mutates what it is given.
  const bundle = () => JSON.parse(JSON.stringify({ catalogId: "limonit", ...DATA, forceOff: [] }));
  const names = () => DATA.policies.map((p) => p.displayName);
  return { bundle, names, source, count: DATA.policies.length,
    label: "ENCA's own copy of the baseline (read from " + source.tenant + " " + source.read + ")" };
})();
`;
fs.writeFileSync(out, head + body);
console.log(`${policies.length} policies, ${groups.length} groups, ${namedLocations.length} locations, ${authStrengths.length} strengths, ${authContexts.length} contexts, ${termsOfUse.length} terms of use → ${out} (${Math.round((head.length + body.length) / 1024)} KB)`);
