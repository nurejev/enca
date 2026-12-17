// 👥 CA groups (beta 25386): the groups every baseline shares — the 🚨
// E-Admins groups and the 🚀 CAD-SEC-U-DG deploy groups — count as the
// baseline's under whichever catalog is active, Joey Verlinden's included.
// No credentials, external packages or network.
// Run: node --test tools/cagroups-shared.test.cjs
require("./brand-global.cjs");
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs'), vm = require('node:vm'), path = require('node:path');
const root = path.resolve(__dirname, '..');

const gid = (n) => `00000000-0000-4000-8000-${String(n).padStart(12, '0')}`;
const JOEY_BG = 'CA-BreakGlassAccounts - Exclude';
const N000 = 'CA000-Global-IdentityProtection-AnyApp-AnyPlatform-MFA';
const N100 = 'CA100-Admins-IdentityProtection-AdminPortals-AnyPlatform-MFA';
const N200 = 'CA200-Internals-IdentityProtection-AnyApp-AnyPlatform-MFA';
const N007 = 'CA007-Global-OlderRelease-AnyApp-AnyPlatform-MFA';   // shaped like his, not in the catalog
const E1100 = '(UP)CA1100-GRANT-E-Admins-IP-AllApps-AnyPlatform-Emergency_access1-v3.0';
const E1101 = '(UP)CA1101-GRANT-E-Admins-IP-AllApps-AnyPlatform-Emergency_access2-v3.0';
const E1102 = '(UP)CA1102-BLOCK-E-Admins-ASR-AllApps-AnyPlatform-Nontrustedlocations-v3.0';
const E1103 = '(UP)CA1103-BLOCK-E-Admins-BP-AnyApp-NonWindowsPlatform-v3.0';
const E1104 = '(UP)CA1104-BLOCK-E-Admins-ASR-AnyApp-NonBrowserClients-v3.0';
const E1105 = '(UP)CA1105-SESSION-E-Admins-ASR-AllApps-SIF3h-NeverPersistent-v3.0';

// The tenant: Courseware after the Joey import in Deployment groups mode
// plus the E-Admins from a CloudFellows backup.
const GROUPS = [
  { id: gid(1), displayName: 'CAD-SEC-U-DG-ADM' },
  { id: gid(2), displayName: 'CAD-SEC-U-DG-GLO' },
  { id: gid(3), displayName: 'CAD-SEC-U-DG-INT' },
  { id: gid(4), displayName: 'CAD-SEC-U-DG-SA' },
  { id: gid(5), displayName: 'CAD-SEC-U-DG-GUESTUSERS' },
  { id: gid(6), displayName: 'Emergency_Access1' },
  { id: gid(7), displayName: JOEY_BG },
  { id: gid(8), displayName: `${N000} - Exclude` },
  { id: gid(9), displayName: 'Global-U-Exclude-MFA-P' },                // ad hoc — stays "not in the baseline"
  { id: gid(10), displayName: 'APP_Microsoft365_E5' },                  // Joey's example include group
  { id: gid(11), displayName: `${N007} - Exclude` },                    // his naming rule, older policy name
  { id: gid(12), displayName: 'Break-Glass-Team-Cloud' },               // what an E-Admins policy includes here
  { id: gid(13), displayName: 'CAB-SEC-U-BreakGlass' },                 // left by an earlier CloudFellows import
  { id: gid(14), displayName: 'CAD-SEC-U-DG-FW' },                      // no policy names it (tenant scope)
  { id: gid(15), displayName: 'Random-Security-Group' },                // no policy names it (tenant scope)
  { id: gid(16), displayName: 'CA403-Guests-IdentityProtection-AllApps-AnyPlatform-PersistentBrowser - Exclude' },
  { id: gid(17), displayName: 'CA600-Global-NextRelease-AnyApp-AnyPlatform-MFA - Exclude' },   // only a newer release ships it
];
const pol = (id, name, users) => ({ id, name, state: 'disabled', raw: { id, displayName: name, state: 'disabled',
  conditions: { users: { includeUsers: [], excludeUsers: [], includeGroups: [], excludeGroups: [], ...users } } } });
