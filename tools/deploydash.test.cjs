// node --test tools/deploydash.test.cjs — 📊 Deployment dashboard (T54), the
// pure model: coverage over the ENABLED users (in a deploy group or left out
// of every one), route in, policies by state, exclusions by route with the
// first route winning, readiness folded from a 🌊 result, the export being
// script-free — and, since 32514, that nothing here comes from 🌍 Fill from
// regions (queue 311): the two tools share the tenant and nothing else.
const test = require("node:test");
const assert = require("node:assert/strict");
const path = require("path");
const fs = require("fs");
const DeployDash = require(path.join(__dirname, "..", "js", "deploydash.js"));

const U = (id, upn, o) => Object.assign({ id, userPrincipalName: upn, displayName: id, userType: "Member", accountEnabled: true }, o || {});
const set = (...a) => new Set(a);
function fixture(extra) {
  const users = [
    U("a", "anna@contoso.com"), U("b", "bob@contoso.com"), U("c", "cid@contoso.com"),
    U("d", "dee@contoso.com"), U("e", "ext@contoso.com"),
    U("g", "gary_x#EXT#@t.onmicrosoft.com", { userType: "Guest" }), U("s", "anna@contoso-adm.com"), U("z", "zed@contoso.com", { accountEnabled: false }),
    U("bg", "breakglass@contoso.com"),
  ];
  const groups = [
    { key: "GLO", name: "CAD-SEC-U-DG-GLO", id: "g-glo", direct: set("bg"), nested: set("a", "b", "c", "g"), children: [{ id: "c-nl", name: "SG-NL", memberIds: set("a", "b") }, { id: "c-de", name: "SG-DE", memberIds: set("c", "g") }] },
    { key: "INT", name: "CAD-SEC-U-DG-INT", id: "g-int", direct: set("c"), nested: set("a", "b"), children: [{ id: "c-nl", name: "SG-NL", memberIds: set("a", "b") }] },
    { key: "EXT", name: "CAD-SEC-U-DG-EXT", id: "g-ext", direct: set("c"), nested: set() },
    { key: "GUESTUSERS", name: "CAD-SEC-U-DG-GUESTUSERS", id: "g-gu", direct: set("g"), nested: set() },
    { key: "SA", name: "CAD-SEC-U-DG-SA", id: null, direct: set(), nested: set() },
  ];
  const policies = [
    { id: "p1", name: "CA001-Global-BaseProtection", state: "enabled", includeGroups: ["g-glo"], excludeGroups: ["x-bg", "x-ca001"], excludeUsers: [], excludeRoles: [] },
    { id: "p2", name: "CA201-Internals-MFA", state: "enabledForReportingButNotEnforced", includeGroups: ["g-int"], excludeGroups: ["x-ca201"], excludeUsers: ["b"], excludeRoles: ["r-ga"] },
    { id: "p3", name: "CA301-Externals-Block", state: "disabled", includeGroups: ["g-ext"], excludeGroups: [], excludeUsers: [], excludeRoles: [] },
    { id: "p4", name: "CA400-Guests", state: "enabled", includeGroups: ["g-gu"], excludeGroups: ["x-other"], excludeUsers: [], excludeRoles: [] },
  ];
  const exclGroups = new Map([
    ["x-bg", { name: "CAB-SEC-U-BreakGlass", members: set("bg") }],
    ["x-ca001", { name: "CAB-SEC-U-CA001-Exclusion", members: set("a", "bg") }],
    ["x-ca201", { name: "CAB-SEC-U-CA201-Exclusion", members: set("a") }],
    ["x-other", { name: "SG-Partners", members: set("g") }],
    ["x-empty", { name: "CAB-SEC-U-CA302-Exclusion", members: set() }],
  ]);
  const roleMembers = new Map([["r-ga", set("c")]]);
  return Object.assign({ users, groups, policies, exclGroups, roleMembers }, extra || {});
}

test("nothing from 🌍 Fill from regions: no DgFill / dg* symbol in the tool or its app.js block", () => {
  const src = fs.readFileSync(path.join(__dirname, "..", "js", "deploydash.js"), "utf8");
  const app = fs.readFileSync(path.join(__dirname, "..", "js", "app.js"), "utf8");
  const start = app.indexOf("// ---------- 📊 Deployment dashboard");
  const end = app.indexOf("\n  // ---------- ", start + 10);
  assert.ok(start > 0 && end > start, "the dd block sits between two banners");
  const block = app.slice(start, end);
  assert.ok(/function readDeployReadiness/.test(block), "the block holds the readiness read too");
  const banned = /\bDgFill\b|\bdgPrefs\b|\bdgListStored\b|\bdgReadCandidates\b|\bopenDgFill\b|\bdgSavePrefs\b|data-dd-fill|onPremisesExtensionAttributes/;
  assert.doesNotMatch(src, banned, "js/deploydash.js reads nothing from dgfill");
  assert.doesNotMatch(block, banned, "the dd* block in app.js reads nothing from dgfill");
  assert.equal(typeof DeployDash.ruleFor, "undefined", "Fill's rules are not mirrored here");
});

test("coverage counts ENABLED users only: in a deploy group or left out of every one", () => {
  const m = DeployDash.build(fixture());
  assert.equal(m.total.users, 9);
  assert.equal(m.total.enabled, 8);
  assert.equal(m.total.disabled, 1);
  // in a deploy group: a b c g bg = 5; left out: d e s
  assert.equal(m.cov.in, 5);
  assert.equal(m.cov.out, 3);
  assert.deepEqual(m.leftOut.map((r) => r.id), ["d", "e", "s"]);
  const d = m.leftOut.find((r) => r.id === "d");
  assert.deepEqual(Object.keys(d).sort(), ["id", "name", "type", "upn"], "a left-out row is who she is, not where she would go");
  assert.equal(d.type, "member");
  assert.equal(m.leftOut.some((r) => r.id === "z"), false, "a disabled account is never left out");
});

test("route in: nested through a group inside, or direct — nothing else", () => {
  const m = DeployDash.build(fixture());
  const glo = m.groups.find((r) => r.key === "GLO");
  assert.deepEqual(glo.route, { nested: 4, direct: 1 });
  assert.equal(glo.nestedGroups, 2);
  const int = m.groups.find((r) => r.key === "INT");
  assert.deepEqual(int.route, { nested: 2, direct: 1 });
  assert.deepEqual(m.route, { nested: 6, direct: 4 });
});

