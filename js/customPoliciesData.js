// ======================================================================
// Custom policies (CUS) — Limon-IT's own Conditional Access policies that
// are NOT baseline policies (build 341, beta 34103, roadmap R95).
//
// Mihai, 7 Dec 2026 (handover "custom CA-policy's voor Claude", from the
// runbook Claude Team v0.8 §5.5 and scripts/Inrichten-Entra-Claude.ps1):
//   * a custom policy is named the SMB way with CUS in the place of SMB:
//     CAnnn-KIND-CUS-Persona-Resource-Platform-Controls-vX.Y
//   * its number comes from its own series, CA800–CA899, so a new SMB
//     release never lands on it (SMB Basic uses 0xx, 1xx, 2xx, 3xx, 9xx)
//   * grant and session sit in separate policies, as in the baseline
//
// What ENCA does with it:
//   1. CA800–CA899 + CUS is the custom series (CUSTOM_POLICIES.RANGE / .is)
//   2. CA800 and CA801 are catalogued here as Limon-IT custom policies —
//      never a row of a baseline, never offered by 📥 Import or 🧱 Update
//   3. a check or export recognises a CUS policy and does not report it as
//      a deviation from SMB (or any other baseline): 🧬 Baseline lists them
//      apart under the table, 📏 Naming leaves them out of its findings,
//      and Baseline.familyOf says "custom" — never CloudFellows/Limon-IT,
//      whose GRANT|BLOCK|SESSION kind token a CUS name also carries
//
// The raw JSON below is the Graph shape from the handover, without tenant
// ids: the group and the application are placeholders, never written into
// a tenant. Both policies start Report-only; On after the tests (§5.7).
// ======================================================================
const CUSTOM_POLICIES = (() => {
  const RANGE = { lo: 800, hi: 899, label: "CA800–CA899" };
  const MARKER = "CUS";
  // the number must be in the custom series AND the name must carry the marker
  // in the SMB position — a CA800 without CUS is someone else's CA800, and a
  // CUS name outside 8xx is off the series (📏 Naming says so)
  const RE = /^CA(\d{3,4})-[A-Z]+-CUS-/i;
  const clean = (s) => String(s || "").replace(/^\(?(NEW|UP)\)\s*/i, "").trim();
  const version = (name) => { const m = /v\s?(\d+\.\d+(?:\.\d+)?)\s*$/i.exec(clean(name)); return m ? m[1] : null; };
  const num = (name) => { const m = RE.exec(clean(name)); return m ? +m[1] : null; };
  const inRange = (n) => n != null && n >= RANGE.lo && n <= RANGE.hi;

  const GROUP = "SG-Claude-Gebruikers";
  const APP = "Claude";
  const PHISH_RESISTANT = "00000000-0000-0000-0000-000000000004";
  const G_PLACEHOLDER = "<id van SG-Claude-Gebruikers>";
  const APP_PLACEHOLDER = "<appId van Claude>";
  const scope = () => ({
    users: { includeGroups: [G_PLACEHOLDER] },
    applications: { includeApplications: [APP_PLACEHOLDER] },
    clientAppTypes: ["all"],
  });

  const policies = [
    {
      num: 800, version: "1.0", kind: "GRANT",
      name: "CA800-GRANT-CUS-ClaudeUsers-Claude-AnyPlatform-PhishingResistantMFAandCompliant-v1.0",
      purpose: "Phishing-resistant MFA (authentication strength Phishing-resistant MFA) and a device that is compliant with Intune",
      users: `${GROUP} (group)`, resources: `${APP} (enterprise application, non-gallery, SAML via WorkOS)`,
      clientApps: "All", grant: "Require authentication strength: Phishing-resistant MFA AND Require device to be marked as compliant",
      raw: {
        displayName: "CA800-GRANT-CUS-ClaudeUsers-Claude-AnyPlatform-PhishingResistantMFAandCompliant-v1.0",
        state: "enabledForReportingButNotEnforced",
        conditions: scope(),
        grantControls: { operator: "AND", builtInControls: ["compliantDevice"], authenticationStrength: { id: PHISH_RESISTANT } },
      },
    },
    {
      num: 801, version: "1.0", kind: "SESSION",
      name: "CA801-SESSION-CUS-ClaudeUsers-Claude-AnyPlatform-SIF12h-v1.0",
      purpose: "Sign-in frequency of twelve hours (time-based)",
      users: `${GROUP} (group)`, resources: `${APP} (enterprise application, non-gallery, SAML via WorkOS)`,
      clientApps: "All", session: "Sign-in frequency: every 12 hours (time-based)",
      raw: {
        displayName: "CA801-SESSION-CUS-ClaudeUsers-Claude-AnyPlatform-SIF12h-v1.0",
        state: "enabledForReportingButNotEnforced",
        conditions: scope(),
        sessionControls: { signInFrequency: { isEnabled: true, type: "hours", value: 12, frequencyInterval: "timeBased" } },
      },
    },
  ];

  // is this name a custom policy? (marker in the SMB position)
  const is = (name) => RE.test(clean(name));
  // the catalogued entry for a name: by CA number, whatever the version
  const entryFor = (name) => { const n = num(name); return n == null ? null : policies.find((p) => p.num === n) || null; };
  // how a tenant policy stands against the catalogue:
  //   known    — catalogued, same version
  //   newer / older — catalogued, the tenant carries another version
  //   unknown  — a CUS name ENCA does not catalogue (a customer's own custom
  //              policy in the series — nothing wrong with it)
  //   offrange — CUS in the name, number outside CA800–CA899
  function judge(name) {
    const n = num(name);
    if (n == null) return null;
    if (!inRange(n)) return { num: n, status: "offrange", entry: null, version: version(name) };
    const e = entryFor(name);
    const v = version(name);
    if (!e) return { num: n, status: "unknown", entry: null, version: v };
    let status = "known";
    if (v && e.version && v !== e.version) {
      const a = v.split(".").map(Number), b = e.version.split(".").map(Number);
      for (let i = 0; i < Math.max(a.length, b.length); i++) { const x = a[i] || 0, y = b[i] || 0; if (x !== y) { status = x > y ? "newer" : "older"; break; } }
    }
    return { num: n, status, entry: e, version: v };
  }

  return {
    id: "custom", label: "Custom (CUS)", icon: "🧩", owner: "Limon-IT",
    released: "07-12-2026", source: "Handover 7 Dec 2026 — runbook Claude Team v0.8 §5.5, scripts/Inrichten-Entra-Claude.ps1",
    RANGE, MARKER, RE, policies, is, num, inRange, version, entryFor, judge,
  };
})();
if (typeof window !== "undefined") window.CUSTOM_POLICIES = CUSTOM_POLICIES;
if (typeof module !== "undefined") module.exports = CUSTOM_POLICIES;