const POLICIES = [
  pol('p000', N000, { includeGroups: [gid(2)], excludeGroups: [gid(8), gid(7), gid(9)] }),
  pol('p100', N100, { includeGroups: [gid(1)], excludeGroups: [gid(7)] }),
  pol('p200', N200, { includeGroups: [gid(3), gid(10)], excludeGroups: [gid(7)] }),
  pol('p300', 'CA300-ServiceAccounts-IdentityProtection-AnyApp-AnyPlatform-MFA', { includeGroups: [gid(4)], excludeGroups: [gid(7)] }),
  pol('p400', 'CA400-GuestUsers-IdentityProtection-AnyApp-AnyPlatform-MFA', { includeGroups: [gid(5)], excludeGroups: [gid(7), gid(16), gid(17)] }),
  pol('p007', N007, { includeGroups: [gid(2)], excludeGroups: [gid(11)] }),
  pol('e1100', E1100, { includeGroups: [gid(6)] }),
  pol('e1101', E1101, { includeGroups: [] }),
  pol('e1102', E1102, { includeGroups: [gid(7), gid(12)] }),
  pol('e1103', E1103, { includeGroups: [gid(7), gid(13)] }),
  pol('e1104', E1104, { includeGroups: [gid(7)] }),
  pol('e1105', E1105, { includeGroups: [gid(7)] }),
];

function world(opts = {}) {
  const groups = opts.groups || GROUPS;
  const Graph = {
    async ggetAll(url) {
      const q = decodeURIComponent(url);
      if (/displayName eq '/.test(q)) {
        const names = [...q.matchAll(/displayName eq '((?:[^']|'')*)'/g)].map((m) => m[1].replace(/''/g, "'").toLowerCase());
        return groups.filter((g) => names.includes(g.displayName.toLowerCase()));
      }
      if (/id eq '/.test(q)) {
        const ids = [...q.matchAll(/id eq '([^']+)'/g)].map((m) => m[1]);
        return groups.filter((g) => ids.includes(g.id));
      }
      if (/securityEnabled eq true/.test(q)) return groups.slice();
      return [];
    },
  };
  let stored = opts.active || 'joey';
  const box = { console: { log() {}, warn() {}, error() {} }, Set, Map, JSON, encodeURIComponent, decodeURIComponent, Date, Math,
    localStorage: { getItem: () => stored, setItem: (k, v) => { stored = v; } },
    document: { dispatchEvent() {} }, CustomEvent: class {},
    Render: { caGroup: (n) => { const m = /\bCA(\d{3,4})\b/.exec(String(n || '')); const num = m ? +m[1] : null; return { num, key: num == null ? null : Math.floor(num / 100) * 100, label: 'x' }; } },
    Graph };
  if (opts.live) box.BaselineLive = { catalog: () => box.__live || null };
  vm.createContext(Object.assign(box, { BASELINE_BRAND: globalThis.BASELINE_BRAND }));
  const src = ['baselineData.js', 'groupTemplates.js', 'baselineJoeyData.js', 'baseline.js', 'cagroups.js', 'baselineCleanup.js']
    .map((f) => fs.readFileSync(path.join(root, 'js', f), 'utf8')).join('\n;\n');
  vm.runInContext(`${src}
;globalThis.B = Baseline; globalThis.C = CaGroups; globalThis.BC = BaselineCleanup;
globalThis.J = BASELINE_JOEY;`, box);
  if (opts.live) {
    box.__live = { ...box.J, source: 'live', policies: box.J.policies.map((p) => ({ ...p })),
      bundle: { groups: [{ id: 'x', displayName: 'CA600-Global-NextRelease-AnyApp-AnyPlatform-MFA - Exclude' }] } };
  }
  box.B.use('courseware');
  return box;
}
const byName = (res) => Object.fromEntries(res.rows.map((r) => [r.name, r]));