test("sortNames: the framework order first, then the rest alphabetically, case-free", () => {
  assert.deepEqual(DeployDash.sortNames(["CAD-SEC-U-DG-SA", "CAD-SEC-U-DG-fw", "CAD-SEC-U-DG-GLO", "CAD-SEC-U-DG-GUESTAdmins", "CAD-SEC-U-DG-INT", "CAD-SEC-U-DG-ADM"]),
    ["CAD-SEC-U-DG-GLO", "CAD-SEC-U-DG-INT", "CAD-SEC-U-DG-ADM", "CAD-SEC-U-DG-SA", "CAD-SEC-U-DG-fw", "CAD-SEC-U-DG-GUESTAdmins"]);
  assert.equal(DeployDash.keyOf("CAD-SEC-U-DG-GUESTUSERS"), "GUESTUSERS");
  assert.equal(DeployDash.keyOf("Other-DG-X"), "X");
});

test("policies by state per group and once in the total; a missing group is said", () => {
  const m = DeployDash.build(fixture());
  assert.deepEqual(m.groups.find((r) => r.key === "GLO").pol, { enf: 1, ro: 0, off: 0 });
  assert.deepEqual(m.groups.find((r) => r.key === "INT").pol, { enf: 0, ro: 1, off: 0 });
  assert.deepEqual(m.groups.find((r) => r.key === "EXT").pol, { enf: 0, ro: 0, off: 1 });
  assert.deepEqual(m.pol, { enf: 2, ro: 1, off: 1 });
  assert.equal(m.groups.find((r) => r.key === "GLO").live, true);
  assert.equal(m.groups.find((r) => r.key === "EXT").live, false);
  assert.deepEqual(m.notFound, ["CAD-SEC-U-DG-SA"]);
});

test("exclusions: first route wins, Off policies never count, roles and direct users count", () => {
  const m = DeployDash.build(fixture());
  const glo = m.groups.find((r) => r.key === "GLO");
  // bg is in BreakGlass AND CA001-Exclusion → counted once, as BreakGlass; a via CA001
  assert.equal(glo.excl, 2);
  assert.deepEqual(glo.exclBy, { ca: 1, bg: 1, group: 0, user: 0, role: 0 });
  const int = m.groups.find((r) => r.key === "INT");
  // a via CA201 group, b direct user, c via the role — report-only still counts
  assert.equal(int.excl, 3);
  assert.deepEqual(int.exclBy, { ca: 1, bg: 0, group: 0, user: 1, role: 1 });
  const gu = m.groups.find((r) => r.key === "GUESTUSERS");
  assert.deepEqual(gu.exclBy, { ca: 0, bg: 0, group: 1, user: 0, role: 0 });
  assert.equal(m.groups.find((r) => r.key === "EXT").excl, 0, "an Off policy's exclusions are not a hole");
  assert.equal(m.exclMembers, 5, "a b c bg g — a counted once though she is taken out of GLO and INT");
  assert.deepEqual(m.excl, { ca: 1, bg: 1, group: 1, user: 1, role: 1 }, "the pie counts a person once, by her strongest route");
});

test("exclusion groups list: used by, of which in a deploy group, orphan and largest hole", () => {
  const m = DeployDash.build(fixture());
  const ca001 = m.exclList.find((r) => r.name === "CAB-SEC-U-CA001-Exclusion");
  assert.equal(ca001.inDg, 2); assert.deepEqual(ca001.usedBy, ["CA001 · enforced"]); assert.equal(ca001.orphan, false);
  const other = m.exclList.find((r) => r.name === "SG-Partners");
  assert.equal(other.inDg, 1);
  const empty = m.exclList.find((r) => r.name === "CAB-SEC-U-CA302-Exclusion");
  assert.equal(empty.orphan, true); assert.equal(empty.members, 0);
  assert.deepEqual(m.biggest, [ca001.id]);
});

test("needs a look: in both INT and EXT, disabled members, a standing bypass on a live policy", () => {
  const m = DeployDash.build(fixture());
  const int = m.groups.find((r) => r.key === "INT");
  assert.ok(int.look.some((l) => l.kind === "two" && l.n === 1), "c is in INT and EXT");
  const glo = m.groups.find((r) => r.key === "GLO");
  assert.ok(glo.look.some((l) => l.kind === "bypass" && l.n === 2), "a and bg are taken out of the enforced CA001");
  assert.ok(!int.look.some((l) => l.kind === "bypass"), "a report-only exclusion is not a standing bypass");
});

test("readinessOf folds a 🌊 result: worst verdict, locked out counted once across policies", () => {
  const res = { rows: [
    { state: "ro", name: "CA201", seq: "CA201", forecast: { verdict: "notyet", blocked: [{ id: "a" }, { id: "b" }], prompted: [{ id: "b" }, { id: "c" }], unchanged: 4, silent: 2 } },
    { state: "ro", name: "CA202", seq: "CA202", forecast: { verdict: "friction", blocked: [], prompted: [{ id: "a" }], unchanged: 6, silent: 1 } },
    { state: "on", name: "CA001", seq: "CA001" },
  ] };
  const r = DeployDash.readinessOf(res);
  assert.equal(r.ro, 2); assert.equal(r.verdict, "notyet");
  assert.equal(r.locked, 2); assert.equal(r.prompted, 1, "b and a are locked out somewhere, so only c is prompted-only");
  assert.equal(r.silent, 2);
  assert.equal(DeployDash.readinessOf({ rows: [{ state: "on" }] }).verdict, "none");
});

