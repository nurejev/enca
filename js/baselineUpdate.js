// ======================================================================
// 🔄 Update tenant from baseline (beta 34002) — SMB Basic.
//
// Pjotr, 8 Dec: "in the baseline view, add a update tenant from baseline
// for smb". 📥 Import CREATES: a missing policy, or a new version next to
// the old one (match & replace), which is then switched Off and left for
// 🧹 housekeeping. This UPDATES IN PLACE: the SMB policy the tenant already
// runs is brought to the catalog's definition, keeping its id, its state
// and its history, so nothing is left behind to clean up.
//
// TWO STEPS, AND ONLY THE SECOND ONE WRITES.
//   preview()  reads the tenant (groups, named locations, authentication
//              strengths, by name) and works out, per policy, the exact
//              PATCH it would send. Nothing is created and nothing is
//              written: a dependency the tenant lacks is listed as "will be
//              created" and stands in the diff under that name.
//   apply()    runs only on the policies ticked under that preview, after
//              the explicit confirm on the screen. It creates the missing
//              dependencies through Importer.ensureDependencies (the import's
//              own pass), re-reads each policy, refuses one that changed in
//              the tenant since the preview, and PATCHes the sections that
//              differ, whole, then reads the policy back.
//
// WHAT THE UPDATE TAKES FROM THE CATALOG, AND WHAT IT KEEPS. The same rule
// as 📥 Import's match & replace, through the same function
// (Importer.buildPolicyPayload with matchFrom): the name (and so the
// version), the resources, the conditions, the grant and the session
// controls come from the catalog; the USER ASSIGNMENT stays the tenant's —
// its includes, and every exclusion it holds — with the catalog's own
// exclusion groups and excluded roles added to it. An update never takes an
// exclusion away (that is how a break-glass account gets locked out) and
// never moves a policy off the group 🚀 Trial put it on. The state is never
// sent: an Off policy stays Off, a Report-only one stays Report-only.
//
// WHICH POLICIES. Every SMB row the tenant holds at the catalog's version or
// below. Never one that is NEWER than the catalog (that would be a
// rollback), never a clash (another baseline's policy on that number), and
// never a missing one: creating is 📥 Import's job, and the preview says so.
// ======================================================================
const BaselineUpdate = (() => {
  const SECTIONS = ["displayName", "conditions", "grantControls", "sessionControls"];
  const TOUCH = new Set(["ok", "outdated", "unversioned"]);
  const NEW = "enca-new:";   // a dependency the preview did not find: never written
  const lower = (s) => String(s || "").toLowerCase();
  const isGuid = (s) => /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(String(s || ""));
  const caNum = (n) => { const m = /CA(\d{3,4})/i.exec(String(n || "")); return m ? +m[1] : null; };
  const json = (o) => JSON.stringify(o ?? null);
  const clone = (o) => (o == null ? o : JSON.parse(JSON.stringify(o)));
  const pause = (ms) => new Promise((r) => setTimeout(r, ms));
  // the directory sync roles SMB Basic leaves out (js/baselineSmbData.js SYNC_ROLES)
  const SYNC_ROLES = [
    { id: "d29b2b05-8046-44ba-8758-1e26182fcf32", name: "Directory Synchronization Accounts" },
    { id: "a92aed5d-d78a-4d16-b381-09adb37eb3b0", name: "On Premises Directory Sync Account" },
  ];

  // the same normal form 🧱 Builder diffs on: sorted arrays, no OData, no
  // empty lists, a strength compared on its id alone
  const canon = (o) => (typeof Builder !== "undefined" && Builder.canon ? Builder.canon(o) : localCanon(o));
  function localCanon(o) {
    if (o === null || o === undefined) return null;
    if (Array.isArray(o)) return o.map(localCanon).sort((a, b) => JSON.stringify(a).localeCompare(JSON.stringify(b)));
    if (typeof o === "object") {
      const ref = "id" in o, out = {};
      Object.keys(o).sort().forEach((k) => {
        if (/@odata\./.test(k) || /^(createdDateTime|modifiedDateTime|policyType|requirementsSatisfied|allowedCombinations|combinationConfigurations)$/.test(k) || (ref && /^(displayName|description)$/.test(k))) return;
        const v = localCanon(o[k]); if (v === null || (Array.isArray(v) && !v.length)) return; out[k] = v;
      });
      return out;
    }
    return o;
  }

  // ---- which rows ---------------------------------------------------------
  function candidates(res) {
    const take = [], skipped = [], missing = [];
    for (const r of (res && res.rows) || []) {
      if (!r.baseline) continue;   // not a catalog policy: never this tool's to touch
      if (r.status === "missing") { missing.push(r.baseline.name); continue; }
      if (!r.tenant) continue;
      if (TOUCH.has(r.status)) { take.push(r); continue; }
      skipped.push({ name: r.tenant.name, num: r.num,
        why: r.status === "ahead" ? `newer than the catalog (${r.baseline.version ? "v" + r.baseline.version : "no version"}): left as it is, an update never rolls a policy back`
          : r.status === "conflict" ? "its name says it is another baseline's policy on this CA number: left alone"
          : `status ${r.status}: left alone` });
    }
    return { take, skipped, missing };
  }

  // ---- the catalog policy, as the import prepares it ----------------------
  function prepared(cat) {
    if (!cat || typeof cat.bundle !== "function") throw new Error(`${(cat && cat.label) || "This baseline"} carries no copy of its policies to update from`);
    return Importer.prepareBundle(cat.bundle());
  }
  function catalogRaw(bundle, row) {
    const exact = bundle.policies.find((p) => lower(p.displayName) === lower(row.baseline.name));
    return exact || bundle.policies.find((p) => caNum(p.displayName) === row.num) || null;
  }

  // ---- READ-ONLY dependency maps for the preview --------------------------
  // The shape Importer.buildPolicyPayload reads (maps.group/loc/strength),
  // filled from what the tenant HAS, by name. What it lacks maps to a
  // stand-in that names it; the stand-in is never sent anywhere, because
  // apply() rebuilds every body on the maps ensureDependencies returns.
  async function readMaps(bundle, opts = {}) {
    const G = opts.Graph || (typeof Graph !== "undefined" ? Graph : null);
    const maps = { group: {}, loc: {}, strength: {}, ctx: {}, tou: {}, ph: {}, groupFailed: {}, groupNames: {}, directory: null };
    const names = new Map();           // id (or stand-in) → display name
    const toCreate = [], readErrors = [];
    const mark = (kind, name) => { const v = `${NEW}${kind}:${name}`; names.set(v, `${name} (will be created)`); toCreate.push({ kind, name }); return v; };
    for (const g of bundle.groups || []) {
      maps.groupNames[g.id] = g.displayName;
      if (opts.demo) { const v = `demo-group:${g.displayName}`; maps.group[g.id] = v; names.set(v, g.displayName); continue; }
      try {
        const hit = await G.ggetAll(`/groups?$filter=displayName eq '${String(g.displayName).replace(/'/g, "''")}'&$select=id,displayName`);
        const same = (hit || []).filter((x) => lower(x.displayName) === lower(g.displayName));
        if (same.length) { maps.group[g.id] = same[0].id; names.set(same[0].id, same[0].displayName); }
        else maps.group[g.id] = mark("group", g.displayName);
      } catch (e) { readErrors.push(`group ${g.displayName}: ${e.message || e}`); maps.group[g.id] = mark("group", g.displayName); }
    }
    const CN = Importer.COMPLIANT_NETWORK_ID;
    names.set(CN, "All Compliant Network locations");
    if ((bundle.namedLocations || []).length) {
      let have = [];
      if (!opts.demo) { try { have = await G.ggetAll("/identity/conditionalAccess/namedLocations"); } catch (e) { readErrors.push(`named locations: ${e.message || e}`); } }
      for (const l of have) names.set(l.id, l.displayName);
      for (const l of bundle.namedLocations) {
        if (lower(l.id) === CN || /compliantNetwork/i.test(l["@odata.type"] || "")) { maps.loc[l.id] = CN; continue; }
        const f = have.find((x) => x.displayName === l.displayName);
        if (f) maps.loc[l.id] = f.id;
        else if (opts.demo) { maps.loc[l.id] = `demo-location:${l.displayName}`; names.set(maps.loc[l.id], l.displayName); }
        else maps.loc[l.id] = mark("named location", l.displayName);
      }
    }
    if ((bundle.authStrengths || []).length) {
      let have = [];
      if (!opts.demo) { try { have = await G.ggetAll("/policies/authenticationStrengthPolicies"); } catch (e) { readErrors.push(`authentication strengths: ${e.message || e}`); } }
      for (const s of have) names.set(s.id, s.displayName);
      for (const s of bundle.authStrengths) {
        names.set(s.id, s.displayName);
        if (s.policyType === "builtIn") { maps.strength[s.id] = s.id; continue; }
        const f = have.find((x) => x.displayName === s.displayName || x.id === s.id)
          || have.find((x) => lower(x.policyType) !== "builtin" && Importer.sameCombinations(x.allowedCombinations, s.allowedCombinations));
        if (f) maps.strength[s.id] = f.id;
        else if (opts.demo) { maps.strength[s.id] = `demo-strength:${s.displayName}`; names.set(maps.strength[s.id], s.displayName); }
        else maps.strength[s.id] = mark("authentication strength", s.displayName);
      }
    }
    for (const r of [...(opts.roles || []), ...SYNC_ROLES]) names.set(r.id, `${r.name} (role)`);
    return { maps, names, toCreate, readErrors };
  }

  // ---- the PATCH ----------------------------------------------------------
  // What the policy becomes: the catalog's definition with the tenant's
  // assignment and state (match & replace's rule, see the header).
  function target(catRaw, tenantRaw, maps, warnings) {
    return Importer.buildPolicyPayload(catRaw, maps, null, warnings, false, tenantRaw);
  }
  // A PATCH that leaves a property out leaves it IN PLACE. So inside a
  // section that is sent, everything the tenant holds and the catalog does
  // not is sent emptied: a list as [], an object as null.
  function emptyMissing(after, before) {
    if (!before || typeof before !== "object" || Array.isArray(before)) return after;
    const out = after && typeof after === "object" && !Array.isArray(after) ? { ...after } : {};
    for (const [k, v] of Object.entries(before)) {
      if (k.includes("@odata")) continue;
      const a = out[k];
      if (a === undefined || a === null) {
        if (Array.isArray(v) && v.length) out[k] = [];
        else if (v && typeof v === "object") out[k] = null;
      } else if (v && typeof v === "object" && !Array.isArray(v) && a && typeof a === "object" && !Array.isArray(a)) {
        out[k] = emptyMissing(a, v);
      }
    }
    return out;
  }
  function patchBody(tenantRaw, payload) {
    const body = {};
    for (const k of SECTIONS) {
      const a = payload[k], b = tenantRaw[k];
      if (k === "displayName") { if (a && a !== b) body.displayName = a; continue; }
      if (json(canon(a)) === json(canon(b))) continue;
      if (a == null) { body[k] = null; continue; }
      body[k] = emptyMissing(clone(a), b);
      // taking a strength off needs an explicit null (js/builder.js patchBody)
      if (k === "grantControls" && !a.authenticationStrength && b && b.authenticationStrength) body.grantControls.authenticationStrength = null;
    }
    return body;
  }

  // ---- the changes, in words ----------------------------------------------
  const LABEL = { displayName: "Name", conditions: "Conditions", grantControls: "Grant", sessionControls: "Session" };
  function flatten(o, path, out) {
    if (o === null || o === undefined) return out;
    if (Array.isArray(o)) { out.set(path, o); return out; }
    if (typeof o === "object") { for (const [k, v] of Object.entries(o)) flatten(v, path ? `${path}.${k}` : k, out); return out; }
    out.set(path, o);
    return out;
  }
  const show = (v, nameOf) => {
    if (Array.isArray(v)) return v.map((x) => show(x, nameOf)).join(", ") || "none";
    if (v && typeof v === "object") return JSON.stringify(v);
    return nameOf(v);
  };
  function changes(tenantRaw, payload, nameOf = (x) => String(x)) {
    const out = [];
    const nm = (v) => nameOf(String(v ?? ""));
    for (const k of SECTIONS) {
      if (k === "displayName") {
        if (payload.displayName && payload.displayName !== tenantRaw.displayName) out.push({ section: LABEL[k], path: "name", before: tenantRaw.displayName || "", after: payload.displayName });
        continue;
      }
      const b = flatten(canon(tenantRaw[k]), "", new Map()), a = flatten(canon(payload[k]), "", new Map());
      for (const p of [...new Set([...b.keys(), ...a.keys()])].sort()) {
        const bv = b.get(p), av = a.get(p);
        if (json(bv) === json(av)) continue;
        const c = { section: LABEL[k], path: p };
        if (Array.isArray(bv) || Array.isArray(av)) {
          const bs = (bv || []).map(json), as = (av || []).map(json);
          c.added = (av || []).filter((x, i) => !bs.includes(as[i])).map((x) => show(x, nm));
          c.removed = (bv || []).filter((x, i) => !as.includes(bs[i])).map((x) => show(x, nm));
        }
        c.before = bv === undefined ? "not set" : show(bv, nm);
        c.after = av === undefined ? "not set" : show(av, nm);
        out.push(c);
      }
    }
    return out;
  }

  // ---- step 1: the preview (reads only) -----------------------------------
  async function preview(res, opts = {}) {
    const cat = res && res.catalog;
    const bundle = prepared(cat);
    const { take, skipped, missing } = candidates(res);
    const deps = await readMaps(bundle, { Graph: opts.Graph, demo: opts.demo, roles: cat.adminRoles || [] });
    const nameOf = (id) => deps.names.get(id) || deps.names.get(lower(id)) || id;
    const items = [], upToDate = [];
    for (const r of take) {
      const catRaw = catalogRaw(bundle, r);
      const tenantRaw = r.tenant.raw || null;
      if (!catRaw || !tenantRaw) { skipped.push({ name: r.tenant.name, num: r.num, why: !catRaw ? "the catalog's copy of this policy was not found" : "the policy was not read in full — ⟳ Refresh first" }); continue; }
      // 34706: an agent policy is created in the shape Graph documents for a create
      // (Importer.agentWriteShape), which the portal reads back differently; its
      // update is left to the portal rather than guessed at
      if (Importer.isAgentPolicy(catRaw)) { skipped.push({ name: tenantRaw.displayName, num: r.num, why: "an agent policy: Graph reads it back in another shape than it is created in, so it is left to the portal" }); continue; }
      const warnings = [];
      try {
        const payload = target(catRaw, tenantRaw, deps.maps, warnings);
        const body = patchBody(tenantRaw, payload);
        if (!Object.keys(body).length) { upToDate.push({ num: r.num, name: tenantRaw.displayName }); continue; }
        const ti = canon(((tenantRaw.conditions || {}).users) || {}), ci = canon(((catRaw.conditions || {}).users) || {});
        // the include stays the tenant's; say so where it is not the catalog's
        const keptInclude = ["includeUsers", "includeRoles", "includeGuestsOrExternalUsers"].some((k) => json(ti[k]) !== json(ci[k]));
        items.push({ num: r.num, id: tenantRaw.id, name: tenantRaw.displayName, to: payload.displayName, state: tenantRaw.state, status: r.status,
          modified: tenantRaw.modifiedDateTime || null, catName: catRaw.displayName, sections: Object.keys(body),
          changes: changes(tenantRaw, payload, nameOf), warnings, keptInclude });
      } catch (e) {
        items.push({ num: r.num, id: tenantRaw.id, name: tenantRaw.displayName, state: tenantRaw.state, status: r.status, error: e.message || String(e), changes: [], warnings, sections: [] });
      }
    }
    items.sort((a, b) => a.num - b.num);
    const usedDeps = deps.toCreate.filter((d) => items.some((it) => it.changes.some((c) => `${c.after} ${(c.added || []).join(" ")}`.includes(`${d.name} (will be created)`))));
    return { catalogId: cat.id, label: cat.label, release: cat.release, items, upToDate, skipped, missing,
      toCreate: usedDeps, readErrors: deps.readErrors, readAt: Date.now() };
  }

  // ---- step 2: the write, on what was confirmed ----------------------------
  // hooks: { start(i), done(i, note), fail(i, why), skip(i, why), part(i, note), stopped() }
  // index 0 is the dependency pass, 1..n the policies, in pv.items order of `nums`.
  async function apply(pv, res, nums, opts = {}) {
    const G = opts.Graph || Graph;
    const hook = opts.hooks || {};
    const call = (n, ...a) => { try { if (hook[n]) hook[n](...a); } catch { /* the ledger is a view */ } };
    const scopes = opts.scopes || [];
    const chosen = pv.items.filter((it) => nums.includes(it.num) && !it.error);
    const results = [];
    const bundle = prepared(res.catalog);
    const pairs = chosen.map((it) => ({ it, catRaw: bundle.policies.find((p) => p.displayName === it.catName) }));
    call("start", 0);
    let dep;
    try {
      const scoped = Importer.scopeBundle(bundle, pairs.map((p) => p.catRaw).filter(Boolean));
      dep = await Importer.ensureDependencies(scoped, opts.onStatus, { matchedNames: pairs.map((p) => p.it.catName) });
      call("done", 0, `${dep.log.created.length} created, ${dep.log.reused.length} found`);
    } catch (e) {
      call("fail", 0, e.message || String(e));
      chosen.forEach((_, i) => call("skip", i + 1, "the dependencies could not be made ready"));
      return { results: chosen.map((it) => ({ num: it.num, name: it.name, ok: false, error: "the dependencies could not be made ready" })), log: null, error: e.message || String(e) };
    }
    const fresh = !!((dep.maps.freshApps && dep.maps.freshApps.size) || (dep.maps.freshLocs && dep.maps.freshLocs.size) || (dep.maps.freshStrengths && dep.maps.freshStrengths.size));
    const cnOptional = new Set((bundle.cnOptional || []).map(lower));
    const waits = opts.freshWaits || [5000, 10000, 20000];
    for (let i = 0; i < pairs.length; i++) {
      const { it, catRaw } = pairs[i];
      const row = i + 1;
      if (hook.stopped && hook.stopped()) { call("skip", row, "stopped"); results.push({ num: it.num, name: it.name, ok: false, skipped: "stopped before it was reached" }); continue; }
      call("start", row);
      const url = `/identity/conditionalAccess/policies/${it.id}`;
      try {
        if (!catRaw) throw new Error("the catalog's copy of this policy was not found");
        const now = await G.gget(url);
        if (!now || !now.id) throw new Error("the policy is no longer in the tenant");
        if (it.modified && now.modifiedDateTime && now.modifiedDateTime !== it.modified) {
          call("skip", row, "changed in the tenant since the preview");
          results.push({ num: it.num, name: it.name, ok: false, skipped: `changed in the tenant since the preview (${now.modifiedDateTime}) — preview again` });
          continue;
        }
        const warnings = [];
        const payload = target(catRaw, now, dep.maps, warnings);
        let body = patchBody(now, payload);
        if (!Object.keys(body).length) { call("done", row, "already as the catalog"); results.push({ num: it.num, name: it.name, ok: true, changed: false, warnings }); continue; }
        const notes = [];
        for (let n = 0; ; n++) {
          try { await Importer.patchSettled(url, body, scopes); break; }
          catch (e) {
            const bad = /\(400\)|BadRequest/i.test(e.message || "");
            const ex = body.conditions && body.conditions.locations && body.conditions.locations.excludeLocations;
            if (bad && cnOptional.has(lower(catRaw.displayName)) && Array.isArray(ex) && ex.some((x) => lower(x) === Importer.COMPLIANT_NETWORK_ID)) {
              body = clone(body);
              body.conditions.locations.excludeLocations = ex.filter((x) => lower(x) !== Importer.COMPLIANT_NETWORK_ID);
              notes.push("written without the compliant network exclusion: Entra refused it (Global Secure Access signalling is not on)");
              continue;
            }
            if (bad && fresh && n < waits.length) { await pause(waits[n]); continue; }
            throw e;
          }
        }
        const agree = (s) => s && Object.keys(body).every((k) => k === "displayName" ? s.displayName === body.displayName : json(canon(s[k])) === json(canon(body[k])));
        const back = await Importer.readSettled(url, agree, opts.readWaits);
        const ok = agree(back);
        if (ok) call("done", row, `${Object.keys(body).length} section${Object.keys(body).length === 1 ? "" : "s"}`);
        else call("part", row, "written; the read-back differs (Graph may have normalised a value)");
        results.push({ num: it.num, name: it.name, to: body.displayName || it.name, ok: true, changed: true, sections: Object.keys(body), readBack: ok, warnings: [...warnings, ...notes] });
      } catch (e) {
        call("fail", row, e.message || String(e));
        results.push({ num: it.num, name: it.name, ok: false, error: e.message || String(e) });
      }
    }
    return { results, log: dep.log };
  }

  // ---- the report ---------------------------------------------------------
  function report({ tenantName, pv, run }) {
    const md = (s) => String(s ?? "").replace(/\|/g, "\\|");
    const L = [`# Update tenant from baseline: ${md(pv.label)} ${md(pv.release || "")}`, "", `Tenant: **${md(tenantName || "")}** · ${new Date().toISOString().slice(0, 16).replace("T", " ")} UTC`, ""];
    const r = run.results;
    L.push(`- ✅ updated in place: **${r.filter((x) => x.ok && x.changed).length}**`);
    L.push(`- ⏭ skipped: **${r.filter((x) => x.skipped).length}**`);
    L.push(`- ❌ failed: **${r.filter((x) => !x.ok && !x.skipped).length}**`);
    L.push(`- already as the catalog before the run: **${pv.upToDate.length}**`, "");
    if (run.log && run.log.created.length) { L.push("## Created first", ""); run.log.created.forEach((c) => L.push(`- ${md(c)}`)); L.push(""); }
    L.push("## Policies", "", "| Result | Policy | Now | Sections |", "|---|---|---|---|");
    for (const x of r) {
      const tag = x.skipped ? "⏭ skipped" : !x.ok ? "❌ failed" : x.changed === false ? "✅ already set" : x.readBack === false ? "◐ written, read-back differs" : "✅ updated";
      L.push(`| ${tag} | ${md(x.name)} | ${md(x.to || "")} | ${md((x.sections || []).join(", ") || x.skipped || x.error || "")} |`);
    }
    const warn = r.flatMap((x) => (x.warnings || []).map((w) => `${x.name}: ${w}`)).concat((run.log && run.log.warnings) || []);
    if (warn.length) { L.push("", "## Notes", ""); warn.forEach((w) => L.push(`- ${md(w)}`)); }
    L.push("", "Every policy kept its state and its user assignment; the catalog's exclusions were added to it, none was taken away.", "", "---", `Generated by ${typeof BRANDING !== "undefined" ? BRANDING.name : "ENCA"} — Update tenant from baseline`);
    return L.join("\n");
  }

  return { candidates, readMaps, patchBody, changes, preview, apply, report, NEW, SECTIONS };
})();