test('Joey active, policies scope: the deploy groups and the E-Admins groups are the baseline’s, the ad-hoc group is not', async () => {
  const w = world();
  assert.equal(w.B.active().id, 'joey');
  const res = await w.C.scan(POLICIES, { scope: 'policies' });
  const r = byName(res);
  for (const n of ['CAD-SEC-U-DG-ADM', 'CAD-SEC-U-DG-GLO', 'CAD-SEC-U-DG-INT', 'CAD-SEC-U-DG-SA', 'CAD-SEC-U-DG-GUESTUSERS']) {
    assert.equal(r[n].status, 'present', `${n} counts as the baseline's`);
    assert.equal(r[n].basis, 'deploy');
  }
  assert.equal(r.Emergency_Access1.status, 'present');
  assert.equal(r.Emergency_Access1.basis, 'eadmins');
  assert.equal(r['CAB-SEC-U-BreakGlass'].status, 'present', 'the CloudFellows break-glass group is an E-Admins group too');
  assert.equal(r['CAB-SEC-U-BreakGlass'].basis, 'eadmins');
  assert.equal(r['Break-Glass-Team-Cloud'].status, 'present', 'a group an E-Admins policy includes is an E-Admins group');
  assert.equal(r['Break-Glass-Team-Cloud'].basis, 'eadmins-target');
  assert.equal(r[JOEY_BG].status, 'present');
  assert.equal(r[JOEY_BG].basis, 'template');
  assert.equal(r['APP_Microsoft365_E5'].status, 'present', "Joey's example include group is his");
  assert.equal(r[`${N007} - Exclude`].status, 'present', 'the naming rule for a policy the tenant has');
  assert.equal(r[`${N007} - Exclude`].basis, 'convention');
  assert.equal(r['Global-U-Exclude-MFA-P'].status, 'extra', 'an ad-hoc group is still not in the baseline');
  assert.equal(r['Global-U-Exclude-MFA-P'].basis, null);
  const g403 = r['CA403-Guests-IdentityProtection-AllApps-AnyPlatform-PersistentBrowser - Exclude'];
  assert.equal(g403.status, 'present', 'the name his own group file gives');
  assert.equal(g403.basis, 'repository');
  assert.equal(r['CA600-Global-NextRelease-AnyApp-AnyPlatform-MFA - Exclude'].status, 'extra', 'not in the bundled release, no live read here');
  assert.equal(res.counts.extra, 2, 'the ad-hoc group and the newer release name');
  assert.equal(res.other, null, 'the six shared E-Admins policies are no sign of the CloudFellows baseline');
});

test('live repository: a group file of the release it read counts as the baseline’s', async () => {
  const w = world({ live: true });
  assert.equal(w.B.active().source, 'live');
  const res = await w.C.scan(POLICIES, { scope: 'policies' });
  const r = byName(res)['CA600-Global-NextRelease-AnyApp-AnyPlatform-MFA - Exclude'];
  assert.equal(r.status, 'present');
  assert.equal(r.basis, 'repository');
  assert.equal(res.counts.extra, 1, 'only the ad-hoc group is left');
});

test('Joey active, baseline + templates: the Emergency_Access pair is expected and creatable; CAB-SEC-U-BreakGlass is not expected', async () => {
  const w = world({ groups: GROUPS.filter((g) => g.displayName !== 'CAB-SEC-U-BreakGlass') });
  const res = await w.C.scan(POLICIES, { scope: 'all' });
  const r = byName(res);
  assert.equal(r.Emergency_Access2.status, 'missing', 'expected under every baseline — CA1101 names it');
  assert.ok(r.Emergency_Access2.template, 'the CloudFellows template makes it creatable');
  assert.ok(w.C.creatable(res).some((x) => x.name === 'Emergency_Access2'));
  assert.equal(r['CAB-SEC-U-BreakGlass'], undefined, "Joey's own break-glass group does that job here");
  assert.equal(r[JOEY_BG].status, 'present');
  assert.equal(Object.keys(r).filter((n) => /^CAD-SEC-U-DG-/.test(n) && r[n].status === 'missing').length, 0, 'deploy groups are recognised, never expected');
});

test('tenant scope: an unused deploy group is the baseline’s, an unrelated group is not', async () => {
  const w = world();
  const res = await w.C.scan(POLICIES, { scope: 'tenant' });
  const r = byName(res);
  assert.equal(r['CAD-SEC-U-DG-FW'].status, 'present');
  assert.equal(r['CAD-SEC-U-DG-FW'].basis, 'deploy');
  assert.equal(r['Random-Security-Group'].status, 'extra');
});

test('CloudFellows active: nothing moves — its own groups keep their own basis', async () => {
  const w = world({ active: 'limonit' });
  assert.equal(w.B.active().id, 'limonit');
  const res = await w.C.scan(POLICIES, { scope: 'policies' });
  const r = byName(res);
  assert.equal(r['CAD-SEC-U-DG-ADM'].status, 'present');
  assert.equal(r['CAD-SEC-U-DG-ADM'].basis, 'catalog', 'a CloudFellows predefined name, not a shared note');
  assert.equal(r.Emergency_Access1.basis, 'template');
  assert.equal(r['Global-U-Exclude-MFA-P'].status, 'extra');
});