test("html: app view carries the drill-throughs, the export carries none and no script, nothing points at 🌍", () => {
  const m = DeployDash.build(fixture({ readiness: new Map([["INT", DeployDash.readinessOf({ rows: [{ state: "ro", name: "CA201", seq: "CA201", forecast: { verdict: "notyet", blocked: [{ id: "a" }], prompted: [], unchanged: 1, silent: 0 } }] })]]) }));
  const app = DeployDash.html(m, { app: true, list: "leftout" });
  assert.match(app, /data-dd-wave="g-glo"/);
  assert.match(app, /data-dd-group="g-int"/);
  assert.match(app, /data-dd-who="dee@contoso.com"/);
  assert.match(app, /NOT YET · 1 locked out/);
  assert.match(app, /data-dd-list="leftout"/);
  assert.match(app, /3<\/b> left out of every deploy group/);
  assert.match(app, /2 groups nested inside/);
  assert.doesNotMatch(app, /data-dd-fill|data-dd-left|🌍|region source|Rule that would place/);
  const narrowed = DeployDash.html(m, { app: true, group: "INT" });
  assert.match(narrowed, /Route in · DG-INT/);
  assert.doesNotMatch(narrowed, /CAD-SEC-U-DG-GLO<\/button>/);
  const x = DeployDash.exportHtml(m, { tenant: "Contoso", build: "beta 32514", now: Date.UTC(2026, 9, 13) });
  assert.doesNotMatch(x, /<script/);
  assert.doesNotMatch(x, /data-dd-/);
  assert.match(x, /Left out — 3 enabled users/);
  assert.match(x, /dee@contoso.com/);
  assert.match(x, /2026-10-13/);
  assert.match(x, /<title>Deployment dashboard — Contoso<\/title>/);
});

test("csv: one row per group, then the left-out rows — who, not where", () => {
  const m = DeployDash.build(fixture());
  const csv = DeployDash.toCsv(m);
  const lines = csv.split("\r\n");
  assert.equal(lines[0].split(",")[0], "deploy_group");
  assert.doesNotMatch(lines[0], /by_hand/);
  assert.equal(lines.slice(0, lines.indexOf("")).filter((l) => l.startsWith("CAD-SEC-U-DG-")).length, 5, "the group section — the exclusion lines (0.5.0) come after it");
  assert.ok(lines.includes("left_out_upn,name,type,licensed,department,country"));
  assert.ok(lines.some((l) => l === "dee@contoso.com,d,member,,,"));
});

// 0.3.0 (33208) — Mihai 10 Nov: "i dont think that the Covered · of every
// enabled user piechart is acurate": being in a deploy group no live policy
// includes is not coverage. The ring splits by the strongest state a policy on
// one of her groups gives her, and its centre is the ENFORCED share.
test("coverage splits by what a policy does: enforced, report-only only, no live policy, left out", () => {
  const base = DeployDash.build(fixture());
  assert.deepEqual({ enf: base.cov.enf, ro: base.cov.ro, none: base.cov.none, out: base.cov.out, in: base.cov.in }, { enf: 5, ro: 0, none: 0, out: 3, in: 5 }, "GLO is enforced and holds every grouped user");
  const f = fixture();
  f.users.push(U("n", "nora@contoso.com"));
  f.groups.find((g) => g.key === "EXT").direct = set("c", "n");           // EXT's only policy is off
  f.policies.find((p) => p.id === "p1").state = "enabledForReportingButNotEnforced";
  const m = DeployDash.build(f);
  // g: GUESTUSERS enforced (p4) beats GLO report-only → enf; a b c bg: GLO/INT report-only → ro; n: EXT (off) only → none
  assert.equal(m.cov.enf, 1);
  assert.equal(m.cov.ro, 4);
  assert.equal(m.cov.none, 1);
  assert.equal(m.cov.out, 3);
  assert.equal(m.cov.in, m.cov.enf + m.cov.ro + m.cov.none, "in a deploy group is still the sum");
  assert.equal(m.cov.enf + m.cov.ro + m.cov.none + m.cov.out, m.total.enabled, "every enabled user once");
  assert.deepEqual(m.noPolicy.map((r) => [r.id, r.groups]), [["n", ["DG-EXT"]]], "the no-policy list says which groups she sits in");
  const h = DeployDash.html(m, { app: true });
  assert.match(h, /targeted by an enforced policy/);
  assert.match(h, /data-dd-list="nopolicy"/);
  assert.match(h, /data-dd-list="leftout"/);
  assert.match(DeployDash.html(m, { app: true, list: "nopolicy" }), /In a deploy group, no live policy — 1 enabled user/);
  const x = DeployDash.exportHtml(m, { tenant: "T" });
  assert.match(x, /no live policy/i, "the export carries both lists");
  assert.match(DeployDash.toCsv(m), /no_live_policy_upn,name,type,deploy_groups\r\nnora@contoso.com,n,member,DG-EXT/);
});

// 0.4.0 (33303, Mihai 11 Nov): a site group nested in GLO and INT read "no
// group nested inside" and no policy. The row says where it is nested and
// counts the policies that reach it through those groups.
function nestFixture(extra) {
  const users = [U("a", "a@c.com"), U("b", "b@c.com"), U("x", "x@c.com"), U("y", "y@c.com")];
  const groups = [
    { key: "GLO", name: "CAD-SEC-U-DG-GLO", id: "g-glo", direct: set(), nested: set("a", "b"), children: [], childIds: ["g-int-sit", "g-ext-sit"] },
    { key: "INT", name: "CAD-SEC-U-DG-INT", id: "g-int", direct: set(), nested: set("a"), children: [], childIds: ["g-int-sit"] },
    { key: "EXT", name: "CAD-SEC-U-DG-EXT", id: "g-ext", direct: set(), nested: set("b"), children: [], childIds: ["g-ext-sit"] },
    { key: "INT-NL-Sittard", name: "CAD-SEC-U-DG-INT-NL-Sittard", id: "g-int-sit", direct: set("a"), nested: set(), dynamic: true },
    { key: "EXT-NL-Sittard", name: "CAD-SEC-U-DG-EXT-NL-Sittard", id: "g-ext-sit", direct: set("b"), nested: set(), dynamic: true },
    { key: "EXT-BD", name: "CAD-SEC-U-DG-EXT-BD", id: "g-ext-bd", direct: set("x"), nested: set(), dynamic: true },
    { key: "EXT-AU", name: "CAD-SEC-U-DG-EXT-AU", id: "g-ext-au", direct: set(), nested: set(), dynamic: true, ancestors: [{ id: "g-glo", name: "CAD-SEC-U-DG-GLO" }, { id: "g-ext", name: "CAD-SEC-U-DG-EXT" }] },
    { key: "EXT-PL", name: "CAD-SEC-U-DG-EXT-PL", id: "g-ext-pl", direct: set("y"), nested: set(), ancestors: [{ id: "sg-poland", name: "SG-Poland-All" }] },
  ];
  const policies = [
    { id: "p1", name: "CA001-Global", state: "enabled", includeGroups: ["g-glo"], excludeGroups: [], excludeUsers: [], excludeRoles: [] },
    { id: "p2", name: "CA200-Int-MFA", state: "enabledForReportingButNotEnforced", includeGroups: ["g-int"], excludeGroups: [], excludeUsers: [], excludeRoles: [] },
    { id: "p3", name: "CA300-Ext", state: "enabled", includeGroups: ["g-ext", "g-glo"], excludeGroups: [], excludeUsers: [], excludeRoles: [] },
    { id: "p4", name: "CA500-Poland", state: "enabled", includeGroups: ["sg-poland"], excludeGroups: [], excludeUsers: [], excludeRoles: [] },
  ];
  return Object.assign({ users, groups, policies }, extra || {});
}

