// The Limon-IT baseline from ENCA's own copy (beta 34706): js/baselineLimonitData.js
// holds the Graph definitions of the catalog's policies, so 📥 Import creates
// them and 🔄 Update tenant brings them to the catalog in place, with no
// backup ZIP. Fake tenant, no network.
// Run: node --test tools/baseline-limonit.test.cjs
require("./brand-global.cjs");
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs'), vm = require('node:vm'), path = require('node:path');
const root = path.resolve(__dirname, '..');
const read = (f) => fs.readFileSync(path.join(root, 'js', f), 'utf8');
const plain = (x) => JSON.parse(JSON.stringify(x));
const caGroup = (n) => { const m = /CA(\d{3,4})/.exec(String(n || '')); const num = m ? +m[1] : null; return { num, key: num == null ? 99999 : Math.floor(num / 100) * 100, label: 'x' }; };

function world() {
  let seq = 0, clock = 0;
  const id = () => `00000000-0000-4000-8000-${String(++seq).padStart(12, '0')}`;
  const groups = new Map(), pols = new Map(), locs = [], strengths = [];
  const writes = [];
  const Graph = {
    async existingAppIds(ids) { return new Set(ids); },
    async createServicePrincipal(appId) { return { displayName: appId }; },
    async ggetAll(url) {
      const m = /displayName eq '(.*?)'/.exec(decodeURIComponent(url));
      if (url.startsWith('/groups') && m) return [...groups.values()].filter((g) => g.displayName.toLowerCase() === m[1].replace(/''/g, "'").toLowerCase());
      if (url.startsWith('/identity/conditionalAccess/namedLocations')) return structuredClone(locs);
      if (url.startsWith('/policies/authenticationStrengthPolicies')) return structuredClone(strengths);
      return [];
    },
    async gpost(url, body) {
      writes.push(['POST', url]);
      if (url === '/directoryObjects/getByIds') return { value: body.ids.filter((x) => groups.has(x)).map((x) => ({ id: x })) };
      if (url === '/identity/conditionalAccess/policies') { const p = { ...structuredClone(body), id: id(), modifiedDateTime: `t${++clock}` }; pols.set(p.id, p); return { id: p.id }; }
      if (url === '/identity/conditionalAccess/namedLocations') { const l = { ...structuredClone(body), id: id() }; locs.push(l); return l; }
      if (url === '/policies/authenticationStrengthPolicies') { const s = { ...structuredClone(body), id: id(), policyType: 'custom' }; strengths.push(s); return s; }
      return { id: id() };
    },
    async gpatch(url, body) {
      writes.push(['PATCH', url, structuredClone(body)]);
      const p = pols.get(url.split('/').pop());
      if (!p) throw new Error('Graph request failed (404)');
      for (const [k, v] of Object.entries(body)) p[k] = structuredClone(v);
      p.modifiedDateTime = `t${++clock}`;
      return null;
    },
    async gget(url) { const p = pols.get(url.split('/').pop()); return p ? structuredClone(p) : null; },
  };
  const Assign = {
    async createGroup(t) {
      const hit = [...groups.values()].find((g) => g.displayName.toLowerCase() === t.displayName.toLowerCase());
      if (hit) return { id: hit.id, name: hit.displayName, created: false };
      writes.push(['POST', '/groups', t.displayName]);
      const g = { id: id(), displayName: t.displayName }; groups.set(g.id, g);
      return { id: g.id, name: g.displayName, created: true };
    },
    templates: () => [],
  };
  const ls = new Map();
  const box = { console: { log() {}, warn() {}, error() {} }, Set, Map, URL, TextDecoder, structuredClone, JSON, Date, Math, encodeURIComponent, decodeURIComponent, setTimeout, toolHeadTail: () => "",
    localStorage: { getItem: (k) => (ls.has(k) ? ls.get(k) : null), setItem: (k, v) => ls.set(k, String(v)) }, document: { dispatchEvent() {} }, CustomEvent: class {},
    Render: { caGroup }, AUTH_CONFIG: { scopes: [] }, BRANDING: { name: 'ENCA' }, Graph, Assign };
  vm.createContext(Object.assign(box, { BASELINE_BRAND: globalThis.BASELINE_BRAND }));
  const src = ['groupTemplates.js', 'baselineData.js', 'baselineJoeyData.js', 'baselineSmbData.js', 'baselineLimonitData.js', 'baseline.js', 'import.js', 'builder.js', 'baselineUpdate.js']
    .map((f) => read(f)).join('\n;\n');
  vm.runInContext(`${src}\n;globalThis.I = Importer; globalThis.B = Baseline; globalThis.S = BASELINE_SMB; globalThis.L = BASELINE_LIMONIT_DATA; globalThis.U = BaselineUpdate;`, box);
  return { I: box.I, B: box.B, S: box.S, L: box.L, U: box.U, groups, pols, writes, Graph };
}

