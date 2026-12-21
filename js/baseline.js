// ======================================================================
// Baseline Policies — match the tenant's Conditional Access policies
// against the CloudFellows baseline catalog (js/baselineData.js).
//
// Matching is by CA number, which is the stable identity in the naming
// convention: the (NEW)/(UP) staging prefixes, the persona label and the
// descriptive middle of a policy name all change between releases, the
// number does not. Versions are compared numerically per segment, so
// v1.0.10 correctly sorts above v1.0.9.
//
// Every policy lands in exactly one bucket:
//   ok        present, version matches the baseline
//   outdated  present, but the tenant runs an older version
//   ahead     present, but the tenant runs a newer version than the catalog
//   unversioned present, but one side carries no version to compare
//   missing   in the baseline, not in the tenant
//   conflict  the CA number matches but the name contradicts it — a number
//             clash between two baselines, not a deployed policy
//   extra     numbered policy in the tenant that the baseline does not define
// ======================================================================
const Baseline = (() => {
  // ====================================================================
  // R36 — ONE BASELINE, EVERY TOOL. Two catalogs, one of them ACTIVE, and
  // the active one is what ① Check, ② Create, ⑥ Protect, ＋ Bulk add, the
  // persona vaults, the exclusion-restore action and 📖 the guide all work
  // against. Before this, every one of those stopped at the CloudFellows
  // catalog whatever the Baseline tool was showing.
  //
  // Each catalog answers the same questions through the same names — the
  // CONTRACT — so a consumer never asks "which baseline is this" and then
  // branches. The CloudFellows contract is assembled here from the modules
  // that always held it (GROUP_TEMPLATES, Rmau's persona units, Assign's
  // convention); Joey's is written on his catalog in js/baselineJoeyData.js,
  // and the live-fetched copy of it (js/baselineLive.js) inherits it.
  //
  //   personas            [{ code, label, caRange, name?, description? }] — the vaults
  //   auName(code)        the restricted unit for a persona
  //   codeForGroup(name)  group name → persona code, or null (NEVER a guess)
  //   personaOfPolicy(n)  policy name → persona code
  //   exclusionGroupFor(policyName) → { name, source: catalog|derived } | null
  //   isExclusionGroup(name)
  //   templates()         the groups the baseline expects, creatable
  //   personaGroups       [{ key, label, group }] for pick-by-persona
  //   predefined          group names worth resolving up front
  //   groupPrefixes       bounded startswith() scans
  //   groupFilterPrefix   the one prefix the guide reads
  //   defaultAuName       the fallback unit ⑥ Protect offers
  //   breakGlassGroup
  //
  // WHICH ONE IS ACTIVE is a per-tenant choice, kept with the tenant like
  // the R28 mapping (localStorage under the tenant id) — a baseline is a
  // property of the deployment, not of the browser. It defaults to
  // CloudFellows, which is what every tool did before, so nothing changes
  // for a tenant that never chooses. Choosing is an explicit button in the
  // Baseline tool, never a side effect of looking at a comparison: looking
  // at Joey's table must not change where a WRITE puts a group.
  // ====================================================================
  const ACTIVE_KEY = (tid) => `enca-baseline:${tid || "unknown"}`;
  const DEFAULT_ID = "limonit";
  let tenantId = null;
  let activeId = null;   // resolved lazily from storage on first ask
  // R36.1 — MATCHED, NOT CHOSEN. A tenant that never chose a baseline used to
  // default to CloudFellows even when 26 of its policies carried Joey's names
  // and none carried CloudFellows', so every group check worked against a
  // baseline the tenant was visibly not deployed against. Now, when there is
  // NO saved choice, the catalog the tenant matches best (coverage, from the
  // same comparison the table shows) becomes active for the session. It is
  // never written to storage: a match is an observation, a choice is a
  // decision, and only the ★ Switch button (or 📌 Keep) writes one.
  let autoPicked = null;   // { id, scores:[{id,label,icon,coverage,covered,total}] } or null

  // Catalogs the tool can compare against. BASELINE is the CloudFellows one
  // (bundled from its documentation); BASELINE_JOEY is the community baseline
  // by Joey Verlinden — the bundled snapshot, or the live read of his
  // repository when this session has one (BaselineLive says which).
  function catalogs() {
    const out = [];
    if (typeof BASELINE !== "undefined") out.push(cloudFellows());
    if (typeof BASELINE_JOEY !== "undefined") {
      const live = typeof BaselineLive !== "undefined" ? BaselineLive.catalog() : null;
      out.push(live || BASELINE_JOEY);
    }
    // 32816 (R91): SMB Basic — security defaults rebuilt as CA, plus Global
    // Secure Access, stricter admins and a break-glass policy. Bundled.
    if (typeof BASELINE_SMB !== "undefined") out.push(BASELINE_SMB);
    return out;
  }
  const catalog = (id) => catalogs().find((c) => c.id === id) || catalogs()[0];

  // The CloudFellows catalog with its contract. Assembled per call — cheap,
  // and it means the modules it leans on are read at call time rather than
  // at load time, so script order in index.html stops mattering here.
  const CF_CONV_RE = /^CAB-SEC-U-CA(\d+)-Exclusion$/i;
  const CF_PERSONA_GROUPS = [
    { key: "global", label: "🌐 Global", group: null },  // no single persona group; global policies use All-users − exclusions
    { key: "admins", label: "🛡 Admins", group: "CAB-SEC-U-Persona-Admins" },
    { key: "internals", label: "👤 Internals", group: "CAB-SEC-U-Persona-Internals" },
    { key: "externals", label: "🤝 Externals", group: "CAB-SEC-U-Persona-Externals" },
    { key: "guestusers", label: "👥 Guest users", group: "CAB-SEC-U-Persona-GuestUsers" },
    { key: "guestadmins", label: "🔑 Guest admins", group: "CAB-SEC-U-Persona-GuestAdmins" },
    { key: "serviceaccounts", label: "⚙ M365 service accounts", group: "CAB-SEC-U-Persona-Microsoft365ServiceAccounts" },
    { key: "devops", label: "🧰 DevOps", group: "CAB-SEC-U-Persona-DevOps" },
    { key: "breakglass", label: "🚨 Break-glass", group: "CAB-SEC-U-BreakGlass" },
  ];
  const CF_PREDEFINED = [
    // deploy / test
    "CAD-SEC-U-DG-GLO", "CAD-SEC-U-DG-ADM", "CAD-SEC-U-DG-INT", "CAD-SEC-U-DG-EXT",
    "CAD-SEC-U-DG-GUESTUSERS", "CAD-SEC-U-DG-GUESTAdmins", "CAD-SEC-U-DG-SA",
    "CAD-SEC-U-DG-DevOps", "CAD-SEC-U-DG-FW",
    // production
    "CAB-SEC-U-BreakGlass", "Emergency_Access1", "Emergency_Access2",
    "CAB-SEC-U-Persona-Admins", "CAB-SEC-U-Persona-GuestAdmins", "CAB-SEC-U-Persona-Guests",
    "CAB-SEC-U-Persona-Internals", "CAB-SEC-U-Persona-Externals",
    "CAB-SEC-U-Persona-Microsoft365ServiceAccounts", "CAB-SEC-U-Persona-DevOps",
  ];
  function cloudFellows() {
    const R = typeof Rmau !== "undefined" ? Rmau : null;
    const personas = R && R.CLOUDFELLOWS_AUS ? R.CLOUDFELLOWS_AUS : [];
    const cat = {
      // The id stays `limonit` on purpose. It is what saved state and Drift
      // watch snapshots key on, so renaming it would orphan every stored
      // comparison taken before the baseline was renamed to CloudFellows.
      // Display name everywhere, identifiers nowhere.
      id: "limonit", label: "" + BASELINE_BRAND + "", icon: "🧬", source: "bundled",
      // `revised` marks a re-cut of the same release (documented fixes folded
      // back in) — worth showing, because a tenant on the older patch versions
      // is not out of release, only out of revision.
      release: BASELINE.release, line: BASELINE.line, author: "" + BASELINE_BRAND + "",
      released: BASELINE.revised || null,
      url: null, policies: BASELINE.policies,
      // 34706: ENCA's own copy of the policies' Graph definitions, so 📥 Import
      // and 🔄 Update tenant need no backup ZIP (js/baselineLimonitData.js)
      ...(typeof BASELINE_LIMONIT_DATA !== "undefined" ? { bundle: BASELINE_LIMONIT_DATA.bundle, bundleLabel: BASELINE_LIMONIT_DATA.label } : {}),
      breakGlassGroup: "CAB-SEC-U-BreakGlass",
      groupPrefixes: ["CAB-SEC", "CAD-SEC"],
      groupFilterPrefix: "CAB-SEC-",
      defaultAuName: "CAB-SEC-RMAU-CA-Exclusions",
      personas,
      personaGroups: CF_PERSONA_GROUPS,
      predefined: CF_PREDEFINED,
      auName: (code) => { const e = personas.find((a) => a.code === code); return (e && e.name) || `CAB-SEC-RMAU-${code}-Exclusions`; },
      codeForGroup: (name) => (R && R.conventionCode ? R.conventionCode(name) : null),
      personaOfPolicy: (name) => (R && R.conventionCode ? R.conventionCode(name) : null),
      isExclusionGroup: (name) => CF_CONV_RE.test(String(name || "").trim()),
      // The CA token as the policy NAME spells it, leading zeros intact: CA006
      // and CA1009 are both real, and the group name has to match the tenant's
      // spelling character for character or the lookup finds nothing.
      //   catalog — the baseline itself names one for this CA number. Definitive.
      //   derived — the policy carries a CA number the catalog does not have (a
      //             tenant's own numbering), so the convention is applied by
      //             pattern. Offered, but labelled: it is an inference.
      // null means there is nothing to restore, which is the right answer for a
      // policy with no CA number AND for a catalog policy that legitimately has
      // no exclusion group of its own — 14 of the 99 do not.
      exclusionGroupFor: (policyName) => {
        const m = String(policyName || "").match(/\bCA(\d{3,4})\b/);
        if (!m) return null;
        const p = BASELINE.policies.find((x) => x.num === parseInt(m[1], 10));
        if (p) {
          const hit = (p.exclude || []).map((x) => String(x).replace(/\s*\(group\)$/, "")).find((x) => CF_CONV_RE.test(x));
          return hit ? { name: hit, source: "catalog" } : null;
        }
        return { name: `CAB-SEC-U-CA${m[1]}-Exclusion`, source: "derived" };
      },
      // The convention's name for a CA number, whether or not the catalog
      // gives that policy an exclusion group — what a tenant that added its
      // own (CA000 in the field) would have called it. Used to find the
      // counterpart when switching baselines; the tenant decides if it exists.
      exclusionByNumber: (num) => `CAB-SEC-U-CA${String(num).padStart(3, "0")}-Exclusion`,
      templates: () => (typeof GROUP_TEMPLATES !== "undefined" ? GROUP_TEMPLATES : []),
    };
    return cat;
  }

  // Joey's contract functions take the catalog first (so the live copy shares
  // them); the consumer-facing shape is the same as CloudFellows'. This wraps
  // whichever catalog is handed in so callers never see the difference.
  function withContract(cat) {
    if (!cat) return null;
    if (cat.id === "limonit") return cat;
    const J = cat;
    return {
      ...cat,
      auName: (code) => J.auName(J, code),
      // a shared group (E-Admins, deploy) is filed by the rule every
      // catalog shares when the catalog's own exact rule has no answer
      codeForGroup: (name) => J.codeForGroup(J, name) || sharedCode(J, name),
      personaOfPolicy: (name) => J.personaOfPolicy(J, name),
      exclusionGroupFor: (name) => J.exclusionGroupFor(J, name),
      exclusionByNumber: (num) => { const p = (J.policies || []).find((x) => x.num === num); return p ? J.exclusionName(p.name) : null; },
      isExclusionGroup: (name) => J.isExclusionGroup(name),
      // e12: the groups this catalog replaces (Joey: only his example
      // APP_Microsoft365_E5 -> CAB-SEC-U-Persona-Internals) — 📥 Import lands
      // on ENCA's name, 👥 CA groups shows the old one as legacy
      ...(typeof J.ownGroupName === "function" ? { ownGroupName: (name) => J.ownGroupName(J, name) } : {}),
      ...(typeof J.legacyGroups === "function" ? { legacyGroups: () => J.legacyGroups(J) } : {}),
      ...(typeof J.isInternalsPolicy === "function" ? { isInternalsPolicy: (name) => J.isInternalsPolicy(name) } : {}),
      // e13 (33204): the exclusions ENCA adds to his policies (CA200–CA210:
      // CA-ServiceAccounts) and the full list of ENCA's changes to his release
      ...(typeof J.addedExcludesFor === "function" ? { addedExcludesFor: (name) => J.addedExcludesFor(J, name) } : {}),
      ...(typeof J.changesVsUpstream === "function" ? { changesVsUpstream: () => J.changesVsUpstream(J) } : {}),
      templates: () => J.templates(J),
    };
  }

  // ---- which baseline is active ------------------------------------------
  function use(tid) {
    const id = String(tid || "");
    if (tenantId === id) return;
    tenantId = id;
    activeId = null;
    autoPicked = null;
  }
  // The choice saved for this tenant, or null when it never chose.
  function stored() {
    try {
      const v = localStorage.getItem(ACTIVE_KEY(tenantId));
      return v && catalogs().some((c) => c.id === v) ? v : null;
    } catch { return null; }
  }
  function readActive() {
    return stored() || (autoPicked && autoPicked.id) || DEFAULT_ID;
  }
  function activeCatalogId() {
    if (activeId == null) activeId = readActive();
    return activeId;
  }
  // Decide the session's active baseline from what the tenant holds, when
  // nothing was chosen by hand. Pure over vms + the catalogs; returns the
  // pick (or null) and fires "enca:baseline" only when the answer changed.
  // The default wins every tie and every empty tenant, so a tenant with
  // nothing deployed behaves exactly as before.
  function autoPick(vms) {
    const before = activeCatalogId();
    autoPicked = null;
    if (!stored() && (vms || []).length && catalogs().length > 1) {
      // Scored on the catalog's OWN policies UNMISTAKABLY present: the name
      // as the catalog spells it (staging prefix aside), or a versioned match
      // on the CA number. The table's matcher is lenient on purpose — a
      // same-number policy with an overlapping name counts as present
      // there — which is right for a gap report and wrong for deciding
      // which baseline a tenant is deployed on: 24 of Joey's names read as
      // "unversioned" CloudFellows matches. E-Admins are left out of both
      // sides, being every baseline's.
      const scores = catalogs().map((c) => {
        const r = compare(vms, c.id);
        const own = r.rows.filter((x) => x.baseline && x.tenant && !x.shared && personaKey(x.baseline.name) !== "eadmin"
          && (["ok", "outdated", "ahead"].includes(x.status) || exactName(x.tenant.name, x.baseline.name))).length;
        return { id: c.id, label: c.label, icon: c.icon || "🧬", coverage: r.coverage, covered: r.covered, total: r.baselineTotal, own };
      });
      const def = scores.find((s) => s.id === DEFAULT_ID) || scores[0];
      const best = scores.slice().sort((a, b) => b.own - a.own || b.coverage - a.coverage || (a.id === DEFAULT_ID ? -1 : b.id === DEFAULT_ID ? 1 : 0))[0];
      // Recorded whichever way it went, so the card can say WHY the default
      // is active ("89 under CloudFellows names, 28 under Joey's") rather
      // than leaving a tenant that holds both to guess.
      autoPicked = { id: best && best.id !== def.id && best.own > 0 && best.own > def.own ? best.id : def.id, scores };
    }
    activeId = readActive();
    if (activeId !== before) {
      try { if (typeof CaMap !== "undefined" && CaMap.rebind) CaMap.rebind(); } catch { /* not loaded */ }
      try { document.dispatchEvent(new CustomEvent("enca:baseline", { detail: { id: activeId, auto: true } })); } catch { /* no DOM */ }
    }
    return autoPicked;
  }
  const isAutoPicked = (id) => !!autoPicked && autoPicked.id === (id || activeCatalogId());
  // 📌 Keep — turn the match into the saved choice. Writes what setActive
  // would, without the "nothing changed" short-circuit that a same-id
  // switch would hit.
  function pin(id) {
    const target = id || activeCatalogId();
    if (!catalogs().some((c) => c.id === target)) return false;
    activeId = target; autoPicked = null;
    try { localStorage.setItem(ACTIVE_KEY(tenantId), target); } catch { /* session only */ }
    return true;
  }
  // 33205: the catalog the 🧬 Baseline tool last SHOWED for this tenant —
  // remembered per tenant in this browser, so devcf (all three baselines)
  // reopens on the one Mihai picked. Looking is not choosing: this never
  // changes the active baseline the write tools use (★ Switch does).
  const VIEW_KEY = (tid) => `enca-baseline-view:${tid || "unknown"}`;
  function viewed() {
    try {
      const v = localStorage.getItem(VIEW_KEY(tenantId));
      return v && catalogs().some((c) => c.id === v) ? v : null;
    } catch { return null; }
  }
  function setViewed(id) {
    if (!catalogs().some((c) => c.id === id)) return false;
    try { localStorage.setItem(VIEW_KEY(tenantId), id); } catch { return false; }
    return true;
  }
  // The active catalog WITH its contract. Every downstream consumer goes
  // through here and nowhere else.
  const active = () => withContract(catalog(activeCatalogId()));
  const isActive = (id) => activeCatalogId() === id;
  // Returns true when it changed. Fires "enca:baseline" so the screens that
  // cache a scan against the old baseline can throw it away.
  function setActive(id) {
    if (!catalogs().some((c) => c.id === id)) return false;
    if (activeCatalogId() === id) return false;
    activeId = id; autoPicked = null;
    try { localStorage.setItem(ACTIVE_KEY(tenantId), id); } catch { /* session only */ }
    // R28's mapping is per tenant AND per baseline (the persona codes differ),
    // so it has to re-read for the new one.
    try { if (typeof CaMap !== "undefined" && CaMap.rebind) CaMap.rebind(); } catch { /* not loaded */ }
    try { document.dispatchEvent(new CustomEvent("enca:baseline", { detail: { id } })); } catch { /* no DOM */ }
    return true;
  }
  // A short line for the tools that act on the active baseline, so no screen
  // ever leaves "which baseline?" to be inferred. `switchAttr` is the data
  // attribute the host page listens on to open the Baseline tool.
  function activeLine() {
    const c = active();
    if (!c) return "";
    const src = c.id === "joey" && typeof BaselineLive !== "undefined"
      ? (c.source === "live" ? `live from the repository, release ${c.release}${c.commit ? ` at ${String(c.commit).slice(0, 7)}` : ""}` : `bundled snapshot ${c.release}`)
      : `${c.release}${c.line ? ` (${c.line})` : ""}`;
    return `${c.icon || "🧬"} ${c.label} — ${src}`;
  }
  function activeChip() {
    const c = active();
    if (!c) return "";
    return `<span class="bl-active mini" title="The baseline every group check, group creation, persona vault and exclusion-restore action works against for this tenant. Change it in the Baseline tool.">Working against <b>${esc(activeLine())}</b> · <a href="#" data-open-baseline="${esc(c.id)}">change</a></span>`;
  }

  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (m) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[m]));

  // ---- corroboration ----------------------------------------------------
  // The CA number alone is only a reliable identity WITHIN one baseline. Across
  // baselines the numbering diverges (Joey's CA501 is an agent policy; the
  // CloudFellows CA501 is a guest-admin policy), so a number match must be backed
  // by the name: the persona segment must not contradict, and the descriptive
  // tokens must overlap. Otherwise the row is a number clash, not a match.
  const PERSONA_KEYS = [
    // most specific first — "g_admin" must win over "admin"
    ["eadmin", /\b(e[-_ ]?admins?|emergency[_ ]?access|breakglass|break[-_ ]glass)\b/i],
    ["guestadmin", /\b(g[-_ ]?admins?|guest ?admins?|guestadmins)\b/i],
    ["guest", /\b(guests?|guestusers?|externals?)\b/i],
    ["agent", /\b(agents?|agentid|workloadids?|workload ?identit(y|ies))\b/i],
    ["serviceaccount", /\b(serviceaccounts?|svc|msa|sa)\b/i],
    ["devops", /\b(devops)\b/i],
    ["admin", /\b(admins?)\b/i],
    ["internal", /\b(internals?|employees?)\b/i],
    ["global", /\b(global)\b/i],
  ];
  function personaKey(name) {
    const n = String(name || "").replace(/[-_]/g, " ");
    for (const [key, re] of PERSONA_KEYS) if (re.test(n)) return key;
    return null;
  }

  // words that appear in nearly every policy name and so carry no signal
  const STOP = new Set(["ca", "v", "new", "up", "the", "and", "or", "for", "to", "of", "a",
    "anyapp", "anyapps", "allapps", "anyplatform", "allplatforms", "policy", "access"]);
  function tokens(name) {
    return new Set(String(name || "").toLowerCase()
      .replace(/\bca\d{3,4}\b/g, " ")           // the number is compared separately
      .replace(/\bv?\d+(\.\d+)*\b/g, " ")       // versions
      .split(/[^a-z0-9]+/)
      .filter((t) => t.length > 2 && !STOP.has(t)));
  }
  // overlap relative to the smaller set — a long tenant name should not be
  // penalised for carrying extra descriptive words
  function similarity(a, b) {
    const A = tokens(a), B = tokens(b);
    if (!A.size || !B.size) return 0;
    let hit = 0;
    for (const t of A) if (B.has(t)) hit++;
    return hit / Math.min(A.size, B.size);
  }

  const MIN_SIMILARITY = 0.25;

  // Does the tenant policy plausibly correspond to this baseline policy?
  // Returns null when it does, or a reason string when it clearly does not.
  function mismatchReason(baselineName, tenantName) {
    // 33205: two baselines' namings never match each other, however many
    // words they share (SMB CA001 "GRANT-SMB-Global-…-MFA" and CloudFellows
    // CA001 "BLOCK-Global-…" overlapped on "global" and passed)
    const bf = familyOf(baselineName), tf = familyOf(tenantName);
    if (bf && tf && bf !== tf) return `another baseline's policy — named the ${familyLabel(tf)} way, not the ${familyLabel(bf)} way`;
    const bp = personaKey(baselineName), tp = personaKey(tenantName);
    if (bp && tp && bp !== tp) return `different persona — the baseline policy is ${bp}, this one is ${tp}`;
    const sim = similarity(baselineName, tenantName);
    if (sim < MIN_SIMILARITY) return `the names have almost nothing in common (${Math.round(sim * 100)}% overlap)`;
    return null;
  }

  // `desc` is what the chip's tooltip and the summary's reading line say —
  // the one-word label on its own ("Number clash", "Not in baseline") has
  // been read three different ways by three people.
  const STATUS = {
    ok: { icon: "✓", label: "Up to date", cls: "ok", order: 3, desc: "in this tenant at the baseline's version" },
    outdated: { icon: "⬆", label: "Outdated", cls: "warn", order: 1, desc: "in this tenant, but at an older version than the baseline" },
    ahead: { icon: "⬇", label: "Newer than baseline", cls: "info", order: 4, desc: "in this tenant newer than the baseline lists — a newer version in the name, or the same version with a definition edited in place" },
    present: { icon: "✓", label: "Present", cls: "ok", order: 2, desc: "in this tenant under this baseline's name (this baseline does not version its names)" },
    unversioned: { icon: "?", label: "Version unknown", cls: "info", order: 5, desc: "in this tenant, but one side carries no version to compare" },
    missing: { icon: "✗", label: "Missing", cls: "bad", order: 0, desc: "no policy with this CA number in this tenant" },
    conflict: { icon: "⚠", label: "Number clash", cls: "warn", order: 0.5, desc: "the CA number is taken by a DIFFERENT policy (another baseline's naming) — counts as absent; an import deploys this one alongside, never over it" },
    extra: { icon: "＋", label: "Not in baseline", cls: "info", order: 6, desc: "numbered policies in this tenant that this catalog does not define — usually the other baseline's" },
  };

  const caNum = (name) => { const m = /CA(\d{3,4})/i.exec(name || ""); return m ? +m[1] : null; };
  const cleanName = (s) => String(s || "").replace(/^\(?(NEW|UP)\)\s*/i, "").trim().toLowerCase();
  const exactName = (a, b) => (cleanName(a) === cleanName(b) ? 1 : 0);
  const version = (name) => { const m = /v\s?(\d+\.\d+(?:\.\d+)?)\s*$/i.exec((name || "").trim()); return m ? m[1] : null; };

  // ---- whose naming is this? (33205) -------------------------------------
  // devcf (CloudFellows.dev), the source tenant, holds all three baselines
  // side by side, and 36 of Joey Verlinden's CA numbers and all 19 of SMB
  // Basic's are also CloudFellows numbers. The CA number alone therefore
  // said nothing about WHICH baseline a policy is, and the comparison read
  // the other two baselines' policies as clashes, extras and "also here"
  // copies on nearly every row (Mihai, 9 Nov: "it shows every policy
  // through each other"). Each baseline's naming says it outright:
  //   SMB Basic      CAnnn-KIND-SMB-…-vX.Y            (the SMB marker)
  //   CloudFellows   CAnnn-GRANT|BLOCK|SESSION-…-vX.Y (the kind token)
  //   Joey Verlinden CAnnn-Persona-…, no version      (his persona first —
  //                  Joey+ CA018–CA023 follow it), or an exact name in his
  //                  catalog (a live read may bring a persona word ENCA does
  //                  not list yet)
  // null: no baseline's naming — the tenant's own policy, judged as before.
  const FAMILY_SMB_RE = /^CA\d{3,4}-[A-Z]+-SMB-/i;
  const FAMILY_CF_RE = /^CA\d{3,4}-(GRANT|BLOCK|SESSION)-/i;
  const FAMILY_JOEY_RE = /^CA\d{3,4}-(Global|Admins|Internals|ServiceAccounts|GuestUsers|Guests|Agents)-/i;
  const FAMILY_VERSIONED_RE = /[-\s]v\d+\.\d+(\.\d+)*\s*$/i;
  const FAMILIES = ["limonit", "joey", "smb"];
  let joeyNamesMemo = { cat: null, names: null };
  function joeyNames() {
    let c = null;
    try { c = (typeof BaselineLive !== "undefined" && BaselineLive.catalog && BaselineLive.catalog()) || null; } catch { c = null; }
    if (!c && typeof BASELINE_JOEY !== "undefined") c = BASELINE_JOEY;
    if (joeyNamesMemo.cat === c && joeyNamesMemo.names) return joeyNamesMemo.names;
    const names = new Set(((c && c.policies) || []).map((p) => cleanName(p.name)));
    try { if (typeof JOEY_PLUS !== "undefined") JOEY_PLUS.entries().forEach((p) => names.add(cleanName(p.name))); } catch { /* not loaded */ }
    joeyNamesMemo = { cat: c, names };
    return names;
  }
  // 34103 (R95, queue 405): a CUSTOM policy (CA800–CA899, CUS in the place of SMB —
  // js/customPoliciesData.js) is Limon-IT's own policy, not a baseline's.
  // Checked FIRST: "CA800-GRANT-CUS-…" also carries the CloudFellows kind
  // token, and would otherwise be read as a Limon-IT baseline policy.
  const isCustom = (n) => typeof CUSTOM_POLICIES !== "undefined" && CUSTOM_POLICIES.is(n);
  function familyOf(name) {
    const n = String(name || "").replace(/^\(?(NEW|UP)\)\s*/i, "").trim();
    if (!n) return null;
    if (isCustom(n)) return "custom";
    if (FAMILY_SMB_RE.test(n)) return "smb";
    if (FAMILY_CF_RE.test(n)) return "limonit";
    if (FAMILY_JOEY_RE.test(n) && !FAMILY_VERSIONED_RE.test(n)) return "joey";
    if (joeyNames().has(cleanName(n))) return "joey";
    return null;
  }
  const familyLabel = (f) => { const c = catalogs().find((x) => x.id === f); return c ? c.label : f; };
  const familyIcon = (f) => { const c = catalogs().find((x) => x.id === f); return (c && c.icon) || "🧬"; };
  // per baseline, how many of the tenant's policies carry its naming — the
  // numbers on the catalog picker
  function familyCounts(vms) {
    const out = {};
    for (const p of vms || []) { const f = familyOf(p && p.name); if (f && f !== "custom") out[f] = (out[f] || 0) + 1; }
    return out;
  }

  // -1 a<b, 0 equal, 1 a>b — segment-wise, so 1.0.10 > 1.0.9
  function cmpVersion(a, b) {
    const pa = String(a).split(".").map(Number), pb = String(b).split(".").map(Number);
    for (let i = 0; i < Math.max(pa.length, pb.length); i++) {
      const x = pa[i] || 0, y = pb[i] || 0;
      if (x !== y) return x < y ? -1 : 1;
    }
    return 0;
  }

  // Render.caGroup matches CA followed by 3-4 digits, so the number has to be
  // zero-padded first — CA1 would otherwise fall through as "unnumbered".
  const caLabel = (num) => `CA${String(num).padStart(3, "0")}`;
  // A catalog policy may carry its own persona label (Joey's ranges differ from
  // the CloudFellows ones — his CA300 block is service accounts, not externals).
  const personaOf = (num, pol) => {
    if (pol && pol.persona) return pol.persona;
    try { return Render.caGroup(caLabel(num)).label; } catch { return "Other"; }
  };

  // ---- the shared E-Admins persona ------------------------------------
  // Emergency access is not one baseline's idea: every tenant needs its
  // break-glass accounts guarded whichever persona set it deploys, and only
  // the CloudFellows catalog writes those policies out (CA1100–CA1105). So
  // they are EXPECTED under every catalog: a community catalog gets them
  // appended as a 🚨 E-Admins section, and a tenant that has them no longer
  // shows six "not in baseline" rows for doing the right thing. The rows
  // carry `shared` naming the catalog they come from, so an import from
  // the other catalog's repository can say it does not ship them.
  function sharedPolicies(cat) {
    if (!cat || cat.id === DEFAULT_ID || typeof BASELINE === "undefined") return [];
    // a catalog that covers its own admins and break-glass (SMB Basic) says so
    if (cat.sharedEAdmins === false) return [];
    const ea = (BASELINE.policies || []).filter((p) => personaKey(p.name) === "eadmin")
      .map((p) => ({ ...p, persona: "🚨 E-Admins", shared: "CloudFellows" }));
    // 33109 ➕ Joey+ (js/joeyPlusData.js): the additions ENCA ships beside
    // Joey Verlinden's release — CA018, CA019, CA020–CA023 — are expected
    // under his catalog (bundled or read live) exactly as the E-Admins are,
    // so a tenant on Joey Verlinden+ sees them Missing until they are in.
    const plus = cat.id === "joey" && typeof JOEY_PLUS !== "undefined"
      ? JOEY_PLUS.entries().map((p) => ({ ...p, shared: "Joey+" })) : [];
    return [...ea, ...plus];
  }
  // 33109: the shared rows of a comparison by family, for the sentences that
  // used to say "E-Admins" for every shared row
  const SHARED_LABEL = { CloudFellows: "🚨 E-Admins", "Joey+": "➕ Joey+ additions" };
  // 33311: an E-Admins row of the CloudFellows catalog itself carries no
  // `shared` (it is that catalog's own entry), and still comes from ENCA's
  // own copy — so it is counted under the same label.
  const isEaRow = (r) => !!(r && r.baseline && personaKey(r.baseline.name) === "eadmin");
  function sharedText(rows, pick) {
    const by = new Map();
    for (const r of rows || []) { const fam = r.shared || (isEaRow(r) ? "CloudFellows" : null); if (fam && (!pick || pick(r))) by.set(fam, (by.get(fam) || 0) + 1); }
    return [...by.entries()].map(([k, n]) => `${n} ${SHARED_LABEL[k] || k}`).join(" + ");
  }

  // ---- groups every baseline shares (beta 25386) ------------------------
  // Two families of group belong to no single catalog, so 👥 CA groups counts
  // them as the baseline's whichever catalog is active. Under Joey
  // Verlinden's they were listed as "not in the baseline" (Courseware, 17 Sep:
  // the five CAD-SEC-U-DG groups the import staged on, and the E-Admins
  // groups the import had just created).
  //   🚨 E-Admins — the groups the shared E-Admins policies name
  //      (Emergency_Access1, Emergency_Access2, CAB-SEC-U-BreakGlass). A
  //      community catalog does the break-glass part with its OWN break-glass
  //      group (the import renames it), so under one of those only the
  //      Emergency_Access pair is EXPECTED; CAB-SEC-U-BreakGlass is still
  //      recognised where a tenant has it.
  //   🚀 deploy groups — CAD-SEC-U-DG-<CODE>, ENCA's staging convention. The
  //      import's Deployment groups mode and 🌊 waves use them under any
  //      catalog, so a tenant staged that way is following its baseline.
  //      Recognised, never expected: a tenant imported as shipped has none.
  const CF_BREAKGLASS = "CAB-SEC-U-BreakGlass";
  const DEPLOY_GROUP_RE = /^CAD-SEC-U-DG-[A-Za-z0-9_]+$/i;
  const isDeployGroup = (name) => DEPLOY_GROUP_RE.test(String(name || "").trim());
  function eAdminsGroupNames() {
    if (typeof BASELINE === "undefined") return [];
    const out = [];
    for (const p of BASELINE.policies || []) {
      if (personaKey(p.name) !== "eadmin") continue;
      for (const v of [...(p.include || []), ...(p.exclude || [])]) {
        if (!/\(group\)\s*$/i.test(String(v))) continue;
        const n = String(v).replace(/\s*\(group\)\s*$/i, "").trim();
        if (n && !out.some((x) => x.toLowerCase() === n.toLowerCase())) out.push(n);
      }
    }
    return out;
  }
  // [{ name, family: "eadmins" | "deploy", expected }] for a catalog (the
  // active one when none is given). The deploy family is listed by the names
  // the import stages on; sharedFamily() recognises any CAD-SEC-U-DG-* name.
  function sharedGroups(cat) {
    const c = cat || active();
    const own = !c || c.id === DEFAULT_ID;
    const out = eAdminsGroupNames().map((name) => ({
      name, family: "eadmins",
      // a catalog without the shared E-Admins (SMB Basic) recognises their
      // groups where a tenant has them, and expects none of them
      expected: c && c.sharedEAdmins === false ? false : own || name.toLowerCase() !== CF_BREAKGLASS.toLowerCase(),
    }));
    for (const name of CF_PREDEFINED) {
      if (isDeployGroup(name)) out.push({ name, family: "deploy", expected: false });
    }
    return out;
  }
  // "eadmins" | "deploy" | null — by exact name for the E-Admins groups, by
  // the naming convention for a deploy group.
  function sharedFamily(name) {
    const n = String(name || "").trim().toLowerCase();
    if (!n) return null;
    if (eAdminsGroupNames().some((x) => x.toLowerCase() === n)) return "eadmins";
    return isDeployGroup(n) ? "deploy" : null;
  }
  // The unit a shared group is filed in under a community catalog: an
  // E-Admins group in its break-glass unit (where 📥 Import puts them since
  // 25385), a deploy group in the unit of the persona its code names — when
  // the catalog has that persona. Null otherwise: never a guess.
  function sharedCode(cat, name) {
    const fam = sharedFamily(name);
    const personas = (cat && cat.personas) || [];
    if (fam === "eadmins") return personas.some((p) => p.code === "BreakGlass") ? "BreakGlass" : null;
    if (fam === "deploy") {
      const code = String(name).trim().replace(/^CAD-SEC-U-DG-/i, "").toLowerCase();
      const hit = personas.find((p) => String(p.code || "").toLowerCase() === code);
      return hit ? hit.code : null;
    }
    return null;
  }

  // ---- compare tenant policies against the catalog ----
  // vms: the app's view models ({ id, name, state, raw }).
  // opts.byDefinition — judge a same-version policy on its DEFINITION as well
  // (edited in place, renamed → Newer than baseline). That is the REFERENCE
  // tenant's question, the one the catalog is generated from. Any other
  // tenant is judged on CA NUMBER AND VERSION alone (Mihai, 2026-09-22: "the
  // key is the CA number and version; changes may be shown") — a definition
  // that differs there is marked on the row and counted in the summary, and
  // never moves the status.
  function compare(vms, catId, opts) {
    const byDefinition = !!(opts && opts.byDefinition);
    const cat = catalog(catId);
    const shared = sharedPolicies(cat);
    // 33205: ONE BASELINE AT A TIME. A policy named the way ANOTHER baseline
    // names its policies is that baseline's: it is set aside before matching,
    // so it can be no clash, no extra and no "also here" copy on this
    // catalog's rows. It still counts where this catalog itself expects that
    // naming on that number — the CloudFellows E-Admins under Joey
    // Verlinden's catalog. Listed apart as `foreign`, by baseline.
    const ownFamily = FAMILIES.includes(cat.id) ? cat.id : null;
    const entryFamilies = new Map();
    for (const b of [...cat.policies, ...shared]) {
      const f = familyOf(b.name);
      if (!f) continue;
      if (!entryFamilies.has(b.num)) entryFamilies.set(b.num, new Set());
      entryFamilies.get(b.num).add(f);
    }
    const foreign = [];
    const inScope = [];
    // 34103 (R95, queue 405): custom (CUS) policies are set aside under EVERY catalog —
    // no clash, no extra, no "other baseline": Limon-IT's own, listed apart
    // with how each stands against the custom catalogue.
    const custom = [];
    for (const p of vms || []) {
      if (isCustom(p.name)) {
        const j = CUSTOM_POLICIES.judge(String(p.name).replace(/^\(?(NEW|UP)\)\s*/i, "").trim()) || {};
        custom.push({ id: p.id, name: p.name, state: p.state, num: j.num ?? caNum(p.name), version: j.version || version(p.name), status: j.status || "unknown", entry: j.entry || null });
        continue;
      }
      const f = ownFamily ? familyOf(p.name) : null;
      const n = caNum(p.name);
      if (!f || f === ownFamily || (n != null && entryFamilies.has(n) && entryFamilies.get(n).has(f))) { inScope.push(p); continue; }
      foreign.push({ id: p.id, name: p.name, state: p.state, num: n, version: version(p.name), family: f });
    }
    foreign.sort((a, b) => FAMILIES.indexOf(a.family) - FAMILIES.indexOf(b.family) || (a.num ?? 1e9) - (b.num ?? 1e9) || String(a.name).localeCompare(String(b.name)));
    const foreignBy = FAMILIES.filter((f) => f !== ownFamily).map((f) => ({ id: f, label: familyLabel(f), icon: familyIcon(f), count: foreign.filter((x) => x.family === f).length })).filter((x) => x.count);
    const byNum = new Map();
    for (const p of inScope) {
      const n = caNum(p.name);
      if (n == null) continue;
      // duplicate CA numbers in a tenant are real (a leftover copy) — keep both
      if (!byNum.has(n)) byNum.set(n, []);
      byNum.get(n).push(p);
    }

    // A catalog can define SEVERAL policies on ONE CA number. The live read
    // of the repository keeps them rather than hiding them (cat.dups records
    // it as a finding), and release 2026.6.1 numbers both the AnyPlatform and
    // the iOS/Android copy CA005. So the number is matched one policy to one
    // policy: what a row claims is gone for the next row on that number.
    // Until build 25393 the whole number was dropped as soon as the FIRST row
    // matched, so the second read "not present in this tenant" while its
    // policy sat two lines above it, and 📥 Import offered to create a policy
    // the tenant already had.
    const entries = [...cat.policies, ...shared];
    const defined = new Map();
    for (const b of entries) defined.set(b.num, (defined.get(b.num) || 0) + 1);
    const byNumEntries = new Map();
    for (const b of entries) {
      if (!byNumEntries.has(b.num)) byNumEntries.set(b.num, []);
      byNumEntries.get(b.num).push(b);
    }
    // Rows whose exact name IS in the tenant claim first, so a greedy pass
    // cannot hand that policy to the neighbour sharing its number and leave
    // its real owner reported as missing.
    const hasExact = (b) => ((byNum.get(b.num) || []).some((p) => exactName(p.name, b.name)) ? 1 : 0);
    const order = [];
    for (const list of byNumEntries.values()) {
      order.push(...(list.length < 2 ? list : [...list].sort((x, y) => hasExact(y) - hasExact(x))));
    }

    const rows = [];
    const claimed = new Set();
    // a copy another row on the same number carries by exact name is that
    // row's, not a leftover beside this one
    const entriesClaim = (p) => entries.some((e) => e.num === caNum(p.name) && exactName(p.name, e.name));
    // what a second policy on a number is, next to the one the row matched:
    // an older or newer version of it, the same version again, or another
    // policy altogether (another baseline's, by its name)
    const otherOf = (p, best, b) => {
      const tv = version(p.name);
      const why = mismatchReason((b && b.name) || best.p.name, p.name);
      const c = !why && tv && best.tv ? cmpVersion(tv, best.tv) : null;
      const kind = why ? "other" : c == null ? "copy" : c < 0 ? "older" : c > 0 ? "newer" : "same";
      return { id: p.id, name: p.name, state: p.state, version: tv, kind };
    };
    for (const b of order) {
      const hits = byNum.get(b.num) || [];
      // free: the copies no row on this number has taken yet. None left means
      // the tenant holds fewer copies than the catalog defines — missing.
      const free = hits.filter((p) => !claimed.has(p));
      if (!free.length) {
        rows.push({ num: b.num, baseline: b, tenant: null, status: "missing", shared: b.shared || null });
        continue;
      }
      // when a number appears twice, judge on the best (newest) match
      const scored = free.map((p) => {
        const tv = version(p.name);
        let status;
        // a number match that the name contradicts is a clash, not a match
        const why = mismatchReason(b.name, p.name);
        if (why) return { p, tv, status: "conflict", why };
        if (tv && b.version) {
          const c = cmpVersion(tv, b.version);
          status = c === 0 ? "ok" : c < 0 ? "outdated" : "ahead";
        } else if (!b.version) {
          // this baseline does not version its policy names — the NAME is the
          // identity, so only the exact name (staging prefix aside) counts as
          // present. A same-number policy with another name is a clash, not
          // an unversioned match: on a tenant holding both baselines, three
          // CloudFellows policies used to pass as Joey's this way.
          if (!exactName(p.name, b.name)) return { p, tv, status: "conflict", why: "the name differs from the catalog's, and this baseline does not version its names — the name is the identity" };
          status = "present";
        } else {
          status = "unversioned";
        }
        return { p, tv, status };
      // a policy carrying the catalog's exact name wins over a same-number
      // neighbour the lenient matcher also accepts (a tenant holding both
      // baselines has CloudFellows' CA000 next to Joey's CA000), then the
      // best status
      }).sort((a, b2) => (exactName(b2.p.name, b.name) - exactName(a.p.name, b.name)) || (STATUS[b2.status].order - STATUS[a.status].order));
      const best = scored[0];
      // "Up to date" used to mean "same version in the name". A policy edited
      // in the portal without a version bump is NEWER than what the baseline
      // holds, whatever its name says — the catalog lists a definition the
      // tenant no longer runs. So the same version with a differing definition
      // is newer than the baseline, marked edited in place; 🧱 Update the
      // catalog counts these the same way, which is why the chip and the panel
      // agree (Mihai, 2026-09-22: "shouldn't the 6 then also be more?").
      if (best.status === "ok" && b.version) {
        try {
          const rv = reviewRow(b, best.p);
          if (byDefinition && rv.diff.length) {
            best.edited = rv.edited; best.renamed = rv.renamed && !rv.edited; best.differs = true;
            best.status = "ahead"; best.why = rv.edited ? "same version as the catalog, definition differs — edited in place" : "same version as the catalog, renamed";
          } else if (!byDefinition) {
            // a customer tenant: its assignments are its own — the exclusion
            // groups it adds, the persona or deploy groups it includes — and
            // never a reason to differ from the baseline (Mihai, 2026-09-22:
            // "other exclusions should not trigger a newer than baseline").
            // What is worth showing is the substance: resources, conditions,
            // the grant and the session controls, named on the row.
            const subst = rv.diff.filter((d) => d.field !== "include" && d.field !== "exclude" && d.field !== "name");
            if (subst.length) { best.differs = true; best.differsIn = subst.map((d) => d.label); best.why = null; }
          }
        } catch { /* a view model this catalog cannot render — stays as the name says */ }
      }
      claimed.add(best.p);
      // "2 policies share CA5" is a warning about a leftover COPY, not about
      // a catalog that deliberately numbers two policies the same: only count
      // what the catalog does not account for.
      const spare = hits.length > (defined.get(b.num) || 1);
      // 33007 (gimi, 20 Oct: "a lot of double policies, but not showing in
      // ENCA"): every other policy on this number that no catalog row claims
      // is listed on the row, with what it is next to the matched one.
      const others = spare ? hits.filter((p) => p !== best.p && !entriesClaim(p)).map((p) => otherOf(p, best, b)) : [];
      rows.push({
        num: b.num, baseline: b, tenant: best.p, tenantVersion: best.tv,
        status: best.status, why: best.why || null, edited: !!best.edited, renamed: !!best.renamed, differs: !!best.differs, differsIn: best.differsIn || [],
        duplicates: spare ? hits.length : 0, others, shared: b.shared || null,
      });
    }
    // the catalog accounted for these numbers, matched or not
    for (const num of byNumEntries.keys()) byNum.delete(num);
    // numbered policies the baseline does not define
    for (const [num, hits] of byNum) {
      rows.push({ num, baseline: null, tenant: hits[0], tenantVersion: version(hits[0].name), status: "extra", duplicates: hits.length > 1 ? hits.length : 0,
        others: hits.slice(1).map((p) => otherOf(p, { p: hits[0], tv: version(hits[0].name) }, null)) });
    }
    rows.sort((a, b) => a.num - b.num);

    const counts = {};
    rows.forEach((r) => { counts[r.status] = (counts[r.status] || 0) + 1; });
    const covered = rows.filter((r) => r.baseline && r.tenant && r.status !== "conflict").length;
    const total = cat.policies.length + shared.length;
    const gap = (r) => ["missing", "outdated", "conflict"].includes(r.status);
    const eaOwn = cat.id === DEFAULT_ID && cat.sharedEAdmins !== false;
    return {
      rows, counts, byDefinition,
      catalog: cat,
      foreign, foreignBy,
      custom: custom.sort((a, b) => (a.num ?? 1e9) - (b.num ?? 1e9) || String(a.name).localeCompare(String(b.name))),
      baselineTotal: total,
      shared: shared.length,
      covered,
      coverage: total ? Math.round((covered / total) * 100) : 0,
      // what an import of THIS catalog would actually bring in — the shared
      // E-Admins rows are not in its repository, so they are counted apart
      // 33311 (Mihai 19 Nov: "the cf must also have the create those 6. may
      // put them seperate to import in the baseline tool"): under the
      // CloudFellows catalog the six E-Admins are its own entries, so they
      // sat inside toImport — behind a backup ZIP they may not even be in.
      // ENCA carries them (js/eadminsData.js), so there too they are counted
      // apart, and toCreateEAdmins is what 🚨 Create E-Admins brings in under
      // either persona baseline. A catalog that covers its own break-glass
      // (SMB Basic) has none.
      toImport: rows.filter((r) => gap(r) && !r.shared && !(eaOwn && isEaRow(r))),
      toImportShared: rows.filter((r) => gap(r) && (r.shared || (eaOwn && isEaRow(r)))),
      toCreateEAdmins: cat.sharedEAdmins === false ? [] : rows.filter((r) => gap(r) && isEaRow(r)),
    };
  }

  // ---- rendering ----
  // `filter` is the table's current status filter: the count chips ARE the
  // filter buttons (click one to see those rows, click again for all), so
  // the number you read is the number you can open.
  // The numbers, read out. Every count on the card is followed by what it
  // means for THIS tenant, and the two counts that name another baseline
  // (a clash, a not-in-baseline row) say which one, because a tenant that
  // holds both baselines reads "59 not in baseline" as 59 problems.
  function reading(res) {
    const c = res.counts, n = (k) => c[k] || 0;
    const cat = res.catalog;
    const others = catalogs().filter((x) => x.id !== cat.id);
    // how many of the tenant's out-of-catalog / clashing policies belong to another catalog
    const belongsTo = (vm) => {
      const num = caNum(vm.name);
      for (const o of others) {
        const p = (o.policies || []).find((x) => x.num === num);
        if (p && !mismatchReason(p.name, vm.name)) return o.label;
      }
      return null;
    };
    const tally = (rows) => {
      const m = new Map();
      rows.forEach((r) => { const l = r.tenant ? belongsTo(r.tenant) : null; if (l) m.set(l, (m.get(l) || 0) + 1); });
      return [...m].map(([l, k]) => `${k} ${l}`).join(", ");
    };
    const own = res.rows.filter((r) => r.baseline && r.tenant && r.status !== "conflict" && !r.shared).length;
    const ownTotal = res.baselineTotal - (res.shared || 0);
    const sharedOk = res.rows.filter((r) => r.shared && r.tenant && r.status !== "conflict").length;
    const parts = [];
    parts.push(`<b>${own} of ${esc(cat.label)}${/s$/i.test(cat.label) ? "'" : "'s"} ${ownTotal} policies are in this tenant</b>${res.shared ? `, plus ${sharedOk} of the ${res.shared} shared policies (${esc(sharedText(res.rows))}) it is expected to carry` : ""}.`);
    if (n("missing")) parts.push(`<b>${n("missing")} missing</b> — no policy with that CA number here${res.toImportShared && res.toImportShared.length ? ` (${res.toImportShared.length} of them ${esc(sharedText(res.toImportShared))} — ${res.catalog && res.catalog.id === DEFAULT_ID ? "🚨 Create E-Admins on the toolbar creates them from ENCA's own copy, no backup ZIP needed" : `📥 Import creates them from ENCA's own copy${res.toCreateEAdmins && res.toCreateEAdmins.length ? ", and 🚨 Create E-Admins on the toolbar brings in the E-Admins alone" : ""}`})` : ""}.`);
    if (n("outdated")) parts.push(`<b>${n("outdated")} outdated</b> — deployed at an older version than the baseline.`);
    if (n("conflict")) {
      const who = tally(res.rows.filter((r) => r.status === "conflict"));
      parts.push(`<b>${n("conflict")} number clash</b> — the CA number is taken by a different policy${who ? ` (${esc(who)}, by its naming)` : ""}, so it counts as absent; an import deploys ${esc(cat.label)}'s alongside and never replaces the other.`);
    }
    if (n("ahead")) {
      const edited = res.rows.filter((r) => r.status === "ahead" && r.edited).length, renamed = res.rows.filter((r) => r.status === "ahead" && r.renamed).length, byVer = n("ahead") - edited - renamed;
      parts.push(`<b>${n("ahead")} newer than the baseline lists</b> — ${[byVer ? `${byVer} by a newer version in the name` : "", edited ? `${edited} edited in place at the same version` : "", renamed ? `${renamed} renamed at the same version` : ""].filter(Boolean).join(", ")}${res.byDefinition ? "; 🧱 Update the catalog takes them into the catalog" : ""}.`);
    }
    // a customer tenant: number and version decide; a definition that differs
    // at the same version is SHOWN, not counted
    const shown = res.rows.filter((r) => r.status === "ok" && r.differs).length;
    if (shown && !res.byDefinition) parts.push(`${shown} of the up-to-date ones differ from the catalog in their resources, conditions or controls at that version — marked on the row, not counted: outside the baseline tenant the key is the CA number and the version, and the assignments (includes, exclusions) are this tenant's own.`);
    if (n("unversioned")) parts.push(`${n("unversioned")} with a version on one side only.`);
    const doubled = res.rows.filter((r) => (r.others || []).length);
    if (doubled.length) {
      const olds = doubled.reduce((k, r) => k + r.others.filter((o) => o.kind === "older").length, 0);
      const rest = doubled.reduce((k, r) => k + r.others.length, 0) - olds;
      parts.push(`<b>${doubled.length} CA number${doubled.length === 1 ? " is" : "s are"} here more than once</b> (${doubled.map((r) => `CA${r.num}`).join(", ")}) — ${[olds ? `${olds} older version${olds === 1 ? "" : "s"} beside the current one: 🧹 Housekeeping lists ${olds === 1 ? "it" : "them"} to delete` : "", rest ? `${rest} other cop${rest === 1 ? "y" : "ies"}, listed on the row` : ""].filter(Boolean).join("; ")}.`);
    }
    if (n("extra")) {
      const who = tally(res.rows.filter((r) => r.status === "extra"));
      parts.push(`<b>${n("extra")} not in this baseline</b> — numbered policies this catalog does not define${who ? `: ${esc(who)}` : ""}${who ? " (nothing wrong with them — they are the other baseline's)" : ""}.`);
    }
    const cu = res.custom || [];
    if (cu.length) parts.push(`<b>${cu.length} custom ${cu.length === 1 ? "policy" : "policies"}</b> (CUS, ${esc(CUSTOM_POLICIES.RANGE.label)}) — Limon-IT's own, not a deviation from ${esc(cat.label)}: not compared, not counted, listed under the table.`);
    const fo = res.foreign || [];
    if (fo.length) parts.push(`<b>${fo.length} ${fo.length === 1 ? "policy belongs" : "policies belong"} to other baselines</b> (${esc((res.foreignBy || []).map((x) => `${x.count} ${x.label}`).join(", "))}, by their naming) — not compared with ${esc(cat.label)}${/s$/i.test(cat.label) ? "'" : "'s"} and not counted here; listed collapsed under the table. Pick that baseline above to compare them.`);
    return parts.join(" ");
  }

  // 33007: the other policies on a row's CA number, each with what it is and
  // where it is cleaned up
  const OTHER_WORD = {
    older: ["older version", "🧹 Housekeeping lists it to delete"],
    newer: ["newer version than the one matched", "check which one should stay"],
    same: ["the same version again", "🧹 Housekeeping → Duplicates keeps one"],
    copy: ["another copy", "🧹 Housekeeping → Duplicates"],
    other: ["another policy on this number", "by its name not this baseline's"],
  };
  function othersHtml(r) {
    const list = (r && r.others) || [];
    if (!list.length) return "";
    return `<div class="mini bl-others" style="margin-top:4px">${list.map((o) => {
      const w = OTHER_WORD[o.kind] || OTHER_WORD.copy;
      return `<div>⚠ also here: <span class="pname" data-blpol="${esc(o.id)}">${esc(o.name)}</span> · ${esc(o.state === "report" ? "report-only" : o.state || "?")} · <b>${esc(w[0])}</b> — ${esc(w[1])}</div>`;
    }).join("")}</div>`;
  }

  function renderSummary(res, filter) {
    const chip = (k) => res.counts[k] ? `<button type="button" class="bl-chip ${STATUS[k].cls}${filter === k ? " active" : ""}" data-blf="${filter === k ? "all" : k}" title="${esc(STATUS[k].desc)}. ${filter === k ? "Click to show all rows again" : "Click to show only these rows"}.">${STATUS[k].icon} ${res.counts[k]} ${esc(STATUS[k].label.toLowerCase())}</button>` : "";
    const order = ["missing", "conflict", "outdated", "ok", "present", "ahead", "unversioned", "extra"];
    const gap = [];
    const g = (k) => res.toImport.filter((r) => r.status === k).length;
    if (g("missing")) gap.push(`${g("missing")} missing`);
    if (g("outdated")) gap.push(`${g("outdated")} outdated`);
    if (g("conflict")) gap.push(`${g("conflict")} beside a clash`);
    return `<div style="display:flex;gap:18px;align-items:flex-start;flex-wrap:wrap">
      <div style="flex:1;min-width:280px">
        <h3>${esc(res.catalog.icon || "🧬")} ${esc(res.catalog.label)} baseline — ${esc(res.catalog.release)}${res.catalog.line ? ` (${esc(res.catalog.line)})` : ""}${!res.catalog.url && res.catalog.released ? ` <span class="mini muted">rev ${esc(res.catalog.released)}</span>` : ""}${toolHeadTail("toolBaseline")}</h3>
        <p style="margin-bottom:6px">${reading(res)}</p>
        <p class="mini muted" style="margin-bottom:10px">Matched policy by policy on the CA number, within this baseline's own naming (another baseline's policies are listed apart, never matched), versions compared per segment.
          ${res.catalog.url ? `Source: <a href="${esc(res.catalog.url)}" target="_blank" rel="noopener noreferrer">${esc(res.catalog.url)}</a>${res.catalog.released ? ` · released ${esc(res.catalog.released)}` : ""}.` : ""}
          ${res.catalog.importerUrl ? `The author's own importer: <a href="${esc(res.catalog.importerUrl)}" target="_blank" rel="noopener noreferrer">${esc(res.catalog.importerUrl)}</a>.` : ""}
          Click a count to filter the table; hover it for what it means.</p>
        <div style="display:flex;gap:6px;flex-wrap:wrap">${order.map(chip).join("")}</div>
      </div>
      <div style="text-align:right">
        <div style="font-size:26px;font-weight:700">${res.coverage}%<span class="mini" style="font-weight:400"> coverage</span></div>
        <div class="mini">${res.covered} of ${res.baselineTotal} expected policies present</div>
        ${res.shared ? `<div class="mini" title="Emergency access is expected whichever baseline a tenant deploys; only the ${BASELINE_BRAND} catalog writes these policies out, so they are listed under every catalog.">${res.baselineTotal - res.shared} of ${esc(res.catalog.label)} + ${esc(sharedText(res.rows))}</div>` : ""}
        <div class="mini"><b>${res.toImport.length}</b> to import${gap.length ? ` (${gap.join(" + ")})` : ""}${res.toImportShared && res.toImportShared.length ? ` · +${esc(sharedText(res.toImportShared))} from ENCA's own copy` : ""}</div>
        ${res.catalog.note ? `<div class="mini" style="max-width:280px;margin-top:6px">${esc(res.catalog.note)}</div>` : ""}
      </div>
    </div>
    ${sourcePanel(res.catalog)}
    ${activePanel(res.catalog)}`;
  }

  // R36 — where this catalog came from, said outright. Only Joey's catalog
  // has two possible sources; the CloudFellows one is always the bundled
  // transcription and says nothing here.
  function sourcePanel(cat) {
    if (!cat || cat.id !== "joey" || typeof BaselineLive === "undefined") return "";
    const st = BaselineLive.status();
    const line = BaselineLive.sourceLine(cat);
    const busy = st.status === "fetching";
    const extra = [];
    if (cat.source === "live" && (cat.dups || []).length) extra.push(`⚠ ${cat.dups.length === 1 ? "One CA number is" : `${cat.dups.length} CA numbers are`} used by more than one file in the repository at this release (${cat.dups.join(", ")}) — both are listed, and both exclusion groups are expected, because that is what the repository ships.`);
    if (cat.source === "live" && (cat.skipped || []).length) extra.push(`${cat.skipped.length} file${cat.skipped.length === 1 ? " was" : "s were"} skipped as not a policy: ${cat.skipped.slice(0, 3).join("; ")}${cat.skipped.length > 3 ? "; …" : ""}`);
    // e12/e13: what ENCA changes in his release, said where the source is
    try {
      const ch = typeof cat.changesVsUpstream === "function" ? cat.changesVsUpstream(cat) : [];
      if (ch.length) extra.push(`ENCA's changes to his release (📥 Import applies them to the bundled snapshot and a live read alike): ${ch.map((x) => `${x.text} — ${x.detail}`).join(" · ")}`);
    } catch { /* the source line stands without it */ }
    if (cat.source === "live" && st.error) extra.push(`The last refresh failed (${st.error}) — this is the read that succeeded earlier in the session.`);
    if (cat.source === "live" && cat.bundle) {
      const b = cat.bundle;
      extra.push(b.complete
        ? `📥 Importable from this read: ${b.policies.length} policy files, ${b.groups.length} group files, ${b.namedLocations.length} named locations — 📥 Import baseline takes them straight from here, no zip needed.${b.depSkipped.length ? ` ${b.depSkipped.length} dependency file${b.depSkipped.length === 1 ? " was" : "s were"} skipped: ${b.depSkipped.slice(0, 2).join("; ")}${b.depSkipped.length > 2 ? "; …" : ""}` : ""}`
        : `📥 The policies were read but the folder listing that names the repository's groups and named locations was refused, so an import from this read would drop every group reference — 📡 Read again first.`);
    }
    return `<div class="bl-source ${cat.source === "live" ? "live" : "bundled"}">
      <span class="mini"><b>${cat.source === "live" ? "📡" : "📦"} ${esc(line)}</b>${cat.source === "live" && cat.liveUrl ? ` · <a href="${esc(cat.liveUrl)}" target="_blank" rel="noopener noreferrer">release notes</a>` : ""}</span>
      <button class="btn sm" data-bl-fetch="1"${busy ? " disabled" : ""}>${busy ? "⟳ Reading…" : cat.source === "live" ? "⟳ Read again" : "📡 Read the latest release"}</button>
      ${extra.map((t) => `<div class="mini muted" style="flex-basis:100%">${esc(t)}</div>`).join("")}
      <div class="mini muted" style="flex-basis:100%">The repository is read over GitHub's public API (unauthenticated, rate-limited) and every file is checked before it is believed; a read that fails leaves the bundled snapshot in place and says so here. Nothing from the repository is executed.</div>
    </div>`;
  }

  // R36 — is THIS the baseline the rest of the app works against? Viewing a
  // comparison never changes that; the button does — and the button first
  // shows what the switch would change (previewSwitch) before offering it.
  function activePanel(cat) {
    if (!cat) return "";
    const on = isActive(cat.id);
    const auto = on && isAutoPicked(cat.id);
    const tools = `👥 Conditional Access groups (① Check, ② Create), 🔒 Protect exclusions, 🛡 Administrative units (persona vaults, ＋ Bulk add, persona chips), the exclusion-restore action and 📖 Baseline guide all work against <b>${esc(cat.label)}</b> for this tenant.`;
    let line;
    const held = (s) => s.map((x) => `<b>${x.own}</b> under ${esc(x.label)} names`).join(" and ");
    if (auto) {
      const s = autoPicked.scores.slice().sort((a, b) => b.own - a.own);
      const me = s.find((x) => x.id === cat.id), tie = s.filter((x) => x.id !== cat.id).every((x) => x.own >= me.own);
      line = `<b>★ Active baseline — by match, nothing saved yet.</b> Nobody has chosen a baseline for this tenant. It holds ${held(s)}, so ${tie ? `${esc(cat.label)} stays active as the default` : `${esc(cat.label)} is active for this session`}. ${tools} Click 📌 Keep to save that; a saved choice is never re-decided.`;
    } else if (on) {
      line = `<b>★ Active baseline — saved for this tenant.</b> ${tools}`;
    } else {
      const cur = active();
      const why = isAutoPicked(cur.id) && autoPicked.scores ? ` — by match, nothing saved: this tenant holds ${held(autoPicked.scores.slice().sort((a, b) => b.own - a.own))}` : " — the saved choice for this tenant";
      line = `<b>Not the active baseline.</b> The group checks, group creation, persona vaults and the exclusion-restore action work against <b>${esc(cur.label)}</b>${why}. To work against ${esc(cat.label)} instead, preview the switch below.`;
    }
    return `<div class="bl-activate ${on ? "on" : ""}" id="blActivate">
      <span class="mini">${line}</span>
      ${auto ? `<button class="btn sm" data-bl-pin="${esc(cat.id)}" title="Save ${esc(cat.label)} as this tenant's baseline, so the match is no longer re-decided on every read.">📌 Keep ${esc(cat.label)}</button>` : ""}
      ${on ? "" : `<button class="btn sm" data-bl-activate="${esc(cat.id)}">🔍 Preview switching to ${esc(cat.label)}</button>
      <button class="btn sm" data-bl-cleanup="${esc(cat.id)}" title="Switching writes nothing, so whatever this baseline created is still in the tenant. Read it, and delete only what has stopped doing anything.">🧹 What ${esc(cat.label)} left behind</button>`}
    </div>`;
  }

  // ---- the switch preview: what changes, before it changes ------------
  // A DRY RUN over the tenant as read, pure over its inputs. `facts` is what
  // the host page collected — nothing here calls Graph:
  //   facts.groups   [{ id, displayName }] — the groups in both baselines'
  //                  families (both prefix scans), so the routing diff can
  //                  say which groups stop being routed and which start
  //   facts.aus      [{ displayName, isMemberManagementRestricted }]
  //   facts.mapFrom  R28 entries in the CURRENT baseline's drawer
  //   facts.mapTo    R28 entries already waiting in the TARGET's drawer
  // Every list is bounded when rendered; every count is exact.
  const normName = (s) => String(s || "").trim().toLowerCase();
  function previewSwitch(toId, facts) {
    const from = active(), to = withContract(catalog(toId));
    if (!from || !to || from.id === to.id) return null;
    const f = facts || {};
    const groups = (f.groups || []).filter((g) => g && g.displayName);
    const haveGroup = new Set(groups.map((g) => normName(g.displayName)));
    const aus = (f.aus || []).filter((a) => a && a.displayName);
    const auByName = new Map(aus.map((a) => [normName(a.displayName), a]));

    // 1. groups the tools expect
    const tplTo = to.templates(), tplFrom = from.templates();
    const groupsTo = tplTo.map((t) => ({ name: t.displayName, exists: haveGroup.has(normName(t.displayName)) }));
    // 2. persona vaults
    const vaults = (to.personas || []).map((p) => {
      const name = to.auName(p.code);
      const hit = auByName.get(normName(name));
      return { code: p.code, label: p.label, name, status: !hit ? "missing" : hit.isMemberManagementRestricted === true ? "present" : "unrestricted" };
    });
    const vaultsFrom = (from.personas || []).map((p) => from.auName(p.code));
    // 3. routing: who decides where each group goes, before and after.
    //    The tenant's hand mapping wins on both sides, as it does in CaMap.
    const mapFrom = new Map((f.mapFrom || []).map((e) => [normName(e.name), e.code]));
    const mapTo = new Map((f.mapTo || []).map((e) => [normName(e.name), e.code]));
    const route = (g, cat, map) => {
      const n = normName(g.displayName);
      if (map.has(n)) return { code: map.get(n), by: "tenant" };
      const c = cat.codeForGroup(g.displayName);
      return c ? { code: c, by: "convention" } : { code: null, by: null };
    };
    const routing = { lost: [], gained: [], moved: [], same: 0, unmapped: 0 };
    for (const g of groups) {
      const a = route(g, from, mapFrom), b = route(g, to, mapTo);
      const row = { name: g.displayName, fromCode: a.code, toCode: b.code, fromBy: a.by, toBy: b.by,
        fromAu: a.code ? from.auName(a.code) : null, toAu: b.code ? to.auName(b.code) : null };
      if (a.code && !b.code) routing.lost.push(row);
      else if (!a.code && b.code) routing.gained.push(row);
      else if (a.code && b.code && (a.code !== b.code || row.fromAu !== row.toAu)) routing.moved.push(row);
      else if (a.code) routing.same++;
      else routing.unmapped++;
    }
    const byName = (x, y) => x.name.localeCompare(y.name);
    routing.lost.sort(byName); routing.gained.sort(byName); routing.moved.sort(byName);
    return {
      from: { id: from.id, label: from.label, icon: from.icon || "🧬", groups: tplFrom.length, vaults: vaultsFrom, defaultAu: from.defaultAuName, breakGlass: from.breakGlassGroup, mapCount: (f.mapFrom || []).length },
      to: { id: to.id, label: to.label, icon: to.icon || "🧬", release: to.release, source: to.source, defaultAu: to.defaultAuName, breakGlass: to.breakGlassGroup, mapCount: (f.mapTo || []).length,
        exclusionShape: to.exclusionShape || (to.id === "joey" ? "“<policy name> - Exclude”" : "CAB-SEC-U-CAnnn-Exclusion") },
      groupsTo, groupsExist: groupsTo.filter((g) => g.exists).length,
      vaults, routing,
      scanned: groups.length, ausScanned: aus.length,
    };
  }

  function renderPreview(p) {
    if (!p) return "";
    const few = (rows, f, n) => rows.slice(0, n || 6).map(f).join("") + (rows.length > (n || 6) ? `<div class="mini muted">… and ${rows.length - (n || 6)} more</div>` : "");
    const gMissing = p.groupsTo.length - p.groupsExist;
    const vMissing = p.vaults.filter((v) => v.status === "missing").length;
    const vClash = p.vaults.filter((v) => v.status === "unrestricted");
    const r = p.routing;
    return `<div class="bl-preview">
      <h4 style="margin:0 0 6px">🔍 DRY RUN — switching this tenant from ${esc(p.from.icon)} ${esc(p.from.label)} to ${esc(p.to.icon)} ${esc(p.to.label)}${p.to.release ? ` ${esc(p.to.release)}` : ""}${p.to.source === "live" ? " (live read)" : p.to.id === "joey" ? " (bundled snapshot)" : ""}</h4>
      <p class="mini" style="margin:0 0 10px"><b>Nothing below has happened yet, and the switch itself writes nothing to the tenant.</b> No group or unit is created, renamed or moved; the comparison tables stay as they are. What changes is what the tools <i>expect</i> and where a later write would go. Switching back restores every value on the left.</p>
      <div class="bl-prev-grid">
        <div>
          <b>👥 Groups ① Check / ② Create expect</b>
          <div class="mini">${p.from.groups} groups → <b>${p.groupsTo.length}</b>. Of the ${p.groupsTo.length}, <b>${p.groupsExist} exist</b> in this tenant and <b>${gMissing}</b> would be offered by ② Create.</div>
          ${few(p.groupsTo.filter((g) => !g.exists), (g) => `<div class="mini muted">＋ ${esc(g.name)}</div>`, 5)}
        </div>
        <div>
          <b>🛡 Persona vaults 🛡 Administrative units expect</b>
          <div class="mini">${p.from.vaults.length} units → <b>${p.vaults.length}</b>: ${p.vaults.length - vMissing - vClash.length} present, <b>${vMissing} missing</b>${vClash.length ? `, <span style="color:var(--off)">${vClash.length} name taken by a non-restricted unit</span>` : ""}.</div>
          ${few(p.vaults, (v) => `<div class="mini muted">${v.status === "present" ? "✓" : v.status === "missing" ? "＋" : "⚠"} ${esc(v.name)} <span class="muted">(${esc(v.label)})</span></div>`, 8)}
        </div>
        <div>
          <b>🔀 Routing — where ⑥ Protect and ＋ Bulk add would file the ${p.scanned} groups read</b>
          <div class="mini">${r.same} unchanged · <b>${r.lost.length} stop being routed</b> (become unmapped) · <b>${r.gained.length} start being routed</b> · ${r.moved.length} change vault · ${r.unmapped} unmapped either way.</div>
          ${few(r.lost, (x) => `<div class="mini muted">− ${esc(x.name)} <span class="muted">was → ${esc(x.fromAu)}${x.fromBy === "tenant" ? " (by your mapping)" : ""}</span></div>`, 4)}
          ${few(r.gained, (x) => `<div class="mini muted">＋ ${esc(x.name)} <span class="muted">→ ${esc(x.toAu)}${x.toBy === "tenant" ? " (by your mapping)" : ""}</span></div>`, 4)}
          ${few(r.moved, (x) => `<div class="mini muted">~ ${esc(x.name)} <span class="muted">${esc(x.fromAu)} → ${esc(x.toAu)}</span></div>`, 4)}
        </div>
        <div>
          <b>📐 Conventions the tools apply</b>
          <div class="mini">Exclusion group per policy (🗂 Assign action 8): <b>${esc(p.to.exclusionShape)}</b></div>
          <div class="mini">Break-glass group (📘 MS Learn fix): ${esc(p.from.breakGlass)} → <b>${esc(p.to.breakGlass)}</b></div>
          <div class="mini">Fallback unit ⑥ Protect offers to create: ${esc(p.from.defaultAu)} → <b>${esc(p.to.defaultAu)}</b></div>
          <div class="mini">🏷 Group personas (R28): the ${p.from.mapCount} mapping${p.from.mapCount === 1 ? "" : "s"} for ${esc(p.from.label)} stay saved but out of view; ${p.to.mapCount ? `<b>${p.to.mapCount}</b> already waiting` : "none yet"} for ${esc(p.to.label)}.</div>
          <div class="mini">📖 Baseline guide reads ${esc(p.to.label)}'s objects${p.to.id === "joey" ? "; its step prose stays written for " + BASELINE_BRAND + " and says so" : ""}.</div>
        </div>
      </div>
      <div class="row" style="justify-content:flex-start;gap:8px;margin-top:10px;flex-wrap:wrap">
        <button class="btn sm primary" data-bl-switch="${esc(p.to.id)}">★ Switch — make ${esc(p.to.label)} the active baseline</button>
        <button class="btn sm" data-bl-cancel="1">Keep ${esc(p.from.label)}</button>
        <span class="mini muted">Read ${p.scanned} groups and ${p.ausScanned} administrative units to write this; nothing was changed.</span>
      </div>
    </div>`;
  }

  function chips(res, active) {
    const all = res.rows.length;
    const items = [["all", `All (${all})`]].concat(
      ["missing", "conflict", "outdated", "ok", "present", "ahead", "unversioned", "extra"]
        .filter((k) => res.counts[k])
        .map((k) => [k, `${STATUS[k].icon} ${STATUS[k].label} (${res.counts[k]})`]));
    return items.map(([k, l]) => `<button class="fchip ${active === k ? "active" : ""}" data-blf="${k}"${STATUS[k] ? ` title="${esc(STATUS[k].desc)}"` : ""}>${esc(l)}</button>`).join("");
  }

  // ---- what changed between the tenant's policy and the baseline version ----
  // The catalog stores an assignment list and rendered control strings; the
  // tenant side is the same view model the cards use, so assignments compare
  // directly and the controls compare as normalised text.
  const normTxt = (s) => String(s || "").toLowerCase().replace(/\s+/g, " ").trim();
  const setDiff = (a, b) => {   // in a, not in b (case-insensitive)
    const B = new Set((b || []).map(normTxt));
    return (a || []).filter((x) => !B.has(normTxt(x)));
  };
  function changes(r) {
    if (!r.baseline || !r.tenant) return [];
    const b = r.baseline, vm = r.tenant, out = [];
    const bInc = b.include || [], bExc = b.exclude || [];
    const tInc = (vm.users && vm.users.inc) || [], tExc = (vm.users && vm.users.exc) || [];
    setDiff(bExc, tExc).forEach((x) => out.push({ k: "add", t: "exclude " + x }));
    setDiff(tExc, bExc).forEach((x) => out.push({ k: "del", t: "exclude " + x }));
    setDiff(bInc, tInc).forEach((x) => out.push({ k: "add", t: "include " + x }));
    setDiff(tInc, bInc).forEach((x) => out.push({ k: "del", t: "include " + x }));
    // grant / block
    const bGrant = b.block ? "Block access" : (b.grant || "");
    const tGrant = vm.grant && vm.grant.mode === "block" ? "Block access" : ((vm.grant && vm.grant.controls) || []).join(" + ");
    if (normTxt(bGrant) !== normTxt(tGrant) && (bGrant || tGrant)) out.push({ k: "chg", t: `grant: ${tGrant || "—"} → ${bGrant || "—"}` });
    // session controls
    const bSess = b.session || "";
    const tSess = ((vm.session) || []).map((s) => s.t).join(" · ");
    if (normTxt(bSess) !== normTxt(tSess) && (bSess || tSess)) out.push({ k: "chg", t: `session: ${tSess || "none"} → ${bSess || "none"}` });
    return out;
  }

  // ==================================================================
  // REGENERATING THE CATALOG FROM ITS REFERENCE TENANT (25436)
  //
  // js/baselineData.js was last rebuilt BY HAND on 2026-08-20, and its
  // header records what that cost: three real changes, buried in a pile of
  // differences that were not changes at all ("the guest-type wording moved
  // because ENCA itself renders it more precisely now, and group order varies
  // per read"), plus 59 real differences deliberately NOT taken, so the
  // catalog stays a baseline rather than a copy of one tenant.
  //
  // TWO RULES THIS IS BUILT ON.
  //
  // 1. COMPARE STRUCTURE, GENERATE PROSE — never the reverse. The catalog's
  //    strings ("All resources · − Azure Windows VM Sign-In", a grant joined
  //    with <br> and closed by "_Require all of the selected controls_") were
  //    written by a one-off generator that is not in this repo. If the diff
  //    string-compared against prose we re-derive here, one comma out of
  //    place would report all 105 policies as changed. So the COMPARISON
  //    normalises both sides into fields and ignores order and decoration;
  //    the serialiser is used only for what comes OUT.
  // 2. SAY WHEN THE SERIALISER HAS DRIFTED. Every policy the diff calls
  //    unchanged is a free test of the serialiser: its entry should come back
  //    byte-identical to the catalog's. drift() counts the ones that do not.
  //    A high count means the generated entries will read differently from
  //    their neighbours — cosmetic, not wrong, but you should know before
  //    pasting 105 of them into the file.
  //
  // Nothing here writes: not the tenant, not the repo. It proposes source.
  // ==================================================================

  // Catalog prose, rebuilt from a tenant view model. `prev` is the entry this
  // one replaces — num, version, tag and shared belong to the CATALOG, not to
  // the tenant, so they are carried across rather than re-derived.
  const joinDot = (inc, exc) => [...(inc || []), ...(exc || []).map((x) => "− " + x)].join(" · ");
  // The catalog writes platforms as "Android, iOS (excl. Windows, macOS)";
  // the tool wrote "Android · iOS · − Windows · − macOS" — the same policy in
  // two spellings, which 25449's review reported as 19 changed policies on the
  // reference tenant (2026-09-22). One spelling now (the catalog's), and one
  // canonical key for comparing either spelling, old catalogs included.
  const platformLine = (inc, exc) => "Platforms: " + ((inc || []).length ? inc.join(", ") : "Any device") + ((exc || []).length ? ` (excl. ${exc.join(", ")})` : "");
  function platformKey(text) {
    const t = String(text || "").replace(/^platforms:\s*/i, "").trim();
    let inc = [], exc = [];
    const m = /^(.*?)\s*\(excl\.\s*(.*?)\)\s*$/i.exec(t);
    if (m) { inc = m[1].split(/\s*[,·]\s*/); exc = m[2].split(/\s*[,·]\s*/); }
    else t.split(/\s*·\s*/).forEach((x) => { const y = x.trim(); if (!y) return; if (/^[−-]\s*/.test(y)) exc.push(y.replace(/^[−-]\s*/, "")); else inc.push(y); });
    const norm = (a) => a.map((x) => x.replace(/\s+/g, " ").trim().toLowerCase()).filter((x) => x && x !== "any device").sort().join(",");
    return `platforms: ${norm(inc)} excl ${norm(exc)}`;
  }
  function vmToEntry(vm, prev) {
    const cond = [];
    const c = vm.cond || {};
    if ((c.platforms || []).length || (c.platformsExc || []).length) {
      cond.push(platformLine(c.platforms, c.platformsExc));
    }
    if ((c.clientApps || []).length) cond.push("Client apps: " + c.clientApps.join(", "));
    if (c.devFilter && c.devFilter.rule) cond.push(`Device filter (${c.devFilter.mode === "exclude" ? "exclude" : "include"}): \`${c.devFilter.rule}\``);
    if ((c.insider || []).length) cond.push("Insider risk: " + c.insider.join(", "));
    if ((c.authFlows || []).length) cond.push("Auth flows: " + c.authFlows.join(", "));
    (c.risks || []).forEach((r) => cond.push(r));
    const isBlock = vm.grant && vm.grant.mode === "block";
    const controls = (vm.grant && vm.grant.controls) || [];
    let grant;
    if (isBlock) grant = "Block access";
    else {
      grant = controls.join("<br>");
      if (vm.grant && vm.grant.op && controls.length > 1) {
        grant += `<br>_Require ${String(vm.grant.op).toUpperCase() === "OR" ? "one" : "all"} of the selected controls_`;
      }
    }
    return {
      num: prev ? prev.num : caNum(vm.name),
      // (NEW) / (UP) are the TENANT's staging marks; the catalog names the
      // policy, not its stage (the 2026-09-22 regeneration carried them in)
      name: String(vm.name || "").replace(/^\(?(NEW|UP)\)\s*/i, "").trim(),
      version: version(vm.name) || (prev ? prev.version : ""),
      tag: prev ? prev.tag : "NEW",
      include: ((vm.users && vm.users.inc) || []).slice(),
      exclude: ((vm.users && vm.users.exc) || []).slice(),
      resources: joinDot((vm.apps && vm.apps.inc) || [], (vm.apps && vm.apps.exc) || []),
      network: joinDot((vm.net && vm.net.inc) || [], (vm.net && vm.net.exc) || []),
      conditions: cond,
      grant,
      block: !!isBlock,
      session: ((vm.session) || []).map((x) => x.t || x).join("<br>"),
      ...(prev && prev.shared ? { shared: prev.shared } : {}),
    };
  }

  // ---- comparison, on structure ----
  // Decoration the catalog's prose carries and a tenant read does not
  // reliably reproduce: the bullet, the minus, markdown emphasis, <br>, and
  // ORDER, which "varies per read" per the file's own header.
  const bits = (s) => String(s || "")
    .replace(/<br\s*\/?>/gi, " · ")
    .split("·").map((x) => x.replace(/[_`*]/g, "").replace(/\s+/g, " ").trim().toLowerCase())
    .filter(Boolean).sort().join(" · ");
  const listKey = (x) => /^platforms:/i.test(String(x).trim()) ? platformKey(x) : String(x).replace(/\s+/g, " ").trim().toLowerCase();
  const sameList = (a, b) => {
    const A = (a || []).map(listKey).sort();
    const B = (b || []).map(listKey).sort();
    return A.length === B.length && A.every((x, i) => x === B[i]);
  };
  // What differs between the catalog entry and the tenant's, field by field.
  function entryDiff(cat, ten) {
    const out = [];
    const listField = (k, label) => { if (!sameList(cat[k], ten[k])) out.push({ field: k, label, cat: (cat[k] || []).join(" · "), ten: (ten[k] || []).join(" · ") }); };
    const textField = (k, label) => { if (bits(cat[k]) !== bits(ten[k])) out.push({ field: k, label, cat: String(cat[k] || "—"), ten: String(ten[k] || "—") }); };
    listField("include", "assignment — include");
    listField("exclude", "assignment — exclude");
    textField("resources", "target resources");
    textField("network", "network");
    listField("conditions", "conditions");
    if (!!cat.block !== !!ten.block) out.push({ field: "block", label: "grant mode", cat: cat.block ? "Block" : "Grant", ten: ten.block ? "Block" : "Grant" });
    textField("grant", "grant controls");
    textField("session", "session controls");
    return out;
  }

  // A stable signature of ONE policy's differences, so a hold can be tied to
  // the change it was made about. A later, different change reopens it — a
  // hold must never silently swallow something nobody looked at.
  const diffSig = (diff) => diff.map((d) => `${d.field}:${bits(d.ten)}`).sort().join("|");

  // res: the compare() result. holds: { "<num>": { reason, sig, at } }.
  // Returns every row the catalog regeneration cares about.
  // ONE judgement of a tenant policy against its catalog entry, used by the
  // compare (the chips) and by the catalog review (the panel) — so the two
  // cannot disagree again (25442 counted definitions in one place and names
  // in the other: 27 on the chip, 77 in the panel). Names are compared CLEAN:
  // staging prefix off, whitespace trimmed, case folded — a (NEW) prefix or a
  // capital is not a rename. kind: version (a newer version in the name),
  // edited (definition differs, version not newer), renamed (only the name).
  function reviewRow(cat, vm) {
    const ten = vmToEntry(vm, cat);
    const diff = entryDiff(cat, ten);
    const renamed = cleanName(ten.name) !== cleanName(cat.name);
    if (renamed) diff.push({ field: "name", label: "name and version", cat: String(cat.name || "—"), ten: String(ten.name || "—") });
    const tv = version(ten.name), cv = cat.version;
    const newer = !!(tv && cv && cmpVersion(tv, cv) > 0);
    const edited = diff.some((d) => d.field !== "name");
    const kind = newer ? "version" : edited ? "edited" : renamed ? "renamed" : "same";
    return { ten, diff, renamed, edited, newer, kind };
  }
  function catalogReview(res, holds = {}) {
    const changed = [], added = [], gone = [], unchanged = [], held = [];
    for (const r of res.rows || []) {
      if (r.status === "missing") { gone.push({ num: r.num, cat: r.baseline }); continue; }
      // a number clash is a DIFFERENT policy on that number, not a change to
      // this one — never offered to the catalog (it was in the 25436 list)
      if (r.status === "conflict") continue;
      if (!r.tenant || !r.baseline) {
        // a tenant policy the catalog does not define at all
        if (r.tenant && !r.baseline) added.push({ num: caNum(r.tenant.name), name: r.tenant.name, ten: vmToEntry(r.tenant, null) });
        continue;
      }
      const rv = reviewRow(r.baseline, r.tenant), ten = rv.ten, diff = rv.diff;
      if (!diff.length) { unchanged.push({ num: r.num, cat: r.baseline, ten }); continue; }
      const h = holds[String(r.num)];
      const sig = diffSig(diff);
      if (h && h.sig === sig) { held.push({ num: r.num, cat: r.baseline, ten, diff, hold: h }); continue; }
      // status is the NAME comparison (ok / outdated / ahead / unversioned) — carried so the
      // review can say how the two counts relate: "26 changed in definition, 6 of them
      // also newer by version" is one fact; "6 newer" and "26 changed" side by side read as two
      changed.push({ num: r.num, cat: r.baseline, ten, diff, sig, status: r.status, kind: rv.kind, edited: rv.edited, renamed: rv.renamed, reopened: !!(h && h.sig !== sig) });
    }
    // Every unchanged policy is a free test of the serialiser.
    const drift = unchanged.filter((u) => JSON.stringify(u.cat) !== JSON.stringify({ ...u.ten, num: u.cat.num, version: u.cat.version, tag: u.cat.tag, name: u.cat.name }));
    const sort = (a, b) => (a.num ?? 0) - (b.num ?? 0);
    return { changed: changed.sort(sort), added: added.sort(sort), gone: gone.sort(sort), unchanged, held: held.sort(sort), drift };
  }

  // The proposed catalog source: only what was taken, in the file's own shape.
  // `taken` is a list of review rows; `holds` the decisions, so the header
  // note can carry them the way the 2026-08-20 revision note does.
  function catalogSource(review, taken, holds, meta = {}) {
    const today = new Date().toISOString().slice(0, 10);
    const L = [];
    L.push(`// Revision ${today}: regenerated from ${meta.tenant || "the reference tenant"} with ENCA.`);
    if (taken.length) {
      L.push(`// ${taken.length} polic${taken.length === 1 ? "y" : "ies"} taken into the catalog:`);
      taken.forEach((t) => L.push(`//   * CA${String(t.num).padStart(3, "0")} — ${t.diff.map((d) => d.label).join(", ")}`));
    } else {
      L.push("// No policy change was taken in this pass.");
    }
    // 32303 — policies changed by the MS Learn checks' 🧰 Fix carry WHY: the
    // check and its Learn page, so the revision note writes itself.
    const why = Object.entries(meta.why || {}).filter(([, w]) => w && (w.checks || []).length);
    if (why.length) {
      L.push("//");
      L.push(`// FIXED FROM THE MICROSOFT LEARN CHECKS (${why.length}):`);
      const byCheck = new Map();
      why.forEach(([num, w]) => w.checks.forEach((c) => {
        if (!byCheck.has(c.id)) byCheck.set(c.id, { c, nums: [] });
        byCheck.get(c.id).nums.push(`CA${String(num).padStart(3, "0")}`);
      }));
      for (const { c, nums } of byCheck.values()) {
        L.push(`//   * ${c.title} — ${nums.join(", ")}`);
        if (c.docUrl) L.push(`//     ${c.docUrl}`);
      }
      why.forEach(([num, w]) => (w.changes || []).forEach((ch) => L.push(`//     CA${String(num).padStart(3, "0")}: ${ch}`)));
    }
    const holdList = Object.entries(holds || {}).filter(([, h]) => h && h.reason);
    if (holdList.length) {
      L.push("//");
      L.push(`// DELIBERATE DEPARTURES, so the catalog stays a baseline rather than a copy`);
      L.push(`// of one tenant — ${holdList.length} held:`);
      holdList.forEach(([num, h]) => L.push(`//   * CA${String(num).padStart(3, "0")} — ${h.reason}`));
    }
    L.push("//");
    L.push("// WHEN YOU BUMP `revised`, RE-CHECK js/userimpact.js — its RULES match on");
    L.push("// POLICY SHAPE and carry a RULES_CHECKED_AGAINST date.");
    L.push("");
    L.push(`  revised: "${today}",`);
    L.push("");
    taken.forEach((t) => L.push("    " + JSON.stringify(t.ten) + ","));
    return L.join("\n");
  }

  function renderTable(res, filter, query, collapsed, opts) {
    const q = (query || "").toLowerCase();
    const isCollapsed = (g) => collapsed && collapsed.has(g);
    let rows = res.rows;
    if (filter && filter !== "all") rows = rows.filter((r) => r.status === filter);
    if (q) rows = rows.filter((r) => `${r.num} ${r.baseline?.name || ""} ${r.tenant?.name || ""}`.toLowerCase().includes(q));
    const tail = customHtml(res, q) + foreignHtml(res, q, !!(opts && opts.foreignOpen));
    // 34102 (Pjotr 15 Dec: "ik zou checkboxen hier verwachten, en dan een
    // import from baseline button"): with opts.pick, every row 📥 Import would
    // bring in carries a tick — all ticked until unticked (opts.pick.off holds
    // the unticked names) — and the button imports exactly the ticked ones.
    const pick = opts && opts.pick ? opts.pick : null;
    const importable = new Set(pick ? (res.toImport || []).map((r) => r.baseline && r.baseline.name).filter(Boolean) : []);
    const tickable = rows.filter((r) => r.baseline && importable.has(r.baseline.name));
    const tickOf = (name) => `<input type="checkbox" class="bl-pick" data-blpick="${esc(name)}" ${pick.off.has(name) ? "" : "checked"} title="Import this policy with 📥 Import selected" aria-label="Import ${esc(name)}">`;
    if (!rows.length) return '<p class="mini" style="padding:20px">No baseline policies match the current filter.</p>' + tail;

    // how many rows each persona holds, so a collapsed header can still say
    const perGroup = new Map(), sharedGroup = new Set();
    rows.forEach((r) => {
      const g = personaOf(r.num, r.baseline);
      perGroup.set(g, (perGroup.get(g) || 0) + 1);
      if (r.shared) sharedGroup.add(g);
    });

    let body = "", lastGroup = null;
    for (const r of rows) {
      const g = personaOf(r.num, r.baseline);
      if (g !== lastGroup) {
        const n = perGroup.get(g), col = isCollapsed(g);
        body += `<tr class="grouprow${col ? " collapsed" : ""}" data-blgroup="${esc(g)}"><td colspan="6">
          <span class="caret">▶</span> <b>${esc(g)}</b>
          <span class="mini">${n} ${n === 1 ? "policy" : "policies"}${sharedGroup.has(g) ? " · expected under every baseline — the emergency-access policies come from the " + BASELINE_BRAND + " catalog" : ""}${col ? " · click to expand" : ""}</span></td></tr>`;
        lastGroup = g;
      }
      if (isCollapsed(g)) continue;
      const s = STATUS[r.status];
      const bName = r.baseline ? r.baseline.name : "—";
      const tag = r.baseline?.tag ? `<span class="tag new">${esc(r.baseline.tag)}</span>` : "";
      const tenant = r.tenant
        ? `<span class="pname" data-blpol="${esc(r.tenant.id)}">${esc(r.tenant.name)}</span>
           <div class="mini">state: ${esc(r.tenant.state === "report" ? "report-only" : r.tenant.state)}${r.duplicates && !(r.others || []).length ? ` · ⚠ ${r.duplicates} policies share CA${r.num}` : ""}${r.why ? ` · <b>${esc(r.why)}</b>` : ""}${r.status === "ok" && r.differs ? ` · <span class="tag" title="Same number and version as the catalog, but this differs — shown for reading, not counted as newer; assignments are never compared here">differs · ${esc((r.differsIn || []).join(", "))}</span>` : ""}</div>`
        : '<span class="mini">not present in this tenant</span>';
      const tenantCell = tenant + othersHtml(r);
      const ver = r.status === "outdated"
        ? `<span class="bl-ver warn">${esc(r.tenantVersion)} → ${esc(r.baseline.version)}</span>`
        : r.status === "missing" ? `<span class="mini">${esc(r.baseline.version || "—")}</span>`
        : r.status === "extra" ? `<span class="mini">${esc(r.tenantVersion || "—")}</span>`
        : `<span class="mini">${esc(r.tenantVersion || r.baseline?.version || "—")}</span>`;
      const ch = changes(r);
      const chCell = r.status === "missing" ? `<span class="mini muted">new policy${r.shared ? (r.shared === "Joey+" ? " · a Joey+ addition, ENCA's own copy — not in Joey's repository" : ` · in the ${esc(r.shared)} backup, not in this catalog's repository`) : ""}</span>`
        : r.status === "extra" ? '<span class="mini muted">not in baseline</span>'
        : ch.length
          ? `<div class="bl-ch">${ch.slice(0, 6).map((c) =>
              `<span class="bl-chip ${c.k}" title="${esc(c.t)}">${c.k === "add" ? "+" : c.k === "del" ? "−" : "~"} ${esc(c.t)}</span>`).join("")}
             ${ch.length > 6 ? `<span class="mini muted">+${ch.length - 6} more</span>` : ""}</div>`
          : '<span class="mini muted">no assignment or control change</span>';
      body += `<tr>
        <td class="bl-st">${pick && r.baseline && importable.has(r.baseline.name) ? tickOf(r.baseline.name) + " " : ""}<span class="bl-badge ${s.cls}" title="${esc(s.label)}">${s.icon}</span></td>
        <td><b>CA${String(r.num).padStart(3, "0")}</b></td>
        <td>${esc(bName)} ${tag}${r.shared ? ` <span class="tag" title="${r.shared === "Joey+" ? "Joey Verlinden+ addition: expected under this catalog, shipped by ENCA beside Joey's release (js/joeyPlusData.js)" : `Expected under every baseline; this policy is defined by the ${esc(r.shared)} catalog`}">${r.shared === "Joey+" ? "Joey+" : "shared"}</span>` : ""}<div class="mini">${esc(r.baseline ? `${r.baseline.resources} · ${r.baseline.grant}` : "")}</div></td>
        <td>${tenantCell}</td>
        <td>${ver}</td>
        <td class="bl-chcell">${chCell}</td>
      </tr>`;
    }
    return `<div class="list-card"><table class="plist bl-table">
      <thead><tr><th style="width:${pick ? 70 : 44}px">${pick && tickable.length ? `<input type="checkbox" data-blpickall="1" ${tickable.every((r) => !pick.off.has(r.baseline.name)) ? "checked" : ""} title="Tick or untick every policy shown that 📥 Import would bring in" aria-label="Select all to import">` : ""}</th><th style="width:78px">CA</th><th>Baseline policy (${esc(res.catalog.release)})</th><th>In this tenant</th><th style="width:150px">Version</th><th style="width:280px">Changes</th></tr></thead>
      <tbody>${body}</tbody></table></div>${tail}`;
  }

  // 34103 (R95, queue 405): the custom (CUS) policies — Limon-IT's own, out of the
  // comparison, each with how it stands against the custom catalogue
  const CUS_WORD = {
    known: ["✓", "catalogued", "ok"], newer: ["▲", "newer than catalogued", "info"], older: ["▼", "older than catalogued", "warn"],
    unknown: ["＋", "not catalogued — the tenant's own custom policy", "info"], offrange: ["⚠", `outside ${typeof CUSTOM_POLICIES !== "undefined" ? CUSTOM_POLICIES.RANGE.label : "CA800–CA899"} — renumber into the custom series`, "warn"],
  };
  function customHtml(res, q) {
    let list = res.custom || [];
    if (!list.length) return "";
    if (q) list = list.filter((x) => `${x.num ?? ""} ${x.name}`.toLowerCase().includes(q));
    if (!list.length) return "";
    const label = res.catalog && res.catalog.label;
    return `<details class="list-card bl-custom" style="margin-top:10px;padding:8px 12px">
      <summary><b>🧩 Custom policies (CUS) in this tenant (${list.length})</b> <span class="mini muted">— Limon-IT's own series ${esc(CUSTOM_POLICIES.RANGE.label)}, CUS in the place of SMB. Not baseline policies: not compared with ${esc(label)}, not counted above, never offered by 📥 Import.</span></summary>
      <table class="plist bl-table" style="margin-top:6px"><tbody>${list.map((x) => { const w = CUS_WORD[x.status] || CUS_WORD.unknown; return `<tr>
        <td style="width:78px"><b>${x.num != null ? `CA${String(x.num).padStart(3, "0")}` : "—"}</b></td>
        <td><span class="pname" data-blpol="${esc(x.id)}">${esc(x.name)}</span>${x.entry ? `<div class="mini muted">${esc(x.entry.purpose)}${x.status === "newer" || x.status === "older" ? ` · catalogued v${esc(x.entry.version)}` : ""}</div>` : ""}</td>
        <td style="width:240px" class="mini"><span class="tag ${w[2] === "ok" ? "grant" : w[2] === "warn" ? "warn" : ""}">${w[0]} ${esc(w[1])}</span></td>
        <td style="width:110px" class="mini">${esc(x.state === "report" ? "report-only" : x.state || "?")}</td></tr>`; }).join("")}</tbody></table>
    </details>`;
  }

  // 33205: the policies of the OTHER baselines in this tenant, collapsed
  // under the table — present, named, clickable, and out of the comparison.
  function foreignHtml(res, q, open) {
    let list = res.foreign || [];
    if (!list.length) return "";
    if (q) list = list.filter((x) => `${x.num ?? ""} ${x.name}`.toLowerCase().includes(q));
    const by = (res.foreignBy || []).map((g) => ({ ...g, items: list.filter((x) => x.family === g.id) })).filter((g) => g.items.length);
    if (!by.length) return "";
    const total = by.reduce((k, g) => k + g.items.length, 0);
    const label = res.catalog && res.catalog.label;
    return `<details class="list-card bl-foreign" style="margin-top:10px;padding:8px 12px"${open ? " open" : ""}>
      <summary><b>Other baselines in this tenant (${total})</b> <span class="mini muted">— ${esc(by.map((g) => `${g.icon} ${g.count} ${g.label}`).join(" · "))}. Named the way another baseline names its policies, so not compared with ${esc(label)} and not counted above.</span></summary>
      ${by.map((g) => `<div style="margin-top:8px"><b>${esc(g.icon)} ${esc(g.label)}</b> <span class="mini muted">${g.items.length} ${g.items.length === 1 ? "policy" : "policies"} · <a href="#" data-blcat-pick="${esc(g.id)}">compare with ${esc(g.label)} →</a></span>
        <table class="plist bl-table" style="margin-top:4px"><tbody>${g.items.map((x) => `<tr>
          <td style="width:78px"><b>${x.num != null ? `CA${String(x.num).padStart(3, "0")}` : "—"}</b></td>
          <td><span class="pname" data-blpol="${esc(x.id)}">${esc(x.name)}</span></td>
          <td style="width:120px" class="mini">${esc(x.state === "report" ? "report-only" : x.state || "?")}</td></tr>`).join("")}</tbody></table></div>`).join("")}
    </details>`;
  }


  // Every persona currently on screen, for collapse-all / expand-all. It must
  // select EXACTLY the rows renderTable draws, or the button acts on a
  // different set than the one being looked at: this used to drop rows with no
  // baseline entry (the "Not in baseline" ones), which the table does render —
  // so with that chip active it returned nothing and Collapse all silently did
  // nothing at all. Same three steps as renderTable, in the same order.
  function personas(res, filter, query) {
    const q = (query || "").toLowerCase();
    let rows = res.rows;
    if (filter && filter !== "all") rows = rows.filter((r) => r.status === filter);
    if (q) rows = rows.filter((r) => `${r.num} ${r.baseline?.name || ""} ${r.tenant?.name || ""}`.toLowerCase().includes(q));
    return [...new Set(rows.map((r) => personaOf(r.num, r.baseline)))];
  }

  // ---- Markdown export ----
  const mdEsc = (v) => String(v ?? "").replace(/\|/g, "\\|").replace(/\r?\n/g, " ").trim();
  function toMd(res, tenantName) {
    const L = [];
    L.push(`# Baseline comparison — ${mdEsc(tenantName || "tenant")} vs the ${mdEsc(res.catalog.label)} baseline ${mdEsc(res.catalog.release)}`);
    L.push("");
    L.push(Brand.generatedBy());
    if (res.catalog.url) L.push(`Baseline source: ${res.catalog.url}`);
    L.push("");
    L.push(`- Baseline coverage: **${res.coverage}%** — ${res.covered} of ${res.baselineTotal} baseline policies present in the tenant${res.shared ? ` (incl. ${res.shared} E-Admins policies shared by every baseline, defined by the ${BASELINE_BRAND} catalog)` : ""}.`);
    ["missing", "conflict", "outdated", "ok", "present", "ahead", "unversioned", "extra"].forEach((k) => {
      if (res.counts[k]) L.push(`- ${STATUS[k].label}: **${res.counts[k]}**`);
    });
    L.push(`- Import would add or update **${res.toImport.length}** policies${res.toImportShared && res.toImportShared.length ? `, plus **${res.toImportShared.length}** shared E-Admins policies, created from ENCA's own copy` : ""}.`);
    L.push("");
    L.push("| Status | CA | Baseline policy | In tenant | Version |");
    L.push("| --- | --- | --- | --- | --- |");
    for (const r of res.rows) {
      const v = r.status === "outdated" ? `${r.tenantVersion} → ${r.baseline.version}` : (r.tenantVersion || r.baseline?.version || "—");
      L.push(`| ${STATUS[r.status].label} | CA${String(r.num).padStart(3, "0")} | ${mdEsc(r.baseline?.name || "—")} | ${mdEsc(r.tenant?.name || "—")}${r.why ? ` — ${mdEsc(r.why)}` : ""} | ${mdEsc(v)} |`);
    }
    L.push("");
    if ((res.custom || []).length) {
      L.push(`## Custom policies (CUS) in this tenant (${res.custom.length})`);
      L.push("");
      L.push(`Limon-IT's own series ${CUSTOM_POLICIES.RANGE.label}, CUS in the place of SMB — not baseline policies, not compared with ${mdEsc(res.catalog.label)} and not counted above.`);
      L.push("");
      for (const x of res.custom) L.push(`- **CA${String(x.num ?? 0).padStart(3, "0")}** ${mdEsc(x.name)} — ${mdEsc((CUS_WORD[x.status] || CUS_WORD.unknown)[1])}${x.entry && (x.status === "newer" || x.status === "older") ? ` (catalogued v${mdEsc(x.entry.version)})` : ""}`);
      L.push("");
    }
    if ((res.foreign || []).length) {
      L.push(`## Other baselines in this tenant (${res.foreign.length})`);
      L.push("");
      L.push(`Named the way another baseline names its policies — not compared with ${mdEsc(res.catalog.label)} and not counted above.`);
      L.push("");
      for (const g of res.foreignBy || []) {
        L.push(`- **${mdEsc(g.label)}** (${g.count}): ${res.foreign.filter((x) => x.family === g.id).map((x) => mdEsc(x.name)).join(", ")}`);
      }
      L.push("");
    }
    const imp = [...res.toImport, ...(res.toImportShared || [])];
    if (imp.length) {
      L.push("## Would be imported or updated");
      L.push("");
      for (const r of imp) L.push(`- **CA${String(r.num).padStart(3, "0")}** ${mdEsc(r.baseline.name)}${r.shared ? (r.shared === "Joey+" ? " (Joey+ addition — ENCA's own copy)" : ` (shared E-Admins policy — ${mdEsc(r.shared)} backup)`) : isEaRow(r) ? " (E-Admins — created from ENCA's own copy)" : ""}${
        r.status === "outdated" ? ` — currently v${mdEsc(r.tenantVersion)}`
        : r.status === "conflict" ? ` — CA${String(r.num).padStart(3, "0")} is taken by "${mdEsc(r.tenant.name)}" (${mdEsc(r.why)})`
        : " — not present"}`);
      L.push("");
    }
    return L.join("\n");
  }

  return { catalogs, catalog, compare, vmToEntry, entryDiff, reviewRow, catalogReview, catalogSource, diffSig, sharedPolicies, sharedText, sharedGroups, sharedFamily, isDeployGroup, personas, personaKey, similarity, mismatchReason, renderSummary, chips, renderTable, changes, toMd, STATUS, caNum, version, cmpVersion,
    // R36
    use, active, activeCatalogId, isActive, setActive, activeLine, activeChip, withContract, previewSwitch, renderPreview, DEFAULT_ID,
    // R36.1 — matched, not chosen
    autoPick, isAutoPicked, pin, stored,
    // 33205 — one baseline at a time
    familyOf, familyCounts, viewed, setViewed };
})();