test("nested in: deploy-group parents from childIds, outside parents from ancestors, inherited policies counted once", () => {
  const m = DeployDash.build(nestFixture());
  const row = (k) => m.groups.find((r) => r.key === k);
  const sit = row("INT-NL-Sittard");
  assert.deepEqual(sit.nestedIn.map((a) => a.label), ["GLO", "INT"]);
  assert.deepEqual(sit.polDirect, { enf: 0, ro: 0, off: 0 });
  assert.deepEqual(sit.pol, { enf: 2, ro: 1, off: 0 }, "CA001 + CA300 via GLO, CA200 via INT — each once");
  assert.ok(sit.look.some((l) => l.kind === "through" && l.text === "targeted through GLO · INT"));
  const ext = row("EXT-NL-Sittard");
  assert.deepEqual(ext.nestedIn.map((a) => a.label), ["GLO", "EXT"]);
  assert.equal(ext.pol.enf, 2, "CA300 includes both GLO and EXT — counted once");
  const bd = row("EXT-BD");
  assert.deepEqual(bd.nestedIn, []);
  assert.ok(bd.look.some((l) => l.kind === "untargeted" && /nest it in GLO \+ EXT/.test(l.text)));
  assert.ok(row("EXT-AU").look.some((l) => l.text === "empty group"));
  const pl = row("EXT-PL");
  assert.deepEqual(pl.nestedIn.map((a) => [a.label, a.dg]), [["SG-Poland-All", false]]);
  assert.equal(pl.pol.enf, 1, "a parent outside CAD-SEC-U-DG-* brings its policy");
  assert.equal(row("GLO").nestedIn.length, 0);
  assert.deepEqual(row("GLO").pol, { enf: 2, ro: 0, off: 0 }, "a parent's own count is untouched");
  // coverage: y is targeted through the outside parent, x through nothing
  assert.equal(m.cov.enf, 3);
  assert.equal(m.cov.none, 1);
  assert.equal(m.noPolicy[0].upn, "x@c.com");
});

test("nested in: chips, the via line, jump buttons only in the app, and the CSV columns", () => {
  const m = DeployDash.build(nestFixture());
  const app = DeployDash.html(m, { app: true });
  assert.match(app, /data-dd-row="g-int-sit"/);
  assert.match(app, /data-dd-jump="g-glo"[^>]*>↑ GLO</);
  assert.match(app, /<b>0<\/b> direct · 2 via GLO · 1 via INT/);
  assert.match(app, /dd-up-out[^>]*>↑ SG-Poland-All</, "an outside parent is a grey chip, not a jump");
  assert.match(app, /nested in nothing/);
  assert.match(app, /targeted through GLO · INT/);
  const x = DeployDash.exportHtml(m, { tenant: "T" });
  assert.doesNotMatch(x, /data-dd-jump|data-dd-row/);
  assert.match(x, /↑ GLO/);
  const csv = DeployDash.toCsv(m);
  assert.match(csv, /needs_a_look,nested_in,policies_direct/);
  assert.match(csv, /CAD-SEC-U-DG-INT-NL-Sittard,.*"CAD-SEC-U-DG-GLO; CAD-SEC-U-DG-INT",0/);
});

test("nested in: a two-level chain is closed — a group under a region group under GLO is in both", () => {
  const f = nestFixture();
  f.groups.push({ key: "INT-NL", name: "CAD-SEC-U-DG-INT-NL", id: "g-int-nl", direct: set(), nested: set("a"), children: [], childIds: ["g-int-sit"] });
  f.groups[0].childIds = ["g-int-nl", "g-ext-sit"];
  f.groups[1].childIds = ["g-int-nl"];
  const sit = DeployDash.build(f).groups.find((r) => r.key === "INT-NL-Sittard");
  assert.deepEqual(sit.nestedIn.map((a) => a.label).sort(), ["GLO", "INT", "INT-NL"]);
});

// 0.5.0 (33304, Mihai 11 Nov: GLO 100% excluded, 1,534 standing bypass, and
// "we need to show on which policies these groups get excluded"): excluding
// another deploy group is scoping, counted apart and never a bypass; every
// exclusion is a line per policy and excluded object.
function scopeFixture() {
  const users = ["i1", "i2", "e1", "n1", "n2"].map((id) => U(id, id + "@c.com"));
  const groups = [
    { key: "GLO", name: "CAD-SEC-U-DG-GLO", id: "g-glo", direct: set(), nested: set("i1", "i2", "e1", "n1", "n2"), children: [], childIds: ["g-int", "g-ext"] },
    { key: "INT", name: "CAD-SEC-U-DG-INT", id: "g-int", direct: set("i1", "i2"), nested: set() },
    { key: "EXT", name: "CAD-SEC-U-DG-EXT", id: "g-ext", direct: set("e1"), nested: set() },
  ];
  const policies = [
    { id: "p9", name: "CA009-Global-Unassigned-Block", state: "enabled", includeGroups: ["g-glo"], excludeGroups: ["g-int", "g-ext"], excludeUsers: [], excludeRoles: [] },
    { id: "p1", name: "CA001-Global-Base", state: "enabled", includeGroups: ["g-glo"], excludeGroups: ["x-bg", "x-ca001"], excludeUsers: ["n2"], excludeRoles: [] },
    { id: "p2", name: "CA012-Countries", state: "enabledForReportingButNotEnforced", includeGroups: ["g-glo"], excludeGroups: [], excludeUsers: [], excludeRoles: ["r-sync"] },
  ];
  const exclGroups = new Map([
    ["g-int", { name: "CAD-SEC-U-DG-INT", members: set("i1", "i2") }],
    ["g-ext", { name: "CAD-SEC-U-DG-EXT", members: set("e1") }],
    ["x-bg", { name: "CAB-SEC-U-BreakGlass", members: set() }],
    ["x-ca001", { name: "CAB-SEC-U-CA001-Exclusion", members: set("n1") }],
  ]);
  return { users, groups, policies, exclGroups, roleMembers: new Map([["r-sync", set("i1")]]), names: { "r-sync": "Directory Synchronization Accounts" } };
}