// the tenant after a full import of ENCA's own copy
async function deployed(w) {
  const prepared = w.I.prepareBundle(w.L.bundle());
  const chosen = w.I.plan(prepared, []).filter((p) => !p.exists);
  const scoped = w.I.scopeBundle(prepared, chosen.map((p) => p.raw));
  const dep = await w.I.ensureDependencies(scoped, () => {}, { matchedNames: chosen.map((p) => p.name) });
  const res = await w.I.importPolicies(chosen, dep.maps, () => {}, { mode: 'shipped', landState: 'enabledForReportingButNotEnforced', freshWaits: [1, 1, 1] });
  assert.deepEqual(plain(res.results.filter((r) => !r.ok).map((r) => r.error)), []);
  w.writes.length = 0;
  return chosen.length;
}
const byNum = (w, n) => [...w.pols.values()].find((p) => new RegExp(`^CA${String(n).padStart(3, '0')}-`).test(p.displayName));
const vms = (w) => [...w.pols.values()].map((p) => ({ id: p.id, name: p.displayName, state: p.state, raw: structuredClone(p) }));
const clean = (s) => String(s || '').replace(/^\(?(NEW|UP)\)\s*/i, '').trim();

test('the bundle is the catalog: every name but the six E-Admins, nothing else', () => {
  const w = world();
  const cat = w.B.catalog('limonit');
  const want = cat.policies.map((p) => clean(p.name)).filter((n) => !/^CA110[0-5]-/.test(n)).sort();
  assert.deepEqual(plain(w.L.names().slice().sort()), plain(want));
  assert.equal(w.L.count, 103);
  assert.equal(typeof cat.bundle, 'function');
  const b = cat.bundle();
  assert.equal(b.catalogId, 'limonit');
  assert.ok(b.policies.every((p) => p.state === 'disabled'));
  assert.notEqual(cat.bundle(), cat.bundle(), 'a fresh copy every time');
});

test('the bundle references nothing it does not carry', () => {
  const w = world();
  const b = w.L.bundle();
  const text = JSON.stringify(b.policies);
  const have = new Set([...b.groups, ...b.namedLocations, ...b.authStrengths, ...b.termsOfUse].map((o) => o.id.toLowerCase()));
  const roleOrApp = /^[0-9a-f-]{36}$/;
  const missing = [];
  for (const p of b.policies) {
    const u = p.conditions.users || {};
    for (const g of [...(u.includeGroups || []), ...(u.excludeGroups || [])]) if (!have.has(g.toLowerCase())) missing.push(g);
    for (const l of [...((p.conditions.locations || {}).includeLocations || []), ...((p.conditions.locations || {}).excludeLocations || [])]) if (roleOrApp.test(l) && !have.has(l.toLowerCase())) missing.push(l);
  }
  assert.deepEqual(missing, []);
  assert.ok(!/"@odata\.context"/.test(text));
  assert.ok(b.groups.some((g) => g.displayName === 'CAB-SEC-U-BreakGlass'));
});