test('the other-baseline hint still fires for real CloudFellows policies', async () => {
  const w = world();
  const cf = w.B.catalog('limonit').policies.filter((p) => !/E-Admins/.test(p.name)).slice(0, 3);
  const pols = [...POLICIES, ...cf.map((p, i) => pol(`cf${i}`, p.name, {}))];
  const other = w.C.otherBaseline(pols);
  assert.ok(other, 'three CloudFellows-only names are a signal');
  assert.equal(other.catalog.id, 'limonit');
  assert.equal(other.hits, 3, 'the six E-Admins are not counted');
});

test('Joey contract files the shared groups: E-Admins in the break-glass unit, deploy groups by their persona code', () => {
  const w = world();
  const c = w.B.active();
  assert.equal(c.codeForGroup('Emergency_Access1'), 'BreakGlass');
  assert.equal(c.codeForGroup('emergency_access2'), 'BreakGlass');
  assert.equal(c.codeForGroup('CAB-SEC-U-BreakGlass'), 'BreakGlass');
  assert.equal(c.codeForGroup(JOEY_BG), 'BreakGlass');
  assert.equal(c.codeForGroup('CAD-SEC-U-DG-ADM'), 'ADM');
  assert.equal(c.codeForGroup('CAD-SEC-U-DG-GUESTUSERS'), 'GUESTUSERS');
  assert.equal(c.codeForGroup('CAD-SEC-U-DG-GUESTAdmins'), null, 'Joey has no guest-admin persona — never a guess');
  assert.equal(c.codeForGroup('Break-Glass-Team-Cloud'), null, 'exact names only');
  assert.equal(c.codeForGroup('Global-U-Exclude-MFA-P'), null);
  assert.equal(c.auName(c.codeForGroup('Emergency_Access1')), 'CA-RMAU-BreakGlass');
});

test('Baseline.sharedGroups / sharedFamily', () => {
  const w = world();
  const joey = JSON.parse(JSON.stringify(w.B.sharedGroups(w.B.catalog('joey'))));
  const e = joey.filter((s) => s.family === 'eadmins');
  assert.deepEqual(e.map((s) => s.name).sort(), ['CAB-SEC-U-BreakGlass', 'Emergency_Access1', 'Emergency_Access2']);
  assert.deepEqual(e.filter((s) => s.expected).map((s) => s.name).sort(), ['Emergency_Access1', 'Emergency_Access2']);
  assert.ok(joey.filter((s) => s.family === 'deploy').length >= 9);
  assert.ok(joey.filter((s) => s.family === 'deploy').every((s) => !s.expected));
  const cf = JSON.parse(JSON.stringify(w.B.sharedGroups(w.B.catalog('limonit'))));
  assert.ok(cf.filter((s) => s.family === 'eadmins').every((s) => s.expected), 'CloudFellows expects all three');
  assert.equal(w.B.sharedFamily('cad-sec-u-dg-custom'), 'deploy');
  assert.equal(w.B.sharedFamily('CAD-SEC-U-CA001-Exclusion'), null);
  assert.equal(w.B.sharedFamily('Emergency_Access1'), 'eadmins');
  assert.equal(w.B.sharedFamily('Emergency_Access3'), null);
});

test('baseline switch cleanup: a shared group is no leftover of the old baseline', () => {
  const w = world();
  const cf = w.B.withContract(w.B.catalog('limonit'));
  const joey = w.B.active();
  const res = w.BC.scan(cf, joey, {
    groups: [
      { id: 'a', displayName: 'CAD-SEC-U-DG-INT', memberCount: 0 },
      { id: 'b', displayName: 'CAB-SEC-U-CA201-Exclusion', memberCount: 0 },
      { id: 'c', displayName: 'Emergency_Access1', memberCount: 1 },
    ],
    aus: [], policies: [], protection: new Map(),
  });
  const names = JSON.parse(JSON.stringify(res.groups || res.rows || [])).map((x) => x.name);
  assert.ok(names.includes('CAB-SEC-U-CA201-Exclusion'), 'a CloudFellows exclusion group is still a leftover');
  assert.ok(!names.includes('CAD-SEC-U-DG-INT'), 'the deploy group serves Joey as well');
  assert.ok(!names.includes('Emergency_Access1'));
});