test("scoped out: excluding another deploy group is not an exclusion, not a bypass, and is not in the pie", () => {
  const m = DeployDash.build(scopeFixture());
  const glo = m.groups.find((r) => r.key === "GLO");
  assert.equal(glo.scoped, 2, "i2 and e1 are only scoped out (i1 is also taken out by the role line)");
  assert.equal(glo.excl, 3, "n1 by the CA001 group, n2 directly, i1 by the role");
  const by = glo.look.find((l) => l.kind === "bypass");
  assert.equal(by.n, 2, "standing bypass = n1 + n2 on the enforced CA001 — never the scoped members");
  assert.equal(m.excl.ca + m.excl.bg + m.excl.group + m.excl.user + m.excl.role, 3, "the pie counts no scoped member");
  assert.ok(m.exclList.find((e) => e.id === "g-int").scope);
});

test("on which policies: one line per policy and excluded object, sorted, labelled, in app (toggled), export and CSV", () => {
  const m = DeployDash.build(scopeFixture());
  const glo = m.groups.find((r) => r.key === "GLO");
  assert.deepEqual(glo.exclLines.map((l) => [l.policy, l.excluded, l.kind, l.n, l.bypass]), [
    ["CA009", "CAD-SEC-U-DG-INT", "scope", 2, false],
    ["CA001", "CAB-SEC-U-CA001-Exclusion", "ca", 1, true],
    ["CA001", "1 user directly", "user", 1, true],
    ["CA009", "CAD-SEC-U-DG-EXT", "scope", 1, false],
    ["CA012", "Directory Synchronization Accounts", "role", 1, false],
  ]);
  const closed = DeployDash.html(m, { app: true });
  assert.match(closed, /data-dd-excl="g-glo"[^>]*>▸ on which policies \(3\)/);
  assert.doesNotMatch(closed, /dd-exrow/);
  const open = DeployDash.html(m, { app: true, exOpen: new Set(["g-glo"]) });
  assert.match(open, /dd-exrow/);
  assert.match(open, /scoped out — another deploy group/);
  assert.match(open, /data-dd-cg="CAB-SEC-U-CA001-Exclusion"/);
  assert.match(open, /2 scoped out by design/);
  const x = DeployDash.exportHtml(m, { tenant: "T" });
  assert.match(x, /<details><summary>On which policies CAD-SEC-U-DG-GLO is excluded \(5\)/);
  assert.doesNotMatch(x, /data-dd-cg|data-dd-excl/);
  assert.match(DeployDash.toCsv(m), /exclusion_deploy_group,policy,state,excluded,kind,members_taken_out\r\nCAD-SEC-U-DG-GLO,CA009-Global-Unassigned-Block,enforced,CAD-SEC-U-DG-INT,scope,2/);
});

// ---- 0.6.0 (33602): by region — the dashboard's own region list
test("regionFor: code and city after -DG-, city row first, framework keys Core, unknown No region", () => {
  const L = [{ region: "Euro", code: "NL", city: "" }, { region: "Pilot", code: "NL", city: "Sittard" }, { region: "Italy", code: "IT", city: "" }];
  assert.equal(DeployDash.regionFor("GLO", L), "Core");
  assert.equal(DeployDash.regionFor("EXT", L), "Core");
  assert.equal(DeployDash.regionFor("GUESTADMINS", L), "Core");
  assert.equal(DeployDash.regionFor("EXT-NL", L), "Euro");
  assert.equal(DeployDash.regionFor("EXT-NL-Breda", L), "Euro");
  assert.equal(DeployDash.regionFor("INT-NL-sittard", L), "Pilot");
  assert.equal(DeployDash.regionFor("EXT-IT-SELECTION", L), "Italy");
  assert.equal(DeployDash.regionFor("EXT-XX", L), "No region");
  assert.equal(DeployDash.regionFor("EXT-BAMSCA-AND-MORE", L), "Core", "no country shape → Core");
});

test("the default list has the five regions with two-letter codes and the NL sites", () => {
  const D = DeployDash.DEFAULT_REGIONS;
  assert.deepEqual([...new Set(D.map((r) => r.region))], ["Euro", "Americas", "Asia-Pacific", "Italy", "BAMSCA"]);
  assert.ok(D.some((r) => r.code === "NL" && r.city === "Sittard"));
  assert.equal(DeployDash.regionFor("EXT-BD", D), "BAMSCA");
  assert.equal(DeployDash.regionFor("EXT-CH", D), "Euro");
});

test("parseRegionCsv: region,code,city and Fill's region,group,… shape; regionsCsv round-trips", () => {
  const a = DeployDash.parseRegionCsv("region,code,city\nEuro,NL,\nEuro,NL,Breda\nPilot,nl,breda\nX,1Z,\n");
  assert.equal(a.shape, "code");
  assert.deepEqual(a.rows, [{ region: "Euro", code: "NL", city: "" }, { region: "Euro", code: "NL", city: "Breda" }]);
  assert.equal(a.skipped, 2, "the duplicate NL|breda and the bad code");
  const pvm = fs.readFileSync(path.join(__dirname, "..", "docs", "regions-pvm.csv"), "utf8");
  const b = DeployDash.parseRegionCsv(pvm);
  assert.equal(b.shape, "group");
  assert.ok(b.rows.some((r) => r.region === "BAMSCA" && r.code === "BD"));
  assert.ok(b.rows.some((r) => r.region === "Euro" && r.code === "NL" && r.city === "Breda"));
  assert.ok(!b.rows.some((r) => r.region === "Review" || r.region === "Ignored"), "ticked=no and mode=ignore skipped");
  const c = DeployDash.parseRegionCsv(DeployDash.regionsCsv(a.rows));
  assert.deepEqual(c.rows, a.rows);
  assert.ok(DeployDash.parseRegionCsv("name,value\na,b").error, "a file with neither shape says why");
});