test('a full import creates all 103 and the tenant then reads as the catalog: nothing to update, nothing written by the preview', async () => {
  const w = world();
  assert.equal(await deployed(w), 103);
  assert.equal(w.pols.size, 103);
  const res = w.B.compare(vms(w), 'limonit');
  const pv = await w.U.preview(res, { Graph: w.Graph });
  assert.equal(pv.items.length, 0, plain(pv.items.map((i) => i.name + ' ' + JSON.stringify(i.changes))).join('\n'));
  assert.deepEqual(w.writes, []);
});

test('an outdated Limon-IT policy is updated in place: tenant assignment and state kept, the catalog definition taken', async () => {
  const w = world();
  await deployed(w);
  const p = byNum(w, 5);
  const catName = p.displayName;
  p.displayName = catName.replace(/v\d+(\.\d+)*$/, 'v0.9');
  p.state = 'enabled';
  p.conditions.clientAppTypes = ['browser'];
  const mine = '11111111-2222-4333-8444-555555555555';
  p.conditions.users.excludeGroups = p.conditions.users.excludeGroups.concat([mine]);
  const res = w.B.compare(vms(w), 'limonit');
  const row = res.rows.find((r) => r.num === 5);
  assert.equal(row.status, 'outdated');
  const pv = await w.U.preview(res, { Graph: w.Graph });
  assert.deepEqual(w.writes, [], 'the preview wrote');
  assert.equal(pv.items.length, 1);
  const out = await w.U.apply(pv, res, [5], { Graph: w.Graph, readWaits: { missing: [1], stale: [1] } });
  assert.deepEqual(plain(out.results.map((r) => [r.num, r.ok])), [[5, true]]);
  const after = byNum(w, 5);
  assert.equal(after.displayName, catName);
  assert.equal(after.state, 'enabled');
  assert.deepEqual(plain(after.conditions.clientAppTypes), plain(w.L.bundle().policies.find((q) => q.displayName === catName).conditions.clientAppTypes));
  assert.ok(after.conditions.users.excludeGroups.includes(mine), 'the tenant\'s own exclusion is kept');
  const pv2 = await w.U.preview(w.B.compare(vms(w), 'limonit'), { Graph: w.Graph });
  assert.equal(pv2.items.length, 0, 'now up to date');
});

test('the groups the policies name are created with them, and an existing group is reused', async () => {
  const w = world();
  await deployed(w);
  const names = [...w.groups.values()].map((g) => g.displayName);
  const bundle = w.L.bundle();
  const want = new Set(bundle.groups.map((g) => g.displayName));
  assert.deepEqual(plain([...want].filter((n) => !names.includes(n))), []);
  assert.ok(names.includes('CAB-SEC-U-Persona-Admins') && names.includes('CAB-SEC-U-BreakGlass') && names.includes('CAB-SEC-U-CA101-Exclusion'));
});

test('CA020: the Graph tools are blocked for everyone but CAB-SEC-U-GraphTools', () => {
  const w = world();
  const b = w.L.bundle();
  const p = b.policies.find((x) => x.displayName === 'CA020-BLOCK-Global-ASR-GraphTools-AnyPlatform-v1.0');
  assert.ok(p, 'CA020 is in the bundle');
  assert.deepEqual(plain(p.conditions.applications.includeApplications), ['14d82eec-204b-4c2f-b7e8-296a70dab67e', 'de8bc8b5-d9f9-48b1-a8ad-b748da725064']);
  assert.deepEqual(plain(p.conditions.users.includeUsers), ['All']);
  assert.ok(!p.conditions.users.excludeGuestsOrExternalUsers, 'guests and service providers are blocked too');
  assert.deepEqual(plain(p.grantControls.builtInControls), ['block']);
  assert.deepEqual(plain(p.conditions.users.excludeGroups.map((g) => b.groups.find((x) => x.id === g).displayName).sort()),
    ['CAB-SEC-U-BreakGlass', 'CAB-SEC-U-CA020-Exclusion', 'CAB-SEC-U-GraphTools']);
});
