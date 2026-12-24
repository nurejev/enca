// 🔄 Update tenant from baseline (beta 34002): SMB Basic policies brought to
// the catalog IN PLACE. The preview writes nothing; the apply patches only
// the policies it is given, keeps state and assignment, adds the catalog's
// exclusions, never rolls a newer policy back, and refuses a policy that
// changed since the preview. Fake tenant, no network.
// Run: node --test tools/baseline-update.test.cjs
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
  const src = ['groupTemplates.js', 'baselineData.js', 'baselineJoeyData.js', 'baselineSmbData.js', 'baseline.js', 'import.js', 'builder.js', 'baselineUpdate.js']
    .map((f) => read(f)).join('\n;\n');
  vm.runInContext(`${src}\n;globalThis.I = Importer; globalThis.B = Baseline; globalThis.S = BASELINE_SMB; globalThis.U = BaselineUpdate;`, box);
  return { I: box.I, B: box.B, S: box.S, U: box.U, groups, pols, writes, Graph };
}

// the tenant after a full SMB import, as ENCA would have left it
async function deployed(w) {
  const prepared = w.I.prepareBundle(w.S.bundle());
  const chosen = w.I.plan(prepared, []).filter((p) => !p.exists);
  const scoped = w.I.scopeBundle(prepared, chosen.map((p) => p.raw));
  const dep = await w.I.ensureDependencies(scoped, () => {}, { matchedNames: chosen.map((p) => p.name) });
  const res = await w.I.importPolicies(chosen, dep.maps, () => {}, { mode: 'shipped', landState: 'enabledForReportingButNotEnforced', freshWaits: [1, 1, 1] });
  assert.deepEqual(plain(res.results.filter((r) => !r.ok).map((r) => r.error)), []);
  w.writes.length = 0;
}
const byNum = (w, n) => [...w.pols.values()].find((p) => new RegExp(`^CA${String(n).padStart(3, '0')}-`).test(p.displayName));
const vms = (w) => [...w.pols.values()].map((p) => ({ id: p.id, name: p.displayName, state: p.state, raw: structuredClone(p) }));
const groupId = (w, name) => [...w.groups.values()].find((g) => g.displayName === name).id;

test('a tenant on the catalog: nothing to update, and the preview writes nothing', async () => {
  const w = world();
  await deployed(w);
  const res = w.B.compare(vms(w), 'smb');
  const pv = await w.U.preview(res, { Graph: w.Graph });
  assert.equal(pv.items.length, 0, plain(pv.items.map((i) => i.name + ' ' + JSON.stringify(i.changes))).join('\n'));
  assert.equal(pv.upToDate.length, 24);
  assert.deepEqual(w.writes, []);
});

test('34004 Pjotr 15 Dec: Graph\'s authenticationStrength@odata.context on a read is not a difference (17 policies read as Definition differs)', async () => {
  const w = world();
  await deployed(w);
  // what Graph beta returns on a read, beside the strength (or its absence) in grantControls
  for (const p of w.pols.values()) {
    if (p.grantControls) p.grantControls['authenticationStrength@odata.context'] = `https://graph.microsoft.com/beta/$metadata#identity/conditionalAccess/policies('${p.id}')/grantControls/authenticationStrength/$entity`;
  }
  const res = w.B.compare(vms(w), 'smb');
  const pv = await w.U.preview(res, { Graph: w.Graph });
  assert.equal(pv.items.length, 0, plain(pv.items.map((i) => i.name + ' ' + JSON.stringify(i.changes))).join('\n'));
  assert.equal(pv.upToDate.length, 24);
  assert.deepEqual(w.writes, []);
});

