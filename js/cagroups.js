// ======================================================================
// Conditional Access Groups — the groups a CA baseline depends on, as one
// tool. Four things you actually do with them:
//
//   1. Check     — is the expected set of groups present in this tenant?
//   2. Create    — make the missing ones (role-assignable, or dynamic with
//                  their rule where the template says so).
//   3. Members   — who is in them, as a members × groups matrix.
//   4. Assign    — point policies at them (the assign-groups wizard).
//
// "Expected" is the union of three sources, because no single one is complete:
//   · GROUP_TEMPLATES        — the reference group export
//   · the baseline catalog   — every group named in an include/exclude list
//   · the tenant's policies  — groups the deployment already references
// A group referenced by a policy but absent from the directory is the case
// worth catching: Entra keeps the dangling GUID and the policy silently
// targets nothing.
//
// Read-only except Create. Directory.Read.All covers the scan; creation
// consents Group.ReadWrite.All + RoleManagement.ReadWrite.Directory on demand
// via Assign.createGroup, so the rules about role-assignable vs dynamic live
// in exactly one place.
// ======================================================================
const CaGroups = (() => {
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (m) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[m]));
  const isGuid = (s) => /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(s || "");
  const MEMBER_CAP = 500;   // per group — a 10k group would stall the matrix
  const chunk = (a, n) => { const o = []; for (let i = 0; i < a.length; i += n) o.push(a.slice(i, i + n)); return o; };

  const STATUS = {
    present: { icon: "✓", label: "Present", cls: "ok", order: 2 },
    missing: { icon: "✗", label: "Missing", cls: "bad", order: 0 },
    dangling: { icon: "⚠", label: "Referenced but gone", cls: "warn", order: 1 },
    extra: { icon: "＋", label: "Not in the baseline", cls: "info", order: 3 },
  };

  // ---- what the baseline expects -----------------------------------------
  // Catalog entries carry assignment as display strings like
  // "CAB-SEC-U-CA001-Exclusion (group)" — only the "(group)" ones are groups;
  // roles, guest types and "All users" are not.
  const GROUP_SUFFIX = /\s*\(group\)\s*$/i;

  // R36: the groups a tenant is expected to have are the ACTIVE baseline's —
  // Baseline.active() — and nothing else. It used to be the CloudFellows
  // catalog always plus Joey's whenever three of his policy names were found,
  // which made the missing list a union of two baselines nobody had chosen
  // between. Now the choice is explicit (the Baseline tool's ★ button), and
  // the summary only HINTS when the tenant looks like the other one.
  const activeCat = () => {
    try { return (typeof Baseline !== "undefined" && Baseline.active) ? Baseline.active() : null; } catch { return null; }
  };
  // e12: the names the active catalog REPLACES — legacy name -> ENCA's name
  // (Joey Verlinden's: APP_Microsoft365_E5 -> CAB-SEC-U-Persona-Internals).
  // A tenant imported before the replacement still holds the old name: it is
  // the baseline's (legacy), the new name is not reported missing while the
  // old one stands in for it, and ⑦ Migrate renames it.
  const legacyPairs = (c) => {
    try { return (c && typeof c.legacyGroups === "function" ? c.legacyGroups() : []) || []; } catch { return []; }
  };
  function activeCatalogs() {
    const c = activeCat();
    if (c) return [c];
    return typeof BASELINE !== "undefined" ? [BASELINE] : [];
  }
  // How many of a catalog's policy names this tenant actually carries — the
  // signal that a tenant deploys a baseline other than the active one.
  const OTHER_MIN_MATCH = 3;
  const cleanPolicy = (n) => String(n || "").replace(/^\(?(NEW|UP)\)\s*/i, "").trim().toLowerCase();
  // `skip`: names that are no sign of the other catalog (see otherBaseline)
  function policyHits(cat, raws, skip) {
    const theirs = new Set((cat.policies || []).map((p) => cleanPolicy(p.name)).filter((n) => !(skip && skip.has(n))));
    return (raws || []).filter((p) => theirs.has(cleanPolicy(p.name || p.displayName || ""))).length;
  }
  // The other catalog this tenant looks deployed against, if any.
  // 25386: a name the ACTIVE baseline expects as well is no sign of the other
  // one. The six E-Admins policies are CloudFellows names that every baseline
  // expects (Baseline.sharedPolicies), and on Courseware they raised "6 of
  // this tenant's policies carry names from the CloudFellows baseline" under
  // Joey Verlinden's catalog, on a tenant with nothing else of CloudFellows'.
  function otherBaseline(raws) {
    if (typeof Baseline === "undefined" || !Baseline.catalogs) return null;
    const act = activeCat();
    const mine = new Set();
    if (act) {
      for (const p of act.policies || []) mine.add(cleanPolicy(p.name));
      try { for (const p of (Baseline.sharedPolicies ? Baseline.sharedPolicies(act) : []) || []) mine.add(cleanPolicy(p.name)); } catch { /* no shared list */ }
    }
    for (const cat of Baseline.catalogs()) {
      if (act && cat.id === act.id) continue;
      const hits = policyHits(cat, raws, mine);
      if (hits >= OTHER_MIN_MATCH) return { catalog: cat, hits };
    }
    return null;
  }

  // ---- groups every baseline shares (25386) -------------------------------
  // The 🚨 E-Admins groups and the 🚀 CAD-SEC-U-DG deploy groups belong to no
  // single catalog (Baseline.sharedGroups says why), so they are the
  // baseline's under whichever one is active. On Courseware, with Joey
  // Verlinden's catalog active, the deploy groups the import staged on were
  // listed as "not in the baseline", and so were the E-Admins groups.
  const sharedGroupsOf = (cat) => {
    try { return (typeof Baseline !== "undefined" && Baseline.sharedGroups) ? (Baseline.sharedGroups(cat) || []) : []; } catch { return []; }
  };
  const sharedFamilyOf = (name) => {
    try { return (typeof Baseline !== "undefined" && Baseline.sharedFamily) ? Baseline.sharedFamily(name) : null; } catch { return null; }
  };
  const isCloudFellows = (cat) => !cat || cat.id === "limonit";

  function catalogGroupNames(raws) {
    const out = new Set();
    for (const cat of activeCatalogs(raws)) {
      for (const p of cat.policies || []) {
        for (const v of [...(p.include || []), ...(p.exclude || [])]) {
          if (GROUP_SUFFIX.test(v)) out.add(String(v).replace(GROUP_SUFFIX, "").trim());
        }
      }
      // Joey's catalog names its groups directly rather than per policy
      for (const g of cat.groups || []) if (!/^one /i.test(g)) out.add(g);
      if (cat.breakGlassGroup) out.add(cat.breakGlassGroup);
      // the shared groups this catalog EXPECTS — under a community catalog,
      // the Emergency_Access pair the shared E-Admins policies name
      if (cat.id) for (const sg of sharedGroupsOf(cat)) if (sg.expected) out.add(sg.name);
    }
    return out;
  }

  function templateNames() {
    const m = new Map();
    const c = activeCat();
    const list = c && typeof c.templates === "function" ? c.templates()
      : (typeof GROUP_TEMPLATES !== "undefined" ? GROUP_TEMPLATES : []);
    (list || []).forEach((t) => m.set(t.displayName, t));
    // A shared group this catalog expects but does not template itself (the
    // Emergency_Access pair under Joey Verlinden's) takes the CloudFellows
    // template, so ② Create can make it like any other missing group.
    if (c && !isCloudFellows(c) && typeof GROUP_TEMPLATES !== "undefined") {
      const have = new Set([...m.keys()].map((k) => String(k).toLowerCase()));
      for (const sg of sharedGroupsOf(c)) {
        if (!sg.expected || have.has(sg.name.toLowerCase())) continue;
        const t = GROUP_TEMPLATES.find((x) => String(x.displayName).toLowerCase() === sg.name.toLowerCase());
        if (t) { m.set(t.displayName, t); have.add(sg.name.toLowerCase()); }
      }
    }
    return m;
  }

  // Every name that makes a group the BASELINE'S in this tenant — wider than
  // what is expected (the names that can be reported missing). Lowercased
  // name -> basis:
  //   template / catalog — the active catalog's own groups (its predefined
  //                        names included)
  //   legacy             — a name the catalog replaced (e12: Joey's example
  //                        APP_Microsoft365_E5) — still the baseline's, and
  //                        ⑦ Migrate renames it
  //   repository         — the name the repository's own group file gives
  //                        (CA403-Guests-… - Exclude for the CA403-GuestUsers
  //                        policy): the bundled release's groupFiles, or the
  //                        live read's full Config/Groups listing
  //   eadmins / deploy   — the groups every baseline shares
  //   convention         — the exclusion group the active baseline's naming
  //                        rule gives a policy this tenant HAS, when the
  //                        catalog does not list that policy (an older
  //                        release's name, the tenant's own numbering)
  // Under a community catalog the shared groups are entered first, so a row
  // can say why a group its catalog does not define still counts.
  function knownNames(raws) {
    const out = new Map();
    const add = (n, basis) => { const k = String(n || "").trim().toLowerCase(); if (k && !out.has(k)) out.set(k, basis); };
    const c = activeCat();
    const shared = sharedGroupsOf(c);
    if (!isCloudFellows(c)) shared.forEach((sg) => add(sg.name, sg.family));
    templateNames().forEach((_, n) => add(n, "template"));
    catalogGroupNames(raws).forEach((n) => add(n, "catalog"));
    for (const n of (c && c.predefined) || []) add(n, "catalog");
    for (const lp of legacyPairs(c)) add(lp.from, "legacy");
    for (const n of (c && c.groupFiles) || []) add(n, "repository");
    for (const g of (c && c.bundle && c.bundle.groups) || []) add(g && g.displayName, "repository");
    shared.forEach((sg) => add(sg.name, sg.family));
    if (c && typeof c.exclusionGroupFor === "function") {
      for (const p of raws || []) {
        let e = null;
        try { e = c.exclusionGroupFor(String((p && (p.name || p.displayName)) || "")); } catch { e = null; }
        if (e && e.name) add(e.name, e.source === "catalog" ? "catalog" : "convention");
      }
    }
    return out;
  }

  // Groups an E-Admins policy in this tenant INCLUDES — the emergency
  // accounts, under whatever name the tenant gave their group.
  function eAdminTargets(raws) {
    const ids = new Set();
    if (typeof Baseline === "undefined" || !Baseline.personaKey) return ids;
    for (const p of raws || []) {
      let key = null;
      try { key = Baseline.personaKey(cleanPolicy(p.name || p.displayName || "")); } catch { key = null; }
      if (key !== "eadmin") continue;
      const u = (p.raw || p).conditions?.users || {};
      for (const id of u.includeGroups || []) if (isGuid(id)) ids.add(id);
    }
    return ids;
  }

  // Group ids referenced by the tenant's own policies, with the policies that
  // reference them — this is what makes a dangling reference findable.
  function policyRefs(raws) {
    const byId = new Map();
    for (const p of raws || []) {
      const u = (p.raw || p).conditions?.users || {};
      for (const [ids, how] of [[u.includeGroups, "include"], [u.excludeGroups, "exclude"]]) {
        for (const id of ids || []) {
          if (!isGuid(id)) continue;
          let e = byId.get(id);
          if (!e) { e = { id, include: [], exclude: [] }; byId.set(id, e); }
          e[how].push({ id: p.id, name: p.name || p.displayName || p.id });
        }
      }
    }
    return byId;
  }

  // ---- archived leftovers -------------------------------------------------
  // Recreating a group (role-assignable, dynamic, nesting) renames the original
  // aside rather than deleting it — deliberately, so a bad run is recoverable.
  // The cost is that they accumulate, and a directory full of
  // "X (legacy 2026-08-04)" is its own kind of mess. This finds them.
  //
  // $search rather than $filter: Graph has no contains() for displayName, and
  // enumerating every group to regex it client-side is not a thing to do to a
  // 20 000-group tenant. The search is a net; ARCHIVE_SUFFIX is the sieve.
  async function findArchived(raws) {
    const seen = new Map();
    for (const term of ["legacy", "nesting", "migrated", "merged", "static"]) {
      try {
        const gs = await Graph.ggetAll(`/groups?$search=${encodeURIComponent(`"displayName:${term}"`)}`
          + "&$select=id,displayName,isAssignableToRole,groupTypes,membershipRule,createdDateTime&$top=999");
        gs.forEach((g) => { if (ARCHIVE_SUFFIX.test(g.displayName || "")) seen.set(g.id, g); });
      } catch (e) { console.warn("CaGroups: archived search failed for", term, e.message); }
    }
    const refs = policyRefs(raws);
    return [...seen.values()].map((g) => {
      const ref = refs.get(g.id) || { include: [], exclude: [] };
      return {
        id: g.id,
        name: g.displayName,
        // the name it was archived FROM — what the live group should be called
        liveName: String(g.displayName).replace(ARCHIVE_SUFFIX, "").trim(),
        roleAssignable: !!g.isAssignableToRole,
        dynamic: !!g.membershipRule,
        created: g.createdDateTime || "",
        refs: ref,
        refCount: ref.include.length + ref.exclude.length,
      };
    }).sort((a, b) => b.refCount - a.refCount || a.name.localeCompare(b.name));
  }

  // ---- scan ---------------------------------------------------------------
  // onStatus is called with human-readable progress; the caller decides
  // whether to show it. Nothing here writes.
  // scope:
  //   "policies" (default) — only the groups the tenant's own CA policies
  //                          actually reference. Nothing is looked up that no
  //                          policy points at, which is far less Graph traffic.
  //   "all"                — additionally expect every bundled template and
  //                          baseline-catalog group, so missing ones show up.
  const TENANT_CAP = 5000;
  async function scan(raws, opts) {
    const o = opts || {};
    // policies: only what the policies reference. all: plus what the baseline
    // and templates expect. tenant: plus every security group in the directory
    // (first 5,000) — the view for "what else is out there".
    // 32515 (T12 6.0, Mihai 14 Oct): two workload scopes beside them —
    //   pim: the PIM-SG catalog of the framework profile (o.expect, a list of
    //        names), present or missing; nothing else.
    //   gsa: the groups Global Secure Access leans on (o.ids, object ids read
    //        by 🌐 T56); present by definition, nothing is "missing".
    // Neither adds the groups the CA policies reference — the scope is the
    // workload's, and the Used by column still says which CA uses as well.
    const scope = ["tenant", "all", "pim", "gsa"].includes(o.scope) ? o.scope : "policies";
    const workload = scope === "pim" || scope === "gsa";
    const tpl = templateNames();
    const cat = catalogGroupNames(raws);
    const refs = policyRefs(raws);
    // names that make a group the baseline's — used to classify a referenced
    // (or, in the tenant scope, any) group as a baseline group or an ad-hoc
    // one. 25386: wider than the expected names, see knownNames().
    const known = knownNames(raws);
    const eadmin = eAdminTargets(raws);
    const basisOf = (g) => {
      if (!g) return null;
      const n = String(g.displayName || "").trim().toLowerCase();
      return known.get(n) || sharedFamilyOf(g.displayName) || (eadmin.has(g.id) ? "eadmins-target" : null);
    };

    // Every expected name, with where the expectation comes from. A name in
    // more than one source is one row, not three.
    const expected = new Map();
    const want = (name, src) => {
      const n = String(name || "").trim(); if (!n) return;
      let e = expected.get(n);
      if (!e) { e = { name: n, sources: new Set(), template: tpl.get(n) || null }; expected.set(n, e); }
      e.sources.add(src);
    };
    if (scope === "all" || scope === "tenant") {
      tpl.forEach((t, n) => want(n, "template"));
      cat.forEach((n) => want(n, "catalog"));
    }
    if (scope === "pim") (o.expect || []).forEach((n) => want(n, "PIM framework"));

    // Resolve the expected names in one $filter per chunk rather than one call
    // per group — 100+ sequential lookups is a visibly slow tool.
    const legacy = workload ? [] : legacyPairs(activeCat());
    const names = [...new Set([...expected.keys(), ...(scope === "all" || scope === "tenant" ? legacy.map((lp) => lp.from) : [])])];
    const found = new Map();  // lowercased name -> {id,name,...}
    let done = 0;
    for (const part of chunk(names, 15)) {
      o.onStatus?.(`Looking up groups… ${done}/${names.length}`, done, names.length);
      const flt = part.map((n) => `displayName eq '${String(n).replace(/'/g, "''")}'`).join(" or ");
      try {
        const gs = await Graph.ggetAll(`/groups?$filter=${encodeURIComponent(flt)}`
          + `&$select=id,displayName,description,isAssignableToRole,groupTypes,membershipRule,securityEnabled,mailEnabled&$top=999`);
        gs.forEach((g) => found.set(String(g.displayName).toLowerCase(), g));
      } catch (e) { console.warn("CaGroups: name lookup failed", e.message); }
      done += part.length;
    }

    // Referenced-by-policy groups, resolved by id — these may not be in the
    // expected set at all (someone pointed a policy at an ad-hoc group).
    const byId = new Map();
    const refIds = workload ? (scope === "gsa" ? [...new Set(o.ids || [])].filter(isGuid) : []) : [...refs.keys()];
    done = 0;
    for (const part of chunk(refIds, 15)) {
      o.onStatus?.(`Resolving referenced groups… ${done}/${refIds.length}`, done, refIds.length);
      const flt = part.map((i) => `id eq '${i}'`).join(" or ");
      try {
        const gs = await Graph.ggetAll(`/groups?$filter=${encodeURIComponent(flt)}`
          + `&$select=id,displayName,description,isAssignableToRole,groupTypes,membershipRule,securityEnabled,mailEnabled&$top=999`);
        gs.forEach((g) => byId.set(g.id, g));
      } catch (e) { console.warn("CaGroups: id lookup failed", e.message); }
      done += part.length;
    }

    const rows = [];
    const claimed = new Set();
    for (const e of expected.values()) {
      const g = found.get(e.name.toLowerCase()) || null;
      if (g) claimed.add(g.id);
      rows.push(row({
        name: e.name, group: g, template: e.template,
        sources: [...e.sources],
        status: g ? "present" : "missing",
        refs: g ? refs.get(g.id) : null,
        basis: known.get(e.name.toLowerCase()) || (e.sources.has("template") ? "template" : e.sources.has("PIM framework") ? "pim" : "catalog"),
      }));
    }
    // gsa: every group the profiles name, by id; a group gone from the
    // directory is listed as gone, like a dangling policy reference
    if (scope === "gsa") {
      for (const id of refIds) {
        const g = byId.get(id) || null;
        rows.push(row({ name: g ? g.displayName : id, group: g, template: null, sources: ["GSA"], status: g ? "present" : "dangling", refs: g ? refs.get(g.id) : null, basis: "gsa" }));
      }
    }
    // referenced groups that are not part of the expected set
    for (const [id, ref] of workload ? [] : refs) {
      if (claimed.has(id)) continue;
      const g = byId.get(id) || null;
      const basis = basisOf(g);
      rows.push(row({
        name: g ? g.displayName : id, group: g,
        template: g ? (tpl.get(g.displayName) || null) : null,
        sources: ["policy"],
        // referenced by a policy but not resolvable = the dangling case;
        // resolvable and the baseline's = a baseline group in use
        status: g ? (basis ? "present" : "extra") : "dangling",
        refs: ref, basis,
      }));
    }

    // e12: a replaced name that still stands in the tenant. The legacy row
    // carries both ways forward: ⑦ Migrate renames it (same id, members), or
    // create the new group and move the policies with 🎯 Assign.
    // 34402 (Pjotr 17 Dec, cwe: "that is not the right dynamic group … the ca
    // groups should have a clear fix for this to create"): the new name stays
    // a MISSING row with its ＋ Create — the old group can be a different
    // group altogether (a licence group), and renaming it would turn the
    // wrong members into the persona. It used to vanish from the list while
    // the old group stood in, so it could only be made from 🎯 Assign.
    for (const lp of legacy) {
      const lo = String(lp.from).toLowerCase();
      const old = found.get(lo) || [...byId.values()].find((g) => String(g.displayName || "").toLowerCase() === lo) || null;
      if (!old) continue;
      const ti = rows.findIndex((r) => r.name.toLowerCase() === String(lp.to).toLowerCase());
      const target = ti >= 0 ? rows[ti] : null;
      if (target && target.status === "missing") {
        target.standIn = old.displayName;
        target.drift = `“${old.displayName}” stands in for it today — ＋ Create it here, then move the policies to it with 🎯 Assign`;
      }
      let r = rows.find((x) => x.id === old.id);
      if (!r) {
        r = row({ name: old.displayName, group: old, template: null, sources: ["legacy"], status: "present", refs: refs.get(old.id) || null, basis: "legacy" });
        rows.push(r);
      }
      if (r.status === "extra") r.status = "present";
      r.basis = "legacy";
      r.legacyFor = lp.to;
      r.drift = target && target.status === "present"
        ? `legacy name — “${lp.to}” exists as well; move the policies to it with 🎯 Assign`
        : `legacy name for “${lp.to}” — ＋ Create that group (its row is missing) and move the policies with 🎯 Assign; or ⑦ Migrate renames this one, if its members are the right ones`;
    }

    // tenant scope: every other security group, as "not in the baseline"
    let tenantCapped = false;
    if (scope === "tenant") {
      o.onStatus?.("Reading every security group in the tenant…", 0, 0);
      const seen = new Set(rows.filter((r) => r.id).map((r) => r.id));
      try {
        const all = await Graph.ggetAll("/groups?$filter=securityEnabled eq true and mailEnabled eq false&$select=id,displayName,description,isAssignableToRole,groupTypes,membershipRule,securityEnabled,mailEnabled&$top=999", TENANT_CAP);
        tenantCapped = all.length >= TENANT_CAP;
        for (const g of all) {
          if (seen.has(g.id)) continue;
          seen.add(g.id);
          // a baseline group no policy references is still the baseline's —
          // an unused deploy group, an E-Admins group, a predefined name
          const basis = basisOf(g);
          rows.push(row({ name: g.displayName, group: g, template: tpl.get(g.displayName) || null, sources: ["tenant"], status: basis ? "present" : "extra", refs: null, basis }));
        }
      } catch (e) { console.warn("CaGroups: tenant read failed", e.message); }
    }

    rows.sort((a, b) => STATUS[a.status].order - STATUS[b.status].order || a.name.localeCompare(b.name));
    const counts = rows.reduce((acc, r) => { acc[r.status] = (acc[r.status] || 0) + 1; return acc; }, {});
    const expectedTotal = rows.filter((r) => r.status === "present" || r.status === "missing").length;
    return {
      rows, counts, expectedTotal, scope, tenantCapped,
      baseline: (activeCat() || {}).id || null,
      other: otherBaseline(raws),
      present: counts.present || 0,
      coverage: expectedTotal ? Math.round(((counts.present || 0) / expectedTotal) * 100) : 100,
      scanned: new Date(),
    };
  }

  function row(r) {
    const g = r.group;
    const dynamic = !!(g && (g.groupTypes || []).includes("DynamicMembership"));
    const nRef = r.refs ? (r.refs.include.length + r.refs.exclude.length) : 0;
    return {
      name: r.name, status: r.status, sources: r.sources, template: r.template,
      // why the group counts as the baseline's (knownNames), null for "extra"
      // and "dangling"
      basis: r.status === "extra" || r.status === "dangling" ? null : (r.basis || null),
      id: g ? g.id : null,
      description: g ? g.description || "" : (r.template?.description || ""),
      roleAssignable: g ? !!g.isAssignableToRole : null,
      groupTypes: g ? (g.groupTypes || []).slice() : [],
      dynamic, membershipRule: g ? g.membershipRule || "" : (r.template?.membershipRule || ""),
      refs: r.refs || { include: [], exclude: [] },
      refCount: nRef,
      members: null, memberTotal: null, memberError: null,
      // INVERTED (build 25026). A plain assigned group used to be reported as
      // drift because the baseline made everything role-assignable. That has
      // been retired: role-assignable was only ever a way to keep membership
      // away from tenant-wide group administrators, and a restricted AU does
      // it better. So a plain group is now correct, and the flag points the
      // other way — a role-assignable group is the one with somewhere to go.
      drift: g && g.isAssignableToRole
        ? "role-assignable — migrate it to a restricted AU (⑦ Migrate)"
        : (g && r.template && r.template.membershipRule && !dynamic
          ? "template is dynamic but this group is assigned" : null),
    };
  }

  // ---- convert an assigned group to dynamic ------------------------------
  // Two different jobs wearing one name:
  //
  //  * A plain security group CAN be converted in place. Entra keeps the id, so
  //    every policy, app and role assignment that points at it still does. This
  //    is always the better route when it is available.
  //  * A ROLE-ASSIGNABLE group cannot. `isAssignableToRole` is immutable and a
  //    role-assignable group must have assigned membership — the two are
  //    mutually exclusive by design, so "converting" it means standing up a new
  //    group and moving the policy references across. The new group is NOT
  //    role-assignable; that capability is what you are trading away.
  //
  // In both cases the members that do not match the rule stop being members.
  const stamp = () => { const d = new Date(); const p = (n) => String(n).padStart(2, "0"); return `${d.getFullYear()}${p(d.getMonth() + 1)}${p(d.getDate())}`; };

  // ====================================================================
  // Disable group nesting (BETA)
  //
  // Entra exposes `disableNesting` on the beta group resource: set it and no
  // other group can be added as a member. That matters here because a nested
  // group is an invisible route into a Conditional Access assignment — someone
  // adds a group to a group and a policy's scope changes without the policy
  // being touched. On a persona group the whole design assumes membership is
  // deliberate, so this closes the side door.
  //
  // Two awkward facts drive the shape of this code:
  //
  //  1. READING it is not free. A plain GET does not return the property at
  //     all; only `?$select=disableNesting` does, and only on groups where it
  //     is already set. So "not returned" is genuinely ambiguous — it means
  //     "allowed", or "this tenant does not have the feature yet". We report
  //     that third state honestly rather than guessing.
  //
  //  2. WRITING it is undocumented. Group-NestingSupport.ReadWrite.All is
  //     listed on Learn as the least-privileged permission for PATCH /groups,
  //     which strongly implies the property is meant to be patchable — but
  //     `disableNesting` is absent from the documented updatable-properties
  //     table, and the field reports say it only takes at creation. So we TRY
  //     THE PATCH FIRST and only fall back to the destructive recreate if
  //     Entra refuses. When Microsoft finishes shipping this, ENCA quietly
  //     stops recreating groups without a line of code changing.
  // ====================================================================
  // The scoped-administrator box takes several accounts. One is the common
  // case, but a break-glass pair — or an admin plus the team that covers them —
  // is exactly the shape you want here, and typing a comma is the obvious way
  // to ask for it. Split on comma, semicolon or newline; de-duplicate, because
  // granting the same principal twice is a 400 nobody needs to read.
  function adminList(raw) {
    return [...new Set(String(raw || "")
      .split(/[,;\n]+/)
      .map((x) => x.trim())
      .filter(Boolean))];
  }

  // The archive names this tool leaves behind: "(legacy YYYY-MM-DD)" from the
  // role-assignable recreate, "(nesting YYYY-MM-DD)" from the nesting one,
  // "(migrated YYYY-MM-DD)" from the restricted-AU migration, and
  // "-static-<stamp>" from the make-dynamic conversion.
  // "(merged YYYY-MM-DD)" (25477) is the group a 🔀 duplicate merge renamed aside.
  const ARCHIVE_SUFFIX = /(\s*\((?:legacy|nesting|migrated|merged)\s+\d{4}-\d{2}-\d{2}\)|-static-[\w.-]+)\s*$/i;
  const isoDay = () => new Date().toISOString().slice(0, 10);
  // The literal this tool writes. ARCHIVE_SUFFIX above is the MATCHER — a
  // RegExp — and interpolating it into a name yields nonsense; keep the two
  // apart by name so the mistake is hard to make.
  const MIGRATED_TAG = "migrated";
  const migratedName = (name) => `${name} (${MIGRATED_TAG} ${isoDay()})`;

  const NESTING = {
    disabled: { icon: "🚫", label: "Nesting disabled", cls: "ok" },
    allowed:  { icon: "↪", label: "Nesting allowed", cls: "warn" },
    unknown:  { icon: "?", label: "Not reported", cls: "muted" },
  };
  // Group.ReadWrite.All comes along because the fallback creates a group and
  // renames one; the nesting scope alone only covers the PATCH.
  const NEST_WRITE_SCOPES = ["Group-NestingSupport.ReadWrite.All", "Group.ReadWrite.All"];

  // ---- Is this property actually shipped? ---------------------------------
  // On 2026-08-19 a real tenant answered every disableNesting write with
  //
  //   400 Request_BadRequest — "Unexpected request made to property
  //   'disableNesting' of resource 'Group'"
  //
  // both on PATCH and in the CREATE body. That wording is the directory saying
  // it does not know the property NAME — not that it dislikes the value, and
  // not "settable only at creation", which is what the field reports had led us
  // to assume. Checking Learn again:
  //
  //   * v1.0 PATCH /groups names it, but only in the permissions note:
  //     "Group-NestingSupport.ReadWrite.All is the least privileged permission
  //     to update the disableNesting property".
  //   * BETA PATCH /groups does not list it among updatable properties.
  //   * NEITHER version's group resource carries it in the property table or
  //     the JSON representation.
  //
  // So the permission is documented and the property is not on any published
  // schema: it is not generally available. Two consequences, both here:
  //
  //  1. ENCA talks to /beta everywhere (AUTH_CONFIG.graphBase), and the only
  //     page that names the property is the v1.0 one. This property alone is
  //     therefore addressed at v1.0 explicitly, so a tenant that HAS it is not
  //     refused merely because we asked the wrong version.
  //  2. Until it is GA, no create asks for it by default. A security setting
  //     that fails on every group is not a safeguard, it is a red line under
  //     every create — and worse, it made every create panel promise something
  //     the tenant would not do.
  const NESTING_GA = false;              // flip to true when Microsoft ships it
  const NEST_V1 = (path) => `https://graph.microsoft.com/v1.0${path}`;

  // The refusal above is a statement about the TENANT, not about one group. It
  // has to be told apart from an ordinary failure, because it is the difference
  // between "try the other route" and "there is no route" — and the other route
  // is a destructive recreate that sets the property at creation, which is
  // exactly what was just refused.
  function nestingUnsupported(err) {
    const s = String((err && (err.message || err.code)) || err || "").toLowerCase();
    if (!s.includes("disablenesting")) return false;
    return s.includes("unexpected request made to property")
        || s.includes("request_badrequest")
        || s.includes("unrecognized") || s.includes("unknown propert") || s.includes("invalid propert");
  }
  // Remembered for the session: creating ten baseline groups should not mean
  // ten identical refusals for something that cannot succeed in this tenant.
  // Deliberately NOT persisted — a new sign-in re-tests, so the day Microsoft
  // enables it nobody has to clear anything.
  let nestUnsupported = false;
  const nestingSupported = () => !nestUnsupported;
  function noteNestingUnsupported(err) {
    if (nestingUnsupported(err)) { nestUnsupported = true; return true; }
    return false;
  }
  const NESTING_UNSUPPORTED_TEXT = "this tenant's directory does not recognise the disableNesting property — it is not generally available yet, and no route here can set it (recreating the group would be refused in exactly the same way)";

  // g is whatever came back from ?$select=id,disableNesting.
  function nestingState(g) {
    if (!g) return "unknown";
    if (g.disableNesting === true) return "disabled";
    if (g.disableNesting === false) return "allowed";
    return "unknown";   // property absent — see note 1 above
  }

  // row: a Check row. nested/users: the group's DIRECT members, split by type.
  // → { ok, blocked?, reason?, steps[], warnings[], nested[], userCount, refs }
  function nestingPlan(row, members = {}) {
    const nested = members.groups || [];
    const users = members.users || [];
    const refs = row?.refs || { include: [], exclude: [] };
    const nRef = refs.include.length + refs.exclude.length;
    const base = { name: row?.name, id: row?.id, nested, userCount: users.length, refs, nRef };

    if (!row || !row.id) return { ...base, ok: false, reason: "This group does not exist in the tenant yet. Create it first — new groups can be created with nesting already disabled." };

    // A group whose NAME still carries an archive suffix is the leftover half
    // of an earlier recreate — "X (legacy 2026-08-04)", "X-static-…". Acting on
    // one is wrong twice over: the live group is the one WITHOUT the suffix,
    // and a recreate here would create a brand-new group literally called
    // "X (legacy 2026-08-04)", then rename this one to
    // "X (legacy 2026-08-04) (nesting 2026-08-04)". Stacked archive suffixes,
    // and a permanent group with a misleading name.
    if (ARCHIVE_SUFFIX.test(row.name)) {
      return { ...base, ok: false, reason: `“${row.name}” is the archived half of an earlier recreate, not the live group — the live one is the same name without the suffix. Disabling nesting here would create a permanent new group still called “${row.name}”. Work on the live group instead, and delete this one once you are satisfied nothing still points at it (User or Group analyzer will tell you).` };
    }
    if (row.nesting === "disabled") return { ...base, ok: false, reason: "Nesting is already disabled on this group." };
    // Asked and answered, this session. Offering the button again would only
    // walk the reader to the same refusal — and then to a destructive recreate
    // that cannot work either, because it sets the property at creation.
    if (!nestingSupported()) return { ...base, ok: false, reason: `Not available: ${NESTING_UNSUPPORTED_TEXT}. A restricted management administrative unit limits who can change the members at all, is generally available today, and is what ⑥ Protect uses.` };
    if (row.dynamic) return { ...base, ok: false, reason: "This is a dynamic group. Its membership is decided by the rule, so a group cannot be added to it by hand in the first place." };
    // Entra already forbids it: "Group nesting isn't supported. A group can't be
    // added as a member of a role-assignable group."
    // (learn.microsoft.com/entra/identity/role-based-access-control/groups-concept)
    if (row.roleAssignable) return { ...base, ok: false, reason: "This is a role-assignable group, and Entra already refuses to put a group inside one — nesting is impossible here whatever disableNesting says. Nothing to do." };

    // The blocker. A nesting-disabled group cannot hold a group, so recreating
    // one that currently does means those memberships are lost — and with them,
    // silently, every user who was only in the group through the nested one.
    if (nested.length) {
      return { ...base, ok: false, blocked: true,
        reason: `This group contains ${nested.length} nested group${nested.length === 1 ? "" : "s"}. A nesting-disabled group cannot hold them, so they cannot come across — and neither can the users who are only members through them. Resolve those memberships first, then come back.` };
    }

    return { ...base, ok: true,
      steps: [
        { key: "patch", text: "Try setting disableNesting on the group as it stands — no id change, nothing else touched" },
        { key: "verify", text: "Read the property back to confirm Entra actually took it" },
      ],
      fallback: [
        { key: "rename", text: `Rename “${row.name}” aside, keeping its members` },
        { key: "create", text: `Create “${row.name}” again with nesting disabled from the start` },
        ...(users.length ? [{ key: "members", text: `Add its ${users.length} user member${users.length === 1 ? "" : "s"} to the new group` }] : []),
        ...(nRef ? [{ key: "policies", text: `Point ${nRef} Conditional Access assignment${nRef === 1 ? "" : "s"} at the new group` }] : []),
      ],
      warnings: [
        "The property is beta and undocumented for updates. If Entra refuses the in-place change, the only route is to recreate the group — which gives it a new object id.",
        nRef ? `A new id means anything outside Conditional Access that points at this group — app assignments, Intune, licensing, Azure RBAC — keeps pointing at the OLD one. Run User or Group analyzer on it first.` : "Anything outside Conditional Access that points at this group would keep pointing at the old one if a recreate is needed. Run [User or Group analyzer](#tool:toolGroupUse) on it first.",
      ],
    };
  }

  // One Markdown change report for both routes.
  function nestingReport(plan, log, tenant) {
    const L = [`# Disable group nesting — ${tenant || "tenant"}`, "",
      `- **Group:** ${plan.name}`,
      `- **Route:** ${log.route === "patch" ? "set in place (group id unchanged)" : "recreated"}`];
    if (log.route === "patch") {
      L.push(`- **Object ID:** \`${plan.id}\` — unchanged`, "",
        "Nesting is now disabled. Nothing else about the group moved: members, policy assignments, app assignments and licensing are untouched.");
    } else {
      L.push(`- **Old group renamed to:** ${log.archiveName} (id \`${plan.id}\`)`,
        `- **New group id:** \`${log.newId}\``,
        `- **Members moved:** ${log.membersMoved}/${plan.userCount}`,
        `- **Policies moved:** ${log.moved.length}${log.failed.length ? ` · **failed:** ${log.failed.length}` : ""}`, "",
        `_In-place update was attempted first and refused: ${log.patchError || "unknown reason"}._`);
    }
    if (log.moved && log.moved.length) {
      L.push("", "## Policies moved to the new group", "", "| Policy | Slot |", "|---|---|");
      log.moved.forEach((m) => L.push(`| ${m.name} | ${m.how} |`));
    }
    if (log.failed && log.failed.length) {
      L.push("", "## Failed — fix these by hand", "");
      log.failed.forEach((f) => L.push(`- ❌ **${f.name}** — ${f.error}`));
    }
    if (log.route === "recreate") {
      L.push("", "The old group is renamed, not deleted. Check the new group, then remove the old one once you are satisfied.",
        "", "**Before you delete it:** the old id may still be referenced outside Conditional Access — app assignments, Intune, group-based licensing, Azure RBAC. [User or Group analyzer](#tool:toolGroupUse) will tell you.");
    }
    L.push("", "---", Brand.generatedBy("Generated"));
    return L.join("\n");
  }

  function convertPlan(row, opts = {}) {
    const rule = (opts.rule != null ? opts.rule : (row && (row.membershipRule || row.template?.membershipRule))) || "";
    const base = { name: row?.name, id: row?.id, rule, refs: row?.refs || { include: [], exclude: [] } };
    if (!row || !row.id) return { ...base, ok: false, reason: "This group does not exist in the tenant yet — create it from the template instead." };
    if (row.dynamic) return { ...base, ok: false, reason: "This group already has dynamic membership." };
    if (!rule.trim()) return { ...base, ok: false, reason: "No membership rule to convert to — the template does not define one." };

    const nRef = base.refs.include.length + base.refs.exclude.length;
    if (!row.roleAssignable) {
      return { ...base, ok: true, mode: "inPlace",
        // keep any unrelated groupTypes (Unified, …) — dropping one would change what the group IS
        groupTypes: [...new Set([...(row.groupTypes || []), "DynamicMembership"])],
        steps: [
          { key: "patch", text: `Turn on dynamic membership for “${row.name}” with the rule below` },
        ],
        keeps: `The group keeps its id, so all ${nRef} policy reference${nRef === 1 ? "" : "s"} — and any app or role assignment outside Conditional Access — stay exactly as they are.`,
        warnings: [
          "Current members who do not match the rule are removed once Entra processes it, and you can no longer add members by hand.",
        ],
      };
    }

    const archiveName = `${row.name}-static-${stamp()}`;
    return { ...base, ok: true, mode: "recreate", archiveName,
      steps: [
        { key: "rename", text: `Rename the current group to “${archiveName}” (it keeps its members and stays role-assignable)` },
        { key: "create", text: `Create “${row.name}” as a dynamic group with the rule below` },
        ...(base.refs.include.length ? [{ key: "addInc", text: `Add the new group to the INCLUDE of ${base.refs.include.length} polic${base.refs.include.length === 1 ? "y" : "ies"}` }] : []),
        ...(base.refs.exclude.length ? [{ key: "addExc", text: `Add the new group to the EXCLUDE of ${base.refs.exclude.length} polic${base.refs.exclude.length === 1 ? "y" : "ies"}` }] : []),
        ...(base.refs.include.length ? [{ key: "delInc", text: `Remove the renamed group from those ${base.refs.include.length} include assignment${base.refs.include.length === 1 ? "" : "s"}` }] : []),
        ...(base.refs.exclude.length ? [{ key: "delExc", text: `Remove the renamed group from those ${base.refs.exclude.length} exclude assignment${base.refs.exclude.length === 1 ? "" : "s"}` }] : []),
      ],
      keeps: `The old group is kept, renamed and emptied of policy references — it is your rollback. Delete it once the new one has the right members.`,
      warnings: [
        "**The new group is not role-assignable.** Entra forbids dynamic membership on a role-assignable group, which is the whole reason this cannot be done in place — if the current group is used for a directory role or in PIM, do not convert it.",
        "The new group starts empty and fills as Entra evaluates the rule. Between the add and the removal both groups are assigned, so nothing is uncovered mid-flight — but a policy is only as good as the new group's membership, so check it before deleting the old one.",
        ...(nRef === 0 ? ["No policy references this group, so nothing is reassigned."] : []),
      ],
    };
  }

  // Executes the plan step by step, logging each one. Stops at the first
  // failure: half a conversion is recoverable, a wrong order is not.
  async function runConvert(plan, onStatus) {
    const log = [];
    const note = (ok, text, detail) => { log.push({ ok, text, detail }); onStatus?.(text); };
    if (!plan || !plan.ok) throw new Error(plan?.reason || "Nothing to convert");

    if (plan.mode === "inPlace") {
      await Graph.gpatch(`/groups/${plan.id}`, {
        groupTypes: plan.groupTypes,
        membershipRule: plan.rule,
        membershipRuleProcessingState: "On",
      }, [...AUTH_CONFIG.scopes, "Group.ReadWrite.All"]);
      note(true, `“${plan.name}” now has dynamic membership`, `rule: ${plan.rule}`);
      return { log, newGroupId: plan.id };
    }

    // 1. rename the current group out of the way
    await Graph.gpatch(`/groups/${plan.id}`, { displayName: plan.archiveName }, [...AUTH_CONFIG.scopes, "Group.ReadWrite.All"]);
    note(true, `Renamed to “${plan.archiveName}”`, `id ${plan.id} — unchanged, still role-assignable`);

    // 2. create the dynamic replacement under the original name
    let created;
    try {
      // mustCreate: never reuse a name match here. The rename above may not have
      // replicated yet, so a lookup can still return the OLD group — and reusing
      // it would mean steps 3 and 4 add and then remove the same id, quietly
      // stripping the group from every policy instead of replacing it.
      created = await Assign.createGroup({ displayName: plan.name, dynamic: true, membershipRule: plan.rule, roleAssignable: false }, { mustCreate: true });
    } catch (e) {
      // put the name back rather than leaving the tenant renamed for nothing
      try { await Graph.gpatch(`/groups/${plan.id}`, { displayName: plan.name }, [...AUTH_CONFIG.scopes, "Group.ReadWrite.All"]); } catch { /* reported below */ }
      note(false, `Could not create the dynamic group — the rename was rolled back`, e.message || String(e));
      throw e;
    }
    // Belt and braces: if anything ever hands back the id we just renamed, stop
    // before touching a single policy. Adding and removing one id is destructive.
    if (!created || !created.id || created.id === plan.id) {
      try { await Graph.gpatch(`/groups/${plan.id}`, { displayName: plan.name }, [...AUTH_CONFIG.scopes, "Group.ReadWrite.All"]); } catch { /* reported below */ }
      note(false, `The new group came back with the same id as the old one — nothing was changed on any policy, and the rename was rolled back`, `id ${created?.id || "none"}`);
      throw new Error("Create returned the existing group instead of a new one — no policy was touched. Re-run once the rename has replicated.");
    }
    note(true, `Created “${plan.name}” as a dynamic group`, `id ${created.id} (was ${plan.id})`);

    // 3./4. move the policy references: add the new group first, then remove the
    // old one, so no policy is ever left without either.
    const incIds = plan.refs.include.map((p) => p.id), excIds = plan.refs.exclude.map((p) => p.id);
    const run = async (ids, action, label) => {
      if (!ids.length) return;
      const res = await Assign.apply(ids, action, [action === 2 || action === 3 ? created.id : plan.id], onStatus);
      const bad = res.filter((r) => !r.ok);
      note(!bad.length, `${label}: ${res.filter((r) => r.ok).length}/${ids.length} polic${ids.length === 1 ? "y" : "ies"}`,
        bad.length ? bad.map((r) => `${r.name}: ${r.error}`).join(" · ") : res.map((r) => r.name).join(", "));
      if (bad.length) throw new Error(`${label} failed on ${bad.length} polic${bad.length === 1 ? "y" : "ies"} — the old group is still assigned, so nothing is uncovered. Fix and re-run.`);
    };
    await run(incIds, 2, "Added the new group to INCLUDE");
    await run(excIds, 3, "Added the new group to EXCLUDE");
    await run(incIds, 5, "Removed the old group from INCLUDE");
    await run(excIds, 6, "Removed the old group from EXCLUDE");
    return { log, newGroupId: created.id, oldGroupId: plan.id, archiveName: plan.archiveName };
  }

  // Which expected groups can be created, i.e. we have a template for them.
  // Without one we would be inventing a mailNickname and a membership model.
  function creatable(res) {
    return res.rows.filter((r) => r.status === "missing" && r.template);
  }
  function missingNoTemplate(res) {
    return res.rows.filter((r) => r.status === "missing" && !r.template);
  }

  // ---- members ------------------------------------------------------------
  // One call per group, so this is opt-in and reports progress. `shouldStop`
  // lets the UI cancel a long scan without leaving half-filled rows lying.
  async function loadMembers(rows, opts) {
    const o = opts || {};
    const targets = rows.filter((r) => r.id);
    let i = 0;
    for (const r of targets) {
      if (o.shouldStop?.()) break;
      i++;
      o.onStatus?.(`Reading members… ${i}/${targets.length} · ${r.name}`, i, targets.length);
      try {
        const ms = await Graph.ggetAll(`/groups/${r.id}/transitiveMembers/microsoft.graph.user`
          + `?$select=id,displayName,userPrincipalName,accountEnabled&$top=999`);
        r.memberTotal = ms.length;
        r.members = ms.map((m) => ({
          id: m.id, name: m.displayName || m.id, upn: m.userPrincipalName || "",
          disabled: m.accountEnabled === false,
        }));
        r.memberError = null;
        await loadNesting(r);
      } catch (e) {
        r.members = []; r.memberTotal = null; r.memberError = e.message || String(e);
      }
      o.onProgress?.(i, targets.length);
    }
    return rows;
  }

  // HOW each member got in. The transitive read above flattens nesting away,
  // which is right for "who is in scope" and wrong for "why is she in scope":
  // a user in an exclusion group through SG-Finance-All cannot be removed
  // from the exclusion group, only from SG-Finance-All. So the direct list
  // is read, the direct member GROUPS are read with their own transitive
  // users, and every member carries via: the child groups it came through.
  // Best effort: a failed read leaves the flat picture intact and says so.
  const NEST_CAP = 40;
  async function loadNesting(r) {
    r.directIds = null; r.children = null; r.nestError = null;
    try {
      const dm = await Graph.ggetAll(`/groups/${r.id}/members?$select=id,displayName,membershipRule,groupTypes&$top=999`);
      r.directIds = new Set(dm.filter((o) => /user$/i.test(o["@odata.type"] || "")).map((o) => o.id));
      const cg = dm.filter((o) => /group$/i.test(o["@odata.type"] || ""));
      r.childTotal = cg.length;
      r.children = [];
      if (cg.length) {
        const part = cg.slice(0, NEST_CAP);
        const res = await Graph.gbatch(part.map((g, i) => ({ id: i, url: `/groups/${g.id}/transitiveMembers/microsoft.graph.user?$select=id,displayName,userPrincipalName,accountEnabled&$top=999` })));
        r.children = part.map((g, i) => {
          const v = (res[i] && res[i].body && res[i].body.value) || [];
          return { id: g.id, name: g.displayName || g.id, dynamic: !!g.membershipRule || (g.groupTypes || []).includes("DynamicMembership"), rule: g.membershipRule || "",
            error: res[i] && res[i].error ? res[i].error : null,
            members: v.slice(0, MEMBER_CAP).map((m) => ({ id: m.id, name: m.displayName || m.id, upn: m.userPrincipalName || "", disabled: m.accountEnabled === false })), memberTotal: v.length };
        });
      }
      const via = new Map();
      r.children.forEach((c) => c.members.forEach((m) => (via.get(m.id) || via.set(m.id, []).get(m.id)).push(c.name)));
      r.members.forEach((m) => { m.direct = r.directIds.has(m.id); m.via = via.get(m.id) || []; });
    } catch (e) {
      r.nestError = e.message || String(e); r.directIds = null; r.children = null;
      r.members.forEach((m) => { delete m.direct; delete m.via; });
    }
  }

  // members × groups. Only groups that were actually scanned become columns,
  // so an unscanned or failed group never reads as "nobody is in it".
  function matrix(rows) {
    const cols = rows.filter((r) => r.members);
    const users = new Map();
    cols.forEach((c) => {
      (c.members || []).forEach((m) => {
        let u = users.get(m.id);
        if (!u) { u = { id: m.id, name: m.name, upn: m.upn, disabled: m.disabled, groups: new Set(), how: {} }; users.set(m.id, u); }
        u.groups.add(c.name);
        // how she is in THIS group: direct, or via which child groups (null = not read)
        u.how[c.name] = c.directIds ? { direct: !!m.direct, via: m.via || [] } : null;
      });
    });
    const list = [...users.values()].sort((a, b) =>
      b.groups.size - a.groups.size || a.name.localeCompare(b.name));
    return { cols, users: list, empty: cols.filter((c) => (c.memberTotal || 0) === 0), nested: cols.some((c) => (c.children || []).length) };
  }

  // ---- rendering ----------------------------------------------------------
  function renderSummary(res, tenant) {
    const chip = (k) => res.counts[k]
      ? `<span class="bl-chip ${STATUS[k].cls}">${STATUS[k].icon} ${res.counts[k]} ${esc(STATUS[k].label.toLowerCase())}</span>` : "";
    const onlyPolicies = res.scope === "policies" || res.scope === "gsa";
    const inUse = res.rows.length;
    const LEAD = {
      pim: `The <b>PIM-SG catalog</b> of the ${BASELINE_BRAND} PIM framework, for the design picked under Design (this tenant's own profile first; Small business, Large one region, Large multi-region or every design): every group the framework defines, present or missing, with the roles each holds (eligible, active, activated) and its eligible and active members — read with the list, no separate PIM read. Role-assignable groups outside the catalog are not in this scope; switch to <b>All groups</b> to see them beside everything else.`,
      gsa: `The groups <b>Global Secure Access</b> leans on: assigned on the Microsoft traffic profile, or targeted by a Conditional Access policy that requires the compliant network. Read by 🌐 Global Secure Access (T56); Internet Access and Private Access assignments join when those parts are added. A group a profile names but the directory no longer has is flagged.`,
    };
    return `<div style="display:flex;gap:18px;align-items:flex-start;flex-wrap:wrap">
      <div style="flex:1;min-width:280px">
        <h3>👥 <span class="ws-ca">Conditional Access groups</span><span class="ws-pim">PIM groups</span><span class="ws-entra">Groups</span> — ${esc(tenant || "this tenant")}${toolHeadTail("toolCaGroups")}</h3>
        <p style="margin-bottom:10px">${LEAD[res.scope] ? LEAD[res.scope] : onlyPolicies
          ? `Only the groups your Conditional Access policies actually reference. A group a policy references but the directory no longer has is flagged — Entra keeps the GUID and the policy targets nobody. Switch the scope to <b>Baseline + templates</b> to also check which expected groups are missing.`
          : res.scope === "tenant"
            ? `Every security group in the tenant${res.tenantCapped ? " (the first 5,000)" : ""} — the baseline's, the ones your policies point at, and everything else, listed as <b>not in the baseline</b>. Nested groups and members of the extras are read when you open them.`
            : `The groups your Conditional Access baseline depends on: every group the active baseline defines, plus every group your own policies point at. A group a policy references but the directory no longer has is flagged — Entra keeps the GUID and the policy targets nobody. Switch the scope to <b>All groups</b> to see every security group in the tenant next to them.`}</p>
        ${res.scope === "pim" ? `<p style="margin:0 0 8px"><span class="bl-active mini">Working against <b>🎖 ${esc(res.frame || "the " + BASELINE_BRAND + " PIM framework")}</b></span>${res.otherOnly ? ` <span class="mini muted">· ${res.otherOnly} more PIM-SG group${res.otherOnly === 1 ? "" : "s"} in this tenant belong${res.otherOnly === 1 ? "s" : ""} to another design only — pick Every design to see ${res.otherOnly === 1 ? "it" : "them"}</span>` : ""}</p>`
          : res.scope === "gsa" ? `<p style="margin:0 0 8px"><span class="bl-active mini">Read by <b>🌐 Global Secure Access (T56)</b> · Microsoft traffic profile${res.gsaAt ? ` · ${esc(res.gsaAt)}` : ""}</span></p>`
          : typeof Baseline !== "undefined" && Baseline.activeChip ? `<p style="margin:0 0 8px">${Baseline.activeChip()}</p>` : ""}
        ${res.other && res.scope !== "pim" && res.scope !== "gsa" ? `<p class="mini" style="margin:0 0 8px;color:var(--report)">⚠ ${res.other.hits} of this tenant's policies carry names from the <b>${esc(res.other.catalog.label)}</b> baseline, which is not the active one — its groups are not expected here. <a href="#" data-open-baseline="${esc(res.other.catalog.id)}">Open that baseline</a> to make it active.</p>` : ""}
        <div class="bl-chips">${["missing", "dangling", "present", "extra"].map(chip).join("")}</div>
      </div>
      <div style="text-align:right;min-width:150px">
        ${onlyPolicies
          ? `<div style="font-size:34px;font-weight:700">${inUse}</div>
             <div class="mini muted">${res.scope === "gsa" ? "groups Global Secure Access uses" : "groups referenced by policies"}</div>`
          : `<div style="font-size:34px;font-weight:700;color:${res.coverage >= 90 ? "var(--on)" : res.coverage >= 60 ? "var(--report)" : "var(--off)"}">${res.coverage}<span style="font-size:15px">%</span></div>
             <div class="mini muted">${res.present} of ${res.expectedTotal} ${res.scope === "pim" ? "framework groups" : "expected groups"} exist</div>`}
      </div>
    </div>`;
  }

  function chips(res, active) {
    const all = res.rows.length;
    const c = [`<button class="chip ${active === "all" ? "active" : ""}" data-cgf="all">All (${all})</button>`];
    for (const k of ["missing", "dangling", "present", "extra"]) {
      if (res.counts[k]) c.push(`<button class="chip ${active === k ? "active" : ""}" data-cgf="${k}">${STATUS[k].icon} ${esc(STATUS[k].label)} (${res.counts[k]})</button>`);
    }
    return c.join("");
  }

  const filtered = (res, filter, q) => res.rows.filter((r) =>
    (filter === "all" || r.status === filter)
    && (!q || r.name.toLowerCase().includes(q) || (r.id || "").toLowerCase().includes(q)));

  const attrEsc = (t) => String(t || "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  // `prot` is groupId -> { auId, auName } for restricted units, or null when
  // the units were not read. Null renders as "—", never as "not protected":
  // unknown and unprotected are different answers and only one is reassuring.
  function renderTable(res, filter, q, prot) {
    const rows = filtered(res, filter, q);
    if (!rows.length) return '<p class="mini" style="padding:20px">No groups match the current filter.</p>';
    // Deliberately NOT .mtable: that class makes the header row sticky for the
    // wide scrolling matrices, which here just slides it under the sticky
    // toolbar and leaves the list looking headerless.
    return `<div class="cg-tablewrap"><table class="cg-table">
      <thead><tr><th style="width:34px"></th><th>Group</th><th style="width:150px">Type</th><th style="width:120px">Policies</th><th style="width:150px">Protection</th><th style="width:140px">Expected by</th><th style="width:110px">Members</th></tr></thead>
      <tbody>${rows.map((r) => {
        const st = STATUS[r.status];
        const type = r.status === "missing"
          ? (r.template ? (r.template.membershipRule ? "dynamic (template)" : "role-assignable (template)") : "unknown — no template")
          : r.dynamic ? "dynamic"
          : r.roleAssignable ? "role-assignable" : "assigned";
        // The member column doubles as the per-group scan trigger, and a
        // per-row Create for a missing group that has a template — so a single
        // missing group can be fixed without going to the Create tab.
        const mem = r.memberError ? '<span class="cg-err" title="scan failed">error</span>'
          : r.members ? `<b>${r.memberTotal}</b>`
          : r.id ? `<button class="btn sm cg-scan" data-cgscan="${esc(r.name)}">Scan</button>`
          : r.status === "missing" && r.template ? `<button class="btn sm primary" data-cgcreateone="${esc(r.name)}">Create</button>`
          : '<span class="mini muted">—</span>';
        // A present group that should be role-assignable but is not — isAssignableToRole
        // is immutable, so offer to recreate it (rename old, make a new one, move policies).
        // The other direction: the template says dynamic, the tenant group is
        // assigned. Offer the conversion — in place when Entra allows it.
        const dynDrift = r.drift && /template is dynamic/i.test(r.drift);
        return `<tr class="cg-row" data-cgrow="${esc(r.name)}">
          <td class="cg-ic ${st.cls}">${st.icon}</td>
          <td><b>${esc(r.name)}</b>${r.id ? `<div class="mini muted">${esc(r.id)}</div>` : ""}
            ${r.drift ? `<div class="mini" style="color:var(--report)">⚠ ${esc(r.drift)}</div>` : ""}
            ${r.roleAssignable ? `<button class="btn sm" data-cgmigrate="${esc(r.name)}" style="margin-top:4px">⑦ Migrate off role-assignable</button>` : ""}
            ${r.legacyFor && !r.roleAssignable ? `<button class="btn sm" data-cgmigrate="${esc(r.name)}" style="margin-top:4px" title="Legacy name — ⑦ Migrate previews the rename to ${esc(r.legacyFor)} (same id, same members)">⑦ Rename to ${esc(r.legacyFor)}</button>` : ""}
            ${dynDrift ? `<button class="btn sm" data-cgdynamic="${esc(r.name)}" style="margin-top:4px">⟳ Make dynamic</button>` : ""}
            ${r.roleAssignable
              ? `<div class="mini" style="color:var(--on)">🚫 Nesting already impossible — Entra does not allow a group as a member of a role-assignable group</div>`
              : r.nesting === "disabled"
                ? `<div class="mini" style="color:var(--on)">🚫 Nesting disabled — no group can be added as a member</div>`
                : r.id && !r.dynamic
                  ? `<button class="btn sm" data-cgnesting="${esc(r.name)}" style="margin-top:4px" title="Stop any group being added as a member of this one">🚫 Disable nesting <span class="tag new">BETA</span></button>`
                  : ""}
            ${r.status === "dangling" ? '<div class="mini" style="color:var(--off)">Referenced by a policy but not found in the directory</div>' : ""}</td>
          <td class="mini">${esc(type)}</td>
          <td class="mini">${r.refCount ? `${r.refCount} <span class="muted">(${r.refs.include.length} inc / ${r.refs.exclude.length} exc)</span>` : '<span class="muted">unused</span>'}</td>
          <td class="mini">${(() => {
            // Answers "where does this group actually live?" without leaving the
            // Check tab. Blank when the units were not read — unknown is not the
            // same as unprotected, and only one of them is reassuring.
            if (!prot) return '<span class="muted">—</span>';
            const p = r.id ? prot.get(r.id) : null;
            if (!p) return '<span class="muted">not in a unit</span>';
            return r.roleAssignable
              ? `<span style="color:var(--off)" title="Role-assignable AND restricted — nobody can change its members">🧊 frozen in ${attrEsc(p.auName)}</span>`
              : `🔒 <span title="${attrEsc(p.auName)}">${esc(p.auName)}</span>`;
          })()}</td>
          <td class="mini">${r.sources.map((s) => `<span class="tag">${esc(s)}</span>`).join(" ")}</td>
          <td class="mini cg-mem">${mem}</td>
        </tr>`;
      }).join("")}</tbody></table></div>`;
  }

  // members × groups, users as rows — same shape as the exclusion matrix
  // nesting: true shows HOW — ● direct, ◐ via a child group (named in the
  // tooltip, not removable here: the membership lives in the child). A
  // nested-only filter keeps the rows that came in through a child.
  // The label under a ◐: nested-group names share a long prefix
  // (Externen_Leeuwendaal_…), so the TAIL is what tells them apart.
  const tail = (n, len = 12) => { n = String(n || ""); return n.length <= len ? n : "…" + n.slice(-len + 1); };
  // opts: { hideEmpty } — a column with no members is dropped from the grid
  function renderMatrix(m, q, nesting, opts = {}) {
    if (!m.cols.length) return '<p class="mini" style="padding:20px">No members loaded yet — run the member scan.</p>';
    const cols = opts.hideEmpty ? m.cols.filter((c) => (c.memberTotal || 0) > 0) : m.cols;
    let users = q ? m.users.filter((u) => u.name.toLowerCase().includes(q) || (u.upn || "").toLowerCase().includes(q)) : m.users;
    if (nesting === "only") users = users.filter((u) => Object.values(u.how || {}).some((h) => h && !h.direct));
    if (!users.length) return `<p class="mini" style="padding:20px">${nesting === "only" ? "No member came in through a nested group." : "No members match the search."}</p>`;
    if (!cols.length) return '<p class="mini" style="padding:20px">Every loaded group is empty — nothing to show with empty groups hidden.</p>';
    // a column whose every member came in through nesting: nothing in it can
    // be removed from here, and the header says so
    const allNested = (c) => c.directIds && (c.members || []).length > 0 && (c.members || []).every((mm) => !mm.direct);
    const cell = (u, c) => {
      if (!u.groups.has(c.name)) return '<td class="cellv"></td>';
      const h = nesting ? u.how[c.name] : null;
      if (c.dynamic) return '<td class="cellv ok" title="member — dynamic group, membership is rule-managed">●</td>';
      if (h && !h.direct) return `<td class="cellv ok cg-nested" title="member of ${esc(c.name)} via ${esc(h.via.join(", ") || "a nested group")} — remove from that group, not here">◐<span class="mini cg-via" title="${esc(h.via.join(", "))}">${esc(tail(h.via[0] || "nested"))}${h.via.length > 1 ? ` +${h.via.length - 1}` : ""}</span></td>`;
      return `<td class="cellv ok cg-mem" data-cgrm-user="${esc(u.id)}" data-cgrm-group="${esc(c.name)}" title="${h ? "direct " : ""}member of ${esc(c.name)} — click to remove">●<span class="cg-rm" aria-hidden="true">×</span></td>`;
    };
    // The same grid every matrix view uses (.matrix-wrap + .mtable): card
    // surface, sticky header row, sticky first column, vertical policy-style
    // headers. The old tablewrap / stick / vert classes never had CSS.
    return `${users.length > 100 ? `<p class="mini muted">Showing the first 100 of ${users.length.toLocaleString()} matching members. Search to find any member; exports include every loaded member.</p>` : ""}<div class="matrix-wrap cg-mwrap"><table class="mtable cg-matrix${nesting ? " cg-nesting" : ""}">
      <thead><tr>
        <th class="ucol">Member (${users.length})</th>
        ${cols.map((c) => { const an = nesting && allNested(c); return `<th class="pcol${an ? " cg-allnested" : ""}"><div class="ph" title="${esc(c.name)}${c.memberTotal != null ? ` — ${c.memberTotal} member${c.memberTotal === 1 ? "" : "s"}` : ""}${c.children ? ` — ${c.children.length} nested group${c.children.length === 1 ? "" : "s"}` : ""}${an ? " — every member came in through a nested group; nothing here is removable from this group" : ""}">${an ? "◐ " : ""}${esc(c.name)}</div></th>`; }).join("")}
        <th class="pcol cg-incol" title="How many of the loaded groups this member is in">In</th><th class="cg-fill"></th>
      </tr></thead>
      <tbody>${users.slice(0, 100).map((u) => `<tr>
        <td class="ucol"><span class="uname">${esc(u.name)}${u.disabled ? ' <span class="tag block">disabled</span>' : ""}</span><div class="uupn">${esc(u.upn || "")}</div></td>
        ${cols.map((c) => cell(u, c)).join("")}
        <td class="cellv cg-incol"><b>${u.groups.size}</b></td><td class="cg-fill"></td>
      </tr>`).join("")}</tbody></table></div>`;
  }

  // Groups × POLICIES: which policies include or exclude each of the picked
  // groups. Rows where the groups differ come first and are marked — after a
  // migration, that is the list of policies the new group is still missing.
  // refs are what the scan read: {include:[{id,name}], exclude:[{id,name}]}.
  function policyMatrix(rows, stateOf) {
    const cols = rows.filter((r) => r.id);
    const pols = new Map();
    const touch = (p) => { const k = String(p.id || p); if (!pols.has(k)) pols.set(k, { id: k, name: p.name || (p.displayName) || k, seq: p.seq || null, cells: new Map() }); return pols.get(k); };
    cols.forEach((g) => {
      ((g.refs && g.refs.include) || []).forEach((p) => { touch(p).cells.set(g.name, "inc"); });
      ((g.refs && g.refs.exclude) || []).forEach((p) => { touch(p).cells.set(g.name, "exc"); });
    });
    const list = [...pols.values()].map((p) => {
      const vals = cols.map((g) => p.cells.get(g.name) || "");
      const diff = cols.length > 1 && new Set(vals).size > 1;
      return { ...p, state: stateOf ? stateOf(p.id) : null, vals, diff };
    });
    list.sort((a, b) => (b.diff - a.diff) || String(a.seq || a.name).localeCompare(String(b.seq || b.name)));
    // per group: what it is missing compared with the union of the others
    const missing = cols.map((g) => ({ name: g.name, inc: list.filter((p) => p.cells.get(g.name) !== "inc" && [...p.cells.values()].includes("inc")).map((p) => p), exc: list.filter((p) => p.cells.get(g.name) !== "exc" && [...p.cells.values()].includes("exc")).map((p) => p) }));
    return { cols, pols: list, diffs: list.filter((p) => p.diff).length, missing };
  }
  function renderPolicyMatrix(pm, q) {
    if (!pm.cols.length) return '<p class="mini" style="padding:20px">Pick groups first.</p>';
    const rows = q ? pm.pols.filter((p) => `${p.seq || ""} ${p.name}`.toLowerCase().includes(q)) : pm.pols;
    if (!rows.length) return '<p class="mini" style="padding:20px">No policy references the picked groups.</p>';
    const ST = { enabled: ["on", "On"], enabledForReportingButNotEnforced: ["ro", "Report-only"], disabled: ["off", "Off"] };
    // a missing cell on a differing row is a tick: add this group to this
    // policy the way the other group is on it. A row where the picked groups
    // are named differently (one included, one excluded) is a conflict —
    // nothing to tick, that needs a person.
    const cell = (p, g, v) => {
      if (v === "inc") return '<td class="cellv ok" title="included">● in</td>';
      if (v === "exc") return '<td class="cellv no" title="excluded">✗ ex</td>';
      const others = [...p.cells.values()];
      const want = others.includes("exc") && !others.includes("inc") ? "exc" : others.includes("inc") && !others.includes("exc") ? "inc" : null;
      if (want && g.id) return `<td class="cellv cg-fixcell" title="Tick to add ${esc(g.name)} as ${want === "exc" ? "an exclusion" : "an inclusion"} on this policy"><label class="chk" style="margin:0;justify-content:center"><input type="checkbox" data-cgfix="${esc(p.id)}|${esc(g.id)}|${want}"> <span class="mini">+${want === "exc" ? "ex" : "in"}</span></label></td>`;
      if (!want && others.some(Boolean)) return '<td class="cellv" title="the picked groups are named differently on this policy — one included, one excluded"><span class="mini" style="color:var(--report)">?</span></td>';
      return '<td class="cellv" title="not referenced">·</td>';
    };
    const fixable = pm.pols.filter((p) => p.diff).length;
    const summary = pm.cols.length > 1 ? `<p class="mini" style="margin:0 0 8px">${pm.diffs ? `<b style="color:var(--off)">${pm.diffs} polic${pm.diffs === 1 ? "y differs" : "ies differ"}</b> between the picked groups — those rows come first. ` : `<b style="color:var(--on)">The picked groups are referenced identically.</b> `}${pm.missing.filter((g) => g.inc.length || g.exc.length).map((g) => `<span style="display:inline-block;margin-right:12px"><b>${esc(g.name)}</b> is missing: ${g.exc.length ? `<span style="color:var(--off)">${g.exc.length} exclusion${g.exc.length === 1 ? "" : "s"}</span>` : ""}${g.exc.length && g.inc.length ? " · " : ""}${g.inc.length ? `<span style="color:var(--report)">${g.inc.length} inclusion${g.inc.length === 1 ? "" : "s"}</span>` : ""}</span>`).join("")}</p>` : "";
    const fixbar = fixable ? `<div class="row" style="justify-content:flex-start;gap:8px;margin:0 0 8px;align-items:center;flex-wrap:wrap">
        <button class="btn sm" data-cgfixall>☑ Tick every missing cell</button>
        <button class="btn sm primary" data-cgfixgo disabled>🎯 Add the ticked groups to those policies (0)</button>
        <span class="mini muted">Each tick is one policy update — the group is added the way the other group already is on that policy. Nothing is removed.</span></div>` : "";
    return `${summary}${fixbar}<div class="matrix-wrap cg-mwrap"><table class="mtable cg-matrix cg-polmatrix">
      <thead><tr><th class="ucol">Policy (${rows.length})</th>${pm.cols.map((g) => `<th class="pcol"><div class="ph" title="${esc(g.name)}">${esc(g.name)}</div></th>`).join("")}<th class="pcol cg-incol" title="Policy state">State</th><th class="cg-fill"></th></tr></thead>
      <tbody>${rows.map((p) => { const st = ST[p.state] || null; return `<tr class="${p.diff ? "cmp-diff" : ""}">
        <td class="ucol"><span class="uname pol-link" data-polid="${esc(p.id)}" title="Open the policy card">${esc(p.seq ? `${p.seq} ${p.name}` : p.name)}</span>${p.diff ? '<div class="uupn" style="color:var(--report)">differs</div>' : ""}</td>
        ${pm.cols.map((g, i) => cell(p, g, p.vals[i])).join("")}
        <td class="cellv cg-incol">${st ? `<span class="wo-state ${st[0]}">${st[1]}</span>` : ""}</td><td class="cg-fill"></td>
      </tr>`; }).join("")}</tbody></table></div>`;
  }

  // The nested groups behind the loaded columns, each with its members.
  function renderNesting(m, open) {
    const cols = m.cols.filter((c) => c.directIds);
    if (!cols.length) return '<p class="mini muted" style="margin:10px 0">Nesting was not read for the loaded groups (older scan or a failed read) — re-read the members.</p>';
    const withKids = cols.filter((c) => (c.children || []).length);
    if (!withKids.length) return `<p class="mini muted" style="margin:10px 0">None of the ${cols.length} loaded group${cols.length === 1 ? " has" : "s have"} a nested group — every member is a direct member.</p>`;
    return `<div class="cg-panel" style="margin-top:12px">
      <h4>NESTED GROUPS <span class="mini muted" style="text-transform:none;letter-spacing:0;font-weight:400">— the groups inside the loaded groups, and who they bring in</span></h4>
      ${withKids.map((c) => `<div style="margin-top:8px"><b>${esc(c.name)}</b> <span class="mini muted">${(c.directIds || new Set()).size} direct · ${c.children.length} nested group${c.children.length === 1 ? "" : "s"}${c.childTotal > c.children.length ? ` (first ${c.children.length} of ${c.childTotal})` : ""}</span>
        ${c.children.map((k) => { const key = `${c.id}|${k.id}`; const isOpen = open && open.has(key); return `<div class="cg-nest">
          <button class="cg-nestrow" data-cgnest="${esc(key)}"><span>${isOpen ? "▾" : "▸"}</span> <b>${esc(k.name)}</b> <span class="mini muted">${k.error ? `could not read: ${esc(k.error)}` : `${k.memberTotal} member${k.memberTotal === 1 ? "" : "s"}`}${k.dynamic ? ` · dynamic${k.rule ? `: <code>${esc(k.rule)}</code>` : ""}` : ""}</span></button>
          ${isOpen ? `<ul class="cg-nestlist">${k.members.map((u) => `<li>${esc(u.name)}${u.disabled ? ' <span class="tag block">disabled</span>' : ""} <span class="mini muted">${esc(u.upn)}</span></li>`).join("") || '<li class="mini muted">no members</li>'}${k.memberTotal > k.members.length ? `<li class="mini muted">… ${k.memberTotal - k.members.length} more</li>` : ""}</ul>` : ""}
        </div>`; }).join("")}</div>`).join("")}
      <p class="mini muted" style="margin-top:8px">A member shown ◐ in the matrix came in through one of these. Removing her from the loaded group does nothing — the membership lives in the nested group, which is where − Remove has to happen.</p>
    </div>`;
  }

  // ---- markdown -----------------------------------------------------------
  const mdEsc = (s) => String(s ?? "").replace(/\|/g, "\\|");
  // why a row counts as the baseline's when its catalog does not define it
  const BASIS_MD = {
    eadmins: "E-Admins group, every baseline",
    "eadmins-target": "targeted by an E-Admins policy",
    deploy: "deploy group, every baseline",
    convention: "the baseline's naming rule",
    repository: "the repository's group name",
  };
  function toMd(res, tenant, withMembers) {
    const L = [];
    L.push(`# Conditional Access groups — ${mdEsc(tenant || "tenant")}`);
    L.push("");
    L.push(`- **Expected groups present:** ${res.present} of ${res.expectedTotal} (${res.coverage}%)`);
    for (const k of ["missing", "dangling", "extra"]) {
      if (res.counts[k]) L.push(`- **${STATUS[k].label}:** ${res.counts[k]}`);
    }
    L.push("");
    L.push("## Groups");
    L.push("");
    L.push("| | Group | Type | Policies | Expected by | Members |");
    L.push("|---|---|---|---|---|---|");
    for (const r of res.rows) {
      const type = r.status === "missing"
        ? (r.template ? (r.template.membershipRule ? "dynamic (template)" : "role-assignable (template)") : "no template")
        : r.dynamic ? "dynamic" : r.roleAssignable ? "role-assignable" : "assigned";
      const why = BASIS_MD[r.basis] ? ` (${BASIS_MD[r.basis]})` : "";
      L.push(`| ${STATUS[r.status].icon} | ${mdEsc(r.name)} | ${type} | ${r.refCount || "—"} | ${r.sources.join(", ")}${why} | ${r.members ? r.memberTotal : "—"} |`);
    }
    const dangling = res.rows.filter((r) => r.status === "dangling");
    if (dangling.length) {
      L.push("");
      L.push("## Dangling references");
      L.push("");
      L.push("These object IDs are referenced by a policy but do not resolve to a group. The policy still carries the GUID and targets nobody through it.");
      L.push("");
      for (const r of dangling) {
        L.push(`- \`${mdEsc(r.name)}\` — ${[...r.refs.include.map((p) => `include in ${p.name}`), ...r.refs.exclude.map((p) => `exclude from ${p.name}`)].join("; ")}`);
      }
    }
    if (withMembers) {
      const withM = res.rows.filter((r) => r.members && r.members.length);
      if (withM.length) {
        L.push("");
        L.push("## Members");
        for (const r of withM) {
          L.push("");
          L.push(`### ${mdEsc(r.name)} (${r.memberTotal})`);
          L.push("");
          r.members.forEach((m) => L.push(`- ${mdEsc(m.name)}${m.upn ? ` — ${mdEsc(m.upn)}` : ""}${m.disabled ? " _(disabled)_" : ""}`));
        }
      }
    }
    L.push("");
    L.push("---");
    L.push(`Generated by ${BRANDING.name} — Conditional Access Groups`);
    return L.join("\n");
  }

  // ---- ⑤ import members from CSV -----------------------------------------
  // The deployment-test workflow: a CSV of pilot users (UPN + optional Persona
  // column) is routed into the CA groups, exactly like the PowerShell
  // bulk-add scripts consultants carry around — but with the same
  // review-before-apply step as every other write in this app.

  // A small but real CSV parser: quoted cells, embedded commas and quotes,
  // CRLF. Returns { cols, rows } with rows as plain objects keyed by header.
  function csvParse(text) {
    const out = [];
    let row = [], cell = "", q = false;
    const s = String(text || "");
    for (let i = 0; i < s.length; i++) {
      const c = s[i];
      if (q) {
        if (c === '"') { if (s[i + 1] === '"') { cell += '"'; i++; } else q = false; }
        else cell += c;
      } else if (c === '"') q = true;
      else if (c === ",") { row.push(cell); cell = ""; }
      else if (c === "\n" || c === "\r") {
        if (c === "\r" && s[i + 1] === "\n") i++;
        row.push(cell); cell = "";
        if (row.some((x) => x.trim() !== "")) out.push(row);
        row = [];
      } else cell += c;
    }
    row.push(cell);
    if (row.some((x) => x.trim() !== "")) out.push(row);
    if (!out.length) return { cols: [], rows: [] };
    const cols = out[0].map((c) => c.trim());
    const rows = out.slice(1).map((r) => {
      const o = {};
      cols.forEach((c, i) => { o[c] = (r[i] ?? "").trim(); });
      return o;
    });
    return { cols, rows };
  }

  // Which columns hold the UPN and the persona. Falls back to "the column
  // whose values look like email addresses" so unnamed exports still work.
  function csvDetect(cols, rows) {
    const byName = (rx) => cols.find((c) => rx.test(c.trim()));
    let upnCol = byName(/^(userprincipalname|upn|user|email|mail)$/i);
    if (!upnCol) {
      upnCol = cols.find((c) => rows.slice(0, 20).filter((r) => /@/.test(r[c] || "")).length >= Math.min(rows.length, 3));
    }
    const personaCol = byName(/^(persona|personas|role|roles|group|groups)$/i) || null;
    return { upnCol: upnCol || cols[0] || null, personaCol };
  }

  // A persona cell may hold several personas: "Global, internals".
  const csvPersonas = (v) => String(v || "").split(/[,;|\s]+/).map((x) => x.trim()).filter(Boolean);

  // Distinct users with their union of personas, CSV order preserved.
  function csvUsers(rows, upnCol, personaCol) {
    const m = new Map();
    for (const r of rows) {
      const upn = (r[upnCol] || "").trim();
      if (!upn) continue;
      const k = upn.toLowerCase();
      if (!m.has(k)) m.set(k, { upn, personas: [] });
      if (personaCol) for (const p of csvPersonas(r[personaCol])) {
        const e = m.get(k);
        if (!e.personas.some((x) => x.toLowerCase() === p.toLowerCase())) e.personas.push(p);
      }
    }
    return [...m.values()];
  }

  // Best-guess group for a persona name. Handles both this app's naming
  // (CAB-SEC-U-Persona-Internals) and abbreviated deployments
  // (CAD-SEC-U-DG-INT) via a persona → common-abbreviation table.
  const CSV_ABBREV = {
    global: ["glo", "global", "all"],
    admins: ["adm", "admin"],
    internals: ["int", "internal"],
    externals: ["ext", "external"],
    guestusers: ["guestuser", "guests", "guest"],
    g_admins: ["guestadmin", "gadm"],
    serviceaccounts: ["sa", "svc", "serviceaccount"],
    devops: ["devops", "dvo"],
    factoryworkers: ["fw", "factory", "frontline"],
  };
  function csvSuggest(persona, groupNames) {
    const norm = (s) => String(s || "").toLowerCase().replace(/[^a-z0-9]+/g, "");
    const p = norm(persona);
    if (!p) return "";
    const keys = [p, ...(CSV_ABBREV[persona.toLowerCase()] || []).map(norm)];
    // Token-aware scoring so "admins" prefers …-ADM (exact token via its
    // abbreviation) over …-GUESTAdmins (mere substring): an exact name segment
    // beats a segment prefix beats a substring anywhere. Earlier keys (the
    // persona itself before its abbreviations) win ties, then the shorter
    // group name (GLO over GLO-Something).
    let best = "", bestScore = 0;
    for (const g of groupNames) {
      const tokens = String(g).toLowerCase().split(/[^a-z0-9]+/).filter(Boolean);
      const gn = norm(g);
      for (let i = 0; i < keys.length; i++) {
        const k = keys[i];
        if (!k) continue;
        let s = 0;
        if (tokens.includes(k)) s = 3000;
        else if (tokens.some((t) => t.startsWith(k))) s = 2000;
        else if (tokens.some((t) => t.includes(k))) s = 1000;
        else if (gn.includes(k)) s = 500;
        if (!s) continue;
        const score = s - i * 10 + k.length - g.length / 100;
        if (score > bestScore) { bestScore = score; best = g; }
      }
    }
    return best;
  }

  // Markdown change report, one section per target group.
  function csvReport(meta, results) {
    const L = [`# CA group member import — ${meta.tenant || "tenant"}`, "",
      meta.generatedBy || "", "",
      `- Source: \`${meta.fileName || "CSV"}\` — ${meta.userCount} distinct users${meta.personaCol ? `, personas via \`${meta.personaCol}\`` : ", manual group selection"}`,
      `- Added: **${results.filter((r) => r.state === "added").length}** · already members: ${results.filter((r) => r.state === "already").length} · not found: ${results.filter((r) => r.state === "notfound").length} · failed: ${results.filter((r) => r.state === "failed").length}`, ""];
    const byGroup = new Map();
    for (const r of results) {
      const k = r.group || "(unresolved)";
      if (!byGroup.has(k)) byGroup.set(k, []);
      byGroup.get(k).push(r);
    }
    for (const [g, rs] of byGroup) {
      L.push(`## ${g}`, "", "| User | Result |", "| --- | --- |");
      rs.forEach((r) => L.push(`| ${r.upn} | ${r.state}${r.error ? ` — ${String(r.error).replace(/\|/g, "\\|")}` : ""} |`));
      L.push("");
    }
    return L.join("\n");
  }

  // ---- ⑥ protect: restricted management administrative unit ---------------
  // The groups worth protecting are the ones a policy EXCLUDES: membership of
  // an exclusion group is a Conditional Access bypass, and any tenant-level
  // Groups/User Administrator can quietly add themselves to one. Placing those
  // groups in a restricted management administrative unit
  // (isMemberManagementRestricted, immutable at creation) removes that path:
  // only principals holding a role scoped to THAT administrative unit can
  // modify the members — tenant-wide admins, Global Administrator included,
  // are reduced to read.
  // Candidates are the groups this tool has an opinion about. That used to mean
  // "currently excluded by at least one policy", which had a blind spot with
  // teeth: a baseline exclusion group that no policy references right now — a
  // spare, or one whose policy was retired — could be sitting inside a
  // restricted unit, or frozen inside one, and NOTHING in the app would say so.
  // It was not listed here, so its protection state was unreachable.
  //
  // So: referenced as an exclusion, OR expected by the baseline and named like
  // an exclusion group. The second kind is marked `unused` and never
  // pre-selected — it is here to be SEEN, not to be acted on by default.
  const EXCLUSION_NAME = /-Exclusions?$|-Exclusion-|BreakGlass/i;
  // A break-glass group is the one exception to "exclusion = excluded by a
  // policy": it is INCLUDED by the break-glass policy and excluded everywhere
  // else. The account-only ones (Emergency_Access1/2, BG-…) may be included
  // by a single policy and excluded by none — and they are exactly what the
  // BreakGlass vault exists for, so they are candidates on any reference.
  const BREAKGLASS_NAME = /break-?glass|emergency[_-]?access|\bBG-/i;
  function rmauCandidates(res) {
    return (res ? res.rows : [])
      .filter((r) => r.id)
      .filter((r) => (r.refs?.exclude || []).length
        || (BREAKGLASS_NAME.test(r.name || "") && (r.refs?.include || []).length)
        || (EXCLUSION_NAME.test(r.name || "")
            && (r.template || (r.sources || []).some((x) => x === "template" || x === "catalog"))))
      .map((r) => ({ ...r, unused: !((r.refs?.exclude || []).length || (BREAKGLASS_NAME.test(r.name || "") && (r.refs?.include || []).length)), breakGlass: BREAKGLASS_NAME.test(r.name || "") }))
      .sort((a, b) => (b.refs.exclude.length - a.refs.exclude.length) || String(a.name).localeCompare(String(b.name)));
  }

  // `units` is the list actually written to — each group goes to its own
  // persona unit, so naming a single one would be a report that reads well and
  // describes something that did not happen.
  function rmauReport(meta, au, results, units) {
    const ok = results.filter((r) => r.state === "added").length;
    const list = (units && units.length) ? units : (au && au.id ? [au] : []);
    const byAu = new Map();
    for (const r of results) if (r.state === "added") byAu.set(r.auName, (byAu.get(r.auName) || 0) + 1);
    const L = [`# Restricted management administrative units — ${meta.tenant || "tenant"}`, "",
      meta.generatedBy || "", "",
      `- Administrative units written to: **${byAu.size}** — each exclusion group is filed under its own persona, so a scoped administrator for one persona cannot reach another's exclusions.`,
      ...[...byAu].map(([n, c]) => `  - **${n}** — ${c} group${c === 1 ? "" : "s"}${list.find((u) => u.name === n && u.created) ? " _(created by this run)_" : ""}`),
      `- Restricted management: **yes** (\`isMemberManagementRestricted\`, immutable)`,
      `- Groups protected: **${ok}** · already in one: ${results.filter((r) => r.state === "already").length} · failed: ${results.filter((r) => r.state === "failed").length} · skipped: ${results.filter((r) => r.state === "skipped").length}`,
      ...((meta.scopedAdmins && meta.scopedAdmins.length)
        ? [`- Scoped administrator grants (Groups Administrator, per administrative unit): `
            + meta.scopedAdmins.map((a) => `**${a.upn}**${a.au ? ` → ${a.au}` : ""}${a.ok ? "" : ` — ❌ ${String(a.error || "failed").replace(/\|/g, "\\|")}`}`).join(", ")]
        : []),
      "", "| Group | Excluded on | Administrative unit | Result |", "| --- | --- | --- | --- |"];
    results.forEach((r) => L.push(`| ${r.name} | ${r.excludeCount} polic${r.excludeCount === 1 ? "y" : "ies"} | ${r.auName || "—"} | ${r.state}${r.error ? ` — ${String(r.error).replace(/\|/g, "\\|")}` : ""} |`));
    if (results.some((r) => r.state === "skipped")) {
      L.push("", "> **Skipped groups were not filed anywhere else.** A group whose persona unit is missing, or whose name carries no CA number, is left unprotected rather than placed in whichever unit was nearest — putting an Admins exclusion group into the Global vault would hand the Global vault's administrators control of it.");
    }
    L.push("", "## What changed operationally", "",
      "- Membership of the protected groups can now only be changed by principals holding a role **scoped to the administrative unit each one is in** — tenant-level Groups/User Administrators (and Global Administrator) can read but not modify.",
      "- That includes this tool: ⑤ Import members and any member add against these groups needs the signed-in account to hold an administrative-unit-scoped role.",
      "- The groups themselves (name, policies referencing them) are unaffected — only member management is restricted.");
    return L.join("\n");
  }

  // ---------- migrate: role-assignable -> plain group in a restricted AU ----------
  //
  // WHY. A CA exclusion group was made role-assignable purely for the side
  // effect: only Global Administrator or Privileged Role Administrator can
  // change its members. A restricted management administrative unit does that
  // job better, because it lets you NAME who may manage the group instead of
  // leaving it to whoever holds PRA. It also drops the role-assignable costs:
  // the 500-per-tenant cap, no dynamic membership, and no nesting control.
  //
  // The two must never be combined: a role-assignable group admits only GA/PRA,
  // an RMAU blocks exactly those two, and neither can be assigned at AU scope —
  // so a group with both has nobody who can edit its members.
  //
  // isAssignableToRole is IMMUTABLE, so this is a recreate, not a patch.
  const MIGRATE_SCOPES = ["Group.ReadWrite.All", "RoleManagement.ReadWrite.Directory",
    "AdministrativeUnit.ReadWrite.All", "Policy.ReadWrite.ConditionalAccess"];

  // Does this group CARRY a directory role? If so it is doing more than being a
  // CA exclusion, and a plain group cannot hold a role at all — so it is skipped
  // rather than quietly broken. Read-only; a failure here is reported, never
  // assumed to mean "no roles", because assuming that would migrate it anyway.
  async function heldRoles(groupId) {
    const out = { active: [], eligible: [], ok: true, error: "" };
    try {
      const a = await Graph.gget(`/roleManagement/directory/roleAssignments?$filter=principalId eq '${groupId}'&$expand=roleDefinition($select=displayName)`);
      out.active = ((a && a.value) || []).map((r) => (r.roleDefinition && r.roleDefinition.displayName) || r.roleDefinitionId);
    } catch (e) { out.ok = false; out.error = e.message || String(e); }
    try {
      const b = await Graph.gget(`/roleManagement/directory/roleEligibilitySchedules?$filter=principalId eq '${groupId}'&$expand=roleDefinition($select=displayName)`);
      out.eligible = ((b && b.value) || []).map((r) => (r.roleDefinition && r.roleDefinition.displayName) || r.roleDefinitionId);
    } catch (e) {
      // PIM is licence-gated; "not licensed" is not the same as "failed to
      // read": a P1 tenant answers AadPremiumLicenseRequired ("needs Entra ID
      // P2 or Governance") and cannot hold eligible assignments at all, so
      // the active list above is the whole answer.
      if (!/not licensed|does not have|Insufficient privileges|AadPremiumLicenseRequired|Entra ID P2|Premium P2|Governance license/i.test(e.message || "")) { out.ok = false; out.error = out.error || (e.message || String(e)); }
      else out.pimUnlicensed = true;
    }
    return out;
  }

  // One plan per group. `roles` is a Map(id -> heldRoles result); `protectedIn`
  // a Map(id -> {auName}) for groups already inside a restricted AU.
  function migratePlan(rows, opts = {}) {
    const roles = opts.roles || new Map();
    const protectedIn = opts.protectedIn || new Map();
    const disableNesting = opts.disableNesting !== false;      // default ON
    // Placing the new group in the restricted AU is optional. Skipping it leaves
    // an ordinary group that ⑥ Protect can pick up later — which is the same
    // path any never-role-assignable baseline group takes, so nothing special
    // is needed to finish the job afterwards.
    const toAu = opts.toAu !== false;
    const items = (rows || []).map((row) => {
      const base = { id: row.id, name: row.name, row,
        refs: row.refs || { include: [], exclude: [] },
        memberTotal: row.memberTotal };
      const nRef = base.refs.include.length + base.refs.exclude.length;

      if (!row.id) return { ...base, ok: false, reason: "Not in the tenant yet — create it first." };

      // The archived half of an earlier recreate — "X (migrated 2026-10-27)".
      // Until 33101 this planner did not look at the name, so a run that had
      // FAILED after the create (LeeuwendaalAdvies, 27 Oct: seven groups) was
      // offered for migration AGAIN on the rescan — it would have renamed the
      // archive to "X (migrated …) (migrated …)" and created a permanent plain
      // group literally called "X (migrated …)", while the live X sat there
      // empty. Two answers instead:
      //   * a role-assignable archive whose live counterpart exists as a plain
      //     group is a migration that stopped half-way → FINISH it: no rename,
      //     no create, members + policies + unit from where the run stopped;
      //   * anything else with the suffix is refused with the reason.
      if (ARCHIVE_SUFFIX.test(row.name || "")) {
        const liveName = String(row.name).replace(ARCHIVE_SUFFIX, "").trim();
        // The counterpart is looked up in EVERY row the scan has, not only the
        // ones handed to this plan — a scoped plan (“check only the groups I
        // came with”) would otherwise never see it.
        const live = (opts.allRows || rows || []).find((r) => r !== row && r.id && r.id !== row.id && String(r.name || "").trim().toLowerCase() === liveName.toLowerCase());
        const isMigrated = new RegExp(`\\(${MIGRATED_TAG}\\s+\\d{4}-\\d{2}-\\d{2}\\)\\s*$`, "i").test(row.name);
        if (!row.roleAssignable) return { ...base, ok: false, reason: `“${row.name}” is the archived half of an earlier recreate and already a plain group — nothing to convert. Delete it from 🧹 Archived groups once nothing points at it.` };
        if (isMigrated && live && !live.roleAssignable) {
          const r = roles.get(row.id);
          if (r && !r.ok) return { ...base, ok: false, reason: `Could not check whether this archived group holds a directory role (${r.error}). Skipped rather than risk breaking a role assignment.` };
          if (r && (r.active.length || r.eligible.length)) return { ...base, ok: false, reason: `This archived group holds a directory role (${[...new Set([...r.active, ...r.eligible])].join(", ")}). Deal with the role first.` };
          const liveRefs = live.refs || { include: [], exclude: [] };
          return { ...base, ok: true, resume: true, name: liveName, archiveName: row.name, newId: live.id, disableNesting: false, toAu, nRef,
            steps: [
              { key: "resume",  text: `Finish the migration that stopped after the create: “${row.name}” still holds the members and the policies, the plain “${liveName}” (${live.id}) already exists${liveRefs.include.length + liveRefs.exclude.length ? ` and is already on ${liveRefs.include.length + liveRefs.exclude.length} polic${liveRefs.include.length + liveRefs.exclude.length === 1 ? "y" : "ies"}` : ""} — nothing is renamed or created again` },
              { key: "members", text: row.memberTotal != null
                  ? `Copy ${row.memberTotal} member${row.memberTotal === 1 ? "" : "s"} across — members already there are left as they are; the archived group keeps its own copy`
                  : `Copy the members across (count unknown — the read failed) — the archived group keeps its own copy` },
              ...(base.refs.include.length ? [{ key: "addInc", text: `Add “${liveName}” to the INCLUDE of ${base.refs.include.length} polic${base.refs.include.length === 1 ? "y" : "ies"}` }] : []),
              ...(base.refs.exclude.length ? [{ key: "addExc", text: `Add “${liveName}” to the EXCLUDE of ${base.refs.exclude.length} polic${base.refs.exclude.length === 1 ? "y" : "ies"}` }] : []),
              ...(base.refs.include.length ? [{ key: "delInc", text: `Remove the archived group from those ${base.refs.include.length} include assignment${base.refs.include.length === 1 ? "" : "s"}` }] : []),
              ...(base.refs.exclude.length ? [{ key: "delExc", text: `Remove the archived group from those ${base.refs.exclude.length} exclude assignment${base.refs.exclude.length === 1 ? "" : "s"}` }] : []),
              ...(toAu ? [{ key: "rmau", text: `Add “${liveName}” to the restricted AU${opts.rmauName ? ` “${opts.rmauName}”` : ""} — last, so the member copy is still possible` }]
                       : [{ key: "noAu", text: `Leave it outside the restricted AU for now — add it later from ⑥ Protect` }]),
            ] };
        }
        return { ...base, ok: false, reason: `“${row.name}” is the archived half of an earlier recreate, not the live group${live ? ` — and the live “${liveName}” is role-assignable itself, so migrate that one` : ` — and no live “${liveName}” exists`}. Migrating this one would create a permanent group called “${row.name}” and stack a second suffix on this one. ${live ? "" : "Rename it back by hand if it is the group you meant to keep, then migrate it."}`.trim() };
      }

      if (!row.roleAssignable) return { ...base, ok: false, reason: "Already a plain group — nothing to convert. Use ⑥ Protect to place it in a restricted AU." };
      if (protectedIn.has(row.id)) return { ...base, ok: false, reason: `Already inside the restricted AU “${protectedIn.get(row.id).auName}” — its members cannot be read or moved from here.` };

      const r = roles.get(row.id);
      if (r && !r.ok) return { ...base, ok: false, reason: `Could not check whether this group holds a directory role (${r.error}). Skipped rather than risk breaking a role assignment.` };
      if (r && (r.active.length || r.eligible.length)) {
        const names = [...new Set([...r.active, ...r.eligible])].join(", ");
        return { ...base, ok: false,
          reason: `This group holds a directory role (${names}). A plain group cannot carry a role, so migrating it would break that assignment. Deal with the role first.` };
      }

      const archiveName = migratedName(row.name);
      return { ...base, ok: true, archiveName, disableNesting,
        // The order IS the safety property. Members must move while the new
        // group is still ordinary; once it is inside the restricted AU only an
        // AU-scoped role could add them. And the new group is added to every
        // policy BEFORE the old one is removed, so no policy is ever left
        // without either — an exclusion that briefly vanishes is an outage.
        steps: [
          { key: "rename",  text: `Rename “${row.name}” to “${archiveName}” — kept as the rollback` },
          { key: "create",  text: `Create “${row.name}” as a plain security group${disableNesting ? ", nesting disabled" : ""}` },
          { key: "members", text: row.memberTotal != null
              ? `Copy ${row.memberTotal} member${row.memberTotal === 1 ? "" : "s"} across — the archived group keeps its own copy`
              : `Copy the members across (count unknown — the read failed) — the archived group keeps its own copy` },
          ...(base.refs.include.length ? [{ key: "addInc", text: `Add the new group to the INCLUDE of ${base.refs.include.length} polic${base.refs.include.length === 1 ? "y" : "ies"}` }] : []),
          ...(base.refs.exclude.length ? [{ key: "addExc", text: `Add the new group to the EXCLUDE of ${base.refs.exclude.length} polic${base.refs.exclude.length === 1 ? "y" : "ies"}` }] : []),
          ...(base.refs.include.length ? [{ key: "delInc", text: `Remove the archived group from those ${base.refs.include.length} include assignment${base.refs.include.length === 1 ? "" : "s"}` }] : []),
          ...(base.refs.exclude.length ? [{ key: "delExc", text: `Remove the archived group from those ${base.refs.exclude.length} exclude assignment${base.refs.exclude.length === 1 ? "" : "s"}` }] : []),
          ...(toAu ? [{ key: "rmau", text: `Add the new group to the restricted AU${opts.rmauName ? ` “${opts.rmauName}”` : ""} — last, so the member copy is still possible` }]
                   : [{ key: "noAu", text: `Leave it outside the restricted AU for now — add it later from ⑥ Protect` }]),
        ],
        toAu,
        nRef,
      };
    });
    return {
      items,
      eligible: items.filter((x) => x.ok),
      skipped: items.filter((x) => !x.ok),
      disableNesting, toAu,
    };
  }

  // ---- e12: rename a legacy name to the baseline's own -------------------
  // Joey Verlinden's example include group APP_Microsoft365_E5 becomes
  // CAB-SEC-U-Persona-Internals in a tenant imported before e12. A RENAME:
  // the object id, the members and every policy reference stay as they are.
  // Offered only for a group that is actually the internals group here —
  // included by the Joey CA200–CA210 policies, or stated as the internals
  // group in this tenant's group → persona mapping (opts.configured). The
  // membership type is never changed by this: when the group is assigned and
  // the baseline's group is dynamic, the preview says so as a separate,
  // MANUAL step (convert to dynamic, which drops whoever the rule does not
  // match) — it is not part of the run.
  function legacyRenamePlan(rows, opts = {}) {
    const cat = opts.cat || activeCat();
    const pairs = legacyPairs(cat);
    const all = rows || [];
    const isInt = (n) => { try { return !!(cat && cat.isInternalsPolicy && cat.isInternalsPolicy(n)); } catch { return false; } };
    const tplOf = (name) => { try { return ((cat && typeof cat.templates === "function" ? cat.templates() : []) || []).find((t) => String(t.displayName).toLowerCase() === String(name).toLowerCase()) || null; } catch { return null; } };
    const items = [];
    for (const lp of pairs) {
      for (const r of all.filter((x) => String(x.name || "").toLowerCase() === String(lp.from).toLowerCase())) {
        const refs = r.refs || { include: [], exclude: [] };
        const base = { id: r.id, name: r.name, to: lp.to, row: r, refs };
        if (!r.id) { items.push({ ...base, ok: false, reason: "Not in the tenant." }); continue; }
        const intRefs = refs.include.filter((p) => isInt(p.name));
        const configured = typeof opts.configured === "function" ? !!opts.configured(r) : false;
        if (!intRefs.length && !configured) {
          items.push({ ...base, ok: false, reason: `No Joey CA200–CA210 policy includes it and it is not the internals group in this tenant's group mapping — left alone. Rename it by hand if it is.` });
          continue;
        }
        const clash = all.find((x) => x.id && x.id !== r.id && String(x.name || "").toLowerCase() === String(lp.to).toLowerCase());
        if (clash) { items.push({ ...base, ok: false, reason: `“${lp.to}” already exists (${clash.id}) — two groups cannot share the name. Move the policies to it with 🎯 Assign instead.` }); continue; }
        if (r.roleAssignable) { items.push({ ...base, ok: false, reason: "Role-assignable — migrate it off role-assignable first (⑦ Migrate, above), then rename." }); continue; }
        const tpl = tplOf(lp.to);
        const wantDynamic = !!(tpl && tpl.dynamic && tpl.membershipRule);
        const steps = [
          { key: "rename", text: `Rename “${r.name}” to “${lp.to}” — same object id, same members; the ${refs.include.length + refs.exclude.length} polic${refs.include.length + refs.exclude.length === 1 ? "y" : "ies"} naming it keep pointing at it` },
          { key: "verify", text: "Read the group back: the new name, the same id" },
        ];
        const manual = [];
        if (wantDynamic && !r.dynamic) {
          manual.push({ key: "dynamic", manual: true,
            text: `MANUAL — membership type: “${r.name}” is an ASSIGNED group, the baseline's “${lp.to}” is DYNAMIC (${tpl.membershipRule}). Not changed by this run. Converting it (👥 CA groups → the group's convert-to-dynamic) replaces the ${r.memberTotal != null ? `${r.memberTotal} ` : ""}hand-picked members with whoever the rule matches — CA200–CA210 then reach every user with Entra ID P1 enabled, service accounts with that licence included. Check that first.` });
        }
        items.push({ ...base, ok: true, steps, manual, wantDynamic, internalsRefs: intRefs.map((p) => p.name), configured });
      }
    }
    return { items, eligible: items.filter((x) => x.ok), skipped: items.filter((x) => !x.ok) };
  }

  // Runs ONE planned rename. io: { patch(url, body), get(url) } — Graph in the
  // app, a fake in the tests. Only displayName is written; mailNickname,
  // membership type and members are not touched.
  async function runLegacyRename(item, io) {
    const out = { id: item.id, from: item.name, to: item.to, ok: false, error: null, verified: false };
    try {
      await io.patch(`/groups/${item.id}`, { displayName: item.to });
      const back = await io.get(`/groups/${item.id}?$select=id,displayName,groupTypes`);
      out.verified = !!(back && back.id === item.id && String(back.displayName) === item.to);
      out.ok = out.verified;
      if (!out.ok) out.error = `read back as “${back && back.displayName}” (${back && back.id}) — check the group`;
    } catch (e) { out.error = e.message || String(e); }
    return out;
  }

  function legacyRenameReport(plan, results, meta = {}) {
    const L = [`# Rename: legacy group names → the baseline's`, "",
      `**Tenant:** ${meta.tenant || "—"}  `, `**Generated by:** ${meta.build || ""}  `,
      `**When:** ${new Date().toISOString().slice(0, 16).replace("T", " ")}`, "",
      "A rename keeps the object id and the members, so every policy that names the group keeps pointing at it.", "",
      "| Group | Renamed to | Outcome |", "| --- | --- | --- |"];
    for (const r of results || []) L.push(`| ${r.from} | ${r.to} | ${r.ok ? "renamed, verified" : `FAILED — ${String(r.error || "").replace(/\|/g, "\\|")}`} |`);
    const man = ((plan && plan.eligible) || []).filter((x) => (x.manual || []).length);
    if (man.length) { L.push("", "## Manual — not done by this run", ""); for (const x of man) for (const m of x.manual) L.push(`- **${x.to}**: ${m.text}`); }
    const sk = (plan && plan.skipped) || [];
    if (sk.length) { L.push("", "## Not renamed", ""); for (const x of sk) L.push(`- **${x.name}** — ${x.reason}`); }
    return L.join("\n");
  }

  // ---- e13: exclusions the baseline ADDS to its repository's policies -----
  // Joey Verlinden in ENCA (Mihai 9 Nov, 33204): CA200–CA210 also exclude
  // CA-ServiceAccounts, so the licensed service accounts the dynamic internals
  // group takes in are not hit by the internals' MFA and risk policies (his
  // CA300 block covers them). A tenant imported before 33204 has CA200–CA210
  // without it; this plans the add — preview first, one policy write each.
  //   policies: what CaGroups.scan reads ({ id, name|displayName, raw? })
  //   rows:     the scan's rows (the group is found there by name, with id)
  // Pure over its input; the run is runAddedExclusion.
  function addedExclusionPlan(policies, rows, opts = {}) {
    const cat = opts.cat || activeCat();
    const items = [];
    if (!cat || typeof cat.addedExcludesFor !== "function") return { items, eligible: [], skipped: [], done: [], warnings: [] };
    const lc = (x) => String(x || "").trim().toLowerCase();
    const rowOf = (name) => (rows || []).find((r) => r.id && lc(r.name) === lc(name)) || null;
    const groupsSeen = new Map();
    for (const p of policies || []) {
      const name = p.name || p.displayName || (p.raw && p.raw.displayName) || "";
      let want = [];
      try { want = cat.addedExcludesFor(name) || []; } catch { want = []; }
      if (!want.length) continue;
      const u = ((p.raw || p).conditions || {}).users || {};
      const exc = (u.excludeGroups || []).map(lc), inc = (u.includeGroups || []).map(lc);
      const state = (p.raw || p).state || p.state || "";
      for (const gn of want) {
        const r = rowOf(gn);
        const base = { policyId: p.id, policy: name, group: gn, groupId: r ? r.id : null, state };
        if (r) groupsSeen.set(lc(gn), r);
        if (!r) { items.push({ ...base, ok: false, reason: `“${gn}” is not in this tenant — create it first (② Create), fill it with the service accounts, then rescan.` }); continue; }
        if (exc.includes(lc(r.id))) { items.push({ ...base, ok: false, done: true, reason: "Already excluded." }); continue; }
        if (inc.includes(lc(r.id))) { items.push({ ...base, ok: false, reason: `“${gn}” is INCLUDED by this policy — excluding it as well would take it out again. Left alone; check the policy by hand.` }); continue; }
        items.push({ ...base, ok: true,
          steps: [
            { key: "add", text: `Add “${gn}” to the EXCLUDE of ${name} — the include, the other exclusions, conditions, controls and the state (${state || "as it is"}) stay` },
            { key: "verify", text: "Read the policy back: the group is in its exclusions" },
          ] });
      }
    }
    // impact: who leaves these policies, and what still covers them
    const warnings = [];
    for (const [, r] of groupsSeen) {
      const covering = ((r.refs && r.refs.include) || []).map((x) => x.name);
      if (r.memberTotal === 0) warnings.push(`“${r.name}” has no members yet — the exclusion changes nothing until the service accounts are in it.`);
      if (!covering.length) warnings.push(`No policy in this tenant INCLUDES “${r.name}” — the service-account policies (his CA300 MFA, CA301 trusted locations) are not there, so the accounts in it would be left without any MFA policy. Import CA300–CA301 first.`);
      else warnings.push(`The accounts in “${r.name}”${r.memberTotal != null ? ` (${r.memberTotal})` : ""} stay covered by ${covering.join(", ")}.`);
    }
    return { items, eligible: items.filter((x) => x.ok), skipped: items.filter((x) => !x.ok && !x.done), done: items.filter((x) => x.done), warnings };
  }

  // Runs ONE planned add. io: { add(policyId, groupId) -> { ok, changed, error },
  // get(url) } — Assign.apply (action 3, add to EXCLUDE) and Graph in the app,
  // a fake in the tests. Recovery: 🎯 Assign → remove from EXCLUDE.
  async function runAddedExclusion(item, io) {
    const out = { policyId: item.policyId, policy: item.policy, group: item.group, groupId: item.groupId, ok: false, changed: false, verified: false, error: null };
    try {
      const r = (await io.add(item.policyId, item.groupId)) || {};
      if (r.ok === false) throw new Error(r.error || "the write failed");
      out.changed = r.changed !== false;
      const back = await io.get(`/identity/conditionalAccess/policies/${item.policyId}`);
      const ex = (((back || {}).conditions || {}).users || {}).excludeGroups || [];
      out.verified = ex.map((x) => String(x).toLowerCase()).includes(String(item.groupId).toLowerCase());
      out.ok = out.verified;
      if (!out.ok) out.error = "read back without the group in its exclusions — check the policy";
    } catch (e) { out.error = e.message || String(e); }
    return out;
  }

  function addedExclusionReport(plan, results, meta = {}) {
    const L = [`# Add: exclusions the baseline adds to its repository's policies`, "",
      `**Tenant:** ${meta.tenant || "—"}  `, `**Generated by:** ${meta.build || ""}  `,
      `**When:** ${new Date().toISOString().slice(0, 16).replace("T", " ")}`, "",
      "Each policy keeps its include, its other exclusions, its conditions, controls and state; only the group below is added to its exclusions. To undo: 🎯 Assign → remove the group from EXCLUDE on the same policies.", "",
      "| Policy | Group added to EXCLUDE | Outcome |", "| --- | --- | --- |"];
    for (const r of results || []) L.push(`| ${String(r.policy).replace(/\|/g, "\\|")} | ${r.group} | ${r.ok ? (r.changed ? "added, verified" : "already there, verified") : `FAILED — ${String(r.error || "").replace(/\|/g, "\\|")}`} |`);
    const w = (plan && plan.warnings) || [];
    if (w.length) { L.push("", "## Impact", ""); for (const x of w) L.push(`- ${x}`); }
    const sk = (plan && plan.skipped) || [];
    if (sk.length) { L.push("", "## Not changed", ""); for (const x of sk) L.push(`- **${x.policy}** — ${x.reason}`); }
    return L.join("\n");
  }

  function migrateReport(plan, results, meta = {}) {
    const L = [`# Migration: role-assignable → restricted administrative unit`, "",
      `**Tenant:** ${meta.tenant || "—"}  `,
      `**Restricted AU:** ${meta.auName || "—"}  `,
      `**Generated by:** ${meta.build || ""}  `,
      `**When:** ${new Date().toISOString().slice(0, 16).replace("T", " ")}`, "",
      `Role-assignable groups were used to keep CA exclusion membership out of reach of tenant-wide group administrators. A restricted management administrative unit does that and lets you name who may manage them. The two cannot be combined: a role-assignable group admits only Global Administrator or Privileged Role Administrator, and a restricted AU blocks exactly those two.`, ""];
    L.push(`## Result`, "");
    const okRows = (results || []).filter((r) => r.ok), failedRows = (results || []).filter((r) => !r.ok);
    L.push(`**${okRows.length} migrated** · **${failedRows.length} failed**${(results || []).some((r) => r.stopped) ? ` (${(results || []).filter((r) => r.stopped).length} not reached — stopped)` : ""}`, "");
    // Nesting is the one property the role-assignable flag gave for free, so
    // the report says per group whether the new one has it — as verified by
    // the create, never as requested.
    const nestOf = (r) => !r.newId ? "—" : r.nesting === "disabled" ? "disabled" : r.nesting === "unsupported" ? "not available in this tenant" : r.nesting === "failed" ? `ALLOWED — ${r.nestingError || "could not be set"}` : r.nesting === "n/a" ? "allowed (not requested)" : r.nesting === "kept" ? "as it was (finished an earlier run)" : "not confirmed";
    const cell = (s) => String(s == null ? "" : s).replace(/\|/g, "\\|").replace(/\r?\n/g, " ");
    const stepLabel = (r) => ((r.steps || []).find((s) => s.k === r.failedAt) || {}).label || r.failedAt || "";
    // A failed row says WHERE it failed in the table itself; the reason and
    // the state of the tenant follow in their own section. The report used
    // to print a bare FAILED and nothing else — a reader could not tell a
    // permission problem from a replication hiccup, nor that the archived
    // original was still the live group (27 Oct 2026, seven rows).
    L.push(`| Group | Outcome | New id | Members | Policies | Nesting |`, `| --- | --- | --- | ---: | ---: | --- |`);
    for (const r of (results || [])) {
      const mem = r.membersMoved != null && r.memberTotal != null ? `${r.membersMoved}/${r.memberTotal}` : (r.membersMoved != null ? String(r.membersMoved) : "—");
      const outcome = r.ok ? (r.resumed ? "finished (earlier run)" : "migrated") : r.stopped ? "not reached (stopped)" : `FAILED at: ${cell(stepLabel(r))}`;
      L.push(`| ${cell(r.name)} | ${outcome} | ${r.newId || "—"} | ${mem} | ${r.refsMoved != null ? r.refsMoved : "—"} | ${cell(nestOf(r))} |`);
    }
    L.push("");
    const failedReal = failedRows.filter((r) => !r.stopped);
    if (failedReal.length) {
      const MARK = { done: "✓", undone: "↩", partial: "⚠", failed: "✗", skipped: "•" };
      L.push(`## Failed (${failedReal.length})`, "",
        `For every group below the archived \`(${MIGRATED_TAG} …)\` original is **still the live group**: it holds the members and every policy still names it, so nobody is uncovered. **Do not delete it and do not take it out of its policies.** To finish: ⟳ Rescan, then run ⑦ Migrate again — the archived group is offered as “finish an earlier run” and the run picks up at the member copy. To undo instead: delete the new (empty) group and rename the original back.`, "");
      for (const r of failedReal) {
        L.push(`### ${cell(r.name)}`, "",
          `- **Failed at:** ${cell(stepLabel(r))} — ${cell(r.error || "no reason recorded")}`,
          `- **Where things stand:** ${cell(r.state || "")}`,
          ...(r.archiveName ? [`- **Archived original:** \`${cell(r.archiveName)}\`${r.oldId ? ` (${r.oldId})` : ""}`] : []),
          ...(r.newId ? [`- **New group:** \`${cell(r.name)}\` (${r.newId})${r.membersMoved != null ? ` — ${r.membersMoved}${r.memberTotal != null ? ` of ${r.memberTotal}` : ""} member${r.membersMoved === 1 ? "" : "s"} copied` : ""}`] : []),
          ...((r.membersFailed || []).length ? [`- **Members that did not copy:** ${r.membersFailed.slice(0, 10).map((f) => `${cell(f.name)} (${cell(f.error)})`).join("; ")}${r.membersFailed.length > 10 ? ` … and ${r.membersFailed.length - 10} more` : ""}`] : []),
          ...((r.steps || []).length ? [`- **Steps:** ${r.steps.map((s) => `${MARK[s.s] || "•"} ${cell(s.label)}${s.note ? ` (${cell(s.note)})` : ""}`).join(" · ")}`] : []),
          "");
      }
    }
    const nestOpen = (results || []).filter((r) => r.ok && r.newId && r.nesting !== "disabled");
    if (nestOpen.length) {
      L.push(nestOpen.some((r) => r.nesting === "unsupported")
        ? `_Nesting could not be disabled here: this directory does not recognise the disableNesting property yet. Nesting stays in sight instead — the groups list reads every group's nested groups on each scan, and a nested group inside an exclusion is Needs attention._`
        : `_${nestOpen.length} new group${nestOpen.length === 1 ? " allows" : "s allow"} nesting — **CA groups → the group's Protection tab → 🚫 Disable nesting** finishes the job once you are ready._`, "");
    }
    const skipped = (plan && plan.skipped) || [];
    if (skipped.length) {
      L.push(`## Not migrated (${skipped.length})`, "");
      for (const s of skipped) L.push(`- **${s.name}** — ${s.reason}`);
      L.push("");
    }
    L.push(`## What to do next`, "");
    let n = 0;
    if (failedReal.length) L.push(`${++n}. **Finish or undo the ${failedReal.length} failed group${failedReal.length === 1 ? "" : "s"} first** (see Failed above). Until then their archived originals are live and must stay exactly as they are.`);
    if (okRows.length) L.push(`${++n}. Check the members of each new group against the archived one before deleting anything.`);
    const outside = okRows.filter((r) => !r.inAu);
    if (outside.length) {
      L.push(`${++n}. **${outside.length} group${outside.length === 1 ? " is" : "s are"} not in the restricted AU yet** — ${outside.map((r) => r.name).join(", ")}. They are ordinary groups now, so **CA groups → ⑥ Protect** can place them whenever you are ready.`);
    } else if (okRows.length) {
      L.push(`${++n}. Grant a **scoped administrator** on the restricted AU if you have not — otherwise nobody can manage these members.`);
    }
    if (okRows.length) L.push(`${++n}. Delete the archived \`(${MIGRATED_TAG} …)\` groups **of the migrated rows only** from **CA groups → 🧹 Archived groups** once satisfied. They are your rollback until then.${failedReal.length ? ` The dialog does not tick a group a policy still names, and the failed rows' originals are exactly those — leave them unticked.` : ""}`);
    L.push("");
    L.push(okRows.length
      ? `_The archived groups of the migrated rows keep their members and remain role-assignable; they simply no longer appear in any Conditional Access policy._`
      : `_Nothing was migrated: every archived group is still the live one, still role-assignable, still in its policies._`);
    return L.join("\n");
  }

  return {
    STATUS, MEMBER_CAP, scan, loadMembers, matrix, creatable, missingNoTemplate, otherBaseline, activeCatalogs,
    renderSummary, chips, renderTable, renderMatrix, renderNesting, policyMatrix, renderPolicyMatrix, toMd, filtered,
    NESTING, NEST_WRITE_SCOPES, nestingState, nestingPlan, nestingReport, adminList,
    NESTING_GA, NEST_V1, nestingUnsupported, nestingSupported, noteNestingUnsupported, NESTING_UNSUPPORTED_TEXT,
    ARCHIVE_SUFFIX, findArchived,
    catalogGroupNames, templateNames, knownNames, eAdminTargets, policyRefs, convertPlan, runConvert,
    MIGRATE_SCOPES, heldRoles, migratePlan, migrateReport, migratedName,
    legacyRenamePlan, runLegacyRename, legacyRenameReport,
    addedExclusionPlan, runAddedExclusion, addedExclusionReport,
    csvParse, csvDetect, csvPersonas, csvUsers, csvSuggest, csvReport,
    rmauCandidates, rmauReport,
  };
})();