test("build: regions aggregate coverage and exclusions over their groups; html narrows to a region", () => {
  const f = fixture();
  f.groups.push({ key: "EXT-NL-Sittard", name: "CAD-SEC-U-DG-EXT-NL-Sittard", id: "g-sit", direct: set("d"), nested: set() });
  f.groups.push({ key: "EXT-BD", name: "CAD-SEC-U-DG-EXT-BD", id: "g-bd", direct: set("e"), nested: set() });
  f.policies.push({ id: "p5", name: "CA210-Sittard", state: "enabled", includeGroups: ["g-sit"], excludeGroups: ["x-ca001"], excludeUsers: ["d"], excludeRoles: [] });
  const m = DeployDash.build(Object.assign(f, { regions: DeployDash.DEFAULT_REGIONS }));
  assert.ok(m.regionsOn);
  assert.deepEqual(m.regions.map((x) => x.name), ["Core", "Euro", "BAMSCA"]);
  const eu = m.regions.find((x) => x.name === "Euro"), bd = m.regions.find((x) => x.name === "BAMSCA");
  assert.equal(eu.groups, 1); assert.equal(eu.live, 1);
  assert.deepEqual([eu.cov.in, eu.cov.enf, eu.cov.out], [1, 1, 0]);
  assert.equal(eu.excl.user, 1, "d is excluded directly on the Sittard policy");
  assert.deepEqual([bd.cov.in, bd.cov.none], [1, 1], "e sits in DG-EXT-BD with no policy on it");
  assert.equal(m.groups.find((r) => r.key === "EXT-NL-Sittard").region, "Euro");
  const h = DeployDash.html(m, { app: true, region: "Euro" });
  assert.match(h, /Covered · Euro/);
  assert.match(h, /data-dd-region="BAMSCA"/);
  assert.match(h, /By region/);
  const table = h.slice(h.indexOf("Group by group"));
  assert.match(table, /CAD-SEC-U-DG-EXT-NL-Sittard/);
  assert.doesNotMatch(table, /CAD-SEC-U-DG-EXT-BD</, "the table holds the region's groups only");
  const x = DeployDash.exportHtml(m, { tenant: "t" });
  assert.doesNotMatch(x, /<script/i);
  assert.match(DeployDash.toCsv(m), /\nregion,groups,live_groups/);
  const flat = DeployDash.build(fixture());
  assert.equal(flat.regionsOn, false);
  assert.doesNotMatch(DeployDash.html(flat, { app: true }), /data-dd-region/, "no list → the flat chip row");
});

// ---- 0.7.0 (33603): what's missing — Missing and Not live, two lists
test("gaps: missing = no group or one twin; not live = a group no enforced policy reaches; region narrows", () => {
  const f = fixture();
  f.groups.push({ key: "INT-NL", name: "CAD-SEC-U-DG-INT-NL", id: "g-inl", direct: set("d"), nested: set() });
  f.groups.push({ key: "EXT-NL", name: "CAD-SEC-U-DG-EXT-NL", id: "g-enl", direct: set("e"), nested: set() });
  f.groups.push({ key: "INT-BD", name: "CAD-SEC-U-DG-INT-BD", id: "g-ibd", direct: set("e"), nested: set() });
  f.policies.push({ id: "p6", name: "CA220-NL", state: "enabled", includeGroups: ["g-inl", "g-enl"], excludeGroups: [], excludeUsers: [], excludeRoles: [] });
  f.policies.push({ id: "p7", name: "CA221-BD", state: "enabledForReportingButNotEnforced", includeGroups: ["g-ibd"], excludeGroups: [], excludeUsers: [], excludeRoles: [] });
  const regions = [{ region: "Euro", code: "NL", city: "" }, { region: "Euro", code: "NL", city: "Breda" }, { region: "BAMSCA", code: "BD", city: "" }];
  const m = DeployDash.build(Object.assign(f, { regions }));
  const mi = m.gaps.missing.map((g) => `${g.region}/${g.place}/${g.kind}`);
  assert.deepEqual(mi, ["BAMSCA/BD/twin"], "NL · Breda has no group of its own but INT-NL and EXT-NL cover it (33605)");
  assert.deepEqual(m.gaps.via.map((g) => `${g.place}/${g.viaInt}/${g.viaExt}`), ["NL · Breda/CAD-SEC-U-DG-INT-NL/CAD-SEC-U-DG-EXT-NL"]);
  const bd = m.gaps.missing.find((g) => g.place === "BD");
  assert.equal(bd.ext, null); assert.equal(bd.wantExt, "CAD-SEC-U-DG-EXT-BD");
  const nl = m.gaps.notlive.map((g) => g.group);
  assert.ok(nl.includes("CAD-SEC-U-DG-INT-BD"), "report-only only is not live");
  assert.ok(!nl.includes("CAD-SEC-U-DG-INT-NL"), "an enforced policy reaches NL");
  assert.equal(m.gaps.notlive.find((g) => g.group === "CAD-SEC-U-DG-INT-BD").state, "ro");
  const txt = DeployDash.gapsText(m, "missing", "BAMSCA");
  assert.match(txt, /— 1\n/); assert.match(txt, /CAD-SEC-U-DG-EXT-BD/); assert.doesNotMatch(txt, /Breda/);
  assert.match(DeployDash.gapsCsv(m, "notlive"), /^region,deploy_group,members,state,why/);
  const h = DeployDash.html(m, { app: true, gaps: "missing" });
  assert.match(h, /data-dd-gaps="notlive">Not live · /);
  assert.match(h, /data-dd-cg="CAD-SEC-U-DG-EXT-BD"/);
  const x = DeployDash.exportHtml(m, {});
  assert.match(x, /Missing — 1/); assert.match(x, /Via country — 1/); assert.match(x, /Not live — /);
  assert.equal(DeployDash.build(fixture()).gaps.missing.length, 0, "no region list → no gaps panel data");
});

