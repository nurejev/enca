// 🧩 Custom policies (CUS) — build 341 (beta 34103), roadmap R95. Mihai, 7 Dec 2026:
// Limon-IT's custom policies are named the SMB way with CUS in the place of
// SMB, numbered from their own series CA800–CA899, and a check or export
// does not report them as a deviation from SMB (or any baseline).
// No credentials, external packages or network.
// Run: node --test tools/custom-policies.test.cjs
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs'), vm = require('node:vm'), path = require('node:path');
const root = path.resolve(__dirname, '..');
const read = (f) => fs.readFileSync(path.join(root, 'js', f), 'utf8');
const caGroup = (n) => { const m = /CA(\d{3,4})/.exec(String(n || '')); const num = m ? +m[1] : null; return { num, label: num == null ? 'Other' : `CA${Math.floor(num / 100)}xx` }; };

function world() {
  const ls = new Map();
  const box = { console: { log() {}, warn() {}, error() {} }, Set, Map, URL, structuredClone, JSON, Date, Math, encodeURIComponent, decodeURIComponent, setTimeout, toolHeadTail: () => '',
    localStorage: { getItem: (k) => (ls.has(k) ? ls.get(k) : null), setItem: (k, v) => ls.set(k, String(v)) }, document: { dispatchEvent() {} }, CustomEvent: class {},
    Render: { caGroup }, AUTH_CONFIG: { scopes: [] }, BRANDING: { name: 'ENCA' }, BASELINE_BRAND: 'Limon-IT', Brand: { generatedBy: () => 'ENCA' } };
  vm.createContext(box);
  const src = ['customPoliciesData.js', 'groupTemplates.js', 'baselineData.js', 'baselineJoeyData.js', 'joeyPlusData.js', 'baselineSmbData.js', 'baseline.js', 'import.js', 'naming.js']
    .map((f) => read(f)).join('\n;\n');
  vm.runInContext(`${src}\n;globalThis.B = Baseline; globalThis.S = BASELINE_SMB; globalThis.C = CUSTOM_POLICIES; globalThis.N = Naming;`, box);
  return box;
}
const plain = (x) => JSON.parse(JSON.stringify(x));
const CA800 = 'CA800-GRANT-CUS-ClaudeUsers-Claude-AnyPlatform-PhishingResistantMFAandCompliant-v1.0';
const CA801 = 'CA801-SESSION-CUS-ClaudeUsers-Claude-AnyPlatform-SIF12h-v1.0';

test('the catalogue holds CA800 and CA801, Report-only, grant and session apart', () => {
  const w = world();
  assert.deepEqual(plain(w.C.policies.map((p) => p.name)), [CA800, CA801]);
  const [g, s] = w.C.policies;
  assert.equal(g.raw.state, 'enabledForReportingButNotEnforced');
  assert.equal(s.raw.state, 'enabledForReportingButNotEnforced');
  assert.deepEqual(plain(g.raw.grantControls.builtInControls), ['compliantDevice']);
  assert.equal(g.raw.grantControls.authenticationStrength.id, '00000000-0000-0000-0000-000000000004');
  assert.equal(g.raw.sessionControls, undefined, 'grant policy carries no session');
  assert.equal(s.raw.grantControls, undefined, 'session policy carries no grant');
  assert.deepEqual(plain(s.raw.sessionControls.signInFrequency), { isEnabled: true, type: 'hours', value: 12, frequencyInterval: 'timeBased' });
  for (const p of w.C.policies) { assert.equal(p.raw.displayName, p.name); assert.ok(w.C.inRange(p.num)); assert.ok(w.C.is(p.name)); }
});

test('familyOf: a CUS name is custom — never Limon-IT although it carries GRANT/SESSION', () => {
  const w = world();
  assert.equal(w.B.familyOf(CA800), 'custom');
  assert.equal(w.B.familyOf(`(NEW) ${CA801}`), 'custom');
  assert.equal(w.B.familyOf('CA800-GRANT-ServiceAccounts-AnyApp-AnyPlatform-MFA-v1.0'), 'limonit', 'a CA800 without CUS is someone else\'s');
  for (const p of w.S.policies) assert.equal(w.B.familyOf(p.name), 'smb');
  assert.equal(w.B.familyCounts([{ name: CA800 }, { name: CA801 }]).custom, undefined, 'not a baseline on the picker');
});

test('no SMB release uses the custom series', () => {
  const w = world();
  assert.ok(w.S.policies.every((p) => !w.C.inRange(p.num)), 'SMB Basic stays out of CA800–CA899');
  assert.ok(!w.S.personas.some((p) => p.lo <= 899 && p.hi >= 800), 'no SMB section claims 8xx');
});