test('an older policy: the preview names every change, writes nothing; the apply patches in place and keeps state and the tenant\'s own exclusions', async () => {
  const w = world();
  await deployed(w);
  const p = byNum(w, 4);
  const cur = p.displayName;
  const own = [...w.groups.values()][0].id;   // stands in for an exclusion the customer added
  const catEx = groupId(w, 'CAB-SEC-U-SMB-CA004-Exclusion');
  p.displayName = cur.replace(/v1\.0(\.\d+)?$/, 'v0.9');
  p.state = 'enabled';
  p.conditions.users.excludeGroups = p.conditions.users.excludeGroups.filter((g) => g !== catEx).concat(['11111111-2222-4333-8444-555555555555']);
  p.conditions.clientAppTypes = ['browser'];
  p.conditions.platforms = { includePlatforms: ['android'] };
  const res = w.B.compare(vms(w), 'smb');
  const row = res.rows.find((r) => r.num === 4);
  assert.equal(row.status, 'outdated');
  const pv = await w.U.preview(res, { Graph: w.Graph });
  assert.deepEqual(w.writes, [], 'the preview wrote');
  assert.equal(pv.items.length, 1);
  const it = pv.items[0];
  assert.equal(it.num, 4);
  assert.equal(it.to, cur);
  const paths = it.changes.map((c) => c.path);
  assert.ok(paths.includes('name'));
  assert.ok(paths.includes('clientAppTypes'));
  assert.ok(paths.includes('platforms.includePlatforms'));
  const ex = it.changes.find((c) => c.path === 'users.excludeGroups');
  assert.deepEqual(plain(ex.added), ['CAB-SEC-U-SMB-CA004-Exclusion'], 'named, not an id');
  assert.deepEqual(plain(ex.removed), [], 'no exclusion is taken away');

  const run = await w.U.apply(pv, res, [4], { Graph: w.Graph, readWaits: { missing: [1], stale: [1] } });
  assert.deepEqual(plain(run.results.map((r) => [r.num, r.ok, r.changed])), [[4, true, true]]);
  const after = w.pols.get(p.id);
  assert.equal(after.displayName, cur, 'renamed to the catalog version');
  assert.equal(after.state, 'enabled', 'state untouched');
  assert.ok(after.conditions.users.excludeGroups.includes(catEx), 'catalog exclusion added');
  assert.ok(after.conditions.users.excludeGroups.includes('11111111-2222-4333-8444-555555555555'), "the tenant's own exclusion kept");
  assert.equal(after.conditions.platforms, null, 'a condition the catalog does not set is cleared, not left in place');
  const patches = w.writes.filter((x) => x[0] === 'PATCH');
  assert.equal(patches.length, 1);
  assert.equal('state' in patches[0][2], false, 'state is never sent');
  assert.equal(w.writes.filter((x) => x[0] === 'POST' && x[1] === '/identity/conditionalAccess/policies').length, 0, 'nothing created');
  // and now it is up to date
  const pv2 = await w.U.preview(w.B.compare(vms(w), 'smb'), { Graph: w.Graph });
  assert.equal(pv2.items.length, 0);
});

test('a missing exclusion group is "will be created" in the preview and created only by the apply', async () => {
  const w = world();
  await deployed(w);
  const gid = groupId(w, 'CAB-SEC-U-SMB-CA002-Exclusion');
  w.groups.delete(gid);
  const p = byNum(w, 2);
  p.conditions.users.excludeGroups = p.conditions.users.excludeGroups.filter((g) => g !== gid);
  const res = w.B.compare(vms(w), 'smb');
  const pv = await w.U.preview(res, { Graph: w.Graph });
  assert.deepEqual(w.writes, []);
  assert.deepEqual(plain(pv.toCreate.map((d) => d.name)), ['CAB-SEC-U-SMB-CA002-Exclusion']);
  const it = pv.items.find((i) => i.num === 2);
  assert.deepEqual(plain(it.changes.find((c) => c.path === 'users.excludeGroups').added), ['CAB-SEC-U-SMB-CA002-Exclusion (will be created)']);
  const run = await w.U.apply(pv, res, [2], { Graph: w.Graph, readWaits: { missing: [1], stale: [1] } });
  assert.equal(run.results[0].ok, true);
  const made = groupId(w, 'CAB-SEC-U-SMB-CA002-Exclusion');
  assert.ok(w.pols.get(p.id).conditions.users.excludeGroups.includes(made));
  assert.ok(!JSON.stringify(w.writes).includes('enca-new:'), 'a stand-in never reaches Graph');
});

test('never: a newer policy, an unticked one, or one changed since the preview', async () => {
  const w = world();
  await deployed(w);
  const a = byNum(w, 1), b = byNum(w, 3), c = byNum(w, 5);
  a.displayName = a.displayName.replace(/v1\.0(\.\d+)?$/, 'v9.9'); a.conditions.clientAppTypes = ['browser'];
  b.conditions.clientAppTypes = ['browser'];
  c.conditions.clientAppTypes = ['browser'];
  const res = w.B.compare(vms(w), 'smb');
  const pv = await w.U.preview(res, { Graph: w.Graph });
  assert.ok(pv.skipped.some((s) => s.num === 1 && /newer/.test(s.why)), 'newer is never rolled back');
  assert.deepEqual(plain(pv.items.map((i) => i.num)), [3, 5]);
  c.modifiedDateTime = 'edited-elsewhere';
  const run = await w.U.apply(pv, res, [5], { Graph: w.Graph, readWaits: { missing: [1], stale: [1] } });
  assert.match(run.results[0].skipped, /changed in the tenant since the preview/);
  assert.equal(w.writes.filter((x) => x[0] === 'PATCH').length, 0, 'CA003 was not ticked, CA005 changed: no PATCH');
});

test('the report says what was kept', async () => {
  const w = world();
  await deployed(w);
  byNum(w, 3).conditions.clientAppTypes = ['browser'];
  const res = w.B.compare(vms(w), 'smb');
  const pv = await w.U.preview(res, { Graph: w.Graph });
  const run = await w.U.apply(pv, res, [3], { Graph: w.Graph, readWaits: { missing: [1], stale: [1] } });
  const md = w.U.report({ tenantName: 'Contoso', pv, run });
  assert.match(md, /updated in place: \*\*1\*\*/);
  assert.match(md, /kept its state and its user assignment/);
});
