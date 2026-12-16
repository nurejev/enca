// ======================================================================
// Rendering: policy list, cards, matrix.
// ======================================================================
const Render = (() => {
  // The on-screen policy marks. These used to hard-code assets/logo-mark-*.svg,
  // which quietly defeated the whole point of js/branding.js: a fork with its
  // own mark still showed ours on every policy card. Export paths are separate
  // and stay neutral — they carry the CUSTOMER's tenant branding, never a
  // product logo (see opts.logo).
  //
  // dark=true is for the card header, which sits on the dark green band.
  function brandMark(px, dark) {
    // Brand.current, not BRANDING: under a per-audience override the two
    // differ, and the mark on a policy card must follow the chrome.
    const B = (typeof Brand !== "undefined" && Brand.current) || (typeof BRANDING !== "undefined" ? BRANDING : {});
    const src = (dark ? B.logoDark : B.logo) || B.logo;
    if (!src) return "";
    // the bundled marks are square; a wordmark keeps its aspect instead
    const style = B.logoWide
      ? `height:${px}px;width:auto;max-width:${px * 4}px;object-fit:contain`
      : "";
    return `<img src="${src}" ${B.logoWide ? "" : `width="${px}" height="${px}"`} style="${style}" alt="">`;
  }

  const esc = (s) => String(s).replace(/[&<>"']/g, (m) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[m]));
  const stateChip = (s) => `<span class="state ${s}">${LABELS.stateText[s]}</span>`;
  // Long lists (e.g. a policy targeting ~100 roles) flow inline instead of one
  // item per line, so an exported card still fits on a single page.
  const FLOW_AT = 10;
  const li = (items, cls) => {
    if (!items.length) return "";
    if (items.length > FLOW_AT) {
      const txt = items.map(x => (cls === "excl" ? "− " : "") + esc(x)).join(" · ");
      return `<li class="mini">${items.length} entries:</li><li class="flow${cls ? " " + cls : ""}">${txt}</li>`;
    }
    return items.map(i => `<li${cls ? ` class="${cls}"` : ""}>${cls === "excl" ? "− " : ""}${esc(i)}</li>`).join("");
  };

  function listRow(p, selected) {
    return `<tr>
        <td><input type="checkbox" data-sel="${esc(p.id)}" aria-label="Select ${esc(p.name)}" ${selected.has(p.id) ? "checked" : ""}></td>
        <td><button class="pname" data-open="${esc(p.id)}" title="${esc(p.name)}">${esc(p.name)}</button>
            <div class="mini">${p.seq}${p.usesNew ? ' · <span class="tag new">uses new CA settings</span>' : ""}</div></td>
        <td>${stateChip(p.state)}</td>
        <td class="mini" title="${esc(p.users.inc.join(", "))}${p.users.exc.length ? ` — excluded: ${esc(p.users.exc.join(", "))}` : ""}">${esc(p.users.inc[0] || "")}${p.users.inc.length > 1 ? ` <span class="muted">+${p.users.inc.length - 1} more</span>` : ""}${p.users.exc.length ? `<br><span class="excl-note">− ${p.users.exc.length} excluded</span>` : ""}</td>
        <td class="mini" title="${esc(p.apps.inc.join(", "))}">${esc(p.apps.inc.slice(0, 2).join(", "))}${p.apps.inc.length > 2 ? "…" : ""}</td>
        <td class="mini" title="${esc(p.grant.controls.join(", "))}">${esc(p.grant.controls[0] || "")}</td>
        <td class="mini">${p.modified}</td>
      </tr>`;
  }

  // ↩ Back to persona (n) on a persona header: n = the persona's policies on
  // a deployment group. Nothing when none is, or when no onTrial is given.
  function backBtn(key, items, opts) {
    const f = opts && typeof opts.onTrial === "function" ? opts.onTrial : null;
    if (!f) return "";
    let n = 0;
    for (const x of items) { try { if (f(x.p)) n++; } catch { /* not judged */ } }
    if (!n) return "";
    return ` <button class="btn sm dgback-btn" data-dgbackkey="${key}" title="Put ${n === 1 ? "the policy" : `all ${n} policies`} of this persona that ${n === 1 ? "sits" : "sit"} on a deployment group back on ${n === 1 ? "its" : "their"} own include — you pick which in the next step">↩ Back to persona (${n})</button>`;
  }

  // List view grouped by persona (CA number range), with a collapsible header row
  // and a group-level select checkbox.
  // opts.onTrial(p) (build 342, beta 34104): true for a policy whose include is one
  // deployment group (🚀 Trial / the Deployment groups import). A persona
  // with any gets ↩ Back to persona (n) on its header — the whole persona
  // back on its own include in one run (Pjotr, 16 Dec: "should also have an
  // option to do it per persona").
  function listRows(policies, selected, stateFilter, query, collapsed, opts) {
    // Match name + persona label, so "guest" finds Guest admins (named G_Admin).
    const hay = (p) => `${p.name} ${caGroup(p.name).label || ""}`.toLowerCase();
    const vis = policies
      .filter(p => stateFilter === "all" || p.state === stateFilter)
      .filter(p => !query || hay(p).includes(query));
    const groups = new Map();
    vis.forEach(p => {
      const g = caGroup(p.name);
      if (!groups.has(g.key)) groups.set(g.key, { label: g.label, items: [] });
      groups.get(g.key).items.push({ p, num: g.num });
    });
    return [...groups.entries()].sort((a, b) => a[0] - b[0]).map(([key, g]) => {
      const isCollapsed = collapsed && collapsed.has(String(key));
      const allSel = g.items.every(x => selected.has(x.p.id));
      let html = `<tr class="grouprow${isCollapsed ? " collapsed" : ""}" data-gkey="${key}">
        <td><input type="checkbox" data-gsel="${key}" aria-label="Select ${esc(g.label)}" ${allSel ? "checked" : ""} title="Select whole group"></td>
        <td colspan="6"><span class="caret">▶</span> <b>${esc(g.label)}</b> <span class="mini">${g.items.length} ${g.items.length === 1 ? "policy" : "policies"}${isCollapsed ? " · click to expand" : ""}</span>
          <button class="btn sm flow-btn" data-flowkey="${key}" title="Visual flow of what applies to this persona (incl. Global)">⑃ Apply flow</button>${backBtn(key, g.items, opts)}</td>
      </tr>`;
      if (!isCollapsed) html += g.items
        .sort((a, b) => (a.num ?? 1e9) - (b.num ?? 1e9) || a.p.name.localeCompare(b.p.name))
        .map(x => listRow(x.p, selected)).join("");
      return html;
    }).join("");
  }

  // The persona filter's chips (T01, build 25431). Pure, like stateChips: it
  // is handed the pool the OTHER filters already left, so a chip says how many
  // you would get by ticking it rather than how many exist in the tenant.
  //
  // Only the personas this tenant actually has get a chip — thirteen chips for
  // eight personas is noise, and a chip that can only read (0) promises rows
  // the tenant does not have. A persona that is ticked keeps its chip even at
  // zero, so the filter you just applied never vanishes under its own result.
  // Returns "" when there is nothing to filter BY: one persona is not a bar.
  function personaChips(pool, active) {
    const on = active instanceof Set ? active : new Set(active || []);
    const counts = new Map(), labels = new Map();
    for (const p of pool || []) {
      const g = caGroup(p.name), k = String(g.key);
      counts.set(k, (counts.get(k) || 0) + 1);
      if (!labels.has(k)) labels.set(k, g.label);
    }
    for (const k of on) if (!counts.has(k)) { counts.set(k, 0); labels.set(k, labels.get(k) || personaLabel(k)); }
    const keys = [...counts.keys()].sort((a, b) => +a - +b);
    if (keys.length < 2) return "";
    const total = (pool || []).length;
    return `<button class="fchip ${on.size ? "" : "active"}" data-persona="all" aria-pressed="${!on.size}" title="Clear the persona filter">All personas (${total})</button>`
      + keys.map((k) => `<button class="fchip ${on.has(k) ? "active" : ""}" data-persona="${k}" aria-pressed="${on.has(k)}">${esc(labels.get(k))} (${counts.get(k)})</button>`).join("");
  }
  // A persona's label with no policy left to read it from.
  const personaLabel = (key) => String(key) === "99999"
    ? "Other / unnumbered"
    : caGroup(`CA${String(+key).padStart(3, "0")}`).label;

  function stateChips(policies, active) {
    const counts = { all: policies.length, on: 0, report: 0, off: 0 };
    policies.forEach(p => counts[p.state]++);
    return [["all", "All"], ["on", "On"], ["report", "Report-only"], ["off", "Off"]]
      .map(([k, t]) => `<button class="fchip ${active === k ? "active" : ""}" data-state="${k}" aria-pressed="${active === k}">${t} (${counts[k]})</button>`).join("");
  }

  // Persona group from the CA number in the policy name (persona-based CA framework):
  // CA000-099 Global, CA100-199 Admins, CA200-299 Internals, CA300-399 Externals,
  // CA400-499 Guest users, CA500-599 Guest admins, CA600-699 M365 service accounts,
  // CA700-799 Azure service accounts, CA800-899 Corp service accounts,
  // CA900-999 Workload identities, CA1000-1099 DevOps.
  const CA_RANGES = {
    0: "Global", 100: "Admins", 200: "Internals", 300: "Externals",
    400: "Guest users", 500: "Guest admins", 600: "Microsoft 365 service accounts",
    700: "Azure service accounts", 800: "Corp service accounts",
    900: "Workload identities", 1000: "DevOps", 1100: "E-Admins",
    1200: "Factory workers",
  };
  const SMB_NAME = /^\(?(?:NEW|UP)?\)?\s*CA\d{3,4}-[A-Z]+-SMB-/i;
  function smbSection(name, n) {
    try {
      if (!SMB_NAME.test(String(name || "")) || typeof BASELINE_SMB === "undefined") return null;
      if (typeof Baseline === "undefined" || !Baseline.activeCatalogId || Baseline.activeCatalogId() !== "smb") return null;
      const p = (BASELINE_SMB.personas || []).find((x) => n >= x.lo && n <= x.hi);
      return p ? p.label : null;
    } catch { return null; }
  }
  // 33802 (Mihai 1 Dec: "joey ca300 is not external but serviceaccounts"):
  // Joey Verlinden's policies carry the persona as the SECOND segment of the
  // name (CA300-ServiceAccounts-…, CA400-GuestUsers-…) and his blocks are not
  // the Limon-IT ranges — CA300 is service accounts, CA500 is agents. The
  // name is the authority (BASELINE_JOEY.personaOfPolicy, the same rule his
  // catalog routes groups by). His shape cannot be mistaken for ours: every
  // Limon-IT name has a KIND segment first (CA300-GRANT-Externals-…).
  const JOEY_NAME = /^\(?(?:NEW|UP)?\)?\s*CA\d{3,4}-(Global|Admins|Internals|ServiceAccounts|GuestUsers|Guests|Agents)-/i;
  function joeySection(name) {
    try {
      if (!JOEY_NAME.test(String(name || "")) || typeof BASELINE_JOEY === "undefined" || !BASELINE_JOEY.personaOfPolicy) return null;
      const code = BASELINE_JOEY.personaOfPolicy(BASELINE_JOEY, name);
      const p = code && (BASELINE_JOEY.personas || []).find((x) => x.code === code);
      return p ? p.label : null;
    } catch { return null; }
  }
  const CUSTOM_KEY = 8000;
  const CUSTOM_LABEL = "Custom policies · CUS (CA800–CA899)";
  const CUS_NAME = /^\(?(?:NEW|UP)?\)?\s*CA\d{3,4}-[A-Z]+-CUS-/i;
  function isCustomName(name) {
    try { return typeof CUSTOM_POLICIES !== "undefined" ? CUSTOM_POLICIES.is(String(name || "").replace(/^\(?(NEW|UP)\)\s*/i, "")) : CUS_NAME.test(String(name || "")); } catch { return false; }
  }
  function caGroup(name) {
    const m = /CA(\d{3,4})/i.exec(name || "");
    if (!m) return { key: 99999, num: null, label: "Other / unnumbered" };
    const n = +m[1];
    // build 341 (beta 34103, R95 — Pjotr 15 Dec: policies with CUS in the name go
    // under their own persona, Custom policies): a custom policy is grouped by
    // the CUS marker, never by the persona its number range would give it
    // (CA800–CA899 is Corp service accounts in the Limon-IT ranges). Its own
    // key, CUSTOM_KEY, sorts after every persona; the key read back as a name
    // ("CA8000", the persona chips and the apply flow do that) lands here too.
    if (n === CUSTOM_KEY || isCustomName(name)) return { key: CUSTOM_KEY, num: n === CUSTOM_KEY ? null : n, label: CUSTOM_LABEL };
    const base = Math.floor(n / 100) * 100;
    const hi = base + 99;
    // 32817 (R91, Mihai 19 Oct: "persona's are section in the smb"): under
    // the SMB Basic baseline a policy it claims (CAnnn-KIND-SMB-…) is grouped
    // under its SECTION — Base, Admins, Compliant network, Break-glass — not
    // under the CloudFellows persona the number range would give it.
    const sec = smbSection(name, n);
    if (sec) return { key: base, num: n, label: `${sec} (CA${String(base).padStart(3, "0")}–CA${String(hi).padStart(3, "0")})` };
    const jsec = joeySection(name);
    if (jsec) return { key: base, num: n, label: `${jsec} (CA${String(base).padStart(3, "0")}–CA${String(hi).padStart(3, "0")})` };
    const persona = CA_RANGES[base] || `CA${base}+`;
    return { key: base, num: n, label: `${persona} (CA${String(base).padStart(3, "0")}–CA${String(hi).padStart(3, "0")})` };
  }

  // Cards view grouped by CA number range, with a collapsible section header per persona.
  function groupedCards(vis, selected, collapsed, opts) {
    const groups = new Map();
    vis.forEach(p => {
      const g = caGroup(p.name);
      if (!groups.has(g.key)) groups.set(g.key, { label: g.label, items: [] });
      groups.get(g.key).items.push({ p, num: g.num });
    });
    return [...groups.entries()].sort((a, b) => a[0] - b[0]).map(([key, g]) => {
      const isCollapsed = collapsed && collapsed.has(String(key));
      const allSel = g.items.every(x => selected.has(x.p.id));
      return `<div class="cardgroup${isCollapsed ? " collapsed" : ""}" data-gkey="${key}">
        <input type="checkbox" data-gsel="${key}" aria-label="Select ${esc(g.label)}" ${allSel ? "checked" : ""} title="Select whole group">
        <span class="caret">▶</span><h3>${esc(g.label)}</h3>
        <span class="mini">${g.items.length} ${g.items.length === 1 ? "policy" : "policies"}${isCollapsed ? " · click to expand" : ""}</span>
        <button class="btn sm flow-btn" data-flowkey="${key}" title="Visual flow of what applies to this persona (incl. Global)">⑃ Apply flow</button>${backBtn(key, g.items, opts)}
      </div>` +
      (isCollapsed ? "" : g.items
        .sort((a, b) => (a.num ?? 1e9) - (b.num ?? 1e9) || a.p.name.localeCompare(b.p.name))
        .map(x => summaryCard(x.p, selected)).join(""));
    }).join("");
  }

  // Compact summary card for the on-site cards view (multiple per row).
  function summaryCard(p, selected) {
    const enforcement = p.grant.mode === "block" ? "Block"
      : p.grant.controls[0] === "No controls (grant)"
        ? (p.session.length ? "Session only" : "Grant")
        : (p.session.length ? "Grant + Session" : "Grant");
    return `<div class="scard" data-open="${esc(p.id)}">
      <div class="scard-top">
        <div class="scard-ic">${brandMark(24)}</div>
        <div class="scard-title">
          <h3>${esc(p.name)}</h3>
          <div class="mini">Modified ${p.modified} · ${p.seq}</div>
        </div>
        <div class="scard-right">${stateChip(p.state)}<input type="checkbox" data-sel="${esc(p.id)}" aria-label="Select ${esc(p.name)}" ${selected && selected.has(p.id) ? "checked" : ""}></div>
      </div>
      <div class="scard-grid">
        <div><label>User Scope</label><b>${esc(p.users.inc[0] || "")}${p.users.inc.length > 1 ? ` <span class="muted">+${p.users.inc.length - 1}</span>` : ""}${p.users.exc.length ? ` <span class="excl-note">(−${p.users.exc.length})</span>` : ""}</b></div>
        <div><label>Applications</label><b>${esc(p.apps.inc[0] || "")}${p.apps.exc.length ? ` <span class="excl-note">(−${p.apps.exc.length})</span>` : ""}</b></div>
        <div><label>Enforcement</label><b>${enforcement}</b></div>
        <div><label>New CA settings</label><b>${p.usesNew ? '<span class="tag new">yes</span>' : "—"}</b></div>
      </div>
      <div class="scard-controls"><label>Grant Controls</label>
        ${p.grant.controls.map(g => `<span class="tag ${p.grant.mode === "block" ? "block" : "grant"}">${esc(g)}</span>`).join("")}
        ${p.session.map(s => `<span class="tag${s.isNew ? " new" : ""}">${esc(s.t)}</span>`).join("")}
      </div>
      <div class="scard-foot">Policy ID: ${esc(p.id)}</div>
    </div>`;
  }

  // opts.export: neutral output (no Limon-IT branding, no buttons);
  // opts.logo: tenant branding logo (data URL) used instead, when available.
  function card(p, tenantName, opts = {}) {
    const c = p.cond;
    const newTags = (arr) => arr.map(f => `<span class="tag new">${esc(f)}</span>`).join("");
    const headLogo = opts.export
      ? (opts.logo ? `<img src="${opts.logo}" style="height:30px;max-width:140px;object-fit:contain" alt="">` : "")
      : brandMark(30, true);
    // The compact card carries the policy id and this one did not, so the
    // moment somebody opened a policy to look at it properly the one string
    // that identifies it went away — and this is the card that gets exported,
    // screenshotted and pasted into a ticket. It is the only identifier that
    // survives a picture: two policies can share a name, a version and a
    // persona, and the portal is reached by id.
    const idLine = `<span class="mini pcard-id">Policy ID: <code>${esc(p.id)}</code></span>`;
    const foot = opts.export
      ? `<span class="mini">Conditional Access documentation${tenantName ? " · " + esc(tenantName) : ""} · ${new Date().toISOString().slice(0, 10)}</span>${idLine}`
      : `<span class="mini">Generated by ${esc(Brand.stamp)} · ${new Date().toISOString().slice(0, 10)}</span>${idLine}
         <button class="btn" data-png="${esc(p.id)}">↓ Save PNG</button>`;
    return `<div class="pcard${opts.export ? " neutral" : ""}" data-card="${esc(p.id)}">
      <div class="pcard-head">
        ${headLogo}
        <div style="flex:1"><h3>${esc(p.name)}</h3>
          <div class="meta">Modified ${p.modified}${tenantName ? " · " + esc(tenantName) : ""}</div></div>
        ${stateChip(p.state)}
      </div>
      <div class="pcard-grid">
        <div class="sect${p.users.inc.length + p.users.exc.length > FLOW_AT ? " wide" : ""}"><h4>👤 Users</h4><ul>${li(p.users.inc)}${li(p.users.exc, "excl")}</ul></div>
        <div class="sect${p.apps.inc.length + p.apps.exc.length > FLOW_AT ? " wide" : ""}"><h4>📦 Target resources</h4><ul>${li(p.apps.inc)}${li(p.apps.exc, "excl")}
          ${p.apps.filter ? `<li><b>App filter (${p.apps.filter.mode}):</b> <code>${esc(p.apps.filter.rule)}</code></li>` : ""}</ul></div>
        <div class="sect"><h4>🌐 Network</h4><ul>${li(p.net.inc)}${li(p.net.exc, "excl")}</ul></div>
        <div class="sect"><h4>⚙️ Conditions</h4><ul>
          ${c.platforms.length ? `<li><b>Platforms:</b> ${esc(c.platforms.join(", "))}${c.platformsExc.length ? ` <span class="excl-note">(excl. ${esc(c.platformsExc.join(", "))})</span>` : ""}</li>` : ""}
          ${c.clientApps.length ? `<li><b>Client apps:</b> ${esc(c.clientApps.join(", "))}</li>` : ""}
          ${c.risks.map(r => `<li><b>${esc(r.split(":")[0])}:</b>${esc(r.split(":").slice(1).join(":"))}</li>`).join("")}
          ${c.devFilter ? `<li><b>Device filter (${c.devFilter.mode}):</b> <code>${esc(c.devFilter.rule)}</code></li>` : ""}
          ${c.authFlows.length ? `<li><b>Auth flows:</b> ${newTags(c.authFlows)}</li>` : ""}
          ${c.insider.length ? `<li><b>Insider risk:</b> ${newTags(c.insider)}</li>` : ""}
          ${!c.platforms.length && !c.clientApps.length && !c.risks.length && !c.devFilter && !c.authFlows.length && !c.insider.length ? '<li class="na">No additional conditions</li>' : ""}
        </ul></div>
        <div class="sect"><h4>${p.grant.mode === "block" ? "⛔ Block" : "✅ Grant"}</h4><ul>
          ${p.grant.controls.map(g => `<li><span class="tag ${p.grant.mode === "block" ? "block" : "grant"}">${esc(g)}</span></li>`).join("")}
          ${p.grant.op ? `<li class="mini">Require ${p.grant.op === "OR" ? "one" : "all"} of the selected controls</li>` : ""}
        </ul></div>
        <div class="sect"><h4>⏱ Session</h4><ul>
          ${p.session.length ? p.session.map(s => `<li>${s.isNew ? `<span class="tag new">${esc(s.t)}</span>` : esc(s.t)}</li>`).join("") : '<li class="na">No session controls</li>'}
        </ul></div>
      </div>
      ${!opts.export && p.deps?.length ? `<div class="dep-bar"><span class="mini">Dependencies (click to inspect):</span>
        ${p.deps.map(d => `<span class="tag dep-link" data-dept="${d.type}" data-depid="${esc(d.id)}" data-deplabel="${esc(d.label)}">${{ authStrength: "💪", termsOfUse: "📜", namedLocation: "🌐", authContext: "🔐", group: "👥" }[d.type] || "🔗"} ${esc(d.label)}</span>`).join("")}
      </div>` : ""}
      <div class="pcard-foot">${foot}</div>
    </div>`;
  }

  // Collapse long cell lists (e.g. a policy targeting dozens of roles).
  // opts.full disables clipping — used for PDF export so nothing is hidden.
  const CLIP = 6;
  function clipList(lines, full) {
    if (!lines.length) return "—";
    if (full || lines.length <= CLIP + 1) return lines.join("<br>");
    const rest = lines.slice(CLIP);
    return `<span class="clipgrp">${lines.slice(0, CLIP).join("<br>")}` +
      `<span class="clip-rest" hidden><br>${rest.join("<br>")}</span>` +
      `<br><button type="button" class="clip-btn" data-more="${rest.length}">▾ ${rest.length} more</button></span>`;
  }

  function matrix(ps, opts = {}) {
    const full = !!opts.full;
    const rows = [
      ["State", p => stateChip(p.state)],
      ["Users incl.", p => clipList(p.users.inc.map(esc), full)],
      ["Users excl.", p => clipList(p.users.exc.map(x => `<span class="excl-note">− ${esc(x)}</span>`), full)],
      ["Target resources", p => clipList(p.apps.inc.map(esc), full)
        + (p.apps.exc.length ? `<br>${clipList(p.apps.exc.map(x => `<span class="excl-note">− ${esc(x)}</span>`), full)}` : "")
        + (p.apps.filter ? `<br>Filter (${p.apps.filter.mode}): <code>${esc(p.apps.filter.rule)}</code>` : "")],
      ["Network", p => esc(p.net.inc.join(", ")) + (p.net.exc.length ? `<br><span class="excl-note">− ${esc(p.net.exc.join(", "))}</span>` : "")],
      ["Platforms", p => (esc(p.cond.platforms.join(", ")) || "—")
        + (p.cond.platformsExc.length ? ` <span class="excl-note">(excl. ${esc(p.cond.platformsExc.join(", "))})</span>` : "")],
      ["Client apps", p => esc(p.cond.clientApps.join(", ")) || "—"],
      ["Risk", p => esc(p.cond.risks.join("; ")) || "—"],
      ["Auth flows", p => esc(p.cond.authFlows.join(", ")) || "—"],
      ["Insider risk", p => esc(p.cond.insider.join(", ")) || "—"],
      ["Device filter", p => p.cond.devFilter ? `${p.cond.devFilter.mode}: <code>${esc(p.cond.devFilter.rule)}</code>` : "—"],
      ["Grant / Block", p => `<span class="dot ${p.grant.mode === "block" ? "r" : "g"}"></span>${esc(p.grant.controls.join(` ${p.grant.op || ""} `))}`],
      ["Session", p => clipList(p.session.map(s => esc(s.t)), full)],
    ];
    let html = "<thead><tr><th></th>" + ps.map(p => `<th>${p.seq}<br><span style="font-weight:400;opacity:.8">${esc(p.name)}</span></th>`).join("") + "</tr></thead><tbody>";
    rows.forEach(([label, fn]) => { html += `<tr><th>${label}</th>` + ps.map(p => `<td>${fn(p)}</td>`).join("") + "</tr>"; });
    return html + "</tbody>";
  }

  return { listRows, stateChips, personaChips, personaLabel, card, summaryCard, groupedCards, caGroup, matrix, stateChip };
})();