// ---- 0.7.1 (33604): a country row counts its own members, its sites deducted
test("country minus its sites: INT-NL counts the rest of NL, the site rows keep theirs, coverage counts each person once", () => {
  const f = fixture();
  f.groups.push({ key: "INT-NL", name: "CAD-SEC-U-DG-INT-NL", id: "g-inl", direct: set("a", "b", "d"), nested: set() });
  f.groups.push({ key: "INT-NL-Amsterdam", name: "CAD-SEC-U-DG-INT-NL-Amsterdam", id: "g-ams", direct: set("a", "b"), nested: set() });
  f.groups.push({ key: "EXT-NL", name: "CAD-SEC-U-DG-EXT-NL", id: "g-enl", direct: set("e"), nested: set() });
  f.policies.push({ id: "p8", name: "CA230-NL-Ams", state: "enabled", includeGroups: ["g-ams"], excludeGroups: [], excludeUsers: ["a"], excludeRoles: [] });
  const regions = [{ region: "Euro", code: "NL", city: "" }, { region: "Euro", code: "NL", city: "Amsterdam" }];
  const m = DeployDash.build(Object.assign(f, { regions }));
  const nl = m.groups.find((r) => r.key === "INT-NL"), ams = m.groups.find((r) => r.key === "INT-NL-Amsterdam"), enl = m.groups.find((r) => r.key === "EXT-NL");
  assert.equal(nl.members, 1, "a and b are counted in Amsterdam, d is the rest of NL");
  assert.deepEqual([nl.split.total, nl.split.deducted], [3, 2]);
  assert.equal(nl.route.direct, 1);
  assert.equal(ams.members, 2); assert.equal(ams.siteOf, "INT-NL");
  assert.equal(enl.split, null, "EXT-NL has no EXT site — the INT site is not its site");
  assert.equal(m.gaps.notlive.find((g) => g.group === "CAD-SEC-U-DG-INT-NL").members, 1, "not live shows the rest of NL");
  const eu = m.regions.find((x) => x.name === "Euro");
  assert.equal(eu.cov.in, 4, "the region still counts every person once: a, b, d, e");
  const h = DeployDash.html(m, { app: true });
  assert.match(h, /3 in the group − 2 counted in its sites \(Amsterdam 2\) = <b>1 rest of NL<\/b>/);
  assert.match(h, /site of INT-NL — counted here, not under INT-NL/);
  assert.match(DeployDash.toCsv(m), /members_in_group,counted_in_sites/);
});

// ---- 0.7.2 (33605): a site falls back on its country group, per side
test("via country: a site with no group of its own is covered by its country group on that side; a side with neither is missing", () => {
  const f = fixture();
  f.groups.push({ key: "INT-PL", name: "CAD-SEC-U-DG-INT-PL", id: "g-ipl", direct: set("d"), nested: set() });
  f.groups.push({ key: "EXT-PL", name: "CAD-SEC-U-DG-EXT-PL", id: "g-epl", direct: set("e"), nested: set() });
  f.groups.push({ key: "INT-NG", name: "CAD-SEC-U-DG-INT-NG", id: "g-ing", direct: set("d"), nested: set() });
  f.groups.push({ key: "INT-NL-Ams", name: "CAD-SEC-U-DG-INT-NL-Ams", id: "g-ia", direct: set("a"), nested: set() });
  f.groups.push({ key: "EXT-NL", name: "CAD-SEC-U-DG-EXT-NL", id: "g-en", direct: set("e"), nested: set() });
  f.policies.push({ id: "p9", name: "CA240-PL", state: "enabled", includeGroups: ["g-ipl", "g-epl"], excludeGroups: [], excludeUsers: [], excludeRoles: [] });
  const regions = [["Euro", "PL", ""], ["Euro", "PL", "Warszawa"], ["BAMSCA", "NG", ""], ["BAMSCA", "NG", "Lagos"], ["Euro", "NL", ""], ["Euro", "NL", "Ams"], ["Euro", "PT", ""]].map(([region, code, city]) => ({ region, code, city }));
  const m = DeployDash.build(Object.assign(f, { regions }));
  const via = m.gaps.via.map((g) => g.place);
  assert.deepEqual(via, ["NL · Ams", "PL · Warszawa"], "Warszawa via INT-PL and EXT-PL; Amsterdam own INT, EXT via EXT-NL");
  const w = m.gaps.via.find((g) => g.place === "PL · Warszawa");
  assert.equal(w.viaIntLive, true); assert.equal(w.viaExtLive, true);
  const mi = Object.fromEntries(m.gaps.missing.map((g) => [g.place, g]));
  assert.equal(mi["NG · Lagos"].kind, "site", "INT via INT-NG, EXT has neither EXT-NG-Lagos nor EXT-NG");
  assert.equal(mi["NG · Lagos"].viaInt, "CAD-SEC-U-DG-INT-NG");
  assert.match(DeployDash.gapsText(m, "missing"), /EXT side uncovered — no CAD-SEC-U-DG-EXT-NG-Lagos and no CAD-SEC-U-DG-EXT-NG to fall back on/);
  assert.equal(mi["NG"].kind, "twin"); assert.equal(mi["PT"].kind, "nogroup");
  assert.equal(mi["NL"].kind, "twin", "the country NL has only EXT-NL — a country has nothing to fall back on");
  const h = DeployDash.html(m, { app: true, gaps: "via" });
  assert.match(h, /data-dd-gaps="via">Via country · 2/);
  assert.match(h, /via INT-PL/);
  assert.match(DeployDash.gapsCsv(m, "via"), /^region,country_site,int_group,ext_group,int_via,ext_via,covered_by/);
});

