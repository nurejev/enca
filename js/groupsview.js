// ======================================================================
// 👥 Conditional Access groups — the LIST + DRAWER shell (T12 5.0).
//
// Seven tabs each started their own scan, and "who is in CA011-Exclusion"
// was three clicks and a 708 × 123 matrix. This view is the alternative:
// one tenant read, then a list of groups you act on, and a detail drawer
// that follows the row you clicked. Every engine underneath is unchanged —
// CaGroups.scan / loadMembers, Assign, the RMAU protect flow, the migrate
// plan, the CSV import — this file only renders; app.js routes the clicks
// into the existing flows with the selection carried across.
//
//   GroupsView.classify(row, ctx)      → { kind, kindLabel, flags[], attention }
//   GroupsView.render(model, opts)     → html (list + bulk bar + drawer)
//   GroupsView.chips(model, active)    → html
// model: { rows (scan rows + members/children when read), prot: Map|null,
//          policies: [{id, seq, name, state}], cat (active baseline) }
// opts:  { filter, q, sel:Set<name>, open:name|null, drTab, hist, drBusy }
// ======================================================================
const GroupsView = (() => {
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (m) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[m]));
  const STATE_LABEL = { enabled: "On", enabledForReportingButNotEnforced: "Report-only", disabled: "Off" };
  const STATE_CLS = { enabled: "on", enabledForReportingButNotEnforced: "ro", disabled: "off" };
  const dot = (c) => `<span class="wo-dot ${c}"></span>`;
  const pill = (n, cls) => `<span class="pill ${n ? cls : "zero"}">${n}</span>`;
  const tail = (n, len = 14) => { n = String(n || ""); return n.length <= len ? n : "…" + n.slice(-len + 1); };
  // a ref is {id, name} from the scan; the demo scan carries bare ids
  const norm = (p, ctx) => typeof p === "string" ? { id: p, name: (ctx.nameOf && ctx.nameOf(p)) || p } : (p || { id: "", name: "" });
  const refsOf = (r, ctx) => ({ include: (r.refs && r.refs.include || []).map((p) => norm(p, ctx)), exclude: (r.refs && r.refs.exclude || []).map((p) => norm(p, ctx)) });

  // Why a group its catalog does not define still counts as the baseline's
  // (CaGroups.knownNames, 25386). Nothing for the catalog's own groups.
  const BASIS_NOTE = {
    eadmins: "🚨 E-Admins, every baseline",
    "eadmins-target": "🚨 E-Admins policy target",
    deploy: "every baseline",
    convention: "the baseline's naming rule",
    repository: "the repository's group name",
  };
  const basisNote = (r) => (r && r.basis && BASIS_NOTE[r.basis]) || "";

  // What kind of group is this, in the baseline's own words.
  function classify(r, ctx) {
    const name = r.name || "", cat = ctx.cat;
    const isExcl = (() => { try { return !!(cat && cat.isExclusionGroup && cat.isExclusionGroup(name)); } catch { return false; } })() || /-Exclusions?$|-Exclusion-| - Exclude$/i.test(name);
    const ca = (name.match(/\bCA(\d{3,4})\b/) || [])[0] || "";
    let kind = "other", kindLabel = "";
    // A renamed-aside original — "(migrated 2026-09-10)", "(legacy …)" — is a
    // rollback, and a rollback that a policy STILL names is a migration that
    // did not finish its repoint: the policy targets the old group, whose
    // members are frozen in time. That is the loudest thing on the row.
    const archived = typeof CaGroups !== "undefined" && CaGroups.ARCHIVE_SUFFIX ? CaGroups.ARCHIVE_SUFFIX.test(name) : /\((?:legacy|nesting|migrated)\s+\d{4}-\d{2}-\d{2}\)\s*$/i.test(name);
    if (/BreakGlass|Emergency_Access/i.test(name)) { kind = "breakglass"; kindLabel = "break-glass"; }
    else if (/-DG-/i.test(name)) { kind = "deploy"; kindLabel = "deploy group"; }
    else if (/-Persona-|^CA-.*(Internals|Admins|Guests|ServiceAccounts|Externals)$/i.test(name)) { kind = "persona"; kindLabel = "persona group"; }
    else if (isExcl) { kind = "exclusion"; kindLabel = ca ? `exclusion for ${ca}` : "exclusion group"; }
    const prot = r.id && ctx.prot ? ctx.prot.get(r.id) : null;
    const R = refsOf(r, ctx);
    const incOn = R.include.filter((p) => ctx.stateOf(p.id) === "enabled").length;
    const excOn = R.exclude.filter((p) => ctx.stateOf(p.id) === "enabled").length;
    const flags = [];
    if (r.status === "missing") flags.push("missing");
    if (r.status === "dangling") flags.push("dangling");
    if (r.status === "extra") flags.push("extra");
    // empty: no members read, or — before any read — a direct-member count of 0 from the scan
    if (r.id && (r.memberTotal === 0 || (r.memberTotal == null && r.directTotal === 0))) flags.push("empty");
    if (r.id && (kind === "exclusion" || kind === "breakglass") && ctx.prot && !prot && !r.roleAssignable) flags.push("unprotected");
    if (r.roleAssignable) flags.push("roleassignable");
    // nested groups are known from the scan (nestedGroups, direct group
    // members) before any member read (children, from the transitive read)
    const nestedN = (r.children || r.nestedGroups || []).length;
    if (nestedN) flags.push("nested");
    if (r.dynamic) flags.push("dynamic");
    // drift: only the template-mismatch kind counts here — role-assignable
    // has its own chip and its own column, and 66 of them in Needs attention
    // would drown the dangling / unprotected / nested rows
    if (r.drift && !/^role-assignable/.test(r.drift)) flags.push("drift");
    if (r.nesting === "allowed" && kind === "exclusion") flags.push("nestingallowed");
    const refN = R.include.length + R.exclude.length;
    if (archived) { flags.push("archived"); if (refN) { flags.push("archivedref"); kindLabel = `archived original — still named by ${refN} polic${refN === 1 ? "y" : "ies"}: the migration's repoint did not finish here`; } else kindLabel = "archived original — rollback, delete via 🧹 Archived groups"; }
    // disableNesting read after the scan (loadNestingStates): "disabled" is
    // the state the baseline wants on every persona / exclusion group
    if (r.nesting === "disabled") flags.push("nestingdisabled");
    // a group nested inside an exclusion or break-glass group widens a
    // standing bypass by one membership change somewhere else — attention
    const attention = flags.some((f) => ["missing", "dangling", "unprotected", "drift", "archivedref"].includes(f)) || (nestedN > 0 && (kind === "exclusion" || kind === "breakglass"));
    return { kind, kindLabel, ca, isExcl, prot, incOn, excOn, flags, attention, nestedN };
  }

  const CHIPS = [
    // [key, label, pill colour, chip tone] — tone "warn" is a live bypass
    // (red), "sec" an unguarded one (amber); the chip carries it even idle
    ["all", "All", "zero"], ["attention", "⚠ Needs attention", "red", "warn"], ["missing", "Missing from tenant", "amber"], ["dangling", "Referenced but gone", "red"],
    ["empty", "Empty", "zero"], ["unprotected", "Not protected", "amber", "sec"], ["roleassignable", "Role-assignable", "zero"], ["nested", "↪ Has nested groups", "red", "warn"], ["nestingdisabled", "🚫 Nesting disabled", "green"], ["archivedref", "🧹 Archived, still in policies", "red", "warn"], ["extra", "Not in the baseline", "zero"],
  ];
  function matches(r, c, filter) {
    if (filter === "all") return true;
    if (filter === "attention") return c.attention;
    return c.flags.includes(filter);
  }
  function chips(model, active) {
    const ctx = model.ctx;
    const counts = {};
    model.rows.forEach((r) => { const c = classify(r, ctx); CHIPS.forEach(([k]) => { if (matches(r, c, k)) counts[k] = (counts[k] || 0) + 1; }); });
    // the nesting-disabled count arrives after the scan, so the chip is always
    // there — a 0 after the read is an answer (none has it), not a hidden chip
    const nestRead = model.rows.some((r) => r.id && r.nesting !== undefined);
    return CHIPS.filter(([k]) => k === "all" || k === "nested" || (k === "nestingdisabled" && nestRead) || counts[k]).map(([k, l, cls, tone]) => `<button class="fchip${tone ? ` ${tone}` : ""}${active === k ? " active" : ""}" data-cgg-filter="${k}">${l} ${pill(counts[k] || 0, cls)}</button>`).join("");
  }

  // 🚫 on the row when disableNesting is set — the members column is where
  // nesting is otherwise talked about, so the two read together
  const noNest = (r) => r.nesting === "disabled" ? '<div class="mini" style="color:var(--on)" title="disableNesting is set: no group can be added as a member of this group">🚫 nesting disabled</div>' : "";
  function membersCell(r, c) {
    if (!r.id) return '<span class="mini muted">—</span>';
    if (r.memberError) return `<span class="mini" style="color:var(--off)">could not read</span>`;
    const pre = (r.members == null && r.nestedGroups && r.nestedGroups.length ? `<div class="mini" style="color:var(--off)" title="${esc(r.nestedGroups.map((g) => g.name).join(", "))}">↪ ${r.nestedGroups.length} nested group${r.nestedGroups.length === 1 ? "" : "s"}</div>` : "") + noNest(r);
    if (r.members == null) return `${r.directTotal === 0 ? '<b class="num">0</b><div class="mini muted">empty</div>' : `${r.directTotal != null ? `<b class="num">${r.directTotal}</b> <span class="mini muted">direct</span>` : '<span class="mini muted">not read</span>'} <button class="btn sm" data-cgg-read="${esc(r.name)}" title="Read the members of this group">read</button>`}${pre}`;
    const direct = r.directIds ? r.members.filter((m) => m.direct).length : null;
    const nested = r.directIds ? r.members.length - direct : null;
    const via = r.children && r.children.length ? ` via ${esc(tail(r.children[0].name))}${r.children.length > 1 ? ` +${r.children.length - 1}` : ""}` : "";
    return `<b class="num">${r.memberTotal}</b>${r.memberTotal > r.members.length ? ` <span class="mini muted">(first ${r.members.length})</span>` : ""}${direct != null && r.memberTotal ? `<div class="mini muted">${direct === r.memberTotal ? "all direct" : nested === r.memberTotal ? `all${via}` : `${direct} direct · ${nested}${via}`}</div>` : r.dynamic ? '<div class="mini muted">dynamic</div>' : ""}${noNest(r)}`;
  }
  // 32515 (T12 6.0): which workloads lean on the group — CA, PIM-buddy,
  // Global Secure Access — as badges above the detail, whatever the scope,
  // so a group two workloads use reads as one. ctx.usesOf is app.js's; a
  // model without it (the tests, an older caller) shows no badge.
  const USE_LABEL = { ca: ["CA", "Named by a Conditional Access policy"], pim: ["PIM", "A PIM-SG group of the " + BASELINE_BRAND + " PIM framework"], gsa: ["GSA", "Used by Global Secure Access — assigned on the Microsoft traffic profile or targeted by a compliant-network policy"] };
  function useBadges(r, ctx) {
    const u = ctx.usesOf ? ctx.usesOf(r) : [];
    // 32611: in the PIM-buddy scope, which baseline designs carry the group
    const d = ctx.designsOf ? ctx.designsOf(r) : [];
    const ds = d.map((x) => `<span class="cgg-dsg" title="${esc(`In the ${x.label} design`)}">${esc(x.short)}</span>`).join("");
    return u.length || ds ? `<div class="cgg-uses">${u.map((k) => `<span class="cgg-use ${k}" title="${esc(USE_LABEL[k][1])}">${USE_LABEL[k][0]}</span>`).join("")}${ds}</div>` : "";
  }
  function pimCell(p) {
    if (!p) return "";
    const roles = p.roles.length ? p.roles.map((x) => `<div>${esc(x)}</div>`).join("") : '<div class="muted">no role</div>';
    return `<div class="mini cgg-pim">${roles}${p.active == null ? '<div class="muted">members: read in 🎖 Roles &amp; assignments</div>' : `<div class="muted">${p.eligible} eligible · ${p.active} active</div>`}</div>`;
  }
  function usedByCell(r, ctx) {
    return useBadges(r, ctx) + (ctx.pimOf ? pimCell(ctx.pimOf(r)) : "") + caCell(r, ctx);
  }
  function caCell(r, ctx) {
    const { include: inc, exclude: exc } = refsOf(r, ctx);
    if (!inc.length && !exc.length) return ctx.usesOf && ctx.usesOf(r).length ? "" : '<span class="mini muted">no policy</span>';
    const one = (p) => { const st = ctx.stateOf(p.id); return `<b>${esc(ctx.seqOf(p.id) || p.name)}</b> ${st ? `<span class="wo-state ${STATE_CLS[st]}">${dot(STATE_CLS[st])}${STATE_LABEL[st]}</span>` : ""}`; };
    const parts = [];
    if (exc.length) parts.push(`excluded by ${exc.length === 1 ? one(exc[0]) : `<b>${exc.length}</b>`}`);
    if (inc.length) parts.push(`included by ${inc.length === 1 ? one(inc[0]) : `<b>${inc.length}</b>`}`);
    return `<span class="mini">${parts.join("<br>")}</span>`;
  }
  function protCell(r, c, ctx) {
    if (!r.id) return '<span class="mini muted">—</span>';
    if (c.prot) return `<span class="res nc" title="${esc(c.prot.auName)}">🔒 ${esc(c.prot.auName.replace(/^CAB-SEC-RMAU-/i, "RMAU-"))}</span>`;
    if (r.roleAssignable) return '<span class="mini" style="color:var(--warn-fg)">role-assignable</span>';
    if (!ctx.prot) return '<span class="mini muted">not read</span>';
    if (c.kind === "exclusion" || c.kind === "breakglass") return '<span class="res wp">not protected</span>';
    return '<span class="mini muted">n/a</span>';
  }
  // Which row carries the 📞 Rule action. The tool's OWN alias list decides —
  // TeamsDev.ALIASES, the same list isAlias() uses inside it — so a tenant
  // that named the group CAB-SEC-U-SharedDevices still gets the action. The
  // substring test is only the fallback for a tenant whose name is not on that
  // list at all; ⌘K reaches the tool either way.
  const isTeamsShared = (name) => {
    const n = String(name || "").toLowerCase();
    try {
      if (typeof TeamsDev !== "undefined" && TeamsDev.ALIASES) {
        if (TeamsDev.ALIASES.some((x) => String(x).toLowerCase() === n)) return true;
      }
    } catch { /* the module is not loaded in a fork that dropped it */ }
    return /teamsshareddevices|shareddevices/i.test(n);
  };
  function rowActions(r, c) {
    const a = [];
    if (!r.id && r.template) a.push(`<button class="btn sm primary" data-cgg-act="create" data-cgg-name="${esc(r.name)}">＋ Create</button>`);
    if (r.status === "dangling") a.push(`<button class="btn sm" data-cgg-act="restore" data-cgg-name="${esc(r.name)}" title="Restore the reference in 👥 Assign">🔁 Restore</button>`);
    if (r.id && c.kind === "deploy") a.push(`<button class="btn sm" data-cgg-act="wave" data-cgg-name="${esc(r.name)}" title="Open 🌊 Who is the wave to CA">🌊</button>`);
    // 📞 T35, folded in at build 25349. It was a tile for one action on ONE row:
    // ② Create already makes this group with the Teams rule, and T35 rebuilds
    // that rule from the licences the tenant actually holds. So it is offered
    // where the group is — and nowhere else, because on any other row the
    // button would mean nothing.
    if (r.id && isTeamsShared(r.name)) a.push(`<button class="btn sm" data-cgg-act="teamsdev" data-cgg-name="${esc(r.name)}" title="📞 Rebuild the membership rule from the device licences this tenant holds">📞 Rule</button>`);
    a.push(`<button class="btn sm" data-cgg-act="menu" data-cgg-name="${esc(r.name)}" title="More actions for this group">⋯</button>`);
    return a.join(" ");
  }
  function statusCell(r, c) {
    const S = { present: ["present", "nc"], missing: ["missing", "wp"], dangling: ["gone", "wb"], extra: ["present", "nc"] };
    const [l, cls] = S[r.status] || [r.status, ""];
    // the word "drift" said nothing; say what is off. The role-assignable
    // case is already in the Protection column, so it is not repeated here.
    const d = r.drift && !/^role-assignable/.test(r.drift) ? r.drift : "";
    return `<span class="res ${cls}">${l}</span>${d ? `<div class="mini" style="color:var(--warn-fg)" title="${esc(d)}">${/dynamic/.test(d) ? "assigned, template is dynamic" : esc(d)}</div>` : ""}`;
  }

  // Column sort. No sort chosen = needs-attention first, then name. A chosen
  // column sorts by its value, name as the tie-break; click again to flip.
  const STATUS_ORDER = { missing: 0, dangling: 1, present: 2, extra: 3 };
  function sorter(sort) {
    if (!sort || !sort.key) return (a, b) => (b.c.attention - a.c.attention) || a.r.name.localeCompare(b.r.name);
    const dir = sort.dir < 0 ? -1 : 1;
    const val = ({ r, c }) => {
      switch (sort.key) {
        case "status": return STATUS_ORDER[r.status] ?? 9;
        case "members": return r.memberTotal ?? r.directTotal ?? -1;
        case "usedby": return (r.refs ? (r.refs.include || []).length + (r.refs.exclude || []).length : r.refCount) || 0;
        case "prot": return c.prot ? 0 : r.roleAssignable ? 1 : c.flags.includes("unprotected") ? 3 : 2;
        default: return null;
      }
    };
    return (a, b) => {
      if (sort.key === "name") return dir * a.r.name.localeCompare(b.r.name);
      const x = val(a), y = val(b);
      return (x === y ? 0 : dir * (x < y ? -1 : 1)) || a.r.name.localeCompare(b.r.name);
    };
  }
  function list(model, o) {
    const ctx = model.ctx;
    const rows = model.rows.map((r) => ({ r, c: classify(r, ctx) }))
      .filter(({ r, c }) => matches(r, c, o.filter))
      .filter(({ r }) => !o.q || r.name.toLowerCase().includes(o.q) || (r.id || "").toLowerCase().includes(o.q) || (r.members || []).some((m) => (m.name || "").toLowerCase().includes(o.q) || (m.upn || "").toLowerCase().includes(o.q)))
      .sort(sorter(o.sort));
    const allSel = rows.length && rows.every(({ r }) => o.sel.has(r.name));
    return `<div class="list-card cgg-list"><div class="gu-tw" style="border:0;border-radius:0"><table class="plist cgg-tbl">
      <thead><tr><th style="width:28px"><input type="checkbox" class="cgg-chk" data-cgg-selall="1"${allSel ? " checked" : ""} title="Select every group in this view"></th>${[["name", "Group"], ["status", "Status"], ["members", "Members"], ["usedby", "Used by"], ["prot", "Protection"]].map(([k, l]) => `<th class="cgg-sort${o.sort && o.sort.key === k ? " on" : ""}" data-cgg-sort="${k}" title="Sort by ${l.toLowerCase()}">${l}${o.sort && o.sort.key === k ? (o.sort.dir < 0 ? " ▼" : " ▲") : ""}</th>`).join("")}<th></th></tr></thead>
      <tbody>${rows.map(({ r, c }) => `<tr class="cgg-row${o.open === r.name ? " open" : ""}${o.sel.has(r.name) ? " sel" : ""}" data-cgg-row="${esc(r.name)}">
        <td><input type="checkbox" class="cgg-chk" data-cgg-sel="${esc(r.name)}"${o.sel.has(r.name) ? " checked" : ""}></td>
        <td><b>${esc(r.name)}</b><div class="mini muted">${esc([c.kindLabel, basisNote(r), r.roleAssignable ? "role-assignable" : "", r.dynamic ? "dynamic" : "", r.status === "extra" ? "not in baseline" : "", r.status === "missing" && r.sources.length ? `expected by ${r.sources.join(", ")}` : ""].filter(Boolean).join(" · "))}</div></td>
        <td>${statusCell(r, c)}</td>
        <td>${membersCell(r, c)}</td>
        <td>${usedByCell(r, ctx)}</td>
        <td>${protCell(r, c, ctx)}</td>
        <td class="cgg-acts">${rowActions(r, c)}</td>
      </tr>`).join("") || `<tr><td colspan="7" class="mini muted" style="padding:16px">No group matches ${o.filter === "all" ? "the search" : "this filter"}.</td></tr>`}</tbody></table></div>
      <p class="mini muted" style="padding:8px 14px">${rows.length} of ${model.rows.length} groups · sorted needs-attention first · click a row for its detail and the actions bar, tick rows to act on more</p></div>`;
  }

  // The bar shows for the ticked rows — or, with nothing ticked, for the
  // row that is open in the drawer, so a click is enough to act on a group.
  function bulkBar(model, o) {
    const sel = o.sel.size ? o.sel : (o.open ? new Set([o.open]) : (o.engine ? new Set() : null));
    if (!sel) return "";
    const n = sel.size;
    const rows = model.rows.filter((r) => sel.has(r.name));
    const missing = rows.filter((r) => !r.id && r.template).length;
    const unread = rows.filter((r) => r.id && r.members == null).length;
    return `<div class="cgg-bulk">
      <b>${o.engine ? `${esc(o.engine)} <span class="mini" style="font-weight:400;opacity:.8">· ${o.sel.size ? `${n} selected` : esc(o.open)}${o.sheetFull ? "" : " — tick rows above, the matrix follows"}</span>` : o.sel.size ? `${n} selected` : `${esc(o.open)} <span class="mini" style="font-weight:400;opacity:.8">(open — tick rows to act on more)</span>`}</b>
      ${unread ? `<button class="btn" data-cgg-bulk="read">👥 Read members${unread < n ? ` (${unread})` : ""}</button>` : ""}
      <button class="btn" data-cgg-bulk="compare" title="The members × groups matrix for the selected groups">⊞ Compare selected</button>
      <button class="btn" data-cgg-bulk="assign">🎯 Assign to policies…</button>
      <button class="btn" data-cgg-bulk="rmau">🔒 Protect in RMAU…</button>
      <button class="btn" data-cgg-bulk="migrate">🧹 Migrate off role-assignable…</button>
      <button class="btn" data-cgg-bulk="csv">📥 Import members (CSV)…</button>
      <span class="spacer"></span>
      ${missing ? `<button class="btn primary" data-cgg-bulk="create">＋ Create ${missing} missing</button>` : ""}
      ${o.engine ? `<button class="btn" data-cgg-sheetsize title="${o.sheetFull ? "Half height — the list stays visible above and the matrix follows your ticks" : "Full height"}">${o.sheetFull ? "▁ Half" : "⤢ Full"}</button> <button class="btn" data-cgg-back title="Close and go back to the list">✕ Close</button>` : `<button class="btn" data-cgg-bulk="clear" title="${o.sel.size ? "Clear the selection" : "Close"}">✕</button>`}
    </div>`;
  }

  // ---------------------------------------------------------- drawer --
  function drawer(model, o) {
    const ctx = model.ctx;
    if (!o.open) return `<div class="list-card cgg-drawer cgg-empty"><p class="mini muted">Click a group for its members, policies, protection and history.</p></div>`;
    const r = model.rows.find((x) => x.name === o.open);
    if (!r) return "";
    const c = classify(r, ctx);
    const tabs = [["members", `Members${r.memberTotal != null ? ` (${r.memberTotal})` : ""}`], ["policies", `Policies (${refsOf(r, ctx).include.length + refsOf(r, ctx).exclude.length})`], ["protection", "Protection"], ["history", "History"]];
    const facts = [];
    if (r.id && r.members) { const d = r.directIds ? r.members.filter((m) => m.direct).length : null; facts.push(`<span class="wo-fact">${r.memberTotal} member${r.memberTotal === 1 ? "" : "s"}${d != null ? ` · <b>${d} direct · ${r.memberTotal - d} nested</b>` : ""}</span>`); }
    if (c.prot) facts.push(`<span class="wo-fact">Protected <b>${esc(c.prot.auName)}</b></span>`);
    else if (r.id && ctx.prot && (c.kind === "exclusion" || c.kind === "breakglass") && !r.roleAssignable) facts.push('<span class="wo-fact warn">not protected</span>');
    if (r.roleAssignable) facts.push('<span class="wo-fact warn">role-assignable</span>');
    if (r.dynamic) facts.push(`<span class="wo-fact">dynamic</span>`);
    if (c.excOn && r.memberTotal) facts.push(`<span class="wo-fact warn">excluded from <b>${c.excOn}</b> enforced polic${c.excOn === 1 ? "y" : "ies"} — every member is a standing bypass</span>`);
    const head = `<div class="cgg-drhead">
      <div><div class="wo-name">${esc(r.name)}</div>
        <div class="mini muted">${esc([c.kindLabel || (r.status === "extra" ? "not in the baseline" : "group"), basisNote(r)].filter(Boolean).join(" · "))}${r.id ? ` · <span class="uupn">${esc(r.id)}</span>` : " · not in this tenant"}${r.description ? ` · ${esc(r.description)}` : ""}</div>
        <div class="wo-facts">${facts.join("")}</div></div>
      <div class="wo-actions">${r.id ? `<button class="btn sm" data-cgg-act="analyzer" data-cgg-name="${esc(r.name)}" title="🔗 User or Group analyzer — everything that points at this group">🔗</button>` : ""}<button class="btn sm" data-cgg-close title="Close">✕</button></div>
    </div>
    <div class="cgg-dtabs">${tabs.map(([k, l]) => `<button class="${o.drTab === k ? "on" : ""}" data-cgg-dtab="${k}">${l}</button>`).join("")}</div>`;
    let body = "";
    if (o.drTab === "members") body = drawerMembers(r, c, o);
    else if (o.drTab === "policies") body = drawerPolicies(r, ctx);
    else if (o.drTab === "protection") body = drawerProtection(r, c, ctx);
    else body = drawerHistory(r, o);
    return `<div class="list-card cgg-drawer">${head}${body}</div>`;
  }

  function drawerMembers(r, c, o) {
    if (!r.id) return `<p class="mini muted">This group does not exist in the tenant yet.${r.template ? ' <button class="btn sm primary" data-cgg-act="create" data-cgg-name="' + esc(r.name) + '">＋ Create it</button>' : ""}</p>`;
    if (r.members == null) return `${r.nestedGroups && r.nestedGroups.length ? `<div class="wo-callout bad" style="margin:0 0 8px"><b>↪ ${r.nestedGroups.length} nested group${r.nestedGroups.length === 1 ? "" : "s"}:</b> ${r.nestedGroups.map((g) => esc(g.name)).join(", ")}. Whoever manages ${r.nestedGroups.length === 1 ? "that group" : "those groups"} decides who is in this one.</div>` : ""}<div class="run-prompt" style="padding:18px"><button class="btn primary" data-cgg-read="${esc(r.name)}">👥 Read the members</button><p class="mini muted">Transitive, first 500, with the nested groups they came through.</p></div>`;
    if (r.memberError) return `<p class="mini" style="color:var(--off)">Could not read the members: ${esc(r.memberError)}</p>`;
    // 6.4.0 (33206): a deployment group can take a GROUP as well — the
    // 👤 User | 👥 Group switch only shows on a deploy group (CAD-SEC-U-DG-*).
    const nestable = NESTABLE_KINDS.includes(c.kind) && !o.engine && !r.dynamic;
    const kindSw = nestable ? `<div class="cgg-addkind" style="margin:0 0 6px"><span class="seg sw" title="What to add to this deployment group">${[["user", "👤 User"], ["group", "👥 Group (nesting)"]].map(([k, l]) => `<button class="${(o.addKind || "user") === k ? "active" : ""}" data-cgg-addkind="${k}">${l}</button>`).join("")}</span></div>` : "";
    const addBox = o.engine ? '<p class="mini muted">Add and remove from the matrix below while Compare is open.</p>' : r.dynamic ? '<p class="mini muted">Dynamic group — the rule decides the membership.</p>'
      : nestable && o.addKind === "group" ? kindSw + nestBox(r, o)
      : kindSw + `<div class="cgg-add"><input id="cgAddUser" class="txt" list="cgUserSug" placeholder="Add a member — name or UPN" spellcheck="false" autocomplete="off"><input id="cgAddGroup" type="hidden" value="${esc(r.name)}"><button class="btn primary" id="cgAddGo">＋ Add</button></div>
        <p class="mini muted" style="margin:0 0 2px">Several at once: separate with <b>;</b> <b>,</b> or a new line — a column pasted from Excel or an Outlook To line works too.</p>
        <div id="cgAddLog" class="mini" style="margin:4px 0 6px">${o.addMsg ? `<span style="${o.addMsg.bad ? "color:var(--off)" : ""}">${o.addMsg.html}</span>` : ""}</div>`;
    // 5.10: find + order. A 10,530-member group showed as a wall of 500 names
    // with no way to answer "is Jonathan in here" short of scrolling. The box
    // filters what was read on every keystroke (app.js re-renders #cgMemTree
    // only, so the caret stays); the segment orders both the direct list and
    // each nested group's members. Only the tree below re-renders on input.
    const sort = o.memSort || "";
    const findBar = r.members.length ? `<div class="cgg-find">
        <input id="cgMemQ" class="txt" placeholder="Find a member — name or UPN" value="${esc(o.memQ || "")}" spellcheck="false" autocomplete="off" title="Filters the members read here as you type. Enter searches the whole group in the tenant when more were not read.">
        <span class="seg sw" title="Order the members">${[["", "As read"], ["name", "Name"], ["upn", "UPN"]].map(([k, l]) => `<button class="${sort === k ? "active" : ""}" data-cgg-msort="${k}">${l}</button>`).join("")}</span>
      </div>` : "";
    const hr = o.hist && o.hist.id === r.id && !o.hist.error ? o.hist : null;
    const addedBar = hr ? `<p class="mini muted" style="margin:4px 0">Added: from the last 30 days of the audit log${hr.more ? " (the newest events only — the group has more)" : ""}. A member with no add there was added earlier, or by the membership rule.</p>`
      : `<p class="mini muted" style="margin:4px 0"><button class="btn sm" data-cgg-hist="${esc(r.name)}">🕓 Show when each member was added</button> reads the last 30 days of the audit log (AuditLog.Read.All).</p>`;
    return `${addBox}${findBar}${r.members.length ? addedBar : ""}<div id="cgMemTree">${memberTree(r, c, o)}</div>`;
  }

  // ---- 👥 nest a group into a deployment group (6.4.0, 33206) -------------
  // A deployment group is where a policy is TRIALLED before it goes on for
  // the persona, so "the Finance pilot team" or "IT" as one entry is exactly
  // what you want there — instead of typing twenty names. Only deploy groups
  // get it: on an exclusion or break-glass group a nested group is a standing
  // bypass that widens without anybody touching the group (the ⚠ chip).
  const NESTABLE_KINDS = ["deploy"];
  function nestBox(r, o) {
    const block = r.roleAssignable ? "This group is role-assignable — Entra never allows a group inside one."
      : r.nesting === "disabled" ? "Nesting is disabled on this group (disableNesting is set), so Entra refuses a group as a member."
      : "";
    const log = `<div id="cgAddLog" class="mini" style="margin:4px 0 6px">${o.addMsg ? `<span style="${o.addMsg.bad ? "color:var(--off)" : ""}">${o.addMsg.html}</span>` : ""}</div>`;
    if (block) return `<p class="mini" style="color:var(--off);margin:0 0 6px">${esc(block)}</p><p class="mini muted" style="margin:0 0 6px">The toolbar's <b>🚀 Add to deploy groups</b> can add the group's users instead${r.roleAssignable ? "" : ", or switch nesting on for this deploy group (opt-in, undoable)"}.</p>${log}`;
    return `<div class="cgg-add"><input id="cgNestName" class="txt" list="cgNestSug" placeholder="Nest a group — group name or object id" spellcheck="false" autocomplete="off"><button class="btn primary" id="cgNestGo">＋ Nest group</button></div>
        <p class="mini muted" style="margin:0 0 2px">Everyone in that group — and in groups inside it — becomes a member of <b>${esc(r.name)}</b> through the nesting, so every policy trialled on it applies to them. From then on whoever manages that group also decides who is in here. Security groups only (no Microsoft 365 or distribution groups). Asks before it writes; the nested group gets a × below to take it out again.</p>
        ${log}`;
  }
  // Can group g be nested into row r? g as Graph returns it:
  // { id, displayName, groupTypes, securityEnabled, mailEnabled, isAssignableToRole, membershipRule }
  // → { ok, reason?, warnings[] }. Pure, so the rules are tested without a tenant.
  function nestCheck(r, g) {
    const no = (reason) => ({ ok: false, reason, warnings: [] });
    if (!r || !r.id) return no("This group does not exist in the tenant yet.");
    if (!g || !g.id) return no("No group to nest.");
    const gName = g.displayName || g.id;
    if (r.dynamic) return no(`<b>${esc(r.name)}</b> is a dynamic group — its membership is decided by the rule, not by hand.`);
    if (r.roleAssignable) return no(`<b>${esc(r.name)}</b> is role-assignable — Entra never allows a group inside a role-assignable group.`);
    if (r.nesting === "disabled") return no(`Nesting is disabled on <b>${esc(r.name)}</b> — Entra refuses a group as a member.`);
    if (g.id === r.id) return no("A group cannot be nested into itself.");
    const types = g.groupTypes || [];
    if (types.includes("Unified")) return no(`<b>${esc(gName)}</b> is a Microsoft 365 group — Entra does not nest a Microsoft 365 group into a security group. Use a security group with the same people.`);
    if (g.securityEnabled === false) return no(`<b>${esc(gName)}</b> is not a security group (a distribution list) — Conditional Access only follows security groups.`);
    const arch = typeof CaGroups !== "undefined" && CaGroups.ARCHIVE_SUFFIX ? CaGroups.ARCHIVE_SUFFIX : /\((?:legacy|nesting|migrated|merged)\s+\d{4}-\d{2}-\d{2}\)\s*$/i;
    if (arch.test(gName)) return no(`<b>${esc(gName)}</b> is the archived half of an earlier migration — nest the live group, the same name without the suffix.`);
    const inside = [...(r.nestedGroups || []), ...(r.children || [])];
    if (inside.some((x) => x.id === g.id)) return no(`<b>${esc(gName)}</b> is already nested in <b>${esc(r.name)}</b>.`);
    const warnings = [];
    if (types.includes("DynamicMembership") || g.membershipRule) warnings.push(`${gName} is dynamic — who comes in through it follows its membership rule.`);
    if (g.mailEnabled) warnings.push(`${gName} is a mail-enabled security group — its members are managed in Exchange.`);
    if (/-DG-/i.test(gName)) warnings.push(`${gName} is itself a deployment group — its trial members land in this one too.`);
    return { ok: true, warnings };
  }

  // The tree under the find bar — direct members, then each nested group.
  // With a query: only the matches, nested groups open by themselves on a
  // match and vanish when nothing inside them matches; and when the read was
  // capped, the tenant search block, because "not in the first 500" is not
  // "not a member". Rendered on its own by app.js on every keystroke.
  // 32511: when and by whom a member was added, from the audit log window the
  // History tab reads. Only after that read, and only for direct members.
  function addedNote(r, o, m) {
    const h = o.hist && o.hist.id === r.id && !o.hist.error ? o.hist : null;
    if (!h || !h.added) return "";
    const a = h.added[String(m.upn || "").toLowerCase()] || h.added[m.id];
    if (a) return ` · added ${esc(a.when)} by ${esc(a.by)}${a.byKind && a.byKind !== "user" ? " (" + esc(a.byKind) + ")" : ""}`;
    return h.more ? " · no add among the newest events read" : " · no add in the last 30 days (earlier, or by a rule)";
  }
  function memberTree(r, c, o) {
    if (!r.id || r.members == null || r.memberError) return "";
    const q = String(o.memQ || "").trim().toLowerCase();
    const hit = (m) => !q || (m.name || "").toLowerCase().includes(q) || (m.upn || "").toLowerCase().includes(q);
    const cmp = o.memSort === "name" ? (a, b) => (a.name || "").localeCompare(b.name || "", undefined, { sensitivity: "base" })
      : o.memSort === "upn" ? (a, b) => (a.upn || "").localeCompare(b.upn || "", undefined, { sensitivity: "base" }) : null;
    const order = (arr) => (cmp ? [...arr].sort(cmp) : arr);
    const direct = r.directIds ? r.members.filter((m) => m.direct) : r.members;
    const directShown = order(direct.filter(hit));
    const children = (r.children || []).map((ch) => {
      const ms = ch.members || [];
      const nameHit = !!q && (ch.name || "").toLowerCase().includes(q);
      const shown = order(q ? ms.filter(hit) : ms);
      return { ch, shown, nameHit, keep: !q || nameHit || shown.length > 0 };
    });
    const capped = r.memberTotal > r.members.length;
    const li = (m, kind, gname, gid) => `<li class="${kind}"><span><b>${esc(m.name)}</b>${m.disabled ? ' <span class="tag block">disabled</span>' : ""} <span class="mini muted">${esc(m.upn || "")}${gid === r.id ? addedNote(r, o, m) : ""}</span></span>${r.dynamic || (gid === "" && kind === "c") ? "" : `<button class="cgg-x" data-cgg-rm="${esc(m.id)}" data-cgg-rmgroup="${esc(gname)}" data-cgg-rmgid="${esc(gid || "")}" title="Remove from ${esc(gname)}">×</button>`}</li>`;
    const nMatch = directShown.length + children.reduce((n, x) => n + x.shown.length, 0);
    const countLine = q ? `<p class="mini muted cgg-findn">${nMatch === 0 ? "No match" : `${nMatch} match${nMatch === 1 ? "" : "es"}`} among the ${r.members.length} read${capped ? ` — <b>${r.memberTotal - r.members.length} more were not read</b>` : ""}.</p>` : "";
    const tree = `<ul class="cgg-tree">
      ${directShown.map((m) => li(m, "d", r.name, r.id)).join("")}
      ${direct.length ? (q && !directShown.length ? '<li class="d mini muted">no direct member matches</li>' : "") : '<li class="d mini muted">no direct members</li>'}
      ${children.filter((x) => x.keep).map(({ ch, shown }) => { const open = q ? true : (o.nestOpen || new Set()).has(ch.id); return `<li class="g"><span><button class="cgg-nest" data-cgg-nest="${esc(ch.id)}">${open ? "▾" : "▸"} <b>${esc(ch.name)}</b></button> <span class="mini muted">nested group · ${ch.memberTotal} member${ch.memberTotal === 1 ? "" : "s"}${ch.dynamic ? " · dynamic" : ""}${q ? ` · ${shown.length} match${shown.length === 1 ? "" : "es"}` : ""}${ch.error ? ` · could not read: ${esc(ch.error)}` : ""}</span></span>${r.dynamic ? "" : `<button class="cgg-x" data-cgg-unnest="${esc(ch.id)}" title="Take the nested group ${esc(ch.name)} out of ${esc(r.name)} — its members leave unless they are also in another way">×</button>`}</li>${open ? shown.map((m) => li(m, "c", ch.name, ch.dynamic ? "" : ch.id)).join("") + (ch.memberTotal > (ch.members || []).length ? `<li class="c mini muted">… ${ch.memberTotal - (ch.members || []).length} more${q ? " not read" : ""}</li>` : "") : ""}`; }).join("")}
      ${capped && !q ? `<li class="d mini muted">… ${r.memberTotal - r.members.length} more (first ${r.members.length} read) — type a name to search all ${r.memberTotal}</li>` : ""}
    </ul>`;
    const tenant = q && capped ? tenantBlock(r, q, o) : "";
    const bypass = c.excOn && r.memberTotal ? `<div class="wo-callout bad"><b>Standing bypass.</b> This group is excluded from ${c.excOn} enforced polic${c.excOn === 1 ? "y" : "ies"}, so all ${r.memberTotal} people here skip ${c.excOn === 1 ? "it" : "them"}.${children.length && (r.memberTotal - direct.length) > 0 ? ` ${r.memberTotal - direct.length} come in through a nested group — was excluding the whole group the intent?` : ""}</div>` : "";
    return `${countLine}${tree}${tenant}${bypass}<p class="mini muted" style="margin-top:8px">× asks first and says what the group is used for. A member under a nested group is removed from that nested group, not from ${esc(r.name)}; the × on a nested group's own line takes the whole group out of ${esc(r.name)}. Only this group is re-read afterwards.</p>`;
  }

  // The read stops at 500 of a bigger group, so a name that is not on screen
  // may still be a member. Graph answers that in one round trip (startswith on
  // name and UPN, plus a displayName search, direct and transitive) — a button,
  // or Enter in the box, never every keystroke: it is four requests a time.
  function tenantBlock(r, q, o) {
    const h = o.memHits;
    const mine = h && h.gid === r.id && h.q === q;
    if (!mine) return `<div class="cgg-tenant"><button class="btn sm" data-cgg-memfind="1">🔎 Search all ${r.memberTotal} members for “${esc(q)}”</button> <span class="mini muted">or press Enter in the box</span></div>`;
    if (h.busy) return `<div class="cgg-tenant mini muted">Searching all ${r.memberTotal} members for “${esc(q)}”…</div>`;
    if (h.err) return `<div class="cgg-tenant mini" style="color:var(--off)">The tenant search failed: ${esc(h.err)}</div>`;
    const hits = h.hits || [];
    if (!hits.length) return `<div class="cgg-tenant mini"><b>Not a member.</b> No user with a name or UPN starting with “${esc(q)}” is in ${esc(r.name)}, directly or through a nested group.</div>`;
    const li = (m) => {
      const via = m.direct ? "direct" : m.via ? `through <b>${esc(m.via.name)}</b>${m.via.dynamic ? " (dynamic)" : ""}` : "through a nested group";
      const rm = r.dynamic || (!m.direct && (!m.via || m.via.dynamic)) ? "" : `<button class="cgg-x" data-cgg-rm="${esc(m.id)}" data-cgg-rmgroup="${esc(m.direct ? r.name : m.via.name)}" data-cgg-rmgid="${esc(m.direct ? r.id : m.via.id)}" data-cgg-hit="1" title="Remove from ${esc(m.direct ? r.name : m.via.name)}">×</button>`;
      return `<li class="${m.direct ? "d" : "c"}"><span><b>${esc(m.name)}</b>${m.disabled ? ' <span class="tag block">disabled</span>' : ""} <span class="mini muted">${esc(m.upn || "")} · ${via}</span></span>${rm}</li>`;
    };
    return `<div class="cgg-tenant"><p class="mini" style="margin:0 0 4px"><b>In the tenant:</b> ${hits.length}${h.more ? "+" : ""} member${hits.length === 1 ? "" : "s"} of ${esc(r.name)} match “${esc(q)}”${h.more ? " (first 50 shown — type more of the name)" : ""}.</p><ul class="cgg-tree">${hits.map(li).join("")}</ul></div>`;
  }
  function drawerPolicies(r, ctx) {
    const row = (p, how) => { const st = ctx.stateOf(p.id); return `<tr><td><span class="pol-link" data-polid="${esc(p.id)}">${ctx.seqOf(p.id) ? `<b>${esc(ctx.seqOf(p.id))}</b> ` : ""}${esc(p.name)}</span></td><td>${how === "exclude" ? '<span class="wo-res blk">excluded</span>' : '<span class="wo-res nc">included</span>'}</td><td>${st ? `<span class="wo-state ${STATE_CLS[st]}">${dot(STATE_CLS[st])}${STATE_LABEL[st]}</span>` : '<span class="mini muted">not loaded</span>'}</td></tr>`; };
    const R = refsOf(r, ctx);
    const rows = R.exclude.map((p) => row(p, "exclude")).concat(R.include.map((p) => row(p, "include")));
    return rows.length ? `<div class="gu-tw"><table class="plist wo-tbl" style="min-width:0"><thead><tr><th>Policy</th><th>How</th><th>State</th></tr></thead><tbody>${rows.join("")}</tbody></table></div><p class="mini muted" style="margin-top:8px">Policy names open the card. To put this group on more policies: <button class="btn sm" data-cgg-act="assign" data-cgg-name="${esc(r.name)}">🎯 Assign to policies…</button></p>`
      : `<p class="mini muted">No policy references this group.${r.status === "extra" ? "" : " A baseline group nothing references is idle."} <button class="btn sm" data-cgg-act="assign" data-cgg-name="${esc(r.name)}">🎯 Assign to policies…</button></p>`;
  }
  function drawerProtection(r, c, ctx) {
    if (!r.id) return '<p class="mini muted">Not in the tenant yet.</p>';
    return nestingLine(r, c) + drawerProtectionAu(r, c, ctx);
  }
  // Group nesting is the other half of "who can widen this group": a
  // restricted unit guards the member list, disableNesting guards against a
  // group being put in it — so it is said here, above the unit.
  function nestingLine(r, c) {
    const st = r.nesting;
    if (r.roleAssignable) return '<p class="mini muted" style="margin:0 0 8px">Group nesting: <b>impossible</b> — Entra never allows a group inside a role-assignable group.</p>';
    if (st === "disabled") return '<p class="mini" style="margin:0 0 8px">Group nesting: <b style="color:var(--on)">🚫 disabled</b> — no group can be added as a member (disableNesting is set).</p>';
    if (st === "allowed") return `<p class="mini" style="margin:0 0 8px">Group nesting: <b${c.kind === "exclusion" || c.kind === "breakglass" ? ' style="color:var(--warn-fg)"' : ""}>allowed</b> — a group can be nested into this one${c.kind === "exclusion" || c.kind === "breakglass" ? `, which widens the ${c.kind === "breakglass" ? "break-glass" : "exclusion"} without touching it` : ""}. <button class="btn sm" data-cgg-act="nesting" data-cgg-name="${esc(r.name)}">🚫 Disable nesting</button></p>`;
    if (st === "unknown") return '<p class="mini muted" style="margin:0 0 8px">Group nesting: <b>not reported</b> — this directory does not return disableNesting (the property is not generally available).</p>';
    return '<p class="mini muted" style="margin:0 0 8px">Group nesting: reading…</p>';
  }
  function drawerProtectionAu(r, c, ctx) {
    if (c.flags.includes("archivedref")) return `<div class="wo-callout bad"><b>Archived original still in policies.</b> This is the renamed-aside copy a migration left as its rollback, and ${c.incOn + c.excOn ? "enabled " : ""}policies still name it — the repoint did not finish here (a policy Graph refuses to update keeps the old group). Open <b>🎯 Assign</b> to remove it from those policies and add the live group, then delete it via 🧹 Archived groups.</div>`;
    if (c.prot) return `<p>🔒 In <b>${esc(c.prot.auName)}</b> — a restricted management administrative unit. Its members can only be changed by a role scoped to that unit; tenant-wide admins cannot add themselves.</p>${r.roleAssignable ? '<div class="wo-callout"><b>Frozen.</b> Role-assignable and inside a restricted unit: its membership cannot be read or moved from here. Remove it from the unit first, then convert it.</div>' : ""}`;
    if (r.roleAssignable) return `<p>Role-assignable. A role-assignable group cannot be placed in a restricted unit — the baseline's answer is to <b>migrate</b> it to a plain group that the vault can hold.</p><button class="btn primary" data-cgg-act="migrate" data-cgg-name="${esc(r.name)}">🧹 Migrate off role-assignable…</button>`;
    if (!ctx.prot) return '<p class="mini muted">Protection was not read (the administrative-unit read failed or was refused).</p>';
    if (c.kind === "exclusion" || c.kind === "breakglass") return `<div class="wo-callout"><b>Not protected.</b> Anyone with a tenant-wide group role can add themselves to this ${c.kind === "breakglass" ? "break-glass" : "exclusion"} group and bypass ${c.excOn || "the"} polic${c.excOn === 1 ? "y" : "ies"}.</div><button class="btn primary" data-cgg-act="rmau" data-cgg-name="${esc(r.name)}">🔒 Protect in its persona's unit…</button>`;
    return '<p class="mini muted">Not an exclusion or break-glass group — protection in a restricted unit is not something the baseline asks for here.</p>';
  }
  function drawerHistory(r, o) {
    if (!r.id) return '<p class="mini muted">Not in the tenant yet.</p>';
    if (o.histBusy) return '<div class="run-prompt" style="padding:18px"><div class="spinner"></div><p class="mini muted">Reading the audit log…</p></div>';
    const h = o.hist && o.hist.id === r.id ? o.hist : null;
    if (!h) return `<div class="run-prompt" style="padding:18px"><button class="btn primary" data-cgg-hist="${esc(r.name)}">🕓 Read the last 30 days</button><p class="mini muted">Who added or removed members, and who changed the group — from the directory audit log (AuditLog.Read.All, asked once).</p></div>`;
    if (h.error) return `<p class="mini" style="color:var(--off)">${esc(h.error)}</p>`;
    if (!h.rows.length) return '<p class="mini muted">No change to this group in the audit window.</p>';
    return `<ul class="cgg-tree">${h.rows.slice(0, 100).map((x) => `<li class="d"><span><b>${esc(x.activity)}</b>${x.target ? ` — ${esc(x.target)}` : ""}<div class="mini muted">${esc(x.when)} · by ${esc(x.by)}${x.byKind && x.byKind !== "user" ? ` (${esc(x.byKind)})` : ""}${x.applied === false ? ` · <b>refused — nothing changed</b>` : ""}</div></span></li>`).join("")}</ul><p class="mini muted" style="margin-top:8px">${h.rows.length} event${h.rows.length === 1 ? "" : "s"}${h.more ? " (the newest 999; there are more)" : ""} · <a href="#" class="md-tool" data-tool="toolAudit">🕓 Change audit</a> has the field-level view.</p>`;
  }

  function render(model, o) {
    return `<div class="cgg-wrap">${list(model, o)}${drawer(model, o)}</div>`;
  }

  // 5.17 (32503, Mihai 9 Oct: can I add multiple users in a row with ;
  // separation?): the drawer's add box takes a LIST. Separators are ; , tab
  // and new line — a column pasted from Excel arrives as lines. An Outlook To
  // line ("Jansen, Eva" <eva@x.com>; …) gives the addresses in the brackets,
  // and its names are dropped first because they carry commas of their own.
  // The same entry twice (any case) is kept once, in the order typed.
  function splitMembers(text) {
    let s = String(text || "");
    const out = [], seen = new Set();
    const keep = (t) => {
      t = String(t || "").trim().replace(/^["']+|["']+$/g, "").trim();
      if (!t || seen.has(t.toLowerCase())) return;
      seen.add(t.toLowerCase()); out.push(t);
    };
    if (/<[^<>\s]+@[^<>\s]+>/.test(s)) {
      // name <addr> pairs first; whatever is left is a plain list
      s = s.replace(/[^;<>\r\n]*<([^<>\s]+@[^<>\s]+)>/g, (m, a) => `;${a};`);
    }
    s.split(/[;,\t\r\n]+/).forEach(keep);
    return out;
  }

  return { classify, chips, render, bulkBar, memberTree, splitMembers, nestCheck, NESTABLE_KINDS, CHIPS };
})();
