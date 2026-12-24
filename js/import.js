// ======================================================================
// Import tool (BETA) — restores an ENCA backup zip into the tenant.
// Order: dependencies first (groups, named locations, auth strengths,
// auth contexts), then the CA policies. Policies are ALWAYS imported in
// the disabled ("Off") state, skipped when a policy with the same CA
// number AND version (vX.Y[.Z]) already exists, and their INCLUDE
// assignment is remapped to the deploy/test persona group.
// 33203 (e04, Mihai 7 Nov): the DEFAULT is now As shipped on the real
// persona groups, landing Report-only; the deploy groups are still created
// (empty) so 🚀 Trial on deployment group (js/dgtrial.js) can move ONE
// policy onto its group and ↩ back. The Deployment groups mode stays for a
// whole-baseline staging and saves each policy's original include for ↩.
// ======================================================================
const Importer = (() => {
  // Application.Read.All is required by Graph whenever a policy carries an
  // application condition — without it the create fails with 403.
  const WRITE = ["Policy.ReadWrite.ConditionalAccess", "Application.Read.All"];
  const STRENGTH_WRITE = [...WRITE, "Policy.ReadWrite.AuthenticationMethod"];

  // Template placeholders used by the CA baseline policy files, e.g.
  //   "{{group:CAB-SEC-U-BreakGlass}}", "{{location:BG_TrustedLocation}}",
  //   "{{authstrength:Phishing-resistant MFA + TAP}}"
  const PLACEHOLDER = /^\{\{(group|location|authstrength|authcontext|tou):(.+)\}\}$/;
  const parsePlaceholder = (v) => {
    const m = PLACEHOLDER.exec(String(v || "").trim());
    return m ? { kind: m[1], name: m[2] } : null;
  };
  function collectPlaceholders(policies) {
    const found = [];
    const walk = (o) => {
      if (Array.isArray(o)) return o.forEach(walk);
      if (o && typeof o === "object") return Object.values(o).forEach(walk);
      const p = parsePlaceholder(o);
      if (p && !found.some(x => x.kind === p.kind && x.name === p.name)) found.push(p);
    };
    policies.forEach(walk);
    return found;
  }

  const PERSONA_GROUPS = {
    global: "CAD-SEC-U-DG-GLO", admins: "CAD-SEC-U-DG-ADM", internals: "CAD-SEC-U-DG-INT",
    externals: "CAD-SEC-U-DG-EXT", guestusers: "CAD-SEC-U-DG-GUESTUSERS", g_admins: "CAD-SEC-U-DG-GUESTAdmins",
    serviceaccounts: "CAD-SEC-U-DG-SA", devops: "CAD-SEC-U-DG-DevOps", factoryworkers: "CAD-SEC-U-DG-FW",
  };

  // A workload-identity policy targets service principals, not people. Graph
  // rejects a policy that carries both a user/group scope and a
  // clientApplications scope, so these must never get the persona remap.
  const isWorkloadIdentity = (raw) =>
    ((raw.conditions?.clientApplications?.includeServicePrincipals) || []).length > 0;

  // Conditional Access for agents (preview) — Joey Verlinden's CA5xx block.
  // Graph documents part of the shape only in beta (clientApplications'
  // includeAgentIdServicePrincipals, agentIdRiskLevels, "AllAgentIdResources")
  // and part of it not at all (conditions.agents, conditions.agentContext), and
  // the tenant needs Microsoft Entra Agent ID to accept any of it. A refusal on
  // one of these is most often the tenant, not the file — the failure says so.
  const isAgentPolicy = (raw) => {
    const c = (raw && raw.conditions) || {};
    return !!(c.agents || c.agentContext || c.agentIdRiskLevels
      || ((c.clientApplications && c.clientApplications.includeAgentIdServicePrincipals) || []).length
      || ((c.applications && c.applications.includeApplications) || []).includes("AllAgentIdResources")
      || ((c.users && c.users.includeUsers) || []).includes("AllAgentIdUsers"));
  };

  // Conditional Access for workload identities is a separately purchased SKU
  // (Microsoft Entra Workload ID — NOT part of Entra ID P1/P2). Without it Graph
  // refuses to create or modify a policy scoped to service principals, so the
  // CA900-range policies must be left out of the import rather than attempted.
  // /subscribedSkus is covered by the Directory.Read.All we already hold.
  // Returns { known, licensed, sku } — `known:false` means the read failed, in
  // which case we warn but do not block.
  const WID_SKU = /workload[ _-]?id/i;   // Entra_Workload_IDP1, WORKLOAD_IDENTITY_P1/P2, …
  async function workloadIdLicence() {
    try {
      const skus = await Graph.ggetAll("/subscribedSkus");
      for (const s of skus) {
        // A cancelled subscription still shows up — only a live one counts.
        if (["Suspended", "Deleted", "LockedOut"].includes(s.capabilityStatus)) continue;
        if (WID_SKU.test(s.skuPartNumber || "")) return { known: true, licensed: true, sku: s.skuPartNumber };
        const sp = (s.servicePlans || []).find(x => WID_SKU.test(x.servicePlanName || "") && x.provisioningStatus === "Success");
        if (sp) return { known: true, licensed: true, sku: `${s.skuPartNumber} / ${sp.servicePlanName}` };
      }
      return { known: true, licensed: false, sku: null };
    } catch (e) {
      console.warn("Workload ID licence check failed:", e.message);
      return { known: false, licensed: false, sku: null, error: e.message };
    }
  }

  // Friendly name for the Microsoft first-party apps the baseline excludes —
  // MSLearn already keeps that table, so borrow it rather than duplicating.
  function appLabel(appId) {
    const l = (typeof MSLearn !== "undefined" && MSLearn.APP_LABEL) ? MSLearn.APP_LABEL[String(appId).toLowerCase()] : null;
    return l ? `${l} (${appId})` : `Application ${appId}`;
  }

  // Every application a policy references, included or excluded. A CA policy
  // can only name an app that has a service principal in THIS tenant — if it
  // hasn't, Graph rejects the whole create with a bare 400 BadRequest.
  function appRefs(raws) {
    const out = new Set();
    const isGuid = (s) => /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(s || "");
    for (const p of raws || []) {
      const a = p.conditions?.applications || {};
      [...(a.includeApplications || []), ...(a.excludeApplications || [])]
        .forEach((x) => { if (isGuid(x)) out.add(String(x).toLowerCase()); });
    }
    return [...out];
  }

  // E-Admins (emergency/break-glass) policies are imported AS-IS: no persona
  // remap, original state kept, assignments unchanged.
  function isEAdmins(name) {
    const n = (name || "").toLowerCase();
    return /\be[-_]?admins?\b/.test(n) || Render.caGroup(name).key === 1100;
  }

  // persona from the policy name (token first, CA-number range as fallback)
  function personaOf(name) {
    const n = (name || "").toLowerCase();
    // Agent identities (Joey's CA5xx block) have no deploy persona group: the
    // include is agent-shaped and stays as shipped.
    if (/-agents?-|agentid/.test(n)) return "agents";
    if (/g[_-]?admin|guestadmin/.test(n)) return "g_admins";
    if (/guest/.test(n)) return "guestusers";
    if (/factory|[-_]fw\b/.test(n)) return "factoryworkers";
    if (/serviceaccount|svcaccount|[-_]sa[-_]/.test(n)) return "serviceaccounts";
    if (/devops/.test(n)) return "devops";
    if (/external/.test(n)) return "externals";
    if (/internal/.test(n)) return "internals";
    if (/admin/.test(n)) return "admins";
    if (/global/.test(n)) return "global";
    const k = Render.caGroup(name).key;
    return { 0: "global", 100: "admins", 200: "internals", 300: "externals", 400: "guestusers", 500: "g_admins", 600: "serviceaccounts", 700: "serviceaccounts", 800: "serviceaccounts", 1000: "devops", 1100: "admins" }[k] || null;
  }

  // Persona key -> restricted-AU code. The deploy group and the AU carry the
  // same suffix by design (CAD-SEC-U-DG-ADM / CAB-SEC-RMAU-ADM-Exclusions), so
  // this is derived rather than written out a second time and left to rot.
  const PERSONA_CODE = Object.fromEntries(
    Object.entries(PERSONA_GROUPS).map(([k, g]) => [k, g.replace(/^CAD-SEC-U-DG-/, "")]));
  // Where a group a policy names is FILED (its restricted unit). The E-Admins
  // policies are emergency access: the groups they name — Emergency_Access1/2
  // and the break-glass group — belong in the break-glass vault, not in the
  // Admins one their names happen to match (Courseware, 17 Sep: both
  // Emergency_Access groups were routed to ADM).
  const VAULT_CODE = { ...PERSONA_CODE, breakglass: "BreakGlass" };
  const vaultPersonaOf = (name) => (isEAdmins(name) ? "breakglass" : personaOf(name));

  // A group's vault is decided by ONE rule, shared with ⑥ Protect:
  // CaMap.codeOf — this tenant's own stated mapping (R28) first, then the CA
  // number in the group's own name. Import used to infer it from the personas
  // of the policies that reference the group, which cannot answer for
  // CAB-SEC-U-BreakGlass (every persona excludes it) and gets no answer at all
  // for a group whose policies were not selected. Persona inference is kept
  // only as the fallback for a group nothing else places.
  //
  // Going through CaMap rather than Rmau directly is what makes the mapping
  // reach import at all: a reused group called Contractors-NoMFA is filed into
  // the vault the tenant said it belongs in, instead of falling to inference
  // that answers from whichever policies happened to be selected.
  const fixedCode = (g) => {
    try {
      if (typeof CaMap !== "undefined" && CaMap.codeOf) return CaMap.codeOf(g);
      const name = typeof g === "object" ? (g.displayName || g.name || "") : g;
      return (typeof Rmau !== "undefined" && Rmau.codeForGroup) ? Rmau.codeForGroup(name) : null;
    } catch { return null; }
  };

  // Which persona's vault does an imported group belong in? A group has no
  // persona of its own — it inherits from the policies that reference it. One
  // persona is an answer; two is NOT, and the difference matters:
  //
  // An object may sit in more than one restricted AU, and a scoped admin on
  // ANY of them can manage it (Microsoft Learn, "Who can modify objects").
  // So filing a shared group under two personas would let the Externals admin
  // edit a group the Admins policies rely on — the exact leak the per-persona
  // split exists to prevent. Ambiguous groups are reported, never placed.
  function groupPersonas(bundle, chosenRaws) {
    const out = new Map();
    for (const g of bundle.groups || []) {
      const fixed = fixedCode(g);
      if (fixed) { out.set(g.id, { name: g.displayName, personas: [], persona: null, code: fixed, why: null }); continue; }
      const seen = new Set();
      for (const raw of chosenRaws) {
        const blob = JSON.stringify(raw);
        if (!blob.includes(g.id) && !(g.displayName && blob.includes(g.displayName))) continue;
        const p = vaultPersonaOf(raw.displayName);
        if (p) seen.add(p);
      }
      out.set(g.id, {
        name: g.displayName,
        personas: [...seen],
        persona: seen.size === 1 ? [...seen][0] : null,
        code: seen.size === 1 ? VAULT_CODE[[...seen][0]] : null,
        why: seen.size === 0 ? "no persona could be read from the policies that use it"
           : seen.size > 1 ? `used by ${seen.size} personas (${[...seen].join(", ")}) — a shared group placed in one persona's unit would be editable by that persona's admin alone, and placing it in both would let either edit it`
           : null,
      });
    }
    return out;
  }

  // The persona codes an import will actually touch — the preflight asks about
  // these nine at most, and usually far fewer.
  function personaCodes(bundle, chosenRaws) {
    const codes = new Set();
    for (const raw of chosenRaws) {
      const p = vaultPersonaOf(raw.displayName);
      if (p && VAULT_CODE[p]) codes.add(VAULT_CODE[p]);
    }
    // Break-glass is not a persona, so it is added by the presence of the group
    // itself rather than by any policy name.
    for (const g of bundle.groups || []) {
      const c = fixedCode(g);
      if (c) codes.add(c);
    }
    return [...codes];
  }

  function parseCaVersion(name) {
    const m = /v(\d+(?:\.\d+)+)/i.exec(name || "");
    return { num: Render.caGroup(name).num, ver: m ? m[1] : null };
  }

  // Backup files can be UTF-16. Windows PowerShell's Out-File writes UTF-16 LE
  // with a byte-order mark, and that is how Joey Verlinden's repository ships
  // every policy, group and named location. JSZip's "string" and File.text()
  // decode as UTF-8 whatever the bytes are, so a downloaded copy of his
  // repository used to load as zero policies without a word. Sniff the mark
  // (or the NUL-every-other-byte shape of UTF-16 without one) and decode
  // accordingly — the same rule js/baselineLive.js applies to the live read.
  function decodeBytes(bytes) {
    const b = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes || []);
    let enc = "utf-8";
    if (b.length >= 2 && b[0] === 0xFF && b[1] === 0xFE) enc = "utf-16le";
    else if (b.length >= 2 && b[0] === 0xFE && b[1] === 0xFF) enc = "utf-16be";
    else if (b.length >= 4 && b[0] !== 0 && b[1] === 0 && b[3] === 0) enc = "utf-16le";
    let txt;
    try { txt = new TextDecoder(enc).decode(b); }
    catch { txt = new TextDecoder("utf-8").decode(b); }
    return txt.replace(/^\ufeff/, "");
  }

  // ---------- read a backup (zip file OR selected folder), same structure ----------
  const FOLDER_KEY = { Groups: "groups", NamedLocations: "namedLocations", AuthenticationStrengths: "authStrengths", AuthenticationContexts: "authContexts", TermsOfUse: "termsOfUse" };

  function parseEntries(entries) { // entries: [{path, text}]
    const bundle = { policies: [], groups: [], namedLocations: [], authStrengths: [], authContexts: [], termsOfUse: [] };
    let allPolicies = null;
    for (const { path, text } of entries) {
      if (!path.endsWith(".json")) continue;
      const name = path.split("/").pop();
      // MigrationTable.json is the id lookup; BackupScope.json states what a
      // baseline backup deliberately left out. Both describe the zip rather than
      // being content in it — neither is an object to import.
      if (name === "MigrationTable.json" || name === "BackupScope.json") continue;
      let obj;
      try { obj = JSON.parse(text); } catch { continue; }
      if (name === "all-policies.json") { allPolicies = obj; continue; }
      const base = path.includes("/") ? path.split("/").slice(-2)[0] : null;
      if (base && FOLDER_KEY[base]) bundle[FOLDER_KEY[base]].push(obj);
      else if (obj && obj.displayName && obj.conditions) bundle.policies.push(obj);
    }
    if (!bundle.policies.length && Array.isArray(allPolicies)) bundle.policies = allPolicies;
    return bundle;
  }

  async function readZip(data) {
    const zip = await JSZip.loadAsync(data);
    const entries = [];
    for (const [path, entry] of Object.entries(zip.files)) {
      if (entry.dir || !path.endsWith(".json")) continue;
      entries.push({ path, text: decodeBytes(await entry.async("uint8array")) });
    }
    return parseEntries(entries);
  }

  // folder picker (webkitdirectory): paths include the selected root folder — keep
  // the last two segments so Groups/x.json etc. are recognised at any depth.
  async function readFolder(fileList) {
    const entries = [];
    for (const f of fileList) {
      if (!f.name.endsWith(".json")) continue;
      entries.push({ path: (f.webkitRelativePath || f.name), text: decodeBytes(new Uint8Array(await f.arrayBuffer())) });
    }
    return parseEntries(entries);
  }

  // Does this policy grant a Terms of use? Either a real termsOfUse id in the
  // grant controls, or a {{tou:Name}} placeholder. Returns the count (>0 = yes).
  function touReferences(raw) {
    const g = raw.grantControls || {};
    let n = (g.termsOfUse || []).length;
    const blob = JSON.stringify(raw);
    n += (blob.match(/\{\{tou:[^}]+\}\}/gi) || []).length;
    return n;
  }

  // ---------- plan: which policies import / skip / update ----------
  // `existing` may be a legacy array of display-name strings, or the tenant's
  // raw policy objects. The objects carry the id + assignments needed for the
  // "match & replace" mode (copy the current scoping, disable the old policy).
  // A CA number is only an identity within ONE baseline (the Baseline tool's
  // rule): CA000 is a global MFA policy in both catalogs, CA501 is a
  // guest-admin policy in one and an agent policy in the other. So a
  // same-number policy in the tenant is only "the same policy at another
  // version" when its name does not contradict — otherwise it is a clash and
  // the import deploys alongside rather than replacing it in place.
  const contradicts = (a, b) => {
    try { return typeof Baseline !== "undefined" && Baseline.mismatchReason ? !!Baseline.mismatchReason(a, b) : false; }
    catch { return false; }
  };
  const cleanName = (s) => String(s || "").replace(/^\(?(NEW|UP)\)\s*/i, "").trim().toLowerCase();
  // 33205: named the way two DIFFERENT baselines name their policies (SMB
  // Basic, CloudFellows, Joey Verlinden — Baseline.familyOf). On devcf, which
  // holds all three, SMB CA001 v1.0.3 read "already exists" because the
  // CloudFellows CA001 is also at v1.0.3, and the import skipped it.
  const otherFamily = (a, b) => {
    try {
      if (typeof Baseline === "undefined" || !Baseline.familyOf) return false;
      const fa = Baseline.familyOf(a), fb = Baseline.familyOf(b);
      return !!(fa && fb && fa !== fb);
    } catch { return false; }
  };

  function plan(bundle, existing) {
    const ex = (existing || []).map((e) => {
      const name = typeof e === "string" ? e : (e && (e.displayName || e.name)) || "";
      const raw = typeof e === "string" ? null : (e && (e.raw || e));
      const { num, ver } = parseCaVersion(name);
      return { num, ver, name, raw, id: raw && raw.id };
    }).filter((e) => e.num != null);
    // E-Admins taken from another backup into this one (mergeShared) land Off.
    const forceOff = new Set((bundle.forceOff || []).map(cleanName));
    // 33105: policies whose compliant network exclusion may be dropped when
    // Entra refuses it (no GSA signalling) — SMB CA010
    const cnOptional = new Set((bundle.cnOptional || []).map(cleanName));
    const renamed = bundle.sharedRenamed || null;
    return bundle.policies.map(raw => {
      const { num, ver } = parseCaVersion(raw.displayName);
      const sameNum = num != null ? ex.filter((e) => e.num === num) : [];
      // Versioned names: same CA number + same version is the same policy.
      // A baseline that does not version its names (Joey's): same CA number
      // + same name, staging prefix aside — being there is the whole test.
      const exact = ver ? sameNum.find((e) => e.ver === ver && !otherFamily(raw.displayName, e.name))
        : sameNum.find((e) => cleanName(e.name) === cleanName(raw.displayName));
      // present, but at another version or under an older name of the SAME
      // policy — never a number clash from the other baseline
      const other = exact ? null : sameNum.find((e) => !contradicts(raw.displayName, e.name));
      const asIs = isEAdmins(raw.displayName);
      const exists = !!exact;
      // "upgrade": the tenant already has this CA number at another version, so
      // it can be replaced in place rather than deployed alongside. E-Admins are
      // always handled as-is, never auto-replaced.
      const upgrade = !exact && !!other && !asIs;
      const persona = asIs ? null : personaOf(raw.displayName);
      // A ToU has no Graph create API, so a policy granting one needs a manual
      // step (create the ToU in the portal, re-import). Flag it up front.
      const needsTou = touReferences(raw);
      const label = (e) => e.ver ? `v${e.ver}` : `"${e.name}"`;
      const off = forceOff.has(cleanName(raw.displayName));
      return {
        raw, name: raw.displayName, num, ver, asIs,
        agent: isAgentPolicy(raw), forceOff: off, cnOptional: cnOptional.has(cleanName(raw.displayName)),
        // workload-identity policy (CA900 range): needs the Workload ID SKU
        wid: isWorkloadIdentity(raw),
        persona, personaGroup: (persona && PERSONA_GROUPS[persona]) || null,
        // e09: SMB Basic has no Internals persona — its CA200–CA299 reach the
        // INT deploy group by number range and say "Compliant network"
        dgLabel: typeof DgTrial !== "undefined" && persona ? DgTrial.dgLabel(DgTrial.catalogOf(raw.displayName, bundle.catalogId), num, persona) : null,
        exists, upgrade,
        existing: upgrade ? { id: other.id, name: other.name, ver: other.ver, label: label(other), raw: other.raw } : null,
        needsTou,
        reason: exists ? `already exists (CA${String(num).padStart(3, "0")}${ver ? ` v${ver}` : ""})`
          : upgrade ? `already in tenant as ${label(other)}`
          : asIs && off ? `E-Admins from ${bundle.sharedFrom || "another backup"} — lands Off; assignment as shipped${renamed ? `, break-glass group ${renamed.from} → ${renamed.to}` : ""}`
          : asIs ? "E-Admins — imported as-is (state & assignments unchanged)"
          : persona === "agents" ? "agent identities — include assignment kept as shipped"
          : !persona ? "no persona detected — include assignment kept as-is" : null,
      };
    });
  }

  // 33203 (e03/e04): the state a policy of the plan lands in — what the
  // preview row and the run ledger say, and what importPolicies does. A
  // policy the file or the catalog forces Off (forceOff: E-Admins from
  // another file, SMB CA201–CA204, Joey+ CA020–CA023, CloudFellows
  // CA113–CA116 / CA215–CA218) wins over the run's landing state; Report-only
  // is the default since 33203.
  function landingState(p, landState, mode) {
    const RO = "enabledForReportingButNotEnforced";
    if (!p) return "disabled";
    if (p.forceOff) return "disabled";
    if (mode === "replace" && p.upgrade && p.existing && p.existing.raw && p.existing.raw.state) return p.existing.raw.state;
    const s = p.asIs ? ((p.raw && p.raw.state) || "disabled") : "disabled";
    return s === "disabled" && landState === RO ? RO : s;
  }

  // ---------- 🔀 switch baseline: which old group feeds which new one ----------
  // The two catalogs name the same THING differently — the break-glass
  // group, one exclusion group per policy, the persona include groups — so a
  // switch is a rename with the members carried across. This is the plan
  // for that, pure over the bundle and the two catalog contracts:
  //   [{ to, from, kind: breakglass|exclusion|persona, policy?, srcId }]
  // `to` is a group the bundle ships (so the import creates or reuses it),
  // `from` is the name the OTHER baseline gives its counterpart. Whether
  // `from` exists in the tenant is for the caller to read.
  function counterpartPlan(bundle, toCat, fromCat) {
    if (!bundle || !toCat || !fromCat || toCat.id === fromCat.id) return [];
    const norm = (s) => String(s || "").trim().toLowerCase();
    const out = [];
    const add = (to, from, kind, extra) => {
      if (!to || !from || norm(to) === norm(from)) return;
      if (out.some((x) => norm(x.to) === norm(to))) return;
      out.push({ to, from, kind, ...(extra || {}) });
    };
    const byNum = (cat, num) => (cat.policies || []).find((p) => p.num === num) || null;
    // the catalog's own exclusion group for that number first; failing that,
    // the convention's name for it (a tenant may have added one the catalog
    // does not list — CA000 in the field) — whether it EXISTS is read later
    const exclusionOf = (cat, num, name) => {
      const p = byNum(cat, num);
      const ex = cat.exclusionGroupFor ? cat.exclusionGroupFor(p ? p.name : name) : null;
      if (ex && ex.name) return ex.name;
      return cat.exclusionByNumber ? (cat.exclusionByNumber(num) || null) : null;
    };
    const personaFrom = new Map((fromCat.personaGroups || []).filter((p) => p.group).map((p) => [p.key, p.group]));
    for (const g of bundle.groups || []) {
      const name = g.displayName;
      if (!name) continue;
      // 1. break-glass
      if (toCat.breakGlassGroup && norm(name) === norm(toCat.breakGlassGroup)) { add(name, fromCat.breakGlassGroup, "breakglass", { srcId: g.id }); continue; }
      // 2. a policy's exclusion group — the same CA number in the other catalog
      const pol = (bundle.policies || []).find((p) => {
        const m = /\bCA(\d{3,4})\b/.exec(p.displayName || "");
        if (!m) return false;
        return norm(exclusionOf(toCat, parseInt(m[1], 10), p.displayName)) === norm(name);
      });
      if (pol) {
        const num = parseInt(/\bCA(\d{3,4})\b/.exec(pol.displayName)[1], 10);
        add(name, exclusionOf(fromCat, num, pol.displayName), "exclusion", { policy: pol.displayName, num, srcId: g.id });
        continue;
      }
      // 3. a persona include group, matched on the persona key both catalogs use
      const pg = (toCat.personaGroups || []).find((p) => p.group && norm(p.group) === norm(name));
      if (pg && personaFrom.get(pg.key)) add(name, personaFrom.get(pg.key), "persona", { persona: pg.key, srcId: g.id, example: !!pg.example });
    }
    return out;
  }

  // Which catalog a bundle belongs to: the one whose policy names it carries
  // most of. A backup zip does not say; the repository read does.
  function catalogOfBundle(bundle) {
    if (bundle && bundle.catalogId) return bundle.catalogId;
    if (typeof Baseline === "undefined" || !Baseline.catalogs) return null;
    const names = new Set((bundle?.policies || []).map((p) => cleanName(p.displayName)));
    let best = null, bestHits = 0;
    for (const c of Baseline.catalogs()) {
      const hits = (c.policies || []).filter((p) => names.has(cleanName(p.name))).length;
      if (hits > bestHits) { best = c.id; bestHits = hits; }
    }
    return best;
  }

  // ---------- groups are attached BY NAME (beta 25383) ----------
  // A backup's Groups folder records the NAME each source id had in the tenant
  // it was exported from. The id itself means nothing anywhere else, and
  // written into a policy it is an exclusion that excludes nobody — 👥 CA
  // groups lists it as "referenced but gone". That is what a Joey Verlinden
  // import left behind whenever a group could not be created: the policies
  // landed anyway, carrying his tenant's ids, so 29 of them excluded a
  // break-glass group that only exists in his tenant.
  //
  // So a policy never carries a source group id any more. prepareBundle()
  // rewrites every reference to a group the bundle ships into a NAME KEY, and
  // the group list becomes one entry per name; ensureDependencies() creates or
  // finds each group BY THAT NAME and maps the key to THIS tenant's id; a key
  // that did not resolve fails its policy, which is then not created at all.
  //
  // The name is the file's, with two corrections only a baseline's naming
  // contract can make — both are in Joey's 2026.6.1 release:
  //   * one source id, two files: CA005 and CA006 each had their exclusion
  //     group renamed in his tenant and the export wrote both names under the
  //     same id. Each policy gets the file that carries ITS OWN name.
  //   * a policy's own exclusion group under another name: CA403 and CA404
  //     exclude "CA403-Guests-… - Exclude" while the policies are called
  //     "CA403-GuestUsers-…". A group that is the policy's OWN exclusion (same
  //     CA number, exclusion-shaped) is created under the name the convention
  //     gives that policy, so every tool that reads the convention finds it.
  const GROUP_KEY = "enca-group:";
  // encodeURIComponent escapes ";", so the trailing one can only be the end —
  // no key is ever a prefix of another when the bundle is searched as text.
  const groupKey = (name) => `${GROUP_KEY}${encodeURIComponent(String(name || "").trim().toLowerCase())};`;
  const isGroupKey = (v) => typeof v === "string" && v.startsWith(GROUP_KEY) && v.endsWith(";");
  const safeDecode = (s) => { try { return decodeURIComponent(s); } catch { return s; } };
  const lower = (s) => String(s || "").trim().toLowerCase();
  const isGuidStr = (s) => /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(String(s || "").trim());
  const caNumOf = (name) => { const m = /\bCA(\d{3,4})\b/i.exec(String(name || "")); return m ? parseInt(m[1], 10) : null; };
  // "All Compliant Network locations" is Microsoft's, not the tenant's: Global
  // Secure Access provides it under this id in every tenant (Learn's own
  // break-glass script looks for exactly this id), so it is referenced as-is
  // and never created — the old path tried to create it as an IP location.
  const COMPLIANT_NETWORK_ID = "3d46dbda-8382-466a-856d-eb00cbc6b910";

  function catalogForBundle(bundle) {
    try {
      if (typeof Baseline === "undefined" || !Baseline.catalog) return null;
      const id = catalogOfBundle(bundle);
      if (!id) return null;
      const c = Baseline.catalog(id);
      if (!c || c.id !== id) return null;
      return Baseline.withContract ? Baseline.withContract(c) : c;
    } catch { return null; }
  }

  // Pure over the bundle (and the catalog contracts). Returns a NEW bundle:
  // policies with name keys, one group entry per name ({ id: key,
  // displayName, srcIds, fileNames, … }), the notes worth showing, and an
  // index the repair step asks "which group did this source id mean for
  // THIS policy?".
  // 33111: the CloudFellows compliant-network policies get the handling SMB
  // Basic has had since 33105 (WORKFILE-CF-GSA-parity-SMB, G7). CA113-CA116
  // (admins) and CA215-CA218 (internals) block every sign-in outside the
  // compliant network, so in a tenant where Global Secure Access is not green
  // yet they would lock people out the moment they are switched on: they land
  // Off whatever the backup says. CA001 (country whitelist) excludes All
  // Compliant Network locations since v1.0.3; Entra refuses that location
  // while GSA signalling is off, so CA001 is retried without it (cnOptional).
  const CF_GSA_OFF = new Set([113, 114, 115, 116, 215, 216, 217, 218]);
  function cloudFellowsGsa(cat, policies) {
    if (!cat || cat.id !== "limonit") return null;
    const forceOff = [], cnOptional = [];
    for (const p of policies || []) {
      const n = caNumOf(p && p.displayName);
      if (CF_GSA_OFF.has(n)) forceOff.push(p.displayName);
      else if (n === 1) cnOptional.push(p.displayName);
    }
    return { forceOff, cnOptional };
  }

  function prepareBundle(raw) {
    if (!raw || raw.prepared) return raw;
    const cat = catalogForBundle(raw);
    const safe = (fn, dflt) => { try { return fn(); } catch { return dflt; } };
    const isExcl = (n) => safe(() => !!(cat && cat.isExclusionGroup && cat.isExclusionGroup(n)), false);
    // e12: a catalog that replaces one of its repository's groups (Joey
    // Verlinden's: only the example APP_Microsoft365_E5 ->
    // CAB-SEC-U-Persona-Internals) lands every policy on ENCA's group — the
    // example name is never created
    const ownName = (n) => safe(() => (cat && cat.ownGroupName ? cat.ownGroupName(n) : null), null);
    const toOwn = (r) => {
      if (!r) return r;
      const to = ownName(r.name);
      if (!to || lower(to) === lower(r.name)) return r;
      return { ...r, name: to, renamedFrom: [...new Set([...(r.renamedFrom || []), r.name])], own: true };
    };
    const convFor = (policyName) => safe(() => { const e = cat && cat.exclusionGroupFor ? cat.exclusionGroupFor(policyName) : null; return e && e.name ? e.name : null; }, null);
    const templates = safe(() => (cat && cat.templates ? cat.templates() : []) || [], []);
    const tplFor = (name) => templates.find((t) => lower(t.displayName) === lower(name)) || null;

    // source id -> the group files that carry it
    const files = new Map();
    for (const g of raw.groups || []) {
      if (!g || !g.id || !g.displayName) continue;
      const k = lower(g.id);
      if (!files.has(k)) files.set(k, []);
      if (!files.get(k).some((x) => lower(x.displayName) === lower(g.displayName))) files.get(k).push(g);
    }
    const own = (policyName, id) => {
      const cands = files.get(lower(id)) || [];
      const num = caNumOf(policyName);
      if (num == null || !cands.length) return null;
      const mine = cands.filter((f) => caNumOf(f.displayName) === num && isExcl(f.displayName));
      if (!mine.length) return null;
      const conv = convFor(policyName);
      const exact = conv ? mine.find((f) => lower(f.displayName) === lower(conv)) : null;
      if (exact) return { name: exact.displayName, file: exact };
      if (conv) return { name: conv, file: mine[0], renamedFrom: mine.map((f) => f.displayName) };
      return mine.length === 1 ? { name: mine[0].displayName, file: mine[0] } : null;
    };
    // what each source id is, to the policy that OWNS it — the name every
    // other policy pointing at that id is then attached to as well
    const owners = new Map();
    for (const p of raw.policies || []) {
      const u = (p.conditions && p.conditions.users) || {};
      for (const id of [...(u.includeGroups || []), ...(u.excludeGroups || [])]) {
        const o = typeof id === "string" ? own(p.displayName, id) : null;
        if (!o) continue;
        const k = lower(id);
        if (!owners.has(k)) owners.set(k, []);
        if (!owners.get(k).some((x) => lower(x.name) === lower(o.name))) owners.get(k).push(o);
      }
    }
    const resolve = (policyName, id) => toOwn(resolveFile(policyName, id));
    const resolveFile = (policyName, id) => {
      const k = lower(id);
      const cands = files.get(k);
      if (!cands || !cands.length) return null;
      const o = own(policyName, id);
      if (o) return o;
      const os = owners.get(k) || [];
      if (os.length) return os[0];
      if (cands.length === 1) return { name: cands[0].displayName, file: cands[0] };
      const byConv = cands.find((f) => (raw.policies || []).some((p) => lower(convFor(p.displayName)) === lower(f.displayName)));
      const pick = byConv || cands[0];
      return { name: pick.displayName, file: pick };
    };

    const planned = new Map();
    const notes = [];
    const want = (r, id) => {
      const k = lower(r.name);
      if (!planned.has(k)) {
        const f = r.file || {};
        const tpl = tplFor(r.name);
        // a renamed group (e12) is ENCA's: its template decides description
        // and membership, not his file
        const mine = r.own && tpl;
        planned.set(k, {
          id: groupKey(r.name), displayName: r.name,
          description: (mine ? tpl.description : f.description) || (tpl && tpl.description) || null,
          groupTypes: mine ? (tpl.dynamic ? ["DynamicMembership"] : []) : (Array.isArray(f.groupTypes) ? f.groupTypes.slice() : []),
          membershipRule: (mine ? tpl.membershipRule : f.membershipRule) || null,
          securityEnabled: f.securityEnabled !== false, mailEnabled: f.mailEnabled === true,
          srcIds: [], fileNames: [],
        });
      }
      const g = planned.get(k);
      if (id && !g.srcIds.includes(lower(id))) g.srcIds.push(lower(id));
      for (const n of [r.file && r.file.displayName, ...(r.renamedFrom || [])]) if (n && !g.fileNames.includes(n)) g.fileNames.push(n);
      if (r.renamedFrom && !g.renamedFrom) {
        g.renamedFrom = r.renamedFrom.slice();
        notes.push(r.own
          ? `“${r.name}” is created under ENCA's own name — the file calls it “${r.renamedFrom.join("” / “")}”`
          : `“${r.name}” is created under the name the baseline gives this policy's exclusion group — the file calls it “${r.renamedFrom.join("” / “")}”`);
      } else if (r.renamedFrom) {
        for (const n of r.renamedFrom) if (!g.renamedFrom.includes(n)) g.renamedFrom.push(n);
      }
      return g;
    };
    // e13 (Mihai 9 Nov, 33204): exclusions the catalog ADDS to a policy on
    // top of what the file ships (Joey Verlinden: CA200–CA210 exclude
    // CA-ServiceAccounts). By name: the group file of that name when the
    // bundle carries one, else the catalog's template — so the import creates
    // or finds the tenant's own group either way.
    const addedFor = (n) => safe(() => (cat && cat.addedExcludesFor ? cat.addedExcludesFor(n) : []) || [], []);
    const fileByName = (n) => { for (const fs of files.values()) for (const f of fs) if (lower(f.displayName) === lower(n)) return f; return null; };
    const added = [];
    const policies = (raw.policies || []).map((p) => {
      const q = JSON.parse(JSON.stringify(p));
      const u = q.conditions && q.conditions.users;
      if (!u) return q;
      for (const list of ["includeGroups", "excludeGroups"]) {
        if (!Array.isArray(u[list])) continue;
        u[list] = u[list].map((id) => {
          if (typeof id !== "string" || parsePlaceholder(id) || isGroupKey(id)) return id;
          const r = resolve(p.displayName, id);
          return r ? want(r, id).id : id;
        });
      }
      const extra = addedFor(p.displayName);
      if (extra.length) {
        if (!Array.isArray(u.excludeGroups)) u.excludeGroups = [];
        for (const gn of extra) {
          const f = fileByName(gn);
          const g = want(f ? { name: f.displayName, file: f } : { name: gn }, f ? f.id : null);
          if (u.excludeGroups.includes(g.id)) continue;
          // the file may already name it by source id (a later release of his)
          if (f && u.excludeGroups.some((x) => typeof x === "string" && lower(x) === lower(f.id))) continue;
          u.excludeGroups.push(g.id);
          added.push({ policy: p.displayName, group: g.displayName });
        }
      }
      return q;
    });
    if (added.length) {
      const by = new Map();
      for (const a of added) { if (!by.has(a.group)) by.set(a.group, []); by.get(a.group).push(a.policy); }
      for (const [gname, ps] of by) {
        const nums = ps.map((n) => { const m = /\bCA(\d{3,4})\b/.exec(n); return m ? `CA${m[1]}` : n; });
        notes.push(`“${gname}” is added to the EXCLUDE of ${ps.length} polic${ps.length === 1 ? "y" : "ies"} (${nums.join(", ")}) — ENCA's change to the baseline, not in the file`);
      }
    }
    // a group a file ships that the policies name only by NAME (a {{group:…}}
    // placeholder, say) still comes along, as it always did
    const blobs = (raw.policies || []).map((p) => JSON.stringify(p));
    for (const [k, fs] of files) {
      for (const f of fs) {
        if (planned.has(lower(f.displayName))) continue;
        if (blobs.some((b) => b.includes(`:${f.displayName}}}`))) want({ name: f.displayName, file: f }, k);
      }
    }
    for (const [k, fs] of files) {
      if (fs.length < 2) continue;
      const got = [...planned.values()].filter((g) => g.srcIds.includes(k)).map((g) => `“${g.displayName}”`);
      notes.push(`one source id carries ${fs.length} names (${fs.map((f) => `“${f.displayName}”`).join(", ")}) — each policy is attached to the group that carries its own name${got.length ? `: ${got.join(", ")}` : ""}`);
    }
    const sourceIds = new Set(files.keys());
    const gsa = cloudFellowsGsa(cat, policies);
    return {
      ...raw,
      policies,
      ...(gsa ? {
        forceOff: [...new Set([...(raw.forceOff || []), ...gsa.forceOff])],
        cnOptional: [...new Set([...(raw.cnOptional || []), ...gsa.cnOptional])],
      } : {}),
      groups: [...planned.values()],
      prepared: true,
      groupNotes: notes,
      addedExclusions: added,
      groupIndex: {
        isSource: (id) => sourceIds.has(lower(id)),
        nameFor: (policyName, id) => { const r = resolve(policyName, id); return r ? r.name : null; },
        // the group entry a (policy, source id) pair means — created in the
        // plan if the bundle's own policies never named it (a tenant policy
        // under an older name, in the repair step)
        entryFor: (policyName, id) => { const r = resolve(policyName, id); return r ? want(r, id) : null; },
      },
    };
  }

  // 🚨 The shared E-Admins policies (CA1100–CA1105) are expected under every
  // baseline, and only a CloudFellows backup ships them. A Joey Verlinden
  // import used to say so and stop there. mergeShared() takes them — and only
  // them — from such a backup into the bundle being imported:
  //   * the groups, locations, strengths and contexts they name come along,
  //   * the break-glass group becomes the TARGET baseline's, because the block
  //     policies have to reach the accounts that baseline excludes everywhere
  //     (CAB-SEC-U-BreakGlass → CA-BreakGlassAccounts - Exclude),
  //   * every policy taken this way lands Off (forceOff): an emergency-access
  //     policy switched On in a tenant without the trusted locations or the
  //     phishing-resistant methods it expects locks the emergency accounts
  //     out — the one thing they exist to prevent.
  // A policy the bundle already carries is not taken twice. Pure over two raw
  // (unprepared) bundles; the result is prepared like any other.
  // 33109 (➕ Joey+, js/joeyPlusData.js): opts.match picks other shared
  // policies than the E-Admins (default: the E-Admins), and opts.forceOff
  // names which of the added ones land Off whatever the landing choice
  // (default: all of them — the E-Admins rule). Joey+ forces only CA020–CA023
  // Off; CA018 and CA019 land as the run lands (Report-only).
  function mergeShared(target, source, opts = {}) {
    const t = target || {};
    const have = new Set((t.policies || []).map((p) => cleanName(p.displayName)));
    const match = typeof opts.match === "function" ? opts.match : isEAdmins;
    const all = ((source && source.policies) || []).filter((p) => match(p.displayName));
    const add = all.filter((p) => !have.has(cleanName(p.displayName)));
    const blob = add.map((p) => JSON.stringify(p)).join("\n");
    const used = (x) => !!x && ((x.id && blob.includes(JSON.stringify(String(x.id)))) || (x.displayName && blob.includes(`:${x.displayName}}}`)));
    const from = lower(opts.breakGlassFrom), to = String(opts.breakGlassTo || "").trim();
    const rename = !!(from && to && from !== lower(to));
    const groups = ((source && source.groups) || []).filter(used).map((g) =>
      rename && lower(g.displayName) === from ? { ...g, displayName: to } : { ...g });
    const merge = (a, b) => {
      const out = (a || []).slice();
      for (const x of b || []) if (x && !out.some((y) => y.id === x.id)) out.push(x);
      return out;
    };
    const pick = (arr) => (arr || []).filter(used);
    return {
      bundle: {
        ...t,
        policies: [...(t.policies || []), ...add],
        groups: merge(t.groups, groups),
        namedLocations: merge(t.namedLocations, pick(source && source.namedLocations)),
        authStrengths: merge(t.authStrengths, pick(source && source.authStrengths)),
        authContexts: merge(t.authContexts, pick(source && source.authContexts)),
        termsOfUse: merge(t.termsOfUse, pick(source && source.termsOfUse)),
        forceOff: [...new Set([...(t.forceOff || []), ...add.map((p) => p.displayName)
          .filter((n) => !Array.isArray(opts.forceOff) || opts.forceOff.some((x) => cleanName(x) === cleanName(n)))])],
        sharedFrom: opts.label || t.sharedFrom || "a " + BASELINE_BRAND + " backup",
        sharedRenamed: rename ? { from: opts.breakGlassFrom, to } : (t.sharedRenamed || null),
        prepared: false,
      },
      added: add.map((p) => p.displayName),
      already: all.length - add.length,
      found: all.length,
    };
  }

  // 🔧 Policies ALREADY in the tenant that point at a source group id — what
  // an import before 25383 left behind when a group could not be created. The
  // prepared bundle says which group NAME each such id meant for that policy;
  // the repair creates or finds that group and swaps the id. Only ids the
  // bundle's own group files carry, and only those the directory does not
  // hold, are touched: an id this tenant has is never "repaired".
  function repairPlan(prepared, tenantRaws, directory) {
    const idx = prepared && prepared.groupIndex;
    if (!idx) return [];
    const here = (id) => !!(directory && directory.ids && directory.ids.has(lower(id)));
    const out = [];
    for (const raw of tenantRaws || []) {
      const u = (raw && raw.conditions && raw.conditions.users) || {};
      const swaps = [];
      for (const list of ["includeGroups", "excludeGroups"]) {
        for (const id of u[list] || []) {
          if (!isGuidStr(id) || !idx.isSource(id) || here(id)) continue;
          const g = idx.entryFor(raw.displayName, id);
          if (g && !swaps.some((s) => s.list === list && s.from === id)) swaps.push({ list, from: id, name: g.displayName, key: g.id, group: g });
        }
      }
      if (swaps.length) out.push({ id: raw.id, name: raw.displayName, state: raw.state, swaps });
    }
    return out;
  }

  // Which of these ids does the directory hold? One getByIds per thousand.
  // A failed read is an ANSWER ({ error }), never an empty set dressed up as
  // "none of them exist".
  async function readDirectoryIds(ids) {
    const out = { ids: new Set(), error: null };
    const list = [...new Set((ids || []).map(lower).filter(isGuidStr))];
    try {
      for (let i = 0; i < list.length; i += 1000) {
        const j = await Graph.gpost("/directoryObjects/getByIds", { ids: list.slice(i, i + 1000), types: ["user", "group"] });
        for (const o of (j && j.value) || []) if (o && o.id) out.ids.add(lower(o.id));
      }
    } catch (e) { out.error = e.message || String(e); }
    return out;
  }
  // The directory ids an import has to be sure of: every user or group a
  // policy names by id that no file in the bundle explains, and — for a
  // backup, not a repository — the source ids of the groups it ships, so a
  // backup restored into the tenant it came from binds to the same objects.
  function directoryIdsToCheck(bundle) {
    const out = new Set();
    for (const p of (bundle && bundle.policies) || []) {
      const u = (p.conditions && p.conditions.users) || {};
      for (const id of [...(u.includeUsers || []), ...(u.excludeUsers || []), ...(u.includeGroups || []), ...(u.excludeGroups || [])]) {
        if (isGuidStr(id)) out.add(lower(id));
      }
    }
    if (bundle && !bundle.fromRepository) {
      for (const g of bundle.groups || []) for (const s of g.srcIds || []) if (isGuidStr(s)) out.add(lower(s));
    }
    return [...out];
  }

  // ---------- housekeeping: policies left behind by a "match & replace" ----------
  // Compare two dotted version strings ("3.10" > "3.9").
  function cmpVer(a, b) {
    const A = String(a).split("."), B = String(b).split(".");
    for (let i = 0; i < Math.max(A.length, B.length); i++) {
      const d = (parseInt(A[i], 10) || 0) - (parseInt(B[i], 10) || 0);
      if (d) return d;
    }
    return 0;
  }
  // A higher version is a review signal, not proof that protection is redundant.
  // Compare the loaded raw payload conservatively, retaining unknown preview fields.
  // opts.current: the active baseline's policy names (cleanName). 33007 —
  // gimi, 20 Oct (Mihai: housekeeping should show what to delete): after an
  // import replaced ten policies, every older version was Off beside its new
  // version (Off too, as security defaults was still on) and each one read
  // Needs review, because the new version was not On and the versions
  // differed — which is what a new version is for. An older version that is
  // OFF enforces nothing, so deleting it changes no sign-in; when the version
  // beside it is the one the active baseline ships, it is a cleanup
  // candidate. The differences stay on the row, for the record.
  function housekeeping(list, opts = {}) {
    const signature = PolicyCompare.signature;
    const state = p => ({ disabled: "off", enabled: "on", enabledForReportingButNotEnforced: "report", off: "off", on: "on", report: "report" })[p.raw?.state ?? p.state] || "unknown";
    // 25484: the version is written "-v1.0.3" in every CloudFellows name (and
    // " v1.0.3" in the older ones). This only stripped the SPACED form, so
    // two versions of the same hyphenated name always differed "beyond the
    // version" — no CloudFellows pair could ever become a cleanup candidate.
    const family = name => cleanName(name).replace(/[\s-]+v\d+(?:\.\d+)*\s*$/i, "").replace(/\s+/g, " ").trim();
    const payload = PolicyCompare.config;
    const items = (list || []).map(p => ({ p, ...parseCaVersion(p.name) })).filter(x => x.num != null && x.ver);
    const out = [];
    for (const x of items) {
      const higher = items.filter(y => y.num === x.num && y.p.id !== x.p.id && cmpVer(y.ver, x.ver) > 0).sort((a, b) => cmpVer(b.ver, a.ver));
      if (!higher.length) continue;
      const newer = higher[0], reasons = [];
      if (state(x.p) !== "off") reasons.push("Older version is still " + (state(x.p) === "report" ? "Report-only" : state(x.p) === "on" ? "On" : "in an unknown state") + ".");
      if (state(newer.p) !== "on") reasons.push("Newer version is not On.");
      if (higher.filter(y => cmpVer(y.ver, newer.ver) === 0).length > 1) reasons.push("Multiple policies share the highest version; choose the intended successor.");
      if (family(x.p.name) !== family(newer.p.name)) reasons.push("Policy names differ beyond the version; the same CA number does not prove a replacement.");
      if (!x.p.raw?.conditions || !newer.p.raw?.conditions || !(x.p.raw.grantControls || x.p.raw.sessionControls) || !(newer.p.raw.grantControls || newer.p.raw.sessionControls)) {
        reasons.push("Policy details are incomplete; configuration could not be compared.");
      } else {
        const old = payload(x.p), next = payload(newer.p);
        const assignments = p => ({ users: p.conditions.users, clientApplications: p.conditions.clientApplications });
        if (signature(assignments(old)) !== signature(assignments(next))) reasons.push("Assignments or exclusions differ; review who each version reaches.");
        const rest = p => ({ ...p, conditions: Object.fromEntries(Object.entries(p.conditions).filter(([k]) => !["users", "clientApplications"].includes(k))) });
        if (signature(rest(old)) !== signature(rest(next))) reasons.push("Conditions or controls differ; review the protection before retiring a version.");
      }
      const hard = reasons.filter((r) => /^Older version is still|incomplete|Multiple policies share/i.test(r));
      if (reasons.length && !hard.length && state(x.p) === "off" && opts.current && opts.current.has(cleanName(newer.p.name))) {
        out.push({ policy: x.p, num: x.num, ver: x.ver, newer: newer.p, newerVer: newer.ver, canDelete: true, basis: "baseline", notes: reasons.filter((r) => !/^Newer version is not On/.test(r)), reasons: [] });
        continue;
      }
      out.push({ policy: x.p, num: x.num, ver: x.ver, newer: newer.p, newerVer: newer.ver, canDelete: reasons.length === 0, reasons });
    }
    return out.sort((a, b) => a.num - b.num || cmpVer(a.ver, b.ver));
  }
  function supersededOff(list, opts) { return housekeeping(list, opts).filter(r => r.canDelete); }

  // ---------- ⇄ switch-over: finish a version change (beta 25484) ----------
  // Mihai, on Perfetti (23 Sep): an import that could not verify its new
  // versions left each one Off beside its predecessor On, and 🧹 Housekeeping
  // could only say "needs review" — nothing in ENCA could finish the change.
  // A switch-over candidate is a NEWER version that is Off while one or more
  // older versions of the same CA number are On or Report-only. The switch:
  // the newer version takes the older one's state (or Report-only first),
  // is read back in that state, and only THEN are the older versions switched
  // Off, each read back too. A newer version that cannot be verified leaves
  // the older ones exactly as they were.
  //
  // Housekeeping's reasons still apply, minus the two the switch itself
  // resolves (old still On, new not On): a pair whose names differ beyond the
  // version, or whose scope or controls differ, needs a Compare before it can
  // be ticked (needsCompare); one whose details are incomplete cannot be
  // switched here at all.
  function switchCandidates(list) {
    const st = (p) => ({ disabled: "off", enabled: "on", enabledForReportingButNotEnforced: "report", off: "off", on: "on", report: "report" })[p.raw?.state ?? p.state] || "unknown";
    const by = new Map();
    for (const r of housekeeping(list)) {
      const so = st(r.policy), sn = st(r.newer);
      // 25486: also a newer version that is already ON beside an older one
      // still On or Report-only — half a switch: only the older one has to go
      // Off. A newer version in Report-only is not offered: turning its older
      // version Off would lower enforcement.
      if ((sn !== "off" && sn !== "on") || (so !== "on" && so !== "report")) continue;
      if (!by.has(r.newer.id)) by.set(r.newer.id, { key: r.newer.id, num: r.num, newer: r.newer, newerVer: r.newerVer, newerWasOff: sn === "off", olds: [], reasons: new Set(), incomplete: false });
      const e = by.get(r.newer.id);
      e.olds.push({ policy: r.policy, ver: r.ver, state: so });
      for (const why of r.reasons) {
        if (/^Older version is still|^Newer version is not On/.test(why)) continue;
        if (/incomplete/i.test(why)) e.incomplete = true;
        e.reasons.add(why);
      }
    }
    return [...by.values()].map((e) => ({ ...e, reasons: [...e.reasons],
      targetState: !e.newerWasOff || e.olds.some((o) => o.state === "on") ? "enabled" : "enabledForReportingButNotEnforced",
      needsCompare: e.reasons.size > 0 && !e.incomplete })).sort((a, b) => a.num - b.num);
  }
  // items: switchCandidates() entries. opts.reportOnlyFirst puts every newer
  // version in Report-only instead of the older one's state.
  async function switchOver(items, opts = {}) {
    const scopes = [...AUTH_CONFIG.scopes, ...WRITE];
    const results = [];
    for (let i = 0; i < items.length; i++) {
      const it = items[i];
      if (opts.shouldStop && opts.shouldStop()) { results.push({ key: it.key, ok: false, stopped: true, error: "stopped — nothing changed" }); continue; }
      opts.onItem?.(i, "start");
      const target = opts.reportOnlyFirst && it.newerWasOff !== false ? "enabledForReportingButNotEnforced" : it.targetState;
      const r = { key: it.key, num: it.num, newerName: it.newer.name, target, ok: false, newerDone: false, oldsOff: [], oldsFailed: [] };
      try {
        const url = `/identity/conditionalAccess/policies/${it.newer.id}`;
        const fresh = await readSettled(url, null, opts.readWaits);
        if (fresh.state !== target) {
          await Graph.gpatch(url, { state: target }, scopes);
          const back = await readSettled(url, (x) => x && x.state === target, opts.readWaits);
          if (back.state !== target) throw new Error(`the new version did not read back as ${target === "enabled" ? "On" : "Report-only"} — the older version${it.olds.length === 1 ? " was" : "s were"} left as ${it.olds.length === 1 ? "it was" : "they were"}`);
        }
        r.newerDone = true;
        for (const o of it.olds) {
          const ou = `/identity/conditionalAccess/policies/${o.policy.id}`;
          try {
            await Graph.gpatch(ou, { state: "disabled" }, scopes);
            const ob = await readSettled(ou, (x) => x && x.state === "disabled", opts.readWaits);
            if (ob.state !== "disabled") throw new Error("did not read back as Off");
            r.oldsOff.push(o.policy.name);
          } catch (e) { r.oldsFailed.push({ name: o.policy.name, error: e.message || String(e) }); }
        }
        r.ok = !r.oldsFailed.length;
        if (!r.ok) r.error = `the new version is ${target === "enabled" ? "On" : "Report-only"}, but ${r.oldsFailed.map((f) => `“${f.name}” (${f.error})`).join(", ")} could not be switched Off — both apply until you switch ${r.oldsFailed.length === 1 ? "it" : "them"} Off by hand`;
      } catch (e) {
        r.error = r.error || (e.message || String(e));
      }
      results.push(r);
      opts.onItem?.(i, "end", r);
    }
    return results;
  }
  function switchReport(meta, items, results) {
    const W = { enabled: "On", enabledForReportingButNotEnforced: "Report-only", disabled: "Off" };
    const L = [`# Switch-over report — ${meta.tenant || "tenant"}`, "", `_${new Date().toISOString()}_`, ""];
    for (const it of items) {
      const r = (results || []).find((x) => x.key === it.key) || {};
      L.push(`## CA${String(it.num).padStart(3, "0")} → v${it.newerVer}`, "");
      L.push(`- **New version:** ${it.newer.name} — ${r.newerDone ? W[r.target] : "unchanged (Off)"}`);
      for (const o of it.olds) L.push(`- **Older:** ${o.policy.name} — ${r.oldsOff && r.oldsOff.includes(o.policy.name) ? "switched Off" : `still ${W[o.state === "on" ? "enabled" : "enabledForReportingButNotEnforced"]}`}`);
      L.push(`- **Result:** ${r.ok ? "done" : r.stopped ? "stopped — nothing changed" : r.error || "not run"}`, "");
    }
    L.push("Undo: switch the older version back to its previous state first, then the new version Off. The older versions are kept, Off — 🧹 Housekeeping offers them for deletion once they match the version that replaced them.");
    return L.join("\n");
  }

  // ---------- duplicates: the same policy twice (beta 25387) ---------------
  // housekeeping() above answers "is there an older VERSION of this policy",
  // and it needs a version in the name to do it (v1.0 → v3.0). A baseline
  // whose names carry no version — Joey Verlinden's — cannot be read that way,
  // so a second import simply leaves the policy in the tenant TWICE and
  // nothing said so: Courseware carries
  // CA004-Global-IdentityProtection-AnyApp-AnyPlatform-AuthenticationFlows as
  // CA018 (Off, on the deploy group) and CA019 (Report-only, All users).
  //
  // A duplicate set is one NAME carried by two or more policies, the staging
  // prefix ((NEW)/(UP)) aside. The version is PART of the name, so v1.0 beside
  // v3.0 is not a duplicate — that is the older-version case and it stays with
  // housekeeping(). The same CA number under two different names is a number
  // clash, which 🧬 Baseline reports; it is never a duplicate here.
  //
  // The verdict says what a merge would have to decide:
  //   identical  — nothing but the state differs (or nothing at all)
  //   assignment — only the six user lists differ: who each copy reaches
  //   review     — conditions, controls or a scope a merge cannot express
  //                (the guest-type selection, a workload scope) differ. Never
  //                merged here: keeping one is then a security decision.
  const USER_LISTS = ["includeUsers", "excludeUsers", "includeGroups", "excludeGroups", "includeRoles", "excludeRoles"];
  const USER_LABEL = {
    includeUsers: "users included", excludeUsers: "users excluded",
    includeGroups: "groups included", excludeGroups: "groups excluded",
    includeRoles: "directory roles included", excludeRoles: "directory roles excluded",
  };
  const STATE_WORD = { enabled: "On", enabledForReportingButNotEnforced: "Report-only", disabled: "Off" };
  // "1 group included", not "1 groups included" — the first plural word in the
  // label is the noun.
  const countLabel = (n, label) => `${n} ${n === 1 ? String(label).replace(/\b(\w+)s\b/, "$1") : label}`;
  const STATE_RANK = { enabled: 2, enabledForReportingButNotEnforced: 1, disabled: 0 };
  const rawState = (p) => (p.raw && p.raw.state)
    || ({ on: "enabled", report: "enabledForReportingButNotEnforced", off: "disabled" })[p.state] || p.state || "";
  const madeAt = (p) => String((p.raw && (p.raw.createdDateTime || p.raw.modifiedDateTime)) || "");
  const usersOf = (p) => ((p.raw && p.raw.conditions && p.raw.conditions.users) || {});

  // WHICH COPY IS THE NEWER ONE. Two copies made by two runs of the same
  // import carry the same DAY, and "created 2026-09-17" on both rows answers
  // nothing (Courseware, 18 Sep). So the set says it outright — per copy, when
  // it was created, when it was last changed, and whether it is the newer or
  // the older of the set. Two identical timestamps, or a copy the directory
  // gave no created time for, get NO claim rather than a guess.
  function ages(members) {
    const stamps = members.map((p) => ({ id: p.id, created: madeAt(p), modified: String((p.raw && p.raw.modifiedDateTime) || "") }));
    const known = stamps.filter((x) => x.created).map((x) => x.created).sort();
    const newest = known[known.length - 1], oldest = known[0];
    const two = members.length === 2;
    const uniq = new Set(known).size > 1;
    return stamps.map((x) => ({
      ...x,
      rank: x.created ? known.length - 1 - known.lastIndexOf(x.created) : null,
      label: !uniq || !x.created ? ""
        : x.created === newest ? (two ? "newer" : "newest")
        : x.created === oldest ? (two ? "older" : "oldest") : "",
    }));
  }

  function duplicates(list) {
    const sig = PolicyCompare.signature, payload = PolicyCompare.config;
    const by = new Map();
    for (const p of list || []) {
      const k = cleanName(p.name);
      if (!k) continue;
      if (!by.has(k)) by.set(k, []);
      by.get(k).push(p);
    }
    const out = [];
    for (const [key, members] of by) {
      if (members.length < 2) continue;
      // Suggested survivor first: the copy that is most live, then the OLDEST
      // object — the one every report, ticket and screenshot already names.
      const ranked = members.slice().sort((a, b) =>
        (STATE_RANK[rawState(b)] || 0) - (STATE_RANK[rawState(a)] || 0)
        || madeAt(a).localeCompare(madeAt(b))
        || String(a.seq || "").localeCompare(String(b.seq || "")));
      const reasons = [];
      let verdict = "identical";
      const complete = members.every((p) => p.raw && p.raw.conditions && (p.raw.grantControls || p.raw.sessionControls));
      if (!complete) {
        verdict = "review";
        reasons.push("Policy details are incomplete, so the copies could not be compared.");
      } else {
        const part = (p, pick) => sig(pick(payload(p)));
        const many = (pick) => new Set(members.map((p) => part(p, pick))).size > 1;
        const conds = (c) => Object.fromEntries(Object.entries(c.conditions || {}).filter(([k2]) => k2 !== "users"));
        if (many((c) => conds(c))) reasons.push("Conditions differ — the copies do not cover the same sign-ins.");
        if (many((c) => c.grantControls || null)) reasons.push("Grant controls differ — one copy grants or blocks what the other does not.");
        if (many((c) => c.sessionControls || null)) reasons.push("Session controls differ.");
        if (reasons.length) verdict = "review";
        else {
          const rest = (u) => Object.fromEntries(Object.entries(u || {}).filter(([k2]) => !USER_LISTS.includes(k2)));
          if (many((c) => rest((c.conditions || {}).users))) {
            verdict = "review";
            reasons.push("The guest, external or workload scope differs, which a merge cannot express — compare the copies and fix one by hand.");
          } else if (many((c) => USER_LISTS.map((f) => (((c.conditions || {}).users || {})[f] || [])))) {
            verdict = "assignment";
          }
        }
      }
      out.push({
        key, name: ranked[0].name, num: caNumOf(ranked[0].name),
        verdict, reasons, members: ranked, keepId: ranked[0].id,
        states: ranked.map((p) => STATE_WORD[rawState(p)] || "unknown"),
        ages: ages(ranked),
      });
    }
    return out.sort((a, b) => (a.num == null) - (b.num == null) || (a.num || 0) - (b.num || 0) || a.name.localeCompare(b.name));
  }

  // What merging ONE set would do. Pure: the UI renders it, the run executes
  // it, and both read the same object.
  //   keepId — the copy to keep; picks — the "bring across" keys it ticked
  //   ("<other policy id>:<field>", or "<id>:state");
  //   opts.reviewed — the reader ticked Reviewed on a set whose copies differ
  //   beyond who they reach. That lifts THAT refusal and nothing else: the
  //   tool refuses to decide a security question, not to be overruled on one
  //   somebody has looked at. The plan carries the flag so the report says
  //   the set was released by hand, with what differed.
  // A patch carries the FULL users block of the kept policy with the ticked
  // lists extended, because a PATCH replaces conditions.users wholesale (the
  // same shape 🔧 re-attach writes).
  function mergePlan(set, keepId, picks, opts) {
    // Only a set that WAS held back can be released: ticking Reviewed on one
    // that never needed it must not put "released by hand" in the report.
    const reviewed = !!(opts && opts.reviewed) && set.verdict === "review";
    const chosen = new Set(picks || []);
    const keep = (set.members || []).find((p) => p.id === keepId) || (set.members || [])[0];
    const others = (set.members || []).filter((p) => p !== keep);
    const adds = [];
    for (const o of others) {
      for (const f of USER_LISTS) {
        const have = usersOf(keep)[f] || [];
        // "None" is Graph's placeholder for "no users are included", not a
        // principal: adding it to a list that already names one says nothing
        // and Graph may refuse the pair (Courseware showed it as a tick
        // reading "Users included: None").
        const ids = (usersOf(o)[f] || []).filter((x) => !have.includes(x) && String(x).toLowerCase() !== "none");
        if (!ids.length) continue;
        const key = `${o.id}:${f}`;
        adds.push({ key, from: o.id, fromSeq: o.seq, field: f, label: USER_LABEL[f], ids,
          widens: /^include/.test(f), picked: chosen.has(key) });
      }
      if (rawState(o) !== rawState(keep)) {
        const key = `${o.id}:state`;
        adds.push({ key, from: o.id, fromSeq: o.seq, field: "state", label: "state",
          state: rawState(o), word: STATE_WORD[rawState(o)] || rawState(o), picked: chosen.has(key) });
      }
    }
    const lists = adds.filter((a) => a.picked && a.field !== "state");
    const state = adds.filter((a) => a.picked && a.field === "state").pop() || null;
    let patch = null;
    if (lists.length || state) {
      patch = {};
      if (lists.length) {
        const u = JSON.parse(JSON.stringify(usersOf(keep)));
        for (const a of lists) u[a.field] = [...new Set([...(u[a.field] || []), ...a.ids])];
        patch.conditions = { users: u };
      }
      if (state) patch.state = state.state;
    }
    // Refusals. A copy that is On while the kept one is not is the only
    // enforcing one: deleting it would silently stop the enforcement.
    const refusals = [];
    const keepState = state ? state.state : rawState(keep);
    for (const o of others) {
      if (rawState(o) === "enabled" && keepState !== "enabled") {
        refusals.push({ id: o.id, why: `${o.seq} is On and the copy you keep (${keep.seq}) is not — deleting it would stop that enforcement. Keep ${o.seq} instead, or switch ${keep.seq} On first.` });
      }
    }
    if (set.verdict === "review" && !reviewed) refusals.push({ id: null, why: set.reasons[0] || "the copies differ beyond who they reach" });
    return { key: set.key, name: set.name, verdict: set.verdict, reviewed, reasons: (set.reasons || []).slice(),
      keep, deletes: others, adds, lists, state, patch, refusals, canRun: !refusals.length };
  }

  // Run the merges: per set, PATCH the kept policy (verified by a read-back,
  // the same patient read every write here uses) and then DELETE each copy.
  // Partly done is a real outcome — the patch can land and a delete be refused.
  async function mergePolicies(plans, opts = {}) {
    const results = [];
    for (let i = 0; i < (plans || []).length; i++) {
      const plan = plans[i];
      if (opts.shouldStop && opts.shouldStop()) { results.push({ key: plan.key, name: plan.name, ok: false, stopped: true, error: "stopped before this set — nothing changed" }); continue; }
      opts.onItem?.(i, "start", null);
      const r = { key: plan.key, name: plan.name, keep: plan.keep, patched: false, deleted: [], ok: false, error: null };
      try {
        if (plan.patch) {
          const url = `/identity/conditionalAccess/policies/${plan.keep.id}`;
          const body = {};
          if (plan.patch.conditions) {
            const fresh = await readSettled(url, null, opts.readWaits);
            const users = stripOdata(JSON.parse(JSON.stringify((fresh && fresh.conditions && fresh.conditions.users) || {})));
            for (const a of plan.lists) users[a.field] = [...new Set([...(users[a.field] || []), ...a.ids])];
            body.conditions = { users };
          }
          if (plan.patch.state) body.state = plan.patch.state;
          await Graph.gpatch(url, body, [...AUTH_CONFIG.scopes, ...WRITE]);
          const ok = (b) => {
            if (!b) return false;
            const u = (b.conditions && b.conditions.users) || {};
            const listsIn = plan.lists.every((a) => a.ids.every((x) => (u[a.field] || []).includes(x)));
            return listsIn && (!plan.patch.state || b.state === plan.patch.state);
          };
          const back = await readSettled(url, ok, opts.readWaits);
          if (!ok(back)) throw new Error("Graph accepted the update but the kept policy does not read back with it — nothing was deleted");
          r.patched = true;
        }
        for (const d of plan.deletes) {
          try {
            await Graph.gdelete(`/identity/conditionalAccess/policies/${d.id}`, [...AUTH_CONFIG.scopes, ...WRITE]);
            r.deleted.push({ id: d.id, seq: d.seq, name: d.name, ok: true });
          } catch (e) {
            r.deleted.push({ id: d.id, seq: d.seq, name: d.name, ok: false, error: e.message || String(e) });
          }
        }
        const failed = r.deleted.filter((d) => !d.ok);
        r.ok = !failed.length;
        if (failed.length) r.error = failed.map((d) => `${d.seq}: ${d.error}`).join("; ");
      } catch (e) {
        r.error = e.message || String(e);
      }
      results.push(r);
      opts.onItem?.(i, "end", r);
    }
    return results;
  }

  function mergeReport({ tenantName, plans, results }) {
    const d = new Date();
    const pad = (n) => String(n).padStart(2, "0");
    const stamp = `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
    const res = new Map((results || []).map((r) => [r.key, r]));
    const L = ["# Conditional Access duplicate merge report", "",
      `- **Tenant:** ${tenantName || "this tenant"}`,
      `- **Date:** ${stamp}`,
      `- **Sets merged:** ${(results || []).filter((r) => r.ok).length} of ${(plans || []).length}`,
      `- **Policies deleted:** ${(results || []).reduce((n, r) => n + (r.deleted || []).filter((x) => x.ok).length, 0)}`, ""];
    for (const plan of plans || []) {
      const r = res.get(plan.key) || {};
      L.push(`## ${plan.name}`, "");
      L.push(`- **Kept:** ${plan.keep.seq} ${plan.keep.name} (${STATE_WORD[rawState(plan.keep)] || "unknown"})${r.patched ? " — updated" : " — unchanged"}`);
      if (plan.reviewed) L.push(`- **Released by hand after review:** ${(plan.reasons || []).join(" ") || "the copies differ beyond who they reach"}`);
      for (const a of plan.lists || []) L.push(`- **Brought across** from ${a.fromSeq}: ${countLabel(a.ids.length, a.label)}${a.widens ? " (widens who the policy reaches)" : ""}`);
      if (plan.state) L.push(`- **State** taken from ${plan.state.fromSeq}: ${plan.state.word}`);
      for (const x of r.deleted || []) L.push(`- **${x.ok ? "Deleted" : "NOT deleted"}:** ${x.seq} ${x.name}${x.ok ? "" : ` — ${x.error}`}`);
      if (r.stopped) L.push("- ⏹ Stopped before this set — nothing changed.");
      else if (r.error && !(r.deleted || []).some((x) => !x.ok)) L.push(`- ❌ ${r.error}`);
      L.push("");
    }
    L.push("A deleted Conditional Access policy is restorable for 30 days — ♻️ Recycle bin in 🧩 Policy building blocks.", "");
    return L.join("\n");
  }

  // ---------- dependencies: create-if-missing, build old-id → new-id maps ----------
  // Narrow a bundle to only the dependencies the chosen policies actually
  // reference, so importing one persona does not create all 97 groups. Matching
  // is by id presence in the raw policy JSON — a dependency object is kept if
  // any chosen policy mentions its id anywhere (include/exclude group, location,
  // auth strength/context, terms of use, or a {{…}} placeholder by name).
  function scopeBundle(bundle, chosenRaws) {
    const blobs = chosenRaws.map(r => JSON.stringify(r));
    // Matched as a whole JSON string value. A bare substring test made the
    // authentication context "c3" part of every import whose JSON held a GUID
    // with "c3" in it — and the import then created it (Courseware, 17 Sep).
    const used = (id) => id != null && blobs.some(b => b.includes(JSON.stringify(String(id))));
    const keep = (arr) => (arr || []).filter(x => used(x.id));
    // placeholders reference by name, e.g. {{group:CAB-SEC-U-Persona-Admins}}
    const usedName = (name) => name && blobs.some(b => b.includes(`:${name}}}`));
    return {
      ...bundle,
      policies: chosenRaws,
      groups: (bundle.groups || []).filter(g => used(g.id) || usedName(g.displayName)),
      namedLocations: keep(bundle.namedLocations),
      authStrengths: keep(bundle.authStrengths),
      authContexts: keep(bundle.authContexts),
      termsOfUse: keep(bundle.termsOfUse),
    };
  }

  async function ensureDependencies(bundle, onStatus, opts = {}) {
    // Prepared here if the caller did not, so no path can write a source group
    // id into a policy (see prepareBundle).
    if (bundle && !bundle.prepared) bundle = prepareBundle(bundle);
    // Policies being replaced keep their current tenant assignment, so they need
    // no deploy persona group — don't create one just for them.
    const matchedNames = new Set(opts.matchedNames || []);
    const maps = { group: {}, loc: {}, strength: {}, ctx: {}, tou: {}, ph: {}, groupFailed: {}, groupNames: {} };
    // missingTou: ToU display names the tenant lacks. A ToU has no Graph create
    // API (the PDF/localised content must be uploaded in the portal), so these
    // are collected for the report as a to-create checklist rather than a
    // generic warning.
    const log = { created: [], reused: [], warnings: [], missingTou: [], placed: [], placeFailed: [], unplaced: [], groupNotes: (bundle.groupNotes || []).slice() };
    const noteMissingTou = (name) => { if (name && !log.missingTou.includes(name)) log.missingTou.push(name); };
    // Groups are created as ORDINARY security groups. They were role-assignable
    // until build 254; the baseline moved off that, because a role-assignable
    // group's members can only be changed by Global Administrator or Privileged
    // Role Administrator — neither of which can be assigned at AU scope — so a
    // role-assignable group inside a restricted AU has nobody who can edit it.
    // Dynamic groups keep their membership rule. Say which, accurately.
    const noteGroup = (g, label) => {
      const kind = !g.created ? "" : g.dynamic ? " (dynamic, membership rule preserved)" : " (assigned)";
      (g.created ? log.created : log.reused).push(`${label}${kind}`);
    };

    // ---- template placeholders ({{group:…}} / {{location:…}} / {{authstrength:…}}) ----
    const placeholders = collectPlaceholders(bundle.policies);
    if (placeholders.length) {
      onStatus?.(`Resolving ${placeholders.length} template placeholder(s)…`);
      const key = (p) => `{{${p.kind}:${p.name}}}`;
      let locs = null, strengths = null, ctxs = null, tous = null;
      for (const p of placeholders) {
        try {
          if (p.kind === "group") {
            // create-if-missing (from the template if we have one)
            const tpl = Assign.templates().find(t => t.displayName === p.name) || { displayName: p.name };
            const g = await Assign.createGroup(tpl);
            maps.ph[key(p)] = g.id;
            noteGroup(g, `Group (template): ${p.name}`);
          } else if (p.kind === "location") {
            locs = locs || await Graph.ggetAll("/identity/conditionalAccess/namedLocations");
            const f = locs.find(x => x.displayName === p.name);
            if (f) { maps.ph[key(p)] = f.id; log.reused.push(`Named location: ${p.name}`); }
            else log.warnings.push(`Named location "${p.name}" not found in this tenant — policies using it are skipped. Create it first, then re-import.`);
          } else if (p.kind === "authstrength") {
            strengths = strengths || await Graph.ggetAll("/policies/authenticationStrengthPolicies");
            const f = strengths.find(x => x.displayName === p.name);
            if (f) { maps.ph[key(p)] = f.id; log.reused.push(`Auth strength: ${p.name}`); }
            else log.warnings.push(`Authentication strength "${p.name}" not found in this tenant — policies using it are skipped. Create it first, then re-import.`);
          } else if (p.kind === "authcontext") {
            ctxs = ctxs || await Graph.ggetAll("/identity/conditionalAccess/authenticationContextClassReferences");
            const f = ctxs.find(x => x.displayName === p.name || x.id === p.name);
            if (f) { maps.ph[key(p)] = f.id; log.reused.push(`Auth context: ${p.name}`); }
            else log.warnings.push(`Authentication context "${p.name}" not found in this tenant — policies using it are skipped.`);
          } else if (p.kind === "tou") {
            tous = tous || await Graph.ggetAll("/identityGovernance/termsOfUse/agreements", [...AUTH_CONFIG.scopes, "Agreement.Read.All"]);
            const f = tous.find(x => x.displayName === p.name);
            if (f) { maps.ph[key(p)] = f.id; log.reused.push(`Terms of use: ${p.name}`); }
            else noteMissingTou(p.name);
          }
        } catch (e) { log.warnings.push(`Placeholder ${key(p)}: ${e.message}`); }
      }
    }

    // ---- applications referenced by the policies -------------------------
    // A policy may only name an app that has a service principal here. The
    // baseline excludes Microsoft first-party apps (Defender for Endpoint,
    // Defender for Mobile TVM, Device Registration Service) that a tenant which
    // has never used them won't have — and Graph answers a missing one with a
    // bare 400 on the whole policy, naming nothing. Instantiate them first.
    const apps = appRefs(bundle.policies);
    // Apps that still have no service principal after the create pass. Kept so
    // importPolicies can retry a rejected policy without them rather than lose
    // the whole policy over an exclusion the tenant cannot express.
    maps.missingApps = new Set();
    if (apps.length) {
      onStatus?.(`Checking ${apps.length} referenced application(s)…`);
      let present = new Set();
      try { present = await Graph.existingAppIds(apps); } catch (e) { console.warn("app check failed", e.message); }
      const missing = apps.filter((a) => !present.has(a));
      // 33006: a service principal made here is not yet known to Conditional
      // Access — gimi, 20 Oct 2026: three created at 06:21:18-19, CA001 (it
      // excludes Azure Windows VM Sign-In) posted a second later and got a
      // bare 400. Remember which ones are fresh, and when: importPolicies
      // waits for them instead of failing the policy.
      maps.freshApps = maps.freshApps || new Map();
      for (const appId of missing) {
        try {
          const sp = await Graph.createServicePrincipal(appId);
          maps.freshApps.set(appId, Date.now());
          log.created.push(`Service principal: ${sp.displayName || appId} (${appId})`);
        } catch (e) {
          maps.missingApps.add(appId);
          log.warnings.push(`${appLabel(appId)} has no service principal in this tenant and could not be created (${e.message}). `
            + `A policy that includes or excludes it is rejected by Graph with a bare 400, so that policy is not created. Add the app to the tenant and import again: only what is missing is created.`);
        }
      }
    }

    // persona groups needed by the policies themselves (not the replaced ones)
    // (an E-Admins policy is imported as-is: it never gets a deploy group)
    // 33203 (e04): opts.deployGroups — an As shipped import also makes sure
    // the deploy group of every persona it lands exists, EMPTY and attached
    // to nothing, so 🚀 Trial on deployment group has a group to move a
    // policy onto. Not for a policy that can never be tried on one
    // (DgTrial.rule: E-Admins, CA000/CA006/CA099/CA1009, SMB CA001–CA005).
    const trialable = (p) => typeof DgTrial === "undefined" || DgTrial.rule({ name: p.displayName, raw: p }, { catalogId: bundle.catalogId }).ok;
    const staged = (p) => !matchedNames.has(p.displayName);
    const personaNames = [...new Set(bundle.policies.filter(p => !isEAdmins(p.displayName) && (staged(p) || (opts.deployGroups && trialable(p)))).map(p => personaOf(p.displayName)).filter(Boolean).map(p => PERSONA_GROUPS[p]).filter(Boolean))];
    const stagedNames = new Set(bundle.policies.filter(p => staged(p) && !isEAdmins(p.displayName)).map(p => PERSONA_GROUPS[personaOf(p.displayName)]).filter(Boolean));
    maps.personaGroupIds = {};
    maps.trialOriginals = {};
    for (const gname of personaNames) {
      onStatus?.(`${stagedNames.has(gname) ? "Persona" : "Deploy"} group ${gname}…`);
      try {
        const g = await Assign.createGroup({ displayName: gname });
        maps.personaGroupIds[gname] = g.id;
        noteGroup(g, stagedNames.has(gname) ? `Group (persona): ${gname}` : `Group (deploy, empty — for 🚀 Trial on deployment group): ${gname}`);
      } catch (e) { log.warnings.push(`${stagedNames.has(gname) ? "Persona" : "Deploy"} group ${gname}: ${e.message}`); }
    }

    // Placement into the persona's restricted AU, when the caller supplied a
    // code -> auId map from the preflight. Only groups this run CREATED are
    // placed: a group that already existed may be somewhere deliberately, and
    // filing it into a vault is not the import's decision to make.
    const auByCode = opts.auByCode || null;
    const personas = auByCode ? groupPersonas(bundle, bundle.policies) : null;

    // What the directory holds, read once — see directoryIdsToCheck().
    const dirIds = directoryIdsToCheck(bundle);
    maps.directory = dirIds.length ? await readDirectoryIds(dirIds) : { ids: new Set(), error: null };
    if (maps.directory.error) {
      log.warnings.push(`The directory could not be read to confirm the users and groups the policies name by id (${maps.directory.error}) — a policy that names one is held back rather than created on an unconfirmed reference.`);
    }
    // A source id that means exactly one group maps straight to it too, for a
    // caller still holding the unprepared policies.
    const bySource = new Map();
    for (const g of bundle.groups || []) for (const s of g.srcIds || []) bySource.set(s, bySource.has(s) ? null : g.id);
    const alsoBySource = (raw, id) => { for (const s of raw.srcIds || []) if (bySource.get(s) === raw.id) maps.group[s] = id; };

    for (const raw of bundle.groups) {
      onStatus?.(`Group ${raw.displayName}…`);
      let created = null;
      maps.groupNames[raw.id] = raw.displayName;
      // a backup restored into the tenant it came from binds to the same object
      const same = !bundle.fromRepository && (raw.srcIds || []).find((s) => maps.directory.ids.has(lower(s)));
      if (same) {
        maps.group[raw.id] = same;
        alsoBySource(raw, same);
        log.reused.push(`Group: ${raw.displayName} (the same object as in the backup)`);
        continue;
      }
      try {
        const dyn = (raw.groupTypes || []).includes("DynamicMembership");
        const g = await Assign.createGroup({ displayName: raw.displayName, description: raw.description, mailNickname: raw.mailNickname, dynamic: dyn, membershipRule: raw.membershipRule });
        if (!g || !g.id) throw new Error("the create returned no group id");
        maps.group[raw.id] = g.id;
        alsoBySource(raw, g.id);
        noteGroup(g, `Group: ${raw.displayName}${raw.renamedFrom ? ` (the file calls it ${raw.renamedFrom.join(" / ")})` : ""}`);
        if (g.created) created = g;
      } catch (e) {
        // Recorded against the key: every policy naming this group fails with
        // this reason instead of landing on a group that does not exist.
        maps.groupFailed[raw.id] = e.message || String(e);
        log.warnings.push(`Group ${raw.displayName}: ${e.message} — every policy that names it is held back, rather than created pointing at a group that does not exist.`);
        continue;
      }

      if (!created || !auByCode) continue;
      const info = personas.get(raw.id);
      const code = info ? info.code : null;
      const auId = code ? auByCode[code] : null;
      if (!auId) {
        // Not placing is a decision, so it is recorded as one. An unplaced
        // group is unprotected, and silence would read as "protected".
        log.unplaced.push({ name: raw.displayName, code,
          why: !code ? (info && info.why) || "no persona could be read from the policies that use it"
             : `no restricted unit for ${code} — it was missing at preflight and not created` });
        continue;
      }
      onStatus?.(`Protecting ${raw.displayName}…`);
      try {
        await Graph.gpost(`/administrativeUnits/${auId}/members/$ref`,
          { "@odata.id": `https://graph.microsoft.com/beta/groups/${created.id}` });
        log.placed.push({ name: raw.displayName, code });
      } catch (e) {
        // Reported, never swallowed: the group exists and the policy will use
        // it either way, so this failure is invisible unless it is said.
        log.placeFailed.push({ name: raw.displayName, code, error: e.message || String(e) });
        log.warnings.push(`${raw.displayName} was created but NOT added to ${Rmau.auName(code)}: ${e.message || e} — the group is live and unprotected.`);
      }
    }

    // Named locations. Read whenever a policy names one by id, so a reference
    // no file explains can be checked against what the tenant has (locKnown).
    const namesLocations = (bundle.policies || []).some((p) => {
      const l = p.conditions && p.conditions.locations;
      return !!l && [...(l.includeLocations || []), ...(l.excludeLocations || [])].some(isGuidStr);
    });
    if ((bundle.namedLocations || []).length || namesLocations) {
      onStatus?.("Named locations…");
      let existing = [];
      try {
        existing = await Graph.ggetAll("/identity/conditionalAccess/namedLocations");
        maps.locKnown = new Set(existing.map((x) => lower(x.id)));
      } catch (e) { maps.locKnownError = e.message || String(e); }
      for (const raw of bundle.namedLocations || []) {
        const t = raw["@odata.type"] || "";
        if (/compliantNetwork/i.test(t) || lower(raw.id) === COMPLIANT_NETWORK_ID) {
          maps.loc[raw.id] = COMPLIANT_NETWORK_ID;
          log.reused.push(`Named location: ${raw.displayName} (Microsoft's compliant network location — referenced, never created; it applies once Global Secure Access signaling is enabled for Conditional Access)`);
          continue;
        }
        const found = existing.find(x => x.displayName === raw.displayName);
        if (found) { maps.loc[raw.id] = found.id; log.reused.push(`Named location: ${raw.displayName}`); continue; }
        try {
          if (!/country|ipNamedLocation/i.test(t) && !Array.isArray(raw.ipRanges)) {
            throw new Error(`${t.replace("#microsoft.graph.", "") || "this kind of location"} cannot be created through Graph — create it in the portal, then import again`);
          }
          const body = /country/i.test(t)
            ? { "@odata.type": "#microsoft.graph.countryNamedLocation", displayName: raw.displayName, countriesAndRegions: raw.countriesAndRegions || [], includeUnknownCountriesAndRegions: !!raw.includeUnknownCountriesAndRegions, countryLookupMethod: raw.countryLookupMethod || "clientIpAddress" }
            : { "@odata.type": "#microsoft.graph.ipNamedLocation", displayName: raw.displayName, isTrusted: !!raw.isTrusted, ipRanges: (raw.ipRanges || []).map(r => ({ "@odata.type": r["@odata.type"] || "#microsoft.graph.iPv4CidrRange", cidrAddress: r.cidrAddress })) };
          const created = await Graph.gpost("/identity/conditionalAccess/namedLocations", body, [...AUTH_CONFIG.scopes, ...WRITE]);
          maps.loc[raw.id] = created.id;
          // 33104: a location made here is not yet known to Conditional Access
          // either — remember it, as the service principals are (postFresh)
          (maps.freshLocs = maps.freshLocs || new Map()).set(lower(created.id), { at: Date.now(), name: raw.displayName });
          log.created.push(`Named location: ${raw.displayName}`);
        } catch (e) {
          // 32902: recorded, so the policies that name it fail BEFORE their
          // create with this reason — not after it with a bare 400
          (maps.locFailed = maps.locFailed || {})[raw.id] = { name: raw.displayName, error: e.message || String(e) };
          log.warnings.push(`Named location ${raw.displayName}: ${e.message}`);
        }
      }
    }

    if (bundle.authStrengths.length) {
      onStatus?.("Authentication strengths…");
      let existing = [], readErr = null;
      try { existing = await Graph.ggetAll("/policies/authenticationStrengthPolicies"); } catch (e) { readErr = e.message || String(e); }
      if (readErr) log.warnings.push(`The authentication strengths could not be read (${readErr}) — a custom strength this file names is created, and may duplicate one the tenant already has.`);
      for (const raw of bundle.authStrengths) {
        const found = existing.find(x => x.displayName === raw.displayName || x.id === raw.id);
        if (found) { maps.strength[raw.id] = found.id; log.reused.push(`Auth strength: ${raw.displayName}`); continue; }
        if (raw.policyType === "builtIn") { maps.strength[raw.id] = raw.id; log.reused.push(`Auth strength (built-in): ${raw.displayName}`); continue; }
        // 32902: a custom strength with exactly the same methods under
        // another name is the same strength — reused rather than made again
        // (a tenant holds at most 15 custom strengths). gimi holds SMB 1.0's
        // "SMB - FIDO2 security key" (fido2); SMB 1.0.1 calls the same thing
        // "SMB - Passkey (FIDO2)".
        const same = existing.find((x) => x.policyType !== "builtIn" && String(x.policyType).toLowerCase() !== "builtin" && sameCombinations(x.allowedCombinations, raw.allowedCombinations));
        if (same) { maps.strength[raw.id] = same.id; log.reused.push(`Auth strength: ${raw.displayName} — the tenant's “${same.displayName}” allows exactly the same methods, reused`); continue; }
        try {
          const created = await Graph.gpost("/policies/authenticationStrengthPolicies",
            { displayName: raw.displayName, description: raw.description || "", allowedCombinations: raw.allowedCombinations || [] },
            [...AUTH_CONFIG.scopes, ...STRENGTH_WRITE]);
          maps.strength[raw.id] = created.id;
          (maps.freshStrengths = maps.freshStrengths || new Map()).set(lower(created.id), { at: Date.now(), name: raw.displayName });
          log.created.push(`Auth strength: ${raw.displayName}`);
        } catch (e) {
          (maps.strengthFailed = maps.strengthFailed || {})[raw.id] = { name: raw.displayName, error: e.message || String(e) };
          log.warnings.push(`Auth strength ${raw.displayName}: ${e.message}`);
        }
      }
    }

    if (bundle.authContexts.length) {
      onStatus?.("Authentication contexts…");
      let existing = [];
      try { existing = await Graph.ggetAll("/identity/conditionalAccess/authenticationContextClassReferences"); } catch {}
      for (const raw of bundle.authContexts) {
        if (existing.some(x => x.id === raw.id)) { maps.ctx[raw.id] = raw.id; log.reused.push(`Auth context: ${raw.displayName} (${raw.id})`); continue; }
        try {
          await Graph.gpatch(`/identity/conditionalAccess/authenticationContextClassReferences/${raw.id}`,
            { id: raw.id, displayName: raw.displayName, description: raw.description || "", isAvailable: raw.isAvailable !== false });
          maps.ctx[raw.id] = raw.id;
          log.created.push(`Auth context: ${raw.displayName} (${raw.id})`);
        } catch (e) { log.warnings.push(`Auth context ${raw.displayName}: ${e.message}`); }
      }
    }

    if (bundle.termsOfUse.length) {
      onStatus?.("Terms of use (lookup only)…");
      let existing = [];
      try { existing = await Graph.ggetAll("/identityGovernance/termsOfUse/agreements", [...AUTH_CONFIG.scopes, "Agreement.Read.All"]); } catch {}
      for (const raw of bundle.termsOfUse) {
        const found = existing.find(x => x.displayName === raw.displayName);
        if (found) { maps.tou[raw.id] = found.id; log.reused.push(`Terms of use: ${raw.displayName}`); }
        else noteMissingTou(raw.displayName);
      }
    }

    return { maps, log };
  }

  // ---------- build the create payload for one policy ----------
  const stripOdata = (o) => {
    if (Array.isArray(o)) return o.map(stripOdata);
    if (o && typeof o === "object") {
      const r = {};
      for (const [k, v] of Object.entries(o)) {
        if (k.startsWith("#")) continue;
        // keep a genuine type discriminator (derived types need it), drop the
        // links and the sibling "xxx@odata.type": "#Collection(String)" hints
        if (k.includes("@odata") && !(k === "@odata.type" && typeof v === "string" && v.startsWith("#microsoft.graph."))) continue;
        r[k] = stripOdata(v);
      }
      return r;
    }
    return o;
  };

  // A create does not need a property it leaves unset, and an export carries
  // dozens of them as null — Joey's files carry conditions.agents: null on all
  // 38 policies, a preview property a tenant may not know. Omitting a null is
  // the same request, minus a 400 over a property this tenant does not have.
  const dropNulls = (o) => {
    if (Array.isArray(o)) return o.map(dropNulls);
    if (o && typeof o === "object") {
      const r = {};
      for (const [k, v] of Object.entries(o)) if (v !== null && v !== undefined) r[k] = dropNulls(v);
      return r;
    }
    return o;
  };

  // keepAssignment: 🔀 switch baseline — the assignment as the baseline
  // ships it (its own groups, remapped to the ones this import created),
  // not the deploy persona group and not the replaced policy's scoping.
  function buildPolicyPayload(raw, maps, personaGroupId, warnings, asIs = false, matchFrom = null, keepAssignment = false) {
    const ph = maps.ph || {};
    // resolve a value that may be a template placeholder, a known old id, or a literal
    const resolveRef = (v, kindMap) => {
      const p = parsePlaceholder(v);
      if (p) {
        const hit = ph[`{{${p.kind}:${p.name}}}`];
        if (hit) return hit;
        throw new Error(`unresolved ${p.kind} "${p.name}" — create it in this tenant first`);
      }
      return (kindMap && kindMap[v]) || v;
    };
    const p = dropNulls(stripOdata(JSON.parse(JSON.stringify(raw))));
    delete p.id; delete p.createdDateTime; delete p.modifiedDateTime; delete p.templateId; delete p.partialEnablementStrategy; delete p.deletedDateTime;
    if (!asIs) p.state = "disabled"; // always import as Off — except E-Admins (as-is)
    // Match & replace is a seamless swap: the new version takes over in the SAME
    // state as the policy it supersedes (which importPolicies then switches Off).
    if (matchFrom && matchFrom.state) p.state = matchFrom.state;
    const c = p.conditions = p.conditions || {};
    const u = c.users = c.users || {};

    // A group reference resolves to THIS tenant's id or the policy fails. A
    // name key (prepareBundle) resolves through the groups this import created
    // or found; a bare GUID no file explains must be one the directory holds,
    // whenever the import read the directory (maps.directory).
    const dir = maps.directory || null;
    const groupRef = (v) => {
      if (isGroupKey(v)) {
        const hit = maps.group && maps.group[v];
        if (hit) return hit;
        const name = (maps.groupNames && maps.groupNames[v]) || safeDecode(v.slice(GROUP_KEY.length, -1));
        const why = maps.groupFailed && maps.groupFailed[v];
        throw new Error(`group “${name}” ${why ? `could not be created (${why})` : "was not created or found in this tenant"} — the policy was not created, so it cannot point at a group that does not exist`);
      }
      const r = resolveRef(v, maps.group);
      if (dir && isGuidStr(r) && r === v && !(maps.group && maps.group[v]) && !(dir.ids && dir.ids.has(lower(v)))) {
        throw new Error(`group ${v} is not in this import and ${dir.error ? `could not be confirmed in this tenant (${dir.error})` : "does not exist in this tenant"} — the policy was not created`);
      }
      return r;
    };
    const mapGroups = (arr) => (arr || []).map(groupRef);
    // In an as-shipped assignment a user named by id has to exist here too.
    const checkUsers = () => {
      if (!dir) return;
      const foreign = [...(u.includeUsers || []), ...(u.excludeUsers || [])].filter((x) => isGuidStr(x) && !(dir.ids && dir.ids.has(lower(x))));
      if (foreign.length) {
        throw new Error(`${foreign.length} user reference${foreign.length === 1 ? "" : "s"} (${foreign.slice(0, 2).join(", ")}${foreign.length > 2 ? ", …" : ""}) ${dir.error ? "could not be confirmed in this tenant" : `${foreign.length === 1 ? "does" : "do"} not exist in this tenant`} — the policy was not created`);
      }
    };

    if (matchFrom) {
      // Match & replace: this CA number already exists in the tenant. Keep the
      // NEW version's controls/conditions, but take the whole USER assignment
      // (include/exclude users, groups, roles, guests) verbatim from the policy
      // already deployed — those ids are valid in this tenant. The old policy is
      // disabled afterwards by importPolicies.
      // The newer baseline version may ADD exclusion groups the current policy
      // doesn't have (e.g. a new break-glass / TeamsSharedDevices exclusion) —
      // those must not be lost, so they are merged onto the kept assignment.
      const newExcludeGroups = Array.isArray(u.excludeGroups) ? u.excludeGroups.slice() : [];
      // 32817: the same for excluded ROLES (SMB Basic 1.0.1 leaves the directory
      // sync roles out) — a role template id is the same in every tenant.
      const newExcludeRoles = Array.isArray(u.excludeRoles) ? u.excludeRoles.slice() : [];
      const eu = (matchFrom.conditions && matchFrom.conditions.users) || {};
      u.includeUsers = Array.isArray(eu.includeUsers) ? [...eu.includeUsers] : ["None"];
      u.includeGroups = Array.isArray(eu.includeGroups) ? [...eu.includeGroups] : [];
      u.includeRoles = Array.isArray(eu.includeRoles) ? [...eu.includeRoles] : [];
      u.excludeUsers = Array.isArray(eu.excludeUsers) ? [...eu.excludeUsers] : [];
      u.excludeGroups = Array.isArray(eu.excludeGroups) ? [...eu.excludeGroups] : [];
      u.excludeRoles = Array.isArray(eu.excludeRoles) ? [...eu.excludeRoles] : [];
      if (eu.includeGuestsOrExternalUsers) u.includeGuestsOrExternalUsers = eu.includeGuestsOrExternalUsers; else delete u.includeGuestsOrExternalUsers;
      if (eu.excludeGuestsOrExternalUsers) u.excludeGuestsOrExternalUsers = eu.excludeGuestsOrExternalUsers; else delete u.excludeGuestsOrExternalUsers;
      // merge in the newer version's exclusion groups (placeholders resolve to
      // create-if-missing groups; ids remap through the backup's Groups folder)
      let added = 0;
      for (const ref of newExcludeGroups) {
        let id;
        try { id = groupRef(ref); }
        catch (e) { throw new Error(`Required exclusion could not be resolved: ${e.message}`); }
        if (id && !u.excludeGroups.includes(id)) { u.excludeGroups.push(id); added++; }
      }
      let addedRoles = 0;
      for (const r of newExcludeRoles) if (r && !u.excludeRoles.includes(r)) { u.excludeRoles.push(r); addedRoles++; }
      if (added) warnings.push(`${raw.displayName}: kept the current assignment and merged ${added} new exclusion group(s) introduced by this baseline version.`);
      if (addedRoles) warnings.push(`${raw.displayName}: kept the current assignment and merged ${addedRoles} excluded role(s) introduced by this baseline version.`);
    } else if (asIs || keepAssignment || isWorkloadIdentity(raw)) {
      // as-is, a baseline switch, or a workload-identity policy: keep the
      // assignment exactly as it is. Injecting a persona group into a
      // clientApplications-scoped policy makes Graph reject the create outright.
      checkUsers();
      u.includeGroups = mapGroups(u.includeGroups);
      u.excludeGroups = mapGroups(u.excludeGroups);
      const ca = c.clientApplications;
      if (ca) {
        ca.includeServicePrincipals = (ca.includeServicePrincipals || []).slice();
        ca.excludeServicePrincipals = (ca.excludeServicePrincipals || []).slice();
      }
    } else {
      // include assignment → persona deploy group
      if (personaGroupId) {
        // 33203 (e06): the include the file ships — groups (as THIS tenant's
        // ids), directory roles, the guest clause — kept for ↩ Back to
        // persona. The remap below drops all three; at Leeuwendaal CA100
        // and CA113–CA116 lost 132 roles that way with no road back.
        if (maps.trialOriginals) {
          try {
            maps.trialOriginals[raw.displayName] = {
              includeUsers: (u.includeUsers || []).filter((x) => !parsePlaceholder(x)),
              includeGroups: mapGroups(u.includeGroups),
              includeRoles: (u.includeRoles || []).slice(),
              includeGuestsOrExternalUsers: u.includeGuestsOrExternalUsers ? JSON.parse(JSON.stringify(u.includeGuestsOrExternalUsers)) : null,
            };
          } catch (e) { maps.trialOriginals[raw.displayName] = null; warnings.push(`${raw.displayName}: its shipped include could not be resolved in this tenant (${e.message}) — ↩ Back to persona will rebuild it from the catalog`); }
        }
        u.includeUsers = ["None"];
        u.includeGroups = [personaGroupId];
        u.includeRoles = [];
        delete u.includeGuestsOrExternalUsers;
      } else {
        u.includeGroups = mapGroups(u.includeGroups);
      }
      // A source user exclusion cannot be discarded without broadening the policy.
      const specials = ["All", "None", "GuestsOrExternalUsers"];
      const droppedUsers = (u.excludeUsers || []).filter(x => !specials.includes(x) && !parsePlaceholder(x));
      if (droppedUsers.length || (u.excludeUsers || []).some(parsePlaceholder)) {
        throw new Error("Source user exclusions cannot be mapped automatically. Resolve them in the import source before deploying this policy.");
      }
      u.excludeUsers = (u.excludeUsers || []).filter(x => specials.includes(x));
      u.excludeGroups = mapGroups(u.excludeGroups);
    }
    // locations → placeholders / remap
    if (c.locations) {
      for (const k of ["includeLocations", "excludeLocations"]) {
        if (!c.locations[k]) continue;
        c.locations[k] = c.locations[k].flatMap(id => {
          if (id === "All" || id === "AllTrusted" || id === "AllCompliantNetworkLocations") return [id];
          if (lower(id) === COMPLIANT_NETWORK_ID) return [COMPLIANT_NETWORK_ID];
          let v;
          try { v = resolveRef(id, maps.loc); }
          catch (e) { throw new Error(`${e.message} (named location)`); } // location is material — fail the policy
          if (isGuidStr(v) && v === id && !(maps.loc && maps.loc[id]) && maps.locKnown && !maps.locKnown.has(lower(id))) {
            throw new Error(`named location ${id} is not in this import and does not exist in this tenant — the policy was not created`);
          }
          return [v];
        });
      }
    }
    // grant controls: auth strength + terms of use.
    // A source id that is neither a placeholder nor in the dependency map
    // passes through as a literal — valid for built-ins, a guaranteed 400 for
    // tenant-local objects like a terms of use. In match & replace there is a
    // better answer than failing: the policy being replaced already carries
    // ids that work in THIS tenant, so an unmappable source id falls back to
    // the existing policy's counterpart.
    const unmapped = (v, kindMap) => !parsePlaceholder(v) && !((kindMap || {})[v]);
    if (p.grantControls?.authenticationStrength) {
      // built-in strength ids are identical across tenants; placeholders resolve by name
      const sid = p.grantControls.authenticationStrength.id;
      const exStrength = matchFrom?.grantControls?.authenticationStrength?.id || null;
      // built-in strengths sit in a fixed well-known id range — those pass
      // through untouched; only a custom strength the map can't place falls
      // back to the replaced policy's strength.
      const builtIn = /^00000000-0000-0000-0000-0000000000/i.test(String(sid));
      if (matchFrom && exStrength && !builtIn && unmapped(sid, maps.strength)) {
        p.grantControls.authenticationStrength = { id: exStrength };
        warnings.push(`${raw.displayName}: the source authentication-strength id could not be mapped to this tenant — kept the strength of the policy it replaces.`);
      } else {
        p.grantControls.authenticationStrength = { id: resolveRef(sid, maps.strength) };
      }
    }
    if (p.grantControls?.termsOfUse?.length) {
      const exTou = matchFrom?.grantControls?.termsOfUse || [];
      if (matchFrom && exTou.length && p.grantControls.termsOfUse.every((id) => unmapped(id, maps.tou))) {
        p.grantControls.termsOfUse = [...exTou];
        warnings.push(`${raw.displayName}: the source terms-of-use id could not be mapped to this tenant — kept the terms of use of the policy it replaces.`);
      } else {
        p.grantControls.termsOfUse = p.grantControls.termsOfUse.map(id => resolveRef(id, maps.tou));
      }
    }
    if (c.applications?.includeAuthenticationContextClassReferences?.length) {
      c.applications.includeAuthenticationContextClassReferences =
        c.applications.includeAuthenticationContextClassReferences.map(id => resolveRef(id, maps.ctx));
    }
    // auth contexts keep their ids (ensured earlier)
    return p;
  }

  // ---------- reads after a write (beta 25385) ----------
  // Conditional Access is eventually consistent. A policy created a moment ago
  // can answer 404 to a read by its own id, and one just patched can read back
  // as it was: Courseware, 17 Sep — six E-Admins policies were created, the
  // read that followed said they did not exist, and all six were reported as
  // failed. So a read after a write is repeated with a short backoff:
  //   * a 404 is retried on the long schedule (about 20 s) before it counts;
  //   * `until` (optional) is the answer being waited for — a stale read is
  //     retried on the short schedule; after that the last read is returned
  //     and the caller judges it.
  const READ_WAITS = { missing: [1000, 2000, 3000, 5000, 8000], stale: [1000, 2000, 4000] };
  const pause = (ms) => new Promise((r) => setTimeout(r, ms));
  async function readSettled(url, until, waits) {
    const w = waits || READ_WAITS;
    let missing = 0, stale = 0, last;
    for (;;) {
      try {
        last = await Graph.gget(url);
      } catch (e) {
        if (!/\(404\)|ResourceNotFound|does not exist/i.test(e.message || "") || missing >= w.missing.length) throw e;
        await pause(w.missing[missing++]);
        continue;
      }
      if (!until || until(last) || stale >= w.stale.length) return last;
      await pause(w.stale[stale++]);
    }
  }

  // ---------- a write right after a create (beta 32902) ----------
  // The read-back is not the only thing that can land on a replica that has
  // not seen the policy yet: the PATCH that sets its state can too. gimi, 19
  // Oct (SMB Basic, Land as Report-only): CA001, CA004, CA006 and CA104 went
  // Report-only, while CA002, CA003, CA005, CA101, CA102 and CA901 — read
  // back fine a moment earlier — stayed Off with no update in the audit log:
  // the state write was answered "does not exist" (or the write guard's own
  // read was) and the run took that for Entra refusing Report-only. So a
  // state write is repeated on an answer that says "not here yet / busy",
  // and only a real refusal (a 400 that is not one of those) is final.
  const TRANSIENT_WRITE = /\((404|409|412|423|429|500|502|503|504)\)|ResourceNotFound|does not exist|temporarily|try again|snapshot changed/i;
  const WRITE_WAITS = [1500, 3000, 6000, 10000];
  async function patchSettled(url, body, scopes, waits) {
    const w = (waits && (waits.write || waits.missing)) || WRITE_WAITS;
    for (let n = 0; ; n++) {
      try { return await Graph.gpatch(url, body, scopes); }
      catch (e) {
        if (!TRANSIENT_WRITE.test(e.message || "") || n >= w.length) throw e;
        await pause(w[n]);
      }
    }
  }

  // ---------- Conditional Access for agents: the WRITE shape (beta 25384) ----------
  // An export is a READ. Graph's "Create conditionalAccessPolicy" (beta,
  // examples 5–9) documents a different body for agent policies than the one a
  // GET returns, and Joey's June 2026 files are GETs:
  //   * agent identities — the read carries an empty includeServicePrincipals
  //     beside includeAgentIdServicePrincipals and a users block of "None";
  //     the documented create has neither, only the agent-id lists;
  //   * agents' user accounts — the read carries conditions.agents
  //     (includeAgentUsers); the documented create names them as users,
  //     includeUsers "AllAgentIdUsers", and has no agents object at all.
  // Graph refused all five of Joey's agent policies with a bare 400 on
  // Courseware (17 Sep, beta 25382). So an agent policy is written in the
  // documented shape, without OData annotations; what could not be expressed
  // is a reason (blocked), never a silent guess.
  const isNoneUsers = (u) => {
    if (!u || typeof u !== "object") return false;
    const inc = u.includeUsers || [];
    const empty = (k) => !(u[k] || []).length;
    return inc.length === 1 && inc[0] === "None" && empty("excludeUsers") && empty("includeGroups") && empty("excludeGroups")
      && empty("includeRoles") && empty("excludeRoles") && !u.includeGuestsOrExternalUsers && !u.excludeGuestsOrExternalUsers;
  };
  const noAnnotations = (o) => {
    if (Array.isArray(o)) return o.map(noAnnotations);
    if (o && typeof o === "object") {
      const r = {};
      for (const [k, v] of Object.entries(o)) if (!k.includes("@odata")) r[k] = noAnnotations(v);
      return r;
    }
    return o;
  };
  function agentWriteShape(src) {
    const p = noAnnotations(JSON.parse(JSON.stringify(src || {})));
    const c = p.conditions || (p.conditions = {});
    const notes = [];
    const ca = c.clientApplications;
    if (ca && (ca.includeAgentIdServicePrincipals || []).length) {
      for (const k of ["includeServicePrincipals", "excludeServicePrincipals"]) if (Array.isArray(ca[k]) && !ca[k].length) delete ca[k];
      if (!Array.isArray(ca.excludeAgentIdServicePrincipals)) ca.excludeAgentIdServicePrincipals = [];
      if (isNoneUsers(c.users)) delete c.users;
    }
    const ag = c.agents;
    if (ag && typeof ag === "object") {
      const inc = (ag.includeAgentUsers || []).filter(Boolean), exc = (ag.excludeAgentUsers || []).filter(Boolean);
      if (ag.agentFilter) return { payload: p, notes, blocked: "it scopes agents' user accounts with an agent filter, which Graph's documented create cannot express — create this one in the portal" };
      if (!inc.length) return { payload: p, notes, blocked: "its agents condition includes no agents' user accounts" };
      if (c.users && !isNoneUsers(c.users)) return { payload: p, notes, blocked: "it scopes users and agents' user accounts at once, which Graph's documented create cannot express — create this one in the portal" };
      const users = c.users || {};
      users.includeUsers = inc.map((x) => (x === "All" ? "AllAgentIdUsers" : x));
      users.excludeUsers = exc;
      c.users = users;
      delete c.agents;
      notes.push(`agents' user accounts written as users ${users.includeUsers.join(", ")} — the shape Graph documents for a create`);
    }
    return { payload: p, notes, blocked: null };
  }

  // ---------- apply ----------
  // opts.mode: "deploy" (default) → new/updated policies scoped to the deploy
  // persona group; "replace" → policies already in the tenant keep their current
  // assignment and the old version is switched Off.
  // "switch" → 🔀 switch baseline: the policy lands with the baseline's own
  // groups (created by ensureDependencies, members copied across by the
  // caller), Off, and a same-policy-other-name it supersedes is switched Off
  // like a replace.
  // opts.onItem(i, "start" | "end", result) lets the caller drive a run
  // ledger; opts.shouldStop() is checked between policies.
  // Verify a created policy, activate it, then switch the version it replaces
  // Off — the second half of an import, run once per policy right after its
  // create and, for one Conditional Access has not shown yet, once more at
  // the end of the run (25483). Throws on anything it cannot verify.
  async function afterCreate(c, waits) {
    const { it, created, staged, payload, supersedes, matchFrom, dropped, agentNotes } = c;
    const replace = c.replace, switching = c.switching, shipped = c.shipped, warnings = c.warnings;
        const url = `/identity/conditionalAccess/policies/${created.id}`;
        const canonical = value => {
          if (Array.isArray(value)) return value.map(canonical).sort((a,b) => JSON.stringify(a).localeCompare(JSON.stringify(b)));
          if (value && typeof value === "object") return Object.fromEntries(Object.keys(value).filter(k => !k.startsWith("@odata") && value[k] != null && !(Array.isArray(value[k]) && !value[k].length)).sort().map(k => [k, canonical(value[k])]));
          return value;
        };
        // Compare the properties we sent; Graph may return additional read-only fields.
        const contains = (actual, expected) => {
          if (expected == null) return actual == null;
          if (Array.isArray(expected)) return JSON.stringify(canonical(actual || [])) === JSON.stringify(canonical(expected));
          // An OData annotation is not a setting. Graph answers a read with
          // minimal metadata, so the "@odata.type" an export carries on every
          // nested object never comes back — comparing it failed every Joey
          // policy as "differs from the approved plan" after creating it.
          if (typeof expected === "object") return Object.entries(expected).every(([k,v]) => k.includes("@odata") || contains(actual?.[k],v));
          return actual === expected;
        };
        let saved;
        {
          saved = await readSettled(url, null, waits);
          if (!contains(saved, staged)) throw new Error("Stored policy differs from the approved plan");
          if (payload.state !== "disabled") {
            try {
              await patchSettled(url, { state: payload.state }, [...AUTH_CONFIG.scopes, ...WRITE], waits);
              saved = await readSettled(url, (s) => contains(s, payload), waits);
              if (!contains(saved, payload)) throw new Error("Activated policy could not be verified");
              c.landedOff = false; c.statePending = false;
            } catch (e) {
              // 32706: the state came from the import's own "Land new policies
              // as" choice (Report-only on a security-defaults tenant), not from
              // the file. Microsoft Learn does not say outright that Graph takes
              // a Report-only policy while security defaults is on, so a refusal
              // here leaves the policy as created — verified, Off — and says so,
              // instead of failing a policy that exists and is correct.
              if (!c.softState) throw e;
              // 32902: an answer that says "not here yet" is not a refusal.
              // The first time, the state is tried once more at the END of
              // the run (importPolicies, stateRetry) — minutes later, after
              // every other policy; only then is Off the outcome.
              if (TRANSIENT_WRITE.test(e.message || "") && !c.stateLate) {
                c.statePending = true; c.stateError = e.message || String(e);
              } else {
                warnings.push(`${it.name}: created Off — Entra refused ${STATE_WORD[payload.state] || payload.state} (${e.message || e})${c.stateLate ? " — tried again at the end of the run" : ""}. Set it with 🗂 Policies → Policy state once it shows.`);
                c.statePending = false;
              }
              c.landedOff = true;
            }
          }
        }
        const newState = c.landedOff ? "disabled" : payload.state;
        let disabledOld = false;
        const oldName = it.existing?.name || null;
        if (supersedes) {
          // switch the superseded policy Off; both land disabled, so the admin
          // reviews the new one and removes the old when satisfied.
          try {
            await patchSettled(`/identity/conditionalAccess/policies/${supersedes.id}`, { state: "disabled" }, [...AUTH_CONFIG.scopes, ...WRITE], waits);
            const oldReadback = await readSettled(`/identity/conditionalAccess/policies/${supersedes.id}`, (s) => s && s.state === "disabled", waits);
            if (oldReadback.state !== "disabled") throw new Error("previous policy did not read back as Off");
            disabledOld = true;
          } catch (e) {
            warnings.push(`${it.name}: the new version was created, but disabling the current policy "${oldName}" failed — disable it manually: ${e.message}`);
          }
        }
        return ({ name: it.name, statePending: !!c.statePending, ok: !supersedes || disabledOld, createdId: created.id, verified: true, error: supersedes && !disabledOld ? `Replacement ${created.id} verified as ${newState}, but previous policy ${supersedes.id} is not confirmed Off. Inspect both before retrying.` : null, persona: it.persona, personaGroup: matchFrom || switching || shipped ? null : it.personaGroup, asIs: it.asIs, forceOff: !!it.forceOff, matched: !!matchFrom, switched: switching, shipped: shipped && !matchFrom, disabledOld, oldName: supersedes ? oldName : null, state: newState, dropped, agentNotes });
  }
  const UNREAD = /\(404\)|ResourceNotFound|does not exist/i;
  const LATE_WAITS = { missing: [2000, 4000, 8000, 15000, 30000], stale: [1000, 2000, 4000] };

  // Two lists of authentication-method combinations allow the same thing
  // when they hold the same entries, in any order and any letter case (Graph
  // writes fido2, the audit log Fido2).
  function sameCombinations(a, b) {
    const n = (x) => [...new Set((x || []).map((v) => String(v).replace(/\s+/g, "").toLowerCase()))].sort().join("|");
    return !!(a && b && a.length && b.length) && n(a) === n(b);
  }

  // 32902: what a policy needs that the dependency pass could not provide,
  // asked BEFORE its create — so it fails with the reason, and nothing is
  // made half-way. A strength or a named location that failed to be created,
  // and an application with no service principal here.
  function dependencyGaps(raw, maps) {
    const out = [];
    const sid = raw && raw.grantControls && raw.grantControls.authenticationStrength && raw.grantControls.authenticationStrength.id;
    if (sid && maps.strengthFailed && maps.strengthFailed[sid]) out.push(`its authentication strength “${maps.strengthFailed[sid].name}” could not be created (${maps.strengthFailed[sid].error})`);
    const l = (raw && raw.conditions && raw.conditions.locations) || {};
    for (const id of [...(l.includeLocations || []), ...(l.excludeLocations || [])]) {
      const f = maps.locFailed && maps.locFailed[id];
      if (f) out.push(`its named location “${f.name}” could not be created (${f.error})`);
    }
    return out;
  }

  // ---------- 🛫 pre-flight (beta 32902) ----------
  // Mihai, 19 Oct, after the SMB Basic import on gimi: "add the necessary
  // checks in the import to prevent not importing". What the run needs from
  // the tenant is read BEFORE Import is pressed, and said in one panel:
  //   names      a policy this file would create is already here (by name, on
  //              /beta) — skipped, never created twice
  //   repair     one already here is Off while this run lands Report-only —
  //              offered (ticked by hand) to be set Report-only with the run
  //   twins      the tenant holds the same policy twice (same CA number of the
  //              same baseline) — say so before a third copy is made
  //   capacity   policies here + new ones within the Conditional Access limit
  //   strengths  each custom strength: found, reused (same methods), created —
  //              and the 15-custom-strength limit
  //   locations  each named location: found or created; the compliant network
  //              location with Global Secure Access signalling on or not
  //   breakglass the baseline's break-glass group: there, with members
  //   passkey    a policy that asks for a passkey only, with the Passkey
  //              (FIDO2) method off — nobody could satisfy it
  //   sd         security defaults on: On is refused, policies land Report-only
  // level: ok | info | warn | block. A block stops the run before anything is
  // written; the rest are said and the run goes on.
  const CA_LIMIT = 240, STRENGTH_LIMIT = 15;
  const baseOf = (name) => cleanName(name).replace(/-v\d+(\.\d+)*\s*$/i, "");
  const numOf = (name) => { const m = /CA(\d{3,4})/i.exec(String(name || "")); return m ? +m[1] : null; };
  async function preflight(bundle, items, opts = {}) {
    const checks = [];
    const add = (key, level, title, detail, extra) => checks.push({ key, level, title, detail: detail || "", ...(extra || {}) });
    const chosen = items || [];
    const smb = (bundle && bundle.catalogId) === "smb";
    const marker = smb ? /^CA(\d{3,4})-[A-Z]+-SMB-/i : null;

    // names + repair + twins
    const present = await presentNames(opts.tenantKey);
    if (present.error) add("names", "warn", "Could not re-read the tenant's policies", `${present.error} — the run still refuses a name this session created, but cannot see one made elsewhere since sign-in.`);
    const here = chosen.filter((p) => present.names.has(cleanName(p.raw && p.raw.displayName || p.name)));
    if (here.length) add("names", "warn", `${here.length} already in this tenant — skipped, not created twice`, here.map((p) => p.name).join(", "), { names: here.map((p) => p.name) });
    else if (!present.error) add("names", "ok", "No policy this run creates is in the tenant yet", `${present.names.size} policies read on /beta, preview-feature policies included`);

    const landRO = opts.landState === "enabledForReportingButNotEnforced";
    const forced = new Set(((bundle && bundle.forceOff) || []).map(cleanName));
    const repair = [];
    if (landRO) {
      for (const p of (bundle && bundle.policies) || []) {
        const n = cleanName(p.displayName);
        const h = present.names.get(n);
        if (h && h.id && h.state === "disabled" && !forced.has(n)) repair.push({ id: h.id, name: h.name || p.displayName });
      }
      if (repair.length) add("repair", "warn", `${repair.length} of this baseline's policies are here and Off — this run lands policies Report-only`, "An earlier run created them but could not set their state. Tick below to set them Report-only with this run (read back after the write).", { rows: repair });
    }

    const groupsBy = new Map();
    for (const [n, v] of present.names) {
      if (v.session && !v.state) continue;
      const num = numOf(n);
      if (num == null) continue;
      const key = marker ? (marker.test(v.name || n) ? `smb:${num}` : null) : `b:${baseOf(n)}`;
      if (!key) continue;
      if (!groupsBy.has(key)) groupsBy.set(key, []);
      groupsBy.get(key).push(v);
    }
    const twins = [...groupsBy.values()].filter((g) => g.length > 1);
    if (twins.length) add("twins", "warn", `${twins.length} polic${twins.length === 1 ? "y is" : "ies are"} in the tenant twice`, twins.map((g) => g.map((v) => `${v.name} (${v.id || "?"}, ${STATE_WORD[v.state] || v.state || "?"})`).join(" and ")).join(" · ") + " — keep one: 🧹 Housekeeping → Duplicates.", { twins });

    // capacity
    const newOnes = chosen.filter((p) => !here.includes(p) && !(opts.mode === "replace" && p.upgrade));
    const total = present.names.size + newOnes.length;
    if (!present.error) add("capacity", total > CA_LIMIT ? "block" : "ok", total > CA_LIMIT ? `${total} policies would exceed the limit of ${CA_LIMIT}` : `${present.names.size} + ${newOnes.length} new = ${total} of ${CA_LIMIT}`, total > CA_LIMIT ? "Remove unused policies first (🧹 Housekeeping)." : "");

    // strengths
    const usedS = new Set(chosen.map((p) => p.raw && p.raw.grantControls && p.raw.grantControls.authenticationStrength && p.raw.grantControls.authenticationStrength.id).filter(Boolean));
    const custom = ((bundle && bundle.authStrengths) || []).filter((x) => usedS.has(x.id) && x.policyType !== "builtIn");
    if (custom.length) {
      let have = null, err = null;
      try { have = await Graph.ggetAll("/policies/authenticationStrengthPolicies"); } catch (e) { err = e.message || String(e); }
      if (err) add("strengths", "warn", "Authentication strengths could not be read", `${err} — ${custom.map((x) => x.displayName).join(", ")} will be created, and could duplicate one already here.`);
      else {
        const lines = [], make = [];
        for (const x of custom) {
          const byName = have.find((h) => h.displayName === x.displayName);
          const same = !byName && have.find((h) => String(h.policyType).toLowerCase() !== "builtin" && sameCombinations(h.allowedCombinations, x.allowedCombinations));
          if (byName) lines.push(`${x.displayName}: found`);
          else if (same) lines.push(`${x.displayName}: the tenant's “${same.displayName}” has the same methods — reused`);
          else { lines.push(`${x.displayName}: created`); make.push(x); }
        }
        const nCustom = have.filter((h) => String(h.policyType).toLowerCase() !== "builtin").length;
        const over = nCustom + make.length > STRENGTH_LIMIT;
        add("strengths", over ? "block" : "ok", over ? `Custom authentication strengths: ${nCustom} here + ${make.length} new is over the limit of ${STRENGTH_LIMIT}` : "Authentication strengths", lines.join(" · ") + (over ? " — delete an unused custom strength first." : ""));
      }
      // passkey-only strength with the Passkey (FIDO2) method off
      const pkOnly = custom.filter((x) => (x.allowedCombinations || []).length && (x.allowedCombinations || []).every((c) => /^fido2$/i.test(String(c))));
      if (pkOnly.length) {
        let fido = null, ferr = null;
        try { fido = await Graph.gget("/policies/authenticationMethodsPolicy/authenticationMethodConfigurations/fido2"); } catch (e) { ferr = e.message || String(e); }
        const users = chosen.filter((p) => pkOnly.some((x) => x.id === (p.raw && p.raw.grantControls && p.raw.grantControls.authenticationStrength && p.raw.grantControls.authenticationStrength.id))).map((p) => p.name);
        if (ferr) add("passkey", "info", "Passkey (FIDO2) method could not be read", `${ferr}. ${users.join(", ")} asks for a passkey only: check the method is enabled for those accounts before it leaves Report-only.`);
        else if (!fido || fido.state !== "enabled") add("passkey", "warn", "The Passkey (FIDO2) method is off in this tenant", `${users.join(", ")} asks for a passkey and nothing else — no one in it could sign in once it is On. Enable Passkey (FIDO2) for those accounts (Entra → Authentication methods), and allow synced passkeys in its profile if they use one.`);
        else add("passkey", "ok", "Passkey (FIDO2) method is on", users.join(", "));
      }
    }

    // named locations
    const usedL = new Set();
    for (const p of chosen) { const l = (p.raw && p.raw.conditions && p.raw.conditions.locations) || {}; [...(l.includeLocations || []), ...(l.excludeLocations || [])].forEach((x) => usedL.add(String(x).toLowerCase())); }
    const locs = ((bundle && bundle.namedLocations) || []).filter((x) => usedL.has(String(x.id).toLowerCase()) && String(x.id).toLowerCase() !== COMPLIANT_NETWORK_ID);
    if (locs.length) {
      let have = null, err = null;
      try { have = await Graph.ggetAll("/identity/conditionalAccess/namedLocations"); } catch (e) { err = e.message || String(e); }
      if (err) add("locations", "warn", "Named locations could not be read", err);
      else add("locations", "ok", "Named locations", locs.map((x) => `${x.displayName}: ${have.some((h) => h.displayName === x.displayName) ? "found" : "created"}`).join(" · "));
    }
    // 33006: applications named by id need a service principal here
    const refApps = appRefs(chosen.map((p) => p.raw || {}));
    if (refApps.length) {
      let have = null, err = null;
      try { have = await Graph.existingAppIds(refApps); } catch (e) { err = e.message || String(e); }
      const lack = have ? refApps.filter((a) => !have.has(a)) : [];
      const users = (ids) => chosen.filter((p) => appRefs([p.raw || {}]).some((a) => ids.includes(a))).map((p) => (p.name.match(/CA\d{3,4}/) || [p.name])[0]);
      if (err) add("apps", "info", "Service principals could not be read", `${err} — any of ${refApps.map(appLabel).join(", ")} missing here is created by the run.`);
      else if (lack.length) add("apps", "warn", `${lack.length} application${lack.length === 1 ? " has" : "s have"} no service principal here — created first by the run`,
        `${lack.map(appLabel).join(", ")} (named by ${users(lack).join(", ")}). Conditional Access only accepts an app it knows, and it takes a little while to know a new one: a policy naming one waits up to about 1.5 minutes for it. Needs Application.ReadWrite.All; if that is refused, the policy is created without that app reference and the report says so.`, { apps: lack });
      else add("apps", "ok", "Every application the policies name has a service principal here", refApps.map(appLabel).join(", "));
    }
    if (usedL.has(COMPLIANT_NETWORK_ID)) {
      const cn = chosen.filter((p) => JSON.stringify((p.raw && p.raw.conditions && p.raw.conditions.locations) || {}).toLowerCase().includes(COMPLIANT_NETWORK_ID)).map((p) => p.name);
      let sig = null, err = null;
      try { sig = await Graph.gget("/networkAccess/settings/conditionalAccess"); } catch (e) { err = e.message || String(e); }
      const on = sig && /enabled/i.test(String(sig.signalingStatus || ""));
      add("gsa", on ? "ok" : "info", on ? "Global Secure Access signalling is on" : err ? "Global Secure Access signalling could not be read" : "Global Secure Access signalling is off",
        `${cn.length} polic${cn.length === 1 ? "y uses" : "ies use"} the compliant network location (${cn.map((n) => (n.match(/CA\d{3,4}/) || [n])[0]).join(", ")}). ${on ? "" : "They are created all the same and land Off; they enforce nothing until signalling is on — 🌐 Global Secure Access. "}Note: Graph v1.0 does not list a policy that uses it (1037, preview feature); ENCA reads /beta.`);
    }

    // break-glass
    const bgName = opts.breakGlassGroup || null;
    if (bgName && chosen.some((p) => JSON.stringify(p.raw || {}).toLowerCase().includes(bgName.toLowerCase()))) {
      let g = null, n = null, err = null;
      try {
        const hit = await Graph.ggetAll(`/groups?$filter=displayName eq '${bgName.replace(/'/g, "''")}'&$select=id,displayName`);
        g = (hit || [])[0] || null;
        if (g) { const m = await Graph.ggetAll(`/groups/${g.id}/members?$select=id`); n = (m || []).length; }
      } catch (e) { err = e.message || String(e); }
      if (err) add("breakglass", "info", `${bgName} could not be read`, err);
      else if (!g) add("breakglass", "warn", `${bgName} does not exist yet — created empty by this run`, "Add the two emergency accounts before any policy leaves Report-only; until then the policies exclude nobody.");
      else if (!n) add("breakglass", "warn", `${bgName} has no members`, "Add the two emergency accounts before any policy leaves Report-only.");
      else add("breakglass", "ok", `${bgName}: ${n} member${n === 1 ? "" : "s"}`, "");
    }

    // 32903 (SMB Basic 1.0.2): a policy on the Register or join devices user
    // action is only enforced while the device setting "Require MFA to
    // register or join devices" is No (Learn, policy-all-users-device-
    // registration) — read it from the device registration policy.
    const joins = chosen.filter((p) => ((p.raw && p.raw.conditions && p.raw.conditions.applications && p.raw.conditions.applications.includeUserActions) || []).some((a) => /registerdevice/i.test(String(a))));
    if (joins.length) {
      let drp = null, err = null;
      try { drp = await Graph.gget("/policies/deviceRegistrationPolicy"); } catch (e) { err = e.message || String(e); }
      const mfa = drp && String(drp.multiFactorAuthConfiguration || "").toLowerCase();
      const names = joins.map((p) => (p.name.match(/CA\d{3,4}/) || [p.name])[0]).join(", ");
      if (err) add("devreg", "info", "The device registration setting could not be read", `${err}. ${names} is only enforced while Require MFA to register or join devices is No (Entra ID → Devices → Device settings).`);
      else if (mfa === "required" || mfa === "1") add("devreg", "warn", "Device setting “Require MFA to register or join devices” is Yes", `${names} is not enforced while it is — set it to No (Entra ID → Devices → Device settings); the policy then asks the MFA instead.`);
      else add("devreg", "ok", "Device setting “Require MFA to register or join devices” is No", `${names} will be enforced.`);
    }
    // 32903: a policy that treats every Windows PC or Mac that is not Entra
    // joined as unmanaged (device.trustType -ne "AzureAD") — say whom it
    // reaches: hybrid joined Windows, registered-only Macs (no Platform SSO)
    // and registered Windows PCs.
    const unmanaged = chosen.filter((p) => /trustType\s+-ne\s+"?AzureAD"?/i.test(((p.raw && p.raw.conditions && p.raw.conditions.devices && p.raw.conditions.devices.deviceFilter) || {}).rule || ""));
    if (unmanaged.length) {
      let devs = null, err = null;
      try { devs = await Graph.ggetAll("/devices?$select=id,operatingSystem,trustType,accountEnabled&$top=999", 20000); } catch (e) { err = e.message || String(e); }
      const names = unmanaged.map((p) => (p.name.match(/CA\d{3,4}/) || [p.name])[0]).join(", ");
      if (err) add("unmanaged", "info", "Devices could not be read", `${err}. ${names} treats every Windows PC and Mac that is not Entra joined as unmanaged: 4-hour sessions, nothing kept in the browser.`);
      else {
        const on = (devs || []).filter((d) => d && d.accountEnabled !== false);
        const os = (d) => String(d.operatingSystem || "").toLowerCase();
        const win = (d) => /windows/.test(os(d)), mac = (d) => /mac/.test(os(d));
        const hybrid = on.filter((d) => win(d) && d.trustType === "ServerAD").length;
        const macReg = on.filter((d) => mac(d) && d.trustType !== "AzureAD").length;
        const winReg = on.filter((d) => win(d) && d.trustType === "Workplace").length;
        const joined = on.filter((d) => (win(d) || mac(d)) && d.trustType === "AzureAD").length;
        const bits = [hybrid && `${hybrid} hybrid-joined Windows PC${hybrid === 1 ? "" : "s"}`, macReg && `${macReg} Mac${macReg === 1 ? "" : "s"} not Entra joined (no Platform SSO yet)`, winReg && `${winReg} Windows PC${winReg === 1 ? "" : "s"} only registered`].filter(Boolean);
        add("unmanaged", bits.length ? "warn" : "ok", bits.length ? `${names} would treat ${hybrid + macReg + winReg} enabled device${hybrid + macReg + winReg === 1 ? "" : "s"} as unmanaged` : `${names}: every enabled Windows PC and Mac here is Entra joined`,
          `${bits.length ? bits.join(", ") + " — 4-hour sessions, nothing kept in the browser, until they are Entra joined (Macs: Platform SSO). " : ""}${joined} Entra joined. Home PCs and browsers Entra does not know get it too.`);
      }
    }

    // 33003 (SMB Basic 1.0.4 CA009): "Require app protection policy" can
    // only be met by an app an Intune app protection policy covers — with
    // none assigned for iOS or Android, every phone is refused once it is On.
    const appProt = chosen.filter((p) => ((p.raw && p.raw.grantControls && p.raw.grantControls.builtInControls) || []).includes("compliantApplication"));
    if (appProt.length) {
      const names = appProt.map((p) => (p.name.match(/CA\d{3,4}/) || [p.name])[0]).join(", ");
      const read = async (kind) => { try { return { list: await Graph.ggetAll(`/deviceAppManagement/${kind}?$select=id,displayName,isAssigned`) }; } catch (e) { return { error: e.message || String(e) }; } };
      const [ios, android] = await Promise.all([read("iosManagedAppProtections"), read("androidManagedAppProtections")]);
      if (ios.error || android.error) add("appprotect", "info", "App protection policies could not be read", `${ios.error || android.error}. ${names} refuses every phone app that no Intune app protection policy covers — check Intune → Apps → App protection policies for iOS and Android, assigned to the users.`);
      else {
        const assigned = (r) => (r.list || []).filter((x) => x && x.isAssigned !== false);
        const miss = [!assigned(ios).length && "iOS", !assigned(android).length && "Android"].filter(Boolean);
        add("appprotect", miss.length ? "warn" : "ok", miss.length ? `No assigned app protection policy for ${miss.join(" and ")}` : "App protection policies for iOS and Android are assigned",
          miss.length ? `${names} requires app protection on iOS and Android; with no assigned policy for ${miss.join(" and ")} every app there is refused once it is On. Create and assign one (Intune → Apps → App protection policies) before it leaves Report-only.`
            : `${assigned(ios).map((x) => x.displayName).join(", ")} (iOS) · ${assigned(android).map((x) => x.displayName).join(", ")} (Android) — ${names} can be met.`);
      }
    }

    // 33005: a group this file creates DYNAMIC (SMB Basic's
    // CAB-SEC-U-TeamsSharedDevices) that already exists here as an assigned
    // group is reused by name as it is — say so, it does not fill itself
    const dyn = ((bundle && bundle.groups) || []).filter((g) => (g.groupTypes || []).includes("DynamicMembership"));
    for (const g of dyn) {
      let hit = null, err = null;
      try { hit = ((await Graph.ggetAll(`/groups?$filter=displayName eq '${String(g.displayName).replace(/'/g, "''")}'&$select=id,displayName,groupTypes,membershipRule`)) || [])[0] || null; } catch (e) { err = e.message || String(e); }
      if (err) continue;
      if (!hit) add("dyngroup", "ok", `${g.displayName} is created dynamic`, "Membership from its rule — the device-only service plans; 📞 Teams devices can tune it to this tenant's licences.");
      else if (!(hit.groupTypes || []).includes("DynamicMembership")) add("dyngroup", "warn", `${g.displayName} exists here as an assigned group`, "It is reused as it is, so it holds only the members someone added by hand. Make it dynamic with 📞 Teams devices (👥 CA groups → the group's 📞 Rule action), or check its members cover every Teams Room, phone, panel and Surface Hub.");
      else add("dyngroup", "ok", `${g.displayName} exists and is dynamic`, "Reused as it is, with its own rule.");
    }

    // 33107 (SMB Basic 1.0.9, Mihai 30 Oct — the SMB review: "can admins
    // with GDAP get in, are the guest exclusions right?"): a policy that asks
    // an AUTHENTICATION STRENGTH of directory roles (SMB CA101: phishing-
    // resistant) reaches a GUEST who holds one of those roles too. A guest can
    // only meet a passkey / FIDO2 / Windows Hello strength with MFA done in its
    // HOME tenant, and that only counts with inbound MFA trust in the
    // cross-tenant access settings (Learn, authentication strengths for
    // external users: those methods are home-tenant only). Without the trust
    // Entra asks MFA here, where none of them can be registered — the guest is
    // locked out once the policy is On. GDAP technicians are not guests and
    // not affected: their MFA is always done and trusted in the partner tenant
    // (Learn, cross-tenant access settings → trust settings). Read: the
    // activated directory roles with their members, the default inbound trust
    // and the per-organisation partner settings.
    const roleStrength = chosen.filter((p) => {
      const c = (p.raw && p.raw.conditions) || {}, u = c.users || {};
      const g = (p.raw && p.raw.grantControls) || {};
      return (u.includeRoles || []).length && g.authenticationStrength && !(u.excludeGuestsOrExternalUsers && /b2bCollaborationGuest/.test(String(u.excludeGuestsOrExternalUsers.guestOrExternalUserTypes || "")));
    });
    if (roleStrength.length) {
      const names = roleStrength.map((p) => (p.name.match(/CA\d{3,4}/) || [p.name])[0]).join(", ");
      const roleIds = new Set(roleStrength.flatMap((p) => p.raw.conditions.users.includeRoles.map((r) => String(r).toLowerCase())));
      let roles = null, def = null, partners = null, err = null;
      try {
        [roles, def, partners] = await Promise.all([
          Graph.ggetAll("/directoryRoles?$select=id,displayName,roleTemplateId&$expand=members($select=id,displayName,userPrincipalName,userType)"),
          Graph.gget("/policies/crossTenantAccessPolicy/default"),
          Graph.ggetAll("/policies/crossTenantAccessPolicy/partners"),
        ]);
      } catch (e) { err = e.message || String(e); }
      if (err) add("guestadmins", "info", "Guest admins and MFA trust could not be read", `${err}. ${names} asks a phishing-resistant method of the admin roles; a guest holding one meets it only with MFA from its home tenant and inbound MFA trust for that organisation (Entra ID → External Identities → Cross-tenant access settings).`);
      else {
        const guests = new Map();
        for (const r of roles || []) {
          if (!roleIds.has(String(r.roleTemplateId || "").toLowerCase())) continue;
          for (const m of r.members || []) if (m && String(m.userType || "").toLowerCase() === "guest") guests.set(m.id, `${m.displayName || m.userPrincipalName} (${r.displayName})`);
        }
        const defTrust = !!(def && def.inboundTrust && def.inboundTrust.isMfaAccepted);
        const orgTrust = (partners || []).filter((x) => x && x.inboundTrust && x.inboundTrust.isMfaAccepted).length;
        if (!guests.size) add("guestadmins", "ok", "No guest holds an admin role this run targets", `${names}: only member accounts (and GDAP technicians, whose MFA is trusted from the partner tenant) meet it.`);
        else if (defTrust) add("guestadmins", "ok", `${guests.size} guest${guests.size === 1 ? "" : "s"} with an admin role — MFA from home tenants is trusted (default)`, `${[...guests.values()].join(", ")}: they meet ${names} with a passkey, FIDO2 key or Windows Hello in their own tenant.`);
        else add("guestadmins", "warn", `${guests.size} guest${guests.size === 1 ? "" : "s"} with an admin role — ${names} would lock ${guests.size === 1 ? "it" : "them"} out without MFA trust`,
          `${[...guests.values()].join(", ")}. Inbound MFA trust is off by default${orgTrust ? ` and on for ${orgTrust} organisation${orgTrust === 1 ? "" : "s"} — check theirs is among them` : ""}. Turn on “Trust multifactor authentication from Microsoft Entra tenants” for their organisation (Entra ID → External Identities → Cross-tenant access settings → Organizational settings), or give them a member account or GDAP, before ${names} leaves Report-only.`);
      }
    }

    if (opts.sdOn) add("sd", "info", "Security defaults is on", "Entra refuses On while it is: new policies land Report-only or Off, and ⇄ on 🧬 Baseline makes the switch.");
    const blocked = checks.some((c) => c.level === "block");
    return { checks, repair, blocked, present: present.names.size, readAt: Date.now() };
  }

  // Set a list of policies to one state, each read back (the ticked repair).
  async function setStates(rows, state, opts = {}) {
    const out = [];
    for (const r of rows || []) {
      const url = `/identity/conditionalAccess/policies/${r.id}`;
      try {
        await patchSettled(url, { state }, [...AUTH_CONFIG.scopes, ...WRITE], opts.readWaits);
        const back = await readSettled(url, (b) => b && b.state === state, opts.readWaits);
        out.push({ ...r, ok: !!back && back.state === state, state: back && back.state, error: back && back.state === state ? null : `reads back as ${STATE_WORD[back && back.state] || (back && back.state) || "?"}` });
      } catch (e) { out.push({ ...r, ok: false, error: e.message || String(e) }); }
    }
    return out;
  }

  // ---------- never the same policy twice (beta 32902) ----------
  // gimi, 19 Oct: CA901 was created at 19:39 and again at 19:44. The plan
  // marks a policy "already here" from the policy list the app read, and the
  // list re-read right after an import can miss a policy created seconds
  // before (Conditional Access is eventually consistent) — so a second run
  // offered CA901 as missing and made it again. Two guards close that:
  //   * every run re-reads the tenant's policy NAMES itself, on /beta (v1.0
  //     leaves out a policy that uses a preview feature — CA103 and
  //     CA201–CA204 answer 1037 there — so a v1.0 list would miss them);
  //   * every policy this page created is remembered per tenant for the
  //     session, whatever a list says.
  // A name already there is not created: the row says so and carries its id.
  const SESSION_MADE = new Map();   // tenantKey -> Map(clean name -> { id, at })
  const madeIn = (key) => { const k = key || "?"; if (!SESSION_MADE.has(k)) SESSION_MADE.set(k, new Map()); return SESSION_MADE.get(k); };
  function rememberCreated(tenantKey, name, id) { madeIn(tenantKey).set(cleanName(name), { id, at: Date.now() }); }
  async function presentNames(tenantKey) {
    const out = new Map();
    let error = null;
    try {
      const list = await Graph.ggetAll("/identity/conditionalAccess/policies?$select=id,displayName,state");
      for (const p of list || []) if (p && p.displayName) out.set(cleanName(p.displayName), { id: p.id, state: p.state, name: p.displayName });
    } catch (e) { error = e.message || String(e); }
    for (const [n, v] of madeIn(tenantKey)) if (!out.has(n)) out.set(n, { id: v.id, state: null, name: n, session: true });
    return { names: out, error };
  }

  // 33007: the policy list Conditional Access returns just after a create
  // can leave the new policy out (gimi, 20 Oct: CA001 v1.0.3 created at
  // 06:31:02, the reload after the run did not list it, and 🧬 Baseline read
  // the old v1.0 as the tenant's CA001). The policies this page created in the
  // last half hour that a list does not show are read by id and returned.
  async function unlisted(tenantKey, list) {
    const have = new Set((list || []).map((p) => p && p.id));
    const out = [];
    for (const [, v] of madeIn(tenantKey)) {
      if (!v.id || have.has(v.id) || Date.now() - v.at > 30 * 60 * 1000) continue;
      try { const p = await Graph.gget(`/identity/conditionalAccess/policies/${v.id}`); if (p && p.id && !have.has(p.id)) { out.push(p); have.add(p.id); } }
      catch (e) { console.warn("unlisted policy read:", v.id, e.message || e); }
    }
    return out;
  }

  // 33006: POST a policy; when it names a service principal this run has just
  // created and Graph answers 400, Conditional Access has not caught up with
  // that service principal yet. A 400 creates nothing, so posting again is
  // safe: wait and retry, up to about 1.5 minutes after the create.
  // 33104 — gimi, 29 Oct 2026: the same holds for a NAMED LOCATION (and an
  // authentication strength) made by this run. SMB - Allowed EU countries was
  // created at 09:49:36 and CA010, which excludes it, was posted within the
  // same three-second run: a bare 400, and the hint blamed the two Defender
  // apps, whose service principals had been there since 20 Oct.
  const FRESH_WAITS = [5000, 10000, 15000, 20000, 30000];
  const FRESH_MIN_AGE = 15000;
  // What a policy body names that this run created: { label, short, at }.
  // Works on the raw (file) body and the staged (this tenant's ids) body alike.
  function freshRefs(body, maps) {
    if (!body || !maps) return [];
    const out = [];
    for (const id of appRefs([body])) {
      const at = maps.freshApps && maps.freshApps.get(id);
      if (at) out.push({ label: `the service principal for ${appLabel(id)}`, short: `the new service principal for ${appLabel(id).replace(/ \([0-9a-f-]{36}\)$/i, "")}`, at });
    }
    const l = (body.conditions && body.conditions.locations) || {};
    for (const raw of [...(l.includeLocations || []), ...(l.excludeLocations || [])]) {
      const f = maps.freshLocs && maps.freshLocs.get(lower((maps.loc && maps.loc[raw]) || raw));
      if (f) out.push({ label: `the named location ${f.name}`, short: `the new named location ${f.name}`, at: f.at });
    }
    const sid = body.grantControls && body.grantControls.authenticationStrength && body.grantControls.authenticationStrength.id;
    const fs = sid && maps.freshStrengths && maps.freshStrengths.get(lower((maps.strength && maps.strength[sid]) || sid));
    if (fs) out.push({ label: `the authentication strength ${fs.name}`, short: `the new authentication strength ${fs.name}`, at: fs.at });
    return out;
  }
  async function postFresh(staged, name, maps, onStatus, waits) {
    const w = waits || FRESH_WAITS;
    const fresh = freshRefs(staged, maps);
    const scopes = [...AUTH_CONFIG.scopes, ...WRITE];
    if (!fresh.length) return Graph.gpost("/identity/conditionalAccess/policies", staged, scopes);
    const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
    const label = fresh.map((f) => f.short).join(", ");
    // give Conditional Access a head start before the first try
    const age = Date.now() - Math.max(...fresh.map((f) => f.at));
    const head = waits ? 0 : Math.max(0, FRESH_MIN_AGE - age);
    if (head > 0) { onStatus?.(`${name}: waiting for Conditional Access to see ${label}…`); await sleep(head); }
    for (let n = 0; ; n++) {
      try { return await Graph.gpost("/identity/conditionalAccess/policies", staged, scopes); }
      catch (e) {
        if (!/\(400\)|BadRequest/i.test(e.message || "") || n >= w.length) throw e;
        onStatus?.(`${name}: Conditional Access does not know ${label} yet — trying again in ${Math.round(w[n] / 1000)} s…`);
        await sleep(w[n]);
      }
    }
  }

  // A block on the Graph tools does not hold Graph Command Line Tools: tested
  // 24 Dec 2026, Conditional Access applied to Graph Explorer only. Say what does.
  const GRAPH_CLI = "14d82eec-204b-4c2f-b7e8-296a70dab67e";
  function graphToolsNote(items, results) {
    const made = new Set(results.filter((r) => r.ok && !r.skipped).map((r) => r.name));
    return items.filter((it) => made.has(it.name) && (((it.raw.conditions || {}).applications || {}).includeApplications || []).includes(GRAPH_CLI))
      .map((it) => `${it.name}: in our test this block applied to Graph Explorer, not to Microsoft Graph Command Line Tools. Open 🔑 App access review → Graph tools and set Assignment required on both apps for CAB-SEC-U-GraphTools.`);
  }

  async function importPolicies(items, maps, onStatus, opts = {}) {
    const replace = opts.mode === "replace", switching = opts.mode === "switch", shipped = opts.mode === "shipped";
    const results = [], warnings = [], deferred = [], stateRetry = [];
    const present = opts.skipPresentCheck ? { names: new Map(), error: null } : await presentNames(opts.tenantKey);
    if (present.error) warnings.push(`The tenant's policy list could not be re-read before the run (${present.error}) — the check that stops a policy being created twice used the list read at sign-in and this session's own creates only.`);
    for (let i = 0; i < items.length; i++) {
      const it = items[i];
      if (opts.shouldStop && opts.shouldStop()) { results.push({ name: it.name, ok: false, stopped: true, error: "stopped before this policy — nothing changed" }); continue; }
      opts.onItem?.(i, "start");
      onStatus?.(`Importing ${it.name} (${i + 1}/${items.length})…`);
      let createdId = null;
      const here = present.names.get(cleanName(it.raw && it.raw.displayName || it.name));
      if (here) {
        results.push({ name: it.name, ok: true, skipped: true, existingId: here.id, state: here.state, verified: false,
          error: null, note: `already in this tenant${here.id ? ` (${here.id})` : ""}${here.session ? ", created earlier in this session" : ""} — not created a second time` });
        warnings.push(`${it.name}: already in this tenant${here.id ? ` as ${here.id}` : ""}${here.session ? " (created earlier in this session — the policy list had not shown it yet)" : ""} — skipped, not created twice.`);
        opts.onItem?.(i, "end", results[results.length - 1]);
        continue;
      }
      try {
        const gid = it.personaGroup && !switching && !shipped ? maps.personaGroupIds?.[it.personaGroup] : null;
        const matchFrom = replace && it.upgrade && it.existing ? it.existing.raw : null;
        const supersedes = (replace || switching) && it.upgrade && it.existing && it.existing.id ? it.existing : null;
        let payload = buildPolicyPayload(it.raw, maps, gid, warnings, it.asIs, matchFrom, switching || shipped);
        // E-Admins taken from another backup land Off, whatever their source state
        if (it.forceOff) payload.state = "disabled";
        // 32706 — "Land new policies as": Off (the default since the first
        // import) or Report-only, which a tenant moving off security defaults
        // needs for step ② (Report-only impact). Only a NEW policy that would
        // land Off moves; a forced-Off E-Admins policy and a replacement that
        // takes over its predecessor's state do not.
        let softState = false;
        if (opts.landState === "enabledForReportingButNotEnforced" && !it.forceOff && !matchFrom && payload.state === "disabled") { payload.state = opts.landState; softState = true; }
        // Entra will not turn a policy On while security defaults is on: a file
        // that ships one On (an as-is E-Admins policy) lands Report-only there.
        if (opts.sdOn && payload.state === "enabled" && !matchFrom) { payload.state = "enabledForReportingButNotEnforced"; softState = true; warnings.push(`${it.name}: the file ships it On — it lands Report-only, because security defaults is on in this tenant`); }
        // agent policies go out in the create shape Graph documents
        const agentNotes = [];
        let retryWithoutContext = false;
        if (isAgentPolicy(it.raw)) {
          const w = agentWriteShape(payload);
          if (w.blocked) throw new Error(`${w.blocked} — the policy was not created`);
          payload = w.payload;
          agentNotes.push(...w.notes);
          retryWithoutContext = !!(payload.conditions && payload.conditions.agentContext);
        }
        const dropped = [];
        const gaps = dependencyGaps(it.raw, maps);
        if (gaps.length) throw new Error(`Not created: ${gaps.join("; ")}. Fix that, then import again — a re-run creates only what is missing.`);
        const missing = appRefs([payload]).filter(id => maps.missingApps?.has(String(id).toLowerCase()));
        if (missing.length) throw new Error(`Required application references are missing: ${missing.map(appLabel).join(", ")}. No policy was created.`);
        // Create disabled, verify material settings, then restore the approved state.
        // The previous version remains active until the replacement is read back.
        const staged = { ...payload, state: "disabled" };
        let created;
        try {
          created = await postFresh(staged, it.name, maps, onStatus, opts.freshWaits);
        } catch (e1) {
          // A 400 creates nothing, so one retry is safe — and only for the one
          // part of an agent policy Graph documents nowhere: the agent
          // execution environment (agentContext). Without it the policy covers
          // EVERY session of the agents' user accounts, so the report says so.
          // 33105: a policy whose compliant network EXCLUSION is optional
          // (SMB CA010: "allowed from anywhere through Global Secure Access")
          // is created without it when Entra refuses the location — no GSA
          // signalling yet. The block itself is the point; the exception
          // comes with a later Match & replace once GSA is green.
          const cnEx = payload.conditions && payload.conditions.locations && payload.conditions.locations.excludeLocations;
          if (it.cnOptional && /\(400\)|BadRequest/i.test(e1.message || "") && Array.isArray(cnEx) && cnEx.some((x) => lower(x) === COMPLIANT_NETWORK_ID)) {
            payload.conditions.locations.excludeLocations = cnEx.filter((x) => lower(x) !== COMPLIANT_NETWORK_ID);
            onStatus?.(`${it.name}: retrying without the compliant network exception…`);
            created = await postFresh(staged, it.name, maps, onStatus, opts.freshWaits);
            agentNotes.push("created WITHOUT its compliant network exception — Entra refused All Compliant Network locations (Global Secure Access signalling is not on here). It blocks outside its countries for everyone, the Global Secure Access client included. Once 🌐 Global Secure Access is green, import it again with Match & replace to add the exception.");
            retryWithoutContext = false;
          } else {
          if (!retryWithoutContext || !/\(400\)|BadRequest/i.test(e1.message || "")) throw e1;
          delete payload.conditions.agentContext;
          onStatus?.(`${it.name}: retrying without the agent execution environment condition…`);
          created = await Graph.gpost("/identity/conditionalAccess/policies", staged, [...AUTH_CONFIG.scopes, ...WRITE]);
          agentNotes.push("created WITHOUT the agent execution environment condition (sessions initiated from endpoints), which Graph refused: as created it applies to every session of the agents' user accounts, cloud-hosted agents with no device included — add the condition in the portal before switching it On");
          }
        }
        if (!created?.id) throw new Error("Create returned no policy id; verify the tenant before retrying. Previous policy was not changed.");
        createdId = created.id;
        rememberCreated(opts.tenantKey, staged.displayName || it.name, created.id);
        present.names.set(cleanName(staged.displayName || it.name), { id: created.id, state: "disabled", name: staged.displayName || it.name, session: true });
        const c = { it, created, staged, payload, supersedes, matchFrom, dropped, agentNotes, replace, switching, shipped, warnings, softState };
        let r;
        try { r = await afterCreate(c, opts.readWaits); }
        catch (e) {
          // 25483: CREATED BUT NOT YET VISIBLE is not a failure yet. On a large
          // tenant Conditional Access can answer "does not exist" for a policy
          // it just created for longer than the ~20 s the read-back waits
          // (Perfetti, 23 Sep: 8 of 18 replacements). Those used to fail on
          // the spot, leaving the new version Off beside the old one On and a
          // re-run that skips it by name — so the switch never happened. Now
          // the run carries on and checks them again at the END, minutes
          // later, finishing activation and the switch-over when they show.
          if (UNREAD.test(e.message || "")) {
            deferred.push({ at: results.length, i, c });
            results.push({ name: it.name, ok: false, pending: true, createdId: created.id, error: "created — Conditional Access has not shown it yet; checked again at the end of the run" });
            opts.onItem?.(i, "pending", results[results.length - 1]);
            continue;
          }
          throw new Error(`${e.message}. New policy ${created.id} may exist; inspect it before retrying. Previous policy was not changed.`);
        }
        if (r.statePending) {
          stateRetry.push({ at: results.length, i, c });
          r.note = `created and verified Off — ${STATE_WORD[c.payload.state] || c.payload.state} is tried again at the end of the run (${c.stateError})`;
        }
        results.push(r);
        for (const n of agentNotes) warnings.push(`${it.name}: ${n}`);
      } catch (e) {
        console.error("Import failed:", it.name, e);
        // Graph answers most policy-shape problems with a bare 400, so add the
        // causes we can actually see in the payload.
        let hint = "";
        if (/\((400|403)\)|BadRequest|Forbidden/i.test(e.message || "") && isAgentPolicy(it.raw)) {
          hint += " — a Conditional Access for agents policy (preview): the tenant needs Microsoft Entra Agent ID (Entra ID P1 or P2 with a Microsoft Agent 365 licence), agent risk needs ID Protection, and the file uses preview properties (agents, agentContext, agentIdRiskLevels) Graph may have changed since it was exported";
        }
        if (/\(400\)|BadRequest/i.test(e.message || "") && JSON.stringify(it.raw.conditions?.locations || {}).toLowerCase().includes(COMPLIANT_NETWORK_ID)) {
          hint += " — it uses the compliant network location, which needs Global Secure Access signaling enabled for Conditional Access";
        }
        if (/\(400\)|BadRequest/i.test(e.message || "") && !isAgentPolicy(it.raw)) {
          const a = it.raw.conditions?.applications || {};
          const refs = [...(a.includeApplications || []), ...(a.excludeApplications || [])]
            .filter((x) => /^[0-9a-f]{8}-/i.test(x));
          const bits = [];
          const unknown = refs.filter((x) => maps.missingApps?.has(String(x).toLowerCase()));
          // 33104: everything the run created that this policy names — service
          // principals, named locations, authentication strengths
          const fresh = freshRefs(it.raw, maps);
          if (unknown.length) bits.push(`this tenant has no service principal for ${unknown.map(appLabel).join(", ")}`);
          else if (fresh.length) bits.push(`this run created ${fresh.map((f) => f.label).join(", ")} and Conditional Access had still not seen ${fresh.length > 1 ? "them" : "it"} after the waits. Nothing was created for this policy: run the import again in a few minutes — it creates only what is missing, and reuses what is there`);
          else if (refs.length) bits.push(`it references ${refs.length} application(s) by id — each needs a service principal in this tenant`);
          if (isWorkloadIdentity(it.raw)) bits.push("it is a workload-identity policy, which cannot also carry a user or group scope");
          if ((it.raw.conditions?.insiderRiskLevels || []).length) bits.push("it uses insider risk, which needs the licence and the feature enabled");
          if ((it.raw.grantControls?.termsOfUse || []).length) bits.push("it grants a terms of use, which must already exist here");
          if (bits.length) hint += ` — likely because ${bits.join("; ")}`;
        }
        // An "update" is create-new-version + switch-old-Off. When the create
        // fails, say so — otherwise a failed upgrade reads as if the existing
        // policy broke, when it is in fact untouched and still enforcing.
        if ((replace || switching) && it.upgrade && it.existing) {
          hint += ` · the previous policy "${it.existing.name || it.name}" is only changed after a verified replacement; inspect the reported state before retrying`;
        }
        results.push({ name: it.name, ok: false, createdId, error: (e.message || String(e)) + hint });
      }
      opts.onItem?.(i, "end", results[results.length - 1]);
    }
    // 25483: the second look at every policy Conditional Access had not shown
    // yet. By now the rest of the run has passed, and the wait is longer.
    if (deferred.length) onStatus?.(`Checking ${deferred.length} created polic${deferred.length === 1 ? "y" : "ies"} Conditional Access had not shown yet…`);
    for (const d of deferred) {
      const { it, created } = d.c;
      if (opts.shouldStop && opts.shouldStop()) {
        results[d.at] = { name: it.name, ok: false, createdId: created.id, stopped: true, error: `stopped before the second check — ${created.id} was created Off and is not verified; the previous policy was not changed` };
        opts.onItem?.(d.i, "end", results[d.at]); continue;
      }
      onStatus?.(`${it.name}: checking again…`);
      try { results[d.at] = await afterCreate(d.c, opts.lateWaits || LATE_WAITS); results[d.at].late = true; for (const n of d.c.agentNotes) warnings.push(`${it.name}: ${n}`); if (results[d.at].statePending) stateRetry.push(d); }
      catch (e) {
        const hint = d.c.supersedes ? ` · the previous policy "${d.c.supersedes.name || it.name}" is only changed after a verified replacement — finish it with 🧹 Housekeeping → Switch over, or by hand` : "";
        results[d.at] = { name: it.name, ok: false, createdId: created.id, error: (UNREAD.test(e.message || "")
          ? `Created as ${created.id}, but Conditional Access still answered “does not exist” — at once, and again at the end of the run a minute or more later — so its settings are not verified. It is almost certainly there, Off; a re-run skips it by name. Previous policy was not changed.`
          : `${e.message}. New policy ${created.id} may exist; inspect it before retrying. Previous policy was not changed.`) + hint };
      }
      opts.onItem?.(d.i, "end", results[d.at]);
    }
    // 32902: the second try at a state Conditional Access answered "not here
    // yet" for. Created, verified and Off already — only the state is left.
    if (stateRetry.length) onStatus?.(`Setting the state of ${stateRetry.length} polic${stateRetry.length === 1 ? "y" : "ies"} Conditional Access was not ready for…`);
    for (const d of stateRetry) {
      const { it } = d.c;
      if (opts.shouldStop && opts.shouldStop()) {
        warnings.push(`${it.name}: stopped before its state was tried again — it is in the tenant, Off. Set it with 🗂 Policies → Policy state.`);
        results[d.at] = { ...results[d.at], statePending: false, note: "created and verified Off — stopped before the state was tried again" };
        opts.onItem?.(d.i, "end", results[d.at]); continue;
      }
      onStatus?.(`${it.name}: setting ${STATE_WORD[d.c.payload.state] || d.c.payload.state} again…`);
      d.c.stateLate = true;
      try { results[d.at] = { ...(await afterCreate(d.c, opts.lateWaits || LATE_WAITS)), late: true }; }
      catch (e) { results[d.at] = { ...results[d.at], statePending: false, note: null }; warnings.push(`${it.name}: created Off — its state could not be set (${e.message || e}). Set it with 🗂 Policies → Policy state.`); }
      opts.onItem?.(d.i, "end", results[d.at]);
    }
    // 33203 (e06): a policy staged on its deploy group carries the include
    // it shipped with, for the caller to save (DgTrial.store) — ↩ Back to
    // persona restores it exactly.
    items.forEach((it, i) => {
      const r = results[i], o = maps.trialOriginals && it.raw && maps.trialOriginals[it.raw.displayName];
      if (r && r.createdId && o && it.personaGroup && !switching && !shipped) { r.trialOriginal = o; r.trialDg = it.personaGroup; r.trialDgId = maps.personaGroupIds && maps.personaGroupIds[it.personaGroup] || null; }
    });
    warnings.push(...graphToolsNote(items, results));
    return { results, warnings };
  }

  // ---------- 🔧 re-attach: swap source ids for this tenant's groups ----------
  // rows from repairPlan(); maps from ensureDependencies() over the groups the
  // rows name. Per policy: read it fresh, swap only the ids the plan named
  // (one that has changed since is left alone), PATCH the users block, read it
  // back and require the swap to be there. State, conditions and every other
  // assignment stay as they are.
  async function repairPolicies(rows, maps, opts = {}) {
    const results = [];
    for (let i = 0; i < (rows || []).length; i++) {
      const r = rows[i];
      if (opts.shouldStop && opts.shouldStop()) { results.push({ ...r, ok: false, stopped: true, error: "stopped before this policy — nothing changed" }); continue; }
      opts.onItem?.(i, "start");
      try {
        const url = `/identity/conditionalAccess/policies/${r.id}`;
        const fresh = await readSettled(url, null, opts.readWaits);
        const users = stripOdata(JSON.parse(JSON.stringify((fresh && fresh.conditions && fresh.conditions.users) || {})));
        const done = [];
        for (const s of r.swaps) {
          const to = maps.group && maps.group[s.key];
          if (!to) {
            const why = maps.groupFailed && maps.groupFailed[s.key];
            throw new Error(`group “${s.name}” ${why ? `could not be created (${why})` : "was not created or found"} — this policy was left unchanged`);
          }
          const arr = Array.isArray(users[s.list]) ? users[s.list] : [];
          if (!arr.includes(s.from)) continue;
          users[s.list] = [...new Set(arr.map((x) => (x === s.from ? to : x)))];
          done.push({ ...s, to });
        }
        if (!done.length) { results.push({ ...r, ok: true, changed: false, done }); opts.onItem?.(i, "end", results[results.length - 1]); continue; }
        await Graph.gpatch(url, { conditions: { users } }, [...AUTH_CONFIG.scopes, ...WRITE]);
        const swapped = (b) => { const u = (b && b.conditions && b.conditions.users) || {}; return done.every((s) => !(u[s.list] || []).includes(s.from) && (u[s.list] || []).includes(s.to)); };
        const back = await readSettled(url, swapped, opts.readWaits);
        const bu = (back && back.conditions && back.conditions.users) || {};
        const left = done.filter((s) => (bu[s.list] || []).includes(s.from));
        const gone = done.filter((s) => !(bu[s.list] || []).includes(s.to));
        if (left.length || gone.length) {
          throw new Error(`Graph accepted the update but the policy does not read back with the groups attached (${[...left.map((s) => `${s.from} still there`), ...gone.map((s) => `${s.name} missing`)].join(", ")}) — inspect it before switching it On`);
        }
        results.push({ ...r, ok: true, changed: true, done });
      } catch (e) {
        results.push({ ...r, ok: false, error: e.message || String(e) });
      }
      opts.onItem?.(i, "end", results[results.length - 1]);
    }
    return results;
  }

  function repairReport({ tenantName, fileName, rows, results, depLog }) {
    const d = new Date();
    const pad = (n) => String(n).padStart(2, "0");
    const stamp = `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
    const ok = (results || []).filter((r) => r.ok && r.changed);
    const same = (results || []).filter((r) => r.ok && !r.changed);
    const bad = (results || []).filter((r) => !r.ok);
    const log = depLog || { created: [], reused: [], warnings: [] };
    const lines = [
      `# Conditional Access re-attach report`,
      ``,
      `- **Tenant:** ${tenantName}`,
      `- **Date:** ${stamp}`,
      `- **Source:** ${fileName}`,
      `- **Policies re-attached:** ${ok.length} of ${(rows || []).length}${same.length ? ` (${same.length} already fixed)` : ""}`,
      `- **Failures:** ${bad.length}`,
      ``,
      `These policies were imported earlier with the group ids of the tenant the file came from. An id this tenant does not have excludes (or includes) nobody. Each one was swapped for the group the file meant, created here or found by name; nothing else in the policy — state, conditions, the other assignments — was changed.`,
      ``,
      `## Groups`,
      ``,
      ...(log.created || []).map((x) => `- ➕ ${x}`),
      ...(log.reused || []).map((x) => `- ♻️ ${x}`),
      ``,
      ...(ok.length ? [`## Re-attached`, ``, ...ok.map((r) => `- ✅ **${r.name}** — ${r.done.map((s) => `${s.list === "excludeGroups" ? "exclusion" : "include"} \`${s.from}\` → **${s.name}** (\`${s.to}\`)`).join("; ")}`), ``] : []),
      ...(bad.length ? [`## Failed — left unchanged`, ``, ...bad.map((r) => `- ❌ **${r.name}** — ${r.error}`), ``] : []),
      ...((log.warnings || []).length ? [`## Warnings`, ``, ...log.warnings.map((w) => `- ⚠ ${w}`), ``] : []),
      `---`,
      `Generated by ${BRANDING.name} — Import (BETA)`,
    ];
    return lines.join("\n");
  }

  // ---------- markdown change report ----------
  function buildReport({ tenantName, fileName, depLog, planItems, results, warnings, mode, licence }) {
    const d = new Date();
    const pad = (n) => String(n).padStart(2, "0");
    const stamp = `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
    const skipped = planItems.filter(p => p.exists);
    const replaced = results.filter(r => r.ok && r.matched);
    // Workload-identity policies held back because the tenant has no Workload ID SKU
    const widBlocked = (licence && licence.known && !licence.licensed)
      ? planItems.filter(p => p.wid && !p.exists) : [];
    const stateLabel = (s) => s === "enabled" ? "On" : s === "enabledForReportingButNotEnforced" ? "Report-only" : "Off";
    const lines = [
      `# Conditional Access import report`,
      ``,
      `- **Tenant:** ${tenantName}`,
      `- **Date:** ${stamp}`,
      `- **Source:** ${fileName}`,
      `- **Assignment mode:** ${mode === "replace" ? "Match & replace — existing policies keep their current assignment; the superseded version is switched Off"
        : mode === "switch" ? `Switch baseline — policies land with the baseline's own groups (created here), members copied across from the ${depLog.switchFrom ? depLog.switchFrom + " " : ""}counterpart groups; a superseded policy is switched Off`
        : mode === "shipped" ? "As shipped — the baseline's own groups, created or found by name in this tenant and attached; no id from the source tenant is written into a policy. The deploy groups (CAD-SEC-U-DG-*) are created empty for 🚀 Trial on deployment group, one policy at a time"
        : "Deployment groups — includes remapped to the deploy persona group (CAD-SEC-U-DG-*)"}`,
      `- **Policies imported:** ${results.filter(r => r.ok && !r.skipped).length} (${["enabled", "enabledForReportingButNotEnforced", "disabled"].map(s => `${results.filter(r => r.ok && !r.skipped && r.state === s).length} ${stateLabel(s)}`).join(", ")})`,
      ...(replaced.length ? [`- **Policies replaced (old version disabled):** ${replaced.filter(r => r.disabledOld).length} of ${replaced.length}`] : []),
      `- **Policies skipped (already exist):** ${skipped.length + results.filter(r => r.skipped).length}`,
      `- **Failures:** ${results.filter(r => !r.ok).length}`,
      ``,
      `## Dependencies`,
      ``,
      ...(depLog.created.length ? [`### Created`, ``, ...depLog.created.map(x => `- ${x}`), ``] : []),
      ...(depLog.reused.length ? [`### Reused (already existed)`, ``, ...depLog.reused.map(x => `- ${x}`), ``] : []),
      ...((depLog.groupNotes || []).length ? [
        `### Groups attached by name`,
        ``,
        `The group ids in the file belong to the tenant it was exported from. Every group was created or found here by NAME and the policies point at this tenant's objects; a group that could not be created held its policies back (see Failed).`,
        ``,
        ...depLog.groupNotes.map(x => `- ${x}`),
        ``,
      ] : []),
      ...(((depLog.placed || []).length || (depLog.placeFailed || []).length || (depLog.unplaced || []).length) ? [
        `### Protection — restricted administrative units`,
        ``,
        `A group created by this import is added to its persona's restricted management administrative unit, so only an administrator scoped to that unit can change its members. This section covers the groups **created here**; one that already existed is placed only if it was ticked in the preflight, and is listed separately below.`,
        ``,
        ...(depLog.placed || []).map(x => `- 🛡 **${x.name}** → \`${Rmau.auName(x.code)}\``),
        ...(depLog.placeFailed || []).map(x => `- ❌ **${x.name}** → \`${Rmau.auName(x.code)}\` — ${x.error}. **The group exists and is in use, but is not protected.**`),
        ...(depLog.unplaced || []).map(x => `- ⚠ **${x.name}** — not placed: ${x.why}`),
        ``,
        ...((depLog.unplaced || []).length ? [
          `An unplaced group is a normal group: any tenant-wide Groups Administrator can change who is excluded by the policies that use it. Where the reason is a shared group, that is a judgement call rather than a fault — a group two personas rely on cannot be filed under one of them without handing that persona's administrator control of the other's exclusions, and cannot be filed under both without handing it to either. Split it per persona, or place it by hand and accept who can reach it.`,
          ``,
        ] : []),
      ] : []),
      ...((depLog.copied || []).length ? [
        `### 🔀 Members copied across — ${depLog.switchFrom || "previous baseline"} → ${depLog.switchTo || "this baseline"}`,
        ``,
        `A switch is a rename with the members carried across: each group this baseline ships got the members of the group the previous baseline used for the same thing — the break-glass group, the exclusion group of the same CA number, the persona include group. It is a **copy**: the old group keeps its members as the rollback, and 🧹 What ${depLog.switchFrom || "the previous baseline"} left behind (🧬 Baseline Policies) lists it once nothing references it any more.`,
        ``,
        ...depLog.copied.map((c) => c.skipped
          ? `- ⏭ **${c.to}** ← \`${c.from}\` — ${c.skipped}`
          : c.error
          ? `- ❌ **${c.to}** ← \`${c.from}\` — ${c.error}`
          : `- 🔀 **${c.to}** ← \`${c.from}\` — ${c.moved} of ${c.total} member${c.total === 1 ? "" : "s"} copied${c.failed && c.failed.length ? `; **${c.failed.length} failed** (${c.failed.slice(0, 3).map((f) => f.name).join(", ")}${c.failed.length > 3 ? ", …" : ""})` : ""}${c.skippedGroups && c.skippedGroups.length ? `; ${c.skippedGroups.length} nested group${c.skippedGroups.length === 1 ? "" : "s"} not copied (${c.skippedGroups.slice(0, 3).join(", ")})` : ""}${c.example ? " — ⚠ the baseline ships this include group as an EXAMPLE; replace it with your own internals group" : ""}`),
        ``,
      ] : []),
      ...(((depLog.hardened || []).length || (depLog.hardenFailed || []).length) ? [
        `### Groups that already existed, and were finished here`,
        ``,
        `A reused group inherits none of the hardening a created one gets, so these were ticked in the preflight and applied **after** the policies imported \u2014 an import that fails leaves every existing group as it found it. Both are writes the create path already makes, and neither is destructive: Entra refuses the nesting change rather than forcing it when a group already holds nested groups, and administrative-unit membership can be undone. Membership itself was not touched.`,
        ``,
        ...(depLog.hardened || []).map(x => `- \u2705 **${x.name}** \u2014 ${x.what}`),
        ...(depLog.hardenFailed || []).map(x => `- \u274c **${x.name}** \u2014 could not ${x.what}: ${x.error}${x.hint ? ` \u2014 ${x.hint}` : ""}`),
        ``,
      ] : []),
      `## Imported policies`,
      ``,
      ...(results.filter(r => r.ok && !r.skipped).map(r => r.asIs && r.forceOff
        ? `- 🚨 **${r.name}** — **imported Off** (E-Admins taken from ${depLog.sharedFrom || "another backup"})${depLog.sharedRenamed ? `; break-glass group \`${depLog.sharedRenamed.from}\` → \`${depLog.sharedRenamed.to}\`` : ""} — check the trusted locations and the emergency accounts' sign-in methods before switching it On`
        : r.asIs
        ? `- ✅ **${r.name}** — **imported as-is** (E-Admins: state and assignments unchanged)`
        : r.matched
        ? `- ♻️ **${r.name}** — state **${stateLabel(r.state)}** (taken from the policy it replaces); **assignment copied from the current policy** (new exclusion groups from this version merged in)${r.disabledOld ? `; previous version **${r.oldName}** switched Off` : `; ⚠ could not disable previous version${r.oldName ? ` **${r.oldName}**` : ""}`}`
        : r.switched
        ? `- 🔀 **${r.name}** — state set to Off; assignment as the baseline ships it, on the groups created or reused here${r.oldName ? (r.disabledOld ? `; superseded **${r.oldName}** switched Off` : `; ⚠ could not disable superseded **${r.oldName}**`) : ""}`
        : r.shipped
        ? `- 🧩 **${r.name}** — state set to Off; assignment as the baseline ships it, attached to the groups created or found by name here${(r.agentNotes || []).length ? ` · 🤖 ${r.agentNotes.join("; ")}` : ""}`
        : `- ✅ **${r.name}** — state set to Off; include assignment → ${r.personaGroup ? `\`${r.personaGroup}\` (persona: ${r.persona})` : "kept as in source"}${(r.agentNotes || []).length ? ` · 🤖 ${r.agentNotes.join("; ")}` : ""}`)),
      ``,
      ...(skipped.length ? [`## Skipped (already exist by CA number + version)`, ``, ...skipped.map(p => `- ⏭ ${p.name} — ${p.reason}`), ``] : []),
      ...(results.some((r) => r.skipped) ? [`## Not created twice — already in this tenant`, ``, `Found by name when the run re-read the tenant's policies on /beta, or created earlier in this session (beta 32902). Nothing was written for these.`, ``, ...results.filter((r) => r.skipped).map((r) => `- ⏭ ${r.name} — ${r.note}`), ``] : []),
      ...((depLog.stateRepair || []).length ? [`## Existing policies set Report-only (ticked in the pre-flight)`, ``, ...depLog.stateRepair.map((r) => `- ${r.ok ? "✅" : "❌"} ${r.name}${r.ok ? " — Report-only, read back" : ` — ${r.error}`}`), ``] : []),
      ...((depLog.preflight || []).length ? [`## 🛫 Pre-flight`, ``, ...depLog.preflight.map((c) => `- ${({ ok: "✓", info: "ℹ", warn: "⚠", block: "✗" })[c.level] || "·"} ${c.title}${c.detail ? ` — ${c.detail}` : ""}`), ``] : []),
      ...(results.some((r) => r.ok && (r.dropped || []).length) ? [
        `## ⚠ App references dropped to get the policy in`,
        ``,
        `Graph rejects a whole policy over one application id it cannot resolve, so where this tenant has **no service principal** for a referenced app, that reference was removed and the policy imported without it. Everything below landed in state **Off**:`,
        ``,
        ...results.filter((r) => r.ok && (r.dropped || []).length).map((r) =>
          `- **${r.name}** — dropped ${r.dropped.map((d) => `${d.where === "exclude" ? "exclusion" : "include"} of ${appLabel(d.id)}`).join(", ")}`),
        ``,
        `A dropped **exclusion widens the policy**: whatever that app was exempt from, it no longer is. Create the service principal (the app must be used once in the tenant, or instantiated), then re-add the reference — or delete and re-import the policy.`,
        ``,
      ] : []),
      ...(widBlocked.length ? [
        `## 🔒 Not imported — Workload ID licence missing`,
        ``,
        `These policies are scoped to **service principals** (workload identities). Conditional Access for workload identities needs the separately purchased **Microsoft Entra Workload ID** licence — it is *not* included in Entra ID P1 or P2 — and without it Graph refuses to create or modify such a policy. They were left out rather than attempted:`,
        ``,
        ...widBlocked.map(p => `- 🔒 **${p.name}**`),
        ``,
        `Acquire the licence (a 90-day trial is available at **Entra admin center → Identity → Workload identities**), then re-run this import — nothing else needs redoing.`,
        ``,
      ] : []),
      ...(licence && !licence.known && planItems.some((p) => p.wid && !p.exists) ? [
        `> ⚠ The Workload ID licence could not be read from \`/subscribedSkus\`${licence.error ? ` (${licence.error})` : ""}, so workload-identity policies were attempted anyway. A 400 on a CA900-range policy usually means the licence is absent.`,
        ``,
      ] : []),
      ...(results.some(r => !r.ok) ? [`## Failed`, ``, ...results.filter(r => !r.ok).map(r => `- ❌ ${r.name} — ${r.error}`), ``] : []),
      ...((depLog.missingTou || []).length ? [
        `## ⚠ Terms of use to create first (manual step)`,
        ``,
        `A Terms of use has **no Graph create API** — its PDF and localised content must be uploaded in the portal. Any policy that grants one of these was imported **without** the ToU control (so it does not enforce it yet).`,
        ``,
        `**Create each one, then re-run the import** — the importer resolves them by display name on the next pass:`,
        ``,
        ...depLog.missingTou.map(n => `- [ ] **${n}**`),
        ``,
        `Portal: **Entra admin center → Identity Governance → Terms of use → New terms** — https://entra.microsoft.com/#view/Microsoft_AAD_ERM/DashboardBlade/~/TermsOfUse . Use the exact display name above.`,
        ``,
      ] : []),
      ...((warnings.length || depLog.warnings.length) ? [`## Warnings`, ``, ...[...depLog.warnings, ...warnings].map(w => `- ⚠ ${w}`), ``] : []),
      `---`,
      `Generated by ${BRANDING.name} — Import (BETA)`,
    ];
    return lines.join("\n");
  }

  return { landingState, switchCandidates, switchOver, switchReport, PERSONA_GROUPS, PERSONA_CODE, fixedCode, personaOf, groupPersonas, personaCodes, isEAdmins, isWorkloadIdentity, isAgentPolicy, agentWriteShape, workloadIdLicence, touReferences, parseCaVersion, cmpVer, housekeeping, supersededOff, duplicates, mergePlan, mergePolicies, mergeReport, USER_LISTS, countLabel, parsePlaceholder, collectPlaceholders, decodeBytes, parseEntries, readZip, readFolder, plan, counterpartPlan, catalogOfBundle, prepareBundle, cloudFellowsGsa, mergeShared, repairPlan, repairPolicies, repairReport, readDirectoryIds, groupKey, COMPLIANT_NETWORK_ID, scopeBundle, ensureDependencies, buildPolicyPayload, importPolicies, buildReport, readSettled, patchSettled, presentNames, rememberCreated, sameCombinations, dependencyGaps, preflight, setStates, postFresh, unlisted };
})();