for (const id of ['smb', 'limonit', 'joey']) {
  test(`compare under ${id}: CUS policies are listed apart — no extra, no clash, no other baseline`, () => {
    const w = world();
    let n = 0;
    const mk = (name) => ({ id: `p${++n}`, name, state: 'report', raw: { id: `p${n}`, displayName: name } });
    const vms = [...w.S.policies.map((p) => mk(p.name)), mk(CA800), mk(CA801), mk('CA802-GRANT-CUS-Sales-Salesforce-AnyPlatform-MFA-v1.0'), mk('CA840-SESSION-CUS-ClaudeUsers-Claude-AnyPlatform-SIF8h-v1.1')];
    const r = w.B.compare(vms, id);
    assert.ok(!r.rows.some((x) => x.tenant && w.C.is(x.tenant.name)), 'no row is a custom policy');
    assert.ok(!r.foreign.some((x) => w.C.is(x.name)), 'not under other baselines');
    assert.deepEqual(plain(r.custom.map((x) => [x.num, x.status])), [[800, 'known'], [801, 'known'], [802, 'unknown'], [840, 'unknown']]);
    assert.ok(w.B.renderSummary(r, 'all').includes('custom'), 'the summary says so');
    assert.ok(w.B.renderTable(r, 'all', '', new Set(), {}).includes('Custom policies (CUS)'));
    assert.ok(w.B.toMd(r, 'T').includes('## Custom policies (CUS) in this tenant (4)'));
    if (id === 'smb') assert.equal(r.counts.extra || 0, 0, 'SMB Basic itself: nothing extra');
  });
}

test('judge: version against the catalogue, and CUS outside the series', () => {
  const w = world();
  assert.equal(w.C.judge(CA800.replace('v1.0', 'v1.1')).status, 'newer');
  assert.equal(w.C.judge(CA801.replace('v1.0', 'v0.9')).status, 'older');
  assert.equal(w.C.judge('CA150-GRANT-CUS-X-Y-AnyPlatform-MFA-v1.0').status, 'offrange');
  assert.equal(w.C.judge('CA001-GRANT-SMB-Global-AllApps-AnyPlatform-MFA-v1.0'), null);
});

test('📏 Naming: CUS in 8xx is no finding; CUS outside the series is', () => {
  const w = world();
  const caG = (name) => { const m = /CA(\d{3,4})/.exec(String(name || '')); const n = m ? +m[1] : null; return n == null || n >= 800 ? { label: `CA${n}+` } : { label: `R${Math.floor(n / 100)}` }; };
  const m = w.N.analyze([{ id: 'a', name: CA800 }, { id: 'b', name: CA801 }, { id: 'c', name: 'CA150-GRANT-CUS-X-Y-AnyPlatform-MFA-v1.0' }], { caGroup: caG });
  assert.equal(m.customSkipped, 2);
  assert.deepEqual(plain(m.findings.map((f) => [f.id, f.kind])), [['c', 'no-range']]);
  assert.match(m.findings[0].why, /custom series/);
});

test('Render.caGroup: a CUS name is the persona Custom policies, whatever its number', () => {
  const box = { console, document: { dispatchEvent() {} } };
  vm.createContext(box);
  vm.runInContext(`${read('customPoliciesData.js')}\n;${read('render.js')}\n;globalThis.R = Render;`, box);
  const g800 = box.R.caGroup(CA800), g801 = box.R.caGroup(`(NEW) ${CA801}`), off = box.R.caGroup('CA150-GRANT-CUS-X-Y-AnyPlatform-MFA-v1.0');
  assert.equal(g800.key, g801.key);
  assert.equal(g800.key, off.key, 'CUS outside the series is still a custom policy');
  assert.match(g800.label, /^Custom policies/);
  assert.equal(g800.num, 800);
  const corp = box.R.caGroup('CA800-GRANT-CorpServiceAccounts-AnyApp-AnyPlatform-MFA-v1.0');
  assert.notEqual(corp.key, g800.key, 'a CA800 without CUS keeps its own persona');
  assert.match(corp.label, /Corp service accounts/);
  assert.ok(g800.key > box.R.caGroup('CA1200-GRANT-Factory-AnyApp-AnyPlatform-MFA-v1.0').key, 'sorts after every persona');
  assert.equal(box.R.personaLabel(String(g800.key)), g800.label, 'the persona chip reads the label back from the key');
});