// ---- e12 (Mihai 7 Nov): Joey's example APP_Microsoft365_E5 is replaced by
// CAB-SEC-U-Persona-Internals; everything else of his stays as he ships it ----
const INT = 'CAB-SEC-U-Persona-Internals', E5 = 'APP_Microsoft365_E5';

test('e12 check (34402): the legacy APP_Microsoft365_E5 stands in for CAB-SEC-U-Persona-Internals — the new name stays a missing, creatable row', async () => {
  const w = world();
  const res = await w.C.scan(POLICIES, { scope: 'all' });
  const r = byName(res);
  assert.equal(r[INT].status, 'missing', 'Pjotr 17 Dec: the new group is offered for create, not hidden behind the old one');
  assert.equal(r[INT].standIn, E5);
  assert.match(r[INT].drift, /stands in for it today — ＋ Create it here, then move the policies to it with 🎯 Assign/);
  assert.ok(w.C.creatable(res).some((x) => x.name === INT));
  assert.equal(r[E5].status, 'present');
  assert.equal(r[E5].basis, 'legacy');
  assert.equal(r[E5].legacyFor, INT);
  assert.match(r[E5].drift, /＋ Create that group[\s\S]*⑦ Migrate renames this one/);
  assert.equal(r[JOEY_BG].status, 'present');
  assert.notEqual(r[JOEY_BG].basis, 'legacy', "Joey's break-glass group is NOT legacy — kept as he ships it");
  assert.equal(r['CA-ServiceAccounts'].status, 'missing', 'his service-accounts group stays expected under his name');
});

test('e12 check: without the legacy group CAB-SEC-U-Persona-Internals is expected and creatable, dynamic on the CloudFellows rule', async () => {
  const w = world({ groups: GROUPS.filter((g) => g.displayName !== E5) });
  const pols = POLICIES.map((p) => p.id === 'p200' ? pol('p200', N200, { includeGroups: [gid(3)], excludeGroups: [gid(7)] }) : p);
  const res = await w.C.scan(pols, { scope: 'all' });
  const r = byName(res);
  assert.equal(r[INT].status, 'missing');
  const t = w.C.creatable(res).find((x) => x.name === INT);
  assert.ok(t, 'creatable from the Joey template');
  assert.equal(t.template.dynamic, true);
  assert.match(t.template.membershipRule, /41781fb2-bc02-4b7c-bd55-b576c07bb09d/, 'Entra ID P1 enabled');
  assert.equal(r[E5], undefined);
});

const rowOf = (name, o = {}) => ({ id: o.id || `id-${name}`, name, roleAssignable: !!o.ra, dynamic: !!o.dynamic, memberTotal: o.members ?? 3,
  refs: { include: (o.inc || []).map((n) => ({ id: `p-${n.slice(0, 5)}`, name: n })), exclude: [] } });

test('e12 ⑦ Migrate: APP_Microsoft365_E5 included by CA200–CA210 is renamed (preview first), assigned → dynamic is a separate MANUAL step', () => {
  const w = world();
  const rows = [rowOf(E5, { inc: [N200, 'CA210-Internals-IdentityProtection-AnyApp-AnyPlatform-BLOCK-HighRiskSignIn'] })];
  const plan = JSON.parse(JSON.stringify(w.C.legacyRenamePlan(rows)));
  assert.equal(plan.eligible.length, 1);
  const x = plan.eligible[0];
  assert.equal(x.to, INT);
  assert.deepEqual(x.steps.map((s) => s.key), ['rename', 'verify'], 'the run renames and reads back — nothing else');
  assert.match(x.steps[0].text, /same object id, same members/);
  assert.equal(x.manual.length, 1);
  assert.equal(x.manual[0].key, 'dynamic');
  assert.match(x.manual[0].text, /^MANUAL — membership type: .*ASSIGNED.*DYNAMIC.*Not changed by this run/);
  // already dynamic: no manual step
  const dyn = JSON.parse(JSON.stringify(w.C.legacyRenamePlan([rowOf(E5, { inc: [N200], dynamic: true })])));
  assert.equal(dyn.eligible[0].manual.length, 0);
});