test("0.7.3: UAE / UEA read as AE, POL as PL, UK as GB, a short city (SKARB) as the list's (Skarbimierz); SA-GLO and WID stay No region", () => {
  const f = fixture();
  const g = (key, id, who) => f.groups.push({ key, name: `CAD-SEC-U-DG-${key}`, id, direct: set(who), nested: set() });
  g("INT-UAE", "g1", "d"); g("EXT-UEA", "g2", "e"); g("INT-UK", "g3", "d");
  g("INT-POL-Warszawa", "g4", "d"); g("EXT-POL-Warszawa", "g5", "e"); g("INT-POL-SKARB", "g6", "d"); g("EXT-POL-SKARB", "g7", "e");
  g("SA-GLO", "g8", "d"); g("WID", "g9", "d");
  f.regions = DeployDash.DEFAULT_REGIONS;
  const m = DeployDash.build(f);
  const reg = Object.fromEntries(m.groups.map((r) => [r.key, r.region]));
  assert.equal(reg["INT-UAE"], "BAMSCA"); assert.equal(reg["EXT-UEA"], "BAMSCA"); assert.equal(reg["INT-UK"], "Euro");
  assert.equal(reg["INT-POL-Warszawa"], "Euro"); assert.equal(reg["EXT-POL-SKARB"], "Euro");
  assert.equal(reg["SA-GLO"], "No region"); assert.equal(reg["WID"], "No region");
  const places = [...m.gaps.missing, ...m.gaps.via].map((x) => x.place);
  for (const p of ["AE", "PL · Warszawa", "PL · Skarbimierz", "UAE", "POL · Warszawa", "PL · SKARB"]) assert.ok(!places.includes(p), `${p} neither missing nor a place of its own`);
  assert.equal(DeployDash.parseRegionCsv("region,code\nBAMSCA,UAE").rows[0].code, "AE");
});

test("what is missing: left-out split, groups with no live policy, and a list of the disabled", () => {
  const m = DeployDash.build(fixture());
  assert.deepEqual(m.outBy, { member: 3, guest: 0 });
  assert.equal(m.disabledList.length, 1);
  assert.equal(m.disabledList[0].id, "z");
  assert.deepEqual(m.disabledList[0].groups, [], "a disabled account outside every deploy group says so");
  assert.equal(m.noPolicyBy.reduce((a, g) => a + g.n, 0) >= m.noPolicy.length, true);
  const app = DeployDash.html(m, { app: true });
  assert.match(app, /in no CAD-SEC-U-DG-\* group — 3 members · 0 guests/);
  assert.match(app, /1 disabled, not counted <button[^>]*data-dd-list="disabled"/);
  const list = DeployDash.html(m, { app: true, list: "disabled" });
  assert.match(list, /Disabled accounts, not counted — 1 user/);
  assert.match(list, /no deploy group/);
  assert.doesNotMatch(DeployDash.html(m, { app: false }), /data-dd-list/);
});

test("Everything view: total includes the disabled, the default stays enabled-only", () => {
  const m = DeployDash.build(fixture());
  const def = DeployDash.html(m, { app: true });
  assert.match(def, /enabled users in the tenant/);
  assert.doesNotMatch(def, /not reached today/);
  const all = DeployDash.html(m, { app: true, all: true });
  assert.match(all, />9<small>accounts in the tenant, disabled included/);
  assert.match(all, /<b>1<\/b> disabled · not reached today/);
  assert.match(all, /data-dd-all="0"/);
});

test("Everything view: the Covered card gets a disabled slice and its own list link", () => {
  const m = DeployDash.build(fixture());
  const all = DeployDash.html(m, { app: true, all: true });
  assert.match(all, /Covered · of every account, disabled included/);
  assert.match(all, /1 disabled — list them/);
  assert.match(DeployDash.html(m, { app: true }), /Covered · of every enabled user/);
});

test("left-out list: search, type, department and country filters, paging, filtered CSV", () => {
  const users = [];
  for (let i = 0; i < 700; i++) users.push(U("u" + i, `user${i}@contoso.com`, { displayName: "User " + i, department: i % 2 ? "Sales" : "", country: i % 3 ? "NL" : "PL", userType: i % 10 === 0 ? "Guest" : "Member" }));
  const m = DeployDash.build({ users, groups: [], policies: [] });
  assert.equal(m.leftOut.length, 700);
  assert.equal(DeployDash.listFilter(m.leftOut, { q: "user12@" }).length, 1);
  assert.equal(DeployDash.listFilter(m.leftOut, { type: "guest" }).length, 70);
  assert.equal(DeployDash.listFilter(m.leftOut, { dept: "Sales" }).length, 350);
  assert.equal(DeployDash.listFilter(m.leftOut, { dept: "-" }).length, 350);
  assert.equal(DeployDash.listFilter(m.leftOut, { country: "PL" }).length, 234);
  const p1 = DeployDash.listBody(m, { app: true, lf: {}, lpage: 1 }, "leftout");
  assert.match(p1, /showing 300/);
  assert.match(p1, /Show 300 more/);
  assert.doesNotMatch(DeployDash.listBody(m, { app: true, lf: {}, lpage: 3 }, "leftout"), /Show \d+ more/);
  assert.match(DeployDash.listBody(m, { app: true, lf: { q: "zzz" } }, "leftout"), /No one matches/);
  const csv = DeployDash.listCsv(m, "leftout", { type: "guest" }).split("\r\n");
  assert.equal(csv[0], "upn,name,type,licensed,department,country");
  assert.equal(csv.length, 71);
  const app = DeployDash.html(m, { app: true, list: "leftout" });
  assert.match(app, /data-dd-lq/);
  assert.match(app, /data-dd-lcsv="leftout"/);
});

test("lists filter on licensed and unlicensed", () => {
  const users = [U("a", "a@c.com", { assignedLicenses: [{ skuId: "x" }] }), U("b", "b@c.com", { assignedLicenses: [] }), U("c", "c@c.com")];
  const m = DeployDash.build({ users, groups: [], policies: [] });
  assert.equal(DeployDash.listFilter(m.leftOut, { lic: "yes" }).length, 1);
  assert.equal(DeployDash.listFilter(m.leftOut, { lic: "no" }).length, 1, "a user whose licences were not read is in neither filter");
  assert.match(DeployDash.listBody(m, { app: true, lf: { lic: "yes" } }, "leftout"), /1 of 3 match/);
  assert.match(DeployDash.listCsv(m, "leftout", { lic: "no" }), /b@c.com,b,member,no,,/);
});
