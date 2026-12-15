// ======================================================================
// Gap analysis — best-practice & bypass checks.
// Evaluates the tenant's CA policies against known bypass research and
// the Swiss-cheese layered-defense model:
//   MFA coverage, FOCI token sharing, resource-exclusion scope leaks,
//   CA-immune resources, device registration bypass, grant-operator
//   weaknesses, legacy auth, known bypass apps, phishing-resistant MFA
//   detection, guest auth strength, break-glass coverage, and a
//   persona × control coverage matrix.
// Sources: Fabian Bader / Dirk-jan Mollema CA-bypass research
// (cloudbrothers.info, entrascopes.com), Secureworks FOCI research,
// Claus Jespersen's Zero Trust persona framework, Microsoft docs.
// Independent reimplementation of the check set from
// github.com/Jhope188/ca-policy-analyzer.
// ======================================================================
const GapCheck = (() => {
  const esc = (s) => String(s).replace(/[&<>"']/g, (m) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[m]));

  // ─── Data: FOCI family (Family of Client IDs) ─────────────────────
  // These apps share refresh tokens: excluding ONE from a policy
  // effectively excludes ALL of them. (Secureworks / EntraScopes data.)
  const FOCI = {
    "1fec8e78-bce4-4aaf-ab1b-5451cc387264": "Microsoft Teams",
    "d3590ed6-52b3-4102-aeff-aad2292ab01c": "Microsoft Office",
    "27922004-5251-4030-b22d-91ecd9a37ea4": "Outlook Mobile",
    "4e291c71-d680-4d0e-9640-0a3358e31177": "PowerApps",
    "d326c1ce-6cc6-4de2-bebc-4591e5e13ef0": "SharePoint",
    "ab9b8c07-8f02-4f72-87fa-80105867a763": "OneDrive SyncEngine",
    "af124e86-4e96-495a-b70a-90f90ab96707": "OneDrive iOS App",
    "b26aadf8-566f-4478-926f-589f601d9c74": "OneDrive",
    "c0d2a505-13b8-4ae0-aa9e-cddd5eab0b12": "Microsoft Power BI",
    "4813382a-8fa7-425e-ab75-3b753aab3abb": "Microsoft Authenticator App",
    "0ec893e0-5785-4de6-99da-4ed124e5296c": "Microsoft 365 Copilot",
    "57fcbcfa-7cee-4eb1-8b25-12d2030b4ee0": "Microsoft Flow Mobile",
    "66375f6b-983f-4c2c-9701-d680650f588f": "Microsoft Planner",
    "9ba1a5c7-f17a-4de9-a1f1-6178c8d51223": "Microsoft Intune Company Portal",
    "22098786-6e16-43cc-a27d-191a01a1e3b5": "Microsoft To-Do client",
    "0922ef46-e1b9-4f7e-9134-9ad00547eb41": "Loop",
    "26a7ee05-5602-4d76-a7ba-eae8b7b67941": "Windows Search",
    "f44b1140-bc5e-48c6-8dc0-5cf5a53c0e34": "Microsoft Edge",
    "e9c51622-460d-4d3d-952d-966a5b1da34c": "Microsoft Edge (alt)",
    "872cd9fa-d31f-45e0-9eab-6e460a02d1f1": "Visual Studio (Legacy)",
    "cf36b471-5b44-428c-9ce7-313bf84528de": "Microsoft Bing Search",
    "844cca35-0656-46ce-b636-13f48b0eecbd": "Microsoft Stream Mobile",
    "87749df4-7ccf-48f8-aa87-704bad0e0e16": "Teams Device Admin Agent",
    "a569458c-7f2b-45cb-bab9-b7dee514d112": "Yammer iPhone",
    "e9cee14e-f26a-4349-886f-10048e3ef4b8": "Yammer Android",
    "b87b6fc6-536c-411d-9005-110ee6db77dc": "Yammer iPad",
    "c1c74fed-04c9-4704-80dc-9f79a2e515cb": "Yammer Web",
    "a40d7d7d-59aa-447e-a655-679a4107e548": "Accounts Control UI",
    "a670efe7-64b6-454f-9ae9-4f1cf27aba58": "Microsoft Lists (Android)",
    "540d4ff4-b4c0-44c1-bd06-cab1782d582a": "ODSP Mobile Lists App",
    "dd47d17a-3194-4d86-bfd5-c6ae6f5651e3": "Microsoft Defender for Mobile",
    "f05ff7c9-f75a-4acd-a3b5-f4b6a870245d": "SharePoint Android",
    "d7b530a4-7680-4c23-a8bf-c52c121d2e87": "Edge Enterprise New Tab Page",
    "e9b154d0-7658-433b-bb25-6b8e0a8a7c59": "Outlook Lite",
    "cab96880-db5b-4e15-90a7-f3f1d62ffe39": "Microsoft Defender Platform",
    "be1918be-3fe3-4be9-b32b-b542fc27f02e": "M365 Compliance Drive Client",
    "8ec6bc83-69c8-4392-8f08-b3c986009232": "Microsoft Teams-T4L",
    "eb20f3e3-3dce-4d2c-b721-ebb8d4414067": "Managed Meeting Rooms",
    "14638111-3389-403d-b206-a6a71d9f8f16": "Copilot App",
    "038ddad9-5bbe-4f64-b0cd-12434d1e633b": "ZTNA Network Access Client",
    "760282b4-0cfc-4952-b467-c8e0298fee16": "ZTNA Client — Private",
    "d5e23a82-d7e1-4886-af25-27037a0fdc2a": "ZTNA Client — M365",
    "ca01d00c-bfd6-46d6-ae7d-be5b5267d037": "ZTNA Policy Service Client",
    "cde6adac-58fd-4b78-8d6d-9beaf1b0d668": "Global Secure Access Client",
    "00b41c95-dab0-4487-9791-b9d2c32c80f2": "Office 365 Management",
  };
  const FOCI_COUNT = Object.keys(FOCI).length;

  // ─── Data: known CA-bypass apps (non-FOCI public clients) ─────────
  const BYPASS_APPS = {
    "04b07795-8ddb-461a-bbee-02f9e1bf7b46": ["Microsoft Azure CLI", "Public client reaching 462 resources."],
    "1950a258-227b-4e31-a9cf-717495945fc2": ["Microsoft Azure PowerShell", "649 resources — broadest non-FOCI resource access."],
    "1b730954-1685-4b74-9bfd-dac224a7b894": ["Azure Active Directory PowerShell", "Legacy module with broad directory access (260 resources)."],
    "cb1056e2-e479-49de-ae31-7812af012ed8": ["Microsoft Entra Connect (AAD Connect)", "Hybrid identity sync client with broad access (262 resources)."],
    "aebc6443-996d-45c2-90f0-388ff96faa56": ["Visual Studio Code", "IDE with Azure extension access (77 resources)."],
    "fc0f3af4-6835-4174-b806-f7db311fd2f3": ["Microsoft Intune Windows Agent", "Device enrollment path that bypasses compliant-device requirements."],
    "dd762716-544d-4aeb-a526-687b73838a22": ["Microsoft Device Registration Client", "Device registration bypasses location-based CA — only MFA protects it."],
    "de50c81f-5f80-4771-b66b-cebd28ccdfc1": ["Device Management Client", "1590 resources — the broadest resource access of ANY app."],
    "a672d62c-fc7b-4e81-a576-e60dc46e951d": ["Microsoft Power Query for Excel", "Data connection client with broad access (70 resources)."],
    "cf710c6e-dfcc-4fa8-a093-d47294e44c66": ["Azure Analysis Services Client", "15 resources."],
    "c58637bb-e2e1-4312-8a00-04b5ffcd3403": ["SharePoint Online Client Extensibility", "22 resources."],
    "268761a2-03f3-40df-8a8b-c3db24145b6b": ["Universal Store Native Client", "21 resources."],
    "1b3c667f-cde3-4090-b60b-3d2abd0117f0": ["Windows Spotlight", "17 resources."],
  };

  // ─── Data: resources always immune to CA (status: notApplied) ─────
  const CA_IMMUNE = [
    ["Microsoft Intune Checkin", "26a4ae64-5862-427f-a9b0-044e62572a4f", "Usable for password verification without triggering MFA failure logs."],
    ["Windows Notification Service", "04436913-cf0d-4d2a-9cc6-2ffe7f1d3d1c", "Push notification service."],
    ["Microsoft Mobile Application Management", "0a5f63c0-b750-4f38-a71c-4fc0d58b89e2", "Any app with pre-consented permissions can access without CA."],
    ["Azure Multi-Factor Auth Connector", "1f5530b3-261a-47a9-b357-ded261e17918", "Usable for password spraying without 50074 errors."],
    ["OCaaS Client Interaction Service", "c2ada927-a9e2-4564-aae2-70775a2fa0af", "Office client interaction service."],
    ["Authenticator App", "ff9ebd75-fe62-434a-a6ce-b3f0a8592eaf", "Required for passwordless flows; CA always notApplied."],
  ];

  const DRS_ID = "01cb2876-7ebd-4aa4-9cc9-d28bd4d359a9"; // Device Registration Service
  const REGISTER_DEVICE_ACTION = "urn:user:registerdevice";
  const AAD_GRAPH = "00000002-0000-0000-c000-000000000000";
  const ZERO_GUID = "00000000-0000-0000-0000-000000000000";
  const BASELINE_SCOPES_DOC = "https://learn.microsoft.com/entra/identity/conditional-access/concept-enforcement-resource-exclusions";
  const BASELINE_SCOPES_LIST = "openid, profile, email, offline_access, User.Read, User.Read.All, User.ReadBasic.All, People.Read, People.Read.All, GroupMember.Read.All, Member.Read.Hidden";

  // The tenant's Baseline scopes setting (Entra admin center → Conditional
  // Access → Baseline scopes, aka.ms/BaselineScopesSettingsUX). Read from the
  // portal API GET /identity/conditionalAccess/settings (beta, not on Learn):
  // { advancedSettings: { baselineScopes: { resourceAppId } } | null }.
  //   unread   — settings not passed / read failed: say so, never guess
  //   default  — no selection saved: Microsoft's default, which since the
  //              June-2026 rollout IS enforcement (Learn: "you won't see any
  //              selections … because the behavior becomes the default")
  //   enabled  — Enable enforcement chosen explicitly (audience = Windows Azure AD)
  //   disabled — Disable enforcement (all-zero GUID, per the portal's own write)
  //   custom   — Customize behavior: a tenant-owned placeholder app is the
  //              audience; policies that EXCLUDE it keep the legacy behaviour
  function baselineScopes(settings) {
    if (!settings || typeof settings !== "object") return { mode: "unread", scope: null };
    const scope = settings.advancedSettings?.baselineScopes?.resourceAppId || null;
    if (!scope) return { mode: "default", scope: null };
    const s = String(scope).toLowerCase();
    if (s === AAD_GRAPH) return { mode: "enabled", scope };
    if (s === ZERO_GUID) return { mode: "disabled", scope };
    return { mode: "custom", scope };
  }

  // ─── Phishing-resistant MFA detection ─────────────────────────────
  const PR_BUILTIN_ID = "00000000-0000-0000-0000-000000000004";
  const PR_TOKENS = ["fido2", "windowshelloforbusiness", "x509certificatemultifactor", "x509certificatesinglefactor", "deviceboundpasskey", "hardwareoath"];
  const PR_NAME_RE = /phishing.?resistant|fido2|windows hello|certificate.?based/i;

  // Resolves the policy's authenticationStrength.id against the tenant's
  // auth-strength catalog and inspects allowedCombinations — catches custom
  // strengths whose displayName doesn't say "phishing-resistant".
  function usesPhishingResistant(p, strengths) {
    const s = p.grantControls?.authenticationStrength;
    if (!s?.id) return /phishing.?resistant/i.test(p.displayName || "");
    if (s.id === PR_BUILTIN_ID) return true;
    if (PR_NAME_RE.test(s.displayName || "")) return true;
    const resolved = strengths?.get(s.id);
    for (const combo of resolved?.allowedCombinations || []) {
      const tokens = String(combo).toLowerCase().split(/[,\s]+/).filter(Boolean);
      if (tokens.some((t) => PR_TOKENS.includes(t))) return true;
    }
    return /phishing.?resistant/i.test(p.displayName || "");
  }

  // ─── Raw-policy helpers (fields may be missing) ───────────────────
  const U = (p) => p.conditions?.users || {};
  const A = (p) => p.conditions?.applications || {};
  const G = (p) => p.grantControls || {};
  const S = (p) => p.sessionControls || {};
  const grants = (p) => G(p).builtInControls || [];
  const appsInc = (p) => A(p).includeApplications || [];
  const appsExc = (p) => A(p).excludeApplications || [];
  const isEnabled = (p) => p.state === "enabled";
  const isReportOnly = (p) => p.state === "enabledForReportingButNotEnforced";
  // Off policies are evaluated too when INCLUDE_DISABLED is set (baseline tenants
  // stage the persona policies Off before enforcement).
  let INCLUDE_DISABLED = false;
  const isActive = (p) => isEnabled(p) || isReportOnly(p) || (INCLUDE_DISABLED && p.state === "disabled");
  const allUsers = (p) => (U(p).includeUsers || []).includes("All");
  // A persona baseline never targets "All Users": the Global persona (CA000–099)
  // is scoped to the tenant's everyone-group instead. For tenant-wide coverage
  // checks that scope is equivalent, otherwise every persona baseline reports
  // "no policy covers all users" even when CA000 does exactly that.
  const coversEveryone = (p) => allUsers(p)
    || ((() => { try { return detectPersona(p.displayName) === "0"; } catch { return false; } })()
        && ((U(p).includeGroups || []).length > 0 || (U(p).includeUsers || []).length > 0 || (U(p).includeRoles || []).length > 0));
  const allApps = (p) => appsInc(p).includes("All");
  // riskRemediation (Microsoft-managed remediation) always asks MFA first — Learn,
  // Require remediation for risky users — so it is an MFA layer (SMB CA012, 34003)
  const hasMfa = (p) => grants(p).includes("mfa") || grants(p).includes("riskRemediation") || G(p).authenticationStrength != null;
  const hasBlock = (p) => grants(p).includes("block");
  const hasCompliance = (p) => grants(p).includes("compliantDevice") || grants(p).includes("domainJoinedDevice");
  const targetsLegacy = (p) => {
    const t = p.conditions?.clientAppTypes || [];
    return t.includes("exchangeActiveSync") || t.includes("other");
  };
  const targetsGuests = (p) =>
    (U(p).includeUsers || []).includes("GuestsOrExternalUsers") || U(p).includeGuestsOrExternalUsers != null;
  // Whether a policy targets real (human) users — includeUsers:["None"] is the
  // workload-identity sentinel and must not count.
  const targetsUsers = (p) => {
    const u = U(p);
    // the legacy all-guests keyword is not a person the break-glass account
    // could be, so a guest-only policy is not a "user-targeting" one here
    return (u.includeUsers || []).filter((x) => x !== "None" && x !== "GuestsOrExternalUsers").length > 0 ||
      (u.includeGroups || []).length > 0 || (u.includeRoles || []).length > 0;
  };

  // Controls of equivalent strength — an OR between members of the same group
  // is a Microsoft-recommended pattern, not a weakest-link weakness.
  const EQUIV_GROUP = {
    compliantDevice: "device-trust", domainJoinedDevice: "device-trust",
    approvedApplication: "app-protection", compliantApplication: "app-protection",
  };
  const CONTROL_LABEL = {
    mfa: "Require MFA", compliantDevice: "Require compliant device",
    domainJoinedDevice: "Require hybrid joined device", approvedApplication: "Require approved client app",
    compliantApplication: "Require app protection policy", passwordChange: "Require password change", termsOfUse: "Accept terms of use",
    riskRemediation: "Require risk remediation",
  };

  // ─── Finding factory ──────────────────────────────────────────────
  // ctx: { strengths: Map, namedLocations: [], names: {id:name} }
  function F(list, severity, category, title, p, description, recommendation) {
    list.push({
      severity, category, title,
      policyId: p ? p.id : null,
      policyName: p ? (p.displayName || "(unnamed policy)") : "Tenant-wide",
      description, recommendation,
    });
  }

  // ─── Break-glass identification ───────────────────────────────────
  // The most consistently excluded user/group across active All-users policies.
  function identifyBreakGlass(raws) {
    const cand = new Map();
    for (const p of raws.filter(isActive)) {
      if (!allUsers(p)) continue;
      for (const id of U(p).excludeUsers || []) {
        if (id === "GuestsOrExternalUsers") continue;
        const c = cand.get(id) || { id, type: "user", count: 0 };
        c.count++; cand.set(id, c);
      }
      for (const id of U(p).excludeGroups || []) {
        const c = cand.get(id) || { id, type: "group", count: 0 };
        c.count++; cand.set(id, c);
      }
    }
    let best = null;
    for (const c of cand.values()) if (!best || c.count > best.count) best = c;
    return best;
  }

  // ─── Tenant-wide checks ───────────────────────────────────────────
  function tenantChecks(raws, ctx, out) {
    const enabled = raws.filter(isEnabled);
    const reportOnly = raws.filter(isReportOnly);
    // Off policies only count as "deployed but not enforcing" when they are in
    // scope (baseline/staging tenants) — never as an enforced control.
    const off = INCLUDE_DISABLED ? raws.filter((p) => p.state === "disabled") : [];

    // 1. MFA coverage (report-only and Off aware). 25469: "for all users" is
    // only half of it — a policy on All users that asks MFA for ONE app was
    // enough to clear this check. It has to be All resources as well.
    const isMfaForAll = (p) => coversEveryone(p) && hasMfa(p) && allApps(p);
    const partialMfa = enabled.filter((p) => coversEveryone(p) && hasMfa(p) && !allApps(p));
    const partialOnly = !enabled.some(isMfaForAll) && partialMfa.length && !reportOnly.some(isMfaForAll) && !off.some(isMfaForAll);
    if (partialOnly) {
      F(out, "high", "MFA Coverage", "MFA for all users exists only for selected resources", partialMfa[0],
        `${partialMfa.length} enabled policy(ies) require MFA of all users, but only for the resources they name: ${partialMfa.slice(0, 5).map((p) => p.displayName).join(", ")}${partialMfa.length > 5 ? "…" : ""}. Every other resource — including ones added to the tenant later — accepts a password alone.`,
        "Where: the MFA policy for all users. Change: Target resources → Include → All resources, keeping any exclusion you truly need. Why: MFA is the base layer every other control stands on; scoping it to named apps leaves the rest of the tenant on passwords.");
    }
    if (!enabled.some(isMfaForAll) && !partialOnly) {
      const ro = reportOnly.find(isMfaForAll);
      const offMfa = off.filter(isMfaForAll);
      if (ro) {
        F(out, "medium", "MFA Coverage", "MFA for All Users exists but is Report-only", ro,
          `"${ro.displayName}" requires MFA for All Users but runs in report-only mode — sign-ins are logged, not blocked, so users can still authenticate without MFA.`,
          "After 7–14 days of report-only telemetry with no unexpected blocks, switch the policy to On. Confirm break-glass accounts are excluded before flipping the state.");
      } else if (offMfa.length) {
        F(out, "medium", "MFA Coverage", "MFA for All Users is deployed but Off", offMfa[0],
          `${offMfa.length} policy(ies) require MFA for All Users but are in the Off (disabled) state, so no MFA is enforced today: ${offMfa.slice(0, 5).map((p) => p.displayName).join(", ")}${offMfa.length > 5 ? ` and ${offMfa.length - 5} more` : ""}.`,
          "Expected in a baseline/staging tenant. To enforce, switch to Report-only, review the sign-in impact for 7–14 days, then set to On — after confirming break-glass exclusions.");
      } else {
        F(out, "critical", "MFA Coverage", "No policy requires MFA for All Users", null,
          "No enabled or report-only policy requires MFA (or an authentication strength) of All users on All resources, nor of the Global persona (CA000–099) scope — some users can authenticate with only a password.",
          "Create a baseline policy requiring MFA for All Users and All resources. This is the foundation layer of the Swiss cheese model.");
      }
    }

    // 2. Legacy authentication blocked? 25469: any legacy block used to clear
    // this, even one scoped to a single group or a single app. Tenant-wide
    // means everyone, All resources, and BOTH legacy client types.
    const legacyBlock = (p) => targetsLegacy(p) && hasBlock(p);
    const legacyBothTypes = (p) => { const t = p.conditions?.clientAppTypes || []; return t.includes("exchangeActiveSync") && t.includes("other"); };
    const legacyTenantWide = (p) => legacyBlock(p) && coversEveryone(p) && allApps(p) && legacyBothTypes(p);
    const narrowLegacy = enabled.filter((p) => legacyBlock(p) && !legacyTenantWide(p));
    if (!enabled.some(legacyTenantWide) && narrowLegacy.length) {
      const why = (p) => [!coversEveryone(p) ? "not all users" : "", !allApps(p) ? "not All resources" : "", !legacyBothTypes(p) ? "not both Exchange ActiveSync and Other clients" : ""].filter(Boolean).join(", ");
      F(out, "high", "Legacy Authentication", "Legacy authentication is blocked, but not tenant-wide", narrowLegacy[0],
        `Enabled legacy-auth block(s) exist, but none reaches everyone: ${narrowLegacy.slice(0, 5).map((p) => `${p.displayName} (${why(p)})`).join("; ")}. Anyone outside that scope can still sign in with a legacy protocol, which cannot do MFA.`,
        "Where: the legacy-auth block. Change: Users → All users (exclude only break-glass), Target resources → All resources, Client apps → both Exchange ActiveSync clients and Other clients. Why: legacy protocols cannot be asked for MFA, so the only safe answer to them is a block that has no gaps.");
    }
    if (!enabled.some(legacyBlock)) {
      const roLegacy = reportOnly.filter(legacyBlock);
      const offLegacy = off.filter(legacyBlock);
      if (roLegacy.length || offLegacy.length) {
        const which = roLegacy.length ? roLegacy : offLegacy;
        const state = roLegacy.length ? "Report-only" : "Off (disabled)";
        F(out, "high", "Legacy Authentication", `Legacy authentication block is deployed but ${roLegacy.length ? "Report-only" : "Off"}`, which[0],
          `${which.length} policy(ies) block legacy authentication (Exchange ActiveSync / Other clients) but run in ${state} state, so legacy auth is not blocked today: ${which.slice(0, 5).map((p) => p.displayName).join(", ")}${which.length > 5 ? ` and ${which.length - 5} more` : ""}.`,
          "Legacy auth cannot perform MFA and is the top password-spray vector — this is normally the first policy to switch On. Review report-only telemetry for affected clients, then enable.");
      } else {
        F(out, "critical", "Legacy Authentication", "No policy blocks legacy authentication", null,
          "No enabled policy blocks legacy authentication protocols (Exchange ActiveSync / Other clients). Legacy auth cannot perform MFA and is the top vector for password spray and credential stuffing.",
          "Create: a policy with Users → All users (exclude only break-glass), Target resources → All resources, Conditions → Client apps → Exchange ActiveSync clients and Other clients, Grant → Block access. Run it report-only for a week to find the mailboxes and devices still using legacy protocols, move them to modern auth, then switch it On. Why: legacy protocols cannot be asked for MFA at all.");
      }
    }

    // 3. Break-glass coverage
    const bg = ctx.breakGlass;
    if (!bg) {
      const critical = enabled.filter((p) => allUsers(p) && (hasMfa(p) || hasBlock(p) || hasCompliance(p)));
      F(out, "critical", "Break-Glass Coverage", `No break-glass account or group detected across ${raws.length} policies`, null,
        `No consistent user or group exclusion was found across your policies that would indicate a break-glass (emergency access) account. A CA misconfiguration can lock out ALL administrators.${critical.length ? ` Enforcing broad policies without an emergency exclusion: ${critical.slice(0, 8).map((p) => p.displayName).join(", ")}${critical.length > 8 ? "…" : ""}.` : ""}`,
        "Create 2 cloud-only break-glass accounts (long random passwords, no mailbox), exclude them from every CA policy, alert on any sign-in, and test quarterly.");
    } else {
      const name = ctx.names?.[bg.id] || `ID ${bg.id.slice(0, 8)}…`;
      const label = bg.type === "user" ? "break-glass account" : "break-glass group";
      // 32904: a policy written FOR the break-glass accounts (it includes
      // them — SMB Basic CA901, a passkey for the emergency accounts) cannot
      // exclude them; it is their own policy, not one they are missing from
      const forBg = (p) => (bg.type === "user" ? (U(p).includeUsers || []) : (U(p).includeGroups || [])).includes(bg.id);
      const userPolicies = raws.filter((p) => isActive(p) && targetsUsers(p) && !forBg(p));
      const missing = userPolicies.filter((p) =>
        !(bg.type === "user" ? (U(p).excludeUsers || []).includes(bg.id) : (U(p).excludeGroups || []).includes(bg.id)));
      if (!missing.length) {
        F(out, "info", "Break-Glass Coverage", `Break-glass ${bg.type} "${name}" excluded from all ${userPolicies.length} user-targeting policies ✓`, null,
          `The ${label} "${name}" (detected from exclusion patterns) is excluded from every active user-targeting policy — emergency access is preserved tenant-wide.`,
          "Verify this is your intended break-glass identity, alert on any sign-in activity, test emergency access quarterly, and keep excluding it from new policies.");
      } else {
        const enabledMissing = missing.filter(isEnabled);
        F(out, enabledMissing.length ? "high" : "medium", "Break-Glass Coverage",
          `Break-glass ${bg.type} "${name}" missing from ${missing.length} of ${userPolicies.length} user-targeting policies`, null,
          `The ${label} "${name}" (detected from exclusion patterns across your policies) is NOT excluded from: ${missing.slice(0, 10).map((p) => p.displayName).join(", ")}${missing.length > 10 ? ` and ${missing.length - 10} more` : ""}. A misconfiguration in one of these can lock out all admins including emergency access.`,
          `Edit each listed policy → Users → Exclude → add "${name}". Microsoft recommends excluding break-glass accounts from every CA policy.`);
        // Per-policy findings for enabled policies
        for (const p of enabledMissing) {
          const sev = hasBlock(p) && allUsers(p) && allApps(p) ? "high"
            : (hasMfa(p) || hasCompliance(p) || hasBlock(p)) && allUsers(p) ? "medium" : "low";
          F(out, sev, "Break-Glass Coverage", `Break-glass ${bg.type} not excluded`, p,
            `The ${label} "${name}" is not excluded from this enabled policy. If the policy misfires, emergency access is blocked with it.`,
            `Add "${name}" to this policy's ${bg.type === "user" ? "excluded users" : "excluded groups"}.`);
        }
      }
    }

    // 4. Resource exclusion bypass — baseline scopes. Until the June-2026
    // rollout, an All-resources policy with ANY app exclusion silently exempted
    // sign-ins that asked only for the baseline scopes (a directory-enumeration
    // path). Enforcement now evaluates those sign-ins against Windows Azure
    // Active Directory as the audience — unless the tenant's Baseline scopes
    // setting says otherwise, which is what this check reads.
    const exclPolicies = enabled.filter((p) => allApps(p) && appsExc(p).length > 0);
    const bs = baselineScopes(ctx.caSettings);
    const hasAadGraphPolicy = enabled.some((p) => appsInc(p).some((a) => String(a).toLowerCase() === AAD_GRAPH));
    const total = exclPolicies.reduce((s, p) => s + appsExc(p).length, 0);
    const exclLine = exclPolicies.length
      ? `${exclPolicies.length} enabled policy(ies) target All resources with ${total} app exclusion(s): ${exclPolicies.map((p) => p.displayName).join(", ")}.`
      : "No enabled All-resources policy carries an app exclusion, so the legacy exemption never had anything to exempt here.";
    const aadLine = hasAadGraphPolicy
      ? " A policy explicitly targeting Windows Azure Active Directory exists as well — defence in depth, not what decides coverage."
      : "";
    const scopesLine = ` Baseline scopes: ${BASELINE_SCOPES_LIST}.`;
    if (bs.mode === "disabled") {
      F(out, exclPolicies.length ? "high" : "medium", "Resource Exclusion Bypass",
        "Baseline scopes enforcement is explicitly DISABLED for the tenant", null,
        `The Baseline scopes setting is set to Disable enforcement (resourceAppId ${ZERO_GUID}). Microsoft warns against this option: it switches the legacy behaviour back on for EVERY policy in the tenant, so an All-resources policy with an app exclusion lets any sign-in that requests only the baseline scopes through without Conditional Access. ${exclLine}${exclPolicies.length ? " Those exclusions leak the baseline scopes TODAY." : " Harmless until the first app exclusion is added to an All-resources policy — and it would leak from that moment."}${aadLine}${scopesLine}`,
        `Open the Baseline scopes settings (aka.ms/BaselineScopesSettingsUX) and choose Enable enforcement. If specific apps genuinely cannot handle a Conditional Access challenge, use Customize behavior for those policies only instead of disabling enforcement tenant-wide. ${BASELINE_SCOPES_DOC}`);
    } else if (bs.mode === "custom") {
      const name = ctx.names?.[bs.scope] || ctx.names?.[String(bs.scope).toLowerCase()] || null;
      const app = name ? `"${name}" (${bs.scope})` : bs.scope;
      const excluding = enabled.filter((p) => appsExc(p).some((a) => String(a).toLowerCase() === String(bs.scope).toLowerCase()));
      if (excluding.length) {
        F(out, "medium", "Resource Exclusion Bypass",
          `Baseline scopes: legacy behaviour kept for ${excluding.length} policy(ies) through a placeholder app`, null,
          `The Baseline scopes setting is Customize behavior: sign-ins requesting only the baseline scopes are evaluated against the placeholder app ${app}. ${excluding.length} enabled policy(ies) exclude that app — ${excluding.map((p) => p.displayName).join(", ")} — so for THOSE policies the legacy exemption still applies: a sign-in that asks only for the baseline scopes passes them without Conditional Access. Every other policy enforces. ${exclLine}${aadLine}${scopesLine}`,
          `Treat each excluding policy as a deliberate exception with an owner and an end date. Use the sign-in log to see which apps ride on it — filter conditionalAccessAudiences on ${bs.scope} (Learn shows the exact query) — and move each one to a targeted policy or fix the app so it can take a CA challenge; then remove the placeholder from the exclusions and switch the setting to Enable enforcement. ${BASELINE_SCOPES_DOC}`);
      } else {
        F(out, "low", "Resource Exclusion Bypass",
          "Baseline scopes: Customize behavior is set but no policy excludes the placeholder app", null,
          `The Baseline scopes setting names ${app} as the audience for baseline-scope sign-ins, but no enabled policy excludes it — so every All-resources policy reaches it and enforcement effectively applies everywhere. The setting changes nothing today; it only matters once a policy excludes the placeholder. ${exclLine}${aadLine}${scopesLine}`,
          `Either the exception it was created for is gone — switch the setting to Enable enforcement and retire the placeholder app — or it was never finished: the policy that needs the legacy behaviour must EXCLUDE the placeholder app for the setting to have an effect. ${BASELINE_SCOPES_DOC}`);
      }
    } else if (bs.mode === "unread") {
      if (exclPolicies.length) F(out, "medium", "Resource Exclusion Bypass",
        `${exclPolicies.length} "All resources" policy(ies) with exclusions — Baseline scopes setting not read`, null,
        `${exclLine} Since the June-2026 rollout Microsoft evaluates sign-ins that request only the baseline scopes against Windows Azure Active Directory (${AAD_GRAPH}) even when the policy has app exclusions — unless the tenant opted out. The tenant's Baseline scopes setting could not be read (portal API GET /identity/conditionalAccess/settings), so whether these exclusions still leak the baseline scopes is unknown from here.${aadLine}${scopesLine}`,
        `Check Entra admin center → Conditional Access → Baseline scopes (aka.ms/BaselineScopesSettingsUX): Enable enforcement is the safe state; Disable enforcement leaks the baseline scopes through every exclusion. Prefer All-resources policies with NO app exclusions — move exempted apps to their own targeted policies. ${BASELINE_SCOPES_DOC}`);
    } else if (exclPolicies.length) {
      // default or enabled: enforced. Awareness only — the exclusions no longer
      // exempt baseline-scope sign-ins, which is the secure outcome.
      F(out, "info", "Resource Exclusion Bypass",
        `${exclPolicies.length} "All resources" policy(ies) with exclusions — baseline scopes are enforced (${bs.mode === "enabled" ? "enforcement enabled explicitly" : "Microsoft default"})`, null,
        `${exclLine} ${bs.mode === "enabled" ? "The Baseline scopes setting is Enable enforcement." : "No selection is saved in the Baseline scopes setting, which since the June-2026 rollout means enforcement (Microsoft removed the selection once it became the default)."} A sign-in that requests only the baseline scopes is evaluated against Windows Azure Active Directory (${AAD_GRAPH}), so an app excluded from these policies gets their controls anyway whenever it asks for nothing beyond the baseline scopes — the old directory-enumeration path is closed.${aadLine}${scopesLine}`,
        `Nothing to fix. If an excluded app started failing after June 2026, it requests only baseline scopes and cannot take a Conditional Access challenge: fix the app (or have it request OIDC scopes only), or keep the legacy behaviour for that ONE policy with Customize behavior — never Disable enforcement tenant-wide. ${BASELINE_SCOPES_DOC}`);
    }

    // 5. CA-immune resources — awareness
    if (raws.some((p) => isActive(p) && allApps(p))) {
      F(out, "info", "CA-Immune Resources", "6 Microsoft resources are always immune to Conditional Access", null,
        `Even policies targeting "All resources" never apply to: ${CA_IMMUNE.map(([n]) => n).join(", ")}. These always show notApplied in sign-in logs. Notably, ${CA_IMMUNE[0][0]} and the ${CA_IMMUNE[3][0]} can be used to verify passwords (password spraying) without triggering CA or MFA failure logs.`,
        "By design — cannot be changed. Monitor sign-in logs for these resource IDs, as they allow password verification without CA evaluation.");
    }

    // 6. Risk-based policies (Entra ID P2)
    (function checkRisk() {
      const usesSignInRisk = (p) => ((p.conditions?.signInRiskLevels) || []).length > 0;
      const usesUserRisk = (p) => ((p.conditions?.userRiskLevels) || []).length > 0;
      if (!raws.filter(isActive).some(usesSignInRisk)) {
        F(out, "medium", "Risk-Based Access", "No policy uses sign-in risk as a condition", null,
          "No enabled or report-only policy conditions on SIGN-IN risk (anomalous travel, token anomalies, password spray detections). Identity Protection signals are computed but nothing acts on them in real time.",
          "Create: a policy for All users (exclude break-glass and guests — their sign-in risk works, but Microsoft recommends always-on MFA for them instead), All resources, Conditions → Sign-in risk → Medium and High, Grant → Require authentication strength (Multifactor authentication) with Sign-in frequency → Every time. Needs Entra ID P2. Start report-only. Why: a risky sign-in is then asked to prove itself before it gets in, instead of just being logged.");
      }
      if (!raws.filter(isActive).some(usesUserRisk)) {
        F(out, "medium", "Risk-Based Access", "No policy uses user risk as a condition", null,
          "No enabled or report-only policy conditions on USER risk (leaked credentials, confirmed compromise). A user Microsoft has flagged as likely compromised authenticates like anyone else.",
          "Create: a policy for All users (exclude break-glass and guests — their user risk lives in their home tenant and they cannot remediate it here), All resources, Conditions → User risk → High, Grant → Require risk remediation. It works for password and passwordless users alike, where Require password change cannot help a passkey user. Needs Entra ID P2. Start report-only.");
      }
    })();

    // 7. Microsoft-managed policies
    (function checkManaged() {
      const managed = raws.filter((p) => /^microsoft[- ]managed/i.test(p.displayName || ""));
      if (!managed.length) return;
      const phantom = managed.filter((p) => p.state === "disabled");
      F(out, phantom.length ? "low" : "info", "Microsoft-Managed Policies",
        `${managed.length} Microsoft-managed policy(ies) in the tenant${phantom.length ? ` — ${phantom.length} disabled` : ""}`, null,
        `Microsoft-managed policies present: ${managed.map((p) => `"${p.displayName}" (${p.state})`).join(", ")}. Microsoft creates these automatically and can move them from report-only to On after a notice period.` +
        (phantom.length ? " Disabled managed policies can be Baseline Security Mode phantom drafts (message center MC1246002) — they may reappear or activate when Microsoft advances the rollout." : ""),
        "Review each managed policy against your own baseline — if your equivalent policy is stronger, the managed one is redundant but harmless; if you disabled one, make sure your own policy actually covers the same gap, because Microsoft disables theirs on the assumption that it does.");
    })();

    // 9–10 (25473): two baseline controls nothing here looked for.
    const REG_SEC = "urn:user:registersecurityinfo";
    (function checkSecurityInfoRegistration() {
      const acts = (p) => A(p).includeUserActions || [];
      const guards = (p) => acts(p).includes(REG_SEC) && (hasMfa(p) || hasBlock(p));
      if (enabled.some(guards)) return;
      const ro = reportOnly.filter(guards).concat(off.filter(guards));
      F(out, ro.length ? "low" : "medium", "Security Info Registration",
        ro.length ? "Security info registration is protected only by a policy that is not On" : "Nothing protects security info registration", ro[0] || null,
        ro.length
          ? `${ro.map((p) => p.displayName).join(", ")} protect${ro.length === 1 ? "s" : ""} the Register security information action but ${ro.length === 1 ? "is" : "are"} not enforcing, so today anyone who has a user's password can register their own MFA method for that user from anywhere.`
          : "No enabled policy targets the Register security information user action. Whoever knows a user's password — and has not been asked for MFA yet, as with every new account — can register their own authenticator for that account from anywhere, and from then on passes MFA as that user. Since 6 July 2026 the same action also covers Windows Hello for Business and macOS Platform SSO credential registration.",
        "Create: Users → All users (exclude break-glass, and exclude guests — a Temporary Access Pass does not work for them), Target resources → User actions → Register security information, Conditions → Locations → include Any location, exclude All trusted locations, Grant → Require authentication strength (Multifactor authentication) — new users bootstrap with a Temporary Access Pass. Why: it closes the window in which the first person to sign in with a password decides which MFA method the account gets.");
    })();

    (function checkDeviceCodeFlow() {
      const dcf = (p) => hasBlock(p) && /deviceCodeFlow/i.test(String(p.conditions?.authenticationFlows?.transferMethods || ""));
      const wide = (p) => dcf(p) && coversEveryone(p) && allApps(p);
      if (enabled.some(wide)) return;
      const narrow = enabled.filter(dcf);
      const staged = reportOnly.concat(off).filter(dcf);
      const sev = narrow.length || staged.length ? "low" : "medium";
      F(out, sev, "Authentication Flows",
        narrow.length ? "Device code flow is blocked, but not for everyone"
          : staged.length ? "Device code flow block exists but is not On" : "Device code flow is not blocked",
        narrow[0] || staged[0] || null,
        (narrow.length ? `${narrow.map((p) => p.displayName).join(", ")} block${narrow.length === 1 ? "s" : ""} the device code flow for part of the tenant only (not all users on All resources). `
          : staged.length ? `${staged.map((p) => p.displayName).join(", ")} would block the device code flow but ${staged.length === 1 ? "is" : "are"} not enforcing. ` : "")
        + "Device code sign-in lets a user approve a sign-in that started on ANOTHER device — which is exactly what device-code phishing abuses: the attacker starts the flow, sends the code, and the user completes MFA for them. Most tenants only need it for a few devices (Teams Rooms on Android, some CLIs).",
        "Create: Users → All users (exclude break-glass, and the resource accounts of Teams Android devices that still use it), Target resources → All resources, Conditions → Authentication flows → Device code flow, Grant → Block access. Run it report-only first and look at who still uses the flow. Why: blocking the flow removes device-code phishing outright; the few legitimate uses are known and can be excluded by name.");
    })();

    // 11 (25475): two groups, one name. Every screen, export and catalog shows
    // groups by display name, so two groups sharing one look like one — and a
    // policy set that uses one here and the other there splits a persona in
    // two without anybody seeing it (the CloudFellows baseline had two
    // CAB-SEC-U-Persona-Externals: the MFA policy on one, CA000's exclusion
    // on the other, so members of the second got no MFA from either).
    (function checkDuplicateGroupNames() {
      const names = ctx.names || {};
      const uses = new Map();   // id -> Set(policy names)
      for (const p of raws.filter(isActive)) {
        for (const id of [...(U(p).includeGroups || []), ...(U(p).excludeGroups || [])]) {
          if (!uses.has(id)) uses.set(id, new Set());
          uses.get(id).add(p.displayName || "(unnamed policy)");
        }
      }
      const byName = new Map();
      for (const id of uses.keys()) {
        const n = names[id];
        if (!n || n === id) continue;
        const k = String(n).trim().toLowerCase();
        if (!byName.has(k)) byName.set(k, { name: n, ids: [] });
        byName.get(k).ids.push(id);
      }
      for (const { name, ids } of byName.values()) {
        if (ids.length < 2) continue;
        const lines = ids.map((id) => `${id} — used by ${[...uses.get(id)].slice(0, 6).join(", ")}${uses.get(id).size > 6 ? ` and ${uses.get(id).size - 6} more` : ""}`);
        F(out, "high", "Group Hygiene", `${ids.length} different groups are all called "${name}"`, null,
          `Conditional Access points at ${ids.length} separate groups that share the display name "${name}": ${lines.join("; ")}. Everything that shows a group by name shows them as one, so a policy that includes one and a policy that excludes the other look consistent while they are not — a member of one group is treated by one set of policies and a member of the other by another.`,
          `Pick the group to keep. Move the members of the other into it, point every policy listed above at the one you keep (include and exclude alike), then delete or rename the other so the name is unique again. Why: a persona is a group; two groups under one name is two personas nobody can tell apart.`);
      }
    })();

    // 12 (25475): an ALLOW-LIST block — block All users on All resources,
    // unconditionally, excluding the groups that are allowed in (CloudFellows
    // CA099 "block non-persona"). It is only safe when it excludes every group
    // another policy was written for. Two ways to miss one: a group another
    // policy INCLUDES, or a group the other All-users policies all agree to
    // exclude (the shared-device accounts) — both get blocked outright.
    (function checkAllowListBlocks() {
      const names = ctx.names || {};
      const nm = (id) => names[id] && names[id] !== id ? `"${names[id]}"` : id;
      const uncond = (p) => {
        const c = p.conditions || {}, loc = c.locations || {}, pl = c.platforms || {}, cat = c.clientAppTypes || [];
        return !(loc.includeLocations || []).length && !(loc.excludeLocations || []).length
          && !(pl.includePlatforms || []).length && !(cat.length && !cat.includes("all"))
          && !(c.signInRiskLevels || []).length && !(c.userRiskLevels || []).length
          && !c.devices?.deviceFilter && !c.authenticationFlows?.transferMethods;
      };
      const lists = raws.filter((p) => isActive(p) && hasBlock(p) && allUsers(p) && allApps(p) && uncond(p) && (U(p).excludeGroups || []).length >= 3);
      for (const b of lists) {
        const allowed = new Set(U(b).excludeGroups || []);
        const others = raws.filter((p) => p.id !== b.id && isActive(p));
        const missedInc = new Map();
        for (const p of others) for (const id of U(p).includeGroups || []) {
          if (allowed.has(id)) continue;
          if (!missedInc.has(id)) missedInc.set(id, []);
          missedInc.get(id).push(p.displayName || "(unnamed policy)");
        }
        const exclCount = new Map();
        for (const p of others.filter(allUsers)) for (const id of U(p).excludeGroups || []) exclCount.set(id, (exclCount.get(id) || 0) + 1);
        const missedExc = [...exclCount].filter(([id, n]) => n >= 2 && !allowed.has(id) && !missedInc.has(id));
        const ext = U(b).excludeGuestsOrExternalUsers;
        const extTypes = ext ? String(ext.guestOrExternalUserTypes || "").split(",").map((x) => x.trim()) : [];
        const blockedTypes = ["serviceProvider", "b2bDirectConnectUser", "otherExternalUser"].filter((t) => !extTypes.includes(t) && !(U(b).excludeUsers || []).includes("GuestsOrExternalUsers"));
        const TL = { serviceProvider: "service provider (GDAP) admins", b2bDirectConnectUser: "B2B direct connect users", otherExternalUser: "other external users" };
        if (!missedInc.size && !missedExc.length && !blockedTypes.length) continue;
        const parts = [];
        if (missedInc.size) parts.push(`groups other policies INCLUDE but this block does not exclude — their members are blocked from everything: ${[...missedInc].map(([id, ps]) => `${nm(id)} (included by ${ps.slice(0, 3).join(", ")}${ps.length > 3 ? "…" : ""})`).join("; ")}`);
        if (missedExc.length) parts.push(`groups the other All-users policies exclude but this one does not: ${missedExc.map(([id, n]) => `${nm(id)} (excluded by ${n} policies)`).join("; ")}`);
        if (blockedTypes.length) parts.push(`identities that can never be in a group, and so are blocked by it: ${blockedTypes.map((t) => TL[t]).join(", ")}`);
        F(out, missedInc.size || missedExc.length ? "high" : "medium", "Allow-List Block", "Allow-list block does not let in everyone the other policies expect", b,
          `This policy blocks All users on All resources except ${allowed.size} excluded groups — an allow-list. Anyone outside those groups is shut out the moment it is On. It misses: ${parts.join(". ")}.`,
          `Where: this policy → Users → Exclude. Change: add ${[...(missedInc.size ? ["each group listed as included elsewhere (or take it out of the policy that includes it, if it only belongs to a rollout)"] : []), ...(missedExc.length ? ["the groups the other All-users policies exclude (typically the shared-device resource accounts)"] : []), ...(blockedTypes.length ? ["Guest or external users → the types listed, if you want them in (service provider users are how a CSP partner administers this tenant)"] : [])].join("; ")}. Why: an allow-list is only as good as its list — whatever is not on it is blocked from every resource.`);
      }
    })();

    // 8. Platform conditions without an unknown-platform block (user-agent spoofing)
    (function checkPlatformBypass() {
      const plat = (p) => p.conditions?.platforms || {};
      const platformScoped = enabled.filter((p) => {
        const inc = plat(p).includePlatforms || [];
        return inc.length && !inc.includes("all") && (hasMfa(p) || hasBlock(p) || hasCompliance(p));
      });
      if (!platformScoped.length) return;
      // The documented mitigation: a companion policy that includes ALL
      // platforms, excludes the known ones, and blocks — catching the
      // "unknown platform" a spoofed user agent lands on.
      const companion = enabled.find((p) => {
        const pl = plat(p);
        return hasBlock(p) && (pl.includePlatforms || []).includes("all") && (pl.excludePlatforms || []).length > 0;
      });
      if (companion) {
        F(out, "info", "Platform Bypass", `Platform-scoped policies covered by an unknown-platform block ✓`, null,
          `${platformScoped.length} policy(ies) scope controls to specific device platforms: ${platformScoped.slice(0, 6).map((p) => p.displayName).join(", ")}${platformScoped.length > 6 ? "…" : ""}. The platform condition comes from the USER AGENT, which any client can spoof — but "${companion.displayName}" blocks all platforms except the excluded known ones, so a spoofed/unknown user agent is caught.`,
          "No change required — keep the block-unknown-platforms companion in place when adding new platform-scoped policies.");
      } else {
        F(out, "high", "Platform Bypass", `${platformScoped.length} platform-scoped policy(ies) with no unknown-platform block`, null,
          `${platformScoped.length} policy(ies) apply controls only to specific device platforms: ${platformScoped.slice(0, 6).map((p) => p.displayName).join(", ")}${platformScoped.length > 6 ? "…" : ""}. The platform condition is derived from the USER AGENT string, which any attacker can spoof — sending an unrecognised user agent makes the sign-in match no platform and skip these policies entirely.`,
          'Add a companion policy: include All platforms, exclude the platforms you actually support, grant Block. A spoofed or unknown user agent then lands in the block instead of escaping the platform-scoped controls.');
      }
    })();
  }

  // ─── Per-policy checks ────────────────────────────────────────────
  function policyChecks(p, raws, ctx, out) {
    if (!isActive(p)) return;

    // FOCI token sharing
    const fociExcluded = appsExc(p).filter((id) => FOCI[String(id).toLowerCase()]);
    if (fociExcluded.length) {
      const names = fociExcluded.map((id) => FOCI[String(id).toLowerCase()]);
      F(out, "critical", "FOCI Token Sharing", `${names.length} excluded app(s) share tokens with the entire FOCI family`, p,
        `Excluded: ${names.join(", ")}. These belong to the FOCI family (Family of Client IDs) — all ${FOCI_COUNT}+ members share refresh tokens, so any family app can obtain an access token for any other. Excluding one effectively excludes ALL of them (Teams, Office, Outlook, OneDrive, Edge, Authenticator, Company Portal, …).`,
        "Where: this policy → Target resources → Exclude. Change: remove the FOCI app from the exclusion. If that app genuinely needs different treatment, give it its own policy with the controls it can meet instead of excluding it from this one. Why: FOCI apps share refresh tokens, so excluding one app hands the exclusion to the whole family — Teams, Outlook, OneDrive, Edge and the rest.");
    }

    // Known CA-bypass apps excluded
    const bypassExcluded = appsExc(p)
      .map((id) => ({ id, e: BYPASS_APPS[String(id).toLowerCase()] }))
      .filter((x) => x.e);
    if (bypassExcluded.length) {
      F(out, "high", "Known CA Bypass Apps", `${bypassExcluded.length} app(s) with documented CA bypass capability excluded`, p,
        "Excluded apps with documented bypass capability: " +
        bypassExcluded.map((x) => `${x.e[0]} — ${x.e[1]}`).join(" · "),
        "Where: this policy → Target resources → Exclude. Change: remove each listed app unless someone can name the reason and owns it; where it must stay, cover that app with its own policy that requires at least MFA. Why: these are public clients anyone can sign in with, and they reach hundreds of resources — excluding them turns a stolen password into broad access.");
    }

    // Device registration bypass (MSRC VULN-153600, by design)
    (function checkDrs() {
      const explicit = appsInc(p).includes(DRS_ID) || (A(p).includeUserActions || []).includes(REGISTER_DEVICE_ACTION);
      if (!explicit && !allApps(p)) return;
      const loc = p.conditions?.locations;
      const usesLocation = !!loc && ((loc.includeLocations || []).length > 0 || (loc.excludeLocations || []).length > 0);
      if (!usesLocation && !hasCompliance(p)) return;   // nothing the DRS would ignore
      if (hasMfa(p)) return;                            // DRS honors MFA — protected
      // A dedicated registration-MFA policy is the documented mitigation
      const covered = raws.some((q) => q.id !== p.id && isActive(q) && hasMfa(q) &&
        ((A(q).includeUserActions || []).includes(REGISTER_DEVICE_ACTION) || appsInc(q).includes(DRS_ID)));
      if (covered) return;
      const leans = [usesLocation ? "location-based conditions" : null, hasCompliance(p) ? "a compliant/hybrid-joined device requirement" : null].filter(Boolean).join(" and ");
      F(out, explicit ? "high" : "medium", "Device Registration Bypass",
        explicit ? "Device registration protected only by controls the service ignores" : "Device Registration Service not covered by this policy's controls", p,
        `This policy relies on ${leans}, but the Device Registration Service ignores location and device-compliance conditions — only MFA / authentication strength is honored (MSRC VULN-153600, confirmed by-design). No separate policy requires MFA for the register-device user action, so device registration currently has no working control from this policy: an attacker can register a device from an untrusted location.`,
        'Create: a policy for All users, Target resources → User actions → Register or join devices, Grant → Require multifactor authentication. Keep the controls on this policy as they are. Why: the device registration service ignores location and device-compliance conditions — only MFA is honoured there — so this policy alone does not stop a device being registered from anywhere.');
    })();

    // Swiss cheese: grant OR across controls of differing strength
    (function checkOr() {
      const g = G(p);
      if (g.operator !== "OR") return;
      // 25479: an authentication strength and a terms-of-use are grant
      // options too. Read from builtInControls alone, "MFA strength OR
      // compliant device" had one control and was never judged, and "MFA OR
      // terms of use" — accept the terms, skip MFA — was invisible.
      const controls = grants(p).filter((c) => c !== "block");
      if (g.authenticationStrength && !controls.includes("mfa")) controls.push("mfa");
      if ((g.termsOfUse || []).length) controls.push("termsOfUse");
      if (controls.length <= 1) return;
      const groupsOf = new Set(controls.map((c) => EQUIV_GROUP[c] || `unique:${c}`));
      const labels = controls.map((c) => c === "mfa" && g.authenticationStrength ? `Require authentication strength "${g.authenticationStrength.displayName || "…"}"` : CONTROL_LABEL[c] || c);
      // Accepted when EVERY control is a management control: one group (compliant
      // OR hybrid-joined) or the device-trust + app-protection pair — Microsoft's
      // MDM-or-MAM pattern for BYOD, where a managed device satisfies the
      // compliance side and an unmanaged one satisfies app protection. Both sides
      // are the same tier, so there is no weaker control to fall through to. An OR
      // that mixes in MFA, password change or terms of use stays High.
      const allManagement = controls.every((c) => !!EQUIV_GROUP[c]);
      if (allManagement) {
        const pair = groupsOf.size === 2;
        F(out, "info", "Swiss Cheese Model", 'Grant OR between equivalent-strength controls — accepted pattern', p,
          pair
            ? `Requires ${labels.join(" OR ")} — a managed device satisfies the compliance side, an unmanaged BYOD device satisfies the app-protection side. Both are management-based controls of the same tier (Microsoft's MDM-or-MAM pattern), so there is no weaker control to downgrade to.`
            : `Requires ${labels.join(" OR ")} — both are controls of the same strength tier (a Microsoft-recommended pattern such as compliant OR hybrid-joined device), so there is no weaker control to downgrade to.`,
          "No change required. If these controls are meant to be layered on top of MFA, enforce the MFA layer in a separate policy — do not rely on this policy alone for MFA.");
        return;
      }
      // 25469: not every OR is a weakest-link hole. MFA OR a compliant /
      // hybrid-joined device is a Microsoft template ("require compliant or
      // hybrid joined device or MFA"): an attacker with a password still has
      // to beat MFA or bring a managed device. MFA OR app protection is the
      // real downgrade — app protection is met on any phone with the app, no
      // second factor at all.
      const ids = new Set(controls);
      const deviceOrMfa = ids.has("mfa") && [...ids].every((c) => c === "mfa" || EQUIV_GROUP[c] === "device-trust");
      if (deviceOrMfa) {
        F(out, "low", "Swiss Cheese Model", 'Grant "OR" between MFA and a managed device — Microsoft template, by design', p,
          `Requires ${labels.join(" OR ")}. A sign-in passes with MFA, or from a managed device without an MFA prompt. That is Microsoft's own template: a stolen password alone meets neither. It is a choice, not a hole — if your standard is MFA on managed devices too, it does not meet it.`,
          'No change needed if managed devices without MFA are acceptable to you. If they are not: set "For multiple controls" to "Require all the selected controls" — every user on an unmanaged device is then blocked, so pilot it report-only first.');
        return;
      }
      const soft = controls.filter((c) => EQUIV_GROUP[c] === "app-protection" || c === "passwordChange");
      F(out, soft.length && ids.has("mfa") && !ids.has("termsOfUse") ? "medium" : "high", "Swiss Cheese Model", 'Grant "OR" lets a sign-in skip MFA', p,
        `Requires ${labels.join(" OR ")}. With OR, meeting any ONE of them is enough — ${ids.has("termsOfUse") ? "accepting the terms of use is a click, not a second factor, so a stolen password plus that click gets in without MFA" : soft.length ? `${soft.map((c) => CONTROL_LABEL[c] || c).join(" / ")} can be met without a second factor, so a stolen password plus the right app gets in without MFA` : "the easiest of them decides what an attacker has to beat"}.`,
        'Where: this policy\'s grant. Change: "For multiple controls" → "Require all the selected controls", or move the MFA requirement to its own policy so it is never an alternative. Why: MFA should be required on its own, not offered as one of several ways in.');
    })();

    // Swiss cheese: policy with grant controls but no MFA baseline
    (function checkNoMfa() {
      const g = G(p);
      if (!grants(p).length || hasBlock(p) || hasMfa(p)) return;
      if (!targetsUsers(p)) return; // workload/agent policies can't do interactive MFA
      if (grants(p).every((c) => c in EQUIV_GROUP)) return; // pure device-trust/app-protection layer is fine
      F(out, "medium", "Swiss Cheese Model", "Policy grants access without requiring MFA", p,
        `Grants access with: ${grants(p).map((c) => CONTROL_LABEL[c] || c).join(", ")} — but no MFA. Per the Swiss cheese model, MFA should be the baseline layer under everything else.`,
        "Check first whether an MFA policy on All resources already reaches these same users — if it does, there is nothing to change, because every applicable policy must be satisfied. If none does: add Require multifactor authentication to this policy's grant (with Require all the selected controls). Why: MFA should sit under every other control, not beside it.");
    })();

    // Legacy auth targeted but not blocked — correlated with the tenant's
    // dedicated block: CA applies the UNION of policies, so when an enabled
    // block catches legacy sign-ins anyway, a grant policy that merely lists
    // the legacy client types is overlap, not a hole. The residual risk is
    // only whoever is EXCLUDED from the block.
    if (targetsLegacy(p) && !hasBlock(p)) {
      const cover = raws.find((q) => q.id !== p.id && isEnabled(q) && targetsLegacy(q) && hasBlock(q));
      if (cover && coversEveryone(cover)) {
        F(out, "low", "Legacy Authentication", "Legacy auth client types listed — covered by the tenant-wide block", p,
          `This policy lists legacy client types (Exchange ActiveSync / Other) without blocking them, but "${cover.displayName}" blocks legacy authentication tenant-wide, so legacy sign-ins are stopped regardless of this policy. Residual exposure: only identities excluded from that block. Tidier is to scope this policy to modern clients (Browser + Mobile apps and desktop clients) so intent and effect match.`,
          `No urgent action — the block carries the control. Optionally narrow this policy's client apps to modern types, and review the exclusions on "${cover.displayName}", because those identities are the only path legacy auth has left.`);
      } else if (cover) {
        F(out, "medium", "Legacy Authentication", "Legacy auth clients targeted but NOT blocked — block exists but is not tenant-wide", p,
          `This policy targets legacy client types without blocking them. "${cover.displayName}" blocks legacy authentication, but its scope is narrower than All users — anyone outside that scope can still use legacy auth against this policy's grant.`,
          `Widen "${cover.displayName}" to All users (with break-glass excluded), or change this policy's grant to Block for the legacy client types.`);
      } else {
        F(out, "high", "Legacy Authentication", "Legacy auth clients targeted but NOT blocked", p,
          "This policy targets legacy authentication clients (Exchange ActiveSync / Other) but does not block them, and no enabled policy blocks legacy authentication elsewhere. Legacy auth protocols cannot perform MFA.",
          "Change the grant to Block access, or create a dedicated tenant-wide legacy-auth block. Legacy auth is a primary vector for password spray and credential stuffing.");
      }
    }

    // Guest authentication strength. 25469: this used to fire on EVERY guest
    // MFA policy ("verify cross-tenant trust", medium) — but a B2B guest who
    // is not trusted simply registers MFA in your tenant, which is Microsoft's
    // documented default, not a problem. What IS a problem is a strength whose
    // every allowed combination needs a method a guest can only complete at
    // home. The MS Learn tab carries the full guest analysis (trust read from
    // the tenant, the matrix, the fixes); this is the one-line version.
    (function checkGuestStrength() {
      if (!targetsGuests(p)) return;
      const ref = G(p).authenticationStrength;
      if (!ref?.id) return;
      const asp = ctx.strengths?.get(ref.id);
      const combos = asp?.allowedCombinations || [];
      if (!combos.length) return;
      const HOME = ["fido2", "windowshelloforbusiness", "x509certificatesinglefactor", "x509certificatemultifactor", "devicebasedpush", "hardwareoath"];
      const homeOnly = (c) => String(c).split(",").some((m) => HOME.includes(m.trim().toLowerCase()));
      if (combos.some((c) => !homeOnly(c))) return;
      F(out, "high", "Guest Authentication Strength", "Guests cannot complete this authentication strength in your tenant", p,
        `This policy requires the strength "${asp.displayName || ref.displayName || ref.id}" of guests, and every combination it allows needs a method a guest can only complete in their HOME tenant (passkey / FIDO2, Windows Hello, certificate, Authenticator phone sign-in, hardware token). In your tenant a guest can only register SMS, voice, Authenticator push or a software token — none of which this strength accepts. Unless you trust MFA from their tenant AND their tenant has deployed one of these methods, they are blocked.`,
        "Exclude: the guest and external user types from this policy. Create: a guest MFA policy with Require multifactor authentication (or the Multifactor authentication strength). Or, for specific partners who have deployed passkeys: trust their MFA claims in cross-tenant access settings. The 📘 MS Learn tab shows which guest types this reaches and whether trust is on.");
    })();

    // Named-location hygiene (data: ctx.namedLocations)
    (function checkLocations() {
      const loc = p.conditions?.locations;
      if (!loc) return;
      const locs = ctx.namedLocations || [];
      const byId = new Map(locs.map((l) => [String(l.id).toLowerCase(), l]));
      // 32904: "All Compliant Network locations" (Global Secure Access) is
      // Microsoft's, the same id in every tenant, and the named-locations
      // list does not return it — it is not a dangling reference
      const refs = [...(loc.includeLocations || []), ...(loc.excludeLocations || [])]
        .filter((id) => id !== "All" && id !== "AllTrusted" && String(id).toLowerCase() !== "3d46dbda-8382-466a-856d-eb00cbc6b910");
      // deleted / missing named locations — the policy silently matches nothing there
      if (locs.length) {
        const missing = refs.filter((id) => !byId.has(String(id).toLowerCase()));
        if (missing.length) {
          F(out, "high", "Named Locations", `Policy references ${missing.length} deleted or missing named location(s)`, p,
            `${missing.length} location id(s) on this policy no longer exist in the tenant: ${missing.map((id) => String(id).slice(0, 8) + "…").join(", ")}. Entra keeps the GUID and the condition silently matches nothing — the policy's scope is not what it appears to be.`,
            "Remove the dangling reference or recreate the named location. Check whether the policy's intent still holds without it.");
        }
        // "All trusted locations" while locations exist that are not marked trusted
        const usesAllTrusted = (loc.includeLocations || []).includes("AllTrusted") || (loc.excludeLocations || []).includes("AllTrusted");
        if (usesAllTrusted) {
          const untrusted = locs.filter((l) => l.isTrusted === false && (l["@odata.type"] || "").includes("ipNamedLocation"));
          if (untrusted.length) {
            F(out, "medium", "Named Locations", `Policy uses "All trusted locations" but ${untrusted.length} IP location(s) are not marked trusted`, p,
              `This policy conditions on "All trusted locations", yet ${untrusted.length} IP named location(s) in the tenant are NOT flagged as trusted: ${untrusted.slice(0, 5).map((l) => l.displayName).join(", ")}${untrusted.length > 5 ? "…" : ""}. If any of those ranges are actually corporate networks, sign-ins from them do not count as trusted here.`,
              "Review each unmarked location: tick 'Mark as trusted location' for genuine corporate ranges, or leave untrusted deliberately — but make that an explicit decision, not an oversight.");
          }
        }
        // country locations with no countries defined
        for (const id of refs) {
          const l = byId.get(String(id).toLowerCase());
          if (l && (l["@odata.type"] || "").includes("countryNamedLocation") && !((l.countriesAndRegions || []).length)) {
            F(out, "medium", "Named Locations", `Country location "${l.displayName}" has no countries defined`, p,
              `The referenced country named location "${l.displayName}" contains an empty country list — the condition matches nothing, so this policy's location scoping is inert.`,
              "Add the intended countries to the named location, or remove the reference.");
          }
        }
      }
    })();

    // MFA client-app-type coverage
    (function checkClientApps() {
      if (!hasMfa(p) || !allUsers(p)) return;
      const types = p.conditions?.clientAppTypes || [];
      if (!types.length || types.includes("all")) return;
      const missing = ["browser", "mobileAppsAndDesktopClients"].filter((t) => !types.includes(t));
      if (!missing.length) return;
      const LABEL = { browser: "Browser", mobileAppsAndDesktopClients: "Mobile apps and desktop clients" };
      F(out, "medium", "Client App Coverage", `MFA policy does not cover client app type(s): ${missing.map((t) => LABEL[t]).join(", ")}`, p,
        `This broad MFA policy only applies to the ${types.map((t) => LABEL[t] || t).join(", ")} client type(s). Sign-ins from ${missing.map((t) => LABEL[t]).join(" and ")} are not covered by it — an attacker simply uses the uncovered client type.`,
        'Set Client apps to cover Browser AND Mobile apps and desktop clients (legacy protocols belong in a separate block policy). A modern-auth MFA policy with a client-type hole is a bypass, not a policy.');
    })();

    // Resilience defaults disabled
    (function checkResilience() {
      if (p.sessionControls?.disableResilienceDefaults === true) {
        F(out, "medium", "Resilience Defaults", "Resilience defaults are disabled", p,
          "This policy disables resilience defaults. During an Entra outage, existing sessions covered by this policy cannot be extended using previously-seen claims — users are locked out for the duration instead of coasting on recent successful authentications.",
          "Re-enable resilience defaults (Session → Disable resilience defaults → off) unless a compliance requirement explicitly forbids extending sessions during an outage.");
      }
    })();

    // Protected Actions / authentication context policies
    (function checkAuthContext() {
      const ctxRefs = A(p).includeAuthenticationContextClassReferences || [];
      if (!ctxRefs.length) return;
      const strength = G(p).authenticationStrength;
      if (hasMfa(p) && !strength) {
        F(out, "medium", "Protected Actions", "Authentication-context policy uses basic MFA instead of an authentication strength", p,
          "This policy protects an authentication context (Protected Actions / step-up), but grants on plain 'Require MFA'. A user who already satisfied MFA at sign-in re-satisfies this without any step-up — claims are reused, so the protected action gets no extra protection.",
          "Grant an AUTHENTICATION STRENGTH instead — ideally phishing-resistant — so the step-up genuinely demands something stronger than the session already has.");
      }
      if ((U(p).includeUsers || []).includes("All") && !(U(p).includeRoles || []).length) {
        F(out, "low", "Protected Actions", 'Authentication-context policy targets "All users"', p,
          "This step-up policy applies to All users. Protected Actions and auth-context steps are usually admin-only operations — targeting everyone widens the prompt surface without adding protection for the people who matter.",
          "Scope the policy to the admin roles that actually perform the protected action, keeping All-users policies for the baseline controls.");
      }
      if (isReportOnly(p)) {
        F(out, "info", "Protected Actions", "Authentication-context policy is report-only — the step-up is not enforced", p,
          "In report-only, an authentication-context policy logs what WOULD have been demanded, but the protected action itself proceeds without the step-up.",
          "Once telemetry looks right, switch the policy On — report-only step-up protects nothing.");
      }
      if (!((U(p).excludeUsers || []).length || (U(p).excludeGroups || []).length)) {
        F(out, "medium", "Protected Actions", "Authentication-context policy has no exclusions — break-glass can be locked out of protected actions", p,
          "No users or groups are excluded. If the required strength becomes unsatisfiable (method outage, misconfigured strength), nobody — including emergency access — can perform the protected action.",
          "Exclude the break-glass accounts, exactly as on every other policy.");
      }
    })();
  }

  // ─── Persona × control coverage matrix ────────────────────────────
  const CONTROLS = [
    ["require-mfa", "MFA"],
    ["phishing-resistant-mfa", "Phishing-resistant MFA"],
    ["require-compliant-device", "Compliant device"],
    ["sign-in-risk", "Sign-in risk"],
    ["user-risk", "User risk"],
    ["session-sif", "Sign-in frequency"],
    ["block-legacy-auth", "Legacy auth block"],
    ["block-countries", "Country block"],
    ["block-non-corp-network", "Non-corp network block"],
    ["block-high-risk-apps", "High-risk app block"],
  ];
  // Personas are the CA-number ranges used everywhere else in the app (same
  // source of truth as Render.caGroup / the Policies view). Ids are the range
  // base as a string: "0" = Global, "100" = Admins, …
  const PERSONAS = [
    ["0", "🌐 Global", ["require-mfa", "sign-in-risk", "user-risk", "block-legacy-auth", "block-countries"]],
    ["100", "🛡 Admins", ["require-mfa", "phishing-resistant-mfa", "require-compliant-device", "sign-in-risk", "user-risk", "session-sif"]],
    ["200", "👤 Internals", ["require-mfa", "require-compliant-device", "sign-in-risk", "user-risk"]],
    ["300", "🤝 Externals", ["require-mfa"]],
    ["400", "🙋 Guest users", ["require-mfa"]],
    ["500", "🛡🤝 Guest admins", ["require-mfa", "phishing-resistant-mfa", "session-sif"]],
    ["600", "🔧 Microsoft 365 service accounts", ["block-non-corp-network"]],
    ["700", "☁ Azure service accounts", ["block-non-corp-network"]],
    ["800", "⚙ Corp service accounts", ["block-non-corp-network"]],
    ["900", "🤖 Workload identities", ["block-non-corp-network", "sign-in-risk"]],
    ["1000", "💻 DevOps", ["require-mfa", "require-compliant-device", "user-risk"]],
    ["1100", "🚨 E-Admins", ["require-mfa", "phishing-resistant-mfa"]],
  ];
  // Personas always shown even when the tenant has no policy for them — a gap
  // here is meaningful. Other ranges are only shown when populated.
  const CORE_PERSONAS = new Set(["0", "100", "200"]);
  // 32817 (R91, Mihai 19 Oct: "persona's are section in the smb"): under the
  // SMB Basic baseline the CA-number blocks are its SECTIONS, not the
  // CloudFellows personas — CA2xx is the compliant network, not Internals, and
  // admins get the compliant network instead of a compliant device. The matrix
  // asks each section for what that section is for.
  const SMB_PERSONAS = [
    ["0", "🌐 Base", ["require-mfa", "block-legacy-auth"]],
    ["100", "🛡 Admins", ["require-mfa", "phishing-resistant-mfa", "session-sif", "block-countries", "block-non-corp-network"]],
    ["200", "🔒 Compliant network", ["block-non-corp-network"]],
    ["900", "🚨 Break-glass", ["phishing-resistant-mfa"]],
  ];
  const SMB_CORE = new Set(["0", "100", "900"]);
  // 33802 (Mihai 1 Dec: "joey ca300 is not external but serviceaccounts"):
  // under Joey Verlinden's baseline the blocks are HIS personas — CA300 is
  // service accounts (CA300 MFA, CA301 block outside trusted locations), CA400
  // guests, CA500 agents — so the matrix asks each for what his release gives
  // it. Agents expect nothing here: their risk and network controls are agent
  // conditions none of these detectors read.
  const JOEY_PERSONAS = [
    ["0", "🌐 Global", ["require-mfa", "block-legacy-auth", "block-countries"]],
    ["100", "🛡 Admins", ["require-mfa", "phishing-resistant-mfa", "session-sif"]],
    ["200", "👤 Internals", ["require-mfa", "require-compliant-device", "sign-in-risk", "user-risk"]],
    ["300", "⚙ Service accounts", ["require-mfa", "block-non-corp-network"]],
    ["400", "🙋 Guests", ["require-mfa", "session-sif"]],
    ["500", "🤖 Agents", []],
  ];
  const JOEY_CORE = new Set(["0", "100", "200"]);
  const activeCat = () => { try { return typeof Baseline !== "undefined" && Baseline.activeCatalogId ? Baseline.activeCatalogId() : null; } catch { return null; } };
  const personaSet = () => (activeCat() === "smb" ? SMB_PERSONAS : activeCat() === "joey" ? JOEY_PERSONAS : PERSONAS);
  const coreSet = () => (activeCat() === "smb" ? SMB_CORE : activeCat() === "joey" ? JOEY_CORE : CORE_PERSONAS);

  const TB = "(?<=^|[^A-Za-z0-9])", TE = "(?=$|[^a-z0-9])";
  // Fallback for tenants that do not use the CA-number naming convention.
  const PERSONA_PATTERNS = [
    ["1100", new RegExp(`${TB}(e[\\s_-]?admins?|emergency[\\s_-]?(?:access|admins?)|break[\\s_-]?glass)${TE}`, "i")],
    ["600", new RegExp(`${TB}(microsoft365serviceaccounts?|m365service|m365svc|directorysynchronization|aadc?onnect|entraconnect)${TE}`, "i")],
    ["700", new RegExp(`${TB}(azure[\\s_-]?service[\\s_-]?accounts?|azuresvc)${TE}`, "i")],
    ["900", new RegExp(`${TB}(workload[\\s_-]?identit(?:y|ies)|workloadid|serviceprincipals?|managedidentit(?:y|ies)|agents?|aiagents?|copilotagents?)${TE}`, "i")],
    ["800", new RegExp(`${TB}(corp(?:orate)?[\\s_-]?serviceaccounts?|corpservice|corpsvc|svcaccounts?|service[\\s_-]?accounts?)${TE}`, "i")],
    ["500", new RegExp(`${TB}(guestadmins?|externaladmins?|gdap|cspadmins?|partneradmins?)${TE}`, "i")],
    ["1000", new RegExp(`${TB}(devops|developers?|devs?|engineers?)${TE}`, "i")],
    ["100", new RegExp(`${TB}(admins?|privilegedusers?|privrole|priv[\\s_-]?roles?)${TE}`, "i")],
    ["400", new RegExp(`${TB}(guestusers?|guests?)${TE}`, "i")],
    ["300", new RegExp(`${TB}(externals?|b2b|external[\\s_-]?users?|externalcollabs?)${TE}`, "i")],
    ["200", new RegExp(`${TB}(internals?|employees?|members?|staff|users?[\\s_-]?internal)${TE}`, "i")],
    ["0", new RegExp(`${TB}(global|alluser|tenantwide|baseline|allapps?|allcloudapps?)${TE}`, "i")],
  ];

  function detectPersona(name) {
    if (!name) return null;
    // primary: the CA number, exactly as the Policies view groups them
    try {
      const g = Render.caGroup(name);
      if (g && g.num != null && personaSet().some(([id]) => id === String(g.key))) return String(g.key);
    } catch { /* Render not available — fall through to name patterns */ }
    for (const [persona, re] of PERSONA_PATTERNS) if (re.test(name)) return persona;
    return null;
  }

  // A policy can cover multiple personas (CA number / name + structural).
  function policyPersonas(p) {
    const out = new Set();
    const named = detectPersona(p.displayName);
    if (named) out.add(named);
    // structural signals only add personas when the name did not classify it,
    // so a correctly numbered baseline policy stays in its own persona row.
    if (!named) {
      if (allUsers(p)) { out.add("0"); out.add("200"); out.add("100"); }
      if ((U(p).includeRoles || []).length) out.add("100");
      if (targetsGuests(p)) { out.add("400"); out.add("300"); }
    }
    return out;
  }

  // Control detectors on a raw policy
  function makeDetectors(ctx) {
    const trustedLocIds = new Set((ctx.namedLocations || []).filter((l) => l.isTrusted).map((l) => l.id));
    const hasLoc = (p) => {
      const l = p.conditions?.locations;
      return !!l && ((l.includeLocations || []).length > 0 || (l.excludeLocations || []).length > 0);
    };
    return {
      "require-mfa": (p) => hasMfa(p),
      "phishing-resistant-mfa": (p) => usesPhishingResistant(p, ctx.strengths),
      "require-compliant-device": (p) => hasCompliance(p),
      "sign-in-risk": (p) => (p.conditions?.signInRiskLevels || []).length > 0 || !!p.conditions?.agentIdRiskLevels,
      "user-risk": (p) => (p.conditions?.userRiskLevels || []).length > 0,
      // 25473: the column says Sign-in frequency, so only sign-in frequency
      // fills it. "Never persistent browser" used to count too — an admin
      // persona with only that session control read as having a session
      // lifetime it does not have. (Admin roles are already bucketed into
      // this persona structurally, so the matrix is where this gap is told.)
      "session-sif": (p) => !!S(p).signInFrequency?.isEnabled,
      "block-legacy-auth": (p) => targetsLegacy(p) && hasBlock(p),
      "block-countries": (p) => hasLoc(p) && hasBlock(p),
      "block-non-corp-network": (p) => {
        const l = p.conditions?.locations;
        if (!l || !hasBlock(p)) return false;
        const exc = l.excludeLocations || [], inc = l.includeLocations || [];
        if (exc.some((x) => x === "AllTrusted" || String(x).toLowerCase().includes("trusted"))) return true;
        if (exc.some((x) => trustedLocIds.has(x))) return true;
        return inc.includes("All") && exc.length > 0;
      },
      "block-high-risk-apps": (p) => hasBlock(p) && appsInc(p).length > 0 && !allApps(p),
    };
  }

  function severityForGap(persona, control) {
    if (persona === "100" || persona === "1100") return control === "require-mfa" || control === "phishing-resistant-mfa" ? "critical" : "high";
    if (persona === "200") return control === "require-mfa" ? "critical" : control === "block-legacy-auth" ? "high" : "medium";
    if (persona === "0") return control === "block-legacy-auth" ? "high" : "medium";
    if ((persona === "300" || persona === "400" || persona === "500") && control === "require-mfa") return "high";
    return "medium";
  }

  function personaCoverage(raws, ctx, out) {
    const det = makeDetectors(ctx);
    const PS = personaSet(), CORE = coreSet();
    const buckets = new Map(PS.map(([id]) => [id, []]));
    for (const p of raws) for (const per of policyPersonas(p)) buckets.get(per)?.push(p);

    const rows = [];
    for (const [id, label, expected] of PS) {
      const assigned = buckets.get(id);
      // ranges the tenant does not use are left out entirely (the Policies view
      // does the same); core personas stay so a real gap is still reported.
      if (!assigned.length && !CORE.has(id)) continue;
      const cells = CONTROLS.map(([cid]) => {
        if (!expected.includes(cid)) return { control: cid, status: "na", policies: [] };
        const hit = assigned.filter((p) => isEnabled(p) && det[cid](p));
        const roHit = assigned.filter((p) => isReportOnly(p) && det[cid](p));
        // A policy that implements the control but sits Off is NOT the same as a
        // missing control — it is deployed, just not enforcing (a freshly
        // imported persona is Off by design). Always distinguish the two, so an
        // existing-but-disabled control reads as "deployed but Off", not
        // "missing", even outside a recognised baseline tenant.
        const offHit = assigned.filter((p) => p.state === "disabled" && det[cid](p));
        const status = hit.length ? "present" : roHit.length ? "partial" : offHit.length ? "off" : "missing";
        const persona = label.replace(/^\S+\s*/, "");
        const [, clabel] = CONTROLS.find(([c]) => c === cid);
        if (status === "missing") {
          F(out, severityForGap(id, cid), "Persona Coverage", `${persona}: missing ${clabel}`, null,
            `No enabled policy in the ${persona} persona implements "${clabel}". Personas are matched on policy naming conventions (Claus Jespersen's Zero Trust framework, CA-number blocks) plus structural signals (All-users, roles, guests).`,
            (cid === "session-sif" ? "Where: the MFA policy of this persona, or a session policy for the same users. Change: Session → Sign-in frequency → 4 hours (Every time for the admin portals), with Persistent browser session → Never persistent. Why: a short session limits what a stolen token is worth; CIS asks 4 hours or less for admins. " : "Where: the policies of this persona (the CA-number range). Change: add the missing control to the persona's existing policy, or create one for it — the 🧬 Baseline tool shows the catalog policy that provides it. If the persona is covered by a tenant-wide policy under another number, this cell can be read as covered."));
        } else if (status === "off") {
          F(out, "low", "Persona Coverage", `${persona}: ${clabel} deployed but Off`, null,
            `The ${persona} persona has ${offHit.length} policy(ies) implementing "${clabel}", but every one of them is in the Off (disabled) state, so the control is deployed yet not enforcing: ${offHit.slice(0, 5).map((p) => p.displayName).join(", ")}${offHit.length > 5 ? ` and ${offHit.length - 5} more` : ""}.`,
            "Expected right after an import (policies land Off) or in a staging tenant. To enforce, switch the policy to Report-only first, review the sign-in impact, then set it to On.");
        }
        const shown = hit.length ? hit : roHit.length ? roHit : offHit;
        return { control: cid, status, policies: shown.map((p) => p.displayName) };
      });
      const exp = cells.filter((c) => c.status !== "na");
      const scored = exp.filter((c) => c.status === "present").length
        + exp.filter((c) => c.status === "partial").length * 0.5
        + exp.filter((c) => c.status === "off").length * 0.25;
      rows.push({ id, label, policies: assigned.length, cells, score: exp.length ? Math.round((scored / exp.length) * 100) : 100 });
    }
    return rows;
  }

  // ─── Zero Trust scorecard ─────────────────────────────────────────
  // Three pillars, each a weighted average of 0–100 signals derived from the
  // policies and the findings above. Modeled on the scorecard in
  // github.com/Jhope188/ca-policy-analyzer (independent reimplementation).
  function zeroTrust(raws, ctx, findings) {
    const active = raws.filter(isActive);
    const enabled = raws.filter(isEnabled);
    const pct = (a, b) => b ? Math.round((a / b) * 100) : 0;
    const has = (cat, sevs) => findings.some((f) => f.category === cat && (!sevs || sevs.includes(f.severity)));
    const nOf = (cat, sevs) => findings.filter((f) => f.category === cat && (!sevs || sevs.includes(f.severity))).length;
    const cap = (n) => Math.max(0, Math.min(100, n));

    const userPolicies = enabled.filter((p) => targetsUsers(p));
    const mfaPct = pct(userPolicies.filter((p) => hasMfa(p) || hasBlock(p)).length, userPolicies.length);
    const anyPR = active.some((p) => usesPhishingResistant(p, ctx.strengths));
    const anyCompliant = active.some(hasCompliance);
    const anyRisk = active.some((p) => ((p.conditions?.signInRiskLevels) || []).length || ((p.conditions?.userRiskLevels) || []).length);
    const adminMfa = active.some((p) => hasMfa(p) && ((U(p).includeRoles || []).length || /admin/i.test(p.displayName || "")));

    // Fourth element: the finding categories a signal is derived from or
    // most closely related to — clicking the signal in the scorecard filters
    // the findings list to these. Empty = nothing to drill into.
    const verify = [
      ["MFA or block on enabled user policies", 3, mfaPct, ["MFA Coverage", "Client App Coverage", "Security Info Registration"]],
      ["Phishing-resistant strength in use", 2, anyPR ? 100 : 0, ["MFA Coverage", "Guest Authentication Strength"]],
      ["Compliant/hybrid device required somewhere", 2, anyCompliant ? 100 : 0, ["Device Registration Bypass", "Persona Coverage"]],
      ["Risk signals used as conditions", 2, anyRisk ? 100 : 0, ["Risk-Based Access"]],
      ["Admin-scoped MFA policy", 3, adminMfa ? 100 : 0, ["MFA Coverage", "Persona Coverage"]],
    ];

    const roleExcl = nOf("Privileged Role Exclusions") + nOf("Known CA Bypass Apps") + nOf("FOCI Token Sharing");
    const guestCovered = active.some((p) => targetsGuests(p) && (hasMfa(p) || hasBlock(p)));
    const stepUp = active.some((p) => (A(p).includeAuthenticationContextClassReferences || []).length);
    const avgExc = active.length
      ? active.reduce((n, p) => n + (U(p).excludeUsers || []).length + (U(p).excludeGroups || []).length, 0) / active.length : 0;

    const least = [
      ["No privileged/bypass exclusions flagged", 3, cap(100 - roleExcl * 25), ["Known CA Bypass Apps", "FOCI Token Sharing", "Resource Exclusion Bypass", "Group Hygiene", "Allow-List Block"]],
      ["Guests covered by MFA or block", 2, guestCovered ? 100 : 0, ["Guest Authentication Strength", "Persona Coverage"]],
      ["Step-up (authentication context) in use", 1, stepUp ? 100 : 0, ["Protected Actions"]],
      ["Exclusion volume per policy", 2, cap(100 - Math.max(0, avgExc - 2) * 20), ["Swiss Cheese Model", "Break-Glass Coverage"]],
    ];

    const bgOk = has("Break-Glass Coverage", ["info"]);
    const bgMissing = has("Break-Glass Coverage", ["critical"]);
    // Measured from the policies, NOT from the findings: an unrelated
    // legacy-auth finding (an MFA policy that lists legacy client types
    // without blocking them) must not erase credit for a real, enabled
    // legacy-auth block elsewhere.
    const legacyBlocks = enabled.filter((p) => targetsLegacy(p) && hasBlock(p));
    const legacyEnabled = legacyBlocks.length > 0;
    const legacyFull = legacyBlocks.some(coversEveryone);
    const legacyRO = !legacyEnabled && raws.filter(isReportOnly).some((p) => targetsLegacy(p) && hasBlock(p));
    const legacyBlocked = legacyEnabled;
    const anySif = active.some((p) => p.sessionControls?.signInFrequency?.isEnabled);
    const resilienceOk = !has("Resilience Defaults");
    const anyBlock = enabled.some(hasBlock);

    const assume = [
      ["Break-glass identified and excluded everywhere", 3, bgOk ? 100 : bgMissing ? 0 : 50, ["Break-Glass Coverage"]],
      ["Legacy authentication blocked", 3, legacyFull ? 100 : legacyEnabled ? 70 : legacyRO ? 50 : 0, ["Legacy Authentication"]],
      ["Sign-in frequency in use", 1, anySif ? 100 : 0, ["Persona Coverage"]],
      ["Resilience defaults intact", 1, resilienceOk ? 100 : 0, ["Resilience Defaults"]],
      ["Block policies deployed", 1, anyBlock ? 100 : 0, ["Platform Bypass", "Legacy Authentication", "Named Locations", "Authentication Flows"]],
    ];

    const pillar = (label, icon, signals) => {
      const w = signals.reduce((n, [, wt]) => n + wt, 0);
      const score = Math.round(signals.reduce((n, [, wt, sc]) => n + wt * sc, 0) / (w || 1));
      const cats = [...new Set(signals.flatMap(([, , , c]) => c || []))];
      return { label, icon, score, cats, signals: signals.map(([l, wt, sc, c]) => ({ label: l, weight: wt, score: Math.round(sc), cats: c || [] })) };
    };
    const pillars = [
      pillar("Verify explicitly", "\u{1F50E}", verify),
      pillar("Least privilege", "\u{1F511}", least),
      pillar("Assume breach", "\u{1F6E1}", assume),
    ];
    return { pillars, overall: Math.round(pillars.reduce((n, p) => n + p.score, 0) / pillars.length) };
  }

  const ztColor = (n) => n >= 80 ? "var(--on)" : n >= 55 ? "var(--report)" : "var(--off)";
  // activeCats: the category filter currently applied to the findings list
  // (array from a clicked signal/pillar, or null). Used only to highlight the
  // clicked element; the filtering itself happens in renderFindings.
  function renderScorecard(zt, activeCats) {
    if (!zt) return "";
    const activeKey = (activeCats || []).join("|");
    const catAttr = (cats) => esc(cats.join("|"));
    return `<div style="display:flex;gap:14px;flex-wrap:wrap;align-items:stretch;margin-top:14px">
      <div style="flex:0 0 auto;display:flex;flex-direction:column;justify-content:center;align-items:center;min-width:110px;border:1px solid var(--border);border-radius:12px;padding:10px 16px">
        <div style="font-size:30px;font-weight:800;color:${ztColor(zt.overall)}">${zt.overall}</div>
        <div class="mini muted">Zero Trust posture</div>
      </div>
      ${zt.pillars.map((p) => `<div style="flex:1;min-width:190px;border:1px solid var(--border);border-radius:12px;padding:10px 14px">
        <button class="zt-sig zt-pillar ${activeKey && activeKey === p.cats.join("|") ? "active" : ""}" data-gccat="${catAttr(p.cats)}" title="Filter the findings below to this pillar's checks"><b>${p.icon} ${esc(p.label)}</b><span style="font-weight:800;color:${ztColor(p.score)}">${p.score}</span></button>
        ${p.signals.map((sg) => sg.cats.length
          ? `<button class="zt-sig mini ${activeKey && activeKey === sg.cats.join("|") ? "active" : ""}" data-gccat="${catAttr(sg.cats)}" title="Filter the findings below to: ${catAttr(sg.cats).replace(/\|/g, ", ")}"><span class="muted">${esc(sg.label)}</span><span style="color:${ztColor(sg.score)}">${sg.score}</span></button>`
          : `<div class="mini" style="display:flex;justify-content:space-between;gap:8px;margin-top:3px;padding:1px 5px"><span class="muted">${esc(sg.label)}</span><span style="color:${ztColor(sg.score)}">${sg.score}</span></div>`).join("")}
      </div>`).join("")}
    </div>
    <p class="mini muted" style="margin:8px 0 0">Weighted signals per Zero Trust pillar, 0–100 — derived from the findings and policy set above. A number, not a verdict: read it with the findings. Click a pillar or signal to filter the findings list to its related checks; click it again (or All) to clear.</p>`;
  }

  // ─── Run everything ───────────────────────────────────────────────
  // raws: raw Graph policies. ctx: { strengths: Map<id, authStrengthPolicy>,
  // namedLocations: [], names: {id: displayName} }
  function run(raws, ctx, opts = {}) {
    INCLUDE_DISABLED = !!opts.includeDisabled;
    ctx = ctx || {};
    ctx.breakGlass = identifyBreakGlass(raws);
    const findings = [];
    try { tenantChecks(raws, ctx, findings); } catch (e) { console.warn("GapCheck tenant checks failed:", e); }
    for (const p of raws) {
      try { policyChecks(p, raws, ctx, findings); } catch (e) { console.warn(`GapCheck failed on ${p.displayName}:`, e); }
    }
    let personas = [];
    try { personas = personaCoverage(raws, ctx, findings); } catch (e) { console.warn("GapCheck persona coverage failed:", e); }
    let zt = null;
    try { zt = zeroTrust(raws, ctx, findings); } catch (e) { console.warn("GapCheck scorecard failed:", e); }
    return { findings, personas, breakGlass: ctx.breakGlass, zt };
  }

  // ─── Rendering ────────────────────────────────────────────────────
  const SEV_ORDER = { critical: 0, high: 1, medium: 2, low: 3, info: 4 };
  const SEV_LABEL = { critical: "Critical", high: "High", medium: "Medium", low: "Low", info: "Info" };
  const sevBadge = (s) => `<span class="sev ${s}">${SEV_LABEL[s] || s}</span>`;

  function renderSummary(result, activeCats) {
    const f = result.findings;
    const n = (s) => f.filter((x) => x.severity === s).length;
    const chips = ["critical", "high", "medium", "low", "info"].filter((s) => n(s))
      .map((s) => `<span class="sev ${s}">${n(s)} ${SEV_LABEL[s]}</span>`).join(" ");
    return `<div style="display:flex;gap:18px;align-items:flex-start;flex-wrap:wrap">
      <div style="flex:1;min-width:260px">
        ${toolHead("toolGapCheck")}
        <p style="margin-bottom:0">Your policies checked against known Conditional Access bypasses and the Swiss-cheese layered-defense model:
        MFA coverage, FOCI token sharing, resource-exclusion scope leaks, CA-immune resources, device registration bypass, grant-operator
        weaknesses, legacy auth, known bypass apps, guest authentication strength and break-glass coverage — plus a persona × control matrix.
        Based on research by Fabian Bader &amp; Dirk-jan Mollema and the Zero Trust persona framework.</p>
      </div>
      <div style="text-align:right">
        <div style="font-size:26px;font-weight:700">${f.length}<span class="mini" style="font-weight:400"> finding${f.length === 1 ? "" : "s"}</span></div>
        <div style="margin-top:8px;display:flex;gap:6px;justify-content:flex-end;flex-wrap:wrap;max-width:280px">${chips}</div>
      </div>
    </div>${renderScorecard(result.zt, activeCats)}`;
  }

  const CELL = {
    present: ["✓", "Present — enforced by an enabled policy"],
    partial: ["◐", "Partial — only a report-only policy matches"],
    off: ["○", "Deployed but Off — a policy implements this control but is disabled"],
    missing: ["✗", "Missing — no policy implements this control"],
    "na": ["·", "Not expected for this persona"],
  };

  function renderPersonaMatrix(personas) {
    if (!personas.length) return "";
    const head = CONTROLS.map(([, l]) => `<th class="gc-ch"><span>${esc(l)}</span></th>`).join("");
    const rows = personas.map((r) => {
      const cells = r.cells.map((c) => {
        const [sym, tip] = CELL[c.status];
        const pol = c.policies.length ? ` — ${c.policies.slice(0, 3).join(", ")}${c.policies.length > 3 ? "…" : ""}` : "";
        return `<td class="gc-cell ${c.status}" title="${esc(tip + pol)}">${sym}</td>`;
      }).join("");
      return `<tr><th class="gc-rh">${r.label}<span class="mini" style="font-weight:400"> · ${r.policies} ${r.policies === 1 ? "policy" : "policies"} · ${r.score}%</span></th>${cells}</tr>`;
    }).join("");
    return `<div class="list-card gc-wrap" style="margin-bottom:18px">
      <div style="padding:16px 18px 6px"><h4 style="font-size:13px;color:var(--accent2);text-transform:uppercase;letter-spacing:.05em">Persona × control coverage</h4>
      <p class="mini" style="margin:4px 0 8px">✓ enforced · ◐ report-only · ○ deployed but Off · ✗ missing · &nbsp;·&nbsp; not expected — personas matched on policy naming + structure; hover a cell for the matching policies.</p></div>
      <table class="gc-matrix"><thead><tr><th class="gc-rh"></th>${head}</tr></thead><tbody>${rows}</tbody></table>
    </div>`;
  }

  // cats: optional category filter (array of category names from a clicked
  // scorecard signal/pillar) applied on top of the severity filter.
  function renderFindings(result, filter, expanded, catFilter) {
    let list = result.findings.slice().sort((a, b) => SEV_ORDER[a.severity] - SEV_ORDER[b.severity]);
    if (filter !== "all") list = list.filter((f) => f.severity === filter);
    if (catFilter && catFilter.length) list = list.filter((f) => catFilter.includes(f.category));
    if (!list.length) return `<p class="mini" style="padding:20px">No findings match the current filter.</p>`;

    // group by category, ordered by the worst severity inside each
    const cats = new Map();
    for (const f of list) {
      if (!cats.has(f.category)) cats.set(f.category, []);
      cats.get(f.category).push(f);
    }
    return [...cats.entries()].map(([cat, items]) => {
      const cards = items.map((f, i) => {
        // stable across filters: an index shifts when the list is filtered
        const uid = `${cat}:${f.policyId || "tenant"}:${f.title}`;
        const open = expanded.has(uid);
        return `<div class="list-card ml-card">
          <button class="ml-head ${open ? "open" : ""}" data-gctoggle="${esc(uid)}">
            <span class="caret">▶</span>
            ${sevBadge(f.severity)}
            <span class="ml-title">${esc(f.title)}</span>
            <span class="mini">${esc(f.policyName)}</span>
          </button>
          ${open ? `<div class="ml-detail">
            <h5>Assessment</h5><p>${esc(f.description)}</p>
            <h5 class="ml-green">Recommendation</h5><p>${esc(f.recommendation)}</p>
            ${f.policyId ? `<p style="margin-top:12px"><span class="pol-link" data-polid="${esc(f.policyId)}">Open policy: ${esc(f.policyName)} →</span></p>` : ""}
          </div>` : ""}
        </div>`;
      }).join("");
      return `<h4 class="gc-cat">${esc(cat)} <span class="mini">(${items.length})</span></h4>${cards}`;
    }).join("");
  }

  // ─── Markdown export ──────────────────────────────────────────────
  const mdEsc = (v) => String(v ?? "").replace(/\|/g, "\\|").replace(/\r?\n/g, " ").trim();

  function toMd(result, meta = {}) {
    // Context incompleteness is part of the evidence, also outside the browser.
    if (meta.incomplete) return `> INCOMPLETE CONTEXT: ${meta.incomplete}. Findings are provisional.\n\n` + toMd(result, { ...meta, incomplete: null });
    const f = result.findings.slice().sort((a, b) => SEV_ORDER[a.severity] - SEV_ORDER[b.severity]);
    const n = (s) => f.filter((x) => x.severity === s).length;
    const L = [];

    L.push(`# Conditional Access best-practice & bypass checks — ${mdEsc(meta.tenantName || "tenant")}`);
    L.push("");
    L.push(Brand.generatedBy());
    L.push("");
    L.push("## Summary");
    L.push("");
    L.push(`- Policies evaluated: **${meta.policyCount ?? "?"}**` +
      (meta.includeDisabled ? " (enabled, report-only and Off/disabled)" : " (enabled and report-only)") +
      (meta.skipped ? ` — ${meta.skipped} non-persona policies skipped` : ""));
    L.push(`- Findings: **${f.length}**` + (f.length
      ? ` — ${["critical", "high", "medium", "low", "info"].filter((s) => n(s)).map((s) => `${n(s)} ${SEV_LABEL[s].toLowerCase()}`).join(", ")}`
      : ""));
    if (result.zt) {
      L.push(`- Zero Trust posture: **${result.zt.overall}/100** — ${result.zt.pillars.map((p) => `${p.label} ${p.score}`).join(" · ")}`);
    }
    if (result.breakGlass) {
      L.push(`- Break-glass candidate detected: \`${mdEsc(result.breakGlass.id)}\` (${result.breakGlass.type}), excluded from ${result.breakGlass.count} all-users policies.`);
    }
    L.push("");

    // ---- persona × control matrix ----
    if (result.personas.length) {
      L.push("## Persona × control coverage");
      L.push("");
      L.push(`| Persona | Policies | Score | ${CONTROLS.map(([, l]) => mdEsc(l)).join(" | ")} |`);
      L.push(`| --- | :-: | :-: |${CONTROLS.map(() => " :-: |").join("")}`);
      for (const r of result.personas) {
        L.push(`| ${mdEsc(r.label)} | ${r.policies} | ${r.score}% | ${r.cells.map((c) => CELL[c.status][0]).join(" | ")} |`);
      }
      L.push("");
      L.push("`✓` enforced · `◐` report-only only · `○` deployed but Off (disabled) · `✗` missing · `·` not expected for this persona");
      L.push("");
      L.push("Score weights an enforced control 1, report-only 0.5 and a deployed-but-Off control 0.25 — an Off baseline scores low by design, it is not a design gap.");
      L.push("");
      // which policy satisfies which control — the tooltip content, made durable
      const detail = result.personas.filter((r) => r.cells.some((c) => c.policies.length));
      if (detail.length) {
        L.push("<details><summary>Which policies provide each control</summary>");
        L.push("");
        for (const r of detail) {
          L.push(`**${mdEsc(r.label)}**`);
          L.push("");
          for (const c of r.cells) {
            if (!c.policies.length) continue;
            const [, clabel] = CONTROLS.find(([id]) => id === c.control);
            const note = c.status === "partial" ? " *(report-only)*" : c.status === "off" ? " *(Off — not enforcing)*" : "";
            L.push(`- ${mdEsc(clabel)}${note}: ${c.policies.map(mdEsc).join(", ")}`);
          }
          L.push("");
        }
        L.push("</details>");
        L.push("");
      }
    }

    // ---- findings ----
    L.push("## Findings");
    L.push("");
    if (!f.length) {
      L.push("_No findings — every check passed._");
    } else {
      L.push("| Severity | Category | Finding | Policy |");
      L.push("| --- | --- | --- | --- |");
      for (const x of f) L.push(`| ${SEV_LABEL[x.severity]} | ${mdEsc(x.category)} | ${mdEsc(x.title)} | ${mdEsc(x.policyName)} |`);
      L.push("");
      const cats = new Map();
      for (const x of f) { if (!cats.has(x.category)) cats.set(x.category, []); cats.get(x.category).push(x); }
      for (const [cat, items] of cats) {
        L.push(`### ${mdEsc(cat)}`);
        L.push("");
        for (const x of items) {
          L.push(`#### [${SEV_LABEL[x.severity]}] ${mdEsc(x.title)}`);
          L.push("");
          L.push(`**Policy:** ${mdEsc(x.policyName)}`);
          L.push("");
          L.push(`**Assessment:** ${mdEsc(x.description)}`);
          L.push("");
          L.push(`**Recommendation:** ${mdEsc(x.recommendation)}`);
          L.push("");
        }
      }
    }
    return L.join("\n");
  }

  return { run, identifyBreakGlass, renderSummary, renderPersonaMatrix, renderFindings, toMd, baselineScopes };
})();