test('e12 ⑦ Migrate: not offered when no CA200–CA210 policy includes it (unless the tenant mapping says internals), when the new name exists, or when role-assignable', () => {
  const w = world();
  const none = JSON.parse(JSON.stringify(w.C.legacyRenamePlan([rowOf(E5, { inc: [N000] })])));
  assert.equal(none.eligible.length, 0);
  assert.match(none.skipped[0].reason, /No Joey CA200–CA210 policy includes it/);
  const mapped = JSON.parse(JSON.stringify(w.C.legacyRenamePlan([rowOf(E5)], { configured: (r) => r.name === E5 })));
  assert.equal(mapped.eligible.length, 1, 'the internals group of this tenant\'s mapping');
  assert.equal(mapped.eligible[0].configured, true);
  const clash = JSON.parse(JSON.stringify(w.C.legacyRenamePlan([rowOf(E5, { inc: [N200] }), rowOf(INT, { id: 'int-1' })])));
  assert.equal(clash.eligible.length, 0);
  assert.match(clash.skipped[0].reason, /already exists \(int-1\)/);
  const ra = JSON.parse(JSON.stringify(w.C.legacyRenamePlan([rowOf(E5, { inc: [N200], ra: true })])));
  assert.match(ra.skipped[0].reason, /Role-assignable/);
  // Joey's own functional groups are never offered
  const keep = JSON.parse(JSON.stringify(w.C.legacyRenamePlan([rowOf(JOEY_BG, { inc: [N200] }), rowOf('CA-ServiceAccounts', { inc: [N200] })])));
  assert.equal(keep.items.length, 0);
});

