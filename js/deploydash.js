// ======================================================================
// 📊 Deployment dashboard (T54, beta 32505) — the TUNO T28 rollout dashboard
// carried over to Conditional Access. Mihai, 12 Oct 2026: "just like the TUNO
// deployment dashboard in T28, we will need a deployment dashboard for ENCA.
// focus on the deployment groups and the members in there. also exclusions
// should have a piechart" — then "there should also be a total user count,
// because we also want to know how many are being left out", and the
// chosen shape off the mockup: option A (four charts over a group-by-group
// table) with B's go-live readiness column folded in.
//
// The waves of T28 are the CAD-SEC-U-DG-* deploy groups here. The page
// answers, top to bottom:
//
//   coverage   every ENABLED user in the tenant against the deploy groups'
//              members (transitive): in a deploy group, or LEFT OUT of every
//              one. The tenant total is what makes left out a number instead
//              of "whoever happened to be read". Disabled accounts are
//              counted apart and never as left out. Since 0.3.0 (33208,
//              Mihai 10 Nov: the 28% "is not accurate") the in-a-group part
//              splits by what a policy does for her: an ENFORCED policy
//              includes one of her groups (the ring's centre number),
//              report-only at best, or no live policy at all — being in a
//              region group nobody targets is not coverage.
//   route in   direct member · nested through a group inside the deploy group
//   policies   every policy that includes a deploy group, by state
//   exclusions the members an exclusion takes back out of at least one policy
//              on their group, by what: a CA*-Exclusion group, BreakGlass,
//              another group, a direct user exclusion, a directory role —
//              a PIE, with direct labels (the ask)
//   per group  the same four side by side, plus 🌊's go-live readiness for
//              the report-only policies on the group, and what needs a look
//   left out   the two LISTS this page makes itself: each left-out user, her
//              UPN and type; and (0.3.0) each one in a deploy group no live
//              policy includes, with the groups she is in. Every other count is a drill-through into 🌊 Who is
//              the wave (the group picked) or 🕵 Who is Anna — the per-member
//              answer already has a home and one list in three places would
//              drift.
//
// THIS TOOL READS THE TENANT AND NOTHING ELSE. The deploy groups are what the
// tenant calls CAD-SEC-U-DG-* (the framework's convention, the same test as
// Baseline.isDeployGroup) plus the names the active catalog gives its deploy
// groups. It does not read 🌍 Fill from regions' region list, its ⚙ Settings
// or its rules — Mihai, 13 Oct 2026: "these are separate things and should
// be separate from each other, no dependencies". Who is left out is this
// page's answer; where each one belongs is Fill's own question, asked there.
//
// Readiness is BEHIND A BUTTON. The group, user, policy and exclusion reads
// come back in seconds; 🌊's read is the sign-in window plus a member-by-
// policy evaluation per group, minutes on a large tenant. The page is useful
// without it, so it never waits for it.
//
// Pure: no DOM, no Graph. build(input) → model; html(model, opts) is the
// screen (opts.app) AND the export (no script, inline CSS, light and dark by
// the reader's system) — the same text, as T28 does it. app.js reads.
// ======================================================================
const DeployDash = (() => {
  "use strict";
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (m) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[m]));
  const lc = (s) => String(s == null ? "" : s).toLowerCase();
  const fmt = (n) => Number(n || 0).toLocaleString("en-US");
  const pct = (n, of) => { if (!of) return "—"; const p = (n / of) * 100; return p > 0 && p < 0.5 ? "<1%" : `${Math.round(p)}%`; };
  const plural = (n, one, many) => `${fmt(n)} ${n === 1 ? one : (many || one + "s")}`;
  const csvCell = (s) => { const v = String(s == null ? "" : s); return /[",\r\n;]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v; };
  const short = (n) => String(n || "").replace(/^CAD-SEC-U-DG-/i, "DG-");
  const caNumOf = (name) => { const m = String(name || "").match(/\bCA\d{3,4}[A-Za-z]?\b/); return m ? m[0] : ""; };

  // The deploy groups in the framework's order first, then whatever else the
  // tenant calls CAD-SEC-U-DG-*, alphabetically. A group's key is the part
  // after -DG- (GLO, INT, …); keyOf and sortNames are what app.js uses to
  // line the tenant's groups up, so the order is decided in one place.
  const ORDER = ["GLO", "INT", "EXT", "GUESTUSERS", "DevOps", "ADM", "SA"];
  const keyOf = (name) => String(name || "").replace(/^.*-DG-/i, "");
  const rank = (name) => { const i = ORDER.findIndex((k) => k.toLowerCase() === keyOf(name).toLowerCase()); return i < 0 ? ORDER.length : i; };
  const sortNames = (names) => [...names].sort((a, b) => rank(a) - rank(b) || String(a).localeCompare(String(b), undefined, { sensitivity: "base" }));

  // ------------------------------------------------------------ regions --
  // 0.6.0 (33602, Mihai 20 Nov with a screenshot of the chip row: "can we
  // group this on regions. So euro, bamsca etc.?", then "make the piecharts
  // per regions", "Separate region list for the dashboard", and "fill the
  // regions first with the 2 letter country code and city and the option to
  // import"). A region list is rows of { region, code, city }: the country
  // code and, optionally, the city/site that follows it in a deploy group's
  // name. CAD-SEC-U-DG-EXT-NL-Sittard → code NL, city Sittard; a city row
  // wins over its country row, the country row catches every other site.
  // The framework groups (GLO, INT, EXT, …) and any key with no country
  // shape are Core; a country the list lacks is No region.
  //
  // THE LIST IS THE DASHBOARD'S OWN. It is filled from DEFAULT_REGIONS until
  // a list is imported, kept per tenant by app.js under its own key, and
  // read by nothing else — 🌍 Fill from regions keeps its own list (Mihai,
  // 13 Oct: separate, no dependencies). The import accepts this file's own
  // shape (region,code,city) and the region,group,label,… shape Fill uses,
  // so one file can serve both, each tool keeping its own copy.
  const DEFAULT_REGIONS = [
    ["Euro", "NL NL-Amsterdam NL-Andelst NL-Breda NL-Sittard NL-Weert GB BE LU CZ SK PL PL-Warszawa PL-Skarbimierz DK FR CH ES PT GR DE"],
    ["Americas", "US MX CA"],
    ["Asia-Pacific", "CN ID VN PH JP MY TH KR AU SG HK"],
    ["Italy", "IT"],
    ["BAMSCA", "IN BR BD LK NG NG-Lagos NP AE ZA RU KZ TR"],
  ].flatMap(([region, list]) => list.split(" ").map((t) => { const [code, ...c] = t.split("-"); return { region, code, city: c.join("-") }; }));
  const CORE = "Core", NOREGION = "No region";
  // 0.7.3 (33606 — Mihai 25 Nov with a screenshot of No region holding
  // INT/EXT-UAE, INT/EXT-POL-Warszawa and INT/EXT-POL-SKARB: "all these
  // should be in their right regions; only SA-GLO and WID can stay out").
  // A group name may carry the ISO three-letter code (POL, ARE) or a
  // common spelling (UAE, UK) instead of the two-letter code the region
  // list holds. They are read as the two-letter code everywhere — the
  // region, a country's sites, What's missing and an imported list.
  const CODE_ALIAS = {
    UAE: "AE", UEA: "AE", UK: "GB",
    NLD: "NL", GBR: "GB", BEL: "BE", LUX: "LU", CZE: "CZ", SVK: "SK", POL: "PL", DNK: "DK", FRA: "FR", CHE: "CH", ESP: "ES", PRT: "PT", GRC: "GR", DEU: "DE",
    USA: "US", MEX: "MX", CAN: "CA", CHN: "CN", IDN: "ID", VNM: "VN", PHL: "PH", JPN: "JP", MYS: "MY", THA: "TH", KOR: "KR", AUS: "AU", SGP: "SG", HKG: "HK",
    ITA: "IT", IND: "IN", BRA: "BR", BGD: "BD", LKA: "LK", NGA: "NG", NPL: "NP", ARE: "AE", ZAF: "ZA", RUS: "RU", KAZ: "KZ", TUR: "TR",
  };
  const canonCode = (c) => CODE_ALIAS[String(c || "").toUpperCase()] || String(c || "");
  // A group's city may be a short form of the list's (POL-SKARB for
  // PL · Skarbimierz): exact first, else the one city of that country in
  // the list that starts with it (three letters at least). The group keeps
  // its own name wherever it is shown.
  function placeIn(key, list) {
    const p = placeOf(key);
    if (!p || !p.city || !list) return p;
    const code = p.code.toLowerCase(), city = p.city.toLowerCase();
    const cities = list.filter((r) => r && r.city && canonCode(r.code).toLowerCase() === code).map((r) => r.city);
    if (cities.some((c) => c.toLowerCase() === city)) return p;
    const hit = city.length >= 3 ? [...new Set(cities.filter((c) => c.toLowerCase().startsWith(city)))] : [];
    return hit.length === 1 ? { code: p.code, city: hit[0] } : p;
  }
  // The country and city a deploy group's key names, or null for a Core key.
  function placeOf(key) {
    const k = String(key || "");
    if (ORDER.some((o) => o.toLowerCase() === k.toLowerCase())) return null;
    const parts = k.replace(/^(INT|EXT)-/i, "").split("-");
    if (!/^[A-Za-z]{2,3}$/.test(parts[0])) return null;
    return { code: canonCode(parts[0]), city: parts.slice(1).join("-") };
  }
  function regionIndex(list) {
    const idx = new Map();
    (list || []).forEach((r) => { if (!r || !r.region || !r.code) return; const k = `${canonCode(r.code)}|${r.city || ""}`.toLowerCase(); if (!idx.has(k)) idx.set(k, r.region); });
    return idx;
  }
  function regionFor(key, list, idx) {
    const p = placeIn(key, list);
    if (!p) return CORE;
    const I = idx || regionIndex(list);
    return (p.city && I.get(`${p.code}|${p.city}`.toLowerCase())) || I.get(`${p.code}|`.toLowerCase()) || NOREGION;
  }
  const regionOrderOf = (list) => [...new Set((list || []).map((r) => r && r.region).filter(Boolean))];
  // CSV in either shape → { rows, shape, skipped }. A row Fill marks
  // ticked=no or mode=ignore is not a deployment region and is skipped; a
  // group name is read for the part after USERS- or -DG-, so
  // PVM-UG-CORP-MEM-USERS-NL-Breda gives NL / Breda.
  function splitCsvLine(line) {
    const out = []; let cur = "", q = false;
    for (let i = 0; i < line.length; i++) {
      const ch = line[i];
      if (q) { if (ch === '"') { if (line[i + 1] === '"') { cur += '"'; i++; } else q = false; } else cur += ch; }
      else if (ch === '"') q = true; else if (ch === ",") { out.push(cur); cur = ""; } else cur += ch;
    }
    out.push(cur);
    return out.map((v) => v.trim());
  }
  function parseRegionCsv(text) {
    const lines = String(text || "").replace(/^\uFEFF/, "").split(/\r?\n/).filter((l) => l.trim() && !/^\s*#/.test(l));
    if (!lines.length) return { rows: [], shape: "", skipped: 0 };
    const head = splitCsvLine(lines[0]).map((h) => h.toLowerCase());
    const ix = (n) => head.indexOf(n);
    const shape = ix("code") >= 0 ? "code" : ix("group") >= 0 ? "group" : "";
    if (!shape || ix("region") < 0) return { rows: [], shape: "", skipped: lines.length - 1, error: "The first line needs a region column and a code column (region,code,city) or a group column (region,group,…)." };
    const rows = [], seen = new Set(); let skipped = 0;
    lines.slice(1).forEach((l) => {
      const c = splitCsvLine(l), region = c[ix("region")] || "";
      if (shape === "group" && (lc(c[ix("ticked")]) === "no" || lc(c[ix("mode")]) === "ignore")) { skipped++; return; }
      let code = "", city = "";
      if (shape === "code") { code = canonCode(c[ix("code")] || ""); city = ix("city") >= 0 ? c[ix("city")] || "" : ""; }
      else { const g = String(c[ix("group")] || ""); const tail = /USERS-/i.test(g) ? g.replace(/^.*USERS-/i, "") : g.replace(/^.*-DG-/i, ""); const p = placeOf(tail); if (p) { code = p.code; city = p.city; } }
      if (!region || !/^[A-Za-z]{2,3}$/.test(code)) { skipped++; return; }
      const k = `${code}|${city}`.toLowerCase();
      if (seen.has(k)) { skipped++; return; }
      seen.add(k); rows.push({ region, code: code.toUpperCase(), city });
    });
    return { rows, shape, skipped };
  }
  const regionsCsv = (list) => ["region,code,city", ...(list || []).map((r) => [r.region, r.code, r.city || ""].map(csvCell).join(","))].join("\r\n");

  // The chart series. `c` names a --dd-* colour token; the order is the
  // order in the ring, the legend and the bar.
  const SER = {
    // Coverage (33208): "covered" is TARGETED BY A POLICY, not "is in a
    // deploy group" — a region group nobody's policy includes made the ring
    // read 28% where an enforced policy reached a fraction of that. Each
    // enabled user counts once, by her strongest state, in this order.
    cov:   [{ k: "enf", label: "Targeted · enforced policy", c: "on" }, { k: "ro", label: "Targeted · report-only only", c: "report" }, { k: "none", label: "In a deploy group, no live policy", c: "na" }, { k: "out", label: "Left out of every deploy group", c: "off" }],
    route: [{ k: "nested", label: "Nested via a group inside", c: "on" }, { k: "direct", label: "Direct", c: "blue" }],
    pol:   [{ k: "enf", label: "Enforced", c: "on" }, { k: "ro", label: "Report-only", c: "report" }, { k: "off", label: "Off", c: "na" }],
    excl:  [{ k: "ca", label: "CA*-Exclusion group", c: "c2" }, { k: "bg", label: "BreakGlass", c: "c1" }, { k: "group", label: "Another group", c: "c3" }, { k: "user", label: "User, direct", c: "c4" }, { k: "role", label: "Directory role", c: "c5" }],
    taken: [{ k: "in", label: "Reached", c: "on" }, { k: "ex", label: "By an exclusion", c: "c2" }, { k: "sc", label: "Scoped out by design", c: "na" }],
  };
  const VERDICT = { notyet: "NOT YET", friction: "friction only", ready: "ready", nodata: "no data" };

  // Which exclusion route wins when a member has several: the one named first.
  const RANK = { bg: 0, ca: 1, group: 2, user: 3, role: 4 };

  // ------------------------------------------------------------- build --
  // input: { users, groups, policies, exclGroups, roleMembers, names,
  //          readiness, readAt }
  function build(input) {
    const I = input || {};
    const users = I.users || [];
    const groups = (I.groups || []).filter((g) => g);
    const names = I.names || {};
    const exclGroups = I.exclGroups || new Map();
    const roleMembers = I.roleMembers || new Map();
    const readiness = I.readiness || new Map();
    const regionList = (I.regions || []).filter((r) => r && r.region && r.code);
    const regIdx = regionIndex(regionList);

    // --- the tenant: enabled users are the population; disabled apart
    const enabled = users.filter((u) => u.accountEnabled !== false);
    const disabled = users.length - enabled.length;
    const byId = new Map(enabled.map((u) => [u.id, u]));
    const anyId = new Set(users.map((u) => u.id));

    // --- who is in any deploy group (transitive)
    const inAny = new Set();
    const G = groups.map((g) => {
      const direct = g.direct || new Set(), nested = g.nested || new Set();
      const all = new Set([...direct, ...nested]);
      all.forEach((id) => inAny.add(id));
      return Object.assign({}, g, { all });
    });

    // --- the policies: which deploy groups each includes, by state
    const pols = (I.policies || []).map((p) => ({
      id: p.id, name: p.name, seq: caNumOf(p.name) || p.name,
      state: p.state === "enabled" ? "enf" : p.state === "enabledForReportingButNotEnforced" ? "ro" : "off",
      inc: new Set(p.includeGroups || []), excGroups: p.excludeGroups || [], excUsers: p.excludeUsers || [], excRoles: p.excludeRoles || [],
    }));
    const groupById = new Map(G.filter((g) => g.id).map((g) => [g.id, g]));

    // --- a country and its sites (0.7.1, 33604 — Mihai 23 Nov:
    //     "INT-NL-Amsterdam and EXT-NL-Amsterdam are part of INT-NL and
    //     EXT-NL, so in the NL groups the Amsterdam one needs to be
    //     deducted"). A SITE is a group with the same side (INT-, EXT- or
    //     none) and country code plus a city; the country row counts its
    //     OWN members — everyone in it minus everyone in any of its sites —
    //     in its member count, route, exclusions and needs-a-look. Coverage,
    //     the region totals and the left-out count go by the person and use
    //     the whole group, so nobody is lost or counted twice there.
    const sideOf = (key) => (/^INT-/i.test(key) ? "INT" : /^EXT-/i.test(key) ? "EXT" : "");
    G.forEach((g) => {
      const p = placeOf(g.key); if (!p || p.city || !g.id) return;
      const sites = G.filter((x) => x !== g && x.id && sideOf(x.key) === sideOf(g.key)).filter((x) => { const q = placeOf(x.key); return q && q.city && q.code.toLowerCase() === p.code.toLowerCase(); });
      if (!sites.length) return;
      const inSites = new Set(); sites.forEach((x) => x.all.forEach((id) => inSites.add(id)));
      const own = new Set([...g.all].filter((id) => !inSites.has(id)));
      g.own = own;
      g.split = { total: g.all.size, deducted: g.all.size - own.size, code: p.code.toUpperCase(), sites: sites.map((x) => ({ key: x.key, name: x.name, city: placeOf(x.key).city, n: x.all.size })).sort((a, b) => b.n - a.n) };
      sites.forEach((x) => { x.siteOf = g.key; });
    });

    // --- upward nesting (0.4.0, 33303 — Mihai 11 Nov: a site group nested in
    //     GLO and INT read "no group nested inside" and no policy, while
    //     GLO's and INT's policies reach every one of its members). The
    //     groups each deploy group is nested in, at any depth: the deploy
    //     groups that list it among their children (inverted, no read) plus
    //     g.ancestors — app.js's transitiveMemberOf read, which also brings
    //     parents outside CAD-SEC-U-DG-*. A policy on any of them reaches
    //     the group's members, so it counts as on the group — INHERITED.
    const parentsOf = new Map();   // group id → Map(parent id → { id, name })
    G.forEach((g) => { if (!g.id) return; const m = new Map(); (g.ancestors || []).forEach((a) => { if (a && a.id && a.id !== g.id) m.set(a.id, { id: a.id, name: a.name || names[a.id] || a.id }); }); parentsOf.set(g.id, m); });
    G.forEach((p) => { if (!p.id) return; (p.childIds || (p.children || []).map((c) => c.id)).forEach((cid) => { const m = parentsOf.get(cid); if (m && cid !== p.id && !m.has(p.id)) m.set(p.id, { id: p.id, name: p.name }); }); });
    for (let changed = true, n = 0; changed && n < 20; n++) {
      changed = false;
      parentsOf.forEach((m, gid) => { [...m.keys()].forEach((pid) => { const pm = parentsOf.get(pid); if (pm) pm.forEach((v, k) => { if (k !== gid && !m.has(k)) { m.set(k, v); changed = true; } }); }); });
    }
    const reachOf = (g) => (g.id ? [g.id, ...(parentsOf.get(g.id) || new Map()).keys()] : []);
    const reaches = (p, g) => reachOf(g).some((id) => p.inc.has(id));
    const polTotal = { enf: 0, ro: 0, off: 0 };
    const polSeen = new Set();

    // --- coverage over the ENABLED users, by the strongest state a policy
    //     on one of her deploy groups gives her: 2 = an enforced policy
    //     includes the group, 1 = report-only at best, 0 = in a deploy group
    //     no live policy includes (off policies do not count). Membership is
    //     transitive, so a region group nested inside GLO is reached by
    //     GLO's policies. Exclusions are NOT subtracted here — the
    //     Exclusions card says who is taken back out.
    const level = new Map();     // userId → 2 | 1
    const dgOf = new Map();      // userId → deploy group names (the no-policy list says where she sits)
    G.forEach((g) => {
      g.all.forEach((id) => { const a = dgOf.get(id) || dgOf.set(id, []).get(id); a.push(short(g.name)); });
      if (!g.id) return;
      const live = pols.filter((p) => p.state !== "off" && reaches(p, g));
      if (!live.length) return;
      const lv = live.some((p) => p.state === "enf") ? 2 : 1;
      g.all.forEach((id) => { if ((level.get(id) || 0) < lv) level.set(id, lv); });
    });
    const cov = { enf: 0, ro: 0, none: 0, out: 0, in: 0 };
    const leftOut = [], noPolicy = [];
    const who = (u) => Object.assign({ id: u.id, name: u.displayName || u.userPrincipalName, upn: u.userPrincipalName, type: lc(u.userType) === "guest" ? "guest" : "member" }, u.department ? { dept: String(u.department) } : {}, u.country ? { country: String(u.country) } : {}, Array.isArray(u.assignedLicenses) ? { lic: u.assignedLicenses.length > 0 } : {});
    enabled.forEach((u) => {
      if (!inAny.has(u.id)) { cov.out++; leftOut.push(who(u)); return; }
      cov.in++;
      const lv = level.get(u.id) || 0;
      if (lv === 2) cov.enf++;
      else if (lv === 1) cov.ro++;
      else { cov.none++; noPolicy.push(Object.assign(who(u), { groups: dgOf.get(u.id) || [] })); }
    });
    const byName = (a, b) => String(a.name).localeCompare(String(b.name));
    leftOut.sort(byName); noPolicy.sort(byName);
    // What exactly is missing: for the left out, membership of any deploy
    // group (members vs guests); for the no-live-policy, which deploy group
    // has no policy and how many people sit in it. Disabled accounts stay
    // out of the coverage but get their own list, with where each one sits.
    const outBy = { member: leftOut.filter((x) => x.type === "member").length, guest: leftOut.filter((x) => x.type === "guest").length };
    const npg = new Map(); noPolicy.forEach((x) => x.groups.forEach((n) => npg.set(n, (npg.get(n) || 0) + 1)));
    const noPolicyBy = [...npg].map(([name, n]) => ({ name, n })).sort((a, b) => b.n - a.n || String(a.name).localeCompare(String(b.name)));
    const disabledList = users.filter((u) => u.accountEnabled === false).map((u) => Object.assign(who(u), { groups: dgOf.get(u.id) || [] })).sort(byName);

    // --- per group
    const exclTotal = { ca: 0, bg: 0, group: 0, user: 0, role: 0 };
    const exclUsersAll = new Map();   // userId → strongest route across the groups
    const exclGroupUse = new Map();   // exclusion group id → { n members of a DG taken out, policies:Set }
    const takenByRow = [];            // row index → userId → exclusion route (the region pies)
    const rows = G.map((g) => {
      const direct = g.direct || new Set(), nested = g.nested || new Set();
      const all = g.own || g.all;
      const members = all.size;
      const route = g.own ? { nested: [...nested].filter((id) => all.has(id)).length, direct: [...direct].filter((id) => all.has(id)).length } : { nested: nested.size, direct: direct.size };
      // policies on it
      const on = g.id ? pols.filter((p) => reaches(p, g)) : [];
      const pm = (g.id && parentsOf.get(g.id)) || new Map();
      const nestedIn = [...pm.values()].map((a) => { const dg = groupById.get(a.id); return { id: a.id, name: dg ? dg.name : a.name, label: dg ? keyOf(dg.name) : a.name, dg: !!dg }; })
        .sort((a, b) => (b.dg - a.dg) || rank(a.name) - rank(b.name) || String(a.name).localeCompare(String(b.name)));
      const polDirect = { enf: 0, ro: 0, off: 0 };
      on.filter((p) => p.inc.has(g.id)).forEach((p) => { polDirect[p.state]++; });
      const via = nestedIn.map((a) => { const ps = pols.filter((p) => p.inc.has(a.id)); return { id: a.id, label: a.label, dg: a.dg, n: ps.length, live: ps.filter((p) => p.state !== "off").length, policies: ps.map((p) => ({ seq: p.seq, name: p.name, state: p.state })) }; });
      const pol = { enf: 0, ro: 0, off: 0 };
      on.forEach((p) => { pol[p.state]++; if (!polSeen.has(p.id)) { polSeen.add(p.id); polTotal[p.state]++; } });
      // exclusions: a member an exclusion takes out of at least one enforced
      // or report-only policy on this group — by what, first route wins
      // 0.5.0 (33304, Mihai 11 Nov: GLO read 100% excluded and a standing
      // bypass for every member): a policy that includes GLO and excludes
      // DG-INT, DG-EXT and DG-DevOps is aimed at the people in no persona
      // group — everyone else is SCOPED OUT by design, covered by their own
      // group's policies. An excluded group that is itself a deploy group is
      // "scope": counted apart, never in the pie, never a bypass. And every
      // exclusion is kept as a LINE (policy × excluded object × members of
      // this group it takes out), the "on which policies" table.
      const exclBy = { ca: 0, bg: 0, group: 0, user: 0, role: 0 };
      const taken = new Map();   // userId → kind
      const scoped = new Set();
      const lines = [];
      const isScope = (gid, nm) => groupById.has(gid) || /^CAD-SEC-U-DG-/i.test(nm || "");
      on.filter((p) => p.state !== "off").forEach((p) => {
        const P = { policy: p.seq || p.name, policyName: p.name, state: p.state };
        p.excGroups.forEach((gid) => {
          const eg = exclGroups.get(gid); if (!eg) return;
          const nm = eg.name || names[gid] || gid;
          const kind = isScope(gid, nm) ? "scope" : /breakglass|break-glass|emergency/i.test(nm) ? "bg" : /\bCA\d{3,4}[A-Za-z]?-Exclusion\b/i.test(nm) ? "ca" : "group";
          let n = 0;
          (eg.members || new Set()).forEach((id) => { if (!all.has(id)) return; n++; if (kind === "scope") { scoped.add(id); return; } const cur = taken.get(id); if (!cur || RANK[kind] < RANK[cur]) taken.set(id, kind); });
          if (n) lines.push(Object.assign({ excluded: nm, excludedId: gid, kind, n }, P));
          const u = exclGroupUse.get(gid) || exclGroupUse.set(gid, { n: new Set(), policies: new Set() }).get(gid);
          (eg.members || new Set()).forEach((id) => { if (all.has(id)) u.n.add(id); });
          u.policies.add(p.seq || p.name);
        });
        let nu = 0;
        p.excUsers.forEach((id) => { if (all.has(id)) { nu++; const cur = taken.get(id); if (!cur || RANK.user < RANK[cur]) taken.set(id, "user"); } });
        if (nu) lines.push(Object.assign({ excluded: nu === 1 ? "1 user directly" : `${fmt(nu)} users directly`, excludedId: "", kind: "user", n: nu }, P));
        p.excRoles.forEach((rt) => { let nr = 0; (roleMembers.get(rt) || new Set()).forEach((id) => { if (all.has(id)) { nr++; const cur = taken.get(id); if (!cur || RANK.role < RANK[cur]) taken.set(id, "role"); } }); if (nr) lines.push(Object.assign({ excluded: names[rt] || rt, excludedId: rt, kind: "role", n: nr }, P)); });
      });
      lines.sort((a, b) => b.n - a.n || String(a.policy).localeCompare(String(b.policy)));
      lines.forEach((l) => { l.bypass = l.state === "enf" && l.kind !== "scope" && l.kind !== "role"; });
      const scopedOnly = [...scoped].filter((id) => !taken.has(id)).length;
      taken.forEach((kind, id) => { exclBy[kind]++; const cur = exclUsersAll.get(id); if (!cur || RANK[kind] < RANK[cur]) exclUsersAll.set(id, kind); });
      const excl = taken.size;
      // needs a look — what this page can see without 🌊
      const look = [];
      const twin = g.key === "INT" ? G.find((x) => x.key === "EXT") : g.key === "EXT" ? G.find((x) => x.key === "INT") : null;
      if (twin) { let n = 0; all.forEach((id) => { if (twin.all.has(id)) n++; }); if (n) look.push({ kind: "two", n, text: `${fmt(n)} in both INT and EXT` }); }
      let dis = 0; all.forEach((id) => { if (!byId.has(id) && anyId.has(id)) dis++; }); if (dis) look.push({ kind: "disabled", n: dis, text: `${fmt(dis)} disabled` });
      const onLive = on.filter((p) => p.state === "enf");
      if (excl && onLive.length) { let n = 0; taken.forEach((kind, id) => { if (onLive.some((p) => p.excGroups.some((gid) => { const eg = exclGroups.get(gid) || {}; return !isScope(gid, eg.name || names[gid]) && eg.members?.has(id); }) || p.excUsers.includes(id))) n++; }); if (n) look.push({ kind: "bypass", n, text: `${fmt(n)} standing bypass` }); }
      if (g.id) {
        const liveDirect = polDirect.enf + polDirect.ro, liveVia = via.filter((v) => v.live);
        if (!members) look.push({ kind: "info", n: 0, text: "empty group" });
        else if (!liveDirect && !liveVia.length) { const k = keyOf(g.name).toUpperCase(); look.push({ kind: "untargeted", n: members, text: `not targeted — ${/^INT-/.test(k) ? "nest it in GLO + INT" : /^EXT-/.test(k) ? "nest it in GLO + EXT" : "no live policy includes it or a group it is in"}` }); }
        else if (!liveDirect) look.push({ kind: "through", n: members, text: `targeted through ${liveVia.map((v) => v.label).join(" · ")}` });
      }
      takenByRow.push(taken);
      const rd = readiness.get(g.key) || null;
      return { key: g.key, name: g.name, id: g.id, found: !!g.id, dynamic: !!g.dynamic, nestedGroups: (g.childIds || g.children || []).length, nestedIn, via, polDirect, members, route, pol, on: on.map((p) => ({ id: p.id, name: p.name, seq: p.seq, state: p.state, direct: p.inc.has(g.id) })),
        live: pol.enf > 0, excl, scoped: scopedOnly, exclLines: lines, exclBy, look, readiness: rd, region: regionList.length ? regionFor(g.key, regionList, regIdx) : "", split: g.split || null, siteOf: g.siteOf || "" };
    });
    // the tenant-wide pie counts a PERSON once, by her strongest route; the
    // per-group bars count her in every group she is taken out of
    exclUsersAll.forEach((kind) => { exclTotal[kind]++; });
    const exclMembers = exclUsersAll.size;

    // --- route totals over all deploy-group members (a user in two groups
    //     counts by her strongest route once per group — the bar is per group)
    const route = { nested: 0, direct: 0 };
    rows.forEach((r) => { route.nested += r.route.nested; route.direct += r.route.direct; });

    // --- the exclusion groups on the policies that name a deploy group
    const exclList = [...exclGroups.entries()].map(([gid, eg]) => {
      const u = exclGroupUse.get(gid);
      const usedBy = pols.filter((p) => p.excGroups.includes(gid));
      return { id: gid, scope: groupById.has(gid) || /^CAD-SEC-U-DG-/i.test(eg.name || names[gid] || ""), name: eg.name || names[gid] || gid, members: (eg.members || new Set()).size, usedBy: usedBy.map((p) => `${p.seq || p.name} · ${{ enf: "enforced", ro: "report-only", off: "off" }[p.state]}`),
        live: usedBy.some((p) => p.state === "enf"), inDg: u ? u.n.size : 0, orphan: !usedBy.length };
    }).sort((a, b) => b.inDg - a.inDg || b.members - a.members);
    const biggest = exclList.filter((e) => e.inDg).slice(0, 1).map((e) => e.id);

    // --- regions (0.6.0): the groups found in the tenant, by the region
    //     their name points at. A person counts once per region (in two
    //     regions, in both pies), by her strongest coverage state and her
    //     first exclusion route over the region's groups. Left out of every
    //     deploy group has no region — it stays the tenant's number.
    // --- the rollout's gaps (0.7.0, 33603 — Mihai 23 Nov: "need an easy way
    //     to list which country/group is missing for this rollout", and
    //     "missing is separate"). Two lists, never mixed:
    //     MISSING  a place the region list names (code, or code + city)
    //              with no INT and no EXT group — or one twin of the pair
    //              (INT-NL there, EXT-NL not). A key with no INT-/EXT-
    //              prefix counts for both sides.
    //     NOT LIVE a deploy group that exists and that no enforced policy
    //              reaches (report-only at best, or nothing).
    const gaps = { missing: [], via: [], notlive: [] };
    if (regionList.length) {
      const places = new Map();     // "code|city" → { region, code, city, int, ext }
      const placeKey = (code, city) => `${code}|${city || ""}`.toLowerCase();
      regionList.forEach((r) => { const k = placeKey(canonCode(r.code), r.city); if (!places.has(k)) places.set(k, { region: r.region, code: canonCode(r.code).toUpperCase(), city: r.city || "", int: null, ext: null }); });
      rows.forEach((r) => {
        if (!r.found) return;
        const p = placeIn(r.key, regionList); if (!p) return;
        const k = placeKey(p.code, p.city);
        const e = places.get(k) || places.set(k, { region: r.region, code: p.code.toUpperCase(), city: p.city, int: null, ext: null }).get(k);
        const side = /^INT-/i.test(r.key) ? "int" : /^EXT-/i.test(r.key) ? "ext" : "both";
        if (side === "both") { e.int = e.int || r; e.ext = e.ext || r; } else e[side] = r;
      });
      const want = (e, side) => `CAD-SEC-U-DG-${side}-${e.code}${e.city ? `-${e.city}` : ""}`;
      // 0.7.2 (33605 — Mihai 23 Nov on PL · Warszawa and PL · Skarbimierz
      // listed missing: "do we also cover if these are covered in the
      // current PL groups?"; on the mockup, a list of their own). A SITE
      // with no group of its own on a side falls back to its COUNTRY group
      // on that side — its people are in INT-PL / EXT-PL and targeted
      // through them. Per side: own group, else via the country, else
      // missing. A side that is missing puts the place in Missing; a place
      // covered on both sides with at least one via goes to Via country —
      // covered, not a gap. A country row has nothing to fall back on.
      places.forEach((e) => {
        const label = e.city ? `${e.code} · ${e.city}` : e.code;
        const country = e.city ? places.get(placeKey(e.code, "")) : null;
        const viaInt = !e.int && country && country.int ? country.int : null;
        const viaExt = !e.ext && country && country.ext ? country.ext : null;
        const missInt = !e.int && !viaInt, missExt = !e.ext && !viaExt;
        const base = { region: e.region, place: label, int: e.int ? e.int.name : null, ext: e.ext ? e.ext.name : null, viaInt: viaInt ? viaInt.name : null, viaExt: viaExt ? viaExt.name : null, viaIntLive: !!(viaInt && viaInt.live), viaExtLive: !!(viaExt && viaExt.live), wantInt: want(e, "INT"), wantExt: want(e, "EXT"), countryInt: e.city ? want({ code: e.code, city: "" }, "INT") : "", countryExt: e.city ? want({ code: e.code, city: "" }, "EXT") : "" };
        if (missInt || missExt) gaps.missing.push(Object.assign(base, { kind: viaInt || viaExt ? "site" : !e.int && !e.ext ? "nogroup" : "twin" }));
        else if (viaInt || viaExt) gaps.via.push(Object.assign(base, { kind: "via" }));
      });
      const order = [CORE, ...regionOrderOf(regionList), NOREGION];
      const ro = (n) => { const i = order.indexOf(n); return i < 0 ? order.length : i; };
      gaps.missing.sort((a, b) => ro(a.region) - ro(b.region) || a.place.localeCompare(b.place));
      gaps.via.sort((a, b) => ro(a.region) - ro(b.region) || a.place.localeCompare(b.place));
      rows.filter((r) => r.found && !r.live).forEach((r) => {
        const why = r.pol.ro ? `report-only only — ${plural(r.pol.ro, "report-only policy", "report-only policies")} reach it` : r.members ? "no live policy reaches it" : "empty group, no live policy";
        gaps.notlive.push({ region: r.region, group: r.name, id: r.id, key: r.key, state: r.pol.ro ? "ro" : "none", members: r.members, why });
      });
      gaps.notlive.sort((a, b) => ro(a.region) - ro(b.region) || a.group.localeCompare(b.group));
    }
    const regions = [];
    if (regionList.length) {
      const by = new Map();
      rows.forEach((r, i) => { if (r.found) (by.get(r.region) || by.set(r.region, []).get(r.region)).push(i); });
      [CORE, ...regionOrderOf(regionList), NOREGION].filter((n, i, a) => by.has(n) && a.indexOf(n) === i).forEach((n) => {
        const idx = by.get(n), mem = new Set(), ps = new Map(), ex = new Map(), route = { nested: 0, direct: 0 };
        idx.forEach((i) => {
          G[i].all.forEach((id) => mem.add(id));
          route.nested += rows[i].route.nested; route.direct += rows[i].route.direct;
          rows[i].on.forEach((p) => ps.set(p.id, p.state));
          takenByRow[i].forEach((k, id) => { const c = ex.get(id); if (!c || RANK[k] < RANK[c]) ex.set(id, k); });
        });
        const cov = { enf: 0, ro: 0, none: 0, out: 0, in: 0 };
        mem.forEach((id) => { if (!byId.has(id)) return; cov.in++; const lv = level.get(id) || 0; if (lv === 2) cov.enf++; else if (lv === 1) cov.ro++; else cov.none++; });
        const pol = { enf: 0, ro: 0, off: 0 }; ps.forEach((st) => { pol[st]++; });
        const excl = { ca: 0, bg: 0, group: 0, user: 0, role: 0 }; ex.forEach((k) => { excl[k]++; });
        regions.push({ name: n, keys: idx.map((i) => rows[i].key), groups: idx.length, live: idx.filter((i) => rows[i].live).length, cov, route, pol, excl, exclMembers: ex.size });
      });
    }

    return {
      readAt: I.readAt || null, tenant: I.tenant || "",
      total: { users: users.length, enabled: enabled.length, disabled, guests: enabled.filter((u) => lc(u.userType) === "guest").length },
      cov, leftOut, noPolicy, outBy, noPolicyBy, disabledList, route, pol: polTotal, excl: exclTotal, exclMembers,
      groups: rows, exclList, biggest, regions, regionsOn: regionList.length > 0, gaps,
      readinessRead: readiness.size > 0, readinessAt: I.readinessAt || null,
      notFound: rows.filter((r) => !r.found).map((r) => r.name),
    };
  }
  // Readiness per group, from a 🌊 result: the report-only forecasts.
  function readinessOf(waveRes) {
    const roRows = (waveRes && waveRes.rows || []).filter((r) => r.state === "ro" && r.forecast);
    if (!roRows.length) return { ro: 0, locked: 0, prompted: 0, unchanged: 0, silent: 0, verdict: "none", policies: [] };
    const lockedIds = new Set(), promptedIds = new Set();
    roRows.forEach((r) => { (r.forecast.blocked || []).forEach((m) => lockedIds.add(m.id || m.upn)); (r.forecast.prompted || []).forEach((m) => promptedIds.add(m.id || m.upn)); });
    promptedIds.forEach((id) => { if (lockedIds.has(id)) promptedIds.delete(id); });
    const worst = roRows.some((r) => r.forecast.verdict === "notyet") ? "notyet" : roRows.some((r) => r.forecast.verdict === "friction") ? "friction" : roRows.every((r) => r.forecast.verdict === "ready") ? "ready" : "nodata";
    const silent = Math.max(...roRows.map((r) => r.forecast.silent || 0));
    const unchanged = Math.max(...roRows.map((r) => r.forecast.unchanged || 0));
    return { ro: roRows.length, locked: lockedIds.size, prompted: promptedIds.size, unchanged, silent, verdict: worst,
      policies: roRows.map((r) => ({ name: r.name, seq: r.seq, blocked: (r.forecast.blocked || []).length, prompted: (r.forecast.prompted || []).length, unchanged: r.forecast.unchanged || 0, silent: r.forecast.silent || 0, verdict: r.forecast.verdict })) };
  }

  // -------------------------------------------------------------- html --
  const col = (c) => `var(--dd-${c})`;
  const total = (defs, counts) => defs.reduce((s, d) => s + (counts[d.k] || 0), 0);
  function donutSvg(defs, counts, size, stroke) {
    size = size || 148; stroke = stroke || 18;
    const T = total(defs, counts), r = (size - stroke) / 2, cx = size / 2, cy = size / 2, C = 2 * Math.PI * r;
    let off = 0; const gap = T ? 2 / C * T : 0;
    const arcs = defs.map((d) => { const v = counts[d.k] || 0; if (!v) return ""; const len = Math.max(0, v - gap) / T * C;
      const s = `<circle r="${r}" cx="${cx}" cy="${cy}" fill="none" stroke="${col(d.c)}" stroke-width="${stroke}" stroke-dasharray="${len.toFixed(2)} ${(C - len).toFixed(2)}" stroke-dashoffset="${(-(off / T * C)).toFixed(2)}" transform="rotate(-90 ${cx} ${cy})"><title>${esc(d.label)}: ${fmt(v)} (${pct(v, T)})</title></circle>`; off += v; return s; }).join("");
    return `<svg class="dd-svg" viewBox="0 0 ${size} ${size}" role="img" aria-label="donut"><circle r="${r}" cx="${cx}" cy="${cy}" fill="none" stroke="var(--dd-track)" stroke-width="${stroke}"/>${arcs}</svg>`;
  }
  // A pie with the share written on every slice big enough to carry it.
  function pieSvg(defs, counts, size) {
    size = size || 148;
    const T = total(defs, counts), cx = size / 2, cy = size / 2, r = size / 2 - 4;
    if (!T) return `<svg class="dd-svg" viewBox="0 0 ${size} ${size}" role="img" aria-label="pie"><circle r="${r}" cx="${cx}" cy="${cy}" fill="var(--dd-track)"/></svg>`;
    let a0 = -Math.PI / 2;
    const parts = defs.map((d) => { const v = counts[d.k] || 0; if (!v) return ""; const a1 = a0 + v / T * 2 * Math.PI; const big = a1 - a0 > Math.PI ? 1 : 0;
      const full = v === T;
      const p = full ? `M${cx},${cy - r} A${r},${r} 0 1 1 ${cx - 0.01},${cy - r} Z` : `M${cx},${cy} L${(cx + r * Math.cos(a0)).toFixed(2)},${(cy + r * Math.sin(a0)).toFixed(2)} A${r},${r} 0 ${big} 1 ${(cx + r * Math.cos(a1)).toFixed(2)},${(cy + r * Math.sin(a1)).toFixed(2)} Z`;
      const am = (a0 + a1) / 2, share = v / T;
      const label = size >= 100 && share > 0.1 ? `<text x="${(cx + r * 0.62 * Math.cos(am)).toFixed(1)}" y="${(cy + r * 0.62 * Math.sin(am)).toFixed(1)}" text-anchor="middle" dominant-baseline="middle" font-size="11" font-weight="600" fill="#fff">${pct(v, T)}</text>` : "";
      const s = `<path d="${p}" fill="${col(d.c)}" stroke="var(--dd-card)" stroke-width="2"><title>${esc(d.label)}: ${fmt(v)} (${pct(v, T)})</title></path>${label}`; a0 = a1; return s; }).join("");
    return `<svg class="dd-svg" viewBox="0 0 ${size} ${size}" role="img" aria-label="pie">${parts}</svg>`;
  }
  const legend = (defs, counts) => { const T = total(defs, counts); return `<ul class="dd-leg">${defs.map((d) => `<li><i class="dd-sw" style="background:${col(d.c)}"></i><span>${esc(d.label)}</span><b>${fmt(counts[d.k] || 0)}</b><small>${pct(counts[d.k] || 0, T)}</small></li>`).join("")}</ul>`; };
  function bar(defs, counts, lead) {
    const T = total(defs, counts); if (!T) return '<span class="mini muted">—</span>';
    const spans = defs.map((d) => counts[d.k] ? `<span style="flex:${counts[d.k]} 0 0;background:${col(d.c)}"></span>` : "").join("");
    return `<div class="dd-cell"><div class="dd-bar" title="${esc(defs.map((d) => `${fmt(counts[d.k] || 0)} ${d.label.toLowerCase()}`).join(" · "))}">${spans}</div><b>${pct(counts[lead || defs[0].k], T)}</b></div>`;
  }
  function card(title, defs, counts, caption, src, link, o) {
    const T = total(defs, counts);
    const chart = o && o.pie ? `<div class="dd-donut">${pieSvg(defs, counts)}</div>` : `<div class="dd-donut">${donutSvg(defs, counts)}<div class="dd-center"><b>${pct(counts[defs[0].k], T)}</b><small>${esc(caption)}</small></div></div>`;
    const btn = o && o.app ? [].concat(link || []).filter(Boolean).map((l) => `<button type="button" class="dd-link" ${l.attr || ""}>${esc(l.text)} →</button>`).join("") : "";
    return `<section class="dd-card" aria-label="${esc(title)}"><h4>${esc(title)}</h4>${chart}${legend(defs, counts)}${btn}<p class="dd-src">${esc(src)}</p></section>`;
  }
  const pill = (text, kind) => `<span class="dd-pill${kind ? ` ${kind}` : ""}">${esc(text)}</span>`;
  const stateChip = (r) => r.live ? `<span class="dd-state live">Live · ${plural(r.pol.enf, "enforced", "enforced")}</span>` : r.pol.ro ? `<span class="dd-state ro">Report-only · ${r.pol.ro}</span>` : r.pol.off ? '<span class="dd-state off">Off only</span>' : '<span class="dd-state off">Not targeted</span>';
  function readinessCell(r, m, o) {
    if (!r.pol.ro) return stateChip(r);
    const rd = r.readiness;
    if (!rd) return `${stateChip(r)}<div class="mini muted">${m.readinessRead ? "not read for this group" : (o.app ? "🌊 Read readiness →" : "readiness not read")}</div>`;
    if (rd.verdict === "none") return `${stateChip(r)}<div class="mini muted">no forecast</div>`;
    const text = rd.verdict === "notyet" ? `${fmt(rd.locked)} locked out · ${fmt(rd.prompted)} prompted` : rd.verdict === "friction" ? `0 locked out · ${fmt(rd.prompted)} prompted` : rd.verdict === "ready" ? `${fmt(rd.unchanged)} evaluated, nobody stopped` : `silent — no data (${fmt(rd.silent)} without sign-ins)`;
    const kind = rd.verdict === "notyet" ? "bad" : rd.verdict === "friction" ? "warn" : rd.verdict === "ready" ? "ok" : "muted";
    const open = o.app && r.id ? ` data-dd-wave="${esc(r.id)}" title="Open 🌊 Who is the wave on this group"` : "";
    return `${stateChip(r)}<div style="margin-top:4px"><span class="dd-pill ${kind}"${open}>${esc(VERDICT[rd.verdict])} · ${esc(text)}</span></div>`;
  }
  // Taken out by exclusions (0.5.0): reached / by an exclusion / scoped out
  // by design, the two counts in words, and the toggle to the per-policy lines.
  function takenCell(r, o, count) {
    if (!r.members) return '<span class="mini muted">—</span>';
    const sc = r.scoped || 0, ex = r.excl || 0;
    const words = [ex ? `${count(r, "bypass", ex)} by an exclusion` : "", sc ? `<span class="muted">${fmt(sc)} scoped out by design</span>` : ""].filter(Boolean).join(" · ");
    const n = (r.exclLines || []).length;
    const tog = n ? (o.app ? `<div><button type="button" class="dd-link mini" data-dd-excl="${esc(r.id)}" aria-expanded="${o.exOpen && o.exOpen.has(r.id) ? "true" : "false"}">${o.exOpen && o.exOpen.has(r.id) ? "▾" : "▸"} on which policies (${fmt(new Set(r.exclLines.map((l) => l.policy)).size)})</button></div>` : "") : "";
    return `${bar(SER.taken, { in: Math.max(0, r.members - ex - sc), ex, sc }, "ex")}${words ? `<div class="mini">${words}</div>` : ""}${tog}`;
  }
  const KIND = { scope: "scoped out — another deploy group", bg: "BreakGlass", ca: "CA*-Exclusion group", group: "another group", user: "user, direct", role: "directory role" };
  // The per-policy lines under a row: in the app when its toggle is open,
  // in the export always, folded in a details (works without script).
  function exclRow(r, o) {
    const L = r.exclLines || [];
    if (!L.length) return "";
    if (o.app && !(o.exOpen && o.exOpen.has(r.id))) return "";
    const st = { enf: "enforced", ro: "report-only", off: "off" };
    const note = (l) => l.kind === "scope" ? '<span class="mini muted">by design — the policy is aimed at the rest of the group</span>'
      : l.kind === "bg" ? '<span class="mini muted">expected</span>'
      : l.state === "ro" ? '<span class="mini muted">report-only — not a bypass yet</span>'
      : l.kind === "role" ? '<span class="mini muted">a role exclusion — check it is the sync or emergency role</span>'
      : `<span class="dd-pill warn">standing bypass</span>${o.app ? (l.kind === "user" ? ` <button type="button" class="dd-link mini" data-dd-wave="${esc(r.id)}" data-dd-wavefilter="bypass">names in 🌊 →</button>` : l.excludedId ? ` <button type="button" class="dd-link mini" data-dd-cg="${esc(l.excluded)}">open in 👥 →</button>` : "") : ""}`;
    const tbl = `<table class="cg-table dd-table dd-extable"><thead><tr><th>Policy</th><th>State</th><th>Excluded</th><th>What it is</th><th class="dd-num">${esc(keyOf(r.name))} members taken out</th><th></th></tr></thead><tbody>
      ${L.map((l) => `<tr><td><b>${esc(l.policy)}</b> <span class="mini muted">${esc(l.policyName === l.policy ? "" : String(l.policyName).replace(l.policy, "").replace(/^-/, ""))}</span></td><td>${esc(st[l.state])}</td><td><code>${esc(l.excluded)}</code></td><td><span class="dd-pill${l.kind === "scope" ? " dd-scope" : ""}">${esc(KIND[l.kind])}</span></td><td class="dd-num">${fmt(l.n)}</td><td>${note(l)}</td></tr>`).join("")}
      </tbody></table><p class="mini muted" style="margin:6px 0 0">One line per policy and excluded object; a member under several lines is one person in the row's counts. Off policies are left out. Scoped out = the policy excludes another deploy group: those members are covered by their own group's policies, so it is neither in the exclusions pie nor a standing bypass.</p>`;
    return `<tr class="dd-exrow"><td colspan="7">${o.app ? tbl : `<details><summary>On which policies ${esc(r.name)} is excluded (${fmt(L.length)})</summary>${tbl}</details>`}</td></tr>`;
  }
  // The groups a deploy group is nested in — a chip each; a deploy group's
  // chip jumps to its row, one outside CAD-SEC-U-DG-* is grey. The tooltip
  // is the path: the policies that reach this group through that parent.
  function nestedInLine(r, o) {
    if (!r.found) return "";
    if (!r.nestedIn || !r.nestedIn.length) return '<div class="mini muted">nested in nothing</div>';
    const st = { enf: "enforced", ro: "report-only", off: "off" };
    const chip = (a) => {
      const v = (r.via || []).find((x) => x.id === a.id) || { policies: [] };
      const tip = `${a.name}${a.dg ? "" : " — not a deploy group; its policies still count"}\n${v.policies.length ? v.policies.map((p) => `${p.seq || p.name} · ${st[p.state]}`).join("\n") : "no policy includes it"}`;
      const cls = `dd-pill dd-up${a.dg ? "" : " dd-up-out"}`;
      return o.app && a.dg ? `<button type="button" class="${cls}" data-dd-jump="${esc(a.id)}" title="${esc(tip)}">↑ ${esc(a.label)}</button>` : `<span class="${cls}" title="${esc(tip)}">↑ ${esc(a.label)}</span>`;
    };
    return `<div class="dd-upline"><span class="mini muted">nested in</span> ${r.nestedIn.map(chip).join("")}</div>`;
  }
  // Under the policy bar: how many of those policies are on the group
  // itself and how many come from a group it is nested in.
  function viaLine(r) {
    const inh = (r.via || []).filter((v) => v.n);
    if (!inh.length) return "";
    const d = r.polDirect.enf + r.polDirect.ro + r.polDirect.off;
    return `<div class="mini muted">${d ? fmt(d) : "<b>0</b>"} direct · ${inh.map((v) => `${fmt(v.n)} via ${esc(v.label)}`).join(" · ")}</div>`;
  }
  function lookCell(r, o) {
    if (!r.look.length) return '<span class="mini muted">—</span>';
    return r.look.map((l) => `<span class="dd-pill ${l.kind === "two" || l.kind === "disabled" || l.kind === "untargeted" ? "bad" : l.kind === "bypass" ? "warn" : l.kind === "through" ? "ok" : ""}"${o.app && r.id && l.kind !== "info" && l.kind !== "through" ? ` data-dd-wave="${esc(r.id)}" data-dd-wavefilter="${l.kind === "bypass" ? "bypass" : l.kind === "two" ? "twowaves" : "look"}"` : ""}>${esc(l.text)}</span>`).join(" ");
  }

  function covStrip(m, o) {
    const c = m.cov, all = !!o.all && m.total.disabled > 0;
    const T = all ? m.total.enabled + m.total.disabled : m.total.enabled, D = m.total.disabled;
    const k = (d) => `<span${d.k === "out" ? ' class="dd-out"' : ""}><i style="background:${col(d.c)}"></i><b>${fmt(c[d.k])}</b> ${esc(d.label.toLowerCase())} · ${pct(c[d.k], T)}${o.app && c[d.k] && LISTS[d.k] ? ` <button type="button" class="dd-link" data-dd-list="${LISTS[d.k]}">list them →</button>` : ""}</span>`;
    const dis = `<span><i class="dd-dis"></i><b>${fmt(D)}</b> disabled · not reached today · ${pct(D, T)}${o.app && D ? ` <button type="button" class="dd-link" data-dd-list="disabled">list them →</button>` : ""}</span>`;
    const tog = o.app && D ? `<div class="dd-ctrl dd-view"><button type="button" class="fchip${all ? "" : " active"}" data-dd-all="0" title="Enabled accounts: what a policy reaches today">Reached today · enabled</button><button type="button" class="fchip${all ? " active" : ""}" data-dd-all="1" title="Every account, disabled ones included">Everything · incl. disabled</button></div>` : "";
    const tip = SER.cov.map((d) => `${fmt(c[d.k])} ${d.label.toLowerCase()}`).concat(all ? [`${fmt(D)} disabled`] : []).join(" · ");
    return `<div class="dd-cov"><div><div class="dd-big">${fmt(T)}<small>${all ? "accounts in the tenant, disabled included" : "enabled users in the tenant"}</small></div></div><div>${tog}
      <div class="dd-bar dd-bar-lg" title="${esc(tip)}">${SER.cov.map((d) => c[d.k] ? `<span style="flex:${c[d.k]} 0 0;background:${col(d.c)}"></span>` : "").join("")}${all ? `<span class="dd-dis" style="flex:${D} 0 0"></span>` : ""}</div>
      <div class="dd-kl">${SER.cov.map(k).join("")}${all ? dis : ""}
      <span class="muted">${all ? "" : `${fmt(D)} disabled, not counted${o.app && D ? ` <button type="button" class="dd-link" data-dd-list="disabled">list them →</button>` : ""} · `}${fmt(m.total.guests)} guests counted</span></div>
      ${missingLine(m, c)}</div></div>`;
  }
  // Under the strip: what exactly is missing for the two gaps.
  function missingLine(m, c) {
    const bits = [];
    if (c.out) bits.push(`<span class="dd-out">Left out:</span> in no CAD-SEC-U-DG-* group — ${fmt(m.outBy.member)} members · ${fmt(m.outBy.guest)} guests`);
    if (c.none) {
      const top = m.noPolicyBy.slice(0, 4).map((g) => `${esc(g.name)} ${fmt(g.n)}`).join(" · ");
      bits.push(`<b>No live policy:</b> a policy missing on ${fmt(m.noPolicyBy.length)} ${m.noPolicyBy.length === 1 ? "group" : "groups"} — ${top}${m.noPolicyBy.length > 4 ? ` · +${fmt(m.noPolicyBy.length - 4)} more` : ""}`);
    }
    return bits.length ? `<div class="mini muted dd-miss">${bits.join("<br>")}</div>` : "";
  }
  // which coverage slice has a list behind it
  const LISTS = { none: "nopolicy", out: "leftout" };

  // A country row with sites split off says how its count was made; a site
  // row says it is counted there and not under its country.
  function splitLine(r) {
    if (r.split) { const sp = r.split; return `<div class="mini dd-split">${fmt(sp.total)} in the group − ${fmt(sp.deducted)} counted in its sites (${sp.sites.map((x) => `${esc(x.city)} ${fmt(x.n)}`).join(" · ")}) = <b>${fmt(r.members)} rest of ${esc(sp.code)}</b></div>`; }
    if (r.siteOf) return `<div class="mini muted">site of ${esc(r.siteOf)} — counted here, not under ${esc(r.siteOf)}</div>`;
    return "";
  }
  function groupsTable(m, o) {
    const rows = o.group ? m.groups.filter((r) => r.key === o.group) : o.region && m.regionsOn ? m.groups.filter((r) => r.region === o.region) : m.groups;
    const name = (r) => o.app && r.id ? `<button type="button" class="dd-link dd-name" data-dd-group="${esc(r.id)}" title="Open this group in 👥 CA groups">${esc(r.name)}</button>` : `<b>${esc(r.name)}</b>`;
    const count = (r, filter, n) => o.app && r.id && n ? `<button type="button" class="dd-link" data-dd-wave="${esc(r.id)}"${filter ? ` data-dd-wavefilter="${filter}"` : ""} title="Open 🌊 Who is the wave on this group">${fmt(n)}</button>` : fmt(n);
    return `<section class="dd-panel"><div class="dd-panel-head"><h4>Group by group</h4><span class="mini muted">Same colours as the charts · hover a bar for its counts · a count opens 🌊 with the group picked</span></div>
      <div class="dd-twrap"><table class="cg-table dd-table"><thead><tr><th>Deploy group</th><th class="dd-num">Members</th><th>Route in</th><th>Policies on it</th><th>Go-live readiness</th><th>Taken out by exclusions</th><th>Needs a look</th></tr></thead><tbody>
      ${rows.map((r) => `<tr${r.found ? "" : ' class="dd-missing"'}${o.app && r.id ? ` data-dd-row="${esc(r.id)}"` : ""}><td>${name(r)}<div class="mini muted">${r.found ? (r.nestedGroups ? esc(plural(r.nestedGroups, "group nested inside", "groups nested inside")) : "no group nested inside") : "not in this tenant"}${r.dynamic ? " · dynamic" : ""}</div>${splitLine(r)}${nestedInLine(r, o)}</td>
        <td class="dd-num">${count(r, "", r.members)}${r.split ? `<div class="mini muted">of ${fmt(r.split.total)}</div>` : ""}</td><td>${bar(SER.route, r.route)}</td><td>${bar(SER.pol, r.pol)}${viaLine(r)}</td><td>${readinessCell(r, m, o)}</td>
        <td>${takenCell(r, o, count)}</td><td>${lookCell(r, o)}</td></tr>${exclRow(r, o)}`).join("")}
      </tbody></table></div>
      <p class="mini muted" style="margin:8px 0 0">Readiness is 🌊 Who is the wave's verdict for the report-only policies on the group: locked out (named there), prompted, unchanged, silent — silent is no data, never safety. A live group with nothing left in report-only shows its enforced count. Route in and reach count members once per group; a person in two groups is in both rows.</p></section>`;
  }

  // The two lists only this page can make: who is in no deploy group, and
  // who is in one that no live policy includes (with the groups she is in).
  const listRowsOf = (m, kind) => kind === "disabled" ? m.disabledList : kind === "nopolicy" ? m.noPolicy : m.leftOut;
  // The search and filters of a list: text in name or UPN, member or guest,
  // department, country. f = { q, type, dept, country } — all optional.
  function listFilter(rows, f) {
    const g = f || {}, q = String(g.q || "").trim().toLowerCase();
    return rows.filter((r) => (!q || String(r.name).toLowerCase().includes(q) || String(r.upn).toLowerCase().includes(q))
      && (!g.type || r.type === g.type) && (!g.lic || (g.lic === "yes" ? r.lic === true : r.lic === false)) && (!g.dept || (g.dept === "-" ? !r.dept : r.dept === g.dept)) && (!g.country || (g.country === "-" ? !r.country : r.country === g.country)));
  }
  const tops = (rows, key) => { const c = new Map(); rows.forEach((r) => { const v = r[key] || "-"; c.set(v, (c.get(v) || 0) + 1); }); return [...c].sort((a, b) => b[1] - a[1] || String(a[0]).localeCompare(String(b[0]))); };
  const PAGE = 300;
  // The part of a list that changes while you type: the count, the rows and
  // the Show more button. The app swaps just this, so a search box keeps focus.
  function listBody(m, o, kind) {
    const np = kind === "nopolicy", dis = kind === "disabled";
    const all = listRowsOf(m, kind), rows = listFilter(all, o.lf);
    const cap = o.app ? PAGE * Math.max(1, o.lpage || 1) : 2000;
    const shown = rows.slice(0, cap);
    const who = (r) => o.app ? `<a href="#" class="dd-who" data-dd-who="${esc(r.upn)}" title="Open 🕵 Who is Anna to CA">${esc(r.name)}</a>` : `<b>${esc(r.name)}</b>`;
    const more = o.app && rows.length > shown.length ? `<p style="margin:8px 0 0"><button type="button" class="btn" data-dd-more="1">Show ${fmt(Math.min(PAGE, rows.length - shown.length))} more</button></p>` : "";
    const count = `<p class="mini muted dd-lcount" style="margin:0 0 6px">${rows.length === all.length ? plural(rows.length, "row") : `${fmt(rows.length)} of ${fmt(all.length)} match`}${rows.length > shown.length ? ` · showing ${fmt(shown.length)}` : ""}</p>`;
    if (!rows.length) return `${count}<p class="mini muted">${all.length ? "No one matches this search." : dis ? "Nobody — no disabled accounts." : np ? "Nobody — every deploy-group member is targeted by a live policy." : "Nobody — every enabled user is in a deploy group."}</p>`;
    return `${count}<div class="dd-twrap"><table class="cg-table dd-table"><thead><tr><th>Member</th><th>UPN</th><th>Type</th><th>Licence</th><th>Department</th><th>Country</th>${np || dis ? "<th>Deploy groups</th>" : ""}</tr></thead><tbody>
      ${shown.map((r) => `<tr><td>${who(r)}</td><td>${esc(r.upn)}</td><td>${esc(r.type)}</td><td>${r.lic === true ? "licensed" : r.lic === false ? "unlicensed" : '<span class="muted">—</span>'}</td><td>${r.dept ? esc(r.dept) : '<span class="muted">—</span>'}</td><td>${r.country ? esc(r.country) : '<span class="muted">—</span>'}</td>${np ? `<td>${esc(r.groups.join(", "))}</td>` : dis ? `<td>${r.groups.length ? esc(r.groups.join(", ")) : '<span class="muted">no deploy group</span>'}</td>` : ""}</tr>`).join("")}
      </tbody></table></div>${more}`;
  }
  // The list as CSV, with the search and filters applied (the app's Export button).
  function listCsv(m, kind, f) {
    const np = kind === "nopolicy", dis = kind === "disabled";
    const rows = [["upn", "name", "type", "licensed", "department", "country"].concat(np || dis ? ["deploy_groups"] : [])];
    listFilter(listRowsOf(m, kind), f).forEach((r) => rows.push([r.upn, r.name, r.type, r.lic === true ? "yes" : r.lic === false ? "no" : "", r.dept || "", r.country || ""].concat(np || dis ? [(r.groups || []).join("; ")] : [])));
    return rows.map((r) => r.map(csvCell).join(",")).join("\r\n");
  }
  // The two lists only this page can make: who is in no deploy group, and
  // who is in one that no live policy includes (with the groups she is in).
  function listTable(m, o, kind) {
    const np = kind === "nopolicy", dis = kind === "disabled";
    const rows = listRowsOf(m, kind);
    const title = dis ? `Disabled accounts, not counted — ${plural(rows.length, "user")}` : np ? `In a deploy group, no live policy — ${plural(rows.length, "enabled user")}` : `Left out — ${plural(rows.length, "enabled user")} in no deploy group`;
    const sub = dis ? "disabled accounts are never counted as left out — this shows where each one sits" : np ? "no enforced or report-only policy includes any of her deploy groups" : "the one list only this page can make";
    const f = o.lf || {};
    const opt = (list, cur, label) => `<option value="">${label}</option>${list.slice(0, 60).map(([v, n]) => `<option value="${esc(v)}"${cur === v ? " selected" : ""}>${esc(v === "-" ? "(none set)" : v)} · ${fmt(n)}</option>`).join("")}`;
    const ctrls = o.app && rows.length ? `<div class="dd-lfilters"><input type="search" class="dd-lq" data-dd-lq placeholder="Search name or UPN…" value="${esc(f.q || "")}" aria-label="Search the list">
      <select data-dd-lf="type" aria-label="Type"><option value="">Members and guests</option><option value="member"${f.type === "member" ? " selected" : ""}>Members only</option><option value="guest"${f.type === "guest" ? " selected" : ""}>Guests only</option></select>
      <select data-dd-lf="lic" aria-label="Licence"><option value="">Licensed and unlicensed</option><option value="yes"${f.lic === "yes" ? " selected" : ""}>Licensed only</option><option value="no"${f.lic === "no" ? " selected" : ""}>Unlicensed only</option></select>
      <select data-dd-lf="dept" aria-label="Department">${opt(tops(rows, "dept"), f.dept, "Any department")}</select>
      <select data-dd-lf="country" aria-label="Country">${opt(tops(rows, "country"), f.country, "Any country")}</select>
      <button type="button" class="btn" data-dd-lcsv="${kind}">Export CSV (filtered)</button></div>` : "";
    const head = o.app ? `<div class="dd-panel-head"><div><h4>${esc(title)}</h4><p class="mini muted" style="margin:0">${sub}</p></div>
      <div class="dd-ctrl"><button type="button" class="btn" data-dd-list="">Close</button></div></div>${ctrls}`
      : `<h4>${esc(title)}</h4>`;
    const foot = dis ? "Disabled accounts take no sign-in, so they are outside the coverage numbers. A disabled account still in a deploy group can be cleaned up in 👥 CA groups." : np ? "These are in the deployment but nothing reaches them yet — a policy on their group, or a move to a group that has one, is the deployment's own decision." : "Who is left out is this page's answer; which group each one belongs in is the deployment's own decision — 👥 CA groups adds members, and a name opens 🕵 for her whole picture. Licence is whether the account holds any assigned licence. Department and country are the directory's own fields, empty where nobody filled them in.";
    return `<section class="dd-panel dd-list" aria-label="${dis ? "Disabled" : np ? "No live policy" : "Left out"}">${head}
      <div class="dd-listbody">${listBody(m, o, kind)}</div>
      <p class="mini muted" style="margin:8px 0 0">${foot}</p></section>`;
  }
  const leftOutTable = (m, o) => listTable(m, o, "leftout");

  function exclTable(m, o) {
    const rows = m.exclList;
    if (!rows.length) return "";
    const empty = rows.filter((r) => !r.members).length, orphan = rows.filter((r) => r.orphan && r.members).length;
    const body = `<div class="dd-twrap"><table class="cg-table dd-table"><thead><tr><th>Group</th><th class="dd-num">Members</th><th>Used by</th><th class="dd-num">Of which in a deploy group</th><th></th></tr></thead><tbody>
      ${rows.filter((r) => r.members).slice(0, o.app ? 60 : 500).map((r) => `<tr><td><b>${esc(r.name)}</b>${r.scope ? '<div class="mini muted">a deploy group — excluding it scopes the policy, it is not a hole</div>' : ""}</td><td class="dd-num">${fmt(r.members)}</td><td>${r.usedBy.length ? esc(r.usedBy.slice(0, 3).join(" · ")) + (r.usedBy.length > 3 ? ` · +${r.usedBy.length - 3}` : "") : '<span class="muted">no policy</span>'}</td><td class="dd-num">${fmt(r.inDg)}</td><td>${r.orphan ? pill("orphan — nothing uses it", "bad") : m.biggest.includes(r.id) ? pill("largest hole", "warn") : ""}</td></tr>`).join("")}
      </tbody></table></div>`;
    const sum = `${plural(rows.length, "group")}, ${fmt(empty)} empty${orphan ? `, ${plural(orphan, "orphan")} with members` : ""}`;
    return o.app ? `<details class="dd-panel dd-fold"><summary>Exclusion groups on the policies — ${esc(sum)}</summary>${body}</details>` : `<section class="dd-panel"><h4>Exclusion groups on the policies — ${esc(sum)}</h4>${body}</section>`;
  }

  // The group filter. With a region list: one row per region — its chip
  // filters the page to the region, each group chip to the group; without
  // one, the flat row it always was.
  const groupChip = (r, o, label) => `<button type="button" class="fchip${o.group === r.key ? " active" : ""}" data-dd-chip="${esc(r.key)}">${esc(label)}${r.live ? " <small>live</small>" : r.pol.ro ? " <small>report-only</small>" : ""}</button>`;
  function chipsHtml(m, o, g1, R) {
    if (!o.app) return g1 ? `<p class="mini"><b>Group: ${esc(g1.name)}</b></p>` : R ? `<p class="mini"><b>Region: ${esc(R.name)}</b> — ${esc(R.keys.join(", "))}</p>` : "";
    const all = `<button type="button" class="fchip${o.group || o.region ? "" : " active"}" data-dd-chip="">All groups</button>`;
    if (!m.regionsOn || !m.regions.length) return `<div class="dd-chips" role="group" aria-label="Group filter">${all}${m.groups.filter((r) => r.found).map((r) => groupChip(r, o, short(r.name))).join("")}</div>`;
    const top = `<div class="dd-chips dd-rtop" role="group" aria-label="Region filter">${all}${m.regions.map((x) => `<button type="button" class="fchip${o.region === x.name ? " active" : ""}" data-dd-region="${esc(x.name)}">${esc(x.name)} <small>${fmt(x.groups)}</small></button>`).join("")}</div>`;
    const rowsOf = (x) => m.groups.filter((r) => r.found && r.region === x.name);
    const lines = m.regions.map((x) => `<div class="dd-rrow${o.region === x.name ? " on" : ""}"><button type="button" class="dd-rlab" data-dd-region="${esc(x.name)}" title="Filter the page to ${esc(x.name)}"><b>${esc(x.name)}</b><small>${x.name === CORE ? "not a country" : x.name === NOREGION ? "not in the region list" : `${fmt(x.live)} of ${fmt(x.groups)} live · ${fmt(x.cov.in)} users`}</small></button><div class="dd-chips">${rowsOf(x).map((r) => groupChip(r, o, keyOf(r.name))).join("")}</div></div>`).join("");
    return `${top}<div class="dd-rrows">${lines}</div>`;
  }
  const regionCov = SER.cov.filter((d) => d.k !== "out");
  // By region: one card per region — the coverage ring (no left-out slice,
  // left out has no region) and the exclusions pie, routes as in the card.
  function regionPanel(m, o) {
    if (!m.regionsOn || m.regions.length < 2) return "";
    const one = (x) => {
      const T = total(regionCov, x.cov);
      const tag = o.app ? "button" : "div";
      return `<${tag}${o.app ? ` type="button" data-dd-region="${esc(x.name)}"` : ""} class="dd-rcard${o.region === x.name ? " active" : ""}" aria-label="${esc(x.name)}"><b class="dd-rname">${esc(x.name)}</b><small class="mini muted">${plural(x.groups, "group")} · ${fmt(x.live)} live</small>
        <span class="dd-rcharts"><span class="dd-rdonut">${donutSvg(regionCov, x.cov, 96, 12)}<span class="dd-center"><b>${pct(x.cov.enf, T)}</b></span></span><span class="dd-rpie" title="Exclusions · ${fmt(x.exclMembers)} taken out">${pieSvg(SER.excl, x.excl, 56)}</span></span>
        <small class="mini">${fmt(x.cov.in)} users · ${fmt(x.exclMembers)} excluded</small></${tag}>`;
    };
    const leg = (defs) => defs.map((d) => `<span><i style="background:${col(d.c)}"></i>${esc(d.label)}</span>`).join("");
    return `<section class="dd-panel" aria-label="By region"><div class="dd-panel-head"><h4>By region</h4><span class="mini muted">${o.app ? "Click a region to filter the page · " : ""}ring: coverage of the region's users · small pie: exclusions · a person in two regions counts in both · left out of every deploy group has no region</span></div>
      <div class="dd-rgrid">${m.regions.map(one).join("")}</div><div class="dd-kl dd-rleg">${leg(regionCov)}<span class="muted">·</span>${leg(SER.excl)}</div></section>`;
  }
  // The region list as the ⚙ Regions panel shows it (app.js paints the
  // buttons around it): one line per region, its codes and cities.
  function regionListHtml(list) {
    const order = regionOrderOf(list);
    if (!order.length) return '<p class="mini muted">No regions — the chips stay one row.</p>';
    return `<table class="cg-table dd-table"><thead><tr><th>Region</th><th>Country codes · cities</th></tr></thead><tbody>${order.map((n) => `<tr><td><b>${esc(n)}</b></td><td>${list.filter((r) => r.region === n).map((r) => `<span class="dd-pill">${esc(r.code)}${r.city ? ` · ${esc(r.city)}` : ""}</span>`).join(" ")}</td></tr>`).join("")}</tbody></table>`;
  }

  // What's missing (0.7.0): two lists, chosen by a segment — Missing (no
  // group, a twin missing) and Not live (a group no enforced policy
  // reaches). The region filter narrows both; the export carries both.
  const gapRows = (m, kind, region) => ((m.gaps && m.gaps[kind]) || []).filter((g) => !region || g.region === region);
  // What a Missing row lacks, in words — the same line on screen, in Copy list and in the CSV.
  function gapWhat(g) {
    if (g.kind === "nogroup") return `in the region list, no deploy group — ${g.wantInt}, ${g.wantExt}`;
    if (g.kind === "twin") return `twin missing — ${g.int ? g.wantExt : g.wantInt}`;
    const side = (s) => s === "INT" ? !g.int && !g.viaInt : !g.ext && !g.viaExt;
    return ["INT", "EXT"].filter(side).map((S) => `${S} side uncovered — no ${S === "INT" ? g.wantInt : g.wantExt} and no ${S === "INT" ? g.countryInt : g.countryExt} to fall back on`).join("; ");
  }
  const viaWhat = (g) => [g.viaInt ? `${keyOf(g.viaInt)} ${g.viaIntLive ? "live" : "not live"}` : `own ${keyOf(g.int)}`, g.viaExt ? `${keyOf(g.viaExt)} ${g.viaExtLive ? "live" : "not live"}` : `own ${keyOf(g.ext)}`].join(" · ");
  function gapsText(m, kind, region) {
    const L = gapRows(m, kind, region);
    if (kind === "missing") return [`Missing deploy groups${region ? ` · ${region}` : ""} — ${L.length}`, ...L.map((g) => `${g.region}\t${g.place}\t${gapWhat(g)}`)].join("\n");
    if (kind === "via") return [`Sites covered through their country group${region ? ` · ${region}` : ""} — ${L.length}`, ...L.map((g) => `${g.region}\t${g.place}\tno site group — covered by ${viaWhat(g)}`)].join("\n");
    return [`Deploy groups not live${region ? ` · ${region}` : ""} — ${L.length}`, ...L.map((g) => `${g.region}\t${g.group}\t${g.members} members\t${g.why}`)].join("\n");
  }
  function gapsCsv(m, kind, region) {
    const L = gapRows(m, kind, region);
    const rows = kind === "missing"
      ? [["region", "country_site", "gap", "int_group", "ext_group", "int_via", "ext_via", "what"], ...L.map((g) => [g.region, g.place, { nogroup: "no group", twin: "twin missing", site: "site side uncovered" }[g.kind], g.int || "", g.ext || "", g.viaInt || "", g.viaExt || "", gapWhat(g)])]
      : kind === "via" ? [["region", "country_site", "int_group", "ext_group", "int_via", "ext_via", "covered_by"], ...L.map((g) => [g.region, g.place, g.int || "", g.ext || "", g.viaInt || "", g.viaExt || "", viaWhat(g)])]
      : [["region", "deploy_group", "members", "state", "why"], ...L.map((g) => [g.region, g.group, g.members, g.state === "ro" ? "report-only only" : "no live policy", g.why])];
    return rows.map((r) => r.map(csvCell).join(",")).join("\r\n");
  }
  function gapsPanel(m, o) {
    if (!m.regionsOn || !m.gaps) return "";
    const region = o.region && m.regionsOn ? o.region : "";
    const mi = gapRows(m, "missing", region), vi = gapRows(m, "via", region), nl = gapRows(m, "notlive", region);
    const cell = (name, want, via) => name
      ? (o.app ? `<button type="button" class="dd-pill dd-gap-ok" data-dd-jumpname="${esc(name)}" title="Go to its row">${esc(keyOf(name))}</button>` : `<span class="dd-pill dd-gap-ok">${esc(keyOf(name))}</span>`)
      : via ? (o.app ? `<button type="button" class="dd-pill dd-gap-via" data-dd-jumpname="${esc(via)}" title="No site group — covered through ${esc(via)}; go to its row">via ${esc(keyOf(via))}</button>` : `<span class="dd-pill dd-gap-via">via ${esc(keyOf(via))}</span>`)
      : (o.app ? `<button type="button" class="dd-pill bad" data-dd-cg="${esc(want)}" title="Look for ${esc(want)} in 👥 CA groups — ② Create makes it">missing</button>` : `<span class="dd-pill bad" title="${esc(want)}">missing</span>`);
    const head5 = (last) => `<thead><tr><th>Region</th><th>Country · site</th><th>INT</th><th>EXT</th><th>${last}</th></tr></thead>`;
    const miTable = mi.length ? `<div class="dd-twrap"><table class="cg-table dd-table dd-gaps">${head5("Gap")}<tbody>${mi.map((g) => `<tr><td>${esc(g.region)}</td><td><b>${esc(g.place)}</b></td><td>${cell(g.int, g.wantInt, g.viaInt)}</td><td>${cell(g.ext, g.wantExt, g.viaExt)}</td><td class="mini">${esc(g.kind === "nogroup" ? "in the region list, no deploy group" : gapWhat(g))}</td></tr>`).join("")}</tbody></table></div>`
      : '<p class="mini muted">Nothing missing — every country and site in the region list has its INT and EXT group, or a site falls back on its country group.</p>';
    const viTable = vi.length ? `<div class="dd-twrap"><table class="cg-table dd-table dd-gaps">${head5("Covered by")}<tbody>${vi.map((g) => `<tr><td>${esc(g.region)}</td><td><b>${esc(g.place)}</b></td><td>${cell(g.int, g.wantInt, g.viaInt)}</td><td>${cell(g.ext, g.wantExt, g.viaExt)}</td><td class="mini">${esc(viaWhat(g))}</td></tr>`).join("")}</tbody></table></div>`
      : '<p class="mini muted">No site leans on its country group — every site in the region list has groups of its own.</p>';
    const nlTable = nl.length ? `<div class="dd-twrap"><table class="cg-table dd-table dd-gaps"><thead><tr><th>Region</th><th>Deploy group</th><th class="dd-num">Members</th><th>State</th><th>Why</th></tr></thead><tbody>${nl.map((g) => `<tr><td>${esc(g.region)}</td><td>${o.app ? `<button type="button" class="dd-link" data-dd-jumpname="${esc(g.group)}" title="Go to its row">${esc(g.group)}</button>` : `<b>${esc(g.group)}</b>`}</td><td class="dd-num">${fmt(g.members)}</td><td>${g.state === "ro" ? pill("report-only only", "warn") : pill("no live policy")}</td><td class="mini">${esc(g.why)}</td></tr>`).join("")}</tbody></table></div>`
      : '<p class="mini muted">Every deploy group here is live — an enforced policy reaches each one.</p>';
    const scope = region ? ` · ${esc(region)}` : "";
    if (!o.app) return `<section class="dd-panel" aria-label="What's missing"><h4>Missing${scope} — ${fmt(mi.length)}</h4>${miTable}<h4 style="margin-top:14px">Via country${scope} — ${fmt(vi.length)}</h4>${viTable}<h4 style="margin-top:14px">Not live${scope} — ${fmt(nl.length)}</h4>${nlTable}</section>`;
    const kind = o.gaps === "notlive" || o.gaps === "via" ? o.gaps : "missing";
    return `<section class="dd-panel" aria-label="What's missing"><div class="dd-panel-head"><div class="dd-ctrl"><h4>What's missing${scope}</h4>
      <button type="button" class="fchip${kind === "missing" ? " active" : ""}" data-dd-gaps="missing">Missing · ${fmt(mi.length)}</button><button type="button" class="fchip${kind === "via" ? " active" : ""}" data-dd-gaps="via">Via country · ${fmt(vi.length)}</button><button type="button" class="fchip${kind === "notlive" ? " active" : ""}" data-dd-gaps="notlive">Not live · ${fmt(nl.length)}</button></div>
      <div class="dd-ctrl"><button type="button" class="btn" data-dd-gapcopy="${kind}">Copy list</button><button type="button" class="btn" data-dd-gapcsv="${kind}">Export CSV</button></div></div>
      <p class="mini muted" style="margin:0 0 8px">${kind === "missing" ? "A country or site in the 🗺 region list with no deploy group, or with only one of its INT and EXT twins — a site counts as covered on a side where its country group exists. A missing chip looks the name up in 👥 CA groups." : kind === "via" ? "A site in the region list with no group of its own on a side, whose country group exists there — its people are counted and targeted through the country group. Not a gap; give it a site group only if it should go live on its own." : "A deploy group that exists and that no enforced policy reaches — report-only at best, or nothing at all."}</p>
      ${kind === "missing" ? miTable : kind === "via" ? viTable : nlTable}</section>`;
  }

  function html(m, opts) {
    const o = opts || {};
    const g1 = o.group ? m.groups.find((r) => r.key === o.group) : null;
    const R = !g1 && o.region && m.regionsOn ? (m.regions || []).find((x) => x.name === o.region) || null : null;
    const route = g1 ? g1.route : R ? R.route : m.route, pol = g1 ? g1.pol : R ? R.pol : m.pol, excl = g1 ? g1.exclBy : R ? R.excl : m.excl;
    const exclN = g1 ? g1.excl : R ? R.exclMembers : m.exclMembers;
    const chips = chipsHtml(m, o, g1, R);
    const out = m.cov.out, none = m.cov.none;
    const allV = !!o.all && m.total.disabled > 0;
    const cards = [
      R ? card(`Covered · ${R.name}`, regionCov, R.cov, "targeted by an enforced policy", `The ${R.name} groups' enabled members, each once, by her strongest state. Left out of every deploy group has no region — the strip above keeps the tenant's number.`, null, o) :
      card(allV ? "Covered · of every account, disabled included" : "Covered · of every enabled user", allV ? SER.cov.concat([{ k: "dis", label: "Disabled · not reached today", c: "blue" }]) : SER.cov, allV ? Object.assign({}, m.cov, { dis: m.total.disabled }) : m.cov, "targeted by an enforced policy", "Covered = in a CAD-SEC-U-DG-* group (transitive) that an enforced policy includes. Each enabled user (members and guests) counts once, by her strongest state; an off policy does not count. Targeted is not proof the policy applied — exclusions are in their own card.",
        [none ? { text: `${fmt(none)} with no live policy — list them`, attr: 'data-dd-list="nopolicy"' } : null, out ? { text: `${fmt(out)} left out — list them`, attr: 'data-dd-list="leftout"' } : null, allV ? { text: `${fmt(m.total.disabled)} disabled — list them`, attr: 'data-dd-list="disabled"' } : null], o),
      card(g1 ? `Route in · ${short(g1.name)}` : R ? `Route in · ${R.name}` : "Route in · how members got there", SER.route, route, "nested", "Direct membership vs. a group nested inside the deploy group.", null, o),
      card(g1 ? `Policies on ${short(g1.name)}` : R ? `Policies on the ${R.name} groups` : "Policies on the deploy groups", SER.pol, pol, "enforced", "Every policy that includes a deploy group, by state. Report-only on a live group is the go-live question.", null, o),
      card(g1 ? `Exclusions · ${short(g1.name)}` : R ? `Exclusions · ${R.name}` : "Exclusions · taken back out, by what", SER.excl, excl, "", `Deploy-group members an exclusion removes from at least one enforced or report-only policy on their group — ${fmt(exclN)}${g1 ? "" : ` of ${fmt(R ? R.cov.in : m.cov.in)}`}. First route wins: BreakGlass, then a CA*-Exclusion group, another group, a direct user, a role. Excluding another deploy group scopes the policy and is not counted here — see on which policies in the table.`, null, Object.assign({ pie: true }, o)),
    ].join("");
    const missing = m.notFound.length ? `<p class="dd-wait bad">Not in this tenant: ${esc(m.notFound.join(", "))} — 👥 CA groups ② Create makes them.</p>` : "";
    const list = o.app && (o.list === "leftout" || o.list === "nopolicy" || o.list === "disabled") ? listTable(m, o, o.list) : "";
    const allLists = !o.app ? listTable(m, o, "nopolicy") + listTable(m, o, "leftout") + listTable(m, o, "disabled") : "";
    const foot = `<p class="mini muted dd-foot">Group membership and policy reach are separate checks: a deploy-group member is a target, not proof the policy applied. A read time is not a sign-in time. Disabled accounts are counted apart and never as left out. Missing report-only data stays unknown — never counted as safe.</p>`;
    return `<div class="dd">${covStrip(m, o)}${chips}${regionPanel(m, o)}${gapsPanel(m, o)}<div class="dd-grid">${cards}</div>${missing}${list}${groupsTable(m, o)}${allLists}${exclTable(m, o)}${foot}</div>`;
  }

  // ------------------------------------------------------------- csv --
  function toCsv(m) {
    const rows = [["deploy_group", "found", "members", "direct", "nested", "enforced", "report_only", "off", "excluded", "excl_breakglass", "excl_ca_group", "excl_other_group", "excl_user", "excl_role", "readiness", "locked_out", "prompted", "needs_a_look", "nested_in", "policies_direct", "scoped_out", "region", "members_in_group", "counted_in_sites"]];
    m.groups.forEach((r) => rows.push([r.name, r.found, r.members, r.route.direct, r.route.nested, r.pol.enf, r.pol.ro, r.pol.off, r.excl, r.exclBy.bg, r.exclBy.ca, r.exclBy.group, r.exclBy.user, r.exclBy.role,
      r.readiness ? VERDICT[r.readiness.verdict] || "" : "", r.readiness ? r.readiness.locked : "", r.readiness ? r.readiness.prompted : "", r.look.map((l) => l.text).join("; "), (r.nestedIn || []).map((a) => a.name).join("; "), r.polDirect ? r.polDirect.enf + r.polDirect.ro + r.polDirect.off : "", r.scoped || 0, r.region || "", r.split ? r.split.total : r.members, r.split ? r.split.deducted : 0]));
    rows.push([]); rows.push(["exclusion_deploy_group", "policy", "state", "excluded", "kind", "members_taken_out"]);
    m.groups.forEach((r) => (r.exclLines || []).forEach((l) => rows.push([r.name, l.policyName, { enf: "enforced", ro: "report-only", off: "off" }[l.state] || l.state, l.excluded, l.kind, l.n])));
    if (m.regionsOn && m.regions.length) {
      rows.push([]); rows.push(["region", "groups", "live_groups", "users", "enforced", "report_only_only", "no_live_policy", "excluded", "excl_breakglass", "excl_ca_group", "excl_other_group", "excl_user", "excl_role"]);
      m.regions.forEach((x) => rows.push([x.name, x.groups, x.live, x.cov.in, x.cov.enf, x.cov.ro, x.cov.none, x.exclMembers, x.excl.bg, x.excl.ca, x.excl.group, x.excl.user, x.excl.role]));
    }
    rows.push([]); rows.push(["coverage", "enabled_users"]);
    SER.cov.forEach((d) => rows.push([d.label, m.cov[d.k]]));
    rows.push([]); rows.push(["no_live_policy_upn", "name", "type", "deploy_groups"]);
    (m.noPolicy || []).forEach((r) => rows.push([r.upn, r.name, r.type, r.groups.join("; ")]));
    rows.push([]); rows.push(["left_out_upn", "name", "type", "licensed", "department", "country"]);
    m.leftOut.forEach((r) => rows.push([r.upn, r.name, r.type, r.lic === true ? "yes" : r.lic === false ? "no" : "", r.dept || "", r.country || ""]));
    return rows.map((r) => r.map(csvCell).join(",")).join("\r\n");
  }

  // ------------------------------------------------------- export html --
  const CSS = `:root{--ink:#12331f;--muted:#5f7a67;--line:#dbe7de;--bg:#f2f7f3;--card:#fff;--soft:#eaf3ec;--green:#1e4729;
--dd-on:#3f7a24;--dd-report:#b8860b;--dd-off:#b04a3a;--dd-blue:#1f4e8f;--dd-na:#cdd8d0;--dd-track:#e4ece6;--dd-card:#fff;
--dd-c1:#3f7a24;--dd-c2:#2f5fb3;--dd-c3:#c2880a;--dd-c4:#b34d17;--dd-c5:#9c2a6a;--warn-bg:#fdf3c9;--warn-fg:#8a6d0b;--bad-bg:#f7e3df;--bad-fg:#8f2f1f;--ok-bg:#e5f3d9;color-scheme:light}
@media(prefers-color-scheme:dark){:root{--ink:#eaf3ec;--muted:#8ca991;--line:#26402f;--bg:#0c1811;--card:#14261a;--soft:#1a2f21;--green:#7fc98f;
--dd-on:#7fc98f;--dd-report:#e0b64f;--dd-off:#e58a78;--dd-blue:#8ab4e8;--dd-na:#4a574f;--dd-track:#22362a;--dd-card:#14261a;
--dd-c1:#6db57a;--dd-c2:#7a9ee8;--dd-c3:#d6a63a;--dd-c4:#e08050;--dd-c5:#e070a8;--warn-bg:#392f14;--warn-fg:#e8c766;--bad-bg:#3a231f;--bad-fg:#f0a091;--ok-bg:#1d3325;color-scheme:dark}}
*{box-sizing:border-box}body{margin:0;background:var(--bg);color:var(--ink);font:14px/1.5 Inter,system-ui,-apple-system,"Segoe UI",Roboto,Helvetica,Arial,sans-serif}
.wrap{max-width:1280px;margin:0 auto;padding:24px 16px}h1{font-size:26px;letter-spacing:-.5px;margin:4px 0}.eyebrow{font-size:11px;letter-spacing:.09em;text-transform:uppercase;font-weight:700;color:var(--muted);margin:0}
.meta,.mini{font-size:12px;color:var(--muted)}.muted{color:var(--muted)}b{font-weight:600}
.cg-table{width:100%;border-collapse:collapse;font-size:12.5px}.cg-table th{text-align:left;font-size:10.5px;letter-spacing:.06em;text-transform:uppercase;color:var(--muted);padding:7px 8px;border-bottom:1px solid var(--line)}
.cg-table td{padding:9px 8px;border-bottom:1px solid var(--line);vertical-align:top;overflow-wrap:anywhere}
${"" /* shared with css/app.css — keep the two in step */}
.dd-cov{display:grid;grid-template-columns:auto minmax(0,1fr);gap:6px 22px;align-items:center;padding:12px 16px;border-radius:10px;background:var(--soft);margin:0 0 14px}
.dd-big{font-size:30px;font-weight:700;line-height:1;font-variant-numeric:tabular-nums}.dd-big small{display:block;font-size:11.5px;font-weight:600;color:var(--muted);margin-top:4px}
.dd-kl{display:flex;flex-wrap:wrap;gap:4px 16px;font-size:12.5px;margin-top:6px}.dd-kl b{font-variant-numeric:tabular-nums}.dd-kl i{display:inline-block;width:10px;height:10px;border-radius:3px;vertical-align:-1px;margin-right:5px}
.dd-out{color:var(--bad-fg);font-weight:600}.dd-miss{margin-top:4px;line-height:1.5}.dd-lfilters{display:flex;flex-wrap:wrap;gap:8px;margin:0 0 10px}.dd-lfilters input,.dd-lfilters select{font:inherit;font-size:13px;padding:5px 8px;border:1px solid var(--line,#ccd);border-radius:6px;background:var(--surface,#fff);color:inherit;max-width:240px}.dd-lq{min-width:220px}.dd-dis{background:repeating-linear-gradient(45deg,var(--dd-na),var(--dd-na) 3px,transparent 3px,transparent 6px);border:1px solid var(--dd-na);box-sizing:border-box}i.dd-dis{display:inline-block;width:10px;height:10px;border-radius:3px}.dd-view{margin-bottom:6px}@media(max-width:600px){.dd-cov{grid-template-columns:minmax(0,1fr)}}
.dd-grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:14px;margin-bottom:14px}@media(max-width:1100px){.dd-grid{grid-template-columns:repeat(2,minmax(0,1fr))}}@media(max-width:600px){.dd-grid{grid-template-columns:minmax(0,1fr)}}
.dd-panel,.dd-card{background:var(--card);border:1px solid var(--line);border-radius:10px;padding:16px;margin:0 0 16px;min-width:0}.dd-panel h4,.dd-card h4{margin:0 0 10px;font-size:13.5px}
.dd-card{display:flex;flex-direction:column;gap:10px}.dd-card h4{margin:0}.dd-panel-head{display:flex;flex-wrap:wrap;justify-content:space-between;gap:10px;margin-bottom:10px;align-items:baseline}.dd-panel-head h4{margin:0}
.dd-donut{position:relative;width:148px;height:148px;margin:0 auto}.dd-svg{display:block;width:148px;height:148px}
.dd-center{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;pointer-events:none}.dd-center b{font-size:26px;font-weight:700;line-height:1;font-variant-numeric:tabular-nums}.dd-center small{font-size:11px;color:var(--muted);margin-top:4px;max-width:90px}
.dd-leg{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:6px}.dd-leg li{display:grid;grid-template-columns:12px minmax(0,1fr) auto 36px;gap:8px;align-items:center;font-size:12.5px}
.dd-leg b{text-align:right;font-variant-numeric:tabular-nums}.dd-leg small{text-align:right;color:var(--muted)}.dd-sw{display:block;width:10px;height:10px;border-radius:3px}
.dd-src{font-size:11px;color:var(--muted);margin:0;border-top:1px solid var(--line);padding-top:8px}.dd-wait{color:var(--muted);font-size:12.5px}.dd-wait.bad{color:var(--bad-fg)}
.dd-twrap{overflow-x:auto}.dd-num{white-space:nowrap;font-variant-numeric:tabular-nums;text-align:right}
.dd-cell{display:flex;align-items:center;gap:8px;min-width:120px}.dd-cell b{min-width:34px;text-align:right;font-variant-numeric:tabular-nums}
.dd-bar{display:flex;gap:2px;height:10px;flex:1 1 auto;min-width:60px}.dd-bar span{display:block;height:10px}.dd-bar span:first-child{border-radius:4px 0 0 4px}.dd-bar span:last-child{border-radius:0 4px 4px 0}.dd-bar-lg,.dd-bar-lg span{height:14px}
.dd-state{display:inline-block;font-size:11.5px;font-weight:600;padding:2px 9px;border-radius:999px;background:var(--soft);white-space:nowrap}.dd-state.live{color:var(--dd-on)}.dd-state.ro{color:var(--dd-report)}.dd-state.off{color:var(--muted)}
.dd-pill{display:inline-block;font-size:11px;font-weight:600;padding:1px 8px;border-radius:999px;border:1px solid var(--line);white-space:nowrap;margin:1px 2px 1px 0}.dd-pill.warn{background:var(--warn-bg);color:var(--warn-fg);border-color:transparent}.dd-pill.bad{background:var(--bad-bg);color:var(--bad-fg);border-color:transparent}.dd-pill.ok{background:var(--ok-bg);color:var(--dd-on);border-color:transparent}.dd-pill.muted{color:var(--muted)}
.dd-exrow>td{background:var(--soft);padding:6px 10px 10px}.dd-extable{background:var(--card,#fff)}.dd-extable th{font-size:10px}.dd-pill.dd-scope{background:var(--soft);color:var(--muted)}.dd-upline{margin-top:3px}.dd-pill.dd-up{background:#eaf2ff;color:#1e4fa3;border-color:#c9dbfb;font:inherit;font-size:11px;font-weight:600;cursor:default}button.dd-pill.dd-up{cursor:pointer}.dd-pill.dd-up-out{background:transparent;color:var(--muted);border-style:dashed}tr.dd-flash td{background:var(--ok-bg)}@media(prefers-color-scheme:dark){.dd-pill.dd-up{background:#1b2a44;color:#9fc0f5;border-color:#2c4670}}
.dd-foot{margin:8px 0 0}.dd-missing td{opacity:.6}.dd-link{font:inherit;font-size:12.5px;font-weight:600;color:var(--dd-on);background:none;border:0;padding:0;cursor:pointer;text-align:left}.dd-name{font-size:13px}
.dd-chips{display:flex;flex-wrap:wrap;gap:6px;margin:0 0 14px}.dd-ctrl{display:flex;flex-wrap:wrap;gap:8px;align-items:center}details.dd-fold summary{cursor:pointer;font-weight:600;font-size:13px}details.dd-fold[open] summary{margin-bottom:10px}
.dd-who{color:var(--dd-on);font-weight:600;text-decoration:none}
.dd-rtop{margin-bottom:6px}.dd-rrows{margin:0 0 14px}.dd-rrow{display:grid;grid-template-columns:180px minmax(0,1fr);gap:10px;align-items:start;padding:7px 6px;border-top:1px solid var(--line)}.dd-rrow.on{background:var(--warn-bg)}.dd-rrow .dd-chips{margin:0}.dd-rlab{font:inherit;text-align:left;background:none;border:0;padding:3px 0;cursor:pointer;color:inherit}.dd-rlab b{display:block;font-size:13px}.dd-rlab small{display:block;font-size:11.5px;color:var(--muted)}
.dd-rgrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(180px,1fr));gap:10px}.dd-rcard{font:inherit;color:inherit;display:flex;flex-direction:column;align-items:center;gap:4px;padding:10px;border:1px solid var(--line);border-radius:10px;background:var(--card);text-align:center;cursor:pointer}.dd-rcard.active{border:2px solid var(--dd-report);padding:9px}.dd-rname{font-size:13px}.dd-rcharts{display:flex;align-items:center;gap:8px}.dd-rdonut{position:relative;width:96px;height:96px}.dd-rdonut .dd-svg{width:96px;height:96px}.dd-rdonut .dd-center b{font-size:18px}.dd-rpie .dd-svg{width:56px;height:56px}.dd-rleg{margin-top:10px}.dd-pill.dd-gap-ok{background:var(--ok-bg);color:var(--dd-on);border-color:transparent;cursor:pointer}.dd-pill.dd-gap-via{background:var(--soft);color:var(--muted);border-color:transparent;cursor:pointer}button.dd-pill{font:inherit;font-size:11px;font-weight:600;cursor:pointer}@media(max-width:600px){.dd-rrow{grid-template-columns:minmax(0,1fr)}}`;

  function exportHtml(m, meta) {
    const mt = meta || {};
    const stamp = (t) => t ? new Date(t).toISOString().replace("T", " ").slice(0, 16) + " UTC" : "not read";
    return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(`Deployment dashboard — ${mt.tenant || "tenant"}`)}</title><style>${CSS}</style></head><body><div class="wrap">
<p class="eyebrow">Conditional Access · deployment dashboard</p><h1>${esc(mt.tenant || "Deployment dashboard")}</h1>
<p class="meta">Generated ${esc(stamp(mt.now || Date.now()))} · ${esc(mt.build || "")} · ENCA T54 Deployment dashboard${m.readAt ? ` · read ${esc(stamp(m.readAt))}` : ""}${m.readinessAt ? ` · readiness ${esc(stamp(m.readinessAt))}` : " · readiness not read"}</p>
${html(m, { app: false })}
<p class="meta">A snapshot, read only: it does not update and cannot change anything. It names users — share it like the tenant data it is.</p>
</div></body></html>`;
  }

  return { build, html, toCsv, listBody, listCsv, listFilter, exportHtml, readinessOf, keyOf, sortNames, ORDER, SER, VERDICT, CSS, DEFAULT_REGIONS, regionFor, parseRegionCsv, regionsCsv, regionListHtml, gapsText, gapsCsv };
})();
if (typeof module !== "undefined") module.exports = DeployDash;