test('e12 ⑦ Migrate run: one PATCH of displayName only, read back by id; a read-back that disagrees fails the row', async () => {
  const w = world();
  const plan = w.C.legacyRenamePlan([rowOf(E5, { id: 'g-e5', inc: [N200] })]);
  const calls = [];
  const store = { id: 'g-e5', displayName: E5, groupTypes: [] };
  const io = { patch: async (u, b) => { calls.push([u, JSON.parse(JSON.stringify(b))]); Object.assign(store, b); }, get: async () => ({ ...store }) };
  const out = await w.C.runLegacyRename(plan.eligible[0], io);
  assert.deepEqual(calls, [['/groups/g-e5', { displayName: INT }]], 'nothing but the name — no membership type, no mailNickname');
  assert.equal(out.ok, true);
  assert.equal(out.verified, true);
  assert.equal(store.id, 'g-e5', 'same object');
  const bad = await w.C.runLegacyRename(plan.eligible[0], { patch: async () => {}, get: async () => ({ id: 'g-e5', displayName: E5 }) });
  assert.equal(bad.ok, false);
  assert.match(bad.error, /read back as “APP_Microsoft365_E5”/);
  const md = w.C.legacyRenameReport(plan, [out]);
  assert.match(md, /\| APP_Microsoft365_E5 \| CAB-SEC-U-Persona-Internals \| renamed, verified \|/);
  assert.match(md, /## Manual — not done by this run/);
});

// ---- e13 (Mihai 9 Nov, 33204): CA200–CA210 also exclude CA-ServiceAccounts
// — ENCA's deviation from Joey; ⑦ Migrate adds it to a tenant imported before ----
const SA = 'CA-ServiceAccounts';
const N210 = 'CA210-Internals-IdentityProtection-AnyApp-AnyPlatform-BLOCK-HighRiskSignIn';
const N300 = 'CA300-ServiceAccounts-IdentityProtection-AnyApp-AnyPlatform-MFA';

test('e13 catalog: CA200–CA210 exclude CA-ServiceAccounts beside their own group and break-glass; no other policy does; listed as a change vs Joey', () => {
  const w = world();
  const cat = JSON.parse(JSON.stringify(w.J.policies));
  for (const p of cat) {
    const want = p.num >= 200 && p.num <= 210;
    assert.equal(p.exclude.includes(`${SA} (group)`), want, `${p.name}`);
    assert.ok(p.exclude.includes(`${p.name} - Exclude (group)`) && p.exclude.includes(`${JOEY_BG} (group)`), `${p.name} keeps his two`);
  }
  const c = w.B.withContract(w.J);
  assert.deepEqual(JSON.parse(JSON.stringify(c.addedExcludesFor(N210))), [SA]);
  assert.deepEqual(JSON.parse(JSON.stringify(c.addedExcludesFor('(NEW)' + N200))), [SA]);
  assert.deepEqual(JSON.parse(JSON.stringify(c.addedExcludesFor(N300))), []);
  assert.deepEqual(JSON.parse(JSON.stringify(c.addedExcludesFor('CA211-Internals-Future-AnyApp-AnyPlatform-MFA'))), [], 'only CA200–CA210');
  assert.deepEqual(JSON.parse(JSON.stringify(c.addedExcludesFor('CA205-GRANT-Internals-BP-AnyApp-Windows-EntraJoined-v3.0'))), [], 'a CloudFellows name is not his');
  const ch = JSON.parse(JSON.stringify(c.changesVsUpstream()));
  assert.deepEqual(ch.map((x) => x.id), ['e12', 'e13']);
  assert.match(ch[1].text, /CA200–CA210 also exclude CA-ServiceAccounts/);
});

test('e13 ⑦ Migrate: CA200–CA210 without the exclusion are offered (preview, impact, recovery); already-excluded and other policies are not', () => {
  const w = world();
  const p = (id, name, users) => ({ id, name, raw: { id, displayName: name, state: 'enabledForReportingButNotEnforced', conditions: { users: { includeGroups: [], excludeGroups: [], ...users } } } });
  const pols = [
    p('p200', N200, { includeGroups: ['g-int'], excludeGroups: ['g-bg'] }),
    p('p210', N210, { includeGroups: ['g-int'], excludeGroups: ['g-bg', 'g-sa'] }),
    p('p300', N300, { includeGroups: ['g-sa'], excludeGroups: ['g-bg'] }),
    p('p000', N000, { excludeGroups: ['g-bg'] }),
  ];
  const rows = [{ id: 'g-sa', name: SA, memberTotal: 4, refs: { include: [{ id: 'p300', name: N300 }], exclude: [{ id: 'p210', name: N210 }] } }];
  const plan = JSON.parse(JSON.stringify(w.C.addedExclusionPlan(pols, rows)));
  assert.deepEqual(plan.eligible.map((x) => x.policy), [N200]);
  assert.equal(plan.eligible[0].groupId, 'g-sa');
  assert.deepEqual(plan.eligible[0].steps.map((s) => s.key), ['add', 'verify']);
  assert.deepEqual(plan.done.map((x) => x.policy), [N210]);
  assert.match(plan.warnings.join(' '), /stay covered by CA300/);
  // the group is not in the tenant: nothing to add, says how
  const none = JSON.parse(JSON.stringify(w.C.addedExclusionPlan(pols, [])));
  assert.equal(none.eligible.length, 0);
  assert.match(none.skipped[0].reason, /not in this tenant — create it first/);
  // nobody includes it: the impact says the accounts would be uncovered
  const bare = JSON.parse(JSON.stringify(w.C.addedExclusionPlan(pols, [{ ...rows[0], refs: { include: [], exclude: [] } }])));
  assert.match(bare.warnings.join(' '), /No policy in this tenant INCLUDES “CA-ServiceAccounts”/);
  // under CloudFellows nothing is offered
  const cf = world({ active: 'limonit' });
  assert.equal(cf.C.addedExclusionPlan(pols, rows).items.length, 0);
});

test('e13 ⑦ Migrate run: adds through the EXCLUDE write, reads back; a read-back without the group fails the row; report names the undo', async () => {
  const w = world();
  const item = { policyId: 'p200', policy: N200, group: SA, groupId: 'g-sa' };
  const calls = [];
  let ex = ['g-bg'];
  const io = { add: async (pid, gid) => { calls.push([pid, gid]); ex = [...ex, gid]; return { ok: true, changed: true }; },
    get: async () => ({ id: 'p200', conditions: { users: { excludeGroups: ex } } }) };
  const out = await w.C.runAddedExclusion(item, io);
  assert.deepEqual(calls, [['p200', 'g-sa']]);
  assert.equal(out.ok, true);
  const bad = await w.C.runAddedExclusion(item, { add: async () => ({ ok: true }), get: async () => ({ conditions: { users: { excludeGroups: ['g-bg'] } } }) });
  assert.equal(bad.ok, false);
  assert.match(bad.error, /read back without the group/);
  const fail = await w.C.runAddedExclusion(item, { add: async () => ({ ok: false, error: 'Graph 403' }), get: async () => ({}) });
  assert.match(fail.error, /Graph 403/);
  const md = w.C.addedExclusionReport({ warnings: ['x'] }, [out, bad]);
  assert.match(md, /\| CA200-Internals-IdentityProtection-AnyApp-AnyPlatform-MFA \| CA-ServiceAccounts \| added, verified \|/);
  assert.match(md, /To undo: 🎯 Assign → remove the group from EXCLUDE/);
});
