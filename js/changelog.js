// ======================================================================
// Changelog — the source of truth for both the "What's new" overlay shown
// after sign-in and the full changelog page.
//
// HOUSEKEEPING: whenever a tool is added or changed, add a NEW release
// object here for that build, in the same commit as the code, and bump
// APP_BUILD.build in version.js to match.
//
// AND js/promote.js — the beta-channel promotion queue shown in Help. Same
// commit, same discipline: a change that reaches beta without an entry there
// becomes invisible when deciding what to push to production.
//
// One release object per build, holding ONLY what changed in that build.
// Do not bump an existing release's number to cover new work — the overlay
// shows every release newer than the build the person last acknowledged, so
// reusing an entry re-shows unrelated older items to people who already
// read them.
//
// kind: "new"      — a whole tool or capability that did not exist
//        "improved" — an existing tool got better
//        "fixed"    — something was wrong and now is not
//
// TEXT IS PLAIN TEXT. clEntries() escapes it, so an HTML tag written here comes
// out as angle brackets mid-sentence. That was true from build 161 and nobody
// noticed for 228 tags; build 25156 stripped them. Quote a literal token — "bad"
// — rather than reaching for code, and carry emphasis in the words.
//
// Newest release first.
// ======================================================================
const CHANGELOG = [
  {
    build: 34405, date: "2026-12-18", title: "SMB Basic 1.0.14: device code flow and authentication transfer in separate policies",
    items: [
      { kind: "new", tool: "Baseline", text: "SMB Basic 1.0.14 splits CA003. CA003 now blocks the device code flow only (v1.0.14, same name, still replaces security defaults and goes On at the switch). The new CA013 blocks authentication transfer, the QR-code hand-over of a session to another device. Microsoft Learn describes one policy per flow, and one policy for both does not work reliably. CA013 has its own exclusion group, CAB-SEC-U-SMB-CA013-Exclusion, and lands Report-only: security defaults does not block authentication transfer, so it is not part of the switch and goes On by hand after seven days of measuring. In a tenant on 1.0.13 the import replaces CA003 with v1.0.14 in the same state and adds CA013 Report-only; until CA013 is On, authentication transfer is not blocked there. Both policies leave the shared Teams devices out." },
      { kind: "improved", tool: "Baseline", text: "SMB Basic catalog texts: CA006 and CA007 land Off, because a user action has no Report-only. CA006 goes On right after the switch with CA901 and CA902, once Temporary Access Pass is enabled; CA007 keeps its trial. The CA901 description now says it is excluded from every other SMB policy except CA902, and the unit note reads CA001 to CA013." },
    ],
  },
  {
    build: 34404, date: "2026-12-18", title: "SMB Basic CA012 deploys again",
    items: [
      { kind: "fixed", tool: "Baseline", text: "SMB Basic 1.0.13: CA012 (user risk, medium and high) failed to deploy with Graph request failed (400) BadRequest. Graph does not accept Require risk remediation alone; it now comes with the built-in Multifactor authentication strength, as the Entra portal does. The policy is named v1.0.13; a tenant on 1.0.11 never had it." }
    ],
  },
  {
    build: 34403, date: "2026-12-18", title: "SMB Basic 1.0.12: break-glass sessions end after 3 hours",
    items: [
      { kind: "new", tool: "Baseline", text: "SMB Basic 1.0.12 adds CA902 for the break-glass accounts, as CA1105 does for the E-Admins in the Limon-IT baseline: a session of CAB-SEC-U-BreakGlass ends after 3 hours and is never kept in the browser. Session controls only, so it blocks nothing. It has its own exclusion group, CAB-SEC-U-SMB-CA902-Exclusion, and lands Report-only like the rest of the import." },
    ],
  },
  {
    build: 34402, date: "2026-12-17", title: "Create a missing persona group from CA groups",
    items: [
      { kind: "fixed", tool: "Conditional Access groups", text: "A missing persona group stays under Missing with ＋ Create when an old group stands in for it (CAB-SEC-U-Persona-Internals while APP_Microsoft365_E5 is in the tenant). The old group's row says to create the new one and move the policies with 🎯 Assign." },
      { kind: "fixed", tool: "Policies", text: "👥 Assign groups or roles: the persona chips no longer fail with Cannot read properties of undefined, and the Create buttons next to the template dropdown and the custom name stay visible." }
    ],
  },
  {
    build: 34401, date: "2026-12-17", title: "Production is build 343 (v2.0.21)",
    items: [
      { kind: "improved", tool: "General", text: "Production is build 343, ENCA v2.0.21: ↩ Back to persona puts the policies on your own persona group (beta 34302). This channel moves to cycle 344 (v2.0.22-beta.N)." }
    ],
  },
  {
    build: 34302, date: "2026-12-17", title: "↩ Back to persona puts the policies on your own persona group",
    items: [
      { kind: "fixed", tool: "Policies", text: "↩ Back to persona put a baseline's policies back on the groups that baseline ships (for Joey Verlinden: his groups and roles), not on the groups the tenant uses. Both dialogs now start with Put back on: your persona group, filled in from the deployment group (CAD-SEC-U-DG-ADM → CAB-SEC-U-Persona-Admins and so on), checked in the tenant and editable; or what the baseline ships. Nothing is written until one is chosen, and the report names the group." },
    ],
  },
  {
    build: 34301, date: "2026-12-16", title: "Production is build 342 (v2.0.20)",
    items: [
      { kind: "improved", tool: "General", text: "Production is build 341, ENCA v2.0.19 (🧩 custom policies CUS, beta 34103), and build 342, ENCA v2.0.20: ↩ Back to persona for a whole persona (beta 34104), 📊 Deployment dashboard by region and what's missing (beta 33602–33606), 🔄 Update tenant from baseline (beta 34002, 34102) and the 🧬 Baseline ticks with 📥 Import selected (beta 34102). This channel moves to cycle 343 (v2.0.21-beta.N)." }
    ],
  },
  {
    build: 34104, date: "2026-12-16", title: "↩ Back to persona for a whole persona",
    items: [
      { kind: "new", tool: "Policies", text: "A persona with policies on a deployment group (after 🚀 Trial on deployment group or the 🚀 Deployment groups import) has ↩ Back to persona (n) on its header, in the list and the cards. One dialog lists those policies with the include each one goes back to, all ticked; untick any to leave it on its deployment group. One run puts the ticked ones back one at a time, reads each back and gives one report. The state is not touched: a Report-only policy stays Report-only." },
    ],
  },
  {
    build: 34103, date: "2026-12-15", title: "🧩 Custom policies (CUS): Limon-IT's own series CA800–CA899, starting with Claude",
    items: [
      { kind: "new", tool: "Baseline", text: "Custom Conditional Access policies have their own place beside the baselines: the series CA800–CA899, named the SMB way with CUS in the place of SMB, so a new SMB release never lands on them. CA800 (phishing-resistant MFA and a compliant device for the app Claude) and CA801 (sign-in frequency of 12 hours) are catalogued as Limon-IT custom policies. Under every baseline, 🧬 Baseline lists the tenant's CUS policies apart under the table — catalogued, newer or older than catalogued, or not catalogued — and the Markdown export gives them their own section. They are no longer counted as Not in baseline or read as baseline policies." },
      { kind: "improved", tool: "Policies", text: "Every policy with CUS in its name is grouped under its own persona, Custom policies · CUS (CA800–CA899), in the grouped cards, the persona filter, the apply flow and the exports, instead of under Corp service accounts, which its number range would give it. It sorts after every other persona." },
      { kind: "improved", tool: "Naming", text: "📏 Naming leaves custom policies (CUS, CA800–CA899) out of its findings and says how many it left out. A CUS policy numbered outside CA800–CA899 is flagged: a baseline release can land on that number." },
    ],
  },
  {
    build: 34102, date: "2026-12-15", title: "🧬 Baseline: tick what to import, and the update lists only real changes",
    items: [
      { kind: "improved", tool: "Baseline", text: "🧬 Baseline with SMB Basic (and Joey Verlinden's baseline read from its repository): every policy that is missing or outdated carries a tick, all ticked to start with, and a tick in the header ticks or unticks them all. The button reads 📥 Import selected (n of m) and opens 📥 Import with exactly the ticked ones; nothing is written until the run is started there." },
      { kind: "fixed", tool: "Baseline", text: "🔄 Update tenant from baseline listed nearly every SMB Basic policy as Definition differs, with a Grant change named authenticationStrength@odata.context going to not set. That is a note Graph adds when it reads a policy, not part of the policy, and it is no longer counted as a difference: the preview now lists only the policies that really differ from the catalog, and says what differs." },
    ],
  },
  {
    build: 34101, date: "2026-12-15", title: "Production is build 340 (v2.0.18)",
    items: [
      { kind: "improved", tool: "General", text: "Production is build 340, ENCA v2.0.18: SMB Basic 1.0.11 with the optional Entra ID P2 risk policies CA011 and CA012 (beta 34003). This channel moves to cycle 341 (v2.0.19-beta.N)." }
    ],
  },
  {
    build: 34003, date: "2026-12-15", title: "SMB Basic 1.0.11: optional risk policies for Entra ID P2",
    items: [
      { kind: "new", tool: "Baseline", text: "SMB Basic 1.0.11 adds two OPTIONAL policies for customers with Entra ID P2. CA011: a sign-in Entra ID Protection rates medium or high risk needs MFA again (the built-in Multifactor authentication strength), with sign-in frequency Every time. CA012: a user rated medium or high risk must remediate through Require risk remediation, Microsoft-managed: MFA and a secure password change, or for a passwordless user the sessions revoked. Both are for all users minus the break-glass accounts, guests, the directory sync roles and the shared Teams devices, each with its own exclusion group. 📥 Import ticks them only where the tenant's subscriptions prove Entra ID P2; without it they are left unticked with licence evidence required. They land Report-only and stay so at the ⇄ switch: read the results, check that users are registered for MFA and self-service password reset (and password writeback in a hybrid tenant), turn off the legacy Identity Protection risk policies, then switch them On." },
      { kind: "fixed", tool: "Checks", text: "🛡 Bypass and Swiss cheese no longer reports a policy granting Require risk remediation as granting access without MFA: Microsoft-managed remediation always asks MFA first." },
    ],
  },
  {
    build: 34002, date: "2026-12-08", title: "🔄 Update tenant from baseline (SMB Basic)",
    items: [
      { kind: "new", tool: "Baseline", text: "🔄 Update tenant from baseline, on the 🧬 Baseline screen with SMB Basic chosen. It brings the SMB Basic policies the tenant already runs up to the catalog IN PLACE: the same policy, its state and its user assignment kept, the catalog's exclusion groups and excluded roles added, none taken away. 📥 Import's match and replace makes a new copy and switches the old one Off; this changes the policy itself, so nothing is left behind to clean up. The button opens a PREVIEW first that writes nothing: per policy, every change the update would make (name and version, conditions, grant, session), what has to be created first (an exclusion group, a named location, the passkey strength), and what is left alone and why. A policy newer than the catalog is never rolled back, a missing one is left to 📥 Import. The write needs the ticks, the I have read the changes box and the button; it re-reads every policy first and skips one that changed since the preview, then reads each one back. A report lists every policy." },
    ],
  },
  {
    build: 34001, date: "2026-12-08", title: "Production is build 339 (v2.0.17)",
    items: [
      { kind: "improved", tool: "General", text: "Production is build 339, ENCA v2.0.17: ENCA is Entra ID Configuration and Administration (beta 33902) and the bundled baseline is Limon-IT again (beta 33702). This channel moves to cycle 340 (v2.0.18-beta.N)." }
    ],
  },
  {
    build: 33902, date: "2026-12-08", title: "ENCA is Entra ID Configuration and Administration",
    items: [
      { kind: "improved", tool: "ENCA", text: "ENCA's full name is now ENCA — Entra ID Configuration and Administration, instead of Conditional Access Baseline Tools. The browser tab, the sign-in heading, About ENCA in Help and the credit line at the end of every export say so. The groups 🚨 Create E-Admins writes into a tenant carry it in their description." },
      { kind: "fixed", tool: "PIM baseline", text: "The PIM LENS heading in 🛡 Administrative units still said CLOUDFELLOWS PIM FRAMEWORK. It now reads the framework's name like everywhere else: LIMON-IT PIM FRAMEWORK." },
    ],
  },
  {
    build: 33901, date: "2026-12-04", title: "Production is build 338 (v2.0.16)",
    items: [
      { kind: "improved", tool: "General", text: "Production is build 338, ENCA v2.0.16: Joey Verlinden's CA300 block is grouped and checked as service accounts, not externals, from beta 33802. The Limon-IT baseline naming of 33702 stays on beta. This channel moves to cycle 339 (v2.0.17-beta.N)." },
    ],
  },
  {
    build: 33802, date: "2026-12-01", title: "Joey Verlinden's CA300 block is service accounts, not externals",
    items: [
      { kind: "fixed", tool: "Policies", text: "Under Joey Verlinden's baseline, CA300 and CA301 are grouped under Service accounts (CA300–CA399), as his policy names say, instead of Externals. His CA4xx policies read Guests and his CA5xx policies read Agents. The ⚡ CA validator labels them the same way. Limon-IT policies are unchanged: there CA300 is still Externals." },
      { kind: "fixed", tool: "Checks", text: "With Joey Verlinden as the active baseline, the persona coverage matrix on 🛡 Bypass & Swiss cheese shows his personas: Global, Admins, Internals, Service accounts, Guests and Agents. Service accounts are checked for MFA and for a block outside trusted locations, his CA300 and CA301. There is no Externals row any more." },
    ],
  },
  {
    build: 33801, date: "2026-12-01", title: "Production is build 337 (v2.0.15)",
    items: [
      { kind: "improved", tool: "General", text: "Production is build 337, ENCA v2.0.15: 🛡 scoped administrators of a restricted unit are PIM-eligible at the unit scope when the tenant has Entra ID P2 or ID Governance, from beta 33703. The Limon-IT baseline naming of 33702 stays on beta. This channel moves to cycle 338 (v2.0.16-beta.N)." },
    ],
  },
  {
    build: 33703, date: "2026-12-01", title: "Scoped administrators are eligible when the tenant has PIM",
    items: [
      { kind: "improved", tool: "Administrative units", text: "On a tenant with Entra ID P2 or Entra ID Governance, a scoped administrator of an administrative unit is now made ELIGIBLE for the role at that unit's scope through PIM, instead of holding it permanently. The administrator activates it when the members need changing. This applies wherever the tool grants one: the 👤 grant on a unit card, 👤 Grant across units, creating the persona units (you are scoped to each new unit), creating units from Import, and the ⑥ Protect flow. The eligibility has no end date, or one year when the tenant's PIM settings for that role forbid permanent eligibility. Without P2 or Governance the grant stays permanently active, as before." },
      { kind: "improved", tool: "Administrative units", text: "A unit card lists eligible grants next to the active ones, tagged eligible or active, so a unit whose only administrator is eligible no longer reads as a unit nobody can manage. ✕ removes an eligible assignment as well as an active one." },
    ],
  },
  {
    build: 33702, date: "2026-11-27", title: "The baselines are called Limon-IT again",
    items: [
      { kind: "improved", tool: "Baseline", text: "For now the bundled Conditional Access baseline is published as the Limon-IT baseline again, as it was until beta 25151. The baseline picker, the summary card, the Markdown gap report, Import and its E-Admins panel, Guided rollout and the Help text all say Limon-IT. The catalog itself and every version in it are unchanged, and so are the CAB-SEC / CAD-SEC group names — only the name it goes by." },
      { kind: "improved", tool: "PIM baseline", text: "The PIM framework is the Limon-IT PIM framework — on every PIM-buddy screen, in the handover and the plan script, and in the descriptions 🚀 Deploy writes into a tenant. Nothing compares a description, so a tenant deployed under the old name still reads Match." },
      { kind: "improved", tool: "General", text: "The name lives in ONE place, BASELINE_BRAND in js/branding.js, so switching it later is a one-line change. Identifiers do not follow it: the catalog id stays limonit (saved choices and Drift watch snapshots keep matching) and the tenants CloudFellows and cloudfellows.dev keep their names." },
    ],
  },
  {
    build: 33701, date: "2026-11-26", title: "Production is build 336 (v2.0.14)",
    items: [
      { kind: "improved", tool: "General", text: "Production is build 336, ENCA v2.0.14: 🕵 Who is … to CA 1.7.0 from beta 33607 and 33608 — the 🌐 IP addresses card for a user, 🤖 A service principal as the fourth subject, and the 🛡 Read identity risk fix. The 📊 Deployment dashboard work of 33601–33606 stays on beta. This channel moves to cycle 337 (v2.0.15-beta.N)." },
    ],
  },
  {
    build: 33608, date: "2026-11-26", title: "🕵 Who is … to CA: a fourth subject — a service principal or managed identity, with the IP addresses it signs in from",
    items: [
      { kind: "improved", tool: "Who is … to CA", text: "🤖 A service principal: pick an enterprise app, app registration or managed identity by name, appId or object ID and see the workload-identity policies that reach it — named directly, through all service principals in the tenant, excluded, or decided by an attribute filter — with the result on its own sign-ins, the resources it reaches, and the same 🌐 IP addresses card the user subject has: where it signs in from and which named locations those addresses fall in. A managed identity, a multi-tenant app or a Microsoft app is said plainly to be out of reach of Conditional Access instead of being listed against policies that pass it by. A principal no workload policy reaches, signing in from outside your IP named locations, is called out. For an app registered here, the secrets and certificates on the registration and the next expiry. The sign-in source segment is the shared one: the Entra log, or Defender hunting summarised per address and day. Export MD and a CSV of the addresses." },
    ],
  },
  {
    build: 33607, date: "2026-11-26", title: "🕵 Who is … to CA: the IP addresses she signs in from, matched to your named locations",
    items: [
      { kind: "improved", tool: "Who is … to CA", text: "🌐 A new card after Applications lists every IP address she signed in from in the window: where it is (city, country, AS when the sign-in carries it), which named locations it falls in — green when marked trusted, plain for an IP location that is not, grey for a country list — her sign-ins and how many Conditional Access stopped, the applications, devices and last sign-in. Tiles count the addresses and networks, how many sit in a trusted location, the countries and the stopped sign-ins. Callouts name a stopped address that is in no IP named location, sign-ins from more than one country, and traffic concentrated on one or two addresses — the pattern of an account that runs from a server, which a location-scoped policy can pin down. Chips: all, outside IP named locations, stopped, first seen in the last 3 days; Group by /24 · /64; CSV; the Markdown brief carries the table. Built from her own sign-ins — no extra sign-in read and no new permission." },
      { kind: "fixed", tool: "Who is … to CA", text: "🛡 Read identity risk stayed on reading… and the risk card never appeared: since build 25368 the button ran a check that belongs to the main read and failed on it. The risk read now finishes and the card shows." },
    ],
  },
  {
    build: 33606, date: "2026-11-25", title: "📊 Deployment dashboard: groups named UAE, POL or with a short city name join their region",
    items: [
      { kind: "fixed", tool: "Deployment dashboard", text: "📊 Deploy groups named INT-UAE, EXT-POL-Warszawa or INT-POL-SKARB landed in No region, and AE, PL · Warszawa and PL · Skarbimierz were listed missing beside them. The ISO three-letter code (POL, ARE, NLD …) and common spellings (UAE, UK) are now read as the two-letter code, and a short city name (SKARB) as the region list's city (Skarbimierz) when it matches one city of that country. The groups join their region and cover their country or site in What's missing; an imported region list with UAE in its code column is read as AE too." },
    ],
  },
  {
    build: 33605, date: "2026-11-23", title: "📊 Deployment dashboard: a site covered through its country group is no longer missing — Via country",
    items: [
      { kind: "improved", tool: "Deployment dashboard", text: "📊 PL · Warszawa and PL · Skarbimierz were listed missing although their people sit in INT-PL and EXT-PL. A site with no group of its own now falls back on its country group, side by side: covered through the country group, it moves out of Missing into its own list, Via country, which says whether those country groups are live. A site covered on one side only stays in Missing and says which side is uncovered. Copy list and Export CSV work on the new list too." },
    ],
  },
  {
    build: 33604, date: "2026-11-23", title: "📊 Deployment dashboard: a country group counts the rest of the country — its site groups are deducted",
    items: [
      { kind: "fixed", tool: "Deployment dashboard", text: "📊 A site group such as INT-NL-Amsterdam is part of its country group INT-NL, so the NL row counted the Amsterdam people a second time. The country row now counts only the rest of the country — everyone in it minus everyone in its sites — and says how under its name (3,120 in the group − 2,210 counted in its sites = 910 rest of NL); each site row says it is counted there. INT and EXT are split on their own side. Not live shows the rest-of-country number; coverage and the region totals already counted each person once and are unchanged." },
    ],
  },
  {
    build: 33603, date: "2026-11-23", title: "📊 Deployment dashboard: what's missing for the rollout — missing groups and groups not live, two lists",
    items: [
      { kind: "new", tool: "Deployment dashboard", text: "📊 What's missing, under the region rows. Missing lists every country and site in the region list with no deploy group, or with only one of its INT and EXT twins, and the name the missing group would carry. Not live lists every deploy group that exists but that no enforced policy reaches. The two are separate lists; pick a region to narrow both. Copy list puts the list on the clipboard for a ticket or a mail, Export CSV saves it, and the HTML export carries both." },
      { kind: "improved", tool: "Deployment dashboard", text: "📊 The default region list has AE for the Emirates and no longer UAE as well, so the country is not reported missing twice." },
    ],
  },
  {
    build: 33602, date: "2026-11-20", title: "📊 Deployment dashboard: the deploy groups by region, with a coverage ring and an exclusions pie per region",
    items: [
      { kind: "improved", tool: "Deployment dashboard", text: "📊 The group chips are grouped by region — Core (GLO, INT, EXT and the other framework groups), then Euro, Americas, Asia-Pacific, Italy, BAMSCA and No region, one row each with how many of its groups are live. Click a region to see the coverage, route, policy and exclusion charts and the group table for that region's groups combined; click a group to see that one group, as before." },
      { kind: "new", tool: "Deployment dashboard", text: "📊 By region: one card per region with a coverage ring — enforced, report-only only, in a group with no live policy — and a pie of who an exclusion takes back out, by route. Left out of every deploy group has no region, so that number stays the tenant's in the strip above; a person in groups of two regions counts in both. The HTML export and the CSV carry the regions too." },
      { kind: "new", tool: "Deployment dashboard", text: "📊 🗺 Regions holds the list the dashboard groups by: region, two-letter country code and, where a site has its own group, the city — CAD-SEC-U-DG-EXT-NL-Sittard is NL, city Sittard. It starts filled with a default list; Import CSV replaces it with your own (region,code,city — or the region,group,… file 🌍 Fill from regions takes), Export CSV writes it back, and Back to the default list drops the import. The list is the dashboard's own, kept in this browser per tenant; Fill keeps its own." },
    ],
  },
  {
    build: 33601, date: "2026-11-19", title: "Production is build 335 (v2.0.13)",
    items: [
      { kind: "improved", tool: "General", text: "Production is build 335, ENCA v2.0.13. Two releases went out together: v2.0.12 (build 334) is the ⑦ Migrate fix of beta 33402 — the dialog checks the groups you arrive with, also right after another group was migrated — and v2.0.13 (build 335) brings 🔐 ENCA access to Workspace 01 for everybody, with the preview-and-apply runner it runs on. The rest of PIM-buddy stays here on the beta channel. This channel moves to v2.0.14-beta." },
    ],
  },
  {
    build: 33402, date: "2026-11-19", title: "👥 ⑦ Migrate checks the group you came with — also right after another one was migrated",
    items: [
      { kind: "fixed", tool: "Conditional Access groups", text: "👥 ⑦ Migrate answered for the wrong groups. Back in the list after a migration, with another group ticked, the dialog said NOTHING TO MIGRATE and listed only the group that had just been migrated as already a plain group — the role-assignable group you ticked was not in the answer at all, and ⟳ Rescan gave the same answer again. A check that found no role-assignable group among the groups it was opened with was remembered as a scan of the whole tenant, so it was shown again for whatever you ticked next. The dialog now checks the groups you arrive with every time; only a scan of every role-assignable group that has not been run yet is kept, with your groups ticked in it." },
      { kind: "fixed", tool: "Conditional Access groups", text: "👥 ⑦ Migrate opened with a ticked group after a run that started from the full scan showed that run’s MIGRATION COMPLETE again instead of the check for the group. A finished run now gives way to the check for the groups you bring — take the 📄 Change report before you close the results if you want it kept." },
      { kind: "fixed", tool: "Conditional Access groups", text: "👥 A check limited to the groups you came with says so — and offers ▶ Check every role-assignable group — also when none of those groups can be converted. In exactly that case the line and the button were missing, which left ⟳ Rescan as the only button and the same answer as the only result. Opening ⑦ Migrate for another group while a check is still reading no longer ends on the first group’s answer." },
    ],
  },
  {
    build: 33401, date: "2026-11-19", title: "Production is build 333 (v2.0.11)",
    items: [
      { kind: "improved", tool: "General", text: "Production is build 333, ENCA v2.0.11: everything Conditional Access and Entra Tools had waiting is live for everybody — import as shipped with the per-policy trial on a deployment group, one baseline at a time, Create E-Admins, nesting and Add to deploy groups, the Deployment dashboard up to 0.5.0, Locations only, the Exclusion analyzer that survives a deleted group, the sign-in and change lists, the applications in Who is … to CA, and the last sign-ins in SMS & voice (beta 33202–33311). 🔐 ENCA access stays on this channel: it runs on PIM-buddy's plan runner, which is not in production yet. This channel moves to cycle 334 and reads v2.0.12-beta.N from here." },
    ],
  },
  {
    build: 33311, date: "2026-11-19", title: "🚨 Create E-Admins on the Baseline screen, and an export that no longer leaves them out",
    items: [
      { kind: "new", tool: "Baseline", text: "🚨 Create E-Admins is a button of its own on the 🧬 Baseline toolbar, under CloudFellows and under Joey Verlinden. It shows how many of the six emergency-access policies (CA1100–CA1105) this tenant is missing or holds at an older version, and opens 📥 Import with ONLY those six, from the copy ENCA carries — no backup ZIP to find first. The missing ones are ticked, the break-glass group is the one of the baseline you are looking at, and they land OFF whatever the run lands. Nothing is written until you start the import there. Where the tenant holds one at an older version, the new version is created beside it and the old policy is left untouched. Not offered under SMB Basic, which carries its own break-glass policy." },
      { kind: "improved", tool: "Baseline", text: "🧬 Under CloudFellows the six E-Admins are no longer counted in 📥 Import baseline (n). They sat there as ordinary rows of the catalog, waiting for a ZIP they might not be in; the summary now shows them apart as +6 🚨 E-Admins from ENCA’s own copy, the way it already did under Joey Verlinden. A CloudFellows backup ZIP that holds them still imports them, and choosing Joey Verlinden still brings them along." },
      { kind: "fixed", tool: "List Policies", text: "⬇ Export baseline left the E-Admins out. The per-persona chooser stopped at DevOps (CA1000–CA1099), so a baseline policy numbered CA1100 or higher had no box and was missing from the zip even with ☑ All — the six E-Admins on the baseline tenant. The chooser now has rows for 🚨 E-Admins and 🏭 Factory workers, and one for any CA number outside every range, so every policy in scope is in exactly one row. 🗄 Backup on the action bar has no chooser and was never affected." },
    ],
  },
  {
    build: 33310, date: "2026-11-19", title: "🕵 Who is … to CA: the applications she signs in to, and the exclusions that cover them",
    items: [
      { kind: "new", tool: "Who is … to CA", text: "🕵 A new card, Applications she signs in to, lists every application from her own sign-ins of the window: the resources it reached, the number of sign-ins, how many Conditional Access stopped and when she last signed in. It is the list you need when somebody was excluded from a policy for one application — Viva Engage, say — and you want to know whether she still uses it." },
      { kind: "new", tool: "Who is … to CA", text: "🕵 Each application shows the policies she is EXCLUDED FROM that would otherwise cover it, with the exclusion group on the chip. Red means the policy names that application; plain means the policy covers every resource. When a policy names its applications and none of them shows a sign-in in the window, a callout says so: that exclusion is a candidate to remove." },
      { kind: "new", tool: "Who is … to CA", text: "🕵 The card says which sign-in source it read. On an interactive-only source an application she reaches on a token refresh does not show, so the callout asks for the fuller source and 30 days before she is taken out. Filter chips, a CSV of every application, and the table in the Markdown brief. Nothing extra is read and no new permission is asked." },
    ],
  },
  {
    build: 33309, date: "2026-11-19", title: "🚦 Sign-in log: the per-policy list reads as words again",
    items: [
      { kind: "fixed", tool: "Sign-in log", text: "🚦 Per policy, the list beside the detail panel ran two numbers of one column together — 1105 failures with 21 interrupted read 110521 interrupted — and showed the rest without the column headers that explained it. Each row now says what its numbers are: failures, interrupted, users, most affected, the controls not met and the last failure. A policy for which the log names no control says so instead of showing a dash." },
      { kind: "fixed", tool: "Sign-in log", text: "🚦 The policy label in the detail panel sat on top of the sign-ins, partway down the list. It is one line now and stays at the top of the panel while you scroll. When the chips or the search narrow the list it says how many of the policy’s sign-ins are shown — 182 of 185 — where the row and the panel used to give two counts without a word." },
      { kind: "fixed", tool: "Sign-in log", text: "🚦 A sign-in read from Defender hunting no longer says “signed in with MFA was required”. Hunting has no methods to list, so the line says that MFA was required and that the methods are not in that source. iOS and macOS are spelled as their names." },
      { kind: "fixed", tool: "Changes", text: "🕓 The audit summary list had the same fault: the resource and its kind ran together in the title. The title is the resource; its kind opens the line below." },
    ],
  },
  {
    build: 33308, date: "2026-11-19", title: "🔐 ENCA access: the PIM groups for the people who use the Conditional Access workspace",
    items: [
      { kind: "new", tool: "ENCA access", text: "🔐 A new Workspace 01 tool creates the two PIM groups the ENCA design (R94) asks for. PIM-SG-ENCA-CA-Read holds Global Reader and Security Reader, active, for everyone who opens ENCA. PIM-SG-ENCA-CA-Admin holds Conditional Access Administrator, a custom ENCA CA Group Operator role (create groups and manage members, no delete; also at every restricted CA-RMAU-* unit) and Authentication Policy Administrator, eligible, so a member activates only the role the task needs. Every row says why that role. Add the members, preview, type the domain, apply — and undo the run if you need to." },
      { kind: "new", tool: "ENCA access", text: "🔐 Two optional ticks: set the design's activation settings (4 hours, MFA and justification, permanent eligibility) — which the tool says plainly changes them for everyone eligible for those roles — and lock ENCA's sign-in to the two groups, refused when you would lock yourself out." },
    ],
  },
  {
    build: 33307, date: "2026-11-18", title: "🚪 Exclusion analyzer: a deleted group in an exclusion no longer stops the scan",
    items: [
      { kind: "fixed", tool: "Exclusion analyzer", text: "🚪 A policy that still excludes a deleted group stopped the whole scan with Failed: Exclusion membership incomplete … (404). A policy keeps a group's object id after the group is deleted; Graph answering 404 for it means nobody is excluded through it, not that the read failed. The scan now finishes with complete totals." },
      { kind: "improved", tool: "Exclusion analyzer", text: "🚪 The dead reference is reported instead: a head tag counts the excluded groups that are not in the directory, the row and chip carry ⚠ not in the directory · excludes no one, the evidence card says so, and the Risk review raises a Medium flag on every policy that names the group. A group still in the recycle bin shows its name and the day it was deleted. The Markdown export has a summary line; the CSV Members column reads not found." },
    ],
  },
  {
    build: 33306, date: "2026-11-16", title: "📵 SMS & voice retirement: the last 5 sign-ins of every phone user, and a filterable HTML export",
    items: [
      { kind: "improved", tool: "SMS & voice retirement", text: "📵 ⌚ Last 5 sign-ins reads the newest five interactive sign-ins of every enabled user with a phone method registered and shows, per sign-in, the app and the authentication used — a text message or phone call stands out, a failed step is struck through. Filter on who used the phone in their last five, who signed in without it, and who has no sign-in in the log. Needs AuditLog.Read.All and Entra ID P1/P2; capped at 2,000 users." },
      { kind: "new", tool: "SMS & voice retirement", text: "📵 ⭳ Export HTML saves a standalone page with every user in scope, their registered methods, verdict and last sign-ins, with search, filters on verdict, phone role, sign-in, method used and enabled, sortable columns and a CSV of the rows the filters leave. The Markdown and CSV exports carry the sign-ins too." },
    ],
  },
  {
    build: 33305, date: "2026-11-11", title: "🌐 Named locations: export the locations and their IP ranges only",
    items: [
      { kind: "new", tool: "Named locations", text: "🌐 ⭳ Locations only exports the named locations as they are in Entra — no policies, no findings. Pick a CSV with one row per IP range (for Excel or an allow list), a CSV with one row per location, or a Markdown table, and tick a box to export only what the search and chips show." },
    ],
  },
  {
    build: 33304, date: "2026-11-11", title: "📊 Deployment dashboard: on which policies a deploy group is excluded, and scoping is no longer a bypass",
    items: [
      { kind: "fixed", tool: "Deployment dashboard", text: "📊 GLO could read 100% excluded with a standing bypass for every member. A policy that includes GLO and excludes DG-INT, DG-EXT and DG-DevOps is aimed at the people in no persona group, and that scoping was counted as an exclusion. Excluding another deploy group now counts as scoped out by design — a grey slice in the bar, not in the exclusions pie, never a standing bypass." },
      { kind: "improved", tool: "Deployment dashboard", text: "📊 Every group opens ▸ on which policies: one line per policy and excluded object — the group, the users excluded directly, a role — with how many of the group's members it takes out and what that means: by design, expected, report-only, or a standing bypass with a jump to 👥 CA groups or 🌊 for the names. The HTML export, the CSV and Markdown carry the same lines." },
    ],
  },
  {
    build: 33303, date: "2026-11-11", title: "📊 Deployment dashboard: which groups a deploy group is nested in, and the policies that reach it through them",
    items: [
      { kind: "improved", tool: "Deployment dashboard", text: "📊 A site group nested into GLO and INT used to read no group nested inside and no policy, while GLO's and INT's policies reach every one of its members. Each row now shows what the group is nested in — ↑ GLO, ↑ INT, at any depth; click a chip to jump to that group, hover it for the policies that come through it — and Policies on it counts those inherited policies too, with 0 direct · 2 via GLO · 1 via INT under the bar. Needs a look says targeted through GLO · INT, not targeted — nest it in GLO + EXT, or empty group. A parent outside the deploy groups shows as a grey chip and its policies count, in the coverage ring too. The CSV gains nested_in and policies_direct." },
    ],
  },
  {
    build: 33302, date: "2026-11-11", title: "🗺 Roadmap: PIM for the people who use ENCA",
    items: [
      { kind: "improved", tool: "Roadmap", text: "🗺 A new card, R94 — which roles someone needs to use ENCA, and when. Built-in roles in six PIM groups, one per job (always-on reads; eligible Conditional Access, authentication methods, apps, security defaults; Tier 0 PIM with approval), one custom group role, and three things to build: a role check before every write that says which group to activate instead of failing with a bare 403, creating the model from PIM-buddy, and checking it read-only." },
    ],
  },
  {
    build: 33301, date: "2026-11-10", title: "Production is build 332 (v2.0.10)",
    items: [
      { kind: "improved", tool: "General", text: "Production is build 332, ENCA v2.0.10: the ⑦ Migrate member check that waits for the directory (beta 33209) is live for everybody. This channel moves to cycle 333 and reads v2.0.11-beta.N from here." },
    ],
  },
  {
    build: 33209, date: "2026-11-10", title: "👥 ⑦ Migrate: the member check waits for the directory instead of failing a copy that worked",
    items: [
      { kind: "fixed", tool: "CA groups", text: "A migration could stop at Copy the members with every member copied — the report read FAILED, 1 of 1 members, 1 not confirmed. The members were added, but the check straight after read the new group before the directory showed them. That check now reads again for about 20 seconds before it gives up, the step says how long it waited, and a member that is still missing is named. A run that stopped this way is finished the usual way: Rescan, then ⑦ Migrate — the archived group is offered as finish an earlier run." },
    ],
  },
  {
    build: 33208, date: "2026-11-10", title: "📊 Deployment dashboard: Covered means targeted by a policy, not just in a deploy group",
    items: [
      { kind: "fixed", tool: "Deployment dashboard", text: "The Covered ring counted everybody in any CAD-SEC-U-DG-* group as covered, so region groups that no policy includes made it read far higher than what a policy actually reaches. It now splits every enabled user four ways, each person once by the strongest: targeted by an enforced policy, report-only only, in a deploy group with no live policy, and left out. The big number in the middle is the enforced share; off policies do not count." },
      { kind: "improved", tool: "Deployment dashboard", text: "A new list — In a deploy group, no live policy — names those users and the deploy groups they sit in, from the ring, the strip at the top, the CSV, the Markdown and the HTML export, beside the Left out list." },
    ],
  },
  {
    build: 33207, date: "2026-11-09", title: "🚀 Add to deploy groups — testers into GLO + INT or GLO + EXT in one go",
    items: [
      { kind: "new", tool: "Conditional Access groups", text: "🚀 Add to deploy groups (toolbar): paste users and groups once and add them to GLO + INT, GLO + EXT or the deploy groups you tick. A UPN or e-mail is a user, an object id a user or a group, an exact name the one group or user with that name. A group is nested, or its users are added (a snapshot). The preview shows each entry against each deploy group — add, already in, or blocked with the reason — before anything is written." },
      { kind: "new", tool: "Conditional Access groups", text: "Opt-in Allow nesting: where a deploy group has nesting disabled, it is switched on for that deploy group only, read back before the add. Undo this run takes out exactly what the run added and switches nesting off again. Add only — nothing is removed." },
    ],
  },
  {
    build: 33206, date: "2026-11-09", title: "👥 Deployment groups: nest a group",
    items: [
      { kind: "new", tool: "Conditional Access groups", text: "A deploy group (CAD-SEC-U-DG-*) takes a group as a member: Members tab → 👤 User | 👥 Group (nesting) → type the group name or paste its object id → ＋ Nest group. Security groups only; a Microsoft 365 group, a distribution list, an archived migration leftover, the group itself, one already nested and a group that already contains the deployment group are refused, as is a role-assignable or nesting-disabled target. The confirmation names how many users come in and which policies include or exclude the deployment group." },
      { kind: "new", tool: "Conditional Access groups", text: "A nested group has a × on its own line in the Members tree: takes the whole group out of the parent, after a confirmation that says who leaves and which policies that touches (on an exclusion group: inside the policy again)." },
    ],
  },
  {
    build: 33205, date: "2026-11-09", title: "🧬 Baseline: one baseline at a time — devcf no longer shows all three through each other",
    items: [
      { kind: "fixed", tool: "Baseline", text: "A tenant holding several baselines (devcf: CloudFellows, Joey Verlinden+ and SMB Basic side by side) is compared with the ONE baseline you pick. A policy is matched only within that baseline's own naming — a CloudFellows CA201 is never Joey's CA201 or SMB's CA201 — so the other baselines' policies no longer show up as number clashes, Not in baseline rows or \"also here\" copies on nearly every row." },
      { kind: "improved", tool: "Baseline", text: "The other baselines' policies are listed under the table in a collapsed \"Other baselines in this tenant (n)\" fold, per baseline, each with a link to compare with that one. The picker reads Baseline: CloudFellows | Joey Verlinden | SMB Basic, with how many of the tenant's policies carry each naming and ★ on the active one; the one you last looked at is remembered for the tenant in this browser. Looking never changes the active baseline — ★ Switch still does." },
      { kind: "fixed", tool: "Import", text: "📥 Import no longer takes another baseline's same-number policy for this one: on devcf SMB CA001 v1.0.3 read \"already exists\" because the CloudFellows CA001 is also v1.0.3, and Joey's CA000 could be offered to replace the CloudFellows CA000 in place. Each now lands alongside." },
    ],
  },
  {
    build: 33204, date: "2026-11-09", title: "Joey Verlinden: CA200–CA210 exclude CA-ServiceAccounts",
    items: [
      { kind: "improved", tool: "Baseline", text: "Under Joey Verlinden's baseline CA200–CA210 also exclude his service-accounts group CA-ServiceAccounts — ENCA's change to his release (decided 9 Nov). The internals group CAB-SEC-U-Persona-Internals is dynamic (every user with Entra ID P1 enabled), so licensed service accounts land in it; his CA300 block covers them, the internals' MFA and risk policies must not. 🧬 Baseline lists ENCA's changes to his release under the source line." },
      { kind: "improved", tool: "Import", text: "A Joey import adds CA-ServiceAccounts to the exclusions of CA200–CA210 whatever his files ship — the bundled snapshot and a live read alike — and creates or finds the group by name. The import notes say it is ENCA's change." },
      { kind: "new", tool: "Conditional Access groups", text: "⑦ Migrate on a tenant imported earlier (Courseware): CA200–CA210 without the exclusion are listed with impact and recovery first — who leaves the policies, which policies still cover the service accounts, how to undo — then added after a confirm, one policy at a time, read back, with a change report." },
    ],
  },
  {
    build: 33203, date: "2026-11-09", title: "Import as shipped, Report-only; 🚀 Trial on deployment group and ↩ Back to persona per policy",
    items: [
      { kind: "improved", tool: "Import", text: "Every baseline — CloudFellows included — now imports As shipped on the real persona groups and lands Report-only by default. The deploy groups (CAD-SEC-U-DG-*) are created empty beside them. A policy the file or the catalog forces Off still lands Off (SMB CA201–CA204, Joey+ CA020–CA023, CloudFellows CA113–CA116 / CA215–CA218, E-Admins from another file), and each row of the list says where it lands." },
      { kind: "new", tool: "Policies", text: "🚀 Trial on deployment group on the policy card: the include becomes the persona's deploy group alone, after the include it had — groups, directory roles and guests — is saved. ↩ Back to persona restores it exactly and reads it back. A pre-flight warns per tester who is also excluded by the policy (its exclusion group, break-glass, TeamsSharedDevices, an excluded persona) and, for DG-INT, who is not in the Internals persona." },
      { kind: "improved", tool: "Policies", text: "Refused with the reason: CloudFellows CA000, CA006, CA099 and CA1009 (All users minus every persona — Report-only evaluation, then On, CA099 last), SMB Basic CA001–CA005 (they replace security defaults), the E-Admins, workload-identity and agent policies. SMB's CA200–CA299 trial on CAD-SEC-U-DG-INT, labelled Compliant network." },
      { kind: "fixed", tool: "Import", text: "The Deployment groups mode no longer loses role includes for good: the include each policy ships is kept, so ↩ Back to persona restores CA100 and CA113–CA116 with every role (Leeuwendaal lost 132)." },
      { kind: "improved", tool: "Baseline", text: "SMB Basic: ⇄ Switch from security defaults turns exactly CA001–CA005 On. On a tenant that already has Conditional Access (moving from another baseline), a band lays out the take-over: a Report-only week, CA001–CA005 On, the old counterparts Off one week later." },
    ],
  },
  {
    build: 33202, date: "2026-11-09", title: "Joey Verlinden: ENCA's own internals group in place of his example APP_Microsoft365_E5",
    items: [
      { kind: "improved", tool: "Baseline", text: "Under Joey Verlinden's baseline the internals group (included by CA200–CA210) is ENCA's CAB-SEC-U-Persona-Internals — dynamic, every user with Entra ID P1 enabled, as in the CloudFellows baseline — instead of his example group APP_Microsoft365_E5. Everything else stays as he ships it: his “<policy name> - Exclude” groups, CA-BreakGlassAccounts - Exclude and CA-ServiceAccounts, also for the Joey+ additions CA018–CA023." },
      { kind: "improved", tool: "Import", text: "A Joey import creates CAB-SEC-U-Persona-Internals for CA200–CA210 and never APP_Microsoft365_E5; the import report says the file calls it otherwise." },
      { kind: "new", tool: "Conditional Access groups", text: "A tenant imported earlier that still holds APP_Microsoft365_E5: the group counts as the baseline's under its legacy name, CAB-SEC-U-Persona-Internals is not reported missing while it stands in, and ⑦ Migrate renames it — preview first, same object id, same members, every policy keeps pointing at it. Only when a Joey CA200–CA210 policy includes it or the tenant's group mapping says Internals. Turning it from assigned into dynamic is shown as a separate manual step and is never done by the rename." },
    ],
  },
  {
    build: 33201, date: "2026-11-03", title: "Production is build 331 (v2.0.9)",
    items: [
      { kind: "improved", tool: "General", text: "Production is build 331, ENCA v2.0.9: SMB Basic 1.0.6 to 1.0.10, the Joey Verlinden+ additions CA018-CA023, the CloudFellows catalog of 3 November (CA113-CA116, CA018, CA215-CA218, CA001), imports that wait for what the run just created and land the compliant-network policies Off, CA groups Migrate that waits for the directory, User impact brief 1.3 and the Global Secure Access macOS repair fix. PIM framework 5.1 (regions as lists of countries) stays on beta with the rest of PIM-buddy." },
    ],
  },
  {
    build: 33111, date: "2026-11-03", title: "CloudFellows baseline: admins only through the secure network client, and the SMB fixes on CA215-CA218",
    items: [
      { kind: "new", tool: "Baseline", text: "CA113-CA116 (one per platform): admins sign in only through the Global Secure Access client. Break glass, each policy's own exclusion group, CAB-SEC-U-ExternalAdmins, guest admins and every external type are excluded." },
      { kind: "new", tool: "Baseline", text: "CA018: Windows devices are enrolled in Intune from a trusted location only." },
      { kind: "improved", tool: "Baseline", text: "CA215 v3.0.5 and CA216-CA218 v3.0.1 include DevOps, exclude Teams shared devices (and CA215 now has its own exclusion group), and exclude the same apps as SMB Basic, Device Registration Service included. The directory sign-in apps are no longer excluded." },
      { kind: "improved", tool: "Baseline", text: "CA001 v1.0.3 excludes All Compliant Network locations, so sign-ins through Global Secure Access are not blocked as a foreign country." },
      { kind: "improved", tool: "Import", text: "A CloudFellows import creates CA113-CA116 and CA215-CA218 Off, and creates CA001 without the compliant network exception in a tenant where Global Secure Access is not set up, saying so in the report." },
      { kind: "fixed", tool: "User impact brief", text: "A country block that also excludes the compliant network is described as a country rule again, and Windows enrollment from the office has its own statement." },
    ],
  },
  {
    build: 33110, date: "2026-11-03", title: "Global Secure Access: a macOS repair names its new version after the chosen release",
    items: [
      { kind: "fixed", tool: "Global Secure Access", text: "Repairing a macOS GSA profile named the new version after the current month (R26.11 in November) even when a release had been chosen; it now carries the chosen release, as the newly created objects already did. This also made the build check fail from 1 November." },
    ],
  },
  {
    build: 33109, date: "2026-11-03", title: "Joey Verlinden+: the compliant network, app protection and office-only enrollment come with every Joey import",
    items: [
      { kind: "new", tool: "Baseline", text: "Joey Verlinden+ now carries its own additions, the way the E-Admins come with every baseline: CA018 (Windows Intune enrollment only from a trusted location), CA019 (phones only through apps under an app protection policy) and CA020–CA023 (users and admins only through the Global Secure Access client, one policy per platform). Under the Joey catalog they are listed as a Joey+ section and show Missing until they are in the tenant. External admins go in CAB-SEC-U-ExternalAdmins; guests, GDAP technicians and CA-ServiceAccounts are left out." },
      { kind: "improved", tool: "Import", text: "A Joey import adds the six Joey+ additions from ENCA's own copy beside the E-Admins, with their exclusion groups and CAB-SEC-U-ExternalAdmins filed in the Global unit. CA018 and CA019 land as the run lands; CA020–CA023 land Off until Global Secure Access shows the chain green." },
    ],
  },
  {
    build: 33108, date: "2026-10-30", title: "SMB Basic 1.0.10: an admin abroad signs in through the Global Secure Access client",
    items: [
      { kind: "improved", tool: "Baseline", text: "SMB CA103 is now the admins' country block with a compliant-network exception: outside SMB - Allowed countries an admin gets in only through the Global Secure Access client of the tenant; at home no client is needed. It replaces CA104, which blocked admins abroad without that exception — Conditional Access has no allow and a block always wins, so CA104 could not stay beside it. On a tenant without Global Secure Access signalling the import creates CA103 without the exception (as CA010) and says so. A tenant holding CA104: give CA103 its state, then switch CA104 Off and delete it." },
    ],
  },
  {
    build: 33107, date: "2026-10-30", title: "SMB Basic 1.0.9: admins are not held to the compliant network; the pre-flight checks guest admins against MFA trust",
    items: [
      { kind: "improved", tool: "Baseline", text: "SMB Basic 1.0.9 withdraws CA103 (admins only through the Global Secure Access client) and CA201–CA204 now leave the 16 admin roles out. In SMB tenants the admins are mostly external people on their own devices, which never carry this tenant's client. Admins stay held by CA004, CA101 (phishing-resistant MFA), CA102 (4-hour sessions, never persistent) and CA104 (allowed countries). A tenant that already has CA103 holds it Off — 🧬 Baseline lists it as not in the catalog and it can be deleted." },
      { kind: "new", tool: "Import", text: "🛫 Pre-flight: guests that hold an admin role a policy asks a phishing-resistant method of (SMB CA101). A guest can only meet it with MFA from its own tenant, and that only counts with inbound MFA trust for its organisation — without it the guest is locked out once the policy is On. The check names them and says where to turn the trust on. GDAP technicians are not guests and need nothing: Microsoft always trusts their partner-tenant MFA." },
    ],
  },
  {
    build: 33106, date: "2026-10-29", title: "SMB Basic 1.0.8: a new or reset Mac or PC can be set up before its Global Secure Access client runs",
    items: [
      { kind: "improved", tool: "Baseline", text: "SMB CA103 and CA201–CA204 — the compliant network blocks — now leave out Device Registration Service. Setting up a Mac or Windows PC registers it with Entra (Entra join, Platform SSO) before Intune has installed the Global Secure Access client, and with those policies On that step was refused: on a tenant on 25 October a new Mac registered three times outside the tunnel. Enrolment (Intune, Intune Enrollment) was already left out; now registration is too, and it still needs MFA through CA007. A phone registering in Microsoft Authenticator before Defender's tunnel is on benefits the same way. A tenant on 1.0.7 sees the five policies as Outdated on 🧬 Baseline; Match & replace updates them in place." },
    ],
  },
  {
    build: 33105, date: "2026-10-29", title: "SMB Basic 1.0.7: outside the allowed countries through Global Secure Access",
    items: [
      { kind: "improved", tool: "Baseline", text: "SMB CA010 now lets a user sign in from outside the allowed countries when the sign-in comes through the Global Secure Access client — the compliant network. Conditional Access has no allow policy (a block always wins), so CA010 v1.0.7 excludes All Compliant Network locations next to SMB - Allowed EU countries. A traveller with a company device running the client needs no exception any more; Global Secure Access's own sign-ins are left out automatically, so the client can connect from abroad. The admins' CA104 is unchanged: admins stay on SMB - Allowed countries. A tenant on 1.0.6 sees CA010 as Outdated on 🧬 Baseline; Match & replace updates it in place and keeps its assignment." },
      { kind: "improved", tool: "Import", text: "On a tenant without Global Secure Access signalling, Entra refuses any policy that names the compliant network location. CA010 is then created without its compliant network exception — it still blocks outside the allowed countries — and the report says so. Once 🌐 Global Secure Access is green, import it again with Match & replace to add the exception." },
    ],
  },
  {
    build: 33104, date: "2026-10-29", title: "Import: a policy waits for a named location the run has just created",
    items: [
      { kind: "fixed", tool: "Import", text: "A policy that names a named location or an authentication strength the same import has just created now waits for Conditional Access to know it, instead of failing. On a tenant on 29 October, SMB CA010 was refused with a bare 400 one second after SMB - Allowed EU countries was created — Conditional Access had not caught up with the new location yet. The run now gives it a head start and tries again for up to about 1.5 minutes, as it already did for a new service principal. If it is still refused after that, the reason names the new location and says to run the import again in a few minutes, rather than blaming the applications the policy excludes." },
    ],
  },
  {
    build: 33103, date: "2026-10-29", title: "SMB Basic 1.0.6: sign-ins only from the EU, the rest of the EEA, the UK and Switzerland",
    items: [
      { kind: "new", tool: "Baseline", text: "SMB Basic ships a second country location, SMB - Allowed EU countries — 32 countries: the 27 member states of the European Union, Iceland, Liechtenstein, Norway, the United Kingdom and Switzerland — and a new Base policy, CA010, that blocks every internal user signing in from anywhere else. The country is looked up from the sign-in's IP address, and an address with no known country is blocked too. Guests are left out (they sign in from their own countries), as are the sync roles, the break-glass group and the two Defender mobile apps, as in the CloudFellows country policy. It lands Report-only: check the Report-only results for sign-ins from elsewhere, and put a traveller in CAB-SEC-U-SMB-CA010-Exclusion for the trip. CA104 still holds the admins to SMB - Allowed countries (the Netherlands). A tenant on SMB Basic 1.0.5 sees CA010 as Missing on 🧬 Baseline; 📥 Import creates the location, the exclusion group and the policy." },
    ],
  },
  {
    build: 33102, date: "2026-10-28", title: "PIM baseline: a region is a list of countries",
    items: [
      { kind: "new", tool: "PIM baseline", text: "Framework 5.1: a region in the multi-region profile is a list of countries. The regions file takes a countries column (GB;BE;NL), and the region's units and Intune user group take the members whose usageLocation is one of them. A country belongs to one region; a row that claims a country another row already has is left out and named. Region codes may be plain capitals, EURO, APAC, ITA or BAMSCA, as well as continent-country. A row without countries still picks its users by attribute and value." },
      { kind: "fixed", tool: "PIM baseline", text: "Region devices are found by their Autopilot group tag. The Intune device group tested the enrollment profile name against the tag, but that field holds the deployment profile name, so it never matched; the device unit and the device group now look for the tag in the device's physical ids, with optional name prefixes beside it. Several tags or prefixes per region are allowed." },
      { kind: "improved", tool: "PIM baseline", text: "Region units and the Intune user group hold members only and never an adm- account, as the baseline tenant already had them. Before, Deploy would have built wider units than cloudfellows.dev carries." },
      { kind: "improved", tool: "PIM baseline", text: "The baseline tenant's regions are the five of the large design: Euro, Americas, Asia-Pacific, Italy and BAMSCA, 40 countries, in tools/pim/regions.csv. Load that file on PIM baseline, Regions, to see what each region should carry; PIM documentation lists them with the countries they cover." },
    ],
  },
  {
    build: 33101, date: "2026-10-27", title: "CA groups: a migration that stopped half-way is finished, and the report says why it stopped",
    items: [
      { kind: "fixed", tool: "CA groups", text: "⑦ Migrate waits for the directory before writing to a group it just created. On a tenant on 27 October seven of eight groups FAILED straight after the create — Entra had not yet shown the new group on the replica the member add landed on, and the only group that went through was the one with no members to copy. The run now reads the new group back until the directory answers (about 20 s at most), every member add, member read and unit placement retries on a not-here-yet answer, and a member copy that stops part-way reports how many members DID land instead of a dash." },
      { kind: "fixed", tool: "CA groups", text: "A migration that stopped after the create is FINISHED on the next run, never migrated again. The rescan found the archived (migrated …) group, still role-assignable and still on every policy, and offered it for migration — which would have renamed it to (migrated …) (migrated …) and created a permanent group literally called that, while the live group sat empty. ⑦ Migrate now recognises the pair — a (migrated …) archive whose live counterpart exists as a plain group — and offers it as finish an earlier run: no rename, no create; members copied (those already there left alone), policies repointed, group placed in the unit. Any other archived group is refused with the reason." },
      { kind: "improved", tool: "CA groups", text: "The ⑦ migration report says where a row failed and why. The Outcome column names the step (FAILED at: Copy the members), the Members column keeps the partial count, and a Failed section carries the error, where things stand in the tenant, the archived original with its id, the members that did not copy and the ledger of steps. What to do next starts with the failed groups and says in so many words that their archived originals are still the live groups — do not delete them, do not take them out of their policies — and the delete step is for the migrated rows only." },
    ],
  },
  {
    build: 33011, date: "2026-10-21", title: "Production is build 330 (v2.0.8)",
    items: [
      { kind: "improved", tool: "General", text: "Production is build 330, ENCA v2.0.8: 🛡 Securing M365 (T61) in Workspace 03, SMB Basic 1.0.3 to 1.0.5, the import that waits for a service principal it just created, every double policy shown on the Baseline with the Off older version offered by Housekeeping, the Global Secure Access install remediation that upgrades an old client, the compact 03 overview and the tab strip in every workspace. Queue 354, 355 and 358 to 366 are out of 🚚 Waiting for production; this channel moves to cycle 331 (v2.0.9-beta.N)." },
    ],
  },
  {
    build: 33010, date: "2026-10-20", title: "Securing M365: the Intune default fix; open tools in every workspace",
    items: [
      { kind: "fixed", tool: "Securing M365", text: "Fixing Devices with no compliance policy are marked not compliant failed on a real tenant with a 400 about the compliance check-in threshold. Intune replaces its whole settings object on a write, so the fix now reads all of it and sends all of it back with only that one setting changed; the undo writes the same object back." },
      { kind: "improved", tool: "Workspaces", text: "The tab strip is shared by every workspace: a tool you opened stays in the strip when you switch to 01, 02 or 03. A tab from another workspace shows that workspace's number, and clicking it takes you there." },
    ],
  },
  {
    build: 33009, date: "2026-10-20", title: "Workspace 03: a shorter overview",
    items: [
      { kind: "improved", tool: "Workspaces", text: "The 03 · Entra Tools overview fits on one screen. Its six groups are now three — Directory & apps (Groups, Entra device cleanup, App access review), Security posture (Securing M365, Global Secure Access) and Temporary tools — shown as compact cards three to a row with two lines of description, and Help is one row of chips instead of four cards. 01 and 02 are unchanged." },
    ],
  },
  {
    build: 33008, date: "2026-10-20", title: "New in Workspace 03: Securing M365 — the tenant's Microsoft 365 settings, checked and fixed",
    items: [
      { kind: "new", tool: "Securing M365", text: "A new tool in 03 · Entra Tools, under 🛡 Tenant hardening (BETA). It reads the tenant's Microsoft 365 security settings against a hardening baseline and places every setting by how a browser reaches it: fixed from here through Microsoft Graph (Entra user and group settings, device registration, app credentials and consent, guests, authentication methods, password rules, Intune defaults, PIM approval, SharePoint sharing), checked only, judged by the Conditional Access engine, looked up in DNS (SPF, DKIM, DMARC), attested in the portal, or read by a script. On the CloudFellows tenant each row carries its CIS Microsoft 365 Foundations Benchmark v7.0.0 number and level." },
      { kind: "new", tool: "Securing M365", text: "Fixing: tick the failures and review the change plan — each setting with its impact and its way back, the input it needs (a group, banned words, allowed domains, a number) and the writes exactly as sent. Type FIX; every write is read back and the values it changed are kept as a snapshot, so ↩ Undo can put them back." },
      { kind: "new", tool: "Securing M365", text: "📜 Audit script downloads a read-only PowerShell script for what only PowerShell can read — Exchange, Defender for Office, Purview, Teams and the rest of SharePoint. It changes nothing; load the JSON it writes with 📥 Load script result. ✓ Attest and ✓ Accept with a reason are kept in the tenant, so every admin sees them." },
    ],
  },
  {
    build: 33007, date: "2026-10-20", title: "Baseline and Housekeeping: every double policy shown, the old ones offered for delete",
    items: [
      { kind: "fixed", tool: "Baseline", text: "A CA number held more than once in the tenant is shown on its row: each other policy on that number is listed under the matched one, with what it is (an older version, the same version again, another policy on the number). The summary counts them and points at Housekeeping. Before, only a warning count was shown, and only when the list had all of them." },
      { kind: "fixed", tool: "Policies", text: "After an import the list Conditional Access returns can leave out a policy created seconds earlier. The reload now reads the policies this page created in the last half hour by id when the list does not show them, so every tool sees them." },
      { kind: "improved", tool: "Housekeeping", text: "An older version that is Off beside the version the active baseline ships is a cleanup candidate straight away: an Off policy enforces nothing, so deleting it changes no sign-in. The differences between the two versions stay on the row for the record. Every delete still takes the JSON backup and the typed DELETE." },
    ],
  },
  {
    build: 33006, date: "2026-10-20", title: "Import: a new service principal no longer fails its policy",
    items: [
      { kind: "fixed", tool: "Import", text: "A policy that names an app whose service principal the run has just created (SMB CA001 and Azure Windows VM Sign-In, the Defender mobile apps in CA009, CA103, CA203, CA204) was refused with a bare 400, because Conditional Access did not know the new service principal yet. The import now waits for it, up to about 1.5 minutes, and posts the policy again; nothing is created twice, because a refused create creates nothing." },
      { kind: "improved", tool: "Import", text: "The pre-flight names the applications the policies use that have no service principal in the tenant yet, and which policies use them." },
    ],
  },
  {
    build: 33005, date: "2026-10-20", title: "SMB Basic: the shared-device group is dynamic",
    items: [
      { kind: "fixed", tool: "Baseline", text: "SMB Basic creates CAB-SEC-U-TeamsSharedDevices as a dynamic group, as the CloudFellows baseline does: its members are the accounts holding a service plan that only device licences carry (Teams Rooms, Teams Shared Space phones, Teams Phone resource accounts). It was created as an empty assigned group. Teams devices tunes the rule to the tenant's own licences." },
      { kind: "improved", tool: "Import", text: "The pre-flight says when a group the file would create dynamic already exists as an assigned group, because it is reused as it is and fills nobody by itself." },
    ],
  },
  {
    build: 33004, date: "2026-10-20", title: "SMB Basic 1.0.5: passkeys in Authenticator past app protection",
    items: [
      { kind: "fixed", tool: "Baseline", text: "SMB Basic CA009 leaves out Azure Credential Configuration Endpoint Service, as every CloudFellows app protection policy does: Microsoft Authenticator cannot meet app protection, so without it nobody could create a passkey in Authenticator. The same resource is left out of CA103, CA203 and CA204, the policies a phone meets." },
      { kind: "new", tool: "MS Learn checks", text: "A new check: a policy that requires app protection for all resources on iOS or Android without excluding Azure Credential Configuration Endpoint Service stops passkeys being created in Microsoft Authenticator. Fix adds the exclusion." },
    ],
  },
  {
    build: 33003, date: "2026-10-20", title: "SMB Basic 1.0.4: app protection on phones and tablets",
    items: [
      { kind: "new", tool: "Baseline", text: "SMB Basic CA009: on iOS and Android only apps under an Intune app protection policy reach company data (Outlook, Teams, Edge, the Office apps); the built-in mail app, Safari and Chrome are refused. Guests, the shared-device group and the Defender mobile apps are left out; it uses Require app protection policy alone, because Require approved client app was retired on 30 June 2026." },
      { kind: "improved", tool: "Import", text: "The pre-flight checks that Intune app protection policies for iOS and Android are assigned when the run includes an app protection policy, and warns per platform when one is missing." },
    ],
  },
  {
    build: 33002, date: "2026-10-19", title: "SMB Basic 1.0.3: the right exclusions on every policy",
    items: [
      { kind: "improved", tool: "Baseline", text: "SMB Basic 1.0.3 runs clean through ENCA's own Bypass and Swiss cheese and MS Learn checks. Teams Rooms, phones, panels and Surface Hub (the new group CAB-SEC-U-TeamsSharedDevices) are left out of the controls their resource accounts cannot meet: MFA for all users, the device code block, the unmanaged-desktop session and the compliant network. Azure Windows VM Sign-In is left out of MFA for all users, the Defender mobile apps (they carry the Global Secure Access client on iOS and Android) out of the compliant-network blocks, and B2B direct connect users out of CA008." },
      { kind: "new", tool: "Baseline", text: "SMB Basic CA205 blocks every sign-in from a platform that is not Android, iOS, Windows or macOS, so nobody steps around the per-platform Global Secure Access policies and CA008 by being none of the platforms they name." },
      { kind: "fixed", tool: "Best-practice checks", text: "A policy written for the break-glass accounts (it includes their group) is no longer reported as missing the break-glass exclusion, and Microsoft's All Compliant Network locations is no longer reported as a deleted or missing named location." },
    ],
  },
  {
    build: 33001, date: "2026-10-19", title: "Production is build 329 (v2.0.7)",
    items: [
      { kind: "improved", tool: "General", text: "Production is build 329, ENCA v2.0.7: SMB Basic 1.0.2 (CA901 passkey, the sync accounts left out, CA005 with the admin portals, CA007 device join, CA008 unmanaged Windows and Mac) and the import that tries a state again, never creates a policy twice and runs a pre-flight. Queue items 356 and 357 are out of the queue; 354 and 355 stay, with everything PIM-buddy." },
    ],
  },
  {
    build: 32903, date: "2026-10-19", title: "SMB Basic 1.0.2: device join, unmanaged desktops and the admin portals",
    items: [
      { kind: "new", tool: "Baseline", text: "SMB Basic CA007: registering or joining a device to Entra needs MFA or a Temporary Access Pass. It is only enforced while the device setting Require MFA to register or join devices is No, and the import checks that setting." },
      { kind: "new", tool: "Baseline", text: "SMB Basic CA008: on a Windows PC or Mac that is not Entra joined, a session lasts 4 hours and is never kept in the browser. Hybrid joined counts as unmanaged; a Mac counts as joined once Platform SSO has registered it. Phones and tablets are not in it: they stay BYOD with app protection and the Global Secure Access client." },
      { kind: "improved", tool: "Baseline", text: "SMB Basic CA005 asks MFA for the Microsoft admin portals as well as Azure management, and leaves the directory sync accounts out. The catalog is release 1.0.2 with 17 policies; a tenant on 1.0.1 sees CA005 as Outdated and CA007 and CA008 as Missing." },
      { kind: "improved", tool: "Import", text: "The pre-flight checks the device setting Require MFA to register or join devices when the run includes a register-or-join policy, and counts the Windows PCs and Macs that a not-Entra-joined policy would treat as unmanaged: hybrid joined, Macs without Platform SSO, registered only." },
    ],
  },
  {
    build: 32902, date: "2026-10-19", title: "SMB Basic 1.0.1, and an import that does not stop half-way",
    items: [
      { kind: "improved", tool: "Baseline", text: "SMB Basic CA901 asks the break-glass accounts for a passkey: a security key, a passkey in Microsoft Authenticator, or a synced passkey when the Passkey (FIDO2) profile that targets them allows synced passkeys. The strength is now SMB - Passkey (FIDO2)." },
      { kind: "fixed", tool: "Baseline", text: "The SMB Basic policies that reach every user on every resource (CA001 to CA003 and the four compliant-network policies) now leave out the directory sync accounts, as security defaults does. Without it the sync server, which runs no Global Secure Access client, would be blocked once those policies are On." },
      { kind: "improved", tool: "Import", text: "The eight changed SMB Basic policies are version 1.0.1, so a tenant that imported 1.0 sees them as Outdated on the Baseline screen. Match and replace updates them in place and now also brings excluded roles along, not only exclusion groups." },
      { kind: "improved", tool: "Policies", text: "Under SMB Basic the policy list groups its policies by section: Base, Admins, Compliant network and Break-glass." },
      { kind: "improved", tool: "Best-practice checks", text: "Under SMB Basic the persona coverage matrix asks each section for what it is for. It no longer reports Internals missing MFA for the compliant-network policies, or admins missing a compliant device." },
      { kind: "new", tool: "Import", text: "Pre-flight at the top of every import, read before anything is written: policies already in the tenant, this baseline's policies that are there and Off (with a tick to set them Report-only), a policy that is there twice, room for the new ones, authentication strengths and their limit, named locations, Global Secure Access signalling, the break-glass group and its members, and the Passkey (FIDO2) method. Anything marked as blocking holds Import until it is fixed." },
      { kind: "fixed", tool: "Import", text: "A policy that was created and read back but whose state Conditional Access was not ready for (it answered that the policy did not exist yet) is no longer left Off: the state is tried again, and once more at the end of the run. On the 19 October SMB Basic run six policies stayed Off for this reason." },
      { kind: "fixed", tool: "Import", text: "A policy is never created twice. Every run re-reads the policy names, including the compliant-network policies that Graph v1.0 leaves out, and remembers what it created in this session, so a second run straight after the first skips what the first one made instead of making it again." },
      { kind: "improved", tool: "Import", text: "A custom authentication strength with exactly the same methods as one the tenant has is reused instead of created again, and a strength or named location that could not be created stops only the policy that needs it, with the reason, before that policy is created." },
      { kind: "fixed", tool: "Import", text: "Under SMB Basic the import no longer offers to add the six E-Admins policies: its own admin and break-glass policies cover them." },
    ],
  },
  {
    build: 32901, date: "2026-10-19", title: "Production is build 328 (v2.0.6)",
    items: [
      { kind: "improved", tool: "General", text: "Production is build 328, ENCA v2.0.6, from the 01 Conditional Access and 03 Entra Tools orders of 19 October: App access review, Entra device cleanup, SMB Basic, security defaults to a baseline, Global Secure Access from setup to go-live (tenant restrictions v2, the macOS and Windows chains, the go-live checks, Monitor), the CA215 to CA218 Global Secure Access block and the sign-in card's Cloud Shell steps. Queue items 336 to 341 and 343 to 353 are out of the queue; 354 and 355 stay, with everything PIM-buddy." },
    ],
  },
  {
    build: 32818, date: "2026-10-19", title: "Waiting for production: the order no longer tells a port to skip the shell files",
    items: [
      { kind: "fixed", tool: "Help", text: "A promotion order listed index.html, js/app.js and css/app.css under Never port whenever only the other workspace's items named them, which is almost always, because most items name no files. The same order's carve-outs then said to port parts of exactly those files. Shell files every workspace is wired through are now listed as port by hunk: this order's changes go, the other workspace's stay on beta. Never port keeps the files a workspace owns." },
      { kind: "fixed", tool: "Help", text: "The after-port checks of a Conditional Access or Platform order expected Global Secure Access and the 03 chip to be absent from main. 03 Entra Tools has been in production since build 326, so main failed those checks before anything was ported. They now check that main's 03 files are untouched by the port, and the PIM-buddy check no longer expects main to have no workspace chip." },
    ],
  },
  {
    build: 32817, date: "2026-10-19", title: "Global Secure Access: the install remediation upgrades an old client and checks what it runs",
    items: [
      { kind: "improved", tool: "Global Secure Access", text: "The Windows install remediation no longer stops at installed or not installed. Detection now compares the installed version with a floor (2.34.222.0) and the remediation upgrades an older client in place; a client at or above the floor is left alone. Before this, a Cloud PC that got 2.32.294 kept it for ever while aka.ms moved on. The versions are compared as four numbers, so 2.34.222 and 2.34.222.0 are the same version." },
      { kind: "improved", tool: "Global Secure Access", text: "The installer is run only when Microsoft signed it (a valid signature from Microsoft Corporation), the installed version is read back afterwards, a failed or too-old install waits 6 hours before the next try instead of downloading every hour, the download times out after 10 minutes, and the temporary installer is always removed. The log is in C:\\ProgramData\\GSAInstall\\install.log. The platform script gets the signature check too; it still installs only when the client is missing." },
      { kind: "improved", tool: "Global Secure Access", text: "Detection reports the state of the Global Secure Access services in its output but never acts on it: a user may switch the client off with the Disable button on purpose, and an unexpected error in detection leaves the device alone instead of reinstalling. Found on Mihai's new Windows 365 Cloud PC, where the first install left the client with a blank Device ID until it was reinstalled." },
    ],
  },
  {
    build: 32816, date: "2026-10-19", title: "SMB Basic: a third Conditional Access baseline",
    items: [
      { kind: "new", tool: "Baseline", text: "A third catalog in the Baseline picker: SMB Basic, for small tenants on Business Premium. It is security defaults rebuilt as Conditional Access (MFA for everyone and for the 16 admin roles, legacy authentication and the device code flow blocked, MFA for Azure management) plus protected security-info registration, stricter admins (phishing-resistant MFA, 4-hour sessions, the compliant network, allowed countries), Global Secure Access per platform and a FIDO2-only break-glass policy. 15 policies, CA001 to CA901, an exclusion group per policy and a restricted unit per section; the break-glass unit also holds the break-glass accounts. No personas, deploy groups or shared E-Admins." },
      { kind: "new", tool: "Baseline", text: "On a tenant still on security defaults, SMB Basic is the third choice on the card. Deploying it lands the policies Report-only (the Global Secure Access ones Off), and the switch turns CA001 to CA005 On. The switch now also counts a policy that asks MFA for Azure management, without waiting for one." },
      { kind: "new", tool: "Import", text: "SMB Basic needs no ZIP and no download: Import baseline, the security-defaults card and Guided rollout load ENCA's own copy, create its groups, named location and FIDO2 strength by name, and make it the tenant's active baseline so its four restricted units are offered and filled." },
    ],
  },
  {
    build: 32815, date: "2026-10-19", title: "Global Secure Access: a false filter warning and a board that never finished loading",
    items: [
      { kind: "fixed", tool: "Global Secure Access", text: "A policy and a script on the SAME group no longer read as having another filter than the script. Intune stores no filter as nothing on a policy and as an all-zeros id on a remediation, and the check compared the two. Seen on the Secure DNS off row in Limon-IT: assigned to INT-SEC-D-GSA-WIN-M365 like the install, with no filter on either side. Only a real filter is compared now." },
      { kind: "fixed", tool: "Global Secure Access", text: "The board could keep loading for ever on a big tenant (cloudfellows.dev). The Secure DNS read opened the settings of every Windows settings catalog policy at once; it now lists the names and opens only the browser, DNS and Global Secure Access ones, four at a time. The spinner line says what is being read, a source that takes longer than two minutes is named as not read instead of waited for, and a read that comes back but cannot be drawn says so with Read the tenant again instead of leaving the spinner." },
    ],
  },
  {
    build: 32814, date: "2026-10-19", title: "Sign-in card: the login panel stays closed once a login is saved",
    items: [
      { kind: "fixed", tool: "Sign-in", text: "After you saved a connection under the ⚙ control on the sign-in card, the panel came back OPEN on every visit. It now stays closed: its title line already says which login you sign in with (Signing in as NAME — change). It opens by itself only when this copy has no login at all, because then it is the only way in." },
    ],
  },
  {
    build: 32813, date: "2026-10-19", title: "Global Secure Access: Windows install and configuration as two deployments",
    items: [
      { kind: "improved", tool: "Global Secure Access", text: "The Windows install remediation and install script now only install the Global Secure Access client. The install remediation runs every hour by default." },
      { kind: "new", tool: "Global Secure Access", text: "The client settings are their own deployment, Configure Global Secure Access Client, created and assigned on their own, daily by default. As a remediation it first checks that the client is installed and waits until it is; as a platform script it writes the settings straight away. One configuration only: a second one is marked red." },
      { kind: "new", tool: "Global Secure Access", text: "Split: a Windows script that installs and configures in one (the ones made before this build) is replaced by the install as its next version and the configuration with the same settings, on the same groups. The old one is kept, assigned to nobody and renamed DEPRECATED." },
      { kind: "fixed", tool: "Global Secure Access", text: "Clicking a fix whose workspace is already open brings that workspace to the top instead of opening a second one." },
    ],
  },
  {
    build: 32812, date: "2026-10-19", title: "Baseline: Global Secure Access on every platform, one policy each (CA215-CA218)",
    items: [
      { kind: "improved", tool: "Baseline", text: "The Global Secure Access block is now one policy per platform in the CloudFellows catalog: CA215 Windows (v3.0.4, it was Windows and macOS together), CA216 macOS, CA217 iOS and CA218 Android. Each blocks every Internals sign-in that does not come through the Global Secure Access client, so each platform can go from report-only to on by itself." },
      { kind: "new", tool: "Baseline", text: "CA217 and CA218 are built for personal phones with app protection: the client comes with the Microsoft Defender app, so the two Defender apps are excluded and the person can sign in to switch the tunnel on." },
      { kind: "new", tool: "Baseline", text: "CA216, CA217 and CA218 each have their own exclusion group (CAB-SEC-U-CA216-Exclusion to CAB-SEC-U-CA218-Exclusion), and the group checks and Import create them like the other CAxxx exclusion groups." },
    ],
  },
  {
    build: 32811, date: "2026-10-19", title: "Global Secure Access: the Windows scripts keep the client's own settings",
    items: [
      { kind: "fixed", tool: "Global Secure Access", text: "The Windows install remediation and platform script created the client's registry key with a command that empties it when it already exists, right after installing the client. That wiped the values the client keeps there and could sign it out with a configuration issue. The scripts now only create the key when it is missing. A script deployed before this build is marked red in the Windows chain, and Redeploy is held back until it is replaced." },
    ],
  },
  {
    build: 32810, date: "2026-10-19", title: "Global Secure Access: the Windows chain and Redeploy",
    items: [
      { kind: "new", tool: "Global Secure Access", text: "Step 6 now shows a Windows chain beside the macOS one: the install script, the client settings it writes, secure DNS off in Edge and Chrome, and IPv4 preferred, each checked against Learn. When no policy turns secure DNS off, Create makes one with only the missing settings and assigns it to the install groups." },
      { kind: "new", tool: "Global Secure Access", text: "The Windows lane reads each device: installed and which client version, whether the client fetched its policy, and whether it got its tunnel token. A device that is installed but has no tunnel gets the checks for Disabled by your organization." },
      { kind: "new", tool: "Global Secure Access", text: "Redeploy: run the install remediation now on the devices you tick (or Run now on one device), with a Sync first; a platform script gets a new version instead, because Intune only runs it again when it changes." },
    ],
  },
  {
    build: 32809, date: "2026-10-19", title: "Global Secure Access: a remediation outside the licence is your choice",
    items: [
      { kind: "improved", tool: "Global Secure Access", text: "On Business Premium the Windows lane no longer reads blocked by the licence. Remediations are not part of that licence, but Intune runs them when they are switched on — the lane now says so as a warning and leaves the choice to you; whether the devices connect decides the lane. Replace with the platform script stays available as the route inside the licence, and on a tenant with nothing deployed yet a remediation is offered beside the platform script." },
    ],
  },
  {
    build: 32808, date: "2026-10-19", title: "Global Secure Access: the profile's app out of My Apps",
    items: [
      { kind: "new", tool: "Global Secure Access", text: "Hide the Microsoft traffic profile's app from My Apps: everybody assigned to the profile sees its app as a tile in My Apps and the Microsoft 365 app launcher, and the tile opens nothing useful. Step 3 now says whether the tile shows, and Hide from My Apps sets Visible to users to No on that app — the assignment, the traffic and the client stay as they are. Show again brings it back." },
      { kind: "improved", tool: "Global Secure Access", text: "Assigning the profile to a pilot group hides the app from My Apps in the same run (ticked by default), and Monitor's Needs attention shows one line with the same button while the tile is visible." },
    ],
  },
  {
    build: 32807, date: "2026-10-18", title: "Global Secure Access: Monitor — after setup, the traffic",
    items: [
      { kind: "new", tool: "Global Secure Access", text: "Monitor: the board has two modes, Setup (the eight links) and Monitor, and opens on Monitor once steps 1 to 7 are ready. Monitor is read-only and reads, for 24 hours, 7 or 30 days, Global Secure Access's own traffic log, device report, alerts and transactions per hour, and the sign-in log." },
      { kind: "new", tool: "Global Secure Access", text: "Six tiles: devices through Global Secure Access against the GSA groups; the share of sign-ins through it; sign-ins around the tunnel (successful sign-ins from Windows or macOS not through it, by people who also used it); sign-ins blocked by the policy; Token / device inconsistency — Global Secure Access's own alert that a token was used from a device it was not issued to, where any value above 0 is critical; and the client versions, naming Windows clients below 2.31.125, which Windows Update does not upgrade." },
      { kind: "new", tool: "Global Secure Access", text: "The traffic heartbeat compares every hour or day with the same time a week earlier and marks a drop below a third — the sign of a profile switched off or a tenant offboarded, which leaves no audit entry. Needs attention lists what to look at first, the devices table says per device when it was last seen, by whom and on which client version, and the traffic log can be filtered on user, device, destination or process and exported as CSV." },
    ],
  },
  {
    build: 32806, date: "2026-10-18", title: "Global Secure Access: step 6 in two lanes, decided by what Global Secure Access has seen",
    items: [
      { kind: "improved", tool: "Global Secure Access", text: "Step 6 (the client on devices) is two lanes now, Windows and macOS, each with its own actions that stay whatever you do on the other platform. Before, Windows lost its only button as soon as a remediation existed and was assigned, so after working on macOS there was nothing left to press for Windows. Each lane shows what was deployed, whom it reaches, whether it may run, what Intune reports and — the stage that decides — Connected." },
      { kind: "improved", tool: "Global Secure Access", text: "Connected means Global Secure Access itself has seen the device in the last 7 days: in its device report, or in a sign-in marked through Global Secure Access. Step 6 is ready when every device in the deployment's groups has been seen; Intune's run state stays on screen to explain why a device is not there yet, and macOS no longer turns ready on assignments alone. A Devices in scope table lists every device, its group and when it was last seen through Global Secure Access." },
      { kind: "new", tool: "Global Secure Access", text: "Replace with the platform script: on a tenant without Windows Enterprise E3/E5, Education A3/A5 or VDA (Business Premium) a remediation never runs. The Windows lane offers to hand its groups to the platform script — a backup of the assignments first, the script assigned next, and only then the remediation unassigned. The remediation stays in Intune." },
      { kind: "new", tool: "Global Secure Access", text: "Not in scope, per platform: take Windows or macOS out of step 6, with a reason. The choice is kept in the tenant (an ENCA settings record on the organization object), so every browser and colleague sees it, and Back in scope undoes it. A tenant without any Intune-managed Mac and no macOS script still counts macOS as not in scope by itself." },
      { kind: "new", tool: "Global Secure Access", text: "Check a Mac: three read-only Terminal commands that say whether the client app is installed, whether its system extension is on, and what the install script logged." },
    ],
  },
  {
    build: 32805, date: "2026-10-18", title: "App access review: a shared certificate names the other apps",
    items: [
      { kind: "fixed", tool: "App access review", text: "An app's card said its certificate also signs in as 5 other apps, but not which ones, and nothing on the screen led to them. The card now names them: the warning lists the other apps as links to their own card, and Credentials shows each certificate with its name, end date and thumbprint (to match under App registrations, Certificates and secrets) and every app that holds the same certificate. A certificate written as hex on one registration and as base64 on another is still recognised as the same one." },
      { kind: "improved", tool: "App access review", text: "The report has a Shared certificates table (certificate, thumbprint, end date and every registration that holds it), and the CSV names the apps a certificate is shared with. Same permissions as another registration is linked the same way, and the role an app holds reads as part of the sentence on the card instead of a small grey caption on its own line." },
    ],
  },
  {
    build: 32804, date: "2026-10-18", title: "App access review (T60): every app that can reach the tenant, and a decision for each",
    items: [
      { kind: "new", tool: "App access review", text: "New in Workspace 03, in a new Applications group: every app that can reach this tenant's data, one row per app — what it can do, who let it in, whether it is still used — with the verdict in plain words. App governance for tenants without Defender for Cloud Apps, such as Microsoft 365 Business Premium. Tier 0 apps (they can give themselves or others more) and endpoint apps (they can push to every device) come first, then unverified publishers, apps unused for 90 days, client secrets and consents for every user." },
      { kind: "new", tool: "App access review", text: "Judged per app, not per permission name: the worst of what the app holds, a delegated permission never above high because it acts as the signed-in user, and the origin said outright — your organisation, a partner (Limon-IT, Dovilo, CloudFellows), Microsoft, or a third party with its verified publisher or the word unverified. The Microsoft admin tools such as Graph Command Line Tools are judged like any third-party app. An app with more than 20 application permissions is read in full; the community report stopped at 20 without saying so." },
      { kind: "new", tool: "App access review", text: "Five rungs per app, mildest first, each with its impact and its way back before the button: approve, restrict to one group, reduce the permissions you tick, quarantine (sign-in off, and on again with nothing lost), remove (only after a quarantine, restore within 30 days with the grants given back). Every decision is written to the app's own Notes field in Entra with the date, who decided, the review date and the reason, so the next read shows it." },
      { kind: "new", tool: "App access review", text: "Also: Who can do what (assign roles, change Conditional Access, push to devices, read every mailbox, reach every file), the users' own consents, the consent settings with the admin consent requests switched on from here with a group as reviewers, last use and who consented from the audit log, a Markdown report and two CSV files. A custom classification in the community format can be loaded and wins over the built-in rules." },
      { kind: "fixed", tool: "All tools", text: "Buttons that start with ⬇, ↩, ⌚, ✂ or 🧊 showed a grid of four squares instead of an icon, because the icon set did not know them. They now show a download arrow, a circular way-back arrow, a clock, a cross and a lock." },
      { kind: "improved", tool: "Sign-in", text: "New-EncaAppRegistration.ps1 and the onboarding wizard ask for three more permissions, used only by App access review and asked for at the click: AppRoleAssignment.ReadWrite.All, DelegatedPermissionGrant.ReadWrite.All and Policy.ReadWrite.ConsentRequest. A tenant that already has the registration gives admin consent once more, or runs the script again." },
    ],
  },
  {
    build: 32803, date: "2026-10-18", title: "Sign-in card: open Cloud Shell from the card, name the registration; the script no longer asks for a permission Graph does not have",
    items: [
      { kind: "improved", tool: "Sign-in", text: "The way to a first registration is four steps on the sign-in card: Open Azure Cloud Shell (straight into PowerShell, in a new tab), the name of the registration, the command to paste, and ＋ Add for the two values it prints. The name is what your admins see in Entra and the handle a re-run updates; the command follows it as you type." },
      { kind: "fixed", tool: "Sign-in", text: "New-EncaAppRegistration.ps1 stopped at step 2 with Delegated permission Device.ReadWrite.All not found on Microsoft Graph: that permission exists for applications only. It is no longer in the script's list or in the registration the page writes, so the Cloud Shell command runs through. Nothing was written in a tenant before the stop." },
    ],
  },
  {
    build: 32802, date: "2026-10-18", title: "Entra device cleanup: one lifecycle row, clearer cards",
    items: [
      { kind: "improved", tool: "Entra device cleanup", text: "The tiles and the tabs are one row now: Active, Stale and enabled, Disabled and waiting, Delete candidates, with the 30-day and 90-day lines between them. Click a stage to open it; Re-enable, Never seen and Results sit beside the row, and the stage with work opens first." },
      { kind: "improved", tool: "Entra device cleanup", text: "The cards read better: the rules of each step as short chips, how long a device has been silent as a bar, Select all and Clear on the card, and an empty stage that says what is true — for example that every enabled device signed in within 30 days, and which one is the quietest." },
    ],
  },
  {
    build: 32801, date: "2026-10-18", title: "Production is build 327 (v2.0.5)",
    items: [
      { kind: "improved", tool: "General", text: "Production is build 327, ENCA v2.0.5: sign-in through your own registration only. The shared multi-tenant app is gone from enca.limon-it.nl as it is from this channel, the registration must belong to the tenant you sign in to, and the first registration in a tenant comes from the Azure Cloud Shell command on the sign-in card. Everything else queued stays on this channel." },
    ],
  },
  {
    build: 32709, date: "2026-10-18", title: "Sign-in through your own registration only: the shared multi-tenant app is gone",
    items: [
      { kind: "improved", tool: "Sign-in", text: "ENCA signs in only through an app registration in your own tenant. A copy of ENCA ships no login of its own any more: a login is always the client ID of your registration and the tenant it lives in, and the shared endpoints organizations, common and consumers are refused wherever a tenant can be given, with the reason on the sign-in card." },
      { kind: "new", tool: "Sign-in", text: "After sign-in ENCA checks that the registration belongs to the tenant you signed in to, by its owner tenant. A multi-tenant app of another organisation is refused even where your tenant once consented to it: you are signed out and the card names the app and its owner." },
      { kind: "improved", tool: "Sign-in", text: "No registration yet? The sign-in card gives the command for Azure Cloud Shell (PowerShell, no storage account needed). It downloads New-EncaAppRegistration.ps1 from this copy, refuses it unless its SHA-256 is the one this build shipped, and creates a single-tenant registration with you assigned and admin consent granted. A saved login from an older build that lacks a client ID or a tenant is kept but not used until you edit it." },
      { kind: "improved", tool: "Self-hosting", text: "New-EncaAppRegistration.ps1 makes single-tenant registrations only, uses the Cloud Shell session's own sign-in, keeps the redirect URIs a registration already has, and never edits js/authConfig.js. A container given ENCA_CLIENT_ID without ENCA_TENANT_ID, or a shared ENCA_AUTHORITY, refuses to start and says why." },
    ],
  },
  {
    build: 32708, date: "2026-10-18", title: "Global Secure Access: the go-live checks — people or tokens, who is covered, Windows by what landed",
    items: [
      { kind: "fixed", tool: "Global Secure Access", text: "The verdict no longer turns green while people would be locked out. Only a policy that blocks every resource outside the compliant network counts; it reads green only when every link before it is ready — the client on the devices included — and everybody the policy includes gets the Microsoft traffic profile. Otherwise the board says the policy blocks people, not tokens, and names what is missing. A policy that only asks for MFA on the compliant network, or blocks one app, is listed but not counted." },
      { kind: "new", tool: "Global Secure Access", text: "Who must pass against who can. The policy's users are compared with the profile's assignment and with the devices that carry the client: a group in the policy that is not on the profile, All users against a pilot group, or no device with the client is a warning in report-only and red once the policy is on. It shows in step 7 and on the Who Global Secure Access reaches card." },
      { kind: "fixed", tool: "Global Secure Access", text: "Windows is judged by what it reaches and what landed, like macOS: the groups of the remediation (or platform script, or app) are read — Windows devices, and Entra registered ones called out because they carry Private Access only — and its run summary decides. An empty group, or a remediation that never ran on a device, is no longer ready." },
      { kind: "new", tool: "Global Secure Access", text: "Remediations need Windows Enterprise E3/E5, Education A3/A5 or VDA. The licences are read; on Business Premium the fix offers the Windows platform script instead, and a remediation already there says it is not licensed. The fix also reuses the remediation step 6 found — whatever its release — instead of making a second installer, and keeps remediation on for every assignment it has." },
      { kind: "improved", tool: "Global Secure Access", text: "The proof reads non-interactive sign-ins as well — token refresh, where a replayed token shows — and counts a sign-in the policy left alone only because it came through the compliant network as passed. The share is over the sign-ins the policies are about, not the whole tenant." },
      { kind: "improved", tool: "Global Secure Access", text: "Create it in report-only now pre-fills Windows and macOS and the profile's own groups, so the new policy never blocks phones or people the profile does not reach. A tenant without any Intune-managed Mac has macOS out of scope, so step 6 can be ready on Windows alone. The compliant network location is recognised by its fixed id, signalling waits for Entra to make it, and the policy card shows the other apps a policy leaves out." },
      { kind: "improved", tool: "Global Secure Access", text: "Tenant restrictions v2 is optional: folded and marked so, outside the chain and the verdict. Enforce is refused while no tenant is allowed, and partners the tenant itself already allows are named on the card." },
    ],
  },
  {
    build: 32707, date: "2026-10-18", title: "Entra device cleanup — stale devices out in two steps (from TUNO)",
    items: [
      { kind: "new", tool: "Entra device cleanup", text: "New in Workspace 03: stale Entra devices taken out in two deliberate steps — disable after 30 days without contact, delete after 90 and only what is already disabled. Tiles show the estate (active, stale and enabled, disabled and waiting, delete candidates, never seen) and open their tab; tick devices and the bar disables, deletes or re-enables them." },
      { kind: "new", tool: "Entra device cleanup", text: "Every write reads the device again first and reads it back after: a device that signed in since the read is skipped, one somebody re-enabled is never deleted, and a delete must be armed by typing DELETE because the BitLocker recovery keys go with the device. The run ledger shows each device as it lands, and the report writes everything to one Markdown file." },
      { kind: "new", tool: "Entra device cleanup", text: "Writing needs the Device.ReadWrite.All permission, asked for at the click and added to the app registration script, and a directory role that may change devices: Cloud Device Administrator or Intune Administrator. Reading needs nothing new. Ported from TUNO T25." },
    ],
  },
  {
    build: 32706, date: "2026-10-18", title: "Security defaults: the reason a tenant is empty, and the way across to a baseline",
    items: [
      { kind: "new", tool: "Baseline", text: "A tenant on security defaults has no Conditional Access policies, and the Baseline screen used to stop at No policies loaded. The security defaults setting is now read with the policies, and an empty tenant is compared like any other: the whole catalog shows as Missing and Import baseline knows what to import. A card above the table says why the tenant is empty and offers both baselines in three steps — deploy in Report-only (nothing changes for users), read what it would do in Report-only impact, then switch. Without Entra ID P1 the catalog is a preview and deploying is off; with security defaults off and no policies the card says nothing enforces MFA and offers to turn security defaults back on. The Overview shows the same card." },
      { kind: "new", tool: "Baseline", text: "Switch from security defaults. Once the baseline is in, a band lists what security defaults does for the tenant — MFA for every user, MFA for admins on every sign-in, legacy authentication blocked, the device code flow blocked — next to the policy that takes each part over, and the break-glass group, which must exist, have members and be excluded by every policy that goes On. The switch stays off until each is ticked. One run turns security defaults Off and reads it back, turns only the replacing policies On one by one with a read-back, and reads the setting again; the rest of the baseline stays Report-only for the normal rollout. Policies that ask for an authentication strength are flagged first, because the Authenticator app was enough under security defaults. A run in which nothing goes On turns security defaults straight back on." },
      { kind: "new", tool: "Baseline", text: "Back to security defaults stays on the band after a switch: the policies the switch turned On go back to the state they had, and security defaults goes on again. If Entra refuses it, those policies are switched On again at once, so the tenant is never left with neither. Try the whole path without a tenant at ?demo=sd and ?demo=sdro." },
      { kind: "improved", tool: "Import", text: "Land new policies as Off or Report-only. A new policy is still created Off and read back first; only then is the chosen state written. The security defaults card opens the import on Report-only. If Entra refuses the chosen state, the policy stays as created, Off and verified, and the report says so." },
      { kind: "new", tool: "Import", text: "The six 🚨 E-Admins policies (CA1100 to CA1105) are created from ENCA's own copy, read from cloudfellows.dev on 18 October with their groups and the Phishing-resistant MFA + TAP strength — Create the 6 E-Admins policies instead of finding a CloudFellows backup ZIP. A Joey Verlinden import from his repository adds them by itself, ticked, his break-glass group in place of CloudFellows', landing Off." },
    ],
  },
  {
    build: 32705, date: "2026-10-17", title: "Global Secure Access: step 7 always has a next step, and who it reaches is said plainly",
    items: [
      { kind: "improved", tool: "Global Secure Access", text: "Step 7 no longer stops at load Policies first. It says the policies are not read yet, so it cannot tell whether one requires the compliant network, and Read the policies reads them from the tenant and brings you back. When none names the compliant network, Create it in report-only opens the Policy builder pre-filled (block all resources outside the compliant network, the Intune apps left out, report-only); you set the exclusions and save. A report-only policy leads on to the proof." },
      { kind: "improved", tool: "Global Secure Access", text: "The groups card is now Who Global Secure Access reaches, three questions: who gets the Microsoft traffic profile (All users means no group is needed), who must sign in through it (the compliant-network policies), and which devices get the client (the Intune groups per macOS and Windows, with how many managed Macs). One line on top says whether anybody's traffic goes through Global Secure Access yet." },
    ],
  },
  {
    build: 32704, date: "2026-10-17", title: "Global Secure Access: the macOS chain checked by content, reach and landing — with repair",
    items: [
      { kind: "new", tool: "Global Secure Access", text: "Step 6 has a macOS chain table: the install script, system extensions, transparent proxy and client settings, each found by what it contains rather than by its name, compared with Microsoft Learn, checked against the Macs the install script reaches, and with what Intune reports from the devices. The script's group is checked too: how many devices it holds and how many are Macs that Intune manages." },
      { kind: "new", tool: "Global Secure Access", text: "One fix per row. Repair makes the next version with the content corrected, assigns it like the old one, then unassigns the old one and marks it DEPRECATED (nothing is deleted). Assign adds the script's group to a profile that is right but misses those Macs. When another policy already allows system extensions on the Macs, the GSA extensions are added to that policy (a backup is downloaded first) instead of making a second policy that Intune would report as a conflict." },
      { kind: "improved", tool: "Global Secure Access", text: "The macOS install script is the CloudFellows baseline version 1.2: it installs only a package signed by Microsoft, needs macOS 14 or later, waits on a first install until both approvals are on the Mac, and runs weekly to upgrade the client in place." },
      { kind: "fixed", tool: "Global Secure Access", text: "The client settings profile was named with U (user) although it is a device payload on a device group; it is named with D now. A preference domain that ends in .plist is reported — the client reads com.microsoft.globalsecureaccess, so such a profile most likely never applied." },
    ],
  },
  {
    build: 32703, date: "2026-10-17", title: "Global Secure Access: the macOS profiles come with the install script",
    items: [
      { kind: "new", tool: "Global Secure Access", text: "Create macOS script and profiles makes the three profiles the client cannot run without beside the shell script: the system extension policy (settings catalog, both GSA extensions under Microsoft's team id), the transparent proxy profile (Learn's plist) and the client settings (preference file; Pause and Disable shown by default, tick Lock the client down to hide all four buttons). Each is ticked when it is missing or assigned to nobody, one already in Intune is reused and only assigned, and all of them land on the script's device group. Names follow the baseline's convention." },
      { kind: "new", tool: "Global Secure Access", text: "When the script is already there but a profile is missing or unassigned, step 6 offers Create macOS profiles — the same workspace from the profiles' side, the script left as it is. Before, nothing was offered once the script existed." },
      { kind: "fixed", tool: "Global Secure Access", text: "A baseline that pre-approves the GSA extensions in one consolidated System Extensions policy (CloudFellows since 15 October) read as system extensions missing, because only the policy's name was checked. The read now opens the settings of macOS system-extension policies and reports that policy as found, marked as the baseline's." },
    ],
  },
  {
    build: 32702, date: "2026-10-17", title: "Global Secure Access: tenant restrictions v2 — only the tenants you allow on your devices",
    items: [
      { kind: "new", tool: "Global Secure Access", text: "A tenant restrictions card under the board: which other tenants' accounts may be used on devices whose traffic goes through Global Secure Access. Conditional Access cannot see those sign-ins, because they happen in the other tenant, so without it a managed device can carry company data to a personal Microsoft account or a foreign tenant. This tenant's own accounts and its guests are never restricted." },
      { kind: "new", tool: "Global Secure Access", text: "Set up opens a workspace with an allowed list kept in this browser per tenant: look a domain up or import a CSV of domain, tenantId and name. Apply allows those tenants first, then blocks every other tenant, then — only when Enforce is ticked — switches on universal tenant restrictions; a step whose predecessor failed is skipped. Partners that would start being blocked are listed with a tick to keep them. A backup of what the run touches is downloaded first, and Put back undoes it, enforcement off first. Not yet tried on a live tenant." },
    ],
  },
  {
    build: 32701, date: "2026-10-15", title: "Production is build 326 (v2.0.4)",
    items: [
      { kind: "improved", tool: "General", text: "Production is build 326, ENCA v2.0.4: Workspace 03 · Entra Tools with 👥 Groups scoped by workload, 🌐 Global Secure Access, 🛰 Egress & location impact, SMS & voice and memberOf in 03, the Help tools in every workspace and the headers in the colours of the mark. In production 02 · PIM-buddy is listed as beta and cannot be chosen; everything of Workspace 02 stays on this channel." },
    ],
  },
  {
    build: 32617, date: "2026-10-15", title: "PIM documentation: laid out for reading — the contents beside the document, one sheet, a clearer diagram",
    items: [
      { kind: "improved", tool: "PIM documentation", text: "The contents now stay in a rail beside the document and mark the chapter you are reading, so you can jump from chapter 9 to chapter 3 without scrolling back to the top. On a narrow window or a phone the rail folds into a contents bar that stays above the text." },
      { kind: "improved", tool: "PIM documentation", text: "The document is one sheet that opens on the tenant, with the framework, profile, modules and source in a small table, instead of repeating the tool's title. The text keeps to a reading width, each chapter says what it covers under its title and ends on Back to the top and Next, and the tool's own explanation is folded behind About this tool." },
      { kind: "fixed", tool: "PIM documentation", text: "How access flows: the Administrator spans both paths and each arrow leaves it in a straight line with its label above it — active member was printed across its own arrow. The access-group path is dashed, here and in the Markdown file." },
    ],
  },
  {
    build: 32616, date: "2026-10-15", title: "Egress & location impact: IPv4 and IPv6 judged as two paths, IPv6 looked up by prefix",
    items: [
      { kind: "improved", tool: "Egress & location impact", text: "Paste the proxy's IPv4 and IPv6 egress together and every location policy is now judged over each family on its own, because a sign-in reaches Entra over one of them: the table shows Via egress IPv4 and Via egress IPv6, the impact is the worse of the two and says which family when they differ, and the export carries both. A named location that holds only one family no longer makes the list read partly inside." },
      { kind: "improved", tool: "Egress & location impact", text: "Look up in the sign-in log now finds IPv6: an address however it is written, and a range by its prefix, such as the office's IPv6 /64, keeping only the sign-ins inside it. So an office or egress known only by a range gets the country Entra recorded too." },
    ],
  },
  {
    build: 32615, date: "2026-10-14", title: "Designer: explained in three steps, every tier a card in words, the variant beside it",
    items: [
      { kind: "improved", tool: "Designer — a customer's variant", text: "The Designer now explains itself in three steps — start from the framework, change only what differs, use it — and shows every tier as a card in plain words: what it is for, how long activation lasts, what it asks, who approves, how long people stay eligible, and which roles sit in it. Change opens the settings under the card; a changed card is marked and opens by itself. Beside the cards, the variant's differences, whether it is in use, and what would be refused and why." },
    ],
  },
  {
    build: 32614, date: "2026-10-14", title: "Roles & assignments: an error is said on the screen, never a spinner that stays",
    items: [
      { kind: "fixed", tool: "Roles & assignments", text: "When the result of a read could not be built or drawn, the tool threw after the read and left its progress panel up with nothing to say what happened. Now the error is shown in place with what failed, the other tabs and Read again keep working, and the two assignment reads stop at 20,000 instead of growing without end." },
    ],
  },
  {
    build: 32613, date: "2026-10-14", title: "Administrative units in PIM-buddy: the baseline's units first, the tenant's own below",
    items: [
      { kind: "improved", tool: "Administrative units", text: "Opened from Workspace 02, the page now starts with From the PIM baseline: every unit the profile expects — the restricted unit and, with a regions file, each region's Users, Devices and Groups unit — with its kind, why the baseline needs it and its state (present, missing, differs). Then the baseline's units found in the tenant, then Already in this tenant: every other unit, with the inventory, under its own heading." },
      { kind: "fixed", tool: "Workspaces", text: "Help: the workspace switcher bullet still described Workspace 02's header as a lighter green with a lemon line; it now names the three colours from the ENCA mark (build 32610)." },
    ],
  },
  {
    build: 32612, date: "2026-10-14", title: "User or Group analyzer: the PIM-SG groups in scope, and one click in the PIM lens",
    items: [
      { kind: "improved", tool: "User or Group analyzer", text: "Groups in scope has two new choices: only the PIM-SG groups of this tenant's design, or of every design — the same lists PIM groups (T12) shows. Opened from Workspace 02 the sweep starts on them; a PIM-SG group the tenant does not have yet is counted and pointed at Deploy rather than swept." },
      { kind: "fixed", tool: "User or Group analyzer", text: "PIM lens, Who holds what: after the read the lens showed an empty search box and nothing else until a name was typed. It now lists every PIM-SG group that holds a role in the tenant; one click shows that group's roles, scope and end dates." },
    ],
  },
  {
    build: 32611, date: "2026-10-14", title: "PIM groups per baseline design: Small, Large one region, Multi-region",
    items: [
      { kind: "improved", tool: "Conditional Access groups", text: "In the Used by PIM-buddy scope a Design picker sits beside Scope: Small business, Large one region, Large multi-region, or every design, each with its group count. It opens on the tenant's own profile from PIM baseline. The PIM-SG groups of all three designs are looked up in one read, so switching design is instant; the counts, the coverage figure and the chips follow the design, and the header says how many PIM-SG groups in the tenant belong to another design only. Every row carries S, L and M badges for the designs that name it." },
    ],
  },
  {
    build: 32610, date: "2026-10-14", title: "Workspace headers in the colours of the ENCA mark",
    items: [
      { kind: "improved", tool: "Workspaces", text: "The three workspace headers now take their colours from the ENCA mark: 01 Conditional Access the shield's deep green with a gold rule, 02 PIM-buddy the gold ring with green lettering, 03 Entra Tools the beacon green with a pale rule. The navy and cyan of Workspace 03 are gone. The workspace switcher's swatches and the CA / PIM / GSA badges in Conditional Access groups follow the same colours." },
    ],
  },
  {
    build: 32609, date: "2026-10-14", title: "PIM documentation: the handover, generated and readable in PIM-buddy",
    items: [
      { kind: "new", tool: "PIM documentation", text: "A new tool in Workspace 02 (T58): the CloudFellows PIM framework as it applies to this tenant — the profile, the customer's variant, the modules switched on and the regions file folded in — as twelve chapters you tick: the model, tiers and role settings, the groups per persona, approvers and break-glass, the activation guide for administrators, Intune RBAC, Exchange and Purview, Defender XDR and Global Secure Access, regions, restricted units, Conditional Access for PIM, and what is done outside the browser. Readable on the page with a contents list and the diagrams drawn inline, and downloadable as one Markdown file with a contents page and every diagram embedded. Built from the catalog, never typed, so it cannot drift behind a release." },
      { kind: "new", tool: "PIM documentation", text: "As designed, or + as found: the second adds an In this tenant column to the role and group tables from PIM baseline's last read — the verdict and the differences in words — so the handover says what a tenant should have and what it has, in one document." },
    ],
  },
  {
    build: 32608, date: "2026-10-14", title: "PIM baseline: Roles and PIM groups as pages, Select all above the ticks",
    items: [
      { kind: "improved", tool: "PIM baseline", text: "The tool has pages on the tab strip — Roles, PIM groups, Regions, Intune RBAC, Update the catalog, EasyPIM samples — instead of two tables stacked on one page with the other views behind chips. The status chips (All, Differs, Missing, Conflict, Match, Assignments) filter the page you are on and carry that page's counts, so a number on a chip always describes what is on screen." },
      { kind: "new", tool: "PIM baseline", text: "Select all and Deselect all above the ticks of each table. Select all ticks the selectable rows in view — the filter and the find box applied — so Select all on Differs never ticks the missing rows; the button says how many. Match and conflict rows stay unticked. Import N ticked counts the Roles and PIM groups ticks together, and a tick survives switching pages." },
    ],
  },
  {
    build: 32607, date: "2026-10-14", title: "PIM-buddy framework 5.0: role activation first",
    items: [
      { kind: "improved", tool: "PIM baseline", text: "Framework 5.0: every Entra role group has active members and is eligible per role, so a person activates the one role the task needs, in seconds, under that role's own tier. The job groups keep their names as team rosters. SecOps-Direct, Ops-Direct, AppOps-Direct and Collab-Direct are folded into their job group and shown as retired, with the roles they still hold. A group that still holds a role active is reported as the slow path, not as access outside the framework." },
      { kind: "improved", tool: "Deploy — import from the baseline", text: "Group assignments are now eligibilities for every role group. A new 5.0 migration section, off until you tick it, removes an active assignment or a retired group's assignment only when the tenant already shows its replacement, so the migration takes two Previews. Every removal is in the backup and Put back recreates it. Groups are never deleted." },
      { kind: "improved", tool: "PIM report", text: "Two new findings: the slow path (a role group still holding a role active) and retired groups still in the tenant, each with the way out in Deploy. A regional group holding its role active at its unit no longer counts as a match." },
    ],
  },
  {
    build: 32606, date: "2026-10-14", title: "Egress & location impact: passes instead of not applied",
    items: [
      { kind: "improved", tool: "Egress & location impact", text: "Where a policy's location rule does not match, the Today and Via egress columns now say passes — the sign-in gets through that policy — with the reason underneath: the office or egress is trusted, sits in a location the policy excludes, or is not in the policy's locations. The Markdown export uses the same words." },
    ],
  },
  {
    build: 32605, date: "2026-10-14", title: "Global Secure Access: Read the proof shows that it is reading",
    items: [
      { kind: "fixed", tool: "Global Secure Access", text: "Read the proof (7 days) now says Reading… with the number of sign-ins read so far, and the answer shows in the Proof step itself: how many sign-ins were read, how many came through Global Secure Access, and Show per policy. Before, the click seemed to do nothing — the only sign was a line at the very bottom of the page." },
    ],
  },
  {
    build: 32604, date: "2026-10-14", title: "Egress & location impact: an export that fits the page",
    items: [
      { kind: "improved", tool: "Egress & location impact", text: "Export MD no longer turns into a table you scroll sideways. It opens with a narrow verdict table — policy, state, today, via the egress, impact — and then, per policy, who it targets, who is excluded, the target, the location rule and the control. It exports what the table shows: Changes only, All or On only, and says which." },
    ],
  },
  {
    build: 32603, date: "2026-10-14", title: "Policy links in Egress & location impact and Global Secure Access open the policy",
    items: [
      { kind: "fixed", tool: "Egress & location impact", text: "Clicking a policy name in the table opens its policy card again — before, nothing happened." },
      { kind: "fixed", tool: "Global Secure Access", text: "Clicking a policy that names the compliant network opens its policy card — the same dead link as in Egress & location impact." },
    ],
  },
  {
    build: 32602, date: "2026-10-14", title: "What's new, Roadmap and Waiting for production in every workspace",
    items: [
      { kind: "improved", tool: "Workspaces", text: "The ❓ Help tools — What's new, Roadmap, Waiting for production, Permissions in this session and Help — are platform tools: every workspace lists them on its overview and in All tools, and opening one keeps you in the workspace you are in. 03 · Entra Tools did not list them, and opening What's new from 03 switched to 01. Waiting for production still shows only on the beta site signed in to cloudfellows.dev." },
    ],
  },
  {
    build: 32601, date: "2026-10-14", title: "Production is build 325 (v2.0.3)",
    items: [
      { kind: "improved", tool: "General", text: "Production is build 325, ENCA v2.0.3: the 📊 Deployment dashboard, 🌍 Fill from regions and adding several members at once in 👥 Conditional Access groups, who was added to an exclusion group and when, and the 📏 Naming and 📰 Learn changes tabs in 🛡 Checks (queue 282, 294, 311, 317, 319 and 322). R81, R76, R25 and R63 read live · production 325 under Shipped before. This channel moves to cycle 326 (v2.0.4-beta.N)." },
    ],
  },
  {
    build: 32526, date: "2026-10-14", title: "Egress & location impact, and the temporary tools in Workspace 03",
    items: [
      { kind: "new", tool: "Egress & location impact", text: "A temporary tool in Workspace 03 for the question: what happens to Conditional Access when sign-ins leave through a different public IP — a cloud proxy such as Netskope, a new office line, a VPN. Paste the egress IPs; every policy with a location condition is judged today, from the trusted office ranges, and via the egress, side by side: who would be blocked (everyone and break-glass are called out as lockouts), who gets an extra prompt or a session control, which policy loses its protection. The country is looked up in the sign-in log — the country Entra itself recorded for that IP — or picked by hand. If trusted shows what a new trusted named location would fix and what it would not. Findings and a Markdown export for the change record. Reads only." },
      { kind: "improved", tool: "Workspaces", text: "SMS & voice retirement and memberOf retirement moved to Workspace 03 · Entra Tools, under Temporary tools, with Egress & location impact. They are no longer listed in 01; opening one from 01 switches to 03." },
    ],
  },
  {
    build: 32525, date: "2026-10-14", title: "Global Secure Access: no false detect-only warning",
    items: [
      { kind: "fixed", tool: "Global Secure Access", text: "Build 32524 called a Windows remediation detect only when Graph reported remediation off on its assignment. Intune shows remediation on for the same assignment, so that report is not reliable: the warning, the detect only tag and Switch remediation on are gone, and an existing assignment is never rewritten." },
    ],
  },
  {
    build: 32524, date: "2026-10-14", title: "Global Secure Access: one flow, fixes in workspaces below it",
    items: [
      { kind: "improved", tool: "Global Secure Access", text: "The eight cards are now one flow: Licence to Proof in five lanes, the line green up to the step that blocks. Click a step to open it under the flow — what ENCA read, and what you can do. A fix opens as a workspace below that, and several can be open at once, newest first: what it sends (the script as it will be uploaded, or the Graph request), its options, impact and way back, Apply and the log. One applies at a time; the others wait." },
      { kind: "fixed", tool: "Global Secure Access", text: "A Windows remediation assigned with remediation off only detects — devices without the client are reported, never given it. The board now says DETECT ONLY, and Switch remediation on turns it on for the group, leaving the other assignments as they are." },
    ],
  },
  {
    build: 32523, date: "2026-10-14", title: "Global Secure Access: the Intune card",
    items: [
      { kind: "new", tool: "Global Secure Access", text: "A card with every Intune remediation, script, app and macOS profile for the Global Secure Access client: where it is in Intune, whether ENCA made it, and the groups it is assigned to and excluded from. Duplicates and a Windows client deployed two ways are flagged; a missing macOS profile is named." },
    ],
  },
  {
    build: 32522, date: "2026-10-14", title: "Global Secure Access: every policy with the compliant network, on its own card",
    items: [
      { kind: "improved", tool: "Global Secure Access", text: "Policies that name the compliant network is now a full-width card of its own: every loaded policy that names it, with its state, whether the compliant network is excluded or included, the grant, who it covers and the Intune checks. The heading counts how many were found and how many are on, report-only and off." },
      { kind: "fixed", tool: "Global Secure Access", text: "The Policy link said missing when a policy was there but switched off. It now says off, and counts the policies instead of naming the first three." },
    ],
  },
  {
    build: 32521, date: "2026-10-14", title: "Global Secure Access: the ZTNA client app is information, not a warning",
    items: [
      { kind: "improved", tool: "Global Secure Access", text: "A tenant without the ZTNA Policy Service Client app no longer shows Global Secure Access as partly ready. Microsoft does not require the app; the card now mentions it as information and keeps an optional button to add it, for when clients stay Partially Connected." },
    ],
  },
  {
    build: 32520, date: "2026-10-14", title: "Global Secure Access: the Windows client as a remediation",
    items: [
      { kind: "new", tool: "Global Secure Access", text: "Create Windows remediation: an Intune remediation that checks every day (or every hour) whether the Global Secure Access client is installed with the right settings, and installs it from Microsoft when it is not — x64 or ARM64, quietly, never restarting the device. It replaces the one-time Windows script." },
      { kind: "improved", tool: "Global Secure Access", text: "The client link shows the remediation's results: devices without issue, remediated and failing; one that is not assigned to anybody is offered again." },
      { kind: "fixed", tool: "Global Secure Access", text: "The button that creates the ZTNA Policy Service Client had no label." },
    ],
  },
  {
    build: 32519, date: "2026-10-14", title: "Global Secure Access: a successful assign no longer reads as a failure",
    items: [
      { kind: "fixed", tool: "Global Secure Access", text: "Creating the macOS or Windows script said Unexpected end of JSON input although the script was created and assigned — Intune answers an assignment with an empty reply. It now reads as done, and pressing Apply again reuses the script of that name instead of creating a second one; its existing assignments are kept." },
    ],
  },
  {
    build: 32518, date: "2026-10-14", title: "Global Secure Access: lessons from a lab deployment",
    items: [
      { kind: "new", tool: "Global Secure Access", text: "The tenant link checks that the ZTNA Policy Service Client service principal exists — without it the client can stay Partially Connected — and offers to create it." },
      { kind: "improved", tool: "Global Secure Access", text: "The Windows script writes pilot client settings by default (sign-out and Disable Private Access hidden, Disable visible); Lock down hides everything. The macOS script installs only on macOS 14 or later, only a package signed by Microsoft, and warns when the GSA profiles are not on the Mac yet." },
      { kind: "improved", tool: "Global Secure Access", text: "The board says what it cannot see: the profile's device platforms are set in the portal (no devices assigned means no device gets the profile), secure DNS must be off in Edge and Chrome on Windows, and the portal's _GSA_ backing group is marked as not for use in Intune or Conditional Access." },
    ],
  },
  {
    build: 32517, date: "2026-10-14", title: "Global Secure Access: the macOS script in Intune, names as in the baseline",
    items: [
      { kind: "new", tool: "Global Secure Access", text: "Create macOS script: an Intune shell script that installs the Global Secure Access client on Macs (run as root, once, three retries), assigned to a device group — INT-SEC-D-GSA-MAC-M365 by default, made empty when it does not exist." },
      { kind: "improved", tool: "Global Secure Access", text: "Both scripts are named the way the baseline names Intune scripts: Win - PSH - Device Security - D - Install Global Secure Access Client - R26.10 - v1.0 and MACOS - SH - Software Installation - D - Install Global Secure Access Client - R26.10 - v1.0. Release and version can be changed before they are created." },
      { kind: "improved", tool: "Global Secure Access", text: "The client link checks the three macOS profiles the client needs — system extensions, transparent proxy, client settings — and says which is missing or not assigned to anybody." },
    ],
  },
  {
    build: 32516, date: "2026-10-14", title: "Global Secure Access: make stolen tokens useless, the Microsoft traffic profile first",
    items: [
      { kind: "new", tool: "Global Secure Access", text: "A new tool in Workspace 03 · Entra Tools. One board with every link a compliant-network-only Conditional Access policy needs: Entra ID P1 seats, Global Secure Access activated, the Microsoft traffic profile on and assigned, Conditional Access signalling, the compliant network location, the client on Windows and macOS devices, the policies that name the compliant network, and — on request — the last 7 days of sign-ins: how many came through Global Secure Access and how many a report-only policy would block." },
      { kind: "new", tool: "Global Secure Access", text: "Fixes for the links that live in Entra and Intune: activate, enable the profile and its traffic policies, assign a pilot group or all users, enable signalling, create All Compliant Network Locations, and create the Windows platform script that installs and locks down the client on a pilot device group. Each fix says what it changes, who it affects and how to undo it before it runs. macOS gets the shell script as a download; its three profiles stay by hand." },
      { kind: "new", tool: "Global Secure Access", text: "It never switches a policy on and never changes a policy's exclusions. The policy table reports whether the Microsoft Intune and Intune Enrollment apps are out and which admin roles are excluded." },
      { kind: "improved", tool: "Conditional Access groups", text: "Used by GSA is live once Global Secure Access has read: the groups on the Microsoft traffic profile and the groups the compliant-network policies include, with a GSA badge on every row that has one." },
    ],
  },
  {
    build: 32515, date: "2026-10-14", title: "Workspace 03 · Entra Tools, and groups scoped by the workload that uses them",
    items: [
      { kind: "new", tool: "Workspaces", text: "A third workspace, 03 · Entra Tools — the directory objects every workload leans on. It has its own blue header with a cyan rule, opens on its tools overview, and its first tool is Groups (the same tool as Conditional Access groups in 01 and PIM groups in 02). Switch with the chip, the rail caption, ⌘⇧3 or ⌘K; the link ?ws=entra opens it directly." },
      { kind: "improved", tool: "Conditional Access groups", text: "The scope says which workload: Used by CA policies, Used by PIM-buddy and Used by GSA, next to Baseline + templates and All groups. Opened from 01 the tool starts on Used by CA policies, from 02 on Used by PIM-buddy, from 03 on All groups; a scope you pick by hand is kept for that workspace." },
      { kind: "improved", tool: "Conditional Access groups", text: "Used by PIM-buddy is the PIM-SG catalog of the CloudFellows PIM framework in this tenant's profile, present or missing, with the roles each group holds — read with the list. The separate PIM lens panel and its Read the PIM groups button are gone." },
      { kind: "improved", tool: "Conditional Access groups", text: "Every group carries CA, PIM and GSA badges for the workloads that use it, so a group two workloads lean on reads as one whatever the scope." },
      { kind: "fixed", tool: "Conditional Access groups", text: "In 02 the head showed the Conditional Access description and the CA present / not in the baseline counts under the name PIM groups. It now describes the scope it shows." },
    ],
  },
  {
    build: 32514, date: "2026-10-13", title: "Deployment dashboard: reads the tenant only, nothing from Fill from regions",
    items: [
      { kind: "improved", tool: "Deployment dashboard", text: "The dashboard no longer reads anything from 🌍 Fill from regions — not its region list, not its settings, not its rules. The deploy groups are whatever the tenant calls CAD-SEC-U-DG-* (one read) plus the names the active catalog gives them, shown as not in this tenant when they are missing. The two tools are separate: Fill puts people into the groups, the dashboard shows who is in them and who is not." },
      { kind: "improved", tool: "Deployment dashboard", text: "Coverage is two numbers: in a deploy group, or left out of every one. The split by region source, the by-hand route, the rule column on the left-out list and the Fill from regions link under it are gone with the dependency; the left-out list keeps member, UPN and type, and a name still opens 🕵. Not read any more: the extension attributes on every user and the region sources' members, which makes the read shorter on a large tenant." },
    ],
  },
  {
    build: 32513, date: "2026-10-13", title: "Fill deploy groups from regions: how it works, and admin accounts stay in ADM",
    items: [
      { kind: "new", tool: "Conditional Access groups", text: "Fill deploy groups from regions: a How it works panel in Sources and Preview explains the three steps, every rule as a table with your deploy group names, domains and external marker, a worked example, and exactly what Add only, Add + fix and Apply change. A rule that Settings turns off says so." },
      { kind: "fixed", tool: "Conditional Access groups", text: "Fill deploy groups from regions: with Second accounts unticked, an admin account found in a ticked group (often the sa-only Unlicensed group) was treated as having no main account — it went to SA and Add + fix took it out of ADM. Every second account read is now paired with its main account, wherever it was read." },
    ],
  },
  {
    build: 32512, date: "2026-10-13", title: "Fill deploy groups from regions: the Settings line up",
    items: [
      { kind: "fixed", tool: "Conditional Access groups", text: "Fill deploy groups from regions, Settings: inputs in a row started at different heights because a long label wrapped, and the external marker was squeezed until the prefix read Externa. Label, input and hint now share rows, the external marker has a row of its own, and the seven deploy groups sit four and three. The select looks like the inputs, and Second account domains no longer shows a dropdown arrow it never had a list for. Two columns under 900 px wide, one under 560 px." },
    ],
  },
  {
    build: 32511, date: "2026-10-13", title: "Exclusion groups: who was added, when, and what the audit log refused",
    items: [
      { kind: "new", tool: "Conditional Access groups", text: "Members tab: Show when each member was added. One read of the group last 30 days of the audit log, then every direct member says when they were added and by whom (marked app when it was not a person). A member with no add in the window says so, and a truncated read never claims they were added earlier." },
      { kind: "improved", tool: "Changes", text: "Membership changes are read by the two exact activities, Add member to group and Remove member from group, instead of the whole GroupManagement category, which on a real tenant is mostly PIM and self-service noise. Rows are flagged: widens a bypass, by an app, off hours." },
      { kind: "fixed", tool: "Changes", text: "A change the directory refused (adding someone who is already a member returns result failure, DirectoryValueExistsException) used to read as the person gaining whatever the group grants. It now says it was refused and is not counted as an add or as a person who moved." },
      { kind: "improved", tool: "Conditional Access groups", text: "History reads the newest 999 events instead of 50, says refused for a change the directory did not apply, and marks apps." },
    ],
  },
  {
    build: 32510, date: "2026-10-13", title: "Framework 4.1: Exchange and Purview covered, the workload roles, Global Secure Access, the script where no API exists",
    items: [
      { kind: "new", tool: "Deploy", text: "Where no API exists, the script. Graph lists the Exchange and Purview role groups and the roles each holds, but never their members, and a role-assignable group is not a principal that provider resolves (checked on cloudfellows.dev, 13 Oct). So the Preview now carries ⬇ Script per workload: Exchange PowerShell for the PIM-SG-EXO groups (Add-RoleGroupMember with the group ids), Security and Compliance PowerShell for the new PIM-SG-PUR groups, and the scoped role assignments for the regional PIM-SG-EXO-*-REG groups. Each script carries display names and object ids only, performs the bindings and writes an outcome file; 📂 Import outcome reads it back and lists every binding as added, already there or failed. The By hand lines name no repository script any more." },
      { kind: "new", tool: "Deploy", text: "A Purview groups section: PIM-SG-PUR-InfoProtection, -Records, -eDiscovery (under the Tier 0 gate), -InsiderRisk and -CommCompliance (with approval) and their membership policies; small gets InfoProtection and eDiscovery, the large profiles all five." },
      { kind: "improved", tool: "PIM baseline", text: "Catalog 4.1 (13 Oct 2026, the decisions of 12 Oct): twenty workload roles with template ids read from cloudfellows.dev the same day — the Teams roles on a new PIM-SG-M365-Teams job group (often an outside partner), the three backup administrators on PIM-SG-M365-Backup-Direct with approval, Billing on PIM-SG-M365-Billing, Domain Name Administrator and the two Attribute administrators at Tier 0, Printer, AI Administrator and Reader, Fabric (PIM-SG-M365-Data-Direct in the large one-region profile), Dynamics 365, and Global Secure Access in every design (the administrator at Tier 0 on SecOps-Direct, the Log Reader on the SecOps job). The region template adds PIM-SG-EXO-Recipients-REG and -HelpDesk-REG, scoped to the region unit. The naming rule accepts PUR, SPO, FAB and PP." },
      { kind: "fixed", tool: "PIM baseline", text: "The multi-region profile lists its groups explicitly and Azure is out of it (groups: null had meant every group, Azure included); its size line says central IT then regional IT, no local IT. The Intune first-line groups say INT-ROLE-HelpDesk instead of the retired Help Desk Operator. The Tier 0 notes say what each profile does with approval instead of pointing at 1.3. The Directory Readers note no longer promises a carrier that does not exist. The group table names the Purview role group a PIM-SG-PUR group is for." },
    ],
  },
  {
    build: 32509, date: "2026-10-12", title: "Fill from regions: your own region list, imported from CSV",
    items: [
      { kind: "improved", tool: "Conditional Access groups", text: "🌍 Fill from regions has nothing about one customer built in any more. The region list is a CSV you import once per tenant — region, group, label, ticked, mode; the group by name, object id or a name ending in * — and it is checked against the tenant before it is saved: found with its member count, 0 members, not in this tenant, a duplicate, a name two groups carry, or a deploy group named as its own source. ⬇ Download template gives a sample." },
      { kind: "improved", tool: "Conditional Access groups", text: "Where it is kept: in this browser, per tenant, with the file name and the date. ⬇ Export CSV gives the list back, ⬆ Replace imports a new one, Clear removes it. Another browser or machine imports it once." },
      { kind: "improved", tool: "Conditional Access groups", text: "⚙ Settings, kept the same way: the main account domain (the tenant's default domain unless you set one), the second account domains (none turns the ADM, SA-for-second-accounts and DevOps rules off), which extensionAttribute marks an external user and what it starts with, an optional prefix that also lists the tenant's other groups unticked, and the name of each of the seven deploy groups — with whether it is there." },
      { kind: "improved", tool: "Deployment dashboard", text: "The region sources are the groups on the tenant's 🌍 region list, and the deploy group names follow its settings." },
    ],
  },
  {
    build: 32508, date: "2026-10-12", title: "PIM report: a holder's groups, and a pill that stays on one line",
    items: [
      { kind: "improved", tool: "PIM report", text: "🚪 Outside PIM: every account that holds a role has ▸ Groups. It opens the PIM groups she is in — active or eligible member, and what each group gives — and, on request, the other groups she belongs to with the path that put her there (SG-Team → CAB-SEC-U-CA200-Exclusion, nested, 2 levels). Groups that a loaded CA policy includes or excludes are listed with the count; the rest are counted, not listed." },
      { kind: "fixed", tool: "PIM report", text: "The break-glass tag broke over two lines in a column with no width. It sits in its own Tags column now and a tag never wraps at its hyphen — the tags in 🎖 Roles follow the same rule." },
      { kind: "fixed", tool: "PIM report", text: "Signing in to another tenant, or signing out, did not clear Deploy, the PIM lenses and Azure RBAC since 32507: the reset stopped at the PIM report, which had no reset of its own. It has one now." },
    ],
  },
  {
    build: 32507, date: "2026-10-12", title: "PIM report: roles vs groups and settings on one page",
    items: [
      { kind: "new", tool: "PIM report", text: "A new tool in Workspace 02, T55. One read gives the PIM situation of the tenant: which roles each PIM-SG group holds and how (active on the job path, eligible on the direct path), the member policy of every group and the policy of every role against the CloudFellows PIM framework, who is in the groups and who approves, and every account or app that holds a role outside the framework groups. Findings are ordered by risk and each says the impact, the way back and which tool fixes it. The roles × groups matrix marks every link the catalog expects, every extra one, the wrong type and the missing ones. It reuses the reads of PIM baseline and Roles and assignments and reads the members of the other groups itself. Read-only." },
      { kind: "new", tool: "PIM report", text: "Markdown export as ONE file with the diagram of the two paths embedded, so the report keeps its picture when it is moved, mailed or opened in VS Code; CSV export of the matrix, one line per role link." },
    ],
  },
  {
    build: 32506, date: "2026-10-12", title: "Deploy: Cloud PC role assignments for Windows 365",
    items: [
      { kind: "new", tool: "Deploy", text: "With the Windows 365 module ticked and a Windows 365 licence on the tenant, Deploy reads the Cloud PC roles (their own RBAC provider) and plans Cloud PC Reader and Cloud PC Administrator for the Windows 365 access groups, for the whole tenant. Existing assignments are skipped. It asks RoleManagement.ReadWrite.CloudPC once. Without a licence, consent or a successful read the assignments stay under By hand, as before." },
    ],
  },
  {
    build: 32505, date: "2026-10-12", title: "Deployment dashboard: the rollout as a picture, with who is left out",
    items: [
      { kind: "new", tool: "Deployment dashboard", text: "A new tool, T54, the TUNO T28 rollout dashboard carried over to Conditional Access. Every ENABLED user in the tenant against the CAD-SEC-U-DG-* deploy groups: how many are in a deploy group and how many are LEFT OUT — split into read from a region source but placed by no rule (🌍 Fill's to-do) and in no region source at all, the half nobody could see before. Disabled accounts are counted apart, never as left out." },
      { kind: "new", tool: "Deployment dashboard", text: "Four charts over a group-by-group table: route in (direct, nested through a region group, by hand), the policies on the deploy groups by state, and the exclusions as a PIE — the members an exclusion takes back out of a policy on their group, by what: BreakGlass, a CA*-Exclusion group, another group, a direct user, a directory role. A person counts once, by her first route; an Off policy's exclusions are not a hole. A chip narrows the page to one group." },
      { kind: "new", tool: "Deployment dashboard", text: "Go-live readiness per group, behind a button: 🌊 Who is the wave run for every deploy group that has a report-only policy on it — locked out, prompted, unchanged, silent — folded to one verdict per group. The users, groups and exclusions come back in seconds; the sign-in read is the slow one, so the page never waits for it." },
      { kind: "new", tool: "Deployment dashboard", text: "The left-out list is the one list the page makes itself: each user with the region source that holds her, the 🌍 rule that would place her and why she is not placed. Every other count is a drill-through — a member or excluded count opens 🌊 with the group picked and the filter pre-set, a name opens 🕵, a group name opens its row in 👥 CA groups — because the per-member answer already has a home. Export HTML gives the whole page as one self-contained file for people without ENCA; Export CSV one row per group and per left-out user." },
    ],
  },
  {
    build: 32504, date: "2026-10-12", title: "Deploy: Windows 365 and Remote Help modules, and a first line without Elevation",
    items: [
      { kind: "new", tool: "Deploy", text: "Three optional modules in Pick, off until ticked: Remote Help (view screen, full control, Elevation), Remote Help unattended (Windows remote sign-in, Android) and Windows 365 (Reader and Operator groups, the Windows 365 Administrator group). Each is its own section; ticking a module ticks it. Elevation and unattended access need approval where an approver group with two people exists (Small: justification only). Large and multi-region profiles get them; multi-region regional IT gets view and full control scoped to its region." },
      { kind: "new", tool: "Deploy", text: "What is offered follows the tenant licences: in the Small profile Remote Help with Microsoft 365 E3/E5 or Business Premium with the Defender suite; Windows 365 only with a Windows 365 licence. A tenant without a Remote Help entitlement still can prepare the groups and roles and is told so." },
      { kind: "improved", tool: "Intune RBAC", text: "The first line is a custom role, INT-ROLE-HelpDesk: everything the built-in Help Desk Operator does except Remote Help Elevation and Android unattended control, which the built-in role handed out without approval. An assignment that still holds the built-in role shows as a difference to fix by hand, because Intune cannot change an assignment's role and Deploy never deletes." },
      { kind: "improved", tool: "PIM baseline", text: "The group table, comparison and exports follow the modules switched on for the tenant." },
    ],
  },
  {
    build: 32503, date: "2026-10-09", title: "CA groups: add several members at once",
    items: [
      { kind: "improved", tool: "CA groups", text: "The Add a member box in a group's drawer takes a list: separate users with ; , or a new line, paste a column from Excel, or paste an Outlook To line. The button says how many it will add, and every user gets a line of its own — added, already a member, or not found — so one bad entry does not stop the others; what did not go in stays in the box to fix and retry. Remove still asks for one user at a time." },
      { kind: "fixed", tool: "CA groups", text: "A member you just added shows under the direct members straight away; on a group whose nesting was read, she was listed nowhere until the re-read caught up." },
    ],
  },
  {
    build: 32502, date: "2026-10-09", title: "Fill from regions: no pilot country",
    items: [
      { kind: "improved", tool: "CA groups", text: "🌍 Fill from regions no longer marks Belgium as the pilot. Belgium is an ordinary Euro country, and the Pilot only (Belgium) preset is gone — Tick offers The region list and None. To try one country first, press None and tick that country; None still leaves out the tenant-wide guests and second accounts." },
    ],
  },
  {
    build: 32501, date: "2026-10-06", title: "Production is build 324 (v2.0.2)",
    items: [
      { kind: "improved", tool: "General", text: "Production is build 324, ENCA v2.0.2: the CAE & tokens tab in 🛡 Checks, the Workload identities tab in 🚦 Sign-in log, the vs. sign-ins view in 🌐 Locations, break-glass accounts and scoped unit roles in 🔒 Protect exclusions, and the Passkeys fix for Phishing-resistant MFA + TAP — the Workspace 01 order, queue 292, 293, 295, 296, 297, 300 and 316. 294 Naming and 282 Learn changes stay on this channel, and nothing of Workspace 02 went. R21, R19 and R46 are live." },
    ],
  },
  {
    build: 32439, date: "2026-10-05", title: "Waiting for production: its own tool, one order per workspace",
    items: [
      { kind: "improved", tool: "Help", text: "🚚 Waiting for production is its own tool in the Help group, beside What's new and Roadmap, instead of a section at the bottom of Help. It shows only on the beta site and only when the signed-in tenant is cloudfellows.dev. A self-hosted or forked copy of a beta build no longer shows it, and neither does the demo." },
      { kind: "improved", tool: "Help", text: "The promotion order is made for one workspace at a time: 01 Conditional Access, 02 PIM-buddy or Platform. Only that workspace's items, plus the platform items both need, can be ticked and exported. Opened from 02 it starts on PIM-buddy's order." },
      { kind: "new", tool: "Help", text: "An order check runs on every tick. It blocks the export when an item needs one from the other workspace, lists the files the other workspace also changes (port those by marker), the tools both change, and the files never to port. The exported file names its workspace, carries a fingerprint, lists the other workspace's items it leaves out, and ends with the checks to run on main after the port." },
      { kind: "improved", tool: "CIS Benchmark", text: "The CIS tab and the new tool use one test for the publisher's own tenant: the organisation's verified domains. A cloudfellows.dev administrator invited into another tenant no longer sees either there." },
    ],
  },
  {
    build: 32438, date: "2026-10-05", title: "Deploy — no change for activation rules in another order",
    items: [
      { kind: "fixed", tool: "Deploy", text: "Deploy no longer plans a change when a role or group asks for the same activation requirements in a different order (MFA and justification against justification and MFA). On cloudfellows.dev that was 9 of the 245 operations in one Preview, among them the GlobalAdmin and Ops membership policies." },
    ],
  },
  {
    build: 32437, date: "2026-10-05", title: "PIM framework 3.0 — the scripts follow",
    items: [
      { kind: "fixed", tool: "PIM baseline", text: "The PowerShell scripts for the baseline tenant understand job groups: New-PimBaseline.ps1 makes a job group active in its roles when the file says Active, and New-PimRegions.ps1 makes the regional desk and Ops groups active at their own units instead of eligible. Both report a 2.x eligibility left on a job group, and leave a role out with a clear message when its policy still requires an end date on active assignments." },
      { kind: "fixed", tool: "Help", text: "The time shown under the version on the sign-in screen is the time this build was made again; 32436 still showed the time of the build before it." },
    ],
  },
  {
    build: 32436, date: "2026-10-05", title: "PIM framework 3.0 — one activation per job",
    items: [
      { kind: "new", tool: "PIM baseline", text: "The CloudFellows PIM framework is 3.0. Most admin work now runs through job groups: people are eligible members, the group holds every role of the job permanently, and one activation of four hours gives the whole job. Tier 0 and the Exchange, SharePoint and Purview roles stay per role on direct groups (people active members, the group eligible for each role), because Microsoft documents that activation through a group can take hours to reach those portals." },
      { kind: "new", tool: "PIM baseline", text: "New groups: SecOps-Direct, Ops-Direct, AppOps-Direct and Collab-Direct for the per-role path, and Exchange RBAC access groups PIM-SG-EXO-Recipients, -HelpDesk, -Hygiene and -Reader, each meant for one Exchange role group. The regional Helpdesk and Ops groups are job groups that hold their roles at the region's own units." },
      { kind: "improved", tool: "PIM baseline", text: "The comparison checks each group the way it is meant to work: a job group must hold its roles active, a direct group must be eligible. A job group that is still eligible for a role from 2.x is reported, and a job group holding its roles is no longer counted as permanent access outside the framework. The EasyPIM files carry the new shape." },
      { kind: "improved", tool: "Deploy", text: "Deploy makes job groups active in their roles once each role allows it, and keeps direct groups eligible. For every existing job group it warns that active members would hold the roles standing, so make them eligible first. A new section creates the Exchange RBAC groups; adding them to their Exchange role groups is listed under By hand." },
    ],
  },
  {
    build: 32435, date: "2026-10-05", title: "Administrative units — regular units too",
    items: [
      { kind: "new", tool: "Administrative units", text: "Restricted AUs is now Administrative units, and covers every unit in the tenant, restricted and regular. ▶ Check every unit reads each unit's members and who holds a role at its scope, active and eligible, and shows them in one table: kind, membership (assigned, dynamic users or dynamic devices, with the rule and whether it is processing), members, roles and findings. Filter by Restricted, Regular or With findings; a unit's name opens its card with the roles and findings above the members." },
      { kind: "new", tool: "Administrative units", text: "What it finds: a group your Conditional Access policies exclude or include, sitting in a regular unit where Groups Administrator or User Administrator is scoped, so its holders can take people out of those policies (high; medium when no such role is scoped there yet). Also a role held directly and permanently at a unit's scope, two regional desks on the same people, a paused rule, a role on an empty unit, a unit nothing uses and a restricted unit nobody can manage. A role-assignable group, or a group that is also in a restricted unit, is not reported: no role scoped to a regular unit can change it." },
      { kind: "new", tool: "Administrative units", text: "Move to a restricted unit, on a Conditional Access group finding: the group goes into its persona vault, or the restricted unit you pick, after a confirmation that says what changes and how to put it back. Microsoft 365 and mail-enabled groups cannot go into a restricted unit, and the finding says so instead." },
      { kind: "improved", tool: "Administrative units", text: "In 02 PIM-buddy the inventory reuses the PIM baseline read and adds two checks: a role at a unit's scope held by anything but a PIM-SG group, and, with a regions file loaded, units that differ from what the file builds or are missing. Without Entra ID P2 the tool reads active roles only and says so. Export MD starts with the inventory." },
    ],
  },
  {
    build: 32434, date: "2026-10-02", title: "Defender XDR access groups — the Entra side of the PIM framework",
    items: [
      { kind: "new", tool: "PIM baseline", text: "The CloudFellows PIM framework is 2.2: the five Defender XDR roles of the framework document — Administrator, Operator T3, T2, T1 and Reader — now have their groups in the catalog, PIM-SG-XDR-Admin, -Operator-T3, -Operator-T2, -Operator-T1 and -Reader. They work like the Intune access groups: members are ELIGIBLE and activate the group for a shift (eight hours, MFA and justification); the Admin group, which can hand out the other four in Defender, activates for two hours with authentication context c1 and approval (the new membership template GroupJITTier0). Small business keeps Admin, Operator-T3 and Reader; the large profiles keep all five, the multi-region profile centrally. The group row names the portal role and its scope, Carries reads Defender XDR, assigned in the portal, and an Entra role found on one of these groups is a finding." },
      { kind: "improved", tool: "PIM baseline", text: "The Defender XDR roles themselves, their permissions, the assignments that name the groups and the data sources are made in the Defender portal and stay yours: nothing here reads or writes the portal. The EasyPIM samples carry the groups as eligible Assignments.Groups and say so; Purview RBAC stays outside the framework. Both PimBuddy Word documents were reviewed for 2.2 and the documentation contract refreshed." },
      { kind: "new", tool: "Deploy", text: "Pick has a section of its own, Defender XDR groups: the PIM-SG-XDR-* groups (role-assignable, private, created empty) and their membership policies, on by default, one tick. By hand then lists the portal work — the roles with the document's permission sets and one assignment each at scope All naming its group, then unified RBAC activated per workload — and reminds you that the XDR groups' members are eligible, like the Intune groups." },
    ],
  },
  {
    build: 32433, date: "2026-09-30", title: "Build check no longer blocks on the PimBuddy documents",
    items: [
      { kind: "fixed", tool: "PIM baseline", text: "The automated check on the PimBuddy Word documents now asks for a new review only when the PIM model changes, not on every new build. Build 32432 failed the build pipeline for that reason alone, so its container image was not published." },
    ],
  },
  {
    build: 32432, date: "2026-09-30", title: "Fill the deploy groups from the region groups",
    items: [
      { kind: "new", tool: "Conditional Access groups", text: "New Fill from regions button: tick regions and countries, read their users, and see per deploy group who is added and who is taken out, and why, before anything is written. Second accounts with a main account go to ADM, without one to SA; users without an Intune licence to SA; guests to GUESTUSERS; External in extensionAttribute10 to EXT; everybody else to INT; all of them to GLO; the main account of a second account to DevOps. Add and fix is the default and only touches users read from the ticked groups. JSON backup, typed domain, run ledger, read-back and Undo this run. Beta." },
    ],
  },
  {
    build: 32431, date: "2026-09-29", title: "PimBuddy baseline and documentation alignment",
    items: [
      { kind: "fixed", tool: "Deploy", text: "An unknown approver count no longer enables approval. Readiness requires at least two users in an existing approver group. Blocked plans cannot be applied, including through the shared runner." },
      { kind: "fixed", tool: "PIM baseline", text: "Descriptions now match the model mappings, activation alerts, standing Intune reader exception, optional executive unit and browser deployment scope. Baseline settings and assignments are unchanged." },
      { kind: "improved", tool: "Help", text: "The baseline reference and administrator handover are aligned with build 32431. The complete Deploy my model experience remains a target; people, context enforcement, reviews and Azure provisioning still have separate steps." }
    ]
  },
  {
    build: 32430, date: "2026-09-28", title: "👥 PIM groups and a logo-green header in Workspace 02",
    items: [
      { kind: "improved", tool: "Conditional Access groups", text: "In 02 PIM-buddy the tool is called PIM groups: on its home card, in the tool library, on its tab and in its head. In 01 it keeps its name, Conditional Access groups. Switching workspace with the tool open renames the tab and head on the spot." },
      { kind: "improved", tool: "Help", text: "The 02 PIM-buddy header is no longer navy. It is the green of the ENCA shield with a lemon line underneath; 01 keeps its darker green without the line." }
    ]
  },
  {
    build: 32429, date: "2026-09-28", title: "🚀 Deploy — safer before its first real run",
    items: [
      { kind: "fixed", tool: "Deploy", text: "A plan runs once. After a run, or while one is running, typing the domain again no longer arms Apply, and the finished plan cannot be reopened from the steps: a second import is a new Preview from a new read. Running the same plan twice would have made every new group and unit a second time." },
      { kind: "fixed", tool: "Deploy", text: "Approval is only switched on with an approver group that can approve today — it already exists and has at least two members. An approver group made in the same run starts empty, and approval on Global Administrator with nobody to approve would have locked everybody but the break-glass accounts out. The Preview says which roles wait for their approvers." },
      { kind: "fixed", tool: "Deploy", text: "The domain you type to apply, and the domain alert addresses are held to, are now the tenant's own default domain. An MSP or guest admin used to be asked for their own home domain in every customer." },
      { kind: "fixed", tool: "Deploy", text: "When a role's settings fail to change, its eligibilities are left out of that run instead of being granted under the old, weaker settings. An eligibility never asks for longer than the maximum this same run sets. A context no switched-on Conditional Access policy enforces is named in the Preview." },
      { kind: "fixed", tool: "Deploy", text: "The backup now also holds the membership policies changed at run time, and ↩ Put back reads each rule just before writing it back, so it has a backup of its own. A backup that does not say which tenant it is of is refused." },
      { kind: "fixed", tool: "Restricted AUs", text: "The PIM lens never offers to scope the desk on a unit that is not restricted or exists twice." },
      { kind: "fixed", tool: "Intune RBAC", text: "The Reader-All assignment Deploy makes carries every scope tag the tenant has, the Default tag included, so readers see everything and the verify step reads Match." },
    ],
  },
  {
    build: 32428, date: "2026-09-28", title: "PIM lenses on Checks, CA groups, Changes, Sign-in log and User or Group analyzer; Azure RBAC in Roles & assignments",
    items: [
      { kind: "new", tool: "Checks", text: "Opened from 02 PIM-buddy, Checks shows the PIM checks above its own tabs: permanent Global Administrators outside the framework, how many people can become Global Administrator, Tier 0 activation without the authentication context or approval, roles held directly instead of through a PIM-SG group, eligibility that never ends, standing Intune roles, PIM objects in restricted units, and whether a Conditional Access policy really enforces the context. Each check passes, fails or says it was not read, with a button to the tool that fixes it." },
      { kind: "new", tool: "Conditional Access groups", text: "In 02, a PIM groups panel lists every role-assignable group with the roles it holds and its active and eligible members." },
      { kind: "new", tool: "Changes", text: "In 02, a PIM changes panel shows the last 30 days of PIM events from the audit log: role settings changed, assignments made or removed, activations." },
      { kind: "new", tool: "Sign-in log", text: "In 02, an Activations & approvals panel lists every role activation request, why it was asked for, and whether it was granted, is waiting for approval, was denied or failed." },
      { kind: "new", tool: "User or Group analyzer", text: "In 02, Who holds what shows one person or group's roles — directly or through which group, where and until when — and the Conditional Access policies that gate a Tier 0 activation." },
      { kind: "new", tool: "Roles & assignments", text: "A new Azure RBAC tab reads PIM for Azure resources on every management group and subscription you can see: who is eligible or active for which Azure role, whether the framework's PIM-SG-AZ groups hold theirs, and who holds Owner or User Access Administrator permanently and directly." },
    ],
  },
  {
    build: 32427, date: "2026-09-28", title: "🧬 PIM baseline — 🧱 update the catalog from cloudfellows.dev",
    items: [
      { kind: "new", tool: "PIM baseline", text: "On the baseline tenant, 🧱 Update the catalog lists every PIM setting the portal holds differently from the CloudFellows PIM framework and says where it belongs in the catalog: the tier's template when every role of that tier agrees, the profile's template when the profile already sets that value, or the role's own exception when only some roles do. When a tier is set several different ways, it says so instead of guessing." },
      { kind: "new", tool: "PIM baseline", text: "Download the catalog file with the ticked values changed and the revision date set to today. Nothing else in the file moves, so the change shows exactly what the portal said and can be taken into the framework as it is. The revision is also available as a data file and as a note." },
    ],
  },
  {
    build: 32426, date: "2026-09-28", title: "🧾 Designer — a customer's variant of the PIM framework",
    items: [
      { kind: "new", tool: "Designer", text: "When a customer needs the CloudFellows PIM framework a little different, the new Designer in 02 PIM-buddy holds exactly those differences as a variant: a tier's settings (how long an activation lasts, what it asks for, approval and by whom, how long eligibility and active assignments may last, the alerts), a role moved to another tier, their own alert mailbox, authentication context and approver groups. Tiers are changed as tiers, never role by role." },
      { kind: "new", tool: "Designer", text: "Combinations Entra refuses are stopped before they reach a tenant — MFA on activation together with an authentication context, approval with no approver group — and a Tier 0 made weaker gets a warning. Switch the variant on for the tenant and PIM baseline compares against it, Roles & assignments shows its tiers and Deploy imports it. It stays in this browser for the tenant and can be downloaded and loaded into the next one." },
    ],
  },
  {
    build: 32425, date: "2026-09-28", title: "🚀 Deploy — import the PIM framework from the browser, no script",
    items: [
      { kind: "new", tool: "Deploy", text: "Onboarding a tenant onto the CloudFellows PIM framework now happens in the browser, signed in as the tenant's own admin. Pick what to take from the baseline in the tenant's profile — PIM-SG groups, approver groups, role settings, the groups' eligibilities, membership policies, the restricted unit, every region of your regions file, Intune RBAC — each with the number of changes it would make." },
      { kind: "new", tool: "Deploy", text: "Preview lists every operation in the order it runs, what changes for people, how to put it back and what cannot be undone. Type the tenant's domain to apply; one permission prompt covers the run and the run ledger shows each step, waiting and trying again when Entra has not caught up with a group it just made. Afterwards the tool reads the tenant again and shows what now matches." },
      { kind: "new", tool: "Deploy", text: "Nothing is ever removed. A name that exists twice, or a group that should be role-assignable and is not, stops what depends on it; approval is only switched on with an approver group that exists or is made in the same run; eligibilities never ask for longer than the role allows; people are never added for you. Every rule changed is kept as it was: download the backup after the run, and ↩ Put back writes those rules back." },
      { kind: "improved", tool: "PIM baseline", text: "The toolbar leads to Deploy: 🚀 Import ticked takes the rows you ticked (on 🗺 Regions, the regions) into it. The delta and regions files for the scripts are gone from the toolbar; the whole framework as an EasyPIM file stays under ⋯ EasyPIM file for customers who run PIM as code." },
    ],
  },
  {
    build: 32424, date: "2026-09-28", title: "🎖 Roles & assignments — who holds what, people through groups included",
    items: [
      { kind: "new", tool: "Roles & assignments", text: "A new tool in 02 PIM-buddy lists every Entra role anybody holds, and for each assignment who holds it, how (eligible, active for good or until a date, or activated right now), where (the whole tenant or one administrative unit) and until when. A group that holds a role is opened up: its active and eligible members appear as rows through that group, so you can see in people who is able to become Global Administrator." },
      { kind: "new", tool: "Roles & assignments", text: "Each role shows its tier from the CloudFellows PIM framework, when it was last activated and by whom, and what is wrong with it: permanent active assignments outside the framework (break-glass accounts excepted), people eligible directly instead of through a PIM-SG group, and eligibilities that never end where the tier allows one year. Separate tabs list who holds what per person, what is scoped to a unit and what ends within 30 days. CSV and Markdown exports." },
      { kind: "fixed", tool: "Restricted AUs", text: "After applying a fix in the PIM lens, the tool no longer pulls you back to Restricted AUs when you have already moved to another tool; it re-reads only when you are still there." },
      { kind: "fixed", tool: "PIM baseline", text: "The find box in the PIM baseline toolbar is drawn like every other tool's search box." },
    ],
  },
  {
    build: 32423, date: "2026-09-28", title: "📱 Intune RBAC — the framework's Intune side, read",
    items: [
      { kind: "new", tool: "Intune RBAC", text: "A new tool in 02 PIM-buddy reads Intune's role-based access and matches it against the CloudFellows PIM framework: every role assignment the profile and your regions file expect — its role, the access groups that hold it, the users and devices it reaches and its scope tags — the scope tags and the group each is automatically assigned from, and the regional custom role INT-ROLE-Regional-Ops permission by permission, with the ones it lacks named." },
      { kind: "new", tool: "Intune RBAC", text: "Every other Intune assignment is listed too. Your own assignments are yours, but when one is held by a group that is not a PIM-SG-INT access group, its members hold that Intune role all the time instead of activating it, and the row says so." },
      { kind: "improved", tool: "PIM baseline", text: "Once Intune RBAC has been read, 🗺 Regions shows each region's scope tag and Intune assignments as Match, Differs or Missing instead of Not read." },
    ],
  },
  {
    build: 32422, date: "2026-09-28", title: "🛡 Restricted AUs — the PIM lens in Workspace 02",
    items: [
      { kind: "new", tool: "Restricted AUs", text: "Opened from 02 PIM-buddy, Restricted AUs shows the framework's view: the restricted unit the profile expects (AU-RM-Executives in Large · one region), whether it exists and is really restricted, and whether the named desk is scoped on it — Helpdesk, Password and Authentication Administrator for the VIP service desk, User Administrator for Identity — eligible at the unit, not tenant-wide." },
      { kind: "new", tool: "Restricted AUs", text: "It also looks inside every restricted unit for what must never be there: a PIM-SG group, any role-assignable group, an adm- account or a person who holds an Entra role. In a restricted unit a role-assignable group can no longer have its members changed, and PIM, access reviews and lifecycle workflows stop working. Tick a row to take that member out; nothing is ticked for you." },
      { kind: "new", tool: "Restricted AUs", text: "Every fix is previewed first: the operations in order, what changes for people, how to put it back and what cannot be undone. You type the tenant's domain to apply, one permission prompt covers the run, and the run ledger shows each step. Workspace 01 keeps the Conditional Access view of the tool unchanged." },
    ],
  },
  {
    build: 32421, date: "2026-09-28", title: "🧬 PIM baseline 0.3.5 — the regional Intune role's permission list matches what Intune has",
    items: [
      { kind: "fixed", tool: "PIM baseline", text: "Five of the 32 permissions in the regional Intune role's template were not names Intune knows, so -FixIntuneRoles stopped on cloudfellows.dev before changing anything. One (Mobile apps: View reports) does not exist and is gone. The other four are now written as the Intune admin center names them, such as Enrollment programs: Read device, and the script looks up the tenant's own identifier for each. If one still cannot be found, the script stops and lists what the tenant has for that area, so the template can be corrected." },
    ],
  },
  {
    build: 32420, date: "2026-09-28", title: "🧬 PIM baseline 0.3.4 — the regional Intune role gets its permissions",
    items: [
      { kind: "fixed", tool: "PIM baseline", text: "On cloudfellows.dev the custom Intune role INT-ROLE-Regional-Ops had none of its 32 permissions: an early version of the regions script created it empty. New-PimRegions.ps1 now reads the role itself before it compares, says how many permissions are missing, and with the new -FixIntuneRoles adds them. It never removes a permission, keeps any extra one, and writes the old list to the backup file first." },
    ],
  },
  {
    build: 32419, date: "2026-09-28", title: "🧬 PIM baseline 0.3.3 — the region's Intune scope tag is assigned to its device group again",
    items: [
      { kind: "fixed", tool: "PIM baseline", text: "New-PimRegions.ps1 stopped on cloudfellows.dev when it assigned the new scope tag INT-TAG-EU-NL to its device group: Intune refused the kind of target the script sent (the one Microsoft's reference shows) and accepts only a plain group target. The script now sends that, and keeps any other group already on the tag. Plan and apply again: the rest of EU-NL and all of EU-DE follow." },
    ],
  },
  {
    build: 32418, date: "2026-09-28", title: "🧬 PIM baseline 0.3.2 — the scripts wait for Entra to replicate a group they just made",
    items: [
      { kind: "fixed", tool: "PIM baseline", text: "New-PimRegions.ps1 stopped on cloudfellows.dev right after making the EU-NL units and groups: the first eligibility, asked for less than a second after its group was created, came back not found. When a write that names a new group or unit comes back not found, the scripts now wait and try the same call again, for up to two minutes, before they stop. The same applies to New-PimBaseline.ps1. Plan and apply again: what the first run made is found and left alone." },
    ],
  },
  {
    build: 32417, date: "2026-09-28", title: "🧬 PIM baseline 0.3.1 — Entra roles found by template id, so a renamed role no longer stops the plan",
    items: [
      { kind: "fixed", tool: "PIM baseline", text: "New-PimBaseline.ps1 stopped on cloudfellows.dev with role Microsoft Entra Joined Device Local Administrator does not exist in the tenant, although the portal lists it: Graph still carries the role's former name there. The scripts now find the framework's roles by their built-in template id, which a rename never changes, and say which name the tenant uses. Nothing had been written; run the plan again." },
      { kind: "improved", tool: "PIM baseline", text: "The compare recognises a renamed built-in role the same way instead of calling it Missing, and notes the tenant's name. The resolved config for EasyPIM, which looks roles up by name, carries the names the tenant uses; a custom role wearing a built-in role's name is never used." },
    ],
  },
  {
    build: 32416, date: "2026-09-25", title: "🧬 PIM baseline 0.3 — the review fixed, framework 2.1, EasyPIM samples, scripts on Connect-Customer",
    items: [
      { kind: "improved", tool: "PIM baseline", text: "Framework 2.1 settles the activation model: people are ACTIVE members of a persona group for at most a year and the group is ELIGIBLE for its roles, so one activation, under the role's own tier — Tier 0 keeps authentication context c1 and approval. Intune roles go to separate access groups (PIM-SG-INT-*) whose members are ELIGIBLE, because Intune has no PIM of its own. No PIM-SG group or adm- account goes into a restricted management unit any more; break-glass accounts are protected by object id, never by name." },
      { kind: "fixed", tool: "PIM baseline", text: "The compare no longer passes what it did not see: a group whose settings were not read is Not read, groups and assignments are matched by object id at tenant scope, a scoped copy or an extra role is a finding, two groups with one name are a Conflict, alert addresses are compared in full, and a rule the tenant lacks reads as absent. A malformed regions file gives errors instead of breaking, every field is validated before it can reach a membership rule, and a tenant switch or sign-out clears the regions rows and the ticks." },
      { kind: "new", tool: "PIM baseline", text: "📄 EasyPIM samples: one commented EasyPIM Orchestrator config per scenario — small business, large with one region, large with several regions — to copy and edit, every value to change marked EDIT, with the steps to plan and apply it. The same files are in tools/pim/samples. The Large · one region profile is new." },
      { kind: "improved", tool: "PIM baseline", text: "The tools/pim scripts use the Connect-Customer.ps1 Graph connection (-Customer KEY), check the tenant against Customers.json and name the -AddGraphScopes line when a permission is missing. They only read and write a plan file; -Apply -PlanFile runs exactly that plan after checking nothing changed, with a typed confirmation and a backup. Find-PimDuplicates.ps1 is new: it shows what uses each copy of a doubled group and deletes only the copies nothing uses. Twenty-four tests run the scripts against a fake Graph, six of them reproducing what a second review of the scripts found (a tenant check that could be skipped, a plan file edited after approval, a change during the confirmation prompt, tag targets of another shape, duplicates Intune or an approval rule still uses)." },
    ],
  },
  {
    build: 32415, date: "2026-09-25", title: "🧬 PIM baseline — duplicate PIM-SG groups: found, explained, merged",
    items: [
      { kind: "fixed", tool: "PIM baseline", text: "New-PimBaseline.ps1 stopped on cloudfellows.dev with More than one group is called PIM-SG-AZ-Connectivity-Contributor. The cause was the script's own lookup: it asked Graph with ConsistencyLevel eventual, which serves the read from the search index, and a rerun straight after the first run did not see the groups it had just made — so it made them again. Both scripts now look names up with standard queries, served from the directory itself, and send that header only where a count asks for it." },
      { kind: "new", tool: "PIM baseline", text: "A Duplicate PIM-SG names step in New-PimBaseline.ps1 lists every name that exists more than once — id, created, members, owners, eligible and active roles, role-assignable — and stops. -MergeDuplicates keeps the oldest of each name, deletes the newer copies that carry nothing (recycle bin, 30 days) and leaves a copy that carries members, owners or a role alone, naming it. New-PimRegions.ps1 refuses to run over duplicates and points at that switch." },
    ],
  },
  {
    build: 32414, date: "2026-09-25", title: "🧬 PIM baseline reads a real tenant",
    items: [
      { kind: "fixed", tool: "PIM baseline", text: "The first read of a real tenant (cloudfellows.dev) stopped at the first request: Could not find a property named isPrivileged on type unifiedRoleDefinition. The roles read asked v1.0 for a field only beta carries; the demo fakes the field, so every walk since 32408 passed. The field was never used and is gone from the select, and the two schedule-instance reads expand the principal without a nested select (the documented shape) so they cannot fail the same way — the read now runs through roles, role settings, assignments, groups, units and group settings." },
    ],
  },
  {
    build: 32413, date: "2026-09-25", title: "🧬 PIM baseline 0.2 — profiles, and regions from a file",
    items: [
      { kind: "new", tool: "PIM baseline", text: "The framework is applied at a size. A Profile picker in the toolbar (remembered) chooses Small business — four persona groups (GlobalAdmin carrying Global, Privileged Role and Privileged Authentication Administrator; SecOps; Ops, which carries the Helpdesk and AppOps roles too; SecOpsReader), approval only on the GlobalAdmin group where two admins can always give it, Tier 0 roles on justification, context c1 and an alert, Tier 1 and 2 alerting on critical events only, Global Administrator at two hours, three Azure groups (Tenant-Owner, Sub-Owner, Sub-Contributor) — or Large · multi-region: the whole group set at the centre plus regions, and the restricted management unit AU-RM-Admins for every adm- account and PIM-SG group. Compare, Delta config and Baseline config all follow the profile. Large · one region is designed and follows." },
      { kind: "new", tool: "PIM baseline", text: "🗺 Regions (multi-region profile): regions are never in the catalog — only a template is. Load the customer's regions.csv (code, name, attribute, value, devicePrefix, autopilotTag, itLead, approvers, timezone; JSON accepted; the example and a template are one click; the rows stay in this browser per tenant) and every row (REG = its code) becomes AU-REG-Users and -Devices (dynamic on the row's attribute, one object type each), AU-REG-Groups (assigned), PIM-SG-REG-Helpdesk and -Ops (role-assignable, GroupTier2) and the plain -Approvers group, eight eligibilities scoped to the region's units — Helpdesk, Password, Authentication and License Administrator for the first line on users; User Administrator on users, Groups and Teams Administrator on groups, Cloud Device Administrator on devices for the second line, only roles Entra can scope to a unit — plus the Intune scope groups INT-SG-USR/DEV-REG-All, the tag INT-TAG-REG and the assignments INT-RBAC-HelpDesk/Ops-REG. Each object is compared with the tenant: unit present with the expected rule, group present and role-assignable, each scoped eligibility present (one held at tenant scope is called out as wider than the region); Intune is not read yet (T53). The read now also takes the administrative units (AdministrativeUnit.Read.All, on demand) and the PIM-SG / INT-SG groups that are not role-assignable." },
      { kind: "new", tool: "PIM baseline", text: "⬇ Regions file writes the ticked regions with the template and the custom Intune role for tools/pim/New-PimRegions.ps1 (new): per row the three units, the persona and approver groups (approvers from the row), the PIM-for-Groups settings on Member (GroupTier2, rule by rule through Graph), the scoped eligibilities for a year, the Intune scope groups, scope tag (auto-assigned from the device group), the custom role INT-ROLE-Regional-Ops (actions the tenant does not know are left out and named) and the two role assignments; at the centre AU-RM-Admins as a restricted management unit, with -RmauMembers filling it. WhatIf by default, -Apply to create, -Only for one region, -FixRules to rewrite a differing rule, -SkipIntune; nothing is ever deleted. tools/pim/regions.csv carries the two demo regions of cloudfellows.dev, EU-NL and EU-DE; pim-baseline.json now carries every profile's groups so each has a real reference there; pim-baseline.small.json and .multi.json per profile." },
      { kind: "improved", tool: "PIM baseline", text: "New-PimBaseline.ps1 -SkipOrchestrator stops after the groups, the protected list and the resolved file — for the baseline tenant, where the role settings are set in the PIM portal and EasyPIM is not used." },
    ],
  },
  {
    build: 32412, date: "2026-09-25", title: "🧬 PIM baseline — the names start with the solution: PIM-SG-",
    items: [
      { kind: "improved", tool: "PIM baseline", text: "The framework's naming convention is solution first: PIM-SG-M365-Ops, PIM-SG-AZ-Platform-Owner, PIM-SG-Approvers — the way AU-… names an administrative unit and INT-… an Intune object. The catalog, the demo, the exports, the Help and the script all say PIM-SG- now; the first cut of 2.0 said SG-PIM-. New-PimBaseline.ps1 renames groups that still carry the old prefix in place before it does anything else (-RenameLegacyPrefix, default SG-PIM-; same object, same members, same role-assignability), so cloudfellows.dev's 21 groups follow the convention on the next run." },
    ],
  },
  {
    build: 32411, date: "2026-09-25", title: "🔑 Passkeys counts Phishing-resistant MFA + TAP as requiring a passkey",
    items: [
      { kind: "fixed", tool: "Checks", text: "A policy granting Phishing-resistant MFA + TAP — the usual strength for admins — now counts as requiring a passkey. It was left out because a Temporary Access Pass is not phishing-resistant, so the tab said no policy requires a passkey. A TAP is issued per person and expires: it gets someone in to register their first passkey, it does not replace it. The findings say a TAP is accepted, and a new note appears when the strength accepts a TAP but the Temporary Access Pass method is off." },
      { kind: "improved", tool: "Checks", text: "A requiring policy whose target resources are None applies to no sign-in. It is now listed with its own note instead of being counted, so the tab no longer reports gaps — or coverage — for a policy that asks nothing of anyone." },
    ],
  },
  {
    build: 32410, date: "2026-09-25", title: "🧬 PIM baseline — first run on cloudfellows.dev",
    items: [
      { kind: "fixed", tool: "PIM baseline", text: "New-PimBaseline.ps1 stopped at Resolving names with Cannot resolve <id of …> on its first run in cloudfellows.dev, after creating all 21 SG-PIM groups: the config's own comment line mentions the phrase <id of …> and the scan took the ellipsis for a name. The notes are dropped before the scan and before the resolved file is written, and a placeholder must start with a letter or digit. Rerun the same command; the groups now resolve instead of being created again." },
      { kind: "improved", tool: "PIM baseline", text: "The break-glass pattern also matches names starting with BGA (the cloudfellows.dev emergency account is BGA CF DEV), in the script and in the catalog, so the tool marks it protected and the script lists it under break-glass as well as under standing Global Administrators." },
    ],
  },
  {
    build: 32409, date: "2026-09-25", title: "🧬 PIM baseline — the account that builds the baseline tenant is protected",
    items: [
      { kind: "improved", tool: "PIM baseline", text: "tools/pim/New-PimBaseline.ps1 now also puts every user who holds Global Administrator as a standing assignment (permanent or time-bound active, not an activation, not through a group) on the ProtectedUsers list, beside the break-glass accounts — in cloudfellows.dev that is the account you build with, so no orchestrator run, initial included, ever touches it. Each protected account is printed; -ProtectGlobalAdmins:$false keeps a customer tenant's standing Global Administrators out of the list when they are exactly what the framework should remove." },
    ],
  },
  {
    build: 32408, date: "2026-09-24", title: "🧬 PIM baseline — the CloudFellows PIM framework against this tenant",
    items: [
      { kind: "new", tool: "PIM baseline", text: "Workspace 02's first tool, T48. The reference is a tenant: the CloudFellows PIM framework is created and tested in cloudfellows.dev and its snapshot is the catalog — release 2.0, the Dovilo PIM framework v1.3 with SG-PIM names (SG-PIM-M365-Ops, SG-PIM-M365-SecOps, SG-PIM-AZ-Platform-Owner …), four tiers of PIM settings instead of a row per role, authentication context c1 on Tier 0 instead of require Conditional Access, Privileged Role and Privileged Authentication Administrator moved to Tier 0, eligibility that expires after a year. Press Read this tenant's PIM and every role's settings — activation duration, what activation asks for, authentication context, approval and approvers, permanent limits, alerts — are matched against it, with the tenant's value → the framework's on each row." },
      { kind: "new", tool: "PIM baseline", text: "PIM groups are matched as a model, never by members: present under the exact name, role-assignable, carrying the roles the framework says, activating under their tier's settings. Findings on a role's row name a permanent active assignment the framework forbids (break-glass and the Global Administrator group are protected and not counted) and a persona group the role should be eligible through but is not. Role-assignable groups the framework does not know are listed, not judged." },
      { kind: "new", tool: "PIM baseline", text: "Delta config writes the ticked rows as an EasyPIM.Orchestrator file; Baseline config writes the whole framework — which is how the baseline is created in cloudfellows.dev. Both open as a report with the command to run; tools/pim/New-PimBaseline.ps1 creates the missing SG-PIM groups, resolves names to ids and runs Invoke-EasyPIMOrchestrator with -WhatIf first. Read-only: nothing here writes to the tenant." },
      { kind: "improved", tool: "Help", text: "Workspace 02's Baseline shortcut and card are live; the tool library counts 11 tools." },
    ],
  },
  {
    build: 32407, date: "2026-09-24", title: "🧭 Two workspaces — 01 Conditional Access, 02 PIM-buddy",
    items: [
      { kind: "new", tool: "Help", text: "ENCA is now two workspaces on one shell. The chip beside the ENCA wordmark says which side you are on: 01 · Conditional Access, every tool as before, or 02 · PIM-buddy, everything privileged access. Press the chip, the 01 ⇄ caption at the foot of the rail, ⌘⇧1 / ⌘⇧2, or ⌘K → Switch to, to change sides. The header turns navy on 02 so a screenshot always says where it was taken." },
      { kind: "new", tool: "Help", text: "Each side has its own rail, home page and tool library. 02 offers the PIM baseline (coming in the next build), then the tools that carry over — CA groups as the PIM groups, User or Group analyzer as who holds what, Sign-in log, Changes, Checks and Restricted AUs — each the same screen as on 01, marked PIM lens · roadmap until its PIM-only catalogue and Help text exist. A tool you open on one side keeps its tab, hidden while you are on the other and back when you return. The link ?ws=pim opens 02 directly; the last side you used is remembered in this browser." },
    ],
  },
  {
    build: 32406, date: "2026-09-24", title: "🤖 Workload identities — do the service-principal policies ever fire?",
    items: [
      { kind: "new", tool: "Sign-in log", text: "A new Workload identities tab in 🚦 Sign-in log holds the policies that target service principals against the service principal and managed identity sign-ins. Per principal: what kind it is (single-tenant app registered here, multi-tenant app, managed identity, Microsoft app), its sign-ins, how many came from outside every named location, which policies reach it, and a verdict — blocked, reachable but not targeted, report-only only, covered, or cannot be targeted. Per policy: who it names, who of them signs in, how often it blocked and, for a report-only policy, what it would have blocked." },
      { kind: "new", tool: "Sign-in log", text: "Its own source switch. The Entra log (default) names the policy on every sign-in, so blocks are attributed and report-only policies are forecast. Defender hunting reads 30 days of EntraIdSpnSignInEvents in one summarised query, but that table has no Conditional Access columns: a block is only error 53003, without a policy name. Microsoft apps are hidden unless you tick Show Microsoft apps. The tab says what Microsoft does not enforce: managed identities, Microsoft and multi-tenant apps cannot be targeted, and a service principal reached through a group is not enforced. Read-only; Export MD writes it all." },
    ],
  },
  {
    build: 32405, date: "2026-09-24", title: "🌐 Named locations against the sign-in log",
    items: [
      { kind: "new", tool: "Policy building blocks", text: "🌐 Locations has a third view, vs. sign-ins, beside Cards and Table. It holds every named location against 1, 7 or 30 days of the sign-in window the sign-in tools already share (same source, same cap, a window already read is reused): how many sign-ins and users each location matched and when it was last seen. It flags trusted ranges nobody signs in from any more (High when a policy relies on them), locations policies name that no sign-in came from, and locations that are seen but used by no policy. A country location with no sign-ins is noted as expected for blocked countries, not flagged." },
      { kind: "new", tool: "Policy building blocks", text: "Below the table: the countries sign-ins came from that no country location names, with sign-in and user counts. A sign-in counts for a location when Entra's own record names it or when its IP (IPv4 or IPv6) falls in a range or its country is on the list; a capped window says so. Export MD in the view writes it all. Read-only." },
    ],
  },
  {
    build: 32404, date: "2026-09-24", title: "🎫 CAE and token protection, per persona",
    items: [
      { kind: "new", tool: "Checks", text: "A new CAE & tokens tab in 🛡 Checks lays out the two newer session controls per persona: which personas have token protection On or only in report-only, which resources and platforms each policy names, and which policies switch continuous access evaluation off or make it strict. A second table lists every resource that supports token protection — Exchange, SharePoint and Teams on Windows, macOS and iOS; Azure Virtual Desktop, Windows 365 and Windows Cloud Login on Windows; Azure Resource Manager as a browser preview — with the personas protected on each." },
      { kind: "new", tool: "Checks", text: "Findings: no token protection for the Admins persona, token protection only in report-only, strict location enforcement where the persona has no location-based policy (it changes nothing), live strict enforcement, and a supported resource no policy includes. Per-policy mistakes stay in 📘 Microsoft Learn, where they have a Fix; this tab counts them per policy and points there instead of raising them twice. Reads nothing; Export MD writes the whole view." },
    ],
  },
  {
    build: 32403, date: "2026-09-24", title: "📏 Naming — the CA-number convention, checked",
    items: [
      { kind: "new", tool: "Checks", text: "A new Naming tab in 🛡 Checks checks the CA-number convention every ENCA tool groups by, over the policies already loaded: policies with no number (with the next free number in the persona the name reads), one number carried by two policies whose names differ beyond the version, numbers outside every persona range, names that say one persona while the number sits in another, and — where the baseline names persona groups — a policy that includes another persona's group. Version pairs stay 🧹 Housekeeping's and same-name pairs 👯 Duplicates'. The free numbers inside each range are listed, folded, as information. Nothing is read or written; Export MD writes the findings." },
      { kind: "improved", tool: "Roadmap", text: "R25 Naming-convention linter moves to In beta today. R20 Cross-tenant access settings is closed as delivered by R65, the Cross-tenant tab of 🛡 Checks, in production since 323 — it sits under Shipped before with its reference kept." },
    ],
  },
  {
    build: 32402, date: "2026-09-24", title: "🔒 Break-glass accounts in the restricted unit, and who can manage the units",
    items: [
      { kind: "improved", tool: "Protect exclusions", text: "The break-glass group's ACCOUNTS are now a third lock. A group in a restricted unit guards who is in it, not the accounts — a tenant-wide User, Authentication or Privileged Authentication Administrator could still change their methods, disable or delete them. Under the break-glass row each account shows its shape (cloud-only, onmicrosoft.com, enabled), its Global Administrator assignment and the unit it sits in, and an open account can be ticked into the group's unit, read back afterwards." },
      { kind: "improved", tool: "Protect exclusions", text: "Before an account goes in you confirm what it costs: a Global Administrator inside a restricted unit can have its password and methods reset by nobody, so recovery is the other break-glass account taking it out of the unit, fixing it and putting it back. An account left in the unit after it left the group is shown, with a take-out tick that is never ticked for you." },
      { kind: "new", tool: "Protect exclusions", text: "Who can manage the units: every restricted unit is checked for a role scoped to it — Groups Administrator where it holds groups, User Administrator where it holds users — and reads correct, role missing, nobody or empty unit. Read PIM adds the eligible assignments." },
      { kind: "improved", tool: "MS Learn", text: "A break-glass band above the findings says when break-glass accounts sit outside the restricted unit, or the unit lacks its scoped roles, and opens Protect exclusions to fix it." },
    ],
  },
  {
    build: 32401, date: "2026-09-24", title: "Production is build 323 (v2.0.1)",
    items: [
      { kind: "improved", tool: "General", text: "Production is build 323, ENCA v2.0.1: Identity Secure Score, Cross-tenant access and Passkeys as tabs of 🛡 Checks, 🧰 Fix on Microsoft Learn findings, the catalog revised 23 September, resizable columns and the full-width Policies list, the redesigned mark and the self-hosting fixes went live. 📰 Learn changes stays on this channel for now. This channel moves to the next cycle and reads v2.0.2-beta.N." },
    ],
  },
  {
    build: 32318, date: "2026-09-24", title: "Waiting for production ends with the newest work",
    items: [
      { kind: "improved", tool: "Help", text: "The Waiting for production list puts each batch where its NEWEST item is, so the latest work is at the bottom instead of folded into a batch near the top — 290 Cross-tenant and 291 Passkeys sat under Checks next to 280 and looked missing. By number gives the old order back; the choice is remembered in this browser." },
      { kind: "improved", tool: "Help", text: "Items added since your last visit carry a NEW tag, their batch row says how many and opens by itself, and mark all seen clears them. On a first visit only items built in the last three days are marked." },
    ],
  },
  {
    build: 32317, date: "2026-09-24", title: "🔑 Passkeys in Checks — required, and actually set up",
    items: [
      { kind: "new", tool: "Checks", text: "A new Passkeys tab in 🛡 Checks starts from the policies that REQUIRE a passkey — an authentication strength that allows only phishing-resistant methods, a passkey among them — and asks the Passkey (FIDO2) method whether the people they reach can get one: the method on, those people targeted, none of them in an excluded group, self-service setup on, and a passkey profile that lets through a key the strength accepts. Gaps are counted in people, by group membership and active role holders." },
      { kind: "new", tool: "Checks", text: "Warnings for key restrictions without attestation, an allow list with nothing on it, a policy on registering security info that demands a passkey while Temporary Access Pass is off, and a tenant not yet opted in to passkey profiles. The method’s current settings are shown as the portal lays them out, and the whole report exports as Markdown." },
      { kind: "new", tool: "Checks", text: "✎ Configure changes the method: enabled or disabled, self-service setup, which groups are included with which passkey profiles, exclusions, and the profiles themselves — device-bound or synced, attestation, allow or block lists with Microsoft Authenticator, Windows Hello and YubiKey presets. Before Save it shows the diff, what STOPS working for keys already registered, and which blocking findings the save clears. A ✎ button on a finding opens Configure with that fix already made, and ↩ Restore puts the settings as read before the last save back into Configure." },
    ],
  },
  {
    build: 32316, date: "2026-09-24", title: "🤝 Cross-tenant access in Checks",
    items: [
      { kind: "new", tool: "Checks", text: "A new Cross-tenant tab in 🛡 Checks reviews who other Entra tenants can send in and whose MFA and device claims you trust: the default policy, every partner entry, cross-tenant sync, automatic invitation redemption, service-provider entries and partner entries that override nothing — graded High, Medium and Info. The checks come from Charlie Delmotte's open-source m365-security-toolkit." },
      { kind: "new", tool: "Checks", text: "Each trust is followed into your policies: the default and every partner show which enabled and report-only policies their trusted MFA or device claims satisfy, and trusting MFA or devices from every tenant is High only when an enabled policy relies on it today." },
      { kind: "new", tool: "Checks", text: "Optional: check that every partner tenant still exists (Microsoft's public sign-in endpoint, no permission needed) and look up partner names (one extra read-only permission, asked once). Export as Markdown or CSV. Nothing is changed in the tenant." },
    ],
  },
  {
    build: 32315, date: "2026-09-24", title: "MS Learn guest findings and the guest matrix agree",
    items: [
      { kind: "fixed", tool: "MS Learn", text: "A policy with an authentication strength that reaches Other external users no longer reports them as High, blocks them. A strength applies only to Entra-authenticated externals, so those users are missed by it, not blocked: the matrix shows n/a and the finding about the strength not reaching every external user covers them." },
      { kind: "fixed", tool: "MS Learn", text: "With B2B direct connect blocked inbound, the guest matrix no longer shows the MFA cell for direct connect users as needing trust: no direct connect user can arrive, so it shows n/a with that reason, as the findings already did." },
    ],
  },
  {
    build: 32314, date: "2026-09-24", title: "Self-hosting: pinned installs, updated and rolled back on purpose",
    items: [
      { kind: "improved", tool: "Self-hosting", text: "SELF-HOSTING.md has a new section for copies other people rely on: run a pinned image digest instead of a tag, write down what you run now, find the digest of the build you want, deploy it on Docker, compose or Azure Container Apps, check it, and roll back with the digest you wrote down." },
      { kind: "new", tool: "Self-hosting", text: "selfhost/resolve-digest.sh turns a tag such as ghcr.io/nurejev/enca:latest into the pinned image reference to deploy. It only asks the registry; it changes nothing." },
      { kind: "improved", tool: "Self-hosting", text: "The update notice on a self-hosted copy now also covers an instance pinned to a digest, where a restart keeps the same build: it shows how to find the new digest and deploy it." },
    ],
  },
  {
    build: 32313, date: "2026-09-24", title: "A branded look in dark mode no longer keeps ENCA's green edges",
    items: [
      { kind: "fixed", tool: "Self-hosting", text: "Under a custom branding in dark mode, a few neutral colours stayed ENCA green because a branding file rarely names them: chip borders, the switch track, not-applicable and faint text, and ghost borders. They are now mixed from the branding's own colours, so a blue brand stays blue throughout. A branding that sets one of them itself still wins, ENCA's own look is unchanged, and meaning colours (green for protected, red for a problem) stay as they are." },
    ],
  },
  {
    build: 32312, date: "2026-09-24", title: "The policy list uses the whole width, and every table column can be resized",
    items: [
      { kind: "new", tool: "Workspaces", text: "Every data table in ENCA now has a grip on the right edge of each column header: drag it to make the column wider or narrower, double-click it to fit the column to its widest entry. Widths are remembered per table in this browser, and ↺ in the last header of a resized table puts the tool's own layout back. Matrix grids keep their narrow columns." },
      { kind: "improved", tool: "Policies", text: "🗂 The list view uses the whole width: the policy name gets the largest column and stays on one line instead of wrapping over three, State and Modified are only as wide as their values, and Users no longer takes a third of the table. Hover a name, a user list, the resources or the grant for the full text; a narrow window scrolls the table sideways." },
    ],
  },
  {
    build: 32311, date: "2026-09-24", title: "📰 Learn changes explains itself — and runs once a week",
    items: [
      { kind: "improved", tool: "Checks", text: "The Learn changes tab now says how it works: a card with the three steps (read the change, decide with one button, hand the work order to Claude), when to do it, and what each answer leads to. A status bar shows how many items are left to decide, how many you decided but have not handed over, and the Make work order button." },
      { kind: "improved", tool: "Checks", text: "Every section says what it is and whether it needs an answer or is only for reading, and every item asks its question in words — Is the check still right? Should ENCA do something with this page? — above buttons that say what they mean: Still correct, The check needs a change, Make it a new check, Add to an existing check, Already covered, Not relevant." },
      { kind: "improved", tool: "Checks", text: "Microsoft Learn is now read once a week (Mondays) instead of every night, so the GitHub issue and the tab change at most once a week." },
    ],
  },
  {
    build: 32310, date: "2026-09-24", title: "A branded self-hosted copy no longer flashes Limon-IT on a hard refresh",
    items: [
      { kind: "fixed", tool: "Self-hosting", text: "On a self-hosted copy with its own branding, a hard refresh showed the right logo but the name Limon-IT beside it for a moment, and sometimes the Limon-IT look, until the branding file had been read again. The app now starts from the branding the container wrote into the page (or this browser's copy of it), so the first paint is already the deployment's own name, logo and colours, and the name, footer and sign-in text stay hidden until they are right. The branding file is still read on every load, so a change to it shows without a restart, and a branding that has been removed also disappears on that same load." },
    ],
  },
  {
    build: 32309, date: "2026-09-23", title: "Identity Secure Score: one failing read no longer fails both",
    items: [
      { kind: "fixed", tool: "Checks", text: "Reading the Identity Secure Score could fail as a whole when Microsoft's score history answered 'please try again after some time'. The score history and the recommendations are now read separately and retried a few times when Microsoft asks to try again. If the history still does not answer, the recommendations are shown and the score is added up from them, marked ≈, without the trend." },
    ],
  },
  {
    build: 32308, date: "2026-09-23", title: "🏅 Identity Secure Score on the home page and in Checks",
    items: [
      { kind: "new", tool: "Checks", text: "A new Identity score tab in 🛡 Checks reads Microsoft Entra's Identity Secure Score: the percentage, the points behind it, the change over the last 30 days and the daily trend, and every recommendation with its status and the points still open. Open one for Microsoft's reasoning, value, user impact and steps." },
      { kind: "new", tool: "Checks", text: "For each recommendation Conditional Access answers — MFA for admin roles, blocking legacy authentication, sign-in risk, user risk, insider risk, MFA for everyone — ENCA shows the policy in this tenant that does it and whether it is On, report-only, built but Off, or missing. So you can see which points are one switch away." },
      { kind: "new", tool: "Overview", text: "The home page shows the Identity Secure Score beside the policy counts, and a Microsoft recommends section with the open recommendations, Conditional Access first. Before it has been read, both offer to read it. It only reads: it needs a reader role such as Security Reader or Global Reader, and admin consent once for reading recommendations." },
    ],
  },
  {
    build: 32307, date: "2026-09-23", title: "The groups actions bar follows your branding",
    items: [
      { kind: "fixed", tool: "Conditional Access groups", text: "The actions bar at the bottom of the groups list, and the same bar in Protect exclusions, stayed ENCA green in the dark theme whatever branding the site carries. It now takes the brand's own colours in both themes, and the hint next to the group name is readable on it." },
    ],
  },
  {
    build: 32306, date: "2026-09-23", title: "📰 Learn changes: what Microsoft changed on Learn, every night",
    items: [
      { kind: "new", tool: "Checks", text: "The Microsoft Learn tab has a third tab, 📰 Learn changes. Every night ENCA reads Microsoft's own documentation repository for Conditional Access and lists what changed: new pages, changed pages with a link to exactly what changed, and the Conditional Access entries of the Entra what's-new page. It needs no scan and reads nothing from your tenant." },
      { kind: "new", tool: "Checks", text: "Each Microsoft Learn check now knows when its page was last read. When Microsoft changes that page afterwards, the check is flagged: a ⚠ count on the tab, ⚠ Learn changed on the finding, and a line at the top of the finding with a link to the change, so advice that may be out of date says so." },
      { kind: "new", tool: "Checks", text: "Decide each item where you see it: re-verified or the check needs a change for a check's page; new check, extends a check, already covered or not for ENCA for the rest. 📋 Work order turns your decisions into a work order to hand over, and once they are recorded they stop showing up." },
      { kind: "new", tool: "Checks", text: "GitHub tells you too: one issue in the ENCA repository lists what is still undecided. It is updated every night, gets a comment only when something new turns up, and closes by itself when everything is decided." },
    ],
  },
  {
    build: 32305, date: "2026-09-23", title: "Baseline catalog: the shared devices out of seven more policies",
    items: [
      { kind: "improved", tool: "Baseline", text: "🧱 Seven policies taken into the CloudFellows catalog, the first round trip from 🧰 Fix: CA005, CA006, CA009, CA011, CA012, CA013 and CA017 now exclude CAB-SEC-U-TeamsSharedDevices, because app-enforced restrictions, app protection, a never-persistent browser, the insider-risk blocks and terms of use are controls a Teams Rooms or shared-device account cannot meet. Each moves one version up; nothing else in them changed." },
    ],
  },
  {
    build: 32304, date: "2026-09-23", title: "🧰 Fix shows its progress the way every other write does",
    items: [
      { kind: "improved", tool: "Checks", text: "Applying Microsoft Learn fixes now runs in the same progress list as importing, the group tools and Housekeeping: every policy is listed before the first write, each row turns done, failed or partly done where it stands with the reason beside it, the header counts, and Stop after this one leaves the rest untouched. A clean run closes and opens the report; if anything failed the list stays open so you can read it." },
    ],
  },
  {
    build: 32303, date: "2026-09-23", title: "Fix a Microsoft Learn finding where you see it, and hand it straight to the catalog",
    items: [
      { kind: "new", tool: "Checks", text: "In the baseline tenant, every Microsoft Learn finding that has a fix now carries 🧰 Fix on the finding itself, the shared-device matrix has one button for all its blocked cells, and 🧰 Fix all sits in the toolbar. You see the list of changes first. Each policy is changed in place — the same policy, the same state, only the fix and the version in its name — and nothing is deleted. The report afterwards keeps every changed part as it was, so you can put it back." },
      { kind: "improved", tool: "Checks", text: "Shared devices: where a policy is the devices' own (it includes the shared-device group and nobody else), the Fix now takes the controls they cannot meet out of it, instead of offering nothing. It never removes a condition, and it leaves compliant device alone and says so." },
      { kind: "new", tool: "Checks", text: "A finding with no mechanical fix can be accepted with a reason. It folds into an Accepted list under the findings and comes back by itself when other policies start to match." },
      { kind: "new", tool: "Baseline", text: "Policies changed by 🧰 Fix are marked ready for the catalog. 🧱 Update the catalog opens with them ticked, each saying which check it answers, and the generated catalog source carries the checks, their Microsoft Learn pages and the changes as its revision note." },
      { kind: "improved", tool: "Roadmap", text: "Everything live is under Shipped before now, newest first, so Now no longer repeats what has already been delivered. New on the roadmap: R62, from finding to catalog." },
    ],
  },
  {
    build: 32302, date: "2026-09-23", title: "A redesigned ENCA mark, and a BETA mark on the beta site",
    items: [
      { kind: "improved", tool: "Workspaces", text: "The ENCA mark is redesigned in the same family as the customer marks: in light mode a deep-green shield on a pale disc, in dark mode a lime shield on a green disc, both with a gold ring and a gold keyhole. The shield and keyhole no longer blend together, so the mark reads at header size and as a tab icon." },
      { kind: "new", tool: "Workspaces", text: "The beta site shows a BETA edition of the mark, with a yellow BETA pill under the shield, in the header, on the sign-in card and as the tab icon, so a beta tab cannot be mistaken for production. Production, self-hosted copies and custom brandings keep their own logo, and policy cards keep the plain mark." },
    ],
  },
  {
    build: 32301, date: "2026-09-23",
    title: "Production is ENCA 2.0 — a new workspace, an overview on the home page, and policies you can build and edit",
    intro: "ENCA 2.0 gathers everything that was proven on the beta channel since 1.0.321 into one release: a new interface, a home page that tells you where to look first, policy building and editing, deeper guest and external-user checks, and faster, more honest analysis. The 1.x release notes are kept in the Archive at the foot of this page.",
    items: [
      { kind: "improved", tool: "Help", text: "Production is ENCA 2.0 — v2.0.0, build 322 on enca.limon-it.nl — carrying everything queued for production up to beta 25495 (queue 230–278); the queue now holds only what stays here. This channel moves to the 2.0 series: it reads v2.0.1-beta.N, its builds continue at 32301, and the 25xxx releases below are in the 1.x Archive. Below, the 2.0 release notes as production shows them." },
      { kind: "new", tool: "Workspaces", text: "One layout for every tool. A left rail with the tools in work order and a searchable library, a branded header with the logo on its medallion, list tools drawn as a list beside an inspector that keeps the open row highlighted, panes that scroll on their own and hand over to the page at their end, a ▾ at the end of every tool title that folds the tool head away, flat icons, and a contrasting active tool and tab. Policy building blocks and Checks have their own rail shortcuts." },
      { kind: "new", tool: "Home", text: "🏠 An overview on the home page: when the policies were read, the policy context (report-only, recently modified, baseline match, unique exclusion references), Worth a look first — findings with their evidence state, an evidence panel and a policy filter that carries into 🗂 Policies — your own check runs, a configuration map, what changed since the previous refresh, and upcoming Microsoft changes. It reads nothing beyond what sign-in already read, says Unknown rather than zero for anything unread, and never scores provisionally." },
      { kind: "new", tool: "Policies", text: "✎ Edit this policy on its card — the first button in the card's action row. The card's sections become forms, the name becomes a field, a bar counts what changes with a ± Diff and a preflight, and only the changed sections are saved and read back. Moving a policy from an authentication strength to Require MFA clears the strength, and a strength together with Require MFA is refused before the write, as Entra does." },
      { kind: "new", tool: "Policy building blocks", text: "🏗 Policy builder (T41), the first tab of Policy building blocks: build a new policy guided — persona, resources, conditions and controls with hints from your own tenant, a What-If preflight, a change-plan export — born in report-only. The 🗂 picker offers Clone and Edit, and panels you open stay open." },
      { kind: "new", tool: "Sign-in", text: "🪪 Register ENCA in your own tenant from the browser: a four-step wizard creates the single-tenant registration, its service principal and optionally admin consent, each step read back, and makes it the default sign-in. It lives in the ⚙ connection panel on the sign-in card and in the account menu, and only offers itself where the registration in use can actually carry it." },
      { kind: "new", tool: "Policies", text: "👥 Assign can target guests and external users as a third kind of target, and a directory-role edit no longer drops a policy's guest clause. A persona filter bar narrows the list, and Clear now clears the view, not only the selection." },
      { kind: "new", tool: "Policies", text: "🧹 Housekeeping gets ⇄ Switch over for a version change an import left half-done, a Reviewed tick with Mark all reviewed and Select all, and version names written with a hyphen. Deleting policies runs like an import: a row per policy, ■ Stop, and a report." },
      { kind: "new", tool: "Conditional Access groups", text: "🔀 Merge groups that share a display name: members first, then every Conditional Access policy repointed and read back, and only then the duplicate renamed aside or deleted — behind a review, a typed confirmation and a JSON backup." },
      { kind: "new", tool: "Baseline", text: "⬇ Export baseline from the baseline page, per persona and with its dependencies — the same export as 🗂 Policies' backup. 🧱 Update the catalog works from the baseline tenant itself, with Select all, and the Newer-than-baseline chip and the catalog panel count the same policies. Outside the baseline tenant the CA number and version decide; a tenant's own assignments and exclusions are never a difference." },
      { kind: "improved", tool: "Baseline", text: "The CloudFellows catalog is revised from CloudFellows.dev (22 September 2026): B2B direct connect is out of the session policies, and the guest-exclusion types and versions follow upstream." },
      { kind: "improved", tool: "Checks", text: "Guests and external users are judged against what they can actually satisfy. Every finding says whether the control 🚫 blocks them or 🕳 misses them, the remedy is split into what to exclude and what to create, a strength no stronger than Require MFA is a swap in place, and a stricter one gets a ready-made companion policy. Guests are followed through included groups, a Temporary Access Pass is not counted as a guest method, and an unconditional block counts as MFA coverage." },
      { kind: "improved", tool: "Checks", text: "📘 Microsoft Learn checks read cross-tenant trust from the default and every partner, know Windows Cloud Login as a token-protection target, keep the token-protection device filter to Entra-joined devices, treat the retired approved-client-app control as read-only, and name external user types no MFA policy reaches. A shared-device matrix holds Teams Rooms and Surface Hub against the controls policies demand, with a finding and a fix under every blocked cell. The tab waits for ▶ Run checks and keeps its result across a tab switch." },
      { kind: "improved", tool: "Checks", text: "🧀 Bypass & Swiss cheese: MFA and legacy authentication are judged by their real scope, OR grants get verdicts by what the alternative is, and new checks cover security info registration, device code flow, duplicate group names and allow-list blocks — with recommendations written as where, what to change and why, and a sign-in frequency column." },
      { kind: "improved", tool: "Exclusion analyzer", text: "🚪 Configured versus effective exclusions, the whole external-user clause, and provenance paged through nested groups. The analyzer opens list-first with an odd-one-out grid: cell evidence on click, a keyboard-navigable grid, capped headers, filters as chips, a pair card when a row and a column are pinned, and the member button on its own line. It shares one coverage comparison with 🔍 Gap analyse, so the two cannot disagree, and policy IDs travel through the results." },
      { kind: "improved", tool: "Gap analyse", text: "🔍 Cohorts of users whose state is identical across every policy, and 🎫 Licences as three separate measures — demand, purchased capacity and assigned entitlement. Results are bound to the run that made them: a refresh invalidates them, an evidence strip says what they rest on, and a result is published whole or not at all." },
      { kind: "fixed", tool: "Who is … to CA", text: "🕵 Policies scoped to specific external-user types now resolve for a user, and a scope ENCA cannot decide shows as its own fourth state instead of being guessed — the same answer in ⚖ Compare users, ⚡ CA validator and 🔍 Gap analyse." },
      { kind: "fixed", tool: "Sign-in log", text: "🚦 The tab keeps a ceiling on what it holds for one window, so Defender hunting with non-interactive sign-ins no longer crashes the page on a large tenant; the tools that share the window say so in the same words." },
      { kind: "fixed", tool: "Policies", text: "Editing a policy with an insider-risk condition is no longer stopped: Adaptive Protection is recognised from Insider Risk Management and the Purview and E5 suites, an edit is only checked for what it adds, and a licence that cannot be confirmed names the subscriptions ENCA read." },
      { kind: "fixed", tool: "Import", text: "📥 A policy Entra had created but was not yet showing is finished at the end of the run — checked again with a longer wait and completed as planned, including switching its old version Off — instead of being left as created but not verified." },
      { kind: "improved", tool: "What's new", text: "📋 From 2.0 the version reads v2.0.0, v2.0.1 …, the notes of the current major version stay open on this page, and all 1.x releases fold into the Archive below." },
      { kind: "improved", tool: "Help", text: "❓ Help documents every tool as it ships in 2.0, including new sections for ↗ Guided rollout and for the workspaces layout and navigation." },
    ],
  },
  {
    build: 25495, date: "2026-09-23", title: "What's new gets an archive, and Help covers every tool for 2.0",
    items: [
      { kind: "improved", tool: "What's new", text: "📋 The What's new page is ready for ENCA 2.0: the current major version's notes stay open at the top and every older release folds into one “📦 Archive — version 1.x”, one click away. The overlay after sign-in only speaks about the current major version, and from 2.0 the version reads v2.0.0, v2.0.1 … while each release still names its build. On this channel nothing moves yet — the archive appears with the first 2.0 build." },
      { kind: "improved", tool: "Help", text: "❓ Help documents every tool as it ships in 2.0: new sections for ↗ Guided rollout and for the workspaces layout and navigation, and the Overview, Policies, Checks, Import, Exclusion analyzer, Gap analyse, Licences, Who is, Sign-in log, Baseline, Conditional Access groups, Policy builder and own-registration sections brought up to what the tools do now. The tool-number map names T40 and T41 and says T42 is next, and the contents list shows each heading without its tags or grey notes." },
      { kind: "improved", tool: "Roadmap", text: "🗺 Two cards for work that had none — R60 Workspaces and R61 the home-page overview — and R23 says the builder is the FIRST tab of Policy building blocks, with editing on the policy card (R17)." },
    ],
  },
  {
    build: 25494, date: "2026-09-23", title: "The logo in the top corner hangs over the header's edge",
    items: [
      { kind: "improved", tool: "Workspaces", text: "The logo in the top-left corner now sits on the same round medallion as the sign-in card, 60px, centred above the left rail and hanging over the header's bottom edge, half in and half out. It follows the active branding in light and dark. On a narrow window, where the rail moves to the bottom, and with a wide wordmark logo, the header keeps the flat logo." },
    ],
  },
  {
    build: 25493, date: "2026-09-23", title: "The sign-in card's logo pops out of the card",
    items: [
      { kind: "improved", tool: "Sign-in", text: "The logo on the sign-in card now sits on its own round medallion that rides over the card's top edge, half in and half out, with the same lift and border as the card itself. It is bigger (124px instead of 76px) and follows the active branding in light and dark, including PVM and self-hosted looks. A wide wordmark logo keeps the flat look." },
    ],
  },
  {
    build: 25492, date: "2026-09-23", title: "The Purview Suite for Business Premium counts for insider-risk policies",
    items: [
      { kind: "fixed", tool: "Policies", text: "✎ The Microsoft Purview Suite for Microsoft 365 Business Premium includes Insider Risk Management with adaptive protection, but ENCA only recognised the licence by the name of a plan inside it. The suite itself is recognised now — as are the enterprise and frontline Purview suites, E5 Compliance and Microsoft 365 E5 — and when a licence still cannot be confirmed, the message lists the subscriptions ENCA read, so a mismatch is visible instead of a bare “could not be verified”." },
    ],
  },
  {
    build: 25491, date: "2026-09-23", title: "Editing a policy with an insider-risk condition is no longer stopped",
    items: [
      { kind: "fixed", tool: "Policies", text: "✎ Saving a change to a policy that uses an insider-risk condition (CA012, CA013, CA017) stopped with “Purview Adaptive Protection could not be verified” — even when the change was only an exclusion. ENCA looked for a licence plan named Adaptive Protection, and there is none: it comes with Insider Risk Management, which is now recognised. And an edit is only checked for what it ADDS — a condition Entra already accepted on the policy is not held against it." },
    ],
  },
  {
    build: 25490, date: "2026-09-23", title: "MS Learn checks wait for Run checks, like Bypass",
    items: [
      { kind: "improved", tool: "Checks", text: "📘 The Microsoft Learn tab no longer runs by itself every time it opens — it now reads a fair amount from the tenant (cross-tenant settings, the guests in every included group). Like Bypass & Swiss cheese it waits for ▶ Run checks, says what it will read, and keeps the result until you refresh." },
    ],
  },
  {
    build: 25489, date: "2026-09-23", title: "MS Learn checks: every blocked cell in the matrices is explained below it",
    items: [
      { kind: "improved", tool: "Checks", text: "📘 A blocked cell in the shared-device matrix — terms of use, persistent browser, app enforced restrictions, token protection and the rest on Teams Rooms, phones, panels and Surface Hub — is now a finding below, per policy, saying why the device cannot meet it and what to do: exclude the shared-device group when the policy reaches them through All users, or take the control out when it is the devices' own policy. On the guest side the one cell without a finding, MFA for B2B direct connect without inbound MFA trust, has one too." },
    ],
  },
  {
    build: 25488, date: "2026-09-23", title: "Deleting policies runs like an import: a row per policy, Stop and a report",
    items: [
      { kind: "improved", tool: "Policies", text: "🗑 Deleting policies used to count down in a toast over the dialog and then close it. It now runs like an import or a switch-over: one row per policy that fills in as it goes (deleted, or why it was refused), a Stop that halts before the next delete, and a report listing every deleted policy with its id and how to restore it. The dialog stays open on the outcome, and 🧹 Housekeeping behind it refreshes." },
    ],
  },
  {
    build: 25487, date: "2026-09-23", title: "Housekeeping: Reviewed, Mark all reviewed, Select all",
    items: [
      { kind: "improved", tool: "Policies", text: "🧹 A version marked Needs review could never be ticked for clean-up, even when the difference was the one you meant to make. Each such row now has its own Reviewed tick, ✓ Mark all reviewed ticks them all, and ☑ Select all to delete selects every version that can go. An older version that is still On stays blocked — and ⇄ Switch over now also finishes the half-done case where the newer version is already On, by switching only the older one Off. Every delete still takes the backup and the typed DELETE." },
    ],
  },
  {
    build: 25486, date: "2026-09-23", title: "Reports open on top of the dialog that asked for them",
    items: [
      { kind: "fixed", tool: "Policies", text: "📄 A report opened from inside another dialog — the switch-over and clean-up in Housekeeping, merging duplicate policies or groups, re-attaching groups after an import — appeared behind that dialog, where it could not be read or saved. Reports now always open on top." },
    ],
  },
  {
    build: 25485, date: "2026-09-23", title: "MS Learn checks: a matrix for Teams Rooms and Surface Hub",
    items: [
      { kind: "new", tool: "Checks", text: "📘 Below the guest matrix, a second one for shared devices: Teams Rooms on Windows, Teams Rooms on Android with phones and panels, and Surface Hub — against every control the policies that reach their resource accounts demand, straight from Microsoft's support tables. It shows at a glance where a room will stop signing in (MFA, authentication strength, sign-in frequency, token protection, terms of use, a device-code block on Android), where it will prompt, and what the documentation does not cover. A policy that excludes the shared-device group is left out; a cell opens the policies behind it." },
    ],
  },
  {
    build: 25484, date: "2026-09-23", title: "Housekeeping: switch over a version change that stopped half-way",
    items: [
      { kind: "new", tool: "Policies", text: "🧹 ⇄ Switch over: when a newer version of a policy is still Off while the older one is On — as an import leaves it when Entra is slow to show the new policy — Housekeeping lists the pair and finishes the change. The new version takes the older one's state (or Report-only first), is read back, and only then is the older version switched Off. Pairs whose names or scope differ can only be ticked after you compare them." },
      { kind: "fixed", tool: "Policies", text: "🧹 Housekeeping compared names without the version only when it was written with a space. CloudFellows names write it -v1.0.3, so every such pair read as renamed and none could ever be offered for cleanup. Both spellings are recognised now. The 👯 Duplicates dialog also says how many CA numbers exist at two versions, so version pairs are not mistaken for missing duplicates." },
    ],
  },
  {
    build: 25483, date: "2026-09-23", title: "Import: a policy Entra is slow to show is finished at the end of the run",
    items: [
      { kind: "fixed", tool: "Import", text: "📥 On a large tenant Conditional Access can take more than 20 seconds to show a policy it has just created. The import used to report those as failed — the new version stayed Off beside the old one, and importing again skipped it by name, so the switch could never finish. Now the run carries on and checks those policies again at the end, then switches them On and turns the old version Off as planned. Only a policy that still does not show after both checks is reported, with how to finish it." },
    ],
  },
  {
    build: 25482, date: "2026-09-22", title: "Baseline catalog: CA406 lets partners through, CA1007 versioned",
    items: [
      { kind: "improved", tool: "Baseline", text: "🧱 Two more from CloudFellows.dev: CA406 now excludes service provider (CSP / GDAP) admins like CA401 and CA404, and CA1007 carries v1.0.3 for the token-protection filter it changed in the last revision — so a tenant still on the old filter reads Outdated instead of Up to date." },
    ],
  },
  {
    build: 25481, date: "2026-09-22", title: "Baseline catalog: the review checklist, applied",
    items: [
      { kind: "improved", tool: "Baseline", text: "🧱 Thirty policies taken into the catalog from CloudFellows.dev — the baseline review worked through in the reference tenant. CA099 no longer blocks the Teams shared-device accounts or CSP partners and names the Externals persona group once; CA200 no longer includes a deployment group; CA401 and CA404 let service provider admins through; CA502 drops the Temporary Access Pass guests cannot use; CA003 requires plain MFA; CA101 no longer lists legacy clients; the token-protection policies CA209 and CA1007 exclude only Entra-joined virtual machines; and twenty names are tidied so their CA number and version read cleanly. The catalog's own note lists what the review asked for that is not in this revision yet." },
    ],
  },
  {
    build: 25480, date: "2026-09-22", title: "Merge duplicate groups: counts that say whose they are",
    items: [
      { kind: "fixed", tool: "CA groups", text: "👥 🔀 Duplicate names showed used by 4 on the group you keep and repoint 8 underneath, which read as a miscount. Both were right — 4 policies name the kept group, 8 name the one being retired and are the ones repointed. Each row now says which policies name that group, the summary says which group's policies are repointed, and a line underneath gives how many policies the kept group is named by afterwards." },
    ],
  },
  {
    build: 25479, date: "2026-09-22", title: "Require one (OR) is judged while you edit, and on strengths and terms of use",
    items: [
      { kind: "improved", tool: "Policy building blocks", text: "🏗 Choosing Require one (OR) in the builder or on a policy card now says what Checks will say about it: MFA or a managed device is Microsoft's template (and what switching to AND costs), MFA or app protection lets a password plus the right app in, and anything or terms of use lets a click stand in for MFA. The card edit shows the builder's other hints too, under the box they are about." },
      { kind: "fixed", tool: "Checks", text: "🛡 The OR check only looked at the built-in grant controls, so a policy with an authentication strength OR a compliant device was never judged, and MFA OR terms of use was never reported. Both are now — the second as High." },
    ],
  },
  {
    build: 25478, date: "2026-09-22", title: "Editing a policy: back where you were, and guest exclusions for chosen tenants",
    items: [
      { kind: "fixed", tool: "Policies", text: "✎ Saving a policy from the builder used to drop you on a list of just that one policy, with your persona filter gone — every edit meant clearing the filter, picking the persona again and finding the next policy. The list now comes back exactly as you left it, with the saved policy open beside it." },
      { kind: "improved", tool: "Policy building blocks", text: "🏗 Guests and external users can be included or excluded for chosen tenants only — for example Service provider users from your CSP partner alone. The partners in your cross-tenant access settings are one click (service providers marked), any other tenant ID can be typed, and the panel says that the tenant choice covers every type ticked in that clause. Ticking another type no longer resets the choice to all tenants." },
    ],
  },
  {
    build: 25477, date: "2026-09-22", title: "CA groups: merge groups that share a name",
    items: [
      { kind: "new", tool: "CA groups", text: "👥 🔀 Duplicate names: when two groups carry the same display name, pick the one to keep and the tool moves the other's members into it, points every Conditional Access policy at it — includes and exclusions alike — and then renames the other aside (or deletes it, if you ask). Nothing is removed until every member and every policy has moved. It refuses, and says why, when the kept group is dynamic and would lose people, or when a policy includes one of the two and excludes the other." },
    ],
  },
  {
    build: 25476, date: "2026-09-22", title: "Bypass checks: groups that share a name, and allow-list blocks with gaps",
    items: [
      { kind: "new", tool: "Checks", text: "🛡 Two groups with the same display name look like one everywhere — so one policy can include one and another exclude the other without anyone noticing. Every such pair your policies use is now reported, with the policies on each side." },
      { kind: "new", tool: "Checks", text: "🛡 A block on everyone except a list of groups (block non-persona) is checked against the rest of the policy set: a group another policy includes, or the shared-device accounts the other policies exclude, would be blocked from everything the moment it is switched on. It also says when it blocks service provider (GDAP), B2B direct connect and other external users, who can never be in a group." },
    ],
  },
  {
    build: 25475, date: "2026-09-22", title: "MS Learn checks: TAP is not a guest method, and a block counts as coverage",
    items: [
      { kind: "fixed", tool: "Checks", text: "📘 A strength that allows a Temporary Access Pass was treated as one guests can meet. A TAP does not work for guests, so a guest-admin policy on Phishing-resistant MFA + TAP is now reported as unsatisfiable, with what trust would and would not change. The same strength is no longer mistaken for plain Require MFA, which could have suggested weakening it." },
      { kind: "fixed", tool: "Checks", text: "📘 External user types that no MFA policy reaches: a type that an unconditional block on All resources shuts out is no longer reported — it cannot sign in at all — and the finding names the block." },
    ],
  },
  {
    build: 25474, date: "2026-09-22", title: "CA groups: the member sheet no longer hides under the side rail",
    items: [
      { kind: "fixed", tool: "CA groups", text: "👥 The Members / Compare sheet slid under the side rail, so its title, the Members tab and the start of the add-member box were cut off — and on a phone it ran under the bottom navigation. It now opens beside the rail and above the bottom bar, in both sizes." },
    ],
  },
  {
    build: 25473, date: "2026-09-22", title: "Bypass & Swiss cheese checks: security info registration, device code flow, and an honest sign-in frequency column",
    items: [
      { kind: "new", tool: "Checks", text: "🛡 Two baseline controls are now checked. Security info registration: when no policy protects the Register security information action, whoever has a user's password can register their own MFA method for that account from anywhere — the finding gives Microsoft's template, with a Temporary Access Pass for new users. Device code flow: when it is not blocked for everyone, device-code phishing lets an attacker have your user complete MFA for them — the finding gives the block and the Teams Android exception." },
      { kind: "fixed", tool: "Checks", text: "🛡 In the persona matrix, the Sign-in frequency column also counted a policy that only made the browser session non-persistent, so a persona could read as having a session lifetime it does not have. It counts sign-in frequency only, and the gap says exactly what to set." },
    ],
  },
  {
    build: 25472, date: "2026-09-22", title: "MS Learn checks: guests reached through a group are checked too",
    items: [
      { kind: "improved", tool: "Checks", text: "📘 The guest findings and the guest matrix only saw guests a policy named by user type. A policy scoped to a GROUP that holds guests — guest admins, a partner group — reaches them just the same and was invisible to every guest check. The checks now read how many members with userType Guest each included group has and treat those policies as reaching B2B collaboration guests, naming the group and the count in the finding. The summary says how many groups were followed, and says so when some could not be read." },
    ],
  },
  {
    build: 25471, date: "2026-09-22", title: "Token protection: only the devices it cannot support are excluded",
    items: [
      { kind: "fixed", tool: "Checks", text: "📘 The token-protection fix excluded every Cloud PC, Azure Virtual Desktop host and Azure VM from the policy. Only the Entra-JOINED ones are unsupported; hybrid-joined ones are protected. The rule it builds now excludes the Entra-joined ones only (and Entra-joined Power Automate hosted machines, which were missing), and a filter already in your tenant that excludes them whatever their join type is reported as over-broad." },
    ],
  },
  {
    build: 25470, date: "2026-09-22", title: "Bypass & Swiss cheese checks: six that said more than they knew",
    items: [
      { kind: "fixed", tool: "Checks", text: "🛡 MFA for all users now has to cover All resources — a policy asking all users for MFA on one app no longer clears the check, and is reported as MFA for selected resources only. Legacy authentication counts as blocked only when the block reaches everyone, All resources and both legacy client types; a narrower block is reported with what it misses." },
      { kind: "fixed", tool: "Checks", text: "🛡 A grant of MFA OR a managed device is Microsoft's own template and now reads Low, with what it means for unmanaged devices. MFA OR app protection stays a finding, because app protection is met without a second factor. The guest strength finding no longer fires on every guest MFA policy — only on a strength guests genuinely cannot complete in your tenant — so it agrees with the MS Learn tab. Guest-only policies are not asked to exclude break-glass." },
      { kind: "improved", tool: "Checks", text: "🛡 Recommendations say where to change it, what to change and why: legacy block, sign-in risk, user risk (now Require risk remediation, guests excluded), FOCI and bypass-app exclusions, device registration, grants without MFA and persona gaps. An opened finding stays open when you change the severity filter." },
    ],
  },
  {
    build: 25469, date: "2026-09-22", title: "MS Learn checks: trust read from the right place, and a gap no check could see",
    items: [
      { kind: "fixed", tool: "Checks", text: "📘 The guest findings and the guest matrix judged inbound cross-tenant trust from your service-provider partners only, never from the DEFAULT setting that decides for every other organisation. In a tenant with no CSP partner, a policy requiring a compliant device of every guest was reported as fine and the matrix said ok. The default and every partner are read now, a partner without its own setting follows the default, and each finding says in words which it is: off by default, on except for named partners, or not read." },
      { kind: "fixed", tool: "Checks", text: "📘 Token protection: Windows Cloud Login is the single sign-on app for Cloud PCs and session hosts, not Azure Windows VM Sign-In. A correct policy on it is no longer flagged, and the fix no longer writes the wrong app." },
      { kind: "fixed", tool: "Checks", text: "📘 Require approved client app retired on 30 June 2026 and every policy that includes it is now read-only — still enforced, but impossible to edit. The finding says so, covers the approved-app-OR-app-protection transition policies too, and walks you through rebuilding on app protection: why not edit, what to create, what to check first, then what to switch off." },
      { kind: "fixed", tool: "Checks", text: "📘 A user-risk policy that only asks guests for MFA is no longer called a lockout — they can meet it. Password change, risk remediation and block are, and each now says why. The Defender mobile exclusion is no longer asked of legacy-auth, device-code or desktop-only blocks. Low findings sort, label and filter like the rest." },
      { kind: "new", tool: "Checks", text: "📘 External user types that no MFA policy reaches: when the All-users MFA policy excludes guests and the guest MFA policy names only some types, the rest sign in without any MFA requirement here. The finding sits on the guest MFA policy and its fix adds exactly the missing types. B2B direct connect is left out while it is blocked inbound; when it is open, the remediation warns that requiring MFA of it without inbound MFA trust blocks those users." },
    ],
  },
  {
    build: 25468, date: "2026-09-22", title: "Baseline catalog: CA000 and CA400 split the externals",
    items: [
      { kind: "improved", tool: "Baseline", text: "🧱 A third catalog revision from CloudFellows.dev today, two policies. CA000 (Require MFA for all users) now excludes every guest and external user type, and CA400 (Require MFA for guests) swaps the Multifactor authentication STRENGTH for the Require multifactor authentication control — the same swap 📘 MS Learn checks recommends, because the control also reaches guests who sign in with a one-time passcode, Google, a SAML/WS-Fed provider or a Microsoft account, where a strength does not. Both move to v1.0.3. Worth knowing: with CA000 no longer reaching externals, B2B direct connect and other external users are covered by no MFA policy in the catalog — CA400 does not name them. The catalog records what CloudFellows publishes; the note in the catalog says so." },
    ],
  },
  {
    build: 25467, date: "2026-09-22", title: "Update the catalog: the cards laid out properly",
    items: [
      { kind: "fixed", tool: "Baseline", text: "🧱 In Update the catalog, each policy's card ended in a jumble: the Take into the catalog tick, the box for a hold reason and the Hold button were stacked with no spacing, the reason box was cut short so its hint read only a few words, it looked like a button rather than somewhere to type, and when you clicked into it its highlight ran across the label above. They are one row now — the tick, or, a proper text box that takes the rest of the width, then Hold — and they wrap cleanly on a narrow window. Long policy and group names break inside the card instead of pushing it wider than the page." },
    ],
  },
  {
    build: 25466, date: "2026-09-22", title: "The policy you opened stays marked in the list",
    items: [
      { kind: "fixed", tool: "Policies", text: "🗂 Picking a policy in the list opened it on the right and left nothing on the left to say which row that was — so after a scroll, or a tick in a checkbox, you had lost your place. The open policy's row is now marked with an accent bar and a tint, and keeps that mark while you work: ticking a checkbox, changing a filter, searching or switching a state chip all redraw the list, and the mark comes back each time. Picking another row moves it; Back to results clears it." },
    ],
  },
  {
    build: 25465, date: "2026-09-22", title: "One or the other, said before the save",
    items: [
      { kind: "fixed", tool: "Policy building blocks", text: "🏗 An authentication strength and Require multifactor authentication cannot both be set — Entra refuses the pair, and the portal greys one out the moment you pick the other. Nothing here stopped you ticking both, and you found out at the save, as a 400 that named no field. Save is now blocked while both are set, in Entra's own words, with the way out: pick the strength, or pick the control and set the strength to none. Block policies are unaffected." },
    ],
  },
  {
    build: 25464, date: "2026-09-22", title: "Swapping an authentication strength for Require MFA now saves",
    items: [
      { kind: "fixed", tool: "Policy building blocks", text: "🏗 Changing a policy from an authentication strength to Require multifactor authentication — pick No strength, tick the control, Save — failed with Graph 400 BadRequest and nothing to say why. Leaving a strength off has to be written as an explicit null: a save that simply omits it leaves the old strength in place, and the policy is then asked for a strength AND the MFA control at once, which Entra refuses. The save now clears it properly, and only when the policy actually had one. This is the swap the 📘 MS Learn check recommends for guest policies, so the tool was failing at exactly the step its own advice leads to. The same fix covers ✎ Edit on the policy card, which saves through the same code." },
      { kind: "fixed", tool: "Policy building blocks", text: "🏗 The guest and external users clause was the one part of a policy carried through from the read rather than rebuilt, so whatever Graph returned was sent back word for word — including an external-tenants scope with no type named on it, which a write is entitled to reject. It is now stated properly on every save. A clause naming particular partner tenants stays that way even if the list is empty, rather than quietly becoming every tenant." },
    ],
  },
  {
    build: 25463, date: "2026-09-22", title: "Export the baseline from the baseline page",
    items: [
      { kind: "new", tool: "Baseline", text: "⬇ Export baseline — on the reference tenant, on the page where the baseline is actually worked on. It is the same export 🗄 Backup gives on the Policies screen, not a second one: the policy JSON, and the dependencies those policies reference — groups, authentication strengths, named locations, authentication contexts and terms of use, in per-category folders with the migration table. What is new is that you pick PER PERSONA. Only the personas this tenant holds are offered, each with its count, and the policy and dependency totals move as you tick. Dependencies are ticked when it opens, because taking a baseline to another tenant without them is not taking it." },
      { kind: "fixed", tool: "Baseline", text: "🗄 With every persona unticked the panel kept the previous count and left Download live, so it would have exported the last set rather than the empty one. It shows zero and disables the button. Opened from the Policies screen, where there is no persona chooser, the old behaviour is unchanged." },
    ],
  },
  {
    build: 25462, date: "2026-09-22", title: "A note about the baseline that was wrong",
    items: [
      { kind: "fixed", tool: "Baseline", text: "🧱 Build 25461 left a note in the catalog, and a line in its own changelog entry, saying CloudFellows had not finished carving B2B direct connect users out of the session policies — twenty-nine of them appeared to lack the exclusion. That counted the wrong thing. A B2B direct connect user has no account in your directory, so there is no object to put in a group, so a policy scoped to a persona group can never reach one and an exclusion there would be decoration. Only a policy that includes All users, or names the external types, reaches one: ten do, and every one of them now either excludes the type or has dropped it from what it includes. The sweep is complete, and the note and the entry say so. A false note in a data file is worse than no note — the next revision would have been read as a regression." },
    ],
  },
  {
    build: 25461, date: "2026-09-22", title: "Baseline catalog: B2B direct connect out of the session policies",
    items: [
      { kind: "improved", tool: "Baseline", text: "🧱 Eleven policies taken into the catalog from CloudFellows.dev, all of them one deliberate change: B2B direct connect users come out of the session policies. CA005, CA007, CA008, CA009, CA011, CA016 and CA403 gain the exclusion CA405 already had; CA400 and CA402 drop the type from the guests they include; CA014 and CA111 widen their exclusion to every external type. It follows the controls: sign-in frequency, persistent browser and app-enforced restrictions are documented as not supported for B2B direct connect, so pointing them at those users only produced a requirement they could not meet. Names and versions came with the change. The sweep is complete, though a count of the catalog makes it look otherwise: the twenty-nine session policies carrying no such exclusion are all scoped to a persona group, and a B2B direct connect user has no account in the directory to be a member of one. Only a policy that includes All users, or names the external types, can reach one at all." },
    ],
  },
  {
    build: 25460, date: "2026-09-22", title: "Guest findings say which way the policy is wrong",
    items: [
      { kind: "improved", tool: "MS Learn checks", text: "📘 Four of the external-identity findings tell you to exclude the guest and external user types, and two tell you to exclude nothing. Side by side with no explanation that reads as a contradiction, and it is not one: they are opposite failures. Where the control CANNOT BE SATISFIED by an identity this tenant does not manage, those users are denied access — the policy is too strict, and the remedy takes them out of its scope. Where the control is NOT APPLIED to them, the policy asks them for nothing at all — too loose, and the remedy brings a requirement that reaches them, because excluding people a policy already asks nothing of would change nothing. Every such finding now carries that verdict as a badge — Blocks them, or Misses them — and one line under it saying what it means for the people in scope. A finding that is genuinely neither of the two carries no badge rather than a guessed one." },
    ],
  },
  {
    build: 25459, date: "2026-09-22", title: "A strength that is already Require MFA needs a swap, not a second policy",
    items: [
      { kind: "fixed", tool: "MS Learn checks", text: "📘 The finding that an authentication strength does not reach every external identity gave one answer for every strength — keep it, and add a second policy with the plain control. That is right for a strength that asks MORE than Require multifactor authentication, and wrong for one that does not. Microsoft's own table of the built-in strengths describes the Multifactor authentication strength as the same set of combinations that satisfies the Require multifactor authentication setting, and says the two controls cannot be used in one policy precisely because they are equivalent. So on a policy using that strength the second policy is work for nothing: swapping the control on the policy you already have closes the gap and takes nothing away from anyone. The tool now tells the two cases apart and gives each its own answer — a swap, or a companion — by reading the strength's own allowed combinations rather than its name. If the strengths could not be read it says nothing about them rather than guessing." },
    ],
  },
  {
    build: 25458, date: "2026-09-22", title: "MS Learn: what to exclude, what to create — and the policy built for you",
    items: [
      { kind: "improved", tool: "MS Learn checks", text: "📘 The finding that an authentication strength does not reach every external identity told you to keep the policy for Entra-authenticated externals and add a second one for the rest. That reads as an instruction to carve those guests out of the policy, and there is no way to write it: no Conditional Access condition names the identity provider a guest signed in with, and the six external user types do not tell an Entra-authenticated guest apart from a Google-federated one. The remediation now gives two answers instead of one sentence. EXCLUDE: nothing — leave the policy alone; the strength is not applied to those identities, it does not block them. CREATE: one policy beside it, the same scope, with the plain Require multifactor authentication control. And WHY TWO: Microsoft does not allow that control and an authentication strength in the same policy, and every policy that applies must be satisfied, so both reach every guest." },
      { kind: "new", tool: "MS Learn checks", text: "🧰 Fix now builds that second policy. It is a COMPANION, not an adjustment: the policy it came from is never modified, the scope is copied whole, the grant control is Require multifactor authentication with the authentication strength dropped, the session controls are left to the original, and it is born Off. It takes the next free CA number in the original's range rather than a bumped version — a bumped version reads as a replacement, and Housekeeping would treat it as superseding the original while Duplicates would offer to merge the two. A policy off the naming convention gets a name in words rather than a forced one. The Fixes tab marks it companion and says how many of the prepared policies go beside theirs instead of replacing them." },
    ],
  },
  {
    build: 25457, date: "2026-09-22", title: "Builder: a fold you opened stays open",
    items: [
      { kind: "fixed", tool: "Policy building blocks", text: "🏗 Ticking one guest or external user type closed the panel it was in, so selecting a second meant opening it again — and the same for the third, the fourth and the rest. Every tick redraws the step from the draft, and the fold was redrawn shut each time. The builder now remembers which folds you have open and reopens them, so six types are six clicks. It was four panels, not one: include guests, exclude guests, exclude selected locations and exclude platforms, each remembered on its own, so the include and exclude sides no longer open and close together. Closing a fold sticks in the same way. Same fix on the policy card's own edit, which uses the same sections." },
    ],
  },
  {
    build: 25456, date: "2026-09-22", title: "Editing a policy is edit — and it is where the other actions are",
    items: [
      { kind: "fixed", tool: "Policies", text: "✎ Edit was in the card's top strip beside Close, the one strip on the card that carries no verbs, while What-if flow, Documentation, Backup, Assign, Policy state and Clone in builder all sat in the row at the bottom — so the card's own write verb read as chrome and got missed, and the only thing that looked like a builder action said Clone. It is the FIRST button of the action row now, reading Edit this policy, and marked as the main verb because on a policy card that is what you came to do. The edit itself is unchanged." },
      { kind: "fixed", tool: "Policy building blocks", text: "🏗 The builder's Start from a policy in this tenant offered Clone and nothing else, so picking the policy you meant to change handed you a new one with the next free number. Every row offers ✎ Edit this policy as well: that policy itself, its number, name and state kept, and Save writes only the sections that differ. The line above the list says which verb does what. Only the way in came back — the builder has been able to edit since it was built." },
    ],
  },
  {
    build: 25455, date: "2026-09-22", title: "One sign-in card, and an onboarding route that cannot lie",
    items: [
      { kind: "fixed", tool: "Sign-in", text: "🪪 Register ENCA in your own tenant used to be a line of its own under the ⚙ connection panel, and on a copy served with a single-tenant registration the two contradicted each other — the panel said THAT DIRECTORY ONLY and the line below it offered to sign you in to yours. Clicking it started a sign-in that could only end in AADSTS50020, because the wizard has to be signed in to YOUR tenant before it can write anything there, and a registration pinned to somebody else's directory can never get it there. The route is inside the panel now, as the third answer to the one question that panel asks, and what it offers is decided by the registration in use rather than by which host you are on: a registration that reaches any work or school tenant carries the wizard; one pinned to a single directory says so and names the two routes that do work — add a registration you already have, or create one with New-EncaAppRegistration.ps1 -SingleTenant and add that. It is no longer hidden on the hosted site either, which was the registration that could carry it all along." },
    ],
  },
  {
    build: 25454, date: "2026-09-22", title: "Builder: the split handle works",
    items: [
      { kind: "fixed", tool: "Policy building blocks", text: "🏗 The vertical slider between the steps and the preview is the split handle every list/detail tool has — drag it to give either side more width. In the builder it did nothing; it does now, and it says what it is on hover." },
    ],
  },
  {
    build: 25453, date: "2026-09-22", title: "A tenant's own exclusions are never a difference from the baseline",
    items: [
      { kind: "fixed", tool: "Baseline", text: "Outside the baseline tenant the assignments are the tenant's own — the exclusion groups it adds, the persona or deploy groups it includes — so they are not compared at all: they never make a policy Newer than baseline, and they no longer earn the differs tag either. What that tag now names is substance only — resources, conditions, grant or session controls that differ from the catalog at the same number and version — shown for reading, not counted." },
    ],
  },
  {
    build: 25452, date: "2026-09-22", title: "Number and version decide outside the baseline tenant",
    items: [
      { kind: "fixed", tool: "Baseline", text: "Judging a same-version policy on its definition — edited in place, renamed — is the reference tenant's question, the one the catalog is generated from. In any other tenant the key is the CA number and the version, as it always was: Up to date means the number is there at the baseline's version, and a definition that differs at that version is marked on the row and counted in the summary line, never as Newer than baseline." },
      { kind: "improved", tool: "Policy building blocks", text: "🏗 Builder is the first tab of the strip. The tile and the deep links from the roadmap and Help still land on Locations, and the strip remembers the tab you had open." },
    ],
  },
  {
    build: 25451, date: "2026-09-22", title: "The tool head folds",
    items: [
      { kind: "new", tool: "Navigation", text: "Every tool's head — the title and the paragraph under it — has a ▾ at the end of the title. Press it and the description folds away; the title, its chips and any meta beside it stay, and the tabs and the toolbar move up with it. The choice is remembered per tool, so a tool you have read once stays short. ▸ brings the text back." },
    ],
  },
  {
    build: 25450, date: "2026-09-22", title: "Catalog revised from CloudFellows.dev — and the 19 that were not changes",
    items: [
      { kind: "fixed", tool: "Baseline", text: "🧱 Update the catalog offered 26 policies on the reference tenant; 19 of them were not changes. Their platform line was the same policy in two spellings — the catalog's “Android, iOS (excl. Windows)” against the tool's “Android · iOS · − Windows” — and the tenant's (NEW)/(UP) staging prefix had leaked into the proposed name. The tool now writes the catalog's own spelling, compares either spelling and any list order as equal, and never carries a staging prefix into an entry." },
      { kind: "improved", tool: "Baseline", text: "The CloudFellows catalog is revised from CloudFellows.dev as of 2026-09-22 — the 7 real changes taken: CA100, CA101, CA111 and CA405 exclude every guest and external type where they excluded service providers alone (with their version bumps), CA212 targets Office 365 at v3.0 under its AppProtections name, CA301 is named BLOCK as its control is, CA302 is SESSION at v3.0.2. 🗣 User impact brief will say its rules were checked against the previous revision until they are walked again." },
    ],
  },
  {
    build: 25449, date: "2026-09-22", title: "One judgement, three kinds — the chip and the panel agree by construction",
    items: [
      { kind: "fixed", tool: "Baseline", text: "The Newer than baseline chip and 🧱 Update the catalog judged a policy in two places — the chip on definitions, the panel on definitions AND names — so 27 met 77. There is one judgement now (Baseline.reviewRow), used by both, and names are compared clean: a (NEW) prefix, whitespace or a capital is not a rename. Every policy that differs from the catalog is one of three kinds and the panel says which — 🆙 a newer version in the name, ✏️ edited in place at the same version, 🏷 renamed at the same version (definition unchanged; the card shows both names) — each with its own Select button, and the chip's number is the sum of the three." },
    ],
  },
  {
    build: 25448, date: "2026-09-22", title: "Edit a policy on its card",
    items: [
      { kind: "new", tool: "Policies", text: "✎ Edit on the policy card. The six boxes — users, target resources, network, conditions, grant, session — become forms in the layout the policy was just read in, and the name is a field under the title. Nothing to navigate: change the thing you were looking at. A bar under the boxes counts the settings that change against the policy in the tenant, marks the boxes they are in, holds the state (switching to On needs a typed ON), and offers ± View diff and 🧪 Preflight before Save. Users are edited inline for this one policy; 👥 Assign groups or roles stays the tool for many at once." },
      { kind: "new", tool: "Policies", text: "Save sends the changed sections whole — conditions, grant controls, session controls, name, state — and only those, reads the policy back, re-reads the set and reopens the card; 🕓 Changes shows the same rows. Cancel discards. Closing the card ends the edit, and an edit never leaks into the 🏗 builder, whose own draft comes back untouched." },
      { kind: "improved", tool: "Policies", text: "The builder is for new policies: the card's action row and the selection bar offer ⧉ Clone in builder (a new policy from this one, next free number, report-only); Edit in builder is gone, and so is the choice dialog on the selection bar." },
    ],
  },
  {
    build: 25447, date: "2026-09-22", title: "Reading a policy continues past the pane",
    items: [
      { kind: "fixed", tool: "Policies", text: "In the list/detail views the policy pane scrolled to its own end and stopped, with the rest of the policy hidden below the fold until the PAGE was scrolled with the pointer somewhere else — the pane refused to hand its scroll to the page. It hands over now: the pane scrolls to its end, the page takes over, the pane pins under the toolbar and the tail is on screen. The same for the list pane and for every tool on the shared list/detail frame." },
    ],
  },
  {
    build: 25446, date: "2026-09-22", title: "Builder: an edit looks like an edit",
    items: [
      { kind: "fixed", tool: "Policy building blocks", text: "🏗 Editing a policy read like creating a new one — persona chips, a next free number, a start-from segment. Now: the toolbar shows Editing <policy> with Discard, the head says nothing is written until Save, every step reads as filled in from the policy, step 1 is the name (the CA number, words and version only when the name follows the convention; a name outside it is edited as it is; the persona stays — Clone is for a new number), and step 7 is State and save: it says how many settings change against the policy in the tenant and keeps Save disabled while nothing does." },
    ],
  },
  {
    build: 25445, date: "2026-09-22", title: "Edit in builder, from the policy card",
    items: [
      { kind: "new", tool: "Policies", text: "The policy card's action row has 🏗 Edit in builder and ⧉ Clone in builder beside What-if flow, Documentation, Backup, Assign and Policy state — the card is where a policy is read, so it is where an edit starts. Edit opens the builder on that policy with the ± Diff view; Clone makes a new one with the next free number in its range, in report-only." },
    ],
  },
  {
    build: 25444, date: "2026-09-22", title: "Add my own app registration — a row in the account menu",
    items: [
      { kind: "fixed", tool: "Sign-in", text: "🪪 The wizard's entry in the account menu is a row of its own, right under the Connected app panel — Add my own app registration…, or when the registration this copy signs in with is already this tenant's: App registration: check this one, or add my own… A row is always there once signed in; the button that 25443 attached to the panel depended on the registration read and could be missed." },
      { kind: "new", tool: "Sign-in", text: "When the copy already signs in with a registration in this tenant, the wizard's first step offers ＋ Add a separate registration instead — a new single-tenant app named for this copy — beside completing the existing one." },
    ],
  },
  {
    build: 25443, date: "2026-09-22", title: "The registration wizard knows whose app it is",
    items: [
      { kind: "fixed", tool: "Sign-in", text: "🪪 The wizard opened from the sign-in card said the app was the publisher's even when the registration this copy signs in with is in YOUR tenant — the app's display name was put in the owner column. Ownership is now judged by the owner tenant, as the Connected app panel does: an app of this tenant opens the wizard as a check — it completes the redirect URI and the permission list of that registration, by application ID, keeping the redirect URIs other hosts registered — and an app of another directory opens it as before, naming that directory's tenant ID." },
      { kind: "new", tool: "Sign-in", text: "The account menu's Connected app panel carries the wizard's button: Register ENCA in this tenant… when the app is another directory's, Check this registration… when it is yours. The separate Own registration… row is gone." },
    ],
  },
  {
    build: 25442, date: "2026-09-22", title: "Newer than baseline means newer than the baseline",
    items: [
      { kind: "fixed", tool: "Baseline", text: "A policy edited in the portal without a version bump is newer than what the baseline holds, whatever its name says — the catalog lists a definition the tenant no longer runs. Until now it counted as Up to date because only the version in the name was compared, so the chip said 6 newer while 🧱 Update the catalog found 27. Newer than baseline now includes them, marked edited in place in the table and in the panel; Up to date means the same version AND the same definition. The chip, the summary line and the panel count the same policies." },
    ],
  },
  {
    build: 25441, date: "2026-09-22", title: "Builder: the persona chips look like the site's chips",
    items: [
      { kind: "fixed", tool: "Policy building blocks", text: "🏗 Policy builder, step 1: the persona choices rendered as bare bordered buttons with no visible selection. They are the same filter chips every toolbar uses now, the chosen persona in the site's active colour." },
    ],
  },
  {
    build: 25440, date: "2026-09-22", title: "The catalog update counts what the chip counts",
    items: [
      { kind: "fixed", tool: "Baseline", text: "🧱 Update the catalog from this tenant offers everything that differs from the catalog, the NAME included: a policy whose version was bumped with no other change used to be called unchanged, so the catalog would have kept the old name and version — the sixth newer of the six the chip counted, missing from the panel's 26. The list is grouped the way the chip counts: 🆙 newer version in the name (the chip's number, exactly), ✏️ edited in place (definition differs, version not bumped), 🆕 new here — each group with its own Select button beside Select all and Deselect all. A card says which it is: newer version in name, newer version only, renamed same version, same version — edited in place, or older version in name." },
    ],
  },
  {
    build: 25439, date: "2026-09-22", title: "One overlay at a time after sign-in",
    items: [
      { kind: "fixed", tool: "Sign-in", text: "Register ENCA in your own tenant from the sign-in card opened the wizard UNDER the What's-new overlay on a first visit to a new build — two overlays at once, the one you asked for not visible. What's new now waits until the wizard is closed, and the wizard always sits above every other overlay." },
    ],
  },
  {
    build: 25438, date: "2026-09-22", title: "Register ENCA in your own tenant, from the browser",
    items: [
      { kind: "new", tool: "Sign-in", text: "🪪 First time on this copy? Register ENCA in your own tenant — a line on the sign-in card (every host but the publisher's own). It signs you in once with the registration this copy ships with, then a four-step wizard does what New-EncaAppRegistration.ps1 -SingleTenant does: a single-tenant SPA registration in YOUR directory with the same delegated Graph permissions, its service principal, optionally assignment-required with you assigned FIRST so it can never seal you out, and optionally admin consent for the whole organisation. Each step is read back before the next; a failure stops the run and says where." },
      { kind: "new", tool: "Home", text: "After sign-in the home page shows a band when the copy still signs in through an app another directory owns and you hold a role that can change that — Global, Privileged Role, Application or Cloud Application Administrator. Not now hides it for this tenant; the account menu keeps an Own registration… row." },
      { kind: "new", tool: "Sign-in", text: "The result is the default sign-in. For THIS BROWSER at once: the new registration is saved as a ⚙ connection and selected, and Default there restores the shipped one. For THIS DEPLOYMENT when an Azure Container App serves the page: one button writes ENCA_CLIENT_ID and ENCA_TENANT_ID onto the container app with your own Azure rights, the same way Branding settings writes ENCA_BRANDING — every visitor then signs in with your registration and it survives image updates. Any other host gets the js/authConfig.local.js block, the docker -e lines and the Azure template parameters to copy. Sign in again with your own registration closes the loop: the consent screen names your app, in your tenant." },
      { kind: "improved", tool: "Sign-in", text: "What the wizard needs from you is said before you press Create — consent, for you only, to Application.ReadWrite.All and DelegatedPermissionGrant.ReadWrite.All (and AppRoleAssignment.ReadWrite.All when assignment is ticked), asked on that click so a popup cannot be blocked mid-run — and so are the likely impact (nothing existing changes; the shared registration's consent stays until you revoke it) and the recovery (delete the registration, or ⚙ Forget the connection). Demo mode simulates every step and writes nothing." },
    ],
  },
  {
    build: 25437, date: "2026-09-22", title: "Policy builder — one guided screen for a policy",
    items: [
      { kind: "new", tool: "Policy building blocks", text: "\ud83c\udfd7 Policy builder (T41, BETA) — the sixth tab. Build a policy in seven guided steps: name and persona, who, what, when, then, session, state. The CA number is the next free one in the persona's range and the name follows the baseline convention as you go; every choice is a building block from the tabs beside it — the tenant's named locations, authentication contexts, strengths and terms of use are the pickers. Hints along the way are computed from the loaded policies: the break-glass group not excluded, legacy authentication already blocked tenant-wide, an IP location not marked trusted behind “All trusted locations”, an empty country location, an enabled policy that already targets the same people and resources." },
      { kind: "new", tool: "Policy building blocks", text: "Preflight before writing. The 🧪 Preflight view evaluates the draft with What-If against synthetic sign-ins — a member of what it includes, from outside and from inside a trusted location, a member of what it excludes, a B2B guest — alongside the loaded policies, so each row also says which other policies apply. The Card view is the policy card it will be, the JSON view the exact body that goes to Graph, and 📋 Change plan exports what the write will do as a Markdown file to hand to a reviewer first." },
      { kind: "new", tool: "Policy building blocks", text: "Born in report-only. Create writes the policy report-only, reads it back and opens it in 🗂 Policies; creating it On needs a typed ON in step 7. The policy's own exclusion group can be created first, from the baseline's naming rule, so the policy never names a group that failed to exist. Recovery is stated on the step: a created policy is restorable for 30 days from ♻ Deleted." },
      { kind: "new", tool: "Policy building blocks", text: "Three starts. ✨ Blank; 🧬 a baseline template — the tenant's own copy when it holds that CA number, otherwise the template's number, persona, groups and its own words; or 🗂 a policy from this tenant, to edit or to clone. Every block's detail pane has New policy with this location / strength / context / terms, which opens the builder with that step filled in." },
      { kind: "new", tool: "Policies", text: "\ud83c\udfd7 Open in builder on the action bar. One selected policy opens in the builder as an EDIT — a ± Diff view shows exactly what will change, and the PATCH sends whole sections (conditions, grant controls, session controls), only the ones that changed, so a clause nobody was looking at cannot be dropped — or as a CLONE, a new policy with the next free number in its range. With several selected the first one opens and the toast says so." },
      { kind: "improved", tool: "Baseline", text: "🧱 Update the catalog from this tenant: Select all and Deselect all above the list, and the two counts explained where they meet — the summary line counts versions in NAMES (“6 newer”), the panel compares DEFINITIONS (“26 changed”), and the panel now says how many of its changed policies also carry a newer version and how many changed with no version bump at all. Each changed card carries the same word: newer version in name, same version — edited in place, or older version in name." },
    ],
  },
  {
    build: 25436, date: "2026-09-22", title: "Update the baseline catalog from its own tenant",
    items: [
      { kind: "new", tool: "Baseline", text: "\ud83e\uddf1 Update the catalog from this tenant \u2014 in the baseline tenant only. It compares every policy against the catalog on its DEFINITION rather than on the version in its name, so a policy you edited and saved without bumping the version is finally caught; until now that read as up to date. Each difference is shown field by field, catalog on one side and tenant on the other." },
      { kind: "new", tool: "Baseline", text: "It knows what is not a change. Group order, condition order and the catalog's own markup are ignored \u2014 that pile of false differences is most of what made the last hand-regeneration slow. And it knows what is not YOUR change: a policy the tenant has and the catalog does not is offered as new, while one the catalog has and the tenant no longer does is reported and never removed. Deleting a baseline policy is not a decision this makes for you." },
      { kind: "new", tool: "Baseline", text: "Tick what to take, or hold it with a reason. The reason is kept, and travels into the generated revision note the way the catalog's own header records its departures \u2014 so the 58 policies you held last time stay held instead of being re-decided from scratch. A hold is tied to the difference it was made about: if that policy later changes in some OTHER way, it reopens and is marked, because nobody has looked at that one yet." },
      { kind: "new", tool: "Baseline", text: "The output is the catalog source: the entries you took in the file's own shape, keeping their number, version and tag, plus a revision note listing what was taken and what was held, and the reminder to re-check the user impact brief's rules. It opens as a report to download and read \u2014 nothing is written to your tenant, and nothing to the repository." },
    ],
  },
  {
    build: 25435, date: "2026-09-22", title: "Clear actually clears",
    items: [
      { kind: "fixed", tool: "Policies", text: "The Clear button on the action bar only ever cleared the SELECTION, so with nothing selected it did nothing at all \u2014 while the thing actually narrowing your view sat right above it. It now clears everything that narrows the view: the selection, an Overview filter you arrived through, the persona chips, the search box and the state filter. When there is genuinely nothing to clear it greys out, and hovering it says what it would take away \u2014 so it can never look broken again." },
    ],
  },
  {
    build: 25434, date: "2026-09-22", title: "Checks keeps its findings when you switch tabs",
    items: [
      { kind: "fixed", tool: "Checks", text: "Leaving \ud83d\udcd8 MS Learn checks for another tab and coming back re-ran everything \u2014 the authentication strengths, the cross-tenant access settings, the CA settings and authentication methods all read again, then thirty checks over every policy and the suggested fixes rebuilt. The severity filter, whichever findings you had open and the Suggested fixes tab went with it. The other three tabs in \ud83d\udee1 Checks already kept their result; this one now does too, so coming back shows exactly the screen you left." },
      { kind: "improved", tool: "Checks", text: "It still re-runs when it should. Switching tenant, refreshing the policies, or changing Include Off all produce a different result, so the tab notices and runs again rather than showing you the previous answer \u2014 this tab starts its own run on open, unlike its siblings, so it cannot simply trust whatever it last computed." },
    ],
  },
  {
    build: 25433, date: "2026-09-22", title: "Which guests your policies lock out, and why",
    items: [
      { kind: "new", tool: "Checks", text: "\ud83d\udcd8 MS Learn checks now judge your policies against what a guest can actually do. The one that started it: FIDO2 passkeys, Windows Hello for Business, certificate-based authentication, Authenticator phone sign-in and OATH hardware tokens can only be completed in a guest's HOME tenant \u2014 in yours they have SMS, voice, Authenticator push and OATH software tokens and nothing else. So a policy requiring the built-in Phishing-resistant or Passwordless MFA strength cannot be satisfied by a guest unless inbound MFA trust is on and their home tenant has actually deployed the method. The check says which of the two is missing, and never confuses not configured with not read." },
      { kind: "new", tool: "Checks", text: "Five more, all from Microsoft's own support table for external users. Require approved client app, Require app protection policy and Require password change are not supported for guests at all \u2014 the first two need a device registered in your tenant, and a guest has no password here. Compliant device and hybrid joined device work only with inbound device trust. A user-risk policy blocks guests it can never remediate. And terms of use, sign-in frequency, persistent browser, app enforced restrictions and Conditional Access App Control are unsupported for B2B direct connect while working normally for collaboration guests. Three of these existed already but only for service provider (CSP) admins \u2014 the same policy breaking an ordinary B2B guest went unreported." },
      { kind: "new", tool: "Checks", text: "A matrix above the findings: the external user types your policies reach, against the controls those policies demand. Each cell reads ok, trust, blocked or n/a, and a control nothing asks of a type is left blank \u2014 nobody demands it is not the same as fine. Click a cell to open the policies behind it. Built from the policies already loaded and the cross-tenant settings the service provider checks already read, so it costs no extra call and no new permission; if those settings could not be read it says every trust answer is unverified instead of guessing." },
      { kind: "improved", tool: "Checks", text: "Local guest users are deliberately left out of all of it. That type is an account in your own directory with UserType Guest \u2014 your credentials, your management \u2014 so none of the cross-tenant limits apply to it, and reporting one as locked out would be wrong. An exclusion that names specific external tenants also does not take a guest type out of scope: it only reaches the tenants it names, and the findings say so." },
    ],
  },
  {
    build: 25432, date: "2026-09-22", title: "Checks in the sidebar",
    items: [
      { kind: "improved", tool: "Navigation", text: "\ud83d\udee1 Checks now has a sidebar shortcut, after Who is \u2026 rather than at the end. The rail reads in the order the work happens: what exists (Policies, Sign-ins), who it reaches (Who is \u2026), what is wrong with it (Checks), then what to change (Baseline, CA groups, Building blocks). Baseline, CA groups and Building blocks each move down one place." },
    ],
  },
  {
    build: 25431, date: "2026-09-22", title: "Filter the policy list by persona",
    items: [
      { kind: "new", tool: "Policies", text: "A persona filter under the toolbar \u2014 one chip per persona this tenant actually has: Global, Admins, Internals, Externals, Guest users, Guest admins, the service-account ranges, and Other / unnumbered for names carrying no CA number. Several can be on at once, a chip you click again turns off, and All personas clears them. The counts follow the state filter and the search, so a chip says how many you would get by ticking it rather than how many exist in the tenant \u2014 and a persona you have ticked keeps its chip even at zero, so the filter never disappears under its own empty result." },
      { kind: "improved", tool: "Policies", text: "The persona filter narrows what the action bar acts on. Documentation, Backup and Gap analyse fall back to everything in view and Select all ticks what is in view, so filtering to Guest admins is now also the way to scope those to Guest admins \u2014 which is what the grouped list has always implied and never offered." },
    ],
  },
  {
    build: 25430, date: "2026-09-22", title: "Assign guests and external users, not just groups and roles",
    items: [
      { kind: "new", tool: "Policies", text: "\ud83d\udc65 Assign groups or roles can now aim at guests and external users too \u2014 the portal's third Include choice and its matching Exclude tick. Pick the types (local guests, B2B collaboration guests and members, B2B direct connect, other external users, service provider CSP/GDAP users) and the tenants they come from: all external tenants, or a list of tenant IDs. Aimed at a selection or at every policy in the tenant, like the other two. The panel shows what the policies in scope carry today, so the choice is made against the real starting point." },
      { kind: "new", tool: "Policies", text: "A guest clause is one object per side, not a list, so the actions mean something particular and the wizard says which. Set replaces the clause. ADD unions the types \u2014 but the tenant scope is a single value that cannot merge, so a policy already scoped to different external tenants is LEFT UNTOUCHED, with the reason, rather than quietly rescoped; re-run those with Set if that is what you meant. REMOVE subtracts types, and a policy left with none loses the clause, because an empty type list is not valid. A REMOVE offers only the types the selected policies actually carry, pre-ticked." },
      { kind: "fixed", tool: "Policies", text: "A directory-role edit could silently delete a policy's guest exclusion. The whole conditions.users block is written on any change, and the roles path did not carry the guest and external-user clause through \u2014 so assigning a role to a policy that excluded, say, service provider users removed that exclusion without saying anything, and the policy started applying to them. The clause now rides along, as it already did on the groups path." },
    ],
  },
  {
    build: 25429, date: "2026-09-22", title: "Policy building blocks in the sidebar",
    items: [
      { kind: "improved", tool: "Navigation", text: "\ud83e\udde9 Policy building blocks now has a sidebar shortcut, next to Policies, Sign-ins, Who is \u2026, Baseline and CA groups. It also has an icon of its own \u2014 it was still carrying the globe from when it was Named locations, and on the home tile it was falling back to the same four-square mark that means All tools. Three blocks now, everywhere it appears." },
    ],
  },
  {
    build: 25428, date: "2026-09-22", title: "The sign-in log no longer kills the tab on Hunting + non-interactive",
    items: [
      { kind: "fixed", tool: "Sign-in log", text: "Reading the sign-in log on Hunting + non-interactive could kill the browser tab. The hunting sources have no server-side window cap, and on a large tenant an enforced read there is mostly legacy-protocol blocks of service accounts retrying every few seconds \u2014 hundreds of thousands of sign-ins in a week, every one of them held in the tab. A read that keeps its sign-ins now stops at 50,000 and says so: \u201cwindow stopped at 50,000 sign-ins \u2014 more than this window holds in the browser. Read a shorter period, or switch the source off non-interactive.\u201d A partial window that says it is partial, instead of a lost tab." },
      { kind: "improved", tool: "Sign-in log", text: "The read stops copying itself. Every slice that came back was joined to the result by rebuilding the whole array \u2014 on a long read that is hundreds of full copies, made at exactly the moment the tab is already holding everything read so far. The slices are appended instead: 400,000 sign-ins now accumulate in 6 ms rather than 165 ms, and without the throwaway copies in between. The result sort also no longer runs timestamps through a language-aware comparison meant for names (a smaller saving \u2014 about 4 ms in 50,000 \u2014 but the right comparison for an instant)." },
      { kind: "improved", tool: "Report-only impact", text: "Unaffected by the new ceiling on the hunting sources: its verdicts are summarised by Microsoft and folded in as they land, so nothing of the window is held in the tab. The ceiling applies only where the sign-ins themselves are kept \u2014 \ud83d\udea6 Sign-in log, \ud83d\udd75 Who is \u2026 to CA, \ud83c\udf0a the wave and \ud83d\udec2 Session controls \u2014 and each of them now names the reason a window was cut short." },
    ],
  },
  {
    build: 25427, date: "2026-09-22", title: "A clear active tool in both themes",
    items: [
      { kind: "improved", tool: "Navigation", text: "The active tool, its selected tab and the matching sidebar shortcut now use a solid dark fill in the light theme and a light fill in the dark theme, with contrasting text and icons. The selection stays visible while hovering and follows the current theme and branding." },
    ],
  },
  {
    build: 25426, date: "2026-09-22", title: "A flat dashboard with a clearer reading order",
    items: [
      { kind: "improved", tool: "Home", text: "The dashboard now has one flat statistics strip, findings beside a compact policy-context column, and checks separated by simple lines. Raised cards and shadows are removed; line icons match the workspace. The same information stacks on mobile, with the configuration map and advisories expandable below." },
      { kind: "improved", tool: "Home", text: "Findings still open their evidence in place. Supporting assessment details are expandable, context actions use separate native buttons, and baseline percentages explicitly describe the catalog match. This presentation change reuses the existing data and deferred checks; it adds no tenant requests or consent." },
    ],
  },
  {
    build: 25425, date: "2026-09-21", title: "What sign-in read is kept, and used",
    items: [
      { kind: "change", tool: "Home", text: "Sign-in has always read the named locations, authentication strengths and authentication contexts to resolve names, then thrown the responses away \u2014 and the home page called them unread. They are KEPT now, each with when it was read and whether it completed, and the provisional \ud83d\udee1 pass builds on them: the break-glass account is named instead of an id, phishing-resistant strengths are recognised, location hygiene is checked. The note under the band names only what is still unread \u2014 the Conditional Access settings, and any read that failed at sign-in. A failed read stays failed: nothing retries, nothing widens the sign-in scope, and the licence SKUs stay a separate, on-demand read." },
      { kind: "change", tool: "Home", text: "\ud83d\udcd0 CIS runs provisionally where both reads completed, marked Partial context with the licence read named as unread (P2-only controls assessed as applicable, as the tool does when the SKU read fails); otherwise it still only offers the run. The Snapshot context in the configuration map lists each read with its time or its failure. The context is cleared at sign-out and replaced on a tenant, account or demo/live change; the derived findings are invalidated with it." },
    ],
  },
  {
    build: 25424, date: "2026-09-21", title: "The configuration map",
    items: [
      { kind: "new", tool: "Home", text: "A CONFIGURATION MAP folds under the checks, from what is already in memory: the report-only review queue, oldest modification first (a review prompt, not proof of a forgotten rollout); recently modified policies with names and dates (who changed what is audit data); controls referenced by policies \u2014 MFA or strength, device, block, legacy-client, risk, location, session, workload identities \u2014 by Enabled / Report-only / Off, policy counts that overlap and count no protected people; and the snapshot context: the selected baseline with release, source and how it came to be active (chosen, matched, or the default), requirements matched / missing / outdated / in conflict, exclusion references as unique, occurrences and policies, and effective user impact, not checked until \ud83d\udeaa has run." },
      { kind: "new", tool: "Home", text: "SINCE YOUR PREVIOUS REFRESH: the second read of a session says what moved \u2014 added, modified and removed policy definitions, compared by id and normalised definition with modification dates left out, so a touched-but-unchanged policy is not a change. The first read says No earlier snapshot; the memory is cleared on sign-out and replaced on a tenant, account or demo/live change. Show the changed policies opens them in \ud83d\uddc2 Policies. Audit history is still needed to say who." },
      { kind: "fix", tool: "Home", text: "Signing out now drops the Overview with the session it belonged to; it used to keep the last tenant\u2019s numbers on the page until the next sign-in painted over them." },
    ],
  },
  {
    build: 25423, date: "2026-09-21", title: "A finding opens its evidence",
    items: [
      { kind: "new", tool: "Home", text: "Every finding on the home page is now a record with a stable id, its severity, the policies it names, an EVIDENCE STATE and the run or snapshot it came from. Press one and it opens in place: what was observed, the policies with their original names, scope, grant logic (AND / OR spelled out \u2014 OR means any one control satisfies the policy), exclusions and modification date, the suggested next step, a button into the owning tool, and Show these policies, which opens \ud83d\uddc2 Policies filtered to exactly those policies. The filter shows there as a chip and comes off with one press; it stays while you go Home and back." },
      { kind: "new", tool: "Home", text: "The evidence state says how far to trust a line: Policy snapshot (computed from the loaded policies, with the time), Partial context (a read the check needed was not made \u2014 understated, never invented), Run needed, or Previous snapshot (the result predates the last reload). A CIS result from before a reload now says so instead of vanishing. Three findings show; View all keeps the rest one press away." },
      { kind: "change", tool: "Home", text: "A policy count opens the policies it counts: the report-only tile opens \ud83d\uddc2 Policies filtered to report-only, the modified tile the list, with validate with sign-ins and who changed what as separate links. Configured but not enforced replaces one switch from passing on the CIS line \u2014 a report-only policy needs its sign-in impact reviewed, and the home page no longer reads as rollout advice." },
    ],
  },
  {
    build: 25422, date: "2026-09-21", title: "A snapshot header, and one paint per snapshot",
    items: [
      { kind: "new", tool: "Home", text: "The page opens with the tenant, when the policies were read, and POLICIES LOADED / ENABLED / REPORT-ONLY / OFF \u2014 four counts that stay on every screen size, each opening \ud83d\uddc2 Policies filtered to that state. The tall welcome and the duplicate Current snapshot panel are gone; the tool library sits below the Overview, closed until asked for, and remembers the choice." },
      { kind: "new", tool: "Home", text: "Three states that used to look the same: Reading policies\u2026 while a read is in flight; 0 policies loaded as a real answer with Read again, Start from a baseline and Import; and could not be re-read with the failure named and the earlier snapshot still shown. An empty tenant is no longer a missing dashboard." },
      { kind: "change", tool: "Home", text: "Your runs became Your checks: one compact row per tool \u2014 Not run this session, Previous snapshot, or the headline with its run number, time and completeness (a partial read is marked) \u2014 instead of three tall cards. The two advisories fold under the tiles." },
      { kind: "change", tool: "Home", text: "Off the sign-in path: the Overview paints once per snapshot, after the read time is settled, and an unchanged page is not redrawn (it was drawn four times per sign-in, once before the read time existed); the baseline comparison and the exclusion collection are cached on the snapshot and the active catalog; the configuration checks run after the first paint and are dropped if the snapshot moved under them. No Graph call, as before." },
    ],
  },
  {
    build: 25421, date: "2026-09-21", title: "What the home page says is what it knows",
    items: [
      { kind: "fix", tool: "Home", text: "The exclusions tile now adds up: it counts UNIQUE EXCLUSION REFERENCES and lists every kind \u2014 named locations and device platforms included \u2014 in how many policies. The subtitle used to sum to less than the number because two kinds were left out." },
      { kind: "fix", tool: "Home", text: "Unknown is never zero. A Licences result whose measures were not all read says Unknown \u00b7 incomplete read instead of 0 P1 shortfall; an exclusion result without a state count says the bypass count is not established instead of showing the length of a list." },
      { kind: "fix", tool: "Home", text: "No score from a provisional pass. Worth a look first says configuration checks \u2014 partial until \ud83d\udee1 Checks has run with its context read in full; only then does the configuration score appear, with the run time, and it is a count of findings, not effective protection." },
      { kind: "fix", tool: "Home", text: "A policy without a modification date is counted apart \u2014 date unavailable for N \u2014 never folded into no change; report-only reads last modified 30+ days ago, which is what the app knows." },
      { kind: "fix", tool: "Home", text: "The retirements are published advisories, shown as such: Microsoft-provided SMS and voice delivery retires for most users (internal guests included) on 1 February 2027 and for Global Administrators and external users on 1 July 2027; memberOf on 3 November 2026. Each carries its Microsoft source and the day it was checked, and the tenant impact reads not assessed until \ud83d\udcf5 or \ud83e\uddf7 has run \u2014 then it shows what that run found. Note: \ud83d\udcf5 itself still evaluates every user against the February date." },
    ],
  },
  {
    build: 25420, date: "2026-09-21", title: "Worth a look first",
    items: [
      { kind: "new", tool: "Home", text: "A WORTH A LOOK FIRST band between Tenant and Your runs: the highest-severity findings the loaded policy set shows, ranked by severity and then tool, at most six, each a button into the tool that owns it. The \ud83d\udee1 gap checks run over the loaded policies the moment the home page draws \u2014 they are pure over the policy set once their context is in hand. Without a \ud83d\udee1 run this session they run provisionally, with authentication strengths, named locations and the Conditional Access settings unread; the band says so, and the checks that need those reads stay silent or understate rather than invent. A \ud83d\udee1 or \ud83d\udcd0 result from before the last policy reload is not built on." },
      { kind: "new", tool: "Home", text: "\ud83d\udcd0 CIS is not guessed at: its trusted-location and licence controls fail without their reads, so without a run this session the band only offers the run; with one it says how many controls fail (Level 1 called out) and how many are one switch from passing. The \ud83d\udeaa app-exclusion comparison runs over the policy set too: apps excluded from an All-resources policy that no other enforcing policy reaches with equivalent coverage. The Zero Trust number sits in the band heading, labelled a configuration score, not effective protection." },
    ],
  },
  {
    build: 25419, date: "2026-09-21", title: "The home page says what it already knows",
    items: [
      { kind: "new", tool: "Home", text: "An OVERVIEW above the tool tiles once a tenant is loaded. It reads nothing beyond what sign-in already read: a Tenant band with the policy states, report-only policies untouched for more than 30 days, what changed in the last 30 days, the baseline match with what is missing, outdated or in conflict, and the CONFIGURED exclusions \u2014 labelled configured, never effective, because who a policy reaches is a read that belongs behind a Run button. The two dated retirements count down beside it. Every tile opens the tool that owns it." },
      { kind: "new", tool: "Home", text: "A Your-runs band under it: one card per on-demand tool \u2014 \ud83d\udeaa Exclusion analyzer, \ud83d\udd0d Gap analyse, \ud83c\udfab Licences \u2014 with the headline number, the run it came from, when, and how complete the read was. A card turns amber when the policies were reloaded after its run; a tool not run this session says so and offers Run. This is the run descriptor from build 25412 doing its job on the front page." },
    ],
  },
  {
    build: 25418, date: "2026-09-21", title: "What narrows the grid is a chip, not a side effect",
    items: [
      { kind: "improved", tool: "Exclusion analyzer", text: "Pinning a row or a policy used to change the grid silently and announce itself in a banner that appeared out of nowhere. It puts a removable chip in the toolbar now, beside the type chips \u2014 one place owns what is narrowing the view, and clicking the chip removes it. The banner above the grid is only the selected-policy strip: the full name, state, controls and exclusion count of the picked column." },
      { kind: "improved", tool: "Exclusion analyzer", text: "Pinning one row AND one policy draws the answer instead of a grid. That is a question about one pair, and a full-width grid with twelve headers and a single mark in it was a poor way to answer it. The evidence card for the pair is shown instead, with Open policy and View members on it; remove either chip to get the grid back." },
      { kind: "improved", tool: "Exclusion analyzer", text: "Below 700 pixels the Matrix tab is not offered. The Exclusions list carries the same facts, ranked, and a rotated-header grid on a phone was never readable." },
    ],
  },
  {
    build: 25417, date: "2026-09-21", title: "The grids work by touch and by keyboard",
    items: [
      { kind: "new", tool: "Exclusion analyzer", text: "Every marked cell in the Matrix and Effective users grids is a button that opens an EVIDENCE card: who, why (named directly, member of which excluded group, through which nested group or a route that could not be read), the policy\u2019s state, and the verdict \u2014 effective bypass, configured only or not established for a user; the coverage verdict for an excluded app; the odd-one-out sentence for a gap. The card offers Open policy, View members, Only this row and Only this policy. The same words used to be a hover title, which a finger never sees and a keyboard never reaches." },
      { kind: "improved", tool: "Exclusion analyzer", text: "Row labels and column headers are real buttons, and the arrow keys walk the grid. One cell holds the tab stop at a time, so a large grid is not two thousand presses of Tab; Home and End jump to the ends of a row. Measured before this build: 26 clickable things in the matrix and 17 in Effective users, of which one and zero could be reached by keyboard." },
      { kind: "improved", tool: "Exclusion analyzer", text: "Column headers are capped at 110 pixels instead of 237 pixels of rotated text. When a column is picked, the strip above the grid carries the full policy name, its On / Report-only / Off state, the controls it requires, its exclusion count and an Open policy button \u2014 the header no longer has to. A legend above each grid says what clicking a row, a header and a cell does, not only what the symbols mean." },
    ],
  },
  {
    build: 25416, date: "2026-09-21", title: "Two controls that did not work as controls",
    items: [
      { kind: "fixed", tool: "Exclusion analyzer", text: "The group member button in the matrix could not be clicked. It was a 13-pixel line inside the row\u2019s one-line, clipped sublabel, so a normal click landed on the row\u2019s filter target instead and the member dialog only ever opened from the Exclusions list. It is now its own button on its own line under the group name, sized to be hit with a pointer or a finger." },
      { kind: "fixed", tool: "Exclusion analyzer", text: "Full screen kept the pager outside the modal. The toolbar, the chips and the grid moved in; the page controls stayed behind the overlay, so a long Effective users list showed its first page with no way to reach the second. The pager moves in with everything else." },
    ],
  },
  {
    build: 25415, date: "2026-09-21", title: "What a member count means, said in the tool",
    items: [
      { kind: "improved", tool: "Exclusion analyzer", text: "Two questions that were answered in one Help bullet are now two. WHO is excluded: every excluded group is expanded to its TRANSITIVE members, so a user who is only in a group nested inside the excluded group is counted \u2014 exactly the set Conditional Access evaluates \u2014 read in full with no cap, users only, and a group whose membership cannot be read stops the scan instead of publishing a smaller number that looks clean. HOW each person got there is a separate read with its own completeness: the first 40 nested groups per run are resolved by name and anything else says PATH NOT RESOLVED, so a large group can honestly read membership exact, some paths unresolved. The two populations that are deliberately NOT expanded \u2014 excluded directory roles and guest or external clauses \u2014 are named rather than left as a silent zero." },
      { kind: "improved", tool: "Exclusion analyzer", text: "The group member dialog says the same thing where the question actually comes up: a line under the counts states that the list is transitive membership including users who are only in a nested group, and, where the route could not be read, that the count is still complete while those paths are not." },
    ],
  },
  {
    build: 25414, date: "2026-09-21", title: "A scan in flight owns the screen",
    items: [
      { kind: "fixed", tool: "Exclusion analyzer", text: "Reopening the tool while a scan was running painted the RUN EXCLUSION SCAN prompt underneath the busy panel, with the toolbar and its export buttons beside it. Since build 25412 the tool publishes nothing until the read finishes \u2014 which is what stops a half-built result being shown \u2014 so every re-entry during the read found no result and fell back to the idle screen. The idle screen and the result renderer now stand aside while a read is running, and the toolbar is hidden for its duration: search, the tab picker, full screen and both exports act on a published result, and during a read there is not one yet." },
    ],
  },
  {
    build: 25413, date: "2026-09-21", title: "Cohorts, and a grid that shows the odd one out",
    items: [
      { kind: "new", tool: "Gap analyse", text: "A COHORTS tab. Users whose state is identical across every policy in the run are one row \u2014 the same collapsing the Exclusion analyzer has always done for exclusion patterns. A tenant of thousands reads as a handful of cohorts plus its outliers, a cohort of one sorts to the top because that is the row worth reading, and opening a cohort lists the people in it. Paging a table nobody can read is a slower way of showing the same thing; this changes what the screen is for." },
      { kind: "improved", tool: "Exclusion analyzer", text: "The list is the default view now, and the matrix is the expert one. A grid is a poor inventory \u2014 on the demo tenant it is 96 cells with 16 marks, and five of the eight exclusions appear in exactly one policy, which is a list item wearing a grid costume. What a grid does that nothing else can is show the exception, so it does that outright: where most policies carry an exclusion the shared pattern is muted and the policies that do NOT carry it are marked, with a line naming them." },
      { kind: "fixed", tool: "Gap analyse", text: "The users table stopped looking every rendered row up in the whole report. Each row called indexOf to recover its own position, which makes the render quadratic in the number of users \u2014 on a 50,000-user probe that is billions of comparisons before a single cell is drawn. The filter already knew the indices; it passes them through." },
    ],
  },
  {
    build: 25412, date: "2026-09-21", title: "A result remembers which run made it",
    items: [
      { kind: "fixed", tool: "All tools", text: "Refresh left stale results standing. Reloading the policies cleared \ud83d\udd0d Gap analyse and left \ud83d\udeaa Exclusion analyzer, its user list, the \ud83c\udfab Licences result and its context exactly where they were \u2014 so the screen showed the previous snapshot under a freshly reloaded tenant, and Export CSV wrote the old policies out while the tool itself said no policies were loaded. A reload, a tenant change or a demo switch now drops every result computed from the previous snapshot." },
      { kind: "new", tool: "All tools", text: "Every result carries a strip saying what it was computed FROM: tenant, the time the policies were read, how many policies and in which states, the population, how complete the read was, and a run number. If the policies are reloaded while a result is on screen, the strip turns amber and says so rather than letting the numbers quietly age." },
      { kind: "fixed", tool: "Exclusion analyzer", text: "A rescan publishes nothing until it finishes. The model was assigned before group resolution completed while the PREVIOUS run\u2019s user rows were still in place, so reopening the tool during a slow rescan showed a half-built result with the old user total \u2014 and its export buttons worked." },
      { kind: "fixed", tool: "Gap analyse", text: "Stopping a run says STOPPED. The error handler called the status helper, which called the same cancellation guard that had just failed, so the stop raised a second uncaught error and left the status reading Evaluating. Two jobs could also be started at once, because the Run button being enabled was treated as the busy state and a scope change re-enabled it mid-run." },
      { kind: "fixed", tool: "Gap analyse", text: "The exported report describes the run it contains. Its header came from the form, so changing All users to Guests and ticking report-only without rerunning rewrote the description of a file still holding the original users and the original policies. It reads the run descriptor now, and names the run and the snapshot time." },
    ],
  },
  {
    build: 25411, date: "2026-09-21", title: "Seats owned is not the same as people licensed",
    items: [
      { kind: "fixed", tool: "Licences", text: "The bar drew seats PURCHASED and called it targeted users licensed. Every one of those seats can be unassigned, or assigned to somebody outside the scope, so the screen could read 500 of 500 licensed directly above a named list of unlicensed users. Three measures now, each named: estimated demand, seats purchased, and the entitlement actually ASSIGNED to the targeted identities \u2014 with a purchasing shortfall and an assignment remediation stated as the two different actions they are." },
      { kind: "fixed", tool: "Licences", text: "An excluded guest could take a member out of scope. For an All-users policy the size is member count minus the resolved exclusions, and those exclusions come from groups and roles that also hold guests and service principals \u2014 subtracting them from a MEMBER count is arithmetic across two different populations. A one-member tenant excluding one guest reported 0 users in scope and 1 gap user for the same policy. Numerator and denominator are the same eligible population now." },
      { kind: "improved", tool: "Licences", text: "A zero gap over an incomplete read no longer says everyone is licensed. Where a group, role or user read did not complete, the export says NO GAP FOUND IN THE RESOLVED SCOPE and calls the result incomplete \u2014 the opposite finding from nobody being in the gap." },
      { kind: "fixed", tool: "Licences", text: "Mailbox states say what was read. Access denied on a mailbox read was being turned into likely shared or resource, and shared mailboxes were labelled NEVER LICENSED with advice to disable or exclude the account. A denied read is now MAILBOX READ DENIED, purpose not established, with a pointer to the Exchange admin center; a userPurpose returned by Graph is named as such, with the note that shared mailboxes can need licensing for size, archive or hold and should stay sign-in blocked. No mailbox classification recommends removing Conditional Access from an account." },
      { kind: "improved", tool: "Licences", text: "The tab states the population it counted \u2014 member users, tenant-wide, guests excluded, policies On and Report-only \u2014 so the difference from a scoped Coverage run is visible rather than puzzling. Insider risk counts as a P2 condition in both tabs; Coverage used to leave it out." },
    ],
  },
  {
    build: 25410, date: "2026-09-21", title: "Listed in an exclusion is not the same as bypassing",
    items: [
      { kind: "fixed", tool: "Exclusion analyzer", text: "Effective users counted everybody named in an exclusion, whether or not the policy targeted them. A policy scoped to the Finance group that also excludes the break-glass account never addressed that account \u2014 the shared scope check has always called that NOT ADDRESSED, and this tool disagreed with it. Every cell is now one of three: an effective bypass (the policy would otherwise have included them), CONFIGURED ONLY (listed, but never in scope), or NOT ESTABLISHED, which is what an include side naming a group or role this scan never read honestly is. The head counts all three." },
      { kind: "improved", tool: "Exclusion analyzer", text: "Excluded directory roles are counted as NOT EXPANDED rather than contributing nothing. A role exclusion takes real people out of a policy; expanding role members is a separate read, so the tool says how many roles it did not expand instead of leaving a silent zero that reads like an empty exclusion." },
      { kind: "fixed", tool: "Exclusion analyzer", text: "An external-user exclusion keeps its whole clause. Two policies excluding B2B collaboration guests from two DIFFERENT partner tenants used to collapse into one row and both raised the all-guests-and-external-users flag. The types, the tenant kind and the named tenants are kept, a narrower clause is its own exclusion with its own Medium flag, and High is reserved for a clause that really does exclude every external user." },
      { kind: "fixed", tool: "Exclusion analyzer", text: "Nesting provenance follows its continuation links. The direct-member read consumed one batch page, so on a group with more than one page of members every direct member on page two was reported as coming in through a nested group \u2014 sometimes while zero nested groups had resolved. Membership completeness and PATH completeness are now tracked apart: a route that could not be read says PATH NOT RESOLVED instead of a made-up nesting route, and a group beyond the 40 nested-group cap says so." },
    ],
  },
  {
    build: 25409, date: "2026-09-21", title: "One answer to \u201cis this covered?\u201d",
    items: [
      { kind: "improved", tool: "Gap analyse", text: "A bypass is called COVERED only when another enabled policy gives that person the same protection. Until now one shared grant control was enough: a user excluded from a policy requiring MFA AND a compliant device was reported as covered by a policy requiring MFA alone. Expanding a user now shows one of four answers per bypassed policy \u2014 equivalent coverage, partial coverage with the missing requirement named, no equivalent coverage, or not established \u2014 and anything short of established equivalence still counts as risky, because \u201ccould not tell\u201d is not a reason to stop showing a bypass." },
      { kind: "improved", tool: "Exclusion analyzer", text: "The same comparison answers the app question. An app excluded from an All-resources policy used to count as covered when some enabled policy carried any grant control and looked broad enough on its include side \u2014 its own exclusions were never subtracted, its platforms and controls never compared. A policy scoped to Windows, excluding the one user who mattered and requiring only a compliant device now reads PARTIAL with those three reasons named. Office 365 and Microsoft Admin Portals are resource collections and say so rather than being skipped without a word." },
      { kind: "improved", tool: "Gap analyse", text: "The coverage funnel says what it can prove. Two stages are renamed to TARGETED BY AN ENABLED POLICY and TARGETED BY AN ENABLED MFA POLICY: a policy demanding MFA of one app at high sign-in risk targets the user, which is not the same as MFA on every sign-in. Enforced is kept for What-If and sign-in evidence, and the users table column is MFA POLICY." },
      { kind: "fixed", tool: "Gap analyse", text: "Two policies with the SAME display name no longer share one matrix cell. Results were keyed by name, so an included policy and an excluded policy called the same thing collapsed into one entry and both columns showed the excluded state, while clicking either opened whichever policy came first. Everything is keyed by the immutable policy ID now, and a duplicated name carries a short ID in its column header." },
      { kind: "improved", tool: "Exclusion analyzer", text: "A verdict where a boolean used to be: the row subtitle counts how many policies have no equivalent coverage, how many are partial and how many could not be established, instead of one \u201cno other coverage\u201d number that covered all three." },
    ],
  },
  {
    build: 25408, date: "2026-09-21", title: "The preview scrolls on its own",
    items: [
      { kind: "improved", tool: "All tools", text: "In every tool with a results list beside a detail panel \u2014 \ud83d\udd53 Changes, \ud83d\udea6 Sign-in failures, \ud83c\udf10 Named locations with the four tools folded under it, \ud83d\udeaa Exclusion analyzer, \ud83d\udd17 User or Group analyzer and \ud83d\udcc4 Policies \u2014 THE TWO SIDES NOW SCROLL SEPARATELY. Reading to the bottom of a long detail used to scroll the whole page, so the results went off the top and picking the next one meant scrolling all the way back up; twenty change events with a full diff each made the page thousands of pixels tall and the list unreachable from most of it. Each side is its own scrollbar now, both pinned directly under the screen's own toolbar, so the list stays on screen however far into a detail you read \u2014 and the toolbar, the search and the filters stay where they are." },
      { kind: "improved", tool: "Policies", text: "The policy detail panel beside the table scrolls the same way: the table keeps its place while a six-section policy is read through, and the panel starts at the top of each policy you open instead of wherever the last one was left. Switching between the panel's own sections keeps your place in that section, which is what makes them worth switching between." },
      { kind: "fixed", tool: "All tools", text: "A flick past the end of a panel no longer carries the page with it, and the panes are measured against the screen's visible height rather than its full height \u2014 so on a phone, where the browser's address bar comes and goes, the bottom of a pane is not left underneath it. Below 900 pixels nothing changes: the list and the detail are still one column and one scrollbar, because a second scrollbar inside a phone screen is a trap rather than a convenience." },
    ],
  },
  {
    build: 25407, date: "2026-09-21", title: "Production is 321",
    items: [
      { kind: "improved", tool: "Help", text: "Production is build 321. Queue item 228 is out: the \u2699 control on the sign-in card, so a customer tenant or your own app registration can be signed in with from the card itself instead of from a file. Item 229 stays on this channel FOR GOOD \u2014 it is the per-host default that makes this beta site sign in with the publisher's own single-tenant registration, and a production build carrying it would be shipping somebody else's tenant ID to every copy. \ud83d\ude9a Waiting for production now holds 224 and 34, the \ud83d\udcd0 CIS Benchmark guard and its Help section, and 230, 231 and 232. Item 229 moves to Staying on this channel, where a thing that can never be ticked belongs \u2014 it was sitting in the queue offering itself for promotion on every export." },
      { kind: "fixed", tool: "Help", text: "Two queue items had both been numbered 230 \u2014 the Workspaces layout batch, which claimed it first, and the external-user-types scope fix added alongside it. Promotions are asked for by number, so a number that means two things means neither: the scope fix is item 232 now and the Workspaces batch keeps 230. Nothing already exported changes meaning." },
    ],
  },
  {
    build: 25406, date: "2026-09-21", title: "Lists and details share one workspace",
    items: [
      { kind: "improved", tool: "Policies", text: "List opens full policy settings beside the results, with Settings, Assignments, Conditions, Controls and Definition tabs. Original policy names remain intact. Open wide retains the existing actions and returns to the selected policy." },
      { kind: "improved", tool: "Several tools", text: "Sign-ins, Changes and Policy building blocks use a resizable results list with a detail panel. Exclusion analyzer adds an Exclusions list alongside its matrix. User/Group references and sweep results use the same layout, keeping incomplete-read evidence visible. Small screens show details with Back to results." },
      { kind: "improved", tool: "Interface", text: "Navigation, tool tiles, headings and action markers use matching flat line icons in the active theme. Existing matrices, confirmations and exports remain available." },
    ],
  },
  {
    build: 25405, date: "2026-09-21", title: "A policy can no longer go missing from her list",
    items: [
      { kind: "fixed", tool: "Who is … to CA", text: "A policy that reaches her was missing from \ud83d\udd75 altogether. If its guest scope names specific external-user types \u2014 Guests & external users: Service provider users, which is what a tenant with a CSP partner has \u2014 the scope check needed an external-user type nobody ever gave it, so it answered that it could not tell. That answer is a fourth state, and the filter chips only knew three: the row was in the table under All and under nothing else, missing from Reaches her, Excluded and Not targeted alike. The giveaway was arithmetic \u2014 the three counts did not add up to All. The type is worked out now from the account itself, so these policies resolve: a principal who holds an account in this tenant cannot be a service provider user or a direct-connect user, because neither of those has one." },
      { kind: "improved", tool: "Who is … to CA", text: "When scope genuinely cannot be decided \u2014 an external-user type or home tenant that is not knowable from here, or a membership list that came back incomplete \u2014 the state is kept rather than guessed, and it is now visible: an amber Unknown scope chip that appears when there is something in it, a count on the policies tile, a place in the sort above Not targeted, and a callout saying which half could not be decided and that Microsoft's own What If settles it. The chips shown always add up to All." },
      { kind: "fixed", tool: "All tools", text: "The same scope check answers \u26a1 CA validator, \ud83c\udf0a the wave, \u2696 Compare users and \ud83d\udcca Analyze, so all four stop reporting unknown scope on policies that name external-user types, and all four agree about the same person." },
    ],
  },
  {build:25404,date:"2026-09-21",title:"Original policy names in T36",items:[{kind:"improved",tool:"Who is … to CA",text:"Policy references show the full original name, including its own CA number. Removes the number-only labels from the previous build and omits an additional ENCA sequence prefix. The policy detail heading also uses the original name without that prefix. T36 remains in the navigation rail."}]},
  {build:25403,date:"2026-09-21",title:"T36 in the navigation rail",items:[{kind:"improved",tool:"Who is … to CA",text:"T36 has a shortcut in the navigation rail. Policy links in its user, group and comparison views display the CA policy number; policies without a CA number retain their name. Links still open the original policy details."}]},
  {build:25402,date:"2026-09-21",title:"All tools on Overview and connection identity",items:[
    {kind:"improved",tool:"Navigation",text:"Overview lists every tool in expandable groups, including Guided rollout and Changes as full tool cards. Permissions in this session opens as its own workspace. Appearance is now labelled Theme."},
    {kind:"improved",tool:"Connection",text:"The account menu shows the configured app client ID and, when readable, its name, owner tenant ID and whether the registration is in this tenant or another tenant. Multitenant status comes from registration metadata. Metadata lookup is silent and read-only; unavailable information is labelled explicitly."}
  ]},
  {
    build: 25401, date: "2026-09-21", title: "Workspaces: one layout across the tools",
    items: [
      { kind: "improved", tool: "Navigation", text: "The Workspaces layout brings a compact navigation rail, persistent Overview and tool tabs, recent tools for this session and a searchable All tools library. The header uses the active logo, product name and theme colours. Tenant identity and the demo label follow the actual session; signing out clears recent tools and hides workspace navigation. The existing permission overview, branding settings, theme control and sign-in connection choices remain available." },
      { kind: "improved", tool: "Policies", text: "Click a policy to open its full details in a wide, centred window: users, target resources, network, conditions, grant controls and sessions, with the original definition available below. Existing documentation, backup, assignment, policy-state and What-if actions keep their own confirmation flows. Search and selection stay in place when the window closes." },
      { kind: "improved", tool: "Several tools", text: "Tool headings, tabs, filters, action bars, result panels and dialogs share the same visual style. Matrices, comparisons and forms retain their useful layouts. The settings stack into one column on mobile; the Teams devices prefix field fits narrow screens." },
    ],
  },
  {
    build: 25400, date: "2026-09-21", title: "The beta site signs in with its own single-tenant registration",
    items: [
      { kind: "improved", tool: "Sign-in", text: "This pre-production site now signs in, by default, with a single-tenant app registration in the publisher's own directory rather than with the multi-tenant application the hosted site uses. Beta is where a registration change is tried first, and trying it on the application every tenant signs in with is not trying it. Nothing changes on the hosted site or on a self-hosted copy: the default is keyed on this host's name alone, and everywhere else falls through to the registration the copy ships with. The \u2699 connection control still outranks it, so another tenant or another registration is one choice away." },
    ],
  },
  {
    build: 25399, date: "2026-09-21", title: "The sign-in card chooses the tenant and the app registration",
    items: [
      { kind: "new", tool: "Sign-in", text: "You can now sign in to another tenant, or with your own app registration, from the sign-in card itself \u2014 the \u2699 control under the Sign in button. A connection is a name, an optional Application (client) ID and a tenant (a tenant ID, a verified domain, or organizations for any work or school tenant); leave the client ID empty to keep the registration this copy ships with and change only the directory you sign in to, which is what a customer tenant needs. Connections are saved in this browser, switched from a list, and Default always restores what the copy was served with. Until now the only way to change either was to edit js/authConfig.js or serve a js/authConfig.local.js beside it \u2014 a deployment-time act that changes the file every visitor gets; that file still works and is still the right thing for an organisation standing up its own copy." },
      { kind: "improved", tool: "Sign-in", text: "The card says which registration it is about to use, and a failed sign-in names the connection it was attempted with \u2014 a failure against your own app and one against the shipped app used to read identically, which sent people to check the registration in the file rather than the one actually used. The redirect-URI error also points at the right registration, and the panel states the exact SPA redirect URI to register, selectable." },
      { kind: "improved", tool: "Sign-in", text: "The Multi-tenant / Single-tenant line and the self-hosted notice follow the chosen connection, so the card cannot describe one registration while signing in with another. What a connection may set is deliberately only those two things: never the permissions asked for, and never which Graph endpoint is called." },
    ],
  },
  {
    build: 25398, date: "2026-09-18", title: "Production is 320",
    items: [
      { kind: "improved", tool: "Help", text: "Production is build 320. \ud83e\uddec Baseline pairs a CA number that the catalog uses more than once one policy to one policy, so a policy the tenant already has is no longer reported as new and \ud83d\udce5 Import baseline no longer offers to create it. What stays on this channel is \ud83d\udcd0 CIS Benchmark \u2014 the tool, its tenant gate and its Help section \u2014 and this queue." },
    ],
  },
  {
    build: 25397, date: "2026-09-18", title: "A baseline policy the tenant already has is no longer reported as new",
    items: [
      { kind: "fixed", tool: "Baseline", text: "\ud83e\uddec Baseline no longer reports a policy as new when the tenant already has it. Joey Verlinden's repository numbers more than one policy CA005 \u2014 the AnyPlatform copy and the iOS/Android one, and CA006 the same way \u2014 and the comparison stopped looking at that number as soon as the first of them had matched. The second row read not present in this tenant with its own policy two lines above it, and \ud83d\udce5 Import counted it among the policies to create. Each baseline policy is now paired with a tenant policy of its own; the row whose exact name is in the tenant claims first, so the result does not depend on the order Graph returns; and the warning that two policies share a CA number is kept for the copies the catalog does not account for." },
    ],
  },
  {
    build: 25396, date: "2026-09-18", title: "Production is 319",
    items: [
      { kind: "improved", tool: "Help", text: "Production is build 319. Queue item 226 is out: on a self-hosted deployment the deployment's own logo is the first one drawn, rather than the product's appearing for a moment on a first connect. It went to production without the usual soak on this channel, because a customer instance was showing the wrong mark to its own users. 🚚 Waiting for production holds 224, the per-tenant 📐 CIS Benchmark guard, and 34, the CIS Help section that travels with it." },
    ],
  },
  {
    build: 25395, date: "2026-09-18", title: "The deployment's own logo is the first one drawn",
    items: [
      { kind: "fixed", tool: "Self-hosting", text: "A BRANDED INSTANCE STILL SHOWED THE PRODUCT LOGO FOR A MOMENT ON A FIRST CONNECT. The before-first-paint half put the deployment's mark on screen with a CSS content rule, and a content rule only PAINTS OVER an image — it does not stop the element loading the one the markup names. Measured on a branded deployment, the login mark had still fetched and decoded the product SVG: it was the element's real image, and the replacement only covered it once ready, so a cold start could show the wrong mark first. An engine that does not honour content on an image never covered it at all. The branded address is now set on the image ITSELF, as the parser creates it and before anything can be painted, so the product mark is never the element's image on a branded instance. The content rule stays as the second of two, because neither is sufficient in every browser and both carry the same value. A deployment with no branding, and any logo that fails the data-address guard, are exactly as they were." },
    ],
  },
  {
    build: 25394, date: "2026-09-18", title: "Production is 318",
    items: [
      { kind: "improved", tool: "Help", text: "Production is build 318. Queue item 225 is out: a branded self-hosted instance names itself in the browser tab and in the sign-in heading, instead of naming the publisher there. 🚚 Waiting for production holds 224, the per-tenant 📐 CIS Benchmark guard, and 34, the CIS Help section that travels with it." },
    ],
  },
  {
    build: 25393, date: "2026-09-18", title: "A branded instance names itself in the browser tab",
    items: [
      { kind: "fixed", tool: "Self-hosting", text: "A SELF-HOSTED INSTANCE WITH ITS OWN BRANDING STILL SAID LIMON-IT IN THE BROWSER TAB, and there was nothing the branding gear could do about it. The tab and the login heading are chrome, but both borrowed the NEUTRAL product strings — the ones that exist so an export carries the product credit whoever is signed in, and which deliberately ignore an override. So the title read the publisher\u2019s name in every tab, every bookmark and every screenshot somebody shared, and the login heading fell back to the publisher\u2019s title unless the Login title box was filled in by hand, however carefully the Product name and Long name had been set. Both now read the active look. The export credit is untouched and still neutral, which is the whole point of an override only changing chrome: a deployment brands its own chrome and never claims authorship of the tool. Nothing changes on a copy with no branding set." },
    ],
  },
  {
    build: 25392, date: "2026-09-18", title: "Production is 317",
    items: [
      { kind: "improved", tool: "Help", text: "Production is build 317. The two items this channel was holding have been ported: a \ud83d\udc6f Duplicates set that needs review carries a Reviewed tick that releases it for merging, the popup no longer scrolls the page behind it and keeps its place, and a branded self-hosted instance is branded on the first paint instead of showing the image's own look for a moment. What stays here is \ud83d\udcd0 CIS Benchmark \u2014 the tool, its tenant gate and its Help section \u2014 which is beta-only by design, and this queue itself." },
    ],
  },
{
  build: 25391,
  date: "2026-09-18",
  title: "📐 CIS is beta and CloudFellows only, and out of production",
  items: [
    {
      kind: "fixed",
      tool: "CIS Benchmark",
      text: "📐 CIS Benchmark alignment (T21) is shown only in the tenant whose benchmark work it is. It was beta-only through a guard that reads the HOST name, and the wholesale port to production 315 carried the tool's files along with everything else: on the production host the tab stayed hidden, but any other host serving that build — a self-hosted instance above all — showed it. Production build 316 takes the tool out of that build completely, and on this channel the tab, its command-palette entry and its links appear only when the signed-in tenant's verified domains include cloudfellows.dev. The tenant is read from the organization rather than from the account, so an administrator invited as a guest is judged by the tenant they are in; demo mode is not that tenant, because this site is reachable by anyone.",
    },
  ],
},
{
  build: 25390,
  date: "2026-09-18",
  title: "Reviewed releases a held duplicate, and a branded instance is branded on the first paint",
  items: [
    {
      kind: "improved",
      tool: "Policies",
      text: "A 👯 Duplicates set that needs review now carries a Reviewed tick. Copies that differ in their conditions, controls or guest scope are still held back — keeping one of those is a security decision — but ticking Reviewed releases that set for selection and merging like any other. The report records that it was released by hand and what had differed, and the refusal that the copy being deleted is the only enforcing one is not lifted by it.",
    },
    {
      kind: "fixed",
      tool: "Policies",
      text: "The 👯 Duplicates popup keeps its place. The page behind it no longer scrolls while it is open, the list no longer jumps back to the top when you tick something — 27 sets on one tenant made that unusable — and closing a comparison comes back to the set it was opened from.",
    },
    {
      kind: "fixed",
      tool: "Self-hosting",
      text: "A branded instance no longer shows the default look on a first visit. The branding file is fetched by the app, and a fetch cannot finish before the page paints, so the first visit in a browser painted the image's own identity and swapped a moment later — on Azure Container Apps, with a cold start in front of the fetch, long enough to read. The container now writes the deployment's branding into js/selfhost-boot.js at start, the same way it writes your app registration into js/authConfig.js, so the first paint is already yours. It works for a mounted branding file as well as for ENCA_BRANDING, a start without branding removes the block again, and a host with no entrypoint is unchanged.",
    },
  ],
},
  {
    build: 25389, date: "2026-09-18", title: "Production is 315",
    items: [
      { kind: "improved", tool: "Help", text: "Production is build 315. Everything this channel gathered since 312 has been ported: the twenty-two queue items 200 to 221, from the P1 reliability work packages through the sign-in store, the streaming report-only forecast, Housekeeping duplicates, the Joey Verlinden import by name, the CA groups baseline counting and the group analyzer sources. 🚚 Waiting for production now holds one item, 34, the CIS Help section, which stays behind with the beta-only CIS tab it describes. R58 Keep sign-ins on this device moves to Now on the roadmap, reading live · beta 25378 · production 315." },
    ],
  },
{
  build: 25388,
  date: "2026-09-18",
  title: "Which copy of a duplicate is the newer one",
  items: [
    {
      kind: "improved",
      tool: "Policies",
      text: "👯 Duplicates says which copy the later import made. Two runs on the same day gave both rows the same date — 27 sets on Courseware all read created 2026-09-17 — so each row now carries the created time to the minute in your own timezone and a newer or older marker for its set, plus the changed time when a copy was edited after it was made. Equal timestamps, or a copy the directory gave no created time for, get no marker rather than a guess.",
    },
    {
      kind: "fixed",
      tool: "Policies",
      text: "A tick reading “Users included: None” is gone. None is Graph's placeholder for “no users are included”, not a principal, so it is never offered as something to bring across to the policy you keep.",
    },
  ],
},
{
  build: 25387,
  date: "2026-09-18",
  title: "The same policy twice, found and merged",
  items: [
    {
      kind: "new",
      tool: "Policies",
      text: "👯 Duplicates, beside 🧹 Housekeeping: the policies this tenant holds under one name. Housekeeping reads versions and needs one in the name, so a baseline that does not version its names — Joey Verlinden's — left a second import sitting beside the first with nothing saying so. Courseware carried CA004-Global-…-AuthenticationFlows twice: CA018 Off on the deploy group, CA019 Report-only on All users.",
    },
    {
      kind: "new",
      tool: "Policies",
      text: "Merging is a decision you make, not one the tool makes: pick the copy to keep, tick what to bring across from the other — include groups, exclusions, directory roles, the state — and the rest are deleted. Every tick says what it changes and whether it widens who the policy reaches, and 🔍 Compare opens the same field-by-field view Housekeeping uses. A set whose copies differ in their conditions, controls or guest scope is never merged: keeping one of those is a security decision, and the set says so.",
    },
    {
      kind: "improved",
      tool: "Policies",
      text: "Before anything is written: a plan of what is patched and what is deleted, a JSON backup of the policies going, the typed DELETE, the run ledger with ■ Stop, and a Markdown report. The copy that is On is never the one deleted while the copy you keep is not — that set is refused with the reason on it. A deleted policy is restorable for 30 days in ♻️ Recycle bin.",
    },
  ],
},
{
  build: 25386,
  date: "2026-09-17",
  title: "E-Admins and deploy groups count as the baseline's under every baseline",
  items: [
    {
      kind: "fixed",
      tool: "Conditional Access groups",
      text: "With Joey Verlinden's baseline active, the CAD-SEC-U-DG deploy groups an import stages on and the E-Admins groups (Emergency_Access1 and 2, the break-glass group) were listed as not in the baseline. Both belong to every baseline, so they now count as present and the row says “every baseline”. A group an E-Admins policy includes counts as an E-Admins group too.",
    },
    {
      kind: "improved",
      tool: "Conditional Access groups",
      text: "Three more kinds of name count as Joey Verlinden's: the names his repository gives its group files (CA403-Guests-…), his example include group APP_Microsoft365_E5, and the exclusion group his naming rule gives a policy this tenant has under an older release name (CA005 …AppEnforcedRestrictions on Courseware). Only a group none of this explains stays under Not in the baseline, and the All groups scope now classifies unreferenced groups the same way.",
    },
    {
      kind: "fixed",
      tool: "Conditional Access groups",
      text: "The warning that this tenant's policies carry names from the CloudFellows baseline no longer counts the six E-Admins policies, which every baseline expects.",
    },
    {
      kind: "improved",
      tool: "Conditional Access groups",
      text: "Under Joey Verlinden's baseline, Baseline + templates expects the Emergency_Access pair, which the shared E-Admins policies name, and Create makes it from the CloudFellows template. Deploy groups are recognised but never reported missing.",
    },
    {
      kind: "improved",
      tool: "Protect exclusions",
      text: "Under Joey Verlinden's baseline, Emergency_Access1, Emergency_Access2 and CAB-SEC-U-BreakGlass have a vault now (CA-RMAU-BreakGlass), and a CAD-SEC-U-DG deploy group goes to the unit of the persona its code names when his baseline has that persona. They all read unmapped before.",
    },
    {
      kind: "improved",
      tool: "Baseline",
      text: "After a baseline switch, the leftovers list no longer offers a CAD-SEC-U-DG deploy group or an E-Admins group: every baseline uses them.",
    },
  ],
},
{
  build: 25385,
  date: "2026-09-17",
  title: "Import reads back patiently, and takes only what the policies name",
  items: [
    {
      kind: "fixed",
      tool: "Import",
      text: "A policy that was just created is no longer reported as failed because Conditional Access did not know it yet. The six E-Admins policies on Courseware were created, and the read that followed each one answered “does not exist”. Reads after a write are now repeated for up to about 20 seconds; a policy that is still unreadable after that is reported as created but not verified, with its id, and importing again skips it.",
    },
    {
      kind: "fixed",
      tool: "Import",
      text: "An import no longer creates an authentication context that no chosen policy uses. The E-Admins import created “Strong Authentication for PIM” (c3) because an id in the files happened to contain the letters c3; locations, strengths, contexts and terms of use are now taken only when a policy names them exactly.",
    },
    {
      kind: "fixed",
      tool: "Import",
      text: "The groups the E-Admins policies name (Emergency_Access1 and 2, the break-glass group) are filed in the break-glass restricted unit instead of the Admins one, and an E-Admins policy no longer pulls the CAD-SEC-U-DG-ADM deploy group into a Deployment groups import.",
    },
  ],
},
{
  build: 25384,
  date: "2026-09-17",
  title: "Joey's agent policies are written the way Graph documents a create",
  items: [
    {
      kind: "fixed",
      tool: "Import",
      text: "Joey Verlinden's five agent policies (CA501 to CA505) were refused by Graph with a bare 400. His files are what Graph returns when you READ a policy, and the create Graph documents looks different: agent identities without the users None block, agents' user accounts as users AllAgentIdUsers instead of a separate agents object. The import now writes that shape. CA503's condition for sessions started from endpoints is documented nowhere; if Graph refuses it, the policy is created without it and the row and the report say it then covers every session of the agents' user accounts.",
    },
    {
      kind: "fixed",
      tool: "Import",
      text: "The report no longer warns that the Workload ID licence could not be read for a file without any workload-identity policy.",
    },
  ],
},
{
  build: 25383,
  date: "2026-09-17",
  title: "Joey Verlinden import — groups attached by name, earlier imports re-attached, E-Admins added",
  items: [
    {
      kind: "fixed",
      tool: "Import",
      text: "Importing Joey Verlinden's baseline no longer leaves policies pointing at groups from his tenant. Every group a policy names is created in yours, or found when one with that name already exists, and the policy gets YOUR group. A group that cannot be created now holds back the policies that name it, with the reason on the row, instead of letting them land on an id this tenant does not have — which is how the break-glass accounts ended up excluded by a group that does not exist here.",
    },
    {
      kind: "new",
      tool: "Import",
      text: "Re-attach for policies imported before this build: open the Joey import again and a panel lists every policy that still points at a group from his tenant, with the group each id should have been. One click creates those groups by name, swaps only those ids and reads every policy back. State, conditions and the other assignments stay as they are.",
    },
    {
      kind: "new",
      tool: "Import",
      text: "The shared E-Admins policies can be imported while Joey's baseline is the one in use: add them to the import from a CloudFellows backup ZIP or folder. Only the E-Admins policies and what they use are taken, the break-glass group becomes Joey's CA-BreakGlassAccounts - Exclude, and they land Off, so an emergency account cannot be locked out by a policy switched On before the trusted locations and sign-in methods are in place.",
    },
    {
      kind: "improved",
      tool: "Import",
      text: "New assignment mode As shipped, pre-selected for Joey's baseline: the policies keep their own includes and exclusions, on groups created by name — no CloudFellows deploy groups. Joey's naming quirks are handled: CA005 and CA006 each get the exclusion group that carries their own name, and CA403 and CA404 get a group named after the policy.",
    },
    {
      kind: "fixed",
      tool: "Import",
      text: "Policies from Joey's files are no longer reported as failed after they were created — the check compared labels his export carries and Graph never sends back. CA505 uses Microsoft's compliant network location as it is instead of trying to create it, the agent policies carry a preview tag and say what the tenant needs when Graph refuses them, and a downloaded copy of his repository (UTF-16 files) now loads.",
    },
  ],
},
{
  build: 25382,
  date: "2026-09-16",
  title: "Where is this group used — Windows 365 and Intune roles too",
  items: [
    {
      kind: "new",
      tool: "User or Group analyzer",
      text: "Windows 365 joins the Intune area: a provisioning policy assigned to a group gives every licensed member a Cloud PC, and the Cloud PC user settings decide whether they are local admins on it — both now show up when you ask where a group is used. Needs CloudPC.Read.All (asked for with the Intune area) and a role that can read Cloud PC configuration.",
    },
    {
      kind: "new",
      tool: "User or Group analyzer",
      text: "Intune role assignments, in both directions. A group that is a MEMBER of an Intune role assignment can manage devices — membership is privilege, the same way a role-assignable group is for Entra roles. A group in a role assignment's SCOPE is what those admins may act on. The row says which it is (“member (may manage)” or “in scope (is managed by)”), the role, whether it is custom, and how wide the scope is. Needs DeviceManagementRBAC.Read.All.",
    },
    {
      kind: "fixed",
      tool: "User or Group analyzer",
      text: "The enrolment source read every enrolment configuration but called them all “platform restrictions” with a raw type tail, so an Enrollment Status Page or a Windows Hello for Business policy assigned to the group appeared as a platform restriction named windows10EnrollmentCompletionPage. The source is “Enrolment configurations” now and each row says what it is: platform restriction, Enrollment Status Page, Windows Hello for Business, enrolment notification, co-management authority.",
    },
  ],
},
{
  build: 25381,
  date: "2026-09-16",
  title: "What the user signed in with — and the apps table folds",
  items: [
    {
      kind: "improved",
      tool: "Sign-in log",
      text: "Every failed or interrupted sign-in now says what the person authenticated with, read from the record's authentication steps — the portal's Authentication Details tab: “Password — Phishing-resistant MFA required, not provided (MFA required in Azure AD)”, “Password + Microsoft Authenticator — MFA satisfied”, or “MFA by a claim already in the token”. A password where MFA or an authentication strength was required is the gap that explains a failure without touching a policy — the user has no method that meets the strength, or that device cannot present one. It is red on the card and on the per-policy detail line, counted per policy (“3 without the MFA asked”) and in the header, and it has its own filter chip. The sign-in card lists the steps one by one. The CSV carries authRequired, authUsed and authGap; the Markdown export a Signed in with column. Rows from the hunting source carry the requirement and none of the steps, and say so.",
    },
    {
      kind: "improved",
      tool: "Who is … to CA",
      text: "The 🔐 card opens with what she signed in with across the window — Password, Microsoft Authenticator, a passkey, an MFA claim already in the token, each with its count — and the authentication strengths she was held to. A sign-in that asked for MFA or a strength and got a password only is called out in red with the app and the newest case; when the strength was phishing-resistant and no passkey, FIDO2 key, Windows Hello or certificate appears anywhere in her window, the callout says so plainly: the method is the fix, not a policy. The third tile reads “Asked, not given” for those sign-ins, and the stopped table prints 🔑 what was used under each result, with the steps in the tooltip. The Markdown brief carries all of it.",
    },
    {
      kind: "fixed",
      tool: "Who is … to CA",
      text: "A sign-in that asked for a second factor and never got one was counted as a FRESH PROMPT — the password step carries the requirement (“Phishing-resistant MFA” on the Correct-password row, exactly as the portal prints it), and the step check read that as the second factor being done. A step counts as the factor by its method now, never by its requirement column, and the policies-that-demanded-MFA column includes the policy that failed the sign-in for want of it, so “no applied policy carried an MFA grant” is no longer said about a sign-in a strength policy stopped.",
    },
    {
      kind: "improved",
      tool: "Apps with no service principal",
      text: "The apps table folds. One line per app — name, sign-ins, verdict, and the counts of what the policy columns hold (“1 would · 9 may · 0 excluded by · newest sign-in”) — opens on click to the full row: the would / may / excluded-by pills and the newest sign-in, laid out as four columns. ⊞ Expand all and ⊟ Collapse all above the table set the default for every row; a click on a row is an exception to that default, so Expand all then one click closes just that one. The state survives a filter, a search and a rescan. Same click as the Sign-in log's per-policy rows.",
    },
  ],
},
{
  build: 25380,
  date: "2026-09-16",
  title: "Report-only impact holds nothing — the week streams through",
  items: [
    {
      kind: "fixed",
      tool: "Sign-in log",
      text: "25379 still crashed the tab on a large tenant. The cause was structural, not one line: the bucket read kept every summary row of the window in the tab before building the forecast, and a week of a large tenant — even per day — was still more than a browser tab holds. Three changes. The read is a STREAM now: every answer from Microsoft (and every day the device already holds) is folded into the running forecast the moment it lands and then let go; the tab holds the forecast, never the rows. The user rows are no longer split by app, client and OS — those multiplied the rows without changing a verdict; the apps a user hit are a set on the row, the per-app counts and the one sample denial per user and policy are small rows of their own. And the query runs once per report-only policy per day, so a day of a large tenant stays under the engine's cap without being sliced into hours (slicing a day into 22-minute pieces was multiplying the rows by the number of pieces). The device store keeps each day in chunks of 4,000 rows appended as slices land; the old hour-shaped and day-shaped contents are cleared on first open and read once more.",
    },
    {
      kind: "improved",
      tool: "Sign-in log",
      text: "The progress line names the policy being read (“policy 2 of 5 · CA200 Compliant device”), the still-reading strip counts summary rows folded in, and the header reads “N sign-ins summarised by Defender hunting in 35 queries (one per policy per day)”.",
    },
  ],
},
{
  build: 25379,
  date: "2026-09-15",
  title: "Keep on this device: days, not hours — and what is held shows first",
  items: [
    {
      kind: "fixed",
      tool: "Sign-in log",
      text: "The first real run of 25378 failed twice on a large tenant: “Could not read the sign-in log: Maximum call stack size exceeded”, and then the browser tab itself (Safari's “a problem occurred on this page”, error 5 — out of memory). The first was a week of buckets appended with a spread, which Safari refuses past a few tens of thousands of arguments; the second was the buckets themselves — per HOUR × user × app × policy on a large tenant is millions of records a week, more than a tab holds. Buckets are now per DAY in the query, in the store and in the coverage (24× fewer rows; a day is still one query), and every large append is a loop. The store's contents from 25378 are hour-shaped and are simply re-read once.",
    },
    {
      kind: "improved",
      tool: "Sign-in log",
      text: "With 💾 Keep on this device switched on for the tenant, opening Report-only impact no longer waits for you to press ▶ and then reads before showing anything. It starts by itself, shows the forecast this browser already holds under a “From this device” strip, and asks Microsoft only for the days it lacks plus today — the numbers update as they land. The coverage line reads “6 of 7 settled days from this device, 1 day and the current day from Microsoft just now”. The window starts at a day boundary when the store is in use: whole days, a little more evidence than asked, never less.",
    },
  ],
},
{
  build: 25378,
  date: "2026-09-15",
  title: "Keep sign-ins on this device — the cadence read",
  items: [
    {
      kind: "new",
      tool: "Sign-in log",
      text: "💾 Keep on this device (R58), the button after the sign-in source. A report-only review is a cadence — an hour after staging, four hours, the next morning, a week — and every look used to read the whole window again. Switched on for a tenant, after a dialog that says exactly what is kept and where, the browser keeps the report-only verdicts the hunting sources bring back (the per-hour buckets of Report-only impact 2.0) and the next look asks Microsoft only for the hours it does not hold yet plus the newest two, which are re-read every time because sign-ins reach the hunting table late. The coverage line under the forecast says how much came from the device and how much from Microsoft. OFF BY DEFAULT. What is kept: user principal names, IP addresses, locations, device state and verdicts of real sign-ins, in this browser's IndexedDB on this device — readable by anyone using this browser profile and by nobody else. Never tokens, never the Entra-log source. Forget deletes it at once; everything ages out after the days you choose (3 to 30, default 8). The hosted site itself still stores nothing anywhere.",
    },
    {
      kind: "improved",
      tool: "Roadmap",
      text: "R58 Keep sign-ins on this device is in beta today. S04 A collector that reads ahead of you is planned for self-hosted instances: a small process next to the container with its own identity running the hourly bucket query, a SQLite file on a volume that outlives image updates, and an API on the same origin — so the week is already there when the tool opens and the retention is yours. The design note is in review/SIGNIN-STORE-DESIGN.md.",
    },
  ],
},
{
  build: 25377,
  date: "2026-09-15",
  title: "Report-only impact asks for the answer, not the rows",
  items: [
    {
      kind: "improved",
      tool: "Sign-in log",
      text: "Report-only impact 2.0: on Defender hunting and Hunting + non-interactive the forecast is read as SUMMARIES — per hour, policy, verdict, user and app, with the device facts the deny explanation needs and one real sample sign-in per row — instead of every sign-in row. A day of a large tenant is one query where it was dozens of slices; a week lands in about a minute. The numbers are the ones the row read produced (an offline test builds both from the same rows and compares), the samples behind a would-deny are real sign-ins, and the header says how many sign-ins were summarised in how many queries. The Entra sign-in log source reads rows as before — Graph cannot summarise — and a tenant whose hunting engine refuses the summarised query falls back to rows with a note.",
    },
  ],
},
{
  build: 25376,
  date: "2026-09-15",
  title: "Housekeeping compares settings, not JSON",
  items: [
    {
      kind: "fixed",
      tool: "Policies",
      text: "The Housekeeping comparison showed the raw JSON of a whole block when the other version had it unset — forty lines of an authentication strength's allowed combinations against “null (not set)”, the session controls likewise — and listed the authenticationStrength@odata.context URL as a changed setting. A block against null is now walked setting by setting (Sign-in frequency · Enabled: Yes against Not configured), an authentication strength is one row with its name and id, and @odata annotations are stripped at every depth. That last one also fixes a wrong verdict: the annotation carries the policy's OWN id, so two versions on the same strength compared as differently configured.",
    },
  ],
},
{
  build: 25375,
  date: "2026-09-15",
  title: "The hunting read stops starting over every day",
  items: [
    {
      kind: "improved",
      tool: "Sign-in log",
      text: "A large tenant's week from Defender hunting took a quarter of an hour to get through its FIRST day: every day began at a 24-hour slice and was halved on the way down to 22 minutes, and each halving is a query that comes back with nothing — 63 of them for the 64 that returned rows, every day, all week. The reader now remembers the slice length that worked, starts the next slice there, lets it grow back when three slices in a row come back light, and keeps it per tenant and source for the next session. The first worker reads alone until one slice has landed, then three more start at the stride it found. Report-only impact, Sign-in failures on the hunting source, Who is Anna, the wave and Session controls all read through it.",
    },
    {
      kind: "fixed",
      tool: "Sign-in log",
      text: "The progress line said “Waiting for Microsoft's first response” for as long as the first day took, while the detail line under it was on query 84. It now says how many sign-ins are already back and that the first day is in progress, and the detail names the stride (22 min slices, 6 h slices).",
    },
  ],
},
{
  "build": 25374,
  "date": "2026-09-15",
  "title": "Always show the original policy name",
  "items": [
    {
      "kind": "fixed",
      "tool": "Policies",
      "text": "Policy list titles now show the full original tenant policy name, including CA number, prefix and version. Removed the generated short titles such as MFA · Global. The detail inspector and rollout selection also use the original name, without repeating it as a subtitle. Cards and the settings matrix retain their full names."
    }
  ]
},
{
  "build": 25373,
  "date": "2026-09-15",
  "title": "Compare policy versions directly in Housekeeping",
  "items": [
    {
      "kind": "new",
      "tool": "Policies",
      "text": "Every Housekeeping pair now has Compare versions, including policies that need review before cleanup. See older and newer settings side by side, with added and removed groups, exclusions, resources, platforms and controls highlighted. Differences only is the default; matching settings can also be shown. Directory names use the loaded snapshot, so no extra tenant requests are made."
    }
  ]
},
{
  "build": 25372,
  "date": "2026-09-15",
  "title": "Housekeeping shows older versions that still need review",
  "items": [
    {
      "kind": "fixed",
      "tool": "Policies",
      "text": "Housekeeping now includes older On and Report-only versions when a higher version of the same CA number exists. Each pair shows status, assignment and control differences. Off policies with the same configuration and a newer On successor can be selected for deletion review; nothing is selected automatically and rollback remains a reason to keep them."
    },
    {
      "kind": "fixed",
      "tool": "Policies",
      "text": "Housekeeping uses stable policy IDs and rechecks eligibility before opening the existing backup and typed deletion confirmation. The normal deletion dialog again asks for an extra acknowledgement when a selected policy is On."
    }
  ]
},
{
  "build": 25371,
  "date": "2026-09-15",
  "title": "Workspace tabs return to the subtab you were using",
  "items": [
    {
      "kind": "fixed",
      "tool": "Navigation",
      "text": "Returning to Sign-in log now restores Report-only impact or Session controls when that was your last subtab. The same behavior applies to all eight tools with shared subtabs, including returns through the sidebar, the plus menu and closing a neighbouring tab. Closing a tab forgets its subtab; explicit tool links keep their requested destination."
    },
    {
      "kind": "fixed",
      "tool": "Browser history",
      "text": "Back and Forward restore the matching tool, subtab and navigation highlight. Policies and Gap analyse are distinguished even though they share one screen. Returning to Report-only impact preserves the active read and its source, period, view and search."
    }
  ]
},
{
  "build": 25370,
  "date": "2026-09-15",
  "title": "Search suggestions across tools and policy inventory acceptance",
  "items": [
    {
      "kind": "fixed",
      "tool": "Change audit",
      "text": "The search box suggests resources, actors, UPNs, affected members, activities and changed fields from the loaded audit result. Actor UPNs and affected member names now also match the filter."
    },
    {
      "kind": "improved",
      "tool": "Search across tools",
      "text": "Added local suggestions to 15 other result filters, including policies, analysis, groups, baseline, building blocks and apps. Suggestions match before the 60-option limit, yield during large searches, and leave a selected value in place. No extra tenant read is needed."
    },
    {
      "kind": "fixed",
      "tool": "Layout",
      "text": "Tool number and version badges stay together on narrow screens. Wide report tables scroll independently from the surrounding text. A literal pipe in a name no longer becomes an extra report column."
    },
    {
      "kind": "improved",
      "tool": "Beta acceptance",
      "text": "The seven beta-only policies were confirmed by Graph v1.0 error 1037 as requiring the beta API because they contain preview features. Keep the existing beta policy inventory. Screen, report and search acceptance is recorded separately from outstanding live P1-only and write tests."
    }
  ]
},
{
  "build": 25369,
  "date": "2026-09-14",
  "title": "Beta acceptance: mobile navigation, container access and large analysis transfers",
  "items": [
    {
      "kind": "fixed",
      "tool": "Gap analyse",
      "text": "Large coverage jobs transfer users and result rows in batches of 500. The browser can respond between transfers. Results are sorted across the whole selection, preserving the same order as a single analysis."
    },
    {
      "kind": "fixed",
      "tool": "Navigation",
      "text": "Escape closes the mobile navigation and returns keyboard focus to its menu button. Narrow identity cards wrap their content, and the channel ribbon has space above the header."
    },
    {
      "kind": "fixed",
      "tool": "Self-hosting",
      "text": "The container normalizes site file permissions so nginx can read files saved with owner-only permissions. The duplicate HTML gzip declaration is removed."
    },
    {
      "kind": "improved",
      "tool": "Beta acceptance",
      "text": "Added large synthetic fixtures, adverse-read tests, theme and keyboard checks, container validation and bounded live read-only checks. P1-only and live write acceptance remain pending. See the validation report before production promotion."
    }
  ]
},
{
  "build": 25368,
  "date": "2026-09-14",
  "title": "Work packages 1–3: trustworthy P1 tools and responsive reads",
  "items": [
    {
      "kind": "fixed",
      "tool": "Imports and group management",
      "text": "Group replacement verifies the complete member copy before repointing policy references. Read failures, failed copies and unreadable verification retain the original assignments. Imports, policy writes and restores check product requirements and policy capacity."
    },
    {
      "kind": "fixed",
      "tool": "Analysis and log tools",
      "text": "Pagination reports final-page overflow and incomplete reads. Comparisons share the scope evaluator; unresolved memberships remain unknown. Exclusions retain full member totals. Sign-in results cannot cross tenant, source or period selections."
    },
    {
      "kind": "improved",
      "tool": "P1 support",
      "text": "The Entra log now offers an explicit non-interactive preview alongside its stable interactive query. P2, Defender and Intune evidence keep separate requirements; premium policy conditions are explained in import preview rather than silently removed."
    },
    {
      "kind": "improved",
      "tool": "Long reads",
      "text": "Progress starts before the first response and shows elapsed time and retry waits. Reads share a concurrency budget; supported reads and analysis workers can be stopped. Report-only impact renders the first useful page. Large calculations use workers and indexed lookups, with explicit per-run limits."
    }
  ]
},
  {
    build: 25367, date: "2026-09-14", title: "\ud83e\udee5 The verdict stays in its column",
    items: [
      { kind: "fixed", tool: "Apps with no service principal", text: "On a real tenant the WOULD BE ENFORCED chip ran over the Would apply column: the verdict chip is uppercase and never wraps, and the column was narrower than the chip. The column is wider, the chip may wrap inside this table, and a cell clips rather than lets its content run into the next one — so NO CONDITIONAL ACCESS, the widest verdict, takes two lines instead of three columns." },
    ],
  },
  {
    build: 25366, date: "2026-09-14", title: "\ud83e\udee5 The apps table is a list, drawn like one",
    items: [
      { kind: "improved", tool: "Apps with no service principal", text: "The only-here chip comes off the tile: the tool is in production as build 312. The BETA chip stays while it proves itself on real tenants." },
      { kind: "fixed", tool: "Apps with no service principal", text: "The table borrowed the policy-MATRIX table's styling, which is built for a sticky grid of users against policies: no cell padding, nothing allowed to wrap, and a 280-pixel minimum height. On a list of five apps that drew cramped rows with the header centred over them and a block of empty surface underneath. It is the list table now, the one 👥 Conditional Access groups uses — padded cells, left-aligned headers, the app id in monospace under its name, sign-in counts right-aligned, policy pills that wrap inside their column, and a box exactly as tall as its rows. Seven columns are wider than a narrow window, so the box scrolls sideways rather than squeezing the App column into two lines." },
    ],
  },
  {
    build: 25365, date: "2026-09-14", title: "Production is 312",
    items: [
      { kind: "fixed", tool: "Help", text: "Items 170 and 185 to 198 — 🫥 Apps with no service principal, the whole R57 frame programme (25351 to 25356), the policy workspace, evidence desk and Guided rollout (25357 and 25358), the tab-layout fix (25359), SMS and voice retirement 1.5 and 1.6, and the sidebar rail (25362, as rewound in 25364) — went to production as build 312. They leave the promotion queue, productionBuild moves to v1.0.312, and the two roadmap cards R57 and R51 read production 312, R51 moving from In beta today to Now. Item 34, the CIS Help section, stays with the CIS tab it describes; item 199 was dropped in 25364 rather than promoted. Also in this build: the offline regression test only checks the promotion queue where js/promote.js exists, so the same test file passes on main, which has no queue." },
    ],
  },
  {
    build: 25364, date: "2026-09-14", title: "The sidebar keeps its dark rail in both themes",
    items: [
      { kind: "fixed", tool: "All tools", text: "The sidebar is the dark brand rail again in the dark theme, as it is in the light theme and was before build 25362. That build inverted it for dark — a lightly tinted light surface with dark text — and 25363 made the surface cream; both were looked at on the beta site and neither is what the toolset should look like: a light rail beside a dark page is the one thing on screen that does not belong to the theme. The token plumbing from 25362 stays, so a brand palette still colours the rail and the mobile menu uses the same rail as the desktop one; only the dark-theme overrides are gone." },
    ],
  },
  {
  "build": 25363,
  "date": "2026-09-14",
  "title": "Approved cream sidebar in dark theme",
  "items": [
    {
      "kind": "improved",
      "tool": "All tools",
      "text": "The dark theme now uses the approved warm cream sidebar (#FCF8E8), with branded dark text and selection. The same palette applies in Auto dark mode, the collapsed rail and the mobile menu. Light mode retains its dark branded sidebar."
    }
  ]
},
  {
  "build": 25362,
  "date": "2026-09-14",
  "title": "Sidebar colours follow the approved brand and theme design",
  "items": [
    {
      "kind": "improved",
      "tool": "All tools",
      "text": "Light theme now pairs with a dark branded sidebar; dark theme pairs with a lightly tinted sidebar and dark branded text. Selected items, hover states, keyboard focus and scrollbars follow the sidebar palette. The same colours apply to the mobile menu and Auto theme."
    }
  ]
},
  {
  "build": 25361,
  "date": "2026-09-14",
  "title": "SMS & voice retirement: obsolete rollout controls removed",
  "items": [
    {
      "kind": "improved",
      "tool": "SMS & voice retirement",
      "text": "Removed the Microsoft September rollout panel, including checking dynamic migration, pausing or resuming the rollout and viewing its change history. The tool now reads only. Scans, registered MFA methods, verdict filters, notification drafts and Markdown/CSV exports remain available."
    }
  ]
},
  {
    build: 25360, date: "2026-09-14", title: "\ud83d\udcf5 The methods behind the verdict, in every view",
    items: [
      { kind: "new", tool: "SMS & voice retirement", text: "A Methods registered column lists every MFA method the registration report holds for the account — Authenticator push, software TOTP, a device-bound passkey, Windows Hello for Business, a Temporary Access Pass, the phone numbers themselves — instead of only the three yes/no flags the verdict is made from. The default method comes first, bold and starred, so the row says at a glance what this user's prompts go to today; phone methods are drawn in the retirement colour, so the thing that stops on 1 February 2027 is visible in the list without reading the verdict; the raw Graph value is on hover. In the on-screen table, in the Markdown report, and as two columns in the CSV — methodsRegistered with the raw values and methodsRegisteredLabels with the words." },
      { kind: "improved", tool: "SMS & voice retirement", text: "The difference between the two red-ish verdicts is now on the row rather than in the Help text: a locked out user's list holds a phone and nothing else, a migrate user's list holds a phone and something else that is not phishing-resistant. A method the tool has no label for is printed as its raw Graph name rather than dropped — a method Microsoft adds later is a name to look up, not a hole in the list. Password is left out, because it is not a second factor. No verdict changed; this is the record each one was made from, shown next to it so it can be checked." },
    ],
  },
  {
  "build": 25359,
  "date": "2026-09-14",
  "title": "Tool tabs stay aligned when switching subjects",
  "items": [
    {
      "kind": "fixed",
      "tool": "All tools",
      "text": "Tabbed tools keep their tab strip in the same viewport position when switching, instead of restoring a different result scroll position for each subtab. A stable scrollbar gutter prevents horizontal shifts between short and long screens. Toolbar size changes are observed for sticky positioning."
    },
    {
      "kind": "improved",
      "tool": "Who is … to CA",
      "text": "A user, A group and Compare users share a compact intro with scope and permission details under About this tool. The group picker is a compact dropdown with member counts and disabled missing groups. The group screen once again shows the shared sign-in log source selector."
    }
  ]
},
  {
  "build": 25358,
  "date": "2026-09-14",
  "title": "Baseline sources for rollout and a sidebar that follows your brand",
  "items": [
    { "kind": "fixed", "tool": "All tools", "text": "The desktop sidebar now follows the active brand palette, including its background, hover and selected state. Branded light and dark modes no longer inherit a fixed green sidebar; mobile navigation retains the brand surface and ink colours." },
    {
      "kind": "improved",
      "tool": "Guided rollout",
      "text": "CloudFellows opens the backup ZIP picker; Joey Fetch latest reads a fresh repository release and its dependencies directly into the import review. The release and commit identify the source. Failed or incomplete reads do not open an older snapshot; shared E-Admins policies remain in the CloudFellows ZIP."
    }
  ]
},
  {
  "build": 25357,
  "date": "2026-09-14",
  "title": "A policy workspace with evidence before enforcement",
  "items": [
    {
      "kind": "improved",
      "tool": "Policies",
      "text": "List-first policy workspace, original names alongside readable titles, a detail inspector, persistent tenant context, keyboard launchers and mobile navigation. Cards, matrix and export actions remain available."
    },
    {
      "kind": "improved",
      "tool": "Checks",
      "text": "Prioritized findings alongside their assessment, recommendation and context limitations."
    },
    {
      "kind": "new",
      "tool": "Guided rollout",
      "text": "Scope, plan, observed impact and go-live review, connected to the existing backup, import and state confirmations. Manual acknowledgements are clearly identified."
    },
    {
      "kind": "fixed",
      "tool": "Import",
      "text": "Missing exclusions and app references stop the import. Policies are staged Off and verified before restoring an approved state or retiring a previous version; actual states and partial failures are reported."
    },
    {
      "kind": "fixed",
      "tool": "Analysis",
      "text": "Unread memberships stop coverage; optional MFA does not count as mandatory MFA. Device expressions, insider risk and restricted external scope no longer produce unsupported certainty."
    },
    {
      "kind": "fixed",
      "tool": "All tools",
      "text": "Bounded Graph batch retries, complete-or-failed exports, inherited self-hosting security headers, unique demo policy IDs, offline regression tests and CI checks."
    }
  ]
},
  {
    build: 25356, date: "2026-09-14", title: "\ud83d\udd17 The group analyzer joins the surface every other tool uses",
    items: [
      { kind: "improved", tool: "User or Group analyzer", text: "ITS COUNTS CAN SAY A NUMBER IS BAD NOW. They were grey pills whose only two states were grey-when-zero and green-when-picked \u2014 so in a tenant sweep, three ids a policy still names that the directory no longer has looked exactly like twenty-four groups. Every count is a verdict tile: the label, the figure, a line saying what it means, and a colour when the figure is something to act on. They are still the jumps and filters they were, so nothing you could click before stopped working." },
      { kind: "improved", tool: "User or Group analyzer", text: "The sweep says its findings out loud instead of leaving them inside a count. Above the tiles: the ids a policy names that this directory does not have, which target nobody, and the groups nothing references at all \u2014 the first is a policy repair, the second is cleanup. A single-subject read that could not reach every service now says so in the same place, because nothing found where you were not allowed to look is not the same as nothing there, and the counts are a floor either way." },
      { kind: "improved", tool: "User or Group analyzer", text: "The per-area blocks \u2014 Entra ID, Intune, Microsoft 365, Azure \u2014 fold. Click a heading and it collapses, remembered per card, the same behaviour \ud83d\udd75 Who is and \ud83c\udf0a the wave have had since build 25323. On an account with hundreds of references that is a better answer than the jump links it needed to cope, and both are there." },
      { kind: "fixed", tool: "User or Group analyzer", text: "Its result strip was pinned at a hard-coded 106 pixels while every other sticky thing in the toolset reads the measured offset. Build 25353 gave this screen a toolbar, and the two then pinned to the same place: 62 pixels of overlap at a 1500 by 800 window, with the mode buttons and the exports hidden under the strip on any scroll. The strip pins where the result begins now \u2014 header, tab bar, host strip and this screen toolbar, all measured \u2014 and a jump lands its card clear of it." },
      { kind: "improved", tool: "All tools", text: "One implementation of the verdict tile, in js/coverage.js. The tile is the box that says one number and what it means, and it was the same three spans typed out by hand forty-six times across six files; \ud83e\udd25 Apps with no service principal had already written itself a private function for it, which is the tell. The new module also derives how many columns the row needs from how many tiles are in it \u2014 that was a class set by hand next to a count, and the two could disagree. \ud83d\udd17 is its first caller; the other six migrate next, with their output compared byte for byte." },
    ],
  },
  {
    build: 25355, date: "2026-09-14", title: "The tools inside a tool are the first thing you see",
    items: [
      { kind: "improved", tool: "All tools", text: "THE TAB STRIP IS ABOVE THE HEAD CARD NOW, ON ALL EIGHT HOSTS. It used to be the toolbar's first row, which put it UNDER the tool's description \u2014 and on \ud83d\udee1 Checks, whose head is four paragraphs, the four tabs sat most of a screen down. Somebody arriving there sees one tool, not four, and there is nothing on the way to tell them otherwise. The strip is navigation BETWEEN tools; the head describes the tool you are standing in, so navigation goes first. \ud83d\udee1 Checks (4), \ud83e\udde9 Policy building blocks (5), \ud83d\udea6 Sign-in log (3), \ud83d\udd75 Who is (3), \ud83d\udd53 Changes (2), \ud83d\udd2e What-If (2), \ud83e\uddec Baseline (2) and \ud83d\udd0d Gap analyse (2)." },
      { kind: "improved", tool: "All tools", text: "It stays pinned, because switching tool halfway down a result is the whole reason the strip exists. Two sticky rows given the same offset land on top of each other \u2014 which is exactly what hid \ud83c\udf0a's wave picker until build 25354 \u2014 so the strip pins under the tab bar and the screen's own toolbar pins beneath the strip, with the strip's height MEASURED into a variable rather than assumed, and re-measured by an observer when it changes. A screen with no strip is untouched: the variable reads zero there and its toolbar sits exactly where it did." },
      { kind: "fixed", tool: "All tools", text: "On a phone the strip was quietly EATING TABS. A segment control hides its overflow, so at 400 pixels three of \ud83e\udde9 Policy building blocks' five tabs sat past the right edge with no way to reach them, and the labels that did fit wrapped to three lines. The strip keeps its natural width and scrolls sideways instead \u2014 the same answer the policy list and the state chips already use there \u2014 so every tab is reachable at every width and the page itself never scrolls sideways." },
    ],
  },
  {
    build: 25354, date: "2026-09-14", title: "\ud83c\udf0a The wave picker stops hiding behind its own controls",
    items: [
      { kind: "fixed", tool: "Who is the wave to CA", text: "TWO STICKY ROWS PIN TO THE SAME PLACE, so one of them wins. \ud83c\udf0a had a second toolbar under its first \u2014 the wave picker chips on top, the search, the sign-in window, \ud83d\udd0e Read wave and the exports below \u2014 and both were sticky to the same offset. The moment you scrolled a result, the picker slid under the controls row and was gone: the chips you choose a wave from were unreachable without scrolling all the way back up. They are one row now, in the order every other tool uses \u2014 search, the wave chips, the sign-in window, the read button, the exports \u2014 and the row wraps instead of stacking." },
      { kind: "improved", tool: "All tools", text: "tools/check-toolbar-order.js reads every toolbar a screen owns, not just its first. That is why it had nothing to say about \ud83c\udf0a: the second row was invisible to the check that exists to find exactly this. A screen with two of them now fails outright, and the sign-in window on that second row \u2014 the last of the six inline flex styles build 25351 replaced \u2014 is a tb-win like the other five." },
    ],
  },
  {
    build: 25353, date: "2026-09-14", title: "The last four screens that were not like the others",
    items: [
      { kind: "improved", tool: "What-If", text: "\ud83d\udd2e What-If's buttons are in its toolbar. Its controls are a form, so build 25346 gave it an otherwise EMPTY toolbar purely to hang the mode strip in the place every other host hangs one. The tool's own \u25b6 What If, Reset and Export MD were at the foot of a fourteen-field form; they sit in that toolbar now, where every other tool keeps its actions \u2014 and because the toolbar is sticky, the button you came to press is reachable without scrolling back up. \u2696 Compare users is the same change, and its Differences only tick takes the slot a tool's own controls take everywhere else, to the left of the actions." },
      { kind: "improved", tool: "Group usage", text: "\ud83d\udd17 User or Group analyzer has a toolbar. One group or user / Sweep every group is a scope and \ud83d\udd17 Sweep tenant with its three exports are actions, and both were sitting inside the form card \u2014 the mode at the top of it, the buttons at the bottom, neither where the same controls live on any other tool. They are a toolbar now, so this screen reads like the rest and can host a tab strip if it is ever folded into." },
      { kind: "fixed", tool: "All tools", text: "The last two toolbars with no id \u2014 \ud83d\udc65 CA groups and \ud83e\udd25 Apps with no service principal \u2014 have one. mountToolTabs finds a toolbar by id, so a toolbar without one can never host a tab strip, which made those two screens quietly ineligible as fold hosts; the filter row inside \ud83d\udd0d Gap analyse's panel got an id for the same reason. All 32 toolbars are addressable now, and tools/check-toolbar-order.js fails a commit that adds a toolbar without an id instead of merely noting it." },
      { kind: "improved", tool: "Protect exclusions", text: "\ud83d\udd12 Protect exclusions is the one tool screen with no toolbar, and it now says so on itself rather than looking like an oversight. Its controls belong to its result: the scan prompt and the per-group ticks are drawn by one renderer that serves this screen AND \ud83d\udc65 CA groups \u2465 from the same body element, so a toolbar here would have to exist on one of the two and not the other. The section carries data-no-toolbar with that reason, the checker reads it, and a screen that loses its toolbar without saying why fails." },
    ],
  },
  {
    build: 25352, date: "2026-09-14", title: "One tool, one title \u2014 and seven tools stop changing theirs",
    items: [
      { kind: "fixed", tool: "All tools", text: "SEVEN TOOLS WERE SAYING DIFFERENT THINGS ABOUT THEMSELVES DEPENDING ON WHAT THEY WERE DOING. Each tool screen opens with a line naming the tool, its chips and its number, and that line was typed into the tool's renderer once per state \u2014 reading, failed, loaded. So \ud83c\udfab Authentication contexts, \ud83d\udcaa Authentication strengths, \ud83c\udf10 Named locations, \u267b Recycle bin and \ud83d\udee1 Restricted AUs all DROPPED their writes-to-tenant chip while they were reading the tenant and got it back when they finished; \u26a1 CA validator's NEW chip did the same; \ud83d\udcdc Terms of use had three different title lines. A warning chip that disappears while a tool is working is worse than no chip: it is there while you read the result and gone while you decide whether to press the button. The chips describe the TOOL, not the state its head is in, so they are the same in every state now." },
      { kind: "improved", tool: "All tools", text: "The head line has one author. Each tool's title and chips are a field on its registry entry in js/version.js, beside its number and version, and toolHead is the only thing that writes the line \u2014 53 places used to. Two tools compose their own title because it is made of data rather than a name (\ud83e\uddec Baseline names its catalog and release, \ud83d\udc65 CA groups names the tenant); those keep composing it and take the chips and the number from the same place. A chip is named by its text and its colour comes from one table, so writes to tenant cannot be red on one screen and grey on the next." },
      { kind: "improved", tool: "All tools", text: "The version stamp is part of the line instead of something added afterwards. Until now a hand-kept map of 33 head element ids to tool ids sat in js/app.js with a MutationObserver on every one of them, re-appending the stamp each time a tool re-rendered its own head \u2014 33 observers and a list to keep in step with the tool list. Both are gone. The two heads written as static HTML, \ud83d\udd0d Gap analyse's intro and \ud83d\udd12 Protect exclusions, carry data-tool-head and are filled once at startup from the same registry entry, so their chips cannot drift from their tool either." },
    ],
  },
  {
    build: 25351, date: "2026-09-14", title: "Every tool screen is the same screen",
    items: [
      { kind: "improved", tool: "All tools", text: "THE CONTROLS ARE IN THE SAME PLACE ON EVERY TOOL. A toolbar holds six kinds of control \u2014 find, scope, filter, window, this tool's own extras, and the actions \u2014 and across the 33 tool screens there were TEN different orders for them. Scope came before filter on three screens and after it on seven; the range picker sat third on \ud83d\udd53 Change audit, \ud83d\udea6 Sign-in log and \ud83c\udf9a Report-only impact and fifth on \ud83d\udc65 CA groups. Nothing was wrong with any one screen \u2014 what was wrong is that a control moved when you switched tools, so you looked for it again every time. Every screen now runs find, scope, filter, window, extras, actions, in the markup as well as on the screen, so tabbing through a toolbar follows what you see. Eight screens had two controls swap places; no screen lost one." },
      { kind: "fixed", tool: "All tools", text: "One rule was behind most of the movement. The find box was flex:1, so it ate all the slack in the row: the filter chips landed in the middle of a screen that had a search and hard left on a screen that did not, which means a control's position depended on whether a DIFFERENT control existed. Inside a toolbar the find box is now a fixed width and the action group takes the slack \u2014 which is what it was already doing on the screens with no search. The find box is the same width in the same place on all seventeen screens that have one, at every window width." },
      { kind: "improved", tool: "All tools", text: "The spacing is in the stylesheet instead of typed in 96 times. A tool screen carries class screen tool and the stylesheet spaces its head card, its toolbar and its result; the 96 copies of margin-top:0 and margin-top:14px that used to do that job by hand are gone, so a new screen is spaced right by existing rather than by somebody remembering. The slot order is written down in css/app.css, and tools/check-toolbar-order.js fails a commit that writes a screen out of it \u2014 the same discipline as the plain-text check, and for the same reason: the stylesheet makes a wrong screen LOOK right, so only a checker can say it is wrong." },
      { kind: "fixed", tool: "All tools", text: "The stylesheet asked for Inter and the app has never shipped it, so every machine without Inter installed has been rendering ENCA in its own system font. The Content-Security-Policy is default-src self and nothing here loads from a third-party CDN at runtime, so the name is simply gone from the stack: what is declared is now what renders, on every machine." },
    ],
  },
  {
    build: 25350, date: "2026-09-11", title: "Production is 311",
    items: [
      { kind: "fixed", tool: "Help", text: "Items 24, 132 to 169 and 171 to 184 — the whole cycle from 🛂 Session controls (25265) to the consolidation (25349), plus the 📖 Baseline guide — went to production as build 311. They leave the promotion queue, productionBuild moves to v1.0.311, and the twelve roadmap cards (R05, R43 to R45, R48 to R50, R52 to R56) move from In beta today to Now with their production clause. Two items stay: 170 (🫥 Apps with no service principal, T39, R51) and 34 (the 📐 CIS Benchmark Help, which travels with the CIS tab). Production is 18 tiles to this channel's 19." },
      { kind: "improved", tool: "All tools", text: "🛂 Session controls and 📖 Deployment guide are no longer beta-only tabs: both show on the production host now, with their BETA chip. 📐 CIS 5.2.2 stays hidden there, and the guard is closed on the other two doors as well — a folded tool marked beta-only is skipped by ⌘K (by name and by number) and refused by an in-app link on the production host, instead of opening the screen the tab strip was hiding." },
    ],
  },
  {
    build: 25349, date: "2026-09-11", title: "📞 Teams devices is a row action, not a tile. 19 tiles",
    items: [
      { kind: "improved", tool: "Conditional Access groups", text: "📞 Teams devices is the 📞 Rule action on the CAB-SEC-U-TeamsSharedDevices row. ② Create already makes that group as a dynamic group with the Teams rule; T35 rebuilds the rule from the device licences the tenant actually holds and replaces it. That is one action on ONE row — not a tool of its own — so it is offered where the group is and nowhere else, because on any other row the button would mean nothing. The licence read, the rule derivation, the preview and the write are untouched." },
      { kind: "improved", tool: "Conditional Access groups", text: "Which row gets the action is decided by the tool's OWN alias list — the same one it uses internally — so a tenant that named the group CAB-SEC-U-SharedDevices gets it too; a substring test is the fallback, and ⌘K reaches the tool by name or by number either way. Its screen now carries a ← Groups button back to the list it came from, and the host's crumb, so it reads as part of 👥 rather than as a tool you fell into." },
      { kind: "improved", tool: "All tools", text: "THE CONSOLIDATION IS COMPLETE at 19 tiles, from 39 this morning. Twenty tools folded, none removed: every one keeps its T-number, its own Help section under its host, a row in 🔢 Tool numbers and its own name in the palette. What is deliberately NOT folded, and says so where it lives: 🔒 Protect exclusions (its two-locks screen is not the same as ⑥'s), 🛡 Restricted AUs, 🗣 User impact brief, one findings table across 🛡's four packs, and one changes renderer across 🕓's two." },
    ],
  },
  {
    build: 25348, date: "2026-09-11", title: "🎫 Licence gap is the funnel's last stage, opened up",
    items: [
      { kind: "improved", tool: "Gap analyse", text: "🎫 Licence gap is the 🎫 Licences TAB of 🔍 Gap analyse. The coverage funnel's final stage already reported the same obligation through the same helper — every user a policy targets needs Entra ID P1, a risk condition needs P2 — and 🎫 was that stage with the ways to close it attached. Nothing inside it changed: the obligation read, the per-user verdicts, the remedies, the export." },
      { kind: "improved", tool: "Gap analyse", text: "This is the one host whose strip has to be taken back OUT again. 🔍 Gap analyse is 🗂 Policies' screen in its analyze view, so without an unmount the Gap strip would sit in the Policies toolbar offering to switch a tool you are not in. Opening 🗂 Policies removes it; opening 🔍 puts it back." },
    ],
  },
  {
    build: 25347, date: "2026-09-11", title: "🕵 Who is … to CA — a user, a group, or several side by side",
    items: [
      { kind: "improved", tool: "Who is … to CA", text: "🕵 Who is Anna to CA, 🌊 Who is the wave to CA and ⚖ Compare users are ONE TOOL with a subject picker, and the tile is 🕵 Who is … to CA. They were three tiles over one picture, and the code has always said so: 🌊 resolves every member of a group through 🕵's own policy ladder, and 🕵 resolves its user through ⚖'s resolver. Pick the subject — a user, a group, or several users side by side — and the rest of the tool is the same tool. Nothing inside any of the three changed: the wave read and its member table, the risk read, the retired-control check, the forecast, the assignment matrix, the membership diff, the optional What-If scenario per user." },
      { kind: "improved", tool: "Who is … to CA", text: "What makes one tool honest here rather than merely tidier: since build 25345 all three subjects share one scope check, so they cannot disagree about the same person and the same policy. Three subjects on one screen giving three answers would have been worse than three tiles. Clicking a member's name in the group subject still drills into the user subject, which is the same route it always was." },
      { kind: "improved", tool: "All tools", text: "T36, T37 and T18 keep their numbers and their Help sections, listed in 🔢 Tool numbers with the subject that holds them, and ⌘K finds each by its own name and number. 21 tiles, from 39 this morning." },
    ],
  },
  {
    build: 25346, date: "2026-09-11", title: "🧪 What-If and ⚡ CA validator are two directions of one question",
    items: [
      { kind: "improved", tool: "What-If", text: "⚡ CA validator is the ⚡ Every simulation MODE of 🧪 What-If. They ask one question from two ends: 🧪 evaluates one described sign-in against every policy, ⚡ turns it around and enumerates every sign-in a policy implies. The consolidation plan set a condition on folding them — the two modes must not be able to disagree about the same policy and the same person, because two evaluators on one screen is worse than two tools — and it holds as of the two builds before this one: 25344 removed the dead second simulator so both go through WhatIfEval.evaluate, and 25345 gave them one scope check. Everything inside ⚡ is untouched: the target narrowing, the control filter, the compact and full views, the export." },
      { kind: "improved", tool: "What-If", text: "This tool's controls are a FORM, not a toolbar, so there was nowhere to put the mode strip. It now sits in an otherwise empty toolbar between the description and the form — the same place, at the same height, as the strip on every other host, rather than wedged into the form's own grid. T13 keeps its number and its Help section, listed in 🔢 Tool numbers, and ⌘K still finds CA validator by name and by number." },
    ],
  },
  {
    build: 25345, date: "2026-09-11", title: "One scope check — and ⚡ CA validator stops missing guests",
    items: [
      { kind: "fixed", tool: "CA validator", text: "IT COUNTED EVERYTHING EXCEPT GUESTS. This tool's scope check read includeUsers, includeGroups and includeRoles — not the guest and external user type — so a policy assigned to Guests and external users was reported OUT OF SCOPE for a guest it actually reaches, and every simulation that policy implies for that guest was skipped. 🕵 Who is Anna to CA had always read the guest type, so the two tools disagreed about the same person, and the one whose whole job is enumerating simulations was the one that was wrong. A guest target now produces those simulations, the simulation count on a guest is higher than it used to be, and the target bar says exactly that with the build number so nobody has to wonder why the number moved. Nothing changed for a member or a group target." },
      { kind: "improved", tool: "All tools", text: "There is ONE scope check now — js/cascope.js, CaScope.of(policy, subject) — answering the question every tool has to answer before it can say anything about a person and a policy: included, excluded (included by one clause and taken out by another, which is the interesting one because it is a bypass), or not addressed at all. It is built from 🕵's implementation, which was the more complete of the two, and ⚡'s appliesTo and 🕵's stateFor both delegate to it keeping their own field names, so no call site moved. Two implementations of one question is how a tool ends up quietly answering it wrong." },
      { kind: "fixed", tool: "CA validator", text: "A second disagreement the shared check settles, and it changes one word on screen. The old scope check looked for an exclusion INDEPENDENTLY of whether the target was included at all, so a break-glass account that sits in CA200's exclusion group but is not in CA200's Internals scope was reported as EXCLUDED from a policy that never addressed it. It now reads NOT TARGETED, which is what 🕵 Who is Anna to CA has always said about the same person. The verdict itself never differed — checked over 120 policy-by-subject comparisons on the demo tenant, every one of which agrees on whether the policy applies; only the reason for an out-of-scope row changes, and only for a target that is in an exclusion group without being in the include scope." },
      { kind: "improved", tool: "All tools", text: "Why the guest type arrives two ways, now handled in one place: a tenant reports it either as its own includeGuestsOrExternalUsers boolean or as a GuestsOrExternalUsers token inside the user list, and the token has to be kept OUT of the id comparison or it is matched against object ids and never fires. Both readings are in CaScope.prep, so every tool gets both." },
    ],
  },
  {
    build: 25344, date: "2026-09-11", title: "One simulator, not two: 195 lines of dead What-If removed",
    items: [
      { kind: "improved", tool: "What-If", text: "js/whatif.js carried a SECOND scenario simulator — resolveSubject, evalPolicy, simulate, renderSim, 195 lines — written before js/whatifeval.js existed, exported from the module, and called by nothing. 🧪 What-If evaluates through WhatIfEval.evaluate, and so do ⚖ Compare users and 🫥 Apps with no service principal; only the two FLOWCHART renderers in that file were ever reached. It is gone, the module header now says what the file is for, and the stylesheet lost the eight rules only the deleted half used. Nothing on screen changed." },
      { kind: "improved", tool: "All tools", text: "Why this was worth a build of its own: dead code that answers a question the app answers elsewhere is worse than no code. It reads as authoritative to whoever opens the file next, and it drifts — WhatIfEval has since learnt user actions, authentication contexts, insider risk, authentication flows and device filters that the fork never knew, so the two would have disagreed the moment anybody wired the old one up. It is also what made the consolidation review count THREE policy evaluators in ENCA. There has only ever been one in use." },
      { kind: "improved", tool: "All tools", text: "The review's third evaluator turns out to be a different question, and a real duplicate of something else. validator.js appliesTo answers 'is this principal in the policy's user assignment' — not 'what does this policy do to this sign-in' — which is the question whois.js stateFor also answers, more completely: stateFor knows about guest and external user types and appliesTo does not, so ⚡ CA validator can currently report a policy as out of scope for a guest that it reaches. That is the consolidation worth doing, and it is next." },
    ],
  },
  {
    build: 25343, date: "2026-09-11", title: "The tab strip gets its own line; the Flags column gets read",
    items: [
      { kind: "improved", tool: "All tools", text: "The tab strip on every tabbed tool takes its OWN LINE. It was already first in the toolbar flow, but the toolbar wraps — so at desktop width 🛡 Checks showed four tabs shoulder to shoulder with All (34), High (4), Medium (3), Low (26), Info (1): a nine-item row in which only four of the items change the tool. The strip is a full-width track now, tabs left and empty rail right, the same shape as the tool tabs in the header. One CSS rule, so all six hosts follow — 🚦 Sign-in log, 🕓 Changes, 🧩 Policy building blocks, 🛡 Checks, 🧬 Baseline." },
      { kind: "fixed", tool: "Who is the wave to CA", text: "THE FLAGS COLUMN COULD NOT BE READ. Each flag rendered its whole list into a single span joined with commas, and that span carries white-space nowrap, so it could not break anywhere: a member in five exclusion groups forced the column past the card, the table began scrolling sideways, and the sentence ended at CA114 exclu. Nothing was missing from the data — it was simply unreadable, which on a 500-member wave is the same thing. It is a chip per policy now, in a cell that wraps: the column grows DOWN and can never push the table wide again." },
      { kind: "improved", tool: "Who is the wave to CA", text: "What the chips say changed with the shape. The word exclusion came off every chip and onto one count line underneath — five chips said it five times — the chip's COLOUR carries the state instead of a parenthetical, red for a live bypass and plain for an exclusion on a policy that is not On yet, and the full sentence is on each chip as a tooltip. The count line spells out the split — 3 exclusions — 1 On, 2 not On — and appears only when there is more than one chip, because a lone count line under a single red chip restates the chip and wraps to three lines in a column that narrow. Same change in the two-waves flag." },
      { kind: "new", tool: "Who is the wave to CA", text: "👥 Members takes the whole window on a button, because 500 members is five columns of them. It is a state flag rather than the shared full-screen modal: the wave rewrites its body whole on every filter click and every risk read, and an element parked in that modal would not survive the first re-render. Folding the card no longer hides it in full screen, and Esc puts it back." },
      { kind: "improved", tool: "Demo tenant", text: "The demo can show the Flags column now. No demo member was in more than one exclusion group, so the very thing this build fixes was invisible on ?demo=1 — CA212 and CA310 have their own exclusion groups, and Eva is in three groups across an enforced and a report-only policy, which is the mix the chip colours and the count line exist to tell apart." },
    ],
  },
  {
    build: 25342, date: "2026-09-11", title: "🛡 Checks — four references, one tool. Phase 2 closes at 24 tiles",
    items: [
      { kind: "improved", tool: "Checks", text: "🛡 Best-practice & bypass checks, 📘 MS Learn checks, 📐 CIS Benchmark and 🖥 Device reality check are one tool with the four as RULE PACKS, and the tile is 🛡 Checks. They all answer the same question — what is wrong with this baseline, judged against a reference — and each had its own tile, its own Refresh and its own Export MD, so a review meant opening four tools in turn and remembering which of them you had run. Each pack still asks for its own permissions on its own ▶ run and never on opening the tool, which is what stops reaching 🛡 Checks from prompting for Intune scopes you were not going to use." },
      { kind: "improved", tool: "Checks", text: "What is deliberately NOT in this build, said on the screen rather than left as a gap: one findings table across the four packs. They present genuinely different shapes — a persona by control matrix, findings with buildable fixes, a four-tier CIS score with an L1 and L2 filter, a per-policy-per-platform grid — and flattening them into one table with a Source column would lose what each of them says rather than share it. If that changes it will be its own release." },
      { kind: "improved", tool: "CIS Benchmark", text: "Beta-only is a guarded TAB, like 🛂 Session controls and 📖 Deployment guide before it: hidden on the production host by the same test the BETA ribbon uses, so the promotion port stops deleting cischeck.js and its tile and instead carries a guard that is visible in the code." },
      { kind: "improved", tool: "All tools", text: "PHASE 2 IS COMPLETE: 24 tiles, from 39 at the start of the day. Four hosts — 🚦 Sign-in log, 🕓 Changes, 🧩 Policy building blocks, 🛡 Checks — plus 🗂 Policies and 🧬 Baseline from phase 1. Every folded tool keeps its T-number, keeps its own Help section under its host, is listed in 🔢 Tool numbers with the tab that holds it, and is findable in ⌘K by its own name and its number. Nothing was removed." },
      { kind: "improved", tool: "Roadmap", text: "R56 🛡 Checks — four references, one tool. The last of the four phase-2 hosts (R53 to R56)." },
    ],
  },
  {
    build: 25341, date: "2026-09-11", title: "🧩 Policy building blocks — four references and a bin, one tool",
    items: [
      { kind: "improved", tool: "Policy building blocks", text: "🌐 Named locations, 💪 Authentication strengths, 🎫 Authentication contexts and 📜 Terms of use are one tool with tabs, and the tile is 🧩 Policy building blocks. They are the four kinds of object a policy REFERENCES, and they were four tiles over four copies of one screen: a list, which policies use each row, create / edit / delete. ♻ Recycle bin is the fifth tab — it belongs with the dependency tools rather than with 🗂 Policies because the 30-day restore window holds deleted named LOCATIONS as well as deleted policies." },
      { kind: "improved", tool: "Policy building blocks", text: "Underneath, the four private copies of WHICH POLICIES USE THIS became one implementation — js/causes.js, CaUses.by(kind, id, raws). Four copies of one query is not a style problem: three of them returned one shape and the fourth returned two extra fields, so nothing could be written against 'a usage' without knowing which tool it came from, and a fix to one reached one. The All-trusted-locations case is the example — a policy that never names a location but reaches it through All trusted locations, and therefore changes behaviour the moment you flip the trusted flag — which only the locations tool knew about and every kind can now be asked about. Each tool keeps its own usedBy as a one-line delegation, so not a single call site moved: the chips, the counts, the delete guards and the exports are the code they were." },
      { kind: "improved", tool: "All tools", text: "T15, T22, T23, T24 and T25 keep their numbers and their Help sections, listed in 🔢 Tool numbers with the tab that holds them and findable in ⌘K under their own names. 27 tiles, from 39." },
      { kind: "improved", tool: "Roadmap", text: "R55 🧩 Policy building blocks — the third of four phase-2 hosts. 🛡 Checks, where 📘 MS Learn, 📐 CIS and 🖥 Device reality check become rule packs over one findings table, is the last." },
    ],
  },
  {
    build: 25340, date: "2026-09-11", title: "🕓 Changes, and the guide moves in with the baseline",
    items: [
      { kind: "improved", tool: "Changes", text: "🕓 Change audit and 📉 Drift watch are one tool with two tabs, and the tile is 🕓 Changes. They asked the same question — what moved — of two sources, over one diff engine: drift.js has always imported Audit.diff from the audit tool. Tabs 🕓 Audit log (who changed what, when, field by field, as far back as your licence keeps) and 📉 Snapshot file (a file you keep, so no retention limit at all). The two bodies are deliberately NOT merged into one: a rolling timeline and a two-point comparison are different shapes of answer, and the strip is what says which you are reading." },
      { kind: "improved", tool: "Baseline", text: "📖 Baseline guide is the 📖 Deployment guide tab. It only ever answered one question — how do I deploy this baseline — and answered it by reading the tenant and then linking seven other tools, so it belongs in the tool that holds the baseline it describes rather than beside it on the home page. Beta-only, as a guarded tab rather than a deleted file — and on the production host, where that leaves the baseline tool with one tab, no strip is drawn at all: a tab strip with one button in it reads as a bug, and the tile already carries the name." },
      { kind: "improved", tool: "All tools", text: "T16, T28, T29 and T10 keep their numbers and their Help sections — 📉 and 📖 as sub-sections under their hosts, listed in 🔢 Tool numbers with the tab that holds them, findable in ⌘K under their own names. 31 tiles." },
      { kind: "improved", tool: "Roadmap", text: "R54 🕓 What moved, and how to deploy it. Two of the four phase-2 hosts; 🧩 Policy building blocks and 🛡 Checks are the remaining two." },
    ],
  },
  {
    build: 25339, date: "2026-09-11", title: "One window, three questions: 🚦 Sign-in log",
    items: [
      { kind: "improved", tool: "Sign-in log", text: "🚦 Sign-in failures, 🎚 Report-only impact and 🛂 Session controls are ONE TOOL with three tabs, and the tile is 🚦 Sign-in log. They were already reading the same thing: one readSignInWindow, one cache keyed on the window and the source, one AuditLog.Read.All consent — and the only sign of that on screen was a line telling you the window had been re-used by the tool you opened second. What the fold removes is the second and third door, not a read. Each tab keeps its own toolbar — the range picker, the sign-in source, the search box, its own exports — because the three ask different things of the same records, and the tab strip is mounted into those toolbars rather than moving three screens into one panel: every screen keeps its scroll position, its Back entry and the ids the other tools deep-link to." },
      { kind: "improved", tool: "Sign-in log", text: "Two things called report-only on one tool would have been the confusion this fold created, so 🚦's own Report-only mode now says what it is: the individual sign-ins a staged policy WOULD have failed, newest first — with a link to the 🎚 Report-only impact tab, which answers the different question (is this one policy safe to enable?) from the same window." },
      { kind: "improved", tool: "Session controls", text: "Beta-only is a guarded TAB now, not a deleted file. The tab is hidden on the production host by the same isProdHost test the BETA ribbon uses, so the carve-out in the promotion port stops being 'delete sessionctl.js and its tile' and becomes one guard that is visible in the code." },
      { kind: "improved", tool: "All tools", text: "A folded tool now opens where it actually lives. ⌘K for 'report-only' or 'session' offers the tool with its own name and lands on its TAB, not merely on the host, and the same is true of every in-app link written against the old tile — including 🧩 Baseline (Joey Verlinden), which from now on opens the Baseline tool ON his catalog rather than on CloudFellows. T26 and T38 keep their numbers and their Help sections, listed in 🔢 Tool numbers with the tab that holds them." },
      { kind: "improved", tool: "Roadmap", text: "R53 🚦 One tool per data source — phase 2 of the consolidation review, of which this is the first of four hosts. 🕓 Changes (audit log and snapshot behind one source switch), 🧩 Policy building blocks (locations, strengths, contexts, terms of use, deleted) and 🛡 Checks (bypass patterns, Microsoft Learn, CIS, Intune reality as rule packs over one findings table) follow." },
    ],
  },
  {
    build: 25338, date: "2026-09-11", title: "Four tiles fewer, nothing removed: one door per room",
    items: [
      { kind: "improved", tool: "Policies", text: "ONE DOOR. Four tiles opened this one screen: 🗂 List Policies, 📄 Create documentation, 🗄 Backup (JSON) and 🎚 Set Policy state. The last three set a mode and then showed a toast naming a button that was already on the action bar — a second door onto a room that had one. They are one tile now, called 🗂 Policies, and its blurb names the five verbs the bar offers: Create documentation, Backup, Gap analyse, Assign groups or roles, Set policy state. The bar, the per-card quick actions and every deep link from another tool are exactly as they were; the one change is that no action arrives pre-highlighted, because there is no longer a tool you came from — the highlight now means the action you last ran here." },
      { kind: "improved", tool: "Baseline", text: "One tile, both catalogs. 🧩 Baseline (Joey Verlinden) was a second tile calling openBaseline for the same screen the CATALOG PICKER in the toolbar has switched between since 2.0 — so the tile was a shortcut to a control one click away. The tile is 🧬 Baseline, the picker is the way between CloudFellows R26.6 and Joey Verlinden, and opening the tool now lands on the tenant's ★ ACTIVE catalog instead of always CloudFellows. Nothing about his catalog changed: the live repository read, the bundled 2026.6.1 fallback, the naming contract and the ★ switch all still live on its own summary card." },
      { kind: "improved", tool: "All tools", text: "The folded numbers are PUBLISHED, not just kept. T02, T04, T05 and T11 keep their T-numbers — the rule has always been that a number is never reused, not when a tool is retired and not when it is folded — and a number nobody can look up is worth nothing, so ❓ Help 🔢 Tool numbers now lists each folded number with the tool that hosts it. Each of the four keeps its own Help section too, moved under its host as a sub-section with its emoji and name intact, and those sub-sections are in the Help contents strip, indented. Any in-app link written against a folded tile still lands on the host, and the ⌘K COMMAND PALETTE still answers to the old name: typing documentation, backup or Joey offers the folded tool and says which tool it lives in now and where inside it — a fold that takes a word out of the search box has hidden the verb, whatever the Help says." },
      { kind: "improved", tool: "Roadmap", text: "R52 🗂 One door per room — phase 1 of the tool consolidation review: 39 tiles to 35. The review found five tiles opening the same screen in different modes, two calling one function with a different argument, four carrying a private copy of the same helper, and three reading the same sign-in window twice. Phase 2 is the tabbed hosts — 🚦 Sign-in log, 🕓 Changes, 🧩 Policy building blocks, 🛡 Checks — and is not in this build." },
    ],
  },
  {
    build: 25337, date: "2026-09-11", title: "Is Jonathan in this group? Find and order in the members drawer",
    items: [
      { kind: "improved", tool: "Conditional Access groups", text: "The drawer's Members tab has a find box and an order switch (as read / name / UPN). Typing filters the members read here — direct members and the nested groups, which open by themselves on a match and step aside when nothing inside them matches — with a count of how many match, and every row keeps its × so a person can be found and removed in one motion." },
      { kind: "improved", tool: "Conditional Access groups", text: "A group bigger than the 500 members read is no longer a dead end: the count says how many were not read, and 🔎 (or Enter in the box) asks the tenant for the members matching the term — direct and transitive, placed under the nested group they came through — so the answer is either NOT A MEMBER or the person with a × that goes to the right group." },
      { kind: "fixed", tool: "Conditional Access groups", text: "A member listed under a DYNAMIC nested group no longer offers a × — the rule decides that membership, and the old button would have tried to remove the person from the parent group and failed." },
    ],
  },
  {
    build: 25336, date: "2026-09-11", title: "Who breaks when Require approved client app goes",
    items: [
      { kind: "new", tool: "Who is Anna to CA", text: "📵 Retired control. Microsoft retired Require approved client app on 30 June 2026: a policy that carries it is read-only — it enforces until disabled and cannot be edited, which is why the four REQ-PVM-ReqApp policies refuse every change — and the day it is replaced by Require app protection policy or simply removed, everyone who satisfied it THROUGH the approved app (a mobile app on a device that is not compliant) is blocked unless an Intune app protection policy already reaches them. The new card lists, per retired policy reaching her, the sign-ins that went through that path — apps, devices, last — and says which she is: blocked the day the control goes (no app protection policy seen for her yet — assign one first), ready for the replacement (a sign-in already shows an app protection policy satisfied on a non-compliant device), or not affected. The policies table marks a retired policy read-only. In the Markdown brief." },
      { kind: "new", tool: "Who is the wave to CA", text: "The same check across a wave: how many members satisfy a reaching approved-client-app policy through the app, how many of those already show an app protection policy working, and the red rows — the members who are blocked the day the control goes unless an APP policy reaches them first. Three tiles, the policies with their reach, the member table, every name opening 🕵; in the export." },
      { kind: "improved", tool: "Report-only impact", text: "A staged policy that grants on Require app protection policy now says under its verdict that report-only cannot evaluate that control — Microsoft documents it reports Failure there even where it passes once enforced — so its would-deny count is not evidence; enable it for a pilot group to see the real answer." },
    ],
  },
  {
    build: 25335, date: "2026-09-11", title: "A new tool: the apps Conditional Access cannot even name",
    items: [
      { kind: "new", tool: "Apps with no service principal", text: "T39, BETA. Conditional Access can only name what exists: an app that signs in but has no service principal in the tenant is not in the app picker — it can be neither included nor excluded by name, and only a policy on All resources reaches it, once it exists. One Graph call lists every app that signed in over the last 30 days; the tool diffs it against the service principals and, for each app left over, says which policies would apply the moment it exists (the 🧪 What-If verdict for an All-users sign-in — would apply with its grant, may apply with the condition the scenario cannot decide, or nothing at all), which policies already exclude the id — a phantom exclusion that protects nothing today and goes live on consent — and, after 📖 Read evidence, what Entra recorded on its newest sign-in. Five tiles, filter chips, Markdown and a CSV with one row per app id for whoever registers them, on purpose. Microsoft first-party ids are named from the built-in map; anything else is Unknown app with its id. The idea is from Jhope188's CA Policy Analyzer v1.17.0; the evaluator is ENCA's own What-If engine, and there is no generated PowerShell." },
    ],
  },
  {
    build: 25334, date: "2026-09-11", title: "User risk: what each remediation control can and cannot do",
    items: [
      { kind: "new", tool: "MS Learn checks", text: "Two checks on user-risk policies. A policy that remediates with Require password change ALONE cannot help a user who signs in without a password — passkey, Windows Hello for Business, certificate, Authenticator phone sign-in — so at high risk they stay blocked until an admin dismisses it; the finding names the passwordless methods the tenant actually has enabled, or says the gap is latent when none is. And a policy on Require risk remediation always carries an authentication strength, which an external authentication method (Duo, Okta, Ping …) cannot satisfy — raised only when the tenant has such a method enabled. Neither calls password change deprecated: Microsoft has not, and the CIS benchmark still names it. The tenant's authentication methods policy is read once per load for these." },
    ],
  },
  {
    build: 25333, date: "2026-09-11", title: "Exclusion analyzer: an excluded app is either covered somewhere else, or it is not",
    items: [
      { kind: "new", tool: "Exclusion analyzer", text: "Every app excluded from an All-resources policy is now checked against the rest of the tenant: does another ENABLED policy with a grant control reach that app for the same users? If nothing does, the app has no Conditional Access at all, and the risk review says so as a High — Microsoft's own guidance is a baseline policy on all users and all resources without resource exclusions. If something does, an info row names the covering policy so the pair can be kept in step. Report-only and Off policies never count as cover, and neither does a policy scoped to a pilot group when the exclusion sits on an All-users policy. The header, the row chips and the Markdown report carry the count." },
      { kind: "new", tool: "Exclusion analyzer", text: "A phantom app exclusion — an app id with NO service principal in this tenant — is called out as such (medium). It matches nothing today, and the moment someone consents to or creates that app it is excluded from the policy without anyone deciding so. Ported after reviewing the same two ideas in Jhope188's CA Policy Analyzer v1.16.4 and v1.17.0; the coverage test here is stricter about who a covering policy has to reach." },
    ],
  },
  {
    build: 25332, date: "2026-09-11", title: "Names for apps that are not here, and seventeen links re-checked",
    items: [
      { kind: "improved", tool: "Exclusion analyzer", text: "An excluded application that has NO service principal in the tenant used to show as a bare GUID. Microsoft's first-party app ids now resolve by name from a built-in map — Windows Azure Active Directory, Microsoft Authentication Broker, OneDrive SyncEngine, Global Secure Access Client and some sixty more — so an exclusion added before anyone consented to the app still reads as what it is. The tenant's own service principal name always wins; the map only speaks when the tenant has nothing. The same fallback sits behind every policy card and What-if." },
      { kind: "fixed", tool: "MS Learn checks", text: "All seventeen Learn links behind the checks were re-verified. One anchor had moved: token protection's known limitations now live in the Windows deployment guide, and the check links there. The platform check no longer calls token protection Windows-only — MDM-managed macOS and iOS devices with the Enterprise SSO plug-in are supported in preview, so a policy naming them gets a preview caveat instead of a wrong finding, while Android, Linux or no platform at all is still reported as blocked." },
    ],
  },
  {
    build: 25331, date: "2026-09-11", title: "Baseline scopes: the tenant setting is read, and the story is told in the past tense",
    items: [
      { kind: "improved", tool: "Best-practice & bypass checks", text: "The resource-exclusion check used to announce a change “coming March 2026”. It has come: since the rollout that began 15 June 2026 a sign-in that requests only the baseline scopes (openid, profile, email, offline_access, User.Read and the other basic directory scopes) is evaluated against Windows Azure Active Directory even when the All-resources policy has app exclusions — the old directory-enumeration path is closed. The check now READS the tenant's Baseline scopes setting and grades from it. Disable enforcement is High: every exclusion leaks the baseline scopes today. Customize behavior lists the policies that exclude the placeholder app and so keep the legacy behaviour by design — and says so, at low, when NO policy excludes it, because then the setting changes nothing. No selection saved is Microsoft's default, which now means enforced, and reads as an info together with Enable enforcement. If the setting cannot be read the finding says that instead of guessing." },
      { kind: "improved", tool: "MS Learn checks", text: "The All-resources-with-exclusions entry is rewritten for after the rollout: medium instead of high, the full baseline scope set, the Learn page on improved enforcement for resource exclusions, and one sentence from the tenant's Baseline scopes setting — enforced, DISABLED and leaking today, placeholder app excluded by design, or not read." },
    ],
  },
  {
    build: 25330, date: "2026-09-11", title: "CIS: Require risk remediation counts",
    items: [
      { kind: "improved", tool: "CIS Benchmark", text: "Catalog r5. Control 5.2.2.6 (user risk policy) accepts the newer Require risk remediation grant next to the password-change form the benchmark was written for. Risk remediation covers passwordless users too — a passkey or Windows Hello user flagged at high risk cannot complete a password change — and the service applies an authentication strength and sign-in frequency every time to such a policy by itself, so those two criteria are treated as implied by the control. A tenant that moved its user-risk policy to risk remediation no longer fails the control for it." },
      { kind: "improved", tool: "CA validator", text: "Require risk remediation has its own label wherever grant controls are named — the validator chips, What-if, the live baseline compare, the Teams devices reading and the best-practice checks — instead of showing as its raw name." },
    ],
  },
  {
    build: 25329, date: "2026-09-11", title: "Compliant device OR app protection is a pattern, not a weakness",
    items: [
      { kind: "fixed", tool: "Best-practice & bypass checks", text: "A policy granting compliant device OR app protection policy is no longer reported as a weakest-link OR. That pair is Microsoft's MDM-or-MAM pattern for BYOD — a managed device passes the compliance side, an unmanaged one passes the app-protection side — and both sides are management controls of the same tier, so there is no weaker control to fall through to. Until now only an OR WITHIN one tier (compliant OR hybrid-joined) was accepted and the mobile policies of every persona baseline came back High for it. An OR that still mixes in MFA, password change or terms of use keeps its High. Reviewed against the same fix in Jhope188's CA Policy Analyzer v1.17.1." },
    ],
  },
  {
    build: 25328, date: "2026-09-10", title: "The hunting read is ten times lighter, and the forecast shows up as it goes",
    items: [
      { kind: "improved", tool: "Sign-in failures", text: "The Defender hunting read that 🚦 🎚 🕵 🌊 🛂 share is slimmed in the query. On a 140-policy tenant every sign-in row carried 140 policy entries, 130 of them “not applied” — 30 KB of JSON per row that nothing reads except one count — and that is what pushed a 7-day Hunting + non-interactive read to 459 queries of 15-minute slices: 40 minutes for 93,500 rows. Those entries are now dropped server-side (mv-apply); the report-only not-applied ones survive as a list of ids so the out-of-scope counts stay exact; success, failure and the report-only verdicts stay whole. A row shrinks ten to twenty times, a day fits in one or two queries, and two days are read at once. A hunting schema that refuses the slim query falls back to full rows and says so on the progress line." },
      { kind: "improved", tool: "Report-only impact", text: "The forecast arrives as the days land. After every finished day (every five pages on the Entra log) the verdicts are rebuilt from what has been read so far and shown under a still-reading strip with the bar — a first answer in a minute on a tenant that used to make you wait for the whole window. ■ Stop keeps what was read and shows it as a partial window, said to be one — a policy that looks safe here may have its denials in the days not read — and never caches it as the whole. The header says which sign-in source it reads." },
    ],
  },
  {
    build: 25327, date: "2026-09-10", title: "Help catches up with the day",
    items: [
      { kind: "improved", tool: "Help", text: "Four sections were rewritten against what the tools do now. 🕵 Who is Anna to CA: five tiles, baseline policy numbers, the 🛡 Identity risk card that lists only the risk policies reaching her, 💻 Devices, 🔐 MFA on her sign-ins, the stopped table's why, the out-of-scope forecast verdict, folding cards. 🌊 Who is the wave: 🛡 Read identity risk for the whole wave, ■ Stop, folding. 🛂 Session controls: the two halves that fail on their own, ↻ Read the sign-in window again, ■ Stop, and where routing comes from. 🔒 Protect exclusions: it still described 2.x with one vault per run — now the two locks per group, nothing pre-ticked, a greyed tick that says why, persona and deploy groups resolving by name, dynamic groups that never nest, break-glass on any reference." },
      { kind: "improved", tool: "Help", text: "🎚 Report-only impact says where its sign-ins come from — the sign-in source segment shared with 🚦, 🕵 and 🌊: Entra sign-in log, Defender hunting, or Hunting + non-interactive — and that one window read is shared by five tools, not two. 👥 Conditional Access groups: 🧹 Archived groups explains partly done. 🛡 Restricted AUs: the no-guessing rule names its one exception, the baseline's own persona and deploy group names." },
    ],
  },
  {
    build: 25326, date: "2026-09-10", title: "A 502 is retried, said in one line, and Session controls re-reads only the log",
    items: [
      { kind: "fixed", tool: "All tools", text: "Microsoft's Graph edge answered one page of a sign-in read with nginx's “502 Bad Gateway” — an HTML page wrapped in a JSON error — and the whole window died on it, with the HTML, padding comments and all, printed as the reason. 502 is now retried the way 429, 503 and 504 already were (up to five times, backing off), inside a batch too; and when it still fails the message is one line: Microsoft's gateway answered with an error page instead of data — 502 Bad Gateway — transient, not this tenant or account, run it again." },
      { kind: "improved", tool: "Session controls", text: "When the Defender hunt succeeded and only the sign-in window failed, the note carries ↻ Read the sign-in window again: it re-reads the log alone and joins it to the activity already in hand, instead of a Rescan that repeats minutes of hunting." },
    ],
  },
  {
    build: 25325, date: "2026-09-10", title: "Protect: why a tick is greyed out, and the persona groups find their vault",
    items: [
      { kind: "fixed", tool: "Protect exclusions", text: "A greyed-out tick said “see left”, and the cell on the left did not say it was the reason. The tick now says why itself: no vault to put it in — map it, or pick a fallback unit in Settings; CAB-SEC-RMAU-INT-Exclusions does not exist yet — create it in 🛡 Restricted AUs; blocked by 2 nested groups; already; the directory did not return the nesting state. The row tick explains itself on hover too." },
      { kind: "fixed", tool: "Protect exclusions", text: "Every persona group — CAB-SEC-U-Persona-Admins, -Internals, -Externals, -GuestUsers, -GuestAdmins, -DevOps, -Microsoft365ServiceAccounts — and every deploy group (CAD-SEC-U-DG-INT and the rest) read “unmapped — no CA number in the name”. They are the baseline's own groups and name their persona in words; they now resolve to that persona's vault by name, the way break-glass already did. A tenant's own group with no persona in its name is still unmapped, and still says so." },
      { kind: "fixed", tool: "Protect exclusions", text: "A dynamic-membership group showed nesting as “not reported” and was counted as missing that lock. Its rule picks users or devices and a group can never be added to it, so the cell now reads 🚫 never — dynamic membership — and the group counts as having that lock." },
      { kind: "improved", tool: "Restricted AUs", text: "The same name resolution reaches ＋ Bulk add and 🏷 Group personas: the persona and deploy groups are offered for their own unit instead of appearing as unmapped." },
    ],
  },
  {
    build: 25324, date: "2026-09-10", title: "Partly done is a state of its own",
    items: [
      { kind: "fixed", tool: "Conditional Access groups", text: "🧹 Archived groups: a group taken out of 36 of its 39 policies while three refused the change showed a red ✗ refused, as if nothing had happened — 36 PATCHes had landed. The row is now an amber ◐ PARTLY DONE and says both numbers: taken out of 36 of 39, still named by the three that refused, not deleted so no policy points at nothing. The header counts partly done separately from failed, the dialog's summary line says what partly done means, and the report has a Partly done table with the next step: fix the refusing policies in the portal and run 🧹 again — the group is still there." },
      { kind: "improved", tool: "All tools", text: "The run ledger every batch write shows has the state for it — ◐ partly done, amber, counted on its own in the header and the footer — so any tool whose item is several writes can say that some landed and some did not, instead of choosing between ✓ and ✗." },
    ],
  },
  {
    build: 25323, date: "2026-09-10", title: "Who is Anna: out of scope is not no data, and the cards fold",
    items: [
      { kind: "fixed", tool: "Who is Anna to CA", text: "The report-only forecast said “no data — reach her but evaluated none of her sign-ins” for six policies that had in fact been evaluated on every one of her 7,111 sign-ins and found not to apply — a block on legacy authentication for a user with no legacy client, a high-risk policy for a user with no risk, an Android app policy on a Windows user. That is the opposite of no data: it is the answer. Such a policy now reads OUT OF SCOPE ON HER SIGN-INS with the evaluation count, the tile says “Nothing for her” when all report-only policies are like that, and the callout explains that going live changes nothing for her as she signs in today while a different client or a risk event would bring them into play. “No data” is kept for a policy that appears on none of her records at all, and now says what that means: created after the window, or the source dropped its verdicts." },
      { kind: "improved", tool: "Who is Anna to CA", text: "Every card — deployment groups, policies, identity risk, devices, MFA, stopped sign-ins, forecast — folds on its heading. Click to fold or unfold; the choice is remembered per card, so the next user or a rescan keeps the layout. A folded card keeps its heading and the counts in it." },
      { kind: "improved", tool: "Who is the wave to CA", text: "The same folding on the wave's cards — identity risk, readiness, policies, members, how the wave is built." },
      { kind: "improved", tool: "Who is Anna to CA", text: "The line under the Identity risk card says in plain words where each part comes from — the user-risk line and detections from Identity Protection (filled only on Entra ID P2), the risky sign-ins from her own records — and that the card only reads: dismissing or confirming a risk is done in the Entra portal under Identity Protection → Risky users." },
    ],
  },
  {
    build: 25322, date: "2026-09-10", title: "Who is Anna answers the MFA complaint; the wave reads identity risk",
    items: [
      { kind: "new", tool: "Who is Anna to CA", text: "🔐 MFA on her sign-ins. The complaint is always the same — “he keeps getting the Authenticator prompt on app X, which policy is it?” — and the stopped-sign-ins table could never answer it, because a prompt the user completes is a successful sign-in. The new card can: per app, the applied policies that demanded MFA on her sign-ins, how many sign-ins required it, and from the record's own authentication steps how many were a FRESH prompt versus a claim already in the token, from how many devices, with the last fresh prompt. Then it says why: fresh prompts spread over many devices (a non-persistent VDI pool is one prompt per host — the Perfetti case, nineteen AVD hosts in a week), a sign-in frequency or non-persistent browser session reaching her, or every requirement satisfied by the token — in which case the prompt she sees is per-user MFA, security defaults or the app, not Conditional Access. Hunting rows carry the requirement but not the steps and are counted as not known; the Entra log source tells them apart. In the Markdown export too." },
      { kind: "new", tool: "Who is the wave to CA", text: "🛡 Read identity risk, on demand, for the whole wave: Identity Protection's user risk per member (one read each, twenty to a batch; needs IdentityRiskyUser.Read.All and Entra ID P2), joined to the risky sign-ins the members already have from the shared window and to the risk-based policies aimed at the wave. Three tiles — members at risk by level, members with a risky sign-in in the window, risk policies firing now on whom — a list of the risk policies with how many members each reaches, and a table of the members that are flagged, remediated or had a risky sign-in, each opening in 🕵 Who is Anna. Before the read, a callout already names the members with a risky sign-in in the window. In the Markdown export." },
      { kind: "improved", tool: "Sign-in failures", text: "The hunting read now also carries AuthenticationRequirement, RiskLevelAggregated and RiskState, so the two cards above have the same inputs from Defender hunting as from the Entra log — bar the per-step authentication detail, which hunting does not have." },
    ],
  },
  {
    build: 25321, date: "2026-09-10", title: "Who is Anna: her policies, her devices, her numbers",
    items: [
      { kind: "fixed", tool: "Who is Anna to CA", text: "The 🛡 Identity risk card listed every risk-based policy in the tenant as “reaching her” — twenty rows for a user five of them targeted. It now lists only the ones that reach her, resolved the same way as the policies table (targeted, and not excluded), and says in one line how many do not and why: not targeted at her, or she is excluded. Insider-risk policies show their levels instead of a bare dash." },
      { kind: "improved", tool: "Who is Anna to CA", text: "Policy numbers are the BASELINE's — CA012 from “(NEW)CA012-BLOCK-…” — not ENCA's running number (CA001 = the first policy alphabetically), in the ladder, the exclusion cards, the tables and the export. A policy whose name carries no number shows in full. 🌊 Who is the wave to CA follows through the shared lookup." },
      { kind: "new", tool: "Who is Anna to CA", text: "💻 Devices she signs in from: one row per device in the window with what Conditional Access saw of it — Compliant, Managed but not compliant, Registered but not managed, or Unmanaged — the sign-in and stopped counts, the apps, when it was last seen. A callout says when a compliant-device grant reaches her and sign-ins came from devices that cannot meet it — the enforced ones are the Blocked rows, the report-only ones the forecast. State is per sign-in, not per device: a device made compliant yesterday shows compliant on the sign-ins since. The Markdown export carries the table." },
      { kind: "improved", tool: "Who is Anna to CA", text: "The stopped-sign-ins table says WHY the way 🚦 Sign-in failures does: under each policy, the control it demanded; under the result, the error code in words — MFA demanded and not completed (50074), compliant device required and this one is not (53000), device authentication demanded (50097) — rather than a bare number." },
    ],
  },
  {
    build: 25320, date: "2026-09-10", title: "The wave and Session controls can be stopped",
    items: [
      { kind: "improved", tool: "Who is the wave to CA", text: "The read has a ■ Stop button. Stopped while the group is being read, the tool says how many members it got to and offers the read again — nothing partial is shown, because the wave is analysed from the whole group and a half-read member list would report exclusions and other waves that are not there. Stopped during the sign-in window, the group half stays: members, exclusions, other waves, all of it, with a note that the log half was not read. A running Graph call cannot be cancelled, so the stop lands after the query in flight, and the progress line says so while it waits." },
      { kind: "improved", tool: "Session controls", text: "The same ■ Stop button. Stopped during the Defender hunt, the slices already read are kept and rendered as a PARTIAL window — the note names how many of the slices were read and that the sign-in window was skipped — because the events so far are real events and a large tenant's 30 days is dozens of two-minute queries. Stopped during the sign-in read, the Defender half stays and the note says routing to a CA policy is missing. A stop while another tool's read is being joined leaves the join and lets that read finish for its own tool." },
    ],
  },
  {
    build: 25319, date: "2026-09-10", title: "The promotion queue folds",
    items: [
      { kind: "improved", tool: "Help", text: "🚚 Waiting for production is a list again. Every row is one line — number, title, risk, builds — and opens on click to show what changed, why, the test checklist and the files; at twenty-five rows of all of that at once it had stopped being readable as a queue. Items on the SAME TOOL sit under one tool row, folded too, the way the TUNO queue does it: most of this queue is one tool's run of versions (👥 CA groups 5.0 to 5.9.8 is eleven rows) and the usual decision is the tool's batch, not eleven decisions. The tool row's tick takes every item and each item keeps its own tick, exactly as a hand-named group already did — a group still wins over the tool, because it is the deliberate batch with a reason. An item that touches three or more tools files under Several tools rather than under whichever tool happens to be named first. Which batches are open is remembered, a batch with a ticked item opens by itself so a selection is never out of sight, and Fold all closes everything. The exported order now names a tool batch that goes out incomplete, member by member, the way it already named an incomplete group — so a held-back version reads as a decision and not as a row somebody forgot." },
    ],
  },
  {
    build: 25318, date: "2026-09-10", title: "Migrate: the repoint finishes past a refusal",
    items: [
      { kind: "fixed", tool: "Conditional Access groups", text: "⑦ Migrate's repoint has four passes — add the new group to the includes, to the excludes, remove the old group from the includes, from the excludes — and it stopped at the first policy Graph refused, leaving the old group in every policy of the later passes. All four passes now run; the refusals are collected and named together, so the only policies left naming the archived original are the ones that refused, and the message says which and what to do next (fix the policy in the portal, then 🎯 Assign)." },
    ],
  },
  {
    build: 25317, date: "2026-09-10", title: "CA groups: archived originals still in policies",
    items: [
      { kind: "improved", tool: "Conditional Access groups", text: "A renamed-aside original a policy still names is a migration whose repoint did not finish — the policy targets the old, frozen group. Such a row now says so under its name, counts as Needs attention, has its own chip (🧹 Archived, still in policies), and the drawer's Protection tab says what to do: swap the group with 🎯 Assign, then delete the original via 🧹 Archived groups." },
    ],
  },
  {
    build: 25316, date: "2026-09-10", title: "Protect exclusions: break-glass groups on any reference",
    items: [
      { kind: "fixed", tool: "Protect exclusions", text: "Break-glass account groups were missing from the list. A candidate was a group some policy excludes, and Emergency_Access1 / Emergency_Access2 are included by the break-glass policy and excluded by none — so they never showed, even already in the BreakGlass vault. A group named like a break-glass group is a candidate on any reference now, tagged break-glass, with Used by reading included by n; ⑥ Protect inside CA groups follows the same rule." },
    ],
  },
  {
    build: 25315, date: "2026-09-10", title: "The hunting read says what it is doing",
    items: [
      { kind: "fixed", tool: "Session controls", text: "On a large tenant with Hunting + non-interactive the panel sat on “waiting for the first page” with an empty bar for minutes: a day is dozens of hunting queries of a minute each, and only a finished day moved the bar. Every query is now named — the day, the time slice, rows so far, slices halved for size — the bar moves inside a day and the clock runs on its own. Same for 🌊 Who is the wave to CA, 🚦 Sign-in failures and 🎚 Report-only impact." },
      { kind: "improved", tool: "Who is the wave to CA", text: "Two tools asking for the same sign-in window at once share one read: 🛂 Session controls and 🌊 the wave started together used to each read the whole window, doubling the wait. The second now says who is already reading and joins that read." },
    ],
  },
  {
    build: 25314, date: "2026-09-10", title: "Import: the run ledger",
    items: [
      { kind: "improved", tool: "Import", text: "The import shows the same run ledger every other write shows, in the dialog, instead of a toast per policy behind it. A first row for the dependency pass (groups, locations, strengths, contexts, terms of use — created or reused, counted), then one row per policy: created, updated in place or switched, the old version switched Off, unknown app references dropped, or ✗ with the reason on the row. Stop between policies. A clean run closes the dialog; one with a refusal stays open so the ✗ rows are read where they happened." },
    ],
  },
  {
    build: 25313, date: "2026-09-10", title: "CA groups: the baseline's policy number",
    items: [
      { kind: "fixed", tool: "Conditional Access groups", text: "Used by showed ENCA's running number (CA068, the 68th policy alphabetically) instead of the baseline's own (CA002 from the policy name), so CAB-SEC-U-CA002-Exclusion read as excluded by CA068. The list, the drawer's Policies tab and the matrices now show the number from the policy name, and the full name when it has none." },
    ],
  },
  {
    build: 25312, date: "2026-09-10", title: "Protect exclusions: nothing ticked for you",
    items: [
      { kind: "fixed", tool: "Protect exclusions", text: "3.0 pre-ticked every assigned exclusion group, so the bar said Protect 83 while one row was visibly ticked. Ticks now start empty: tick a row for both locks it lacks, one box for one lock, or the header box for every row that lacks something — and a selection carried over from CA groups arrives ticked." },
    ],
  },
  {
    build: 25311, date: "2026-09-10", title: "Protect exclusions 3.0: two locks per group",
    items: [
      { kind: "new", tool: "Protect exclusions", text: "Redrawn around the two things that widen an exclusion group without the policy being touched: a tenant-wide admin adding a member, and somebody nesting a group inside it. One row per group with a column for each lock — the restricted management administrative unit and disableNesting — and a tick for each, pre-set to what the row still lacks. Five tiles and chips say how far along you are (fully protected, vault only, nesting only, open, cannot here). A row that cannot be protected says why and carries the way out. The unit / scoped-administrator / acknowledgement settings fold into a drawer. The run shows the run ledger with both locks as steps; the report gets a Nesting column. Nesting is set in place and read back, never by recreating; on a directory without the property the screen says so once and the nesting tick is off the table." },
      { kind: "fixed", tool: "Conditional Access groups", text: "The Empty chip counted only the groups whose members had been read. The scan's direct-member count comes back inside the batch as text, which the parser could not read, so every unread group stayed at not read instead of 0 · empty. Read properly now, so Empty is right from the first screen." },
    ],
  },
  {
    build: 25310, date: "2026-09-10", title: "Restricted AUs: archived groups are not candidates",
    items: [
      { kind: "fixed", tool: "Restricted AUs", text: "After a migration, the unit card offered the renamed-aside original — Emergency_Access1 (migrated 2026-09-10) — as a break-glass group that cannot go in because it is role-assignable, with a Migrate button, while the real Emergency_Access1 was already a member. Archived originals are your rollback, not candidates: the persona chips and Bulk add skip them now." },
    ],
  },
  {
    build: 25309, date: "2026-09-10", title: "Group popup: nesting state",
    items: [
      { kind: "improved", tool: "List Policies", text: "Clicking a group on a policy card shows a Nesting row next to Role-assignable: 🚫 disabled (no group can be added as a member), allowed, impossible on a role-assignable group, or not reported by the directory. Read from v1.0 with the member preview, so it agrees with the 🚫 chip in Conditional Access groups." },
    ],
  },
  {
    build: 25308, date: "2026-09-10", title: "A finished migration unticks its groups",
    items: [
      { kind: "fixed", tool: "Conditional Access groups", text: "Groups migrated earlier kept turning up in the next Migrate under Not migrated as already a plain group. The ticks are by name, and the new group takes the old name, so a migrated group stayed ticked through the re-scan and was carried along. A completed Migrate or Archived-groups delete now drops its groups from the selection, and a tick on a group the scan no longer has is dropped on every render." },
    ],
  },
  {
    build: 25307, date: "2026-09-10", title: "Nesting disabled: read where it is answered",
    items: [
      { kind: "fixed", tool: "Conditional Access groups", text: "The 🚫 Nesting disabled chip stayed empty on a tenant whose groups had just been recreated with nesting disabled. The list read the property through the beta endpoint, which answers without it on some tenants; the create verifies through v1.0, where it is returned. The list now reads through v1.0 as well, so the chip, the row marker and the drawer line agree with what the create read back." },
    ],
  },
  {
    build: 25306, date: "2026-09-10", title: "A refresh stays out of your way",
    items: [
      { kind: "fixed", tool: "Conditional Access groups", text: "The re-read after a policy write took the screen when it finished — open another tool while it ran and the groups list came back in front of you. It now stays where you are and re-scans the list in the background, so it is current when you return. Every other tool's refresh gets the same rule: it returns you to where it was pressed only if you have not moved since." },
    ],
  },
  {
    build: 25305, date: "2026-09-10", title: "Migrate report: is nesting disabled?",
    items: [
      { kind: "improved", tool: "Conditional Access groups", text: "The ⑦ Migrate report has a Nesting column: per new group, disabled, allowed (not requested), ALLOWED with the reason it could not be set, or not available in this tenant — what the create read back, not what the tick asked for. When any new group still allows nesting the report says where to finish it (the group's Protection tab, 🚫 Disable nesting). The step ledger in the dialog says the same instead of assuming the tick took." },
    ],
  },
  {
    build: 25304, date: "2026-09-10", title: "CA groups: which groups have nesting disabled",
    items: [
      { kind: "new", tool: "Conditional Access groups", text: "A 🚫 Nesting disabled chip filters the list to the groups where disableNesting is set — no group can be added as a member. The list already read the property after the scan; now it shows: the chip with its count (it fills in a moment after the list — a 0 means none has it), 🚫 nesting disabled under the member count on those rows, and the drawer's Protection tab opening with the nesting state: disabled, allowed (with the Disable nesting button right there for an exclusion or break-glass group), impossible on a role-assignable group, or not reported by a directory that lacks the property." },
    ],
  },
  {
    build: 25303, date: "2026-09-10", title: "Who is Anna to CA: identity risk + state filter",
    items: [
      { kind: "new", tool: "Who is Anna to CA", text: "A fifth tile, Identity risk: whether Identity Protection has her at risk and at which level — low, medium, high, or confirmed compromised — since when and why, or remediated, dismissed, confirmed safe or never flagged. When a risk-based policy reaching her fires on that level, the tile names it. Risky sign-ins in the window are counted per level off her own sign-in records, and a 🛡 Identity risk card lists the risk detections of the last 30 days (type, level, state, activity, where) and the risky sign-ins (level, state, detection types, what CA did, Replay into What-If). The user record and the detections are an optional read — IdentityRiskyUser.Read.All and IdentityRiskEvent.Read.All, asked on the click, or read straight away when already granted; without Entra ID P2 the tile says so instead of guessing." },
      { kind: "improved", tool: "Who is Anna to CA", text: "The policies table has a second chip row for the policy STATE — Any state, Enforced, Report-only, Off — that combines with Reaches her / Excluded / Not targeted, the counts following the row above." },
    ],
  },
  {
    build: 25302, date: "2026-09-10", title: "Picking from a list stays picked",
    items: [
      { kind: "fixed", tool: "Who is Anna to CA", text: "Choosing a user from the search box no longer reopens the suggestion list over the name you just picked. Picking from the list fires the same event as typing, so the pick re-ran the search and the browser reopened the dropdown — it looked like the choice did not take. The same guard now sits on every suggest box: Compare users, What-If, User or Group analyzer, Who is the wave to CA, Gap analyse's named picks, CA validator's target, Licence gap's admin groups, Sign-in failures, Report-only impact, Session controls and ⑥ Protect's scoped administrators." },
      { kind: "fixed", tool: "Conditional Access groups", text: "A policy write from the list — Assign from the drawer, the Compare → Policies ticks, a restore — brings you back to the groups list. The re-read afterwards always landed on List Policies; it now returns to the tool it was pressed from, and re-scans the groups so the rows show the policies as they are now." },
      { kind: "improved", tool: "Conditional Access groups", text: "Archived groups counts the policy removals off as they go — taking it out of 112 policies… 10 of 112 — instead of one line that sat still for two minutes." },
    ],
  },
  {
    build: 25301, date: "2026-09-09", title: "One run ledger for every write",
    items: [
      { kind: "new", tool: "Conditional Access groups", text: "Every batch write shows the run ledger: the whole list before the first write, the row being written marked amber, ✓ green or ✗ red per row with the reason inline, the box scrolling to keep the working row in view, a count and a clock in the header, and Stop after this one. ⑦ Migrate (one row per group, its steps as notes), 🧹 Archived groups, ⑥ Protect, ② Create, ⑤ Import CSV and the Compare → Policies ticks use it. A dialog with failures stays open so the ✗ rows are read where they happened; Create keeps its ledger until you close, and the list re-reads the tenant then. R50." },
      { kind: "new", tool: "List Policies", text: "🎯 Assign's Apply and 🎚 Set policy state show the same run ledger in their dialog — the toast-per-policy and the spinner are gone. A run with failures keeps the dialog open; Back becomes Close." },
      { kind: "fix", tool: "Conditional Access groups", text: "Closing Migrate or Create after a write re-reads the tenant, so the list under the dialog shows the groups as they are now rather than the rows the write just changed; ticking a row while that re-read runs no longer errors." },
    ],
  },
  {
    build: 25300, date: "2026-09-09", title: "Session controls: no longer forever",
    items: [
      { kind: "fix", tool: "Session controls", text: "One hunting query over a day of CloudAppEvents on a large tenant scanned millions of rows with a full-text AuditSource test and a sort, and the panel showed a spinner with no number. The window is read in 4-hour slices now, each its own query with a 2-minute limit — a slice that runs out of time is halved down to 30 minutes and then reported as skipped — with per-slice progress; the AuditSource test is an exact match and top replaces order-by + take." },
    ],
  },
  {
    build: 25299, date: "2026-09-09", title: "Conditional Access groups: the Archived groups delete is visible while it runs",
    items: [
      { kind: "fix", tool: "Conditional Access groups", text: "The delete was working — the toasts were the only sign, and the dialog looked stuck for a minute with a greyed button. The dialog now shows a progress bar and a step log (taking it out of n policies… ✓ verified · deleting… ✓ deleted), the title says Working… 2/6, and Close is locked until it is done." },
    ],
  },
  {
    build: 25298, date: "2026-09-09", title: "Conditional Access groups: the Archived groups Delete button says why it is off",
    items: [
      { kind: "fix", tool: "Conditional Access groups", text: "The Delete button in 🧹 Archived groups could stay off with DELETE typed and five rows ticked. It re-evaluates on every tick, keystroke and re-render now, says how many it will delete, and says why it is off — tick the groups, or type DELETE." },
    ],
  },
  {
    build: 25297, date: "2026-09-09", title: "Conditional Access groups: the list sorts",
    items: [
      { kind: "new", tool: "Conditional Access groups", text: "Click Group, Status, Members, Used by or Protection to sort the list by it, again to flip, a third time to go back to needs-attention first. The select-all box sits on the row's centre line like the others." },
    ],
  },
  {
    build: 25296, date: "2026-09-09", title: "Conditional Access groups: the Migrate step list follows the unit you chose",
    items: [
      { kind: "fix", tool: "Conditional Access groups", text: "The Migrate step list kept naming the first restricted unit in the tenant after the dropdown was changed to another; it follows the choice now." },
    ],
  },
  {
    build: 25295, date: "2026-09-09", title: "Conditional Access groups: a refused policy update says why",
    items: [
      { kind: "fix", tool: "Conditional Access groups", text: "Four policies answered every add with a bare 400. Graph validates the whole policy on any change, so a policy the portal saved with a setting the API no longer accepts refuses every update — including adding a group. On a 400 the policy is re-read and the known combinations are named (app-protection grant without an iOS/Android-only platform condition, Exchange ActiveSync mixed with other client types, the retired deviceStates, app-enforced restrictions off Office 365, the retired GuestsOrExternalUsers include), with the fix: open it in the portal, adjust, save, retry. The outcome stays above the grid instead of vanishing in a toast; the tick cells read as buttons." },
      { kind: "fix", tool: "Assign groups", text: "Every group write carries the policy's guest / external-user block through. A PATCH of conditions.users that omitted it could drop it from the policy." },
    ],
  },
  {
    build: 25294, date: "2026-09-09", title: "Conditional Access groups 5.6: the Policies view fixes what it finds",
    items: [
      { kind: "new", tool: "Conditional Access groups", text: "Every missing cell on a differing row of the Policies view is a tick — add this group to this policy the way the other group already is on it (+ex or +in). ☑ Tick every missing cell, then one button applies them: one policy update per tick, nothing removed, the grid updating in place. A row where the picked groups are named differently (one included, one excluded) shows ? instead — that needs a person." },
    ],
  },
  {
    build: 25293, date: "2026-09-09", title: "Conditional Access groups: the Compare sheet sizes itself to its content",
    items: [
      { kind: "fix", tool: "Conditional Access groups", text: "The Compare sheet is as wide as the matrix needs — two groups do not earn the whole window — and as tall as the rows need, up to the tool area. The Half toggle stays." },
    ],
  },
  {
    build: 25292, date: "2026-09-09", title: "Conditional Access groups: policy differences called out on the Members view",
    items: [
      { kind: "improved", tool: "Conditional Access groups", text: "When the picked groups are referenced differently, the Members view says so in a red callout — which group is missing how many inclusions and exclusions — with a button to the Policies view, so the Members | Policies switch is not the only way to find it." },
    ],
  },
  {
    build: 25291, date: "2026-09-09", title: "Gap analyse: every coverage row is a filter",
    items: [
      { kind: "fix", tool: "Gap analyse", text: "A coverage row used to be clickable only when somebody had dropped out of it — Required to do MFA at 100% was dead. Clicking a row now lists the users who got that far, and its −n lists the ones who did not, so both halves of every stage open." },
      { kind: "fix", tool: "Conditional Access groups", text: "The 🧹 Archived groups dialog shows everything: it is as wide as the window allows, the table fits it with wrapping cells and no sideways scroll, and a group's policies are shown as the first two names plus '+n more' with the full list on hover." },
    ],
  },
  {
    build: 25290, date: "2026-09-09", title: "Conditional Access groups 5.5: Compare compares policies too",
    items: [
      { kind: "new", tool: "Conditional Access groups", text: "A Members | Policies switch in the Compare sheet. Policies is a groups × policies grid — ● in, ✗ ex, · not named — with the rows where the picked groups differ first and marked, and a line per group saying how many inclusions and exclusions it is missing against the others. After a migration that is the list the new group still lacks; policy names open the card, 🎯 Assign fixes it." },
      { kind: "fix", tool: "Conditional Access groups", text: "The member matrix is laid out like 🚪 Exclusion analyzer's: narrow group columns with the slack in a filler column, so two groups no longer stretch across the whole window." },
    ],
  },
  {
    build: 25289, date: "2026-09-09", title: "Conditional Access groups 5.4: a failed migration says where it stopped; Archived groups leave nothing behind",
    items: [
      { kind: "improved", tool: "Conditional Access groups", text: "Migrate: each group carries a step ledger — rename aside, create, copy members, repoint, verify, place in the AU — with ✓ ✗ ⚠ per step, the failing step named in the tag, and a 'Where things stand' line saying what the tenant looks like now and how to finish or undo. A failed create now rolls the rename back, so a group that failed there is exactly as it was; a failed member copy leaves every policy on the old group, so nobody is uncovered; a failed repoint says how many policies got the new group and how many lost the old one." },
      { kind: "new", tool: "Conditional Access groups", text: "🧹 Archived groups leaves nothing behind: a ticked group still named by a policy is taken out of those policies first (live read, removal, read-back) and deleted only when no policy names it. 🔗 Check other uses runs the User or Group analyzer's sources over the ticked groups — app assignments, Intune, licensing, Teams, admin units — and shows the hits per group before you delete; the report lists what each deleted group was taken out of and what else still pointed at it." },
    ],
  },
  {
    build: 25288, date: "2026-09-09", title: "Conditional Access groups: Compare opens full height",
    items: [
      { kind: "fix", tool: "Conditional Access groups", text: "Compare opens full height — the tool area below the header and the tabs — because a 79 × 2 matrix in half a window was not readable. ▁ Half in its header drops it to the half sheet where the list stays visible and the matrix follows your ticks; the choice is remembered." },
    ],
  },
  {
    build: 25287, date: "2026-09-09", title: "Conditional Access groups: the dialog covers the tool, not the app",
    items: [
      { kind: "fix", tool: "Conditional Access groups", text: "The dialog starts below the header and the tool tabs and no longer locks the page, so every other tool stays one click away while a migration runs — the tool keeps its own window in its own tab. ⟳ Rescan inside Migrate re-checks the same groups with the same scope instead of throwing the list's scan away and checking all 94 role-assignable groups." },
    ],
  },
  {
    build: 25286, date: "2026-09-09", title: "Conditional Access groups: Empty is counted for every group",
    items: [
      { kind: "fix", tool: "Conditional Access groups", text: "Empty counted only the groups whose members had been read, so the chip said 1 on a tenant with a dozen empty exclusion groups. The scan now counts every group's direct members ($count, in the same batch as the nested-group read), so Empty is right from the first screen, and an unread row shows its direct count next to the read button." },
      { kind: "fix", tool: "Conditional Access groups", text: "The word 'drift' under the status is gone: it stood for 'role-assignable — migrate it', which the Protection column and the Role-assignable chip already say; the one drift that still shows is 'assigned, template is dynamic'. Role-assignable no longer counts as Needs attention — 66 of them drowned the dangling, unprotected and nested rows." },
    ],
  },
  {
    build: 25285, date: "2026-09-09", title: "Conditional Access groups: the Restore row fits",
    items: [
      { kind: "fix", tool: "Conditional Access groups", text: "A row with 🔁 Restore and ⋯ overflowed the actions column and the status column broke 'present' in two. Column widths re-cut — status 84px, actions 150px, the buttons stacking on a narrow window; headers never wrap." },
    ],
  },
  {
    build: 25284, date: "2026-09-09", title: "Conditional Access groups 5.3: every action reviewed on a real tenant",
    items: [
      { kind: "fix", tool: "Conditional Access groups", text: "The drawer follows the tick: ticking a row opens it, unticking the open row opens the last one still ticked — the pane no longer shows a group you did not select. The drawer's ＋ Add and × had lost their click handler when the list moved into its own element — restored." },
      { kind: "fix", tool: "Conditional Access groups", text: "⋯ → Read members / Protect / Migrate / Import / Create now go the same way the bar goes: straight to the matrix or the scoped check for that one group, not the 133-group picker in a full-height sheet. Compare shows the groups you picked, not every group read this session. The sheet is sized to its content." },
      { kind: "fix", tool: "Conditional Access groups", text: "Migrate reuses the protection map the list already read (no memberOf call per candidate), and on a tenant without Entra ID P2 it treats the PIM eligibility read's licence error (AadPremiumLicenseRequired) as 'no eligible roles' instead of skipping the group — a P1 tenant cannot hold eligible assignments, so the active-role check is the whole answer." },
      { kind: "fix", tool: "Conditional Access groups", text: "The list fits its card: fixed column widths and wrapping cells, so the ⋯ column is never hidden behind a sideways scroll." },
    ],
  },
  {
    build: 25283, date: "2026-09-08", title: "Sign-in source: a tenant without the hunting table says so",
    items: [
      { kind: "fix", tool: "Sign-in failures", text: "A tenant whose hunting schema has no EntraIdSignInEvents (the table exists only with Entra ID P2) fell through to the AADSignInEventsBeta fallback, which is gone too, and the error quoted the fallback's name — misleading. The fallback is now tried only when the error names the table itself, and when both names fail the message says what it is: no Entra sign-in table in this tenant's schema, needs P2, switch the source back to the Entra sign-in log. Applies to 🚦 🎚 🕵 🌊." },
    ],
  },
  {
    build: 25282, date: "2026-09-08", title: "Who is Anna to CA: nested is loud",
    items: [
      { kind: "improved", tool: "Who is Anna to CA", text: "The tool already knew whether she is in a group directly or nested via another — and wrote it in grey. It is now marked ↪ in red wherever a group reason appears: the exclusion rungs, the Reaches-her-via column, the standing-bypass callout — with the note that whoever manages the nested group decides, and that she was never added to the exclusion group itself. Same reading 🚪 Exclusion analyzer and 👥 Conditional Access groups now make." },
    ],
  },
  {
    build: 25281, date: "2026-09-08", title: "Exclusion analyzer: nesting in sight",
    items: [
      { kind: "new", tool: "Exclusion analyzer", text: "Every excluded group was already expanded to its transitive members, so users who arrive through a nested group were counted — but not shown as such: an exclusion group with 0 direct members and 136 through nesting read as 136 excluded users. The scan now also reads each excluded group's direct members and its nested groups' members (two batches), so the matrix row says ↪ all through 9 nested groups, the member list names the nested group each member came through (direct first), the effective-users matrix shows ↪ for a user excluded through nesting only, the head counts users through nesting, and the risk review flags it — Medium for nested groups inside an excluded group, High when an exclusion group is fed entirely by nested groups, because whoever manages those groups decides who bypasses the policy. CSV and Markdown carry the path. R49." },
    ],
  },
  {
    build: 25280, date: "2026-09-08", title: "Conditional Access groups: the empty dialog on open",
    items: [
      { kind: "fix", tool: "Conditional Access groups", text: "The dialog and sheet containers are flex boxes, and display:flex beat the hidden attribute — so an empty dialog covered the list the moment the tool opened. hidden wins now." },
    ],
  },
  {
    build: 25279, date: "2026-09-08", title: "Conditional Access groups 5.2: the actions never take the list away",
    items: [
      { kind: "fix", tool: "Conditional Access groups", text: "An action from the bar used to swap the whole list for the engine screen, and Migrate's re-render after its scan wiped the ← Groups bar with it — you were in Migrate with nothing else on screen and no way back." },
      { kind: "new", tool: "Conditional Access groups", text: "The writes — Create, Assign, Import, Protect, Migrate — open in a dialog over the dimmed list, with your selection carried across; close it (✕ or Esc) and the ticks and the open row are exactly where you left them. ③ Compare opens as a sheet rising from the actions bar, the bar becoming its header; the list above stays live — tick more rows and the matrix follows. The actions bar is a real floating bar now, fixed to the bottom of the window. After a write the tool lands back on the list, not the old ① table." },
    ],
  },
  {
    build: 25278, date: "2026-09-08", title: "Conditional Access groups: Migrate from the list checks only what you came with",
    items: [
      { kind: "fix", tool: "Conditional Access groups", text: "Migrate reached from the groups list was checking every role-assignable group in the tenant — 66 groups, three reads each — for the one group you clicked. It now checks only the groups you came with, says so with a scoped tag, and offers the full check as a button. The groups themselves were already read; what the wizard reads per candidate is what the list does not hold: directory roles, the direct member count that will move, and restricted-AU membership." },
    ],
  },
  {
    build: 25277, date: "2026-09-08", title: "Conditional Access groups: chips and the nesting switch read as controls",
    items: [
      { kind: "improved", tool: "Conditional Access groups", text: "Filter chips: ink text, a firm border, lemon when on — the same lemon the primary buttons use, in both themes. The three chips about a security exposure carry their colour even idle: Needs attention and Has nested groups red (a live bypass), Not protected amber (an unguarded one). The Members / Show nesting / Nested only switch in ③ Compare is a recessed track with a raised lemon key, so all three read as buttons. The chips in 🌊 Who is the wave to CA and 🛂 Session controls pick up the same base look." },
    ],
  },
  {
    build: 25276, date: "2026-09-08", title: "Conditional Access groups: the actions bar in dark mode",
    items: [
      { kind: "fix", tool: "Conditional Access groups", text: "The actions bar in dark mode was pale green with white text — unreadable. It now takes the deep green surface with a light border and light text, in both the chosen and the system dark theme." },
    ],
  },
  {
    build: 25275, date: "2026-09-08", title: "Conditional Access groups 5.1: nesting in sight, All groups scope, the bar on click",
    items: [
      { kind: "new", tool: "Conditional Access groups", text: "Every scan now reads each group's nested groups (direct group members, one batch), so the ↪ Has nested groups chip is always there with a count before any member is read, the members column and the drawer name the nested groups, and a nested group inside an exclusion or break-glass group is Needs attention — whoever manages the nested group decides who bypasses the policy. That is the answer to 'what about nesting after a migration': Entra refuses groups inside a role-assignable group, the plain group that replaces it accepts them, disableNesting on the new group is offered but not generally available, so the list keeps it visible instead." },
      { kind: "new", tool: "Conditional Access groups", text: "All groups scope — the third scope from the mockup: every security group in the tenant (first 5,000) next to the baseline's and the referenced ones, the extras listed as not in the baseline; their nesting and members are read when opened." },
      { kind: "fix", tool: "Conditional Access groups", text: "The actions bar shows as soon as a row is open and acts on that row until you tick more; ✕ closes the drawer. Protect and Migrate reached from the list run their check on arrival for the groups you came with instead of showing a Scan button for what you just clicked. The drawer sticks below the toolbar whatever height the chips wrap to, so its header stays in sight." },
    ],
  },
  {
    build: 25274, date: "2026-09-08", title: "Sign-in failures: the hunting source survives a large tenant, second attempt",
    items: [
      { kind: "fix", tool: "Sign-in failures", text: "Hunting + non-interactive on a 4-hour window still failed with 'Query execution has exceeded the allowed result size' after slicing down to 15 minutes — the policies JSON on every row is what weighs, not the row count. A 15-minute slice that still exceeds the size now lowers its row cap (20,000 → 10,000 → … → 1,000) and is reported as capped instead of failing the whole read. And Enforced on the hunting source now filters in the query — CA failures and the interrupt error codes only — so it reads hundreds of rows where the full window is hundreds of thousands; it reuses the shared window when 🎚 already read it. Report-only still reads the whole window." },
    ],
  },
  {
    build: 25273, date: "2026-09-08", title: "Conditional Access groups: one read, then everything is a row",
    items: [
      { kind: "new", tool: "Conditional Access groups", text: "The seven tabs — each starting its own scan, with “who is in CA011-Exclusion” three clicks and a 708 × 123 matrix away — are replaced as the way in by one LIST of groups and a DETAIL DRAWER that follows the row you click. The list carries status, members (count, direct vs nested, read on demand), the policies that use the group with their state, and its protection, with filter chips for needs attention, missing, gone, empty, not protected, role-assignable, nested and not in the baseline; search matches members too. Tick rows for the actions bar: read members, compare selected (the old matrix, only for what you ticked), assign, protect, migrate, import CSV, create the missing ones — each opens the engine screen with the selection carried across and a ← Groups button back. Each row offers what applies to it: Create on a missing group, Restore on a dangling reference, the wave on a deploy group. The drawer: Members as a tree (direct members, then each nested group with its own members; add inline; × removes from the group the member actually sits in, asking first), Policies with state, Protection with the button that fixes it, History from the directory audit log. Nothing scans twice. R48." },
    ],
  },
  {
    build: 25272, date: "2026-09-08", title: "The roadmap catches up, and the two temporary tools get their Help",
    items: [
      { kind: "improved", tool: "Roadmap", text: "Eight cards that were missing. In Now: R40 Who is Anna to CA, R41 Who is the wave to CA and R42 remove a member from a group — all in production since 309. In beta today: R43 Session controls, R44 the sign-in source switch and R45 the nesting view of the members matrix. Next: R46 Workload identity Conditional Access and R47 the Defender half of Device reality check, both designed and not yet built. R05 Baseline usage guide moves from Now to In beta today, where a beta-only tool belongs." },
      { kind: "improved", tool: "Help", text: "📵 SMS and voice retirement and ⏳ memberOf retirement had no Help section — the only two tools without one. Both have one now: what the retirement does, the verdicts, the one write the SMS tool carries (the passkey dynamic-migration opt-out), the three surfaces the memberOf scan reads and what a frozen rule means for a Conditional Access policy." },
    ],
  },
  {
    build: 25271, date: "2026-09-08", title: "The hunting sign-in source survives a large tenant",
    items: [
      { kind: "fixed", tool: "Sign-in failures", text: "On a large tenant the Defender hunting source failed with “Query execution has exceeded the allowed result size”: a day of sign-ins, each carrying its ConditionalAccessPolicies JSON, is more than one hunting response may return. The window is now read in explicit datetime slices — a day at first — and a slice that fails on size, or comes back at the row cap, is halved and both halves read, down to 15 minutes; only a 15-minute slice that still hits the cap is reported as capped. The progress line says how many slices were halved. 🎚 Report-only impact, 🕵 Who is Anna to CA and 🌊 Who is the wave to CA share the read and the fix." },
    ],
  },
  {
    build: 25270, date: "2026-09-08", title: "CA groups matrix gets its grid; Gap analyse gets its number",
    items: [
      { kind: "fixed", tool: "Conditional Access groups", text: "The ③ Members matrix finally has the grid every other matrix has. Since build 97 it was written with class names no stylesheet defined, so it rendered as bare rows — no card, no sticky header, no sticky first column — which the nesting view made impossible to ignore. It now uses the shared grid of 🔍 Gap analyse and 🚪 Exclusion analyzer: vertical group headers with the member count in the tooltip, a sticky Member column, scrolling inside its own box." },
      { kind: "fixed", tool: "Gap analyse", text: "The header carries the T03 chip like every other tool, and the ← Back to policies button is gone — the tab bar already leads back to List Policies, and a second Back control read as a stray." },
    ],
  },
  {
    build: 25269, date: "2026-09-08", title: "Session controls: type-ahead and hour windows",
    items: [
      { kind: "improved", tool: "Session controls", text: "The filter box suggests as you type — the users, apps, files, Defender policies and Conditional Access policies in the current result, labelled by kind — and the window gains 1-hour and 4-hour ranges next to 24 hours, 7 and 30 days, for checking a block that just happened." },
    ],
  },
  {
    build: 25268, date: "2026-09-08", title: "CA groups ③ Members: hide empty groups, readable nesting labels",
    items: [
      { kind: "improved", tool: "Conditional Access groups", text: "Three things a 708 × 123 matrix asked for. HIDE EMPTY GROUPS — a checkbox next to the nesting segment drops the empty columns (63 of 123 on a baseline tenant, empty by design), and the wall of empty-group names becomes one line that opens on click. The label under a ◐ shows the TAIL of the nested group name, since nested groups share a long prefix and the tail is what tells them apart, with the full list in the tooltip. A column whose every member came in through nesting carries ◐ in its header and says so — nothing in it is removable from this group." },
    ],
  },
  {
    build: 25267, date: "2026-09-08", title: "CA groups ③ Members shows nesting",
    items: [
      { kind: "improved", tool: "Conditional Access groups", text: "③ Members shows HOW as well as WHO. Every member read also reads the group's direct list and its nested member groups, so a Members / Show nesting / Nested only segment turns the matrix from ● into ● direct and ◐ through a nested group — the child group named under the dot — and a NESTED GROUPS panel lists each nested group with its member count, its dynamic rule when it has one, and its members on click. It matters for the write: a user in an exclusion group through SG-Finance-All cannot be removed from the exclusion group, only from SG-Finance-All, so a ◐ cell offers no × and the panel says where − Remove has to happen. A nesting read that fails leaves the flat matrix as it was and says so." },
    ],
  },
  {
    build: 25266, date: "2026-09-08", title: "A sign-in source switch, and Session controls tiles that filter",
    items: [
      { kind: "new", tool: "Sign-in failures", text: "A Sign-in SOURCE segment, shared with 🎚 Report-only impact, 🕵 Who is Anna to CA and 🌊 Who is the wave to CA: Entra sign-in log (interactive, capped at 10,000, AuditLog.Read.All), Defender hunting (the same interactive sign-ins from EntraIdSignInEvents through advanced hunting on Graph — ThreatHunting.Read.All, no cap, 30 days) or Hunting + non-interactive, which adds the token refreshes and background client sign-ins the Graph list never returns — where sign-in-frequency re-prompts at night, legacy-protocol blocks of service accounts and token-protection failures live. Chosen once per tenant, one cached window per source; the hunting read is one query per day so a response never hits the 50 MB cap, a day that hits the row cap says so, and the table name falls back to AADSignInEventsBeta until its retirement on 19 October 2026. With non-interactive rows in the result, the interactive / non-interactive counts in the header are chips that filter the list, the same chips sit in the filter strip, and each card says non-interactive. Hunting needs Entra ID P2 for the table to be populated." },
      { kind: "improved", tool: "Report-only impact", text: "Reads from the shared sign-in source and says which one in the header — and says when non-interactive sign-ins are in the verdicts, because a report-only forecast that counts token refreshes is a different number." },
      { kind: "improved", tool: "Session controls", text: "The four tiles are filters: the number sets the table it counts and the counts under each tile narrow further — App Control / other session controls, policies that routed a session, logins logged, blocked, protected, step-ups, audited, unmatched — and the page scrolls to the table the tile filtered. A Routed-a-session policy chip was added to match." },
    ],
  },
  {
    build: 25265, date: "2026-09-08", title: "Session controls",
    items: [
      { kind: "new", tool: "Session controls", text: "New tool, BETA and only here: what a session control actually DID. The sign-in log stops at “policy applied — Conditional Access App Control”; the blocked download, the protected file and the step-up are written by Defender for Cloud Apps, so until now “is CA308 blocking downloads” had no answer in ENCA. This tool reads Defender's activity log through advanced hunting on Microsoft Graph (ThreatHunting.Read.All, asked on the click — no second portal, no API token) and joins every event back to the Conditional Access policy that routed the session, using the sign-in window 🚦 Sign-in failures and 🎚 Report-only impact already share. Per policy with a session control: which control, sessions routed, what Defender did behind it, the Defender policies matched, and a verdict in words — Acting, Watching, Monitor only (routes, never blocks), Routed but nothing acted, Nothing routed, Off, Report-only. Then every Defender event with its routing policy, and the Defender session policies seen with the CA policy that routes to each or the warning that none does. A schema panel lists the action types and raw field names actually seen, because the words a blocked download uses differ per app and are documented nowhere — if a block shows as plain Activity, that list is what makes the classifier exact. Reads only." },
    ],
  },
  {
    build: 25264, date: "2026-09-08", title: "Production is 309",
    items: [
      { kind: "fixed", tool: "Help", text: "Items 129, 130 and 131 — 🕵 Who is Anna to CA, 🌊 Who is the wave to CA and the − Remove in 👥 CA groups ③ Members — went to production as build 309. They leave the promotion queue, productionBuild moves to v1.0.309, and the two new tiles drop their only-here chip on both channels; BETA stays on both until they have proven themselves on real tenants." },
    ],
  },
  {
    build: 25263, date: "2026-09-08", title: "CA groups can remove a member",
    items: [
      { kind: "improved", tool: "Conditional Access groups", text: "③ Members can REMOVE a member as well as add one: a − Remove button next to ＋ Add, and an × on every ● in the matrix when you hover it. Both ask first, and the question says what the group is used for — taking someone out of an EXCLUSION group puts them back inside the policy, taking them out of an include group takes them out of its scope — with the number of policies either way; the success line names the policies the user is inside again. Dynamic groups are not offered, since the rule decides their membership, and a user not read as a member is refused rather than deleted blind. The group is re-read afterwards so the matrix shows the result. Needs Group.ReadWrite.All, asked on the click." },
    ],
  },
  {
    build: 25262, date: "2026-09-08", title: "Who is the wave to CA",
    items: [
      { kind: "new", tool: "Who is the wave to CA", text: "New tool, BETA and only here: the 🕵 Who is Anna to CA picture for a whole deployment group. Pick one of the active baseline's deploy or persona groups (offered with their member counts) or type any group, and get — per report-only policy that targets the wave — a GO-LIVE READINESS verdict: how many members would be locked out (named), prompted or unchanged, and how many were silent, which counts as no data and never as safety. Not yet, Friction only, Ready or No data. Around it: the policies that target the group and how (direct include, via a parent group, All users, or reaching members some other way), how many members an exclusion takes back out and through which group, the sign-ins Conditional Access stopped for members, and every member with how they got in — direct, via which child group, dynamic rule — and flags for a standing bypass, two waves at once, blocked, would be locked out, no Entra ID P1, disabled. Every member name opens 🕵 Who is Anna to CA; that tool's stage tile links back to the wave. Reads are bounded by the groups the policies name rather than by the members, and every member is resolved with the same rule the per-user tool uses, so the two cannot disagree. Markdown report and a CSV of every member. Reads only." },
    ],
  },
  {
    build: 25261, date: "2026-09-08", title: "Who is Anna to CA",
    items: [
      { kind: "new", tool: "Who is Anna to CA", text: "New tool, BETA and only here: one user, the whole Conditional Access picture on one screen. Type a UPN and get four answers at once — her DEPLOYMENT STAGE (which of the baseline's CAD-SEC-U-DG-* groups she is in, and how: direct, or nested via which parent), how many policies REACH her and via what (All users, a group with its path, a role, guest type — or EXCLUDED and by what), the sign-ins Conditional Access actually STOPPED for her in the window, and what happens to her the day everything in REPORT-ONLY goes live: locked out, extra prompts, no change, or no data. Exclusion groups she is in are listed with the policies they take her out of; one that bypasses an enforced policy is called a standing bypass, and who put her there is a click away in ⚖ Compare users or 🕓 Change audit. The sign-in half reads only this user's sign-ins, so it never hits the record cap, and reuses the window 🚦 Sign-in failures and 🎚 Report-only impact already read when that window was complete. Registered MFA methods are an optional extra read. Buttons out to ⚖ Compare, 🧪 What-If, 🔗 User or Group analyzer and a 🧪 Replay per stopped sign-in; Markdown brief for the ticket and CSV of the policy table. Reads only." },
    ],
  },
  {
    build: 25260, date: "2026-09-08", title: "Production is 308, and the promotion queue can batch",
    items: [
      { kind: "improved", tool: "Help", text: "Waiting for production groups items that belong together - a tool and its Help section, a feature and the fixes it grew on beta - under one group row. The group's tick takes every member; each member keeps its own tick, so one can be held back from the batch without losing the batch (the R28 case, where 67 stayed behind while 61-66, 68 and 69 went). A group that goes out incomplete is named in the exported order, member by member, so a deliberate hold-back reads as one and not as an item somebody forgot. Groups are declared in js/promote.js: a group id on each member and one title and reason in PROMOTE.groups." },
      { kind: "fixed", tool: "Roadmap", text: "The initials-only header (item 128, builds 25258 and 25259) went to production as build 308, and productionBuild in the promotion queue moves to v1.0.308 to match." },
    ],
  },
  {
    build: 25259, date: "2026-09-08", title: "The header keeps only your initials",
    items: [
      { kind: "improved", tool: "All tools", text: "The account button is now the initials circle alone - the tenant name and the signed-in account moved into its menu, under Tenant and Signed in as, so the top right of every tool is the theme toggle and one small button. The Branding settings dialog (the former gear button beside it) is a row in the same menu, above Sign out. Nothing was taken away, it is one click further in; hovering the initials still shows tenant and account as a tooltip." },
    ],
  },
  {
    build: 25258, date: "2026-09-08", title: "A tidier header: one account button",
    items: [
      { kind: "improved", tool: "All tools", text: "The tenant name, the signed-in account and the initials are now one account button at the top right. Sign out lives in its menu, together with Copy tenant ID - the menu also shows the display name of who is signed in, which the header never had room for. The header's own Tools button is gone: the tab bar under it carries the same home icon, so the two sat one above the other doing one job. The logo still returns to the tools overview." },
    ],
  },
  {
    build: 25257, date: "2026-09-07", title: "Production is 307",
    items: [
      { kind: "fixed", tool: "Roadmap", text: "The R06 card move went to production as build 307 - a documentation-only release, nothing else in it - and productionBuild in the promotion queue moves to v1.0.307 to match." },
    ],
  },
  {
    build: 25256, date: "2026-09-07", title: "R06 is out of beta, and the roadmap now says so",
    items: [
      { kind: "fixed", tool: "Roadmap", text: "R06 Self-hosting with Docker sat under In beta today while its own chip read live · beta 25195 · production 305 - the card's text was corrected when item 92 went to production, but the card itself was never moved, so the heading over it kept saying not yet in production. It now sits in Now, next to R15, which shipped in the same beta build. In beta today is back to the one thing that is beta-only: R01 CIS Benchmark." },
    ],
  },
  {
    build: 25255, date: "2026-09-07", title: "R36 and Teams devices are in production",
    items: [
      { kind: "improved", tool: "All tools", text: "Promotion-queue items 122 to 127 have gone to production as build 306: the Deploy to Azure branding descriptions, R36 and R36.1 (the Joey Verlinden baseline as a first-class baseline read live, the active baseline per tenant chosen by match, shared E-Admins, import from the repository and the switch-baseline mode), the baseline-leftovers cleanup, the three text boxes with the app's input class, and Teams devices (T35, still BETA there too). The queue is back to the two items that belong to beta-only tools - the CIS Help section and the Baseline usage guide - and productionBuild moves to v1.0.306." },
      { kind: "fixed", tool: "Roadmap", text: "R36's card on this channel now says live · beta 25253 · production 306, the step of a promotion that each channel's own copy of the page makes easy to miss. Without it the card keeps claiming the work is beta-only while the queue, correctly, shows no gap." },
    ],
  },
  {
    build: 25254, date: "2026-09-02", title: "Teams devices: a tile-length description",
    items: [
      { kind: "fixed", tool: "Teams devices", text: "The home tile carried the whole design note — twice the height of every tile beside it. It now asks the one question the tool answers (is the shared-device exclusion group catching every Teams Room, Shared Space phone and Phone resource account, and nobody else?) and says what it does about it; the detail lives in Help and the changelog." },
    ],
  },
  {
    build: 25253, date: "2026-09-02", title: "The baseline card says what its numbers mean",
    items: [
      { kind: "improved", tool: "Baseline Policies", text: "The summary reads its own numbers out, for THIS tenant: how many of the catalog's own policies are here (and, apart from that, how many of the E-Admins every baseline expects), what missing means, that a NUMBER CLASH is a CA number taken by a different policy — naming whose, by its naming — which counts as absent and is deployed alongside rather than replaced, and that NOT IN BASELINE is the tenant's numbered policies this catalog does not define, with a note that they are the other baseline's and nothing is wrong with them. Every count chip carries the same meaning as a tooltip, and the right-hand column splits the import count into missing, outdated and beside-a-clash." },
      { kind: "improved", tool: "Baseline Policies", text: "The CloudFellows card also says by match when nothing is saved — 89 under CloudFellows names and 28 under Joey Verlinden names, so CloudFellows stays active — with 📌 Keep, instead of a bare Active baseline that left a tenant holding both baselines to guess why. A saved choice reads saved for this tenant; the non-active card says which of the two it is and that the preview below is the way across." },
      { kind: "fixed", tool: "Baseline Policies", text: "On a tenant holding both baselines, a CA number both catalogs use was matched to whichever policy sorted first — the CloudFellows CA000 passed as Joey Verlinden's CA000, Joey's CA1xx admin policies passed as CloudFellows' at an unknown version (26 of them), and the match score for the active baseline was read off the wrong rows. The policy carrying the catalog's exact name now wins a shared number, and a catalog that does not version its names counts only the exact name as present; a same-number policy under another name is a clash with the reason stated." },
    ],
  },
  {
    build: 25252, date: "2026-09-02", title: "Teams devices: a rollback file before every write",
    items: [
      { kind: "improved", tool: "Teams devices", text: "Write downloads a rollback file BEFORE it touches the tenant: the group as it is now — membership rule, processing state, group types, and for an assigned group its members, because the write converts it to dynamic and Entra will not give those members back — together with the exact PATCH and the PowerShell line that restore it. After the write a Roll back button restores the previous state in the same session; the file covers the day after. Create records the delete that undoes it." },
      { kind: "fixed", tool: "Teams devices", text: "The user-suite markers prefer the SharePoint plans whenever the tenant's suites carry them, and derive a plan only for a suite those do not cover. The greedy pick could choose one plan that sits in every suite, and a plan like that can be one admins switch off per user — a person with it disabled would then read as a device and land in the group." },
    ],
  },
  {
    build: 25251, date: "2026-09-02", title: "Teams devices: the people with a device licence are a list, not a line",
    items: [
      { kind: "improved", tool: "Teams devices", text: "The accounts the rule keeps out because they hold a device licence AND a user suite are now a table under the rule — account, UPN, every licence on the account with the device SKU marked, enabled or disabled — up to 100 rows, and the same table in the Markdown export. Before, they were a run-on line of four names that wrapped mid-address. Each row is a decision: move the Rooms or Shared Space licence to the device's own account, or accept that the device signs in as that person and gets that person's MFA." },
    ],
  },
  {
    build: 25250, date: "2026-09-02", title: "Teams devices: a person with a device licence is still a person",
    items: [
      { kind: "improved", tool: "Teams devices", text: "The recommended rule gets a second half. A device match alone was not enough: a DECT handset or a Shared Space licence assigned to somebody's own account matches every device plan and would have put that person in the exclusion group, out of MFA. The rule now also requires that the account holds NONE of the plans that mark a user suite — E1/E3/E5, F1/F3, A3/A5, Business — using Microsoft's -all / -ne shape with the plan's status, so a licence removed last week does not keep a device out. The markers come from the tenant's own SKUs (the smallest set of plans that covers every user suite it owns, none of which any device SKU carries), with the SharePoint plans as the static fallback. The preview applies the same NOT, the people it keeps out are counted and named under the rule (a device licence on a person's account is a licensing problem to fix, not a device), and a group whose rule lacks the NOT half reads as update the rule and says which marker is missing. The bundled template rule carries the NOT half too." },
    ],
  },
  {
    build: 25249, date: "2026-09-02", title: "The baseline a tenant is deployed on becomes the active one, and Joey Verlinden's imports straight from his repository",
    items: [
      { kind: "improved", tool: "Baseline Policies", text: "Active by match. A tenant that never chose a baseline always defaulted to CloudFellows — even one holding 26 policies under Joey Verlinden's names and none under CloudFellows' — so every group check, group creation and persona vault worked against a baseline the tenant was visibly not deployed on, and the card offered to preview switching AWAY from the one that matched. Now, with no saved choice, the catalog the tenant holds most of by exact policy name is the active one for the session; the card says so with the counts, the other card offers the preview and the leftovers, and nothing is written until 📌 Keep or an explicit ★ Switch. A saved choice is never overridden by a match. The score counts names, not the table's lenient number matches, because 24 of Joey's names read as unversioned CloudFellows matches there and the shared E-Admins policies sit in both." },
      { kind: "improved", tool: "Baseline Policies", text: "The count chips on the summary card (12 missing, 26 present, 6 not in baseline) are the filter buttons — click one to see those rows, click it again for all — and they stay in step with the chip row under the toolbar. An active baseline with missing policies opens on Missing, because what is still to do is the question the screen answers." },
      { kind: "improved", tool: "Baseline Policies", text: "E-Admins on every catalog. Emergency access is not one baseline's idea, and only the CloudFellows catalog writes those six policies out (CA1100 to CA1105), so a tenant on Joey's baseline that had them showed six not-in-baseline rows for doing the right thing. They are now expected under every catalog: his table carries them as a 🚨 E-Admins section marked shared, coverage counts them, and the import line says they come from the CloudFellows backup rather than his repository. The leftovers scan already treated them as both baselines' and needed no change." },
      { kind: "new", tool: "Baseline (Joey Verlinden)", text: "📥 Import baseline needs no zip. His repository is laid out exactly like a backup — a policy file per policy, Config/Groups with one JSON per group carrying the ids the policies reference, Config/NamedLocations — so the live read now lists the whole Config folder in one tree call, reads the group and named-location files alongside the policies, keeps the raw objects with the OData noise stripped (a 16 KB export becomes 5 KB in the session cache), and the button hands that read to the Import tool with the gap ticked and the rest of the release listed unticked. A read whose folder listing was refused says an import would drop every group reference and asks for a re-read first; a catalog without a repository still asks for the zip." },
      { kind: "new", tool: "Import", text: "🔀 Switch baseline, a third assignment mode next to Deployment groups and Match and replace. Policies land with the baseline's own groups as shipped — created here, so his \"<policy name> - Exclude\" and CA-BreakGlassAccounts - Exclude, or the CAB-SEC-U-CAnnn-Exclusion set the other way — and the members of the other baseline's counterpart groups are COPIED across before the policies land: break-glass to break-glass, the exclusion group of the same CA number (the convention's name for it even when the catalog lists none, because a tenant added CAB-SEC-U-CA000-Exclusion in the field), the persona include group. A copy, through the same helper ⑦ Migrate uses: the old group keeps its members as the rollback and 🧹 What the previous baseline left behind lists it once nothing references it. A superseded same-policy-other-name is switched Off. The mode is offered when the file matches a baseline the tenant is not on, pre-selected when this tenant's policies visibly exclude the other baseline's groups, and the report lists every copy with its count, every counterpart that did not exist, and flags the include group his baseline ships as an example." },
      { kind: "fixed", tool: "Import", text: "The plan understands a baseline that does not version its names. It required a vX.Y on both sides to call a policy present, so every one of Joey's 38 was offered as an import even when the tenant had it under the exact name. Same CA number plus the same name (staging prefix aside) is present now; a same-number policy whose name contradicts — the CloudFellows CA000 next to his CA000 — is never treated as the same policy at another version and replaced in place, it is deployed alongside. His Agents persona is recognised and its include stays as shipped rather than falling into the guest-admins range, and a persona with no deploy group no longer asks to create a group called undefined." },
    ],
  },
  {
    build: 25248, date: "2026-09-02", title: "Teams devices: the shared-device group checked against what the tenant actually licenses",
    items: [
      { kind: "new", tool: "Teams devices", text: "New tool (T35, BETA). The baseline keeps Teams Rooms, panels, common-area phones and call-queue resource accounts out of MFA, sign-in frequency, device-code blocks and risk policies by excluding ONE dynamic group — CAB-SEC-U-TeamsSharedDevices — and the rule that group has carried names three Teams ROOMS service plans and nothing else. A tenant whose phones sit on Teams Shared Space (Teams Shared Devices until April 2026) and whose call queues use Teams Phone Resource Account licences had none of those accounts in the group. The tool reads the tenant's subscribed SKUs, keeps the service plans that exist ONLY in device licences (a rule cannot name MCOEV or TEAMS1 without pulling every E5 user in), builds the membership rule from those, previews how many accounts it matches today with the first few by name, grades every group that looks like a Teams group — current, update the rule, matches PEOPLE, assigned — and lists the active policies that still reach the device accounts with a control from Microsoft's not-supported table. Replace the rule writes it onto the group after a confirmation showing old and new side by side; Create makes the group when a tenant has none. UPN prefixes typed in the toolbar cover accounts no service plan can isolate. Teams Phone Standard is a user licence and stays out on purpose." },
      { kind: "improved", tool: "Conditional Access groups", text: "The bundled CAB-SEC-U-TeamsSharedDevices template now ships the full device-plan rule — Teams Rooms Basic, Pro, Standard and Premium, Teams Rooms Pro Management, Teams Shared Space (Specialty devices) and Teams Phone Resource Account — so a group created from ② Create starts with every device population, not only the rooms. A group created from the old template keeps its old rule until the Teams devices tool replaces it." },
      { kind: "fixed", tool: "Layout", text: "The footer bar sits on the bottom edge of the window on a short page — the sign-in screen, a tool before its first run, an empty result — instead of floating mid-page with empty background under it. A long page scrolls as before and the bar follows the content." },
    ],
  },
  {
    build: 25247, date: "2026-09-02", title: "Three text boxes get the app's input styling",
    items: [
      { kind: "fixed", tool: "Conditional Access groups", text: "The two boxes under ADD A MEMBER in ③ Members (user, and the group to add them to) rendered as bare browser inputs — no rounded border, no padding, no focus colour — because they were missing the app's input class. Same fix for the group-name box under 🏷 Group personas in 🛡 Restricted AUs and the AAGUID box in 💪 Authentication strengths." },
    ],
  },
  {
    build: 25246, date: "2026-09-02", title: "What the previous baseline left behind — a cleanup that deletes only what has stopped doing anything",
    items: [
      { kind: "new", tool: "Baseline Policies", text: "🧹 What <baseline> left behind. Switching the active baseline writes nothing, so the old baseline's exclusion groups, persona units and numbered policies were all still in the tenant afterwards, and nothing said so. The non-active catalog's card now has a second button that reads them — its groups by exact template name or exclusion-group shape, its persona units by name, its policies by the comparison matcher (a policy whose CA number both catalogs share counts as the old baseline's only when its name is closer to that catalog) — and lists them in three sections with a verdict each." },
      { kind: "new", tool: "Baseline Policies", text: "The verdicts. A GROUP is safe to delete only when no policy of any kind references it, it has no members and it does not sit in a restricted unit that stays. A UNIT is safe only when every member is an old-baseline group that is itself safe — a unit still protecting a group in use would open a vault the moment it went. A POLICY is safe only when it is Off. Everything else is listed with the reason and cannot be ticked, not even deliberately: a referenced group is a policy that would point at nothing, and that is not a judgement call. Break-glass groups are never offered, whatever their state. Deletion runs behind a typed DELETE, units first, then groups, then policies, asks for the permissions the ticked kinds need on the click, writes a change report and re-reads the tenant." },
    ],
  },
  {
    build: 25245, date: "2026-09-02", title: "Switching the active baseline shows a dry run first",
    items: [
      { kind: "improved", tool: "Baseline Policies", text: "The ★ button no longer switches on the click. It now reads this tenant's groups (both baselines' families) and administrative units and shows a DRY RUN of the switch: how many groups ① Check and ② Create would expect and how many of them exist, which persona vaults 🛡 Restricted AUs would expect and which are present or name-clashed, which groups would stop being routed (become unmapped), start being routed or change vault under ⑥ Protect and ＋ Bulk add — with names — and the conventions that move: the exclusion-group shape, the break-glass group, the fallback unit, the R28 mapping drawer. The ★ Switch button sits under that card, next to Keep. Neither step writes to the tenant, and the card says so in its first line." },
      { kind: "improved", tool: "Restricted AUs", text: "🏷 Group personas can be peeked for the OTHER baseline without switching to it, which is how the dry run says how many mappings already wait on the other side." },
    ],
  },
  {
    build: 25244, date: "2026-09-02", title: "The live baseline read decodes UTF-16 policy files",
    items: [
      { kind: "fixed", tool: "Baseline (Joey Verlinden)", text: "The first live read on the beta site reported “only 0 of 38 files were usable policies” and kept the snapshot — which is the fallback doing its job, but for the wrong reason. Every policy file in the repository is a Windows PowerShell export, written as UTF-16 LE with a byte-order mark; the reader decoded them as UTF-8 and got a string of NULs that no JSON parser accepts. It now reads the bytes, sniffs the byte-order mark (or the NUL pattern of a BOM-less UTF-16 file), decodes accordingly and strips the mark. Verified against all 38 files at the 2026.6.1 tag. The skip reason now carries the parser's own message, so the next such surprise names itself." },
    ],
  },
  {
    build: 25243, date: "2026-09-02", title: "R36 — the Joey Verlinden baseline becomes a first-class baseline, and is read live from his repository",
    items: [
      { kind: "new", tool: "Baseline Policies", text: "An ACTIVE baseline per tenant. The summary card of either catalog now says which of the two baselines this tenant works against, and a ★ button switches it. Before this, every tool downstream of the comparison — group checks, group creation, persona vaults, exclusion restore — stopped at the CloudFellows catalog whatever the Baseline tool was showing. The choice is kept with the tenant in the browser, like the R28 group personas, and defaults to CloudFellows, so nothing changes for a tenant that never chooses. Looking at a comparison never changes it: looking at Joey's table must not change where a write puts a group." },
      { kind: "new", tool: "Baseline (Joey Verlinden)", text: "Read LIVE from github.com/j0eyv/ConditionalAccessBaseline. Once per session the tool reads the latest release, its Config/ConditionalAccess listing and every policy JSON, and the card says which release and commit it read and how long ago. The hand-checked snapshot (2026.6.1 at 38469a4) stays as the fallback, and a read that fails — GitHub's unauthenticated rate limit, a moved folder, a malformed release — leaves it in place and states the reason on the card rather than falling back quietly. Every file is validated before it is believed (JSON, an object, a CAnnn- display name, a bounded size and count; fewer than ten usable policies means the release is treated as malformed), nothing from it is executed, and a CA number used by more than one file is shown as such — the first live read found 38 files at the 2026.6.1 tag where the snapshot lists 36, two of them second copies of CA005 and CA006." },
      { kind: "new", tool: "Baseline (Joey Verlinden)", text: "The naming contract. His exclusion groups are named after the POLICY (“<policy name> - Exclude”), not the CA number, so his baseline routes a group to a persona by an EXACT, case-insensitive match against a policy name the catalog knows — and by nothing else. A group that matches nothing stays visible as unmapped, and the tenant's own R28 mapping can place it. His personas — Global, Admins, Internals, ServiceAccounts, Guests, Agents — are their own vault list rather than a rename of ours: a code is shared with a CloudFellows persona only where it means the same thing (his CA300 block is service accounts, not externals), and AGENTS is his alone." },
      { kind: "improved", tool: "Conditional Access groups", text: "① Check and ② Create work against the active baseline. With Joey Verlinden's active, the expected set is his 36 “- Exclude” groups plus CA-BreakGlassAccounts - Exclude and CA-ServiceAccounts, all creatable as plain security groups from templates derived from the catalog — which means the live read's fresh names flow through without a code change. The summary carries a “Working against …” chip, and hints when three or more of the tenant's policies carry names from the OTHER baseline. The union of both catalogs that the scan used to expect is gone: a missing list nobody had chosen between was noise, not a finding." },
      { kind: "improved", tool: "Restricted AUs", text: "The persona units follow the active baseline. For Joey Verlinden's that is one unit per persona he defines plus break-glass — CA-RMAU-Global-Exclusions, CA-RMAU-Admins-Exclusions, CA-RMAU-Internals-Exclusions, CA-RMAU-ServiceAccounts-Exclusions, CA-RMAU-Guests-Exclusions, CA-RMAU-Agents-Exclusions and CA-RMAU-BreakGlass — ENCA's convention under his prefix, because his baseline defines no administrative units, and the panel says so. ＋ Bulk add and the persona chips scan his group family (the CA prefix) instead of CAB-SEC / CAD-SEC, and 🏷 Group personas is kept per baseline: a mapping to Externals saved under CloudFellows is not lost when Joey's is active, it is simply not in that drawer." },
      { kind: "improved", tool: "Protect exclusions", text: "⑥ Protect routes a group into the active baseline's vault — through the same one function as before (the R28 mapping first, the baseline's rule second, unmapped left visible) — and the fallback unit it offers to create is named after that baseline's prefix." },
      { kind: "improved", tool: "List Policies", text: "The exclusion-restore action (👥 Assign, action 8) names the active baseline's group for each policy: CAB-SEC-U-CA101-Exclusion under CloudFellows, “<policy name> - Exclude” under Joey Verlinden's, with the same catalog / derived labelling. The pick-by-persona chips follow it too; his internals include group ships as an example (APP_Microsoft365_E5) and the chip says so." },
      { kind: "improved", tool: "Baseline guide", text: "The readiness checks read the active baseline's groups, units and policies. The step prose was written for the CloudFellows deployment, and the header says so — in capitals, not in a footnote — when the other baseline is active, because his persona model and ranges differ." },
      { kind: "improved", tool: "MS Learn checks", text: "The break-glass group the fix creates when the tenant has none is the active baseline's (CAB-SEC-U-BreakGlass, or CA-BreakGlassAccounts - Exclude); the other stays an accepted alias, because a tenant that switched still has the group it made under the previous name." },
      { kind: "improved", tool: "All tools", text: "The content-security policy names two more hosts, api.github.com and raw.githubusercontent.com, for the live read and nothing else — written down beside the meta tag, as the R39 card said any widening should be. The self-hosted image inherits it." },
      { kind: "fixed", tool: "Baseline (Joey Verlinden)", text: "The table header and the Import hand-off both printed the CloudFellows release designation (R26.6) whichever catalog was on screen. They now print the catalog being compared." },
    ],
  },
  {
    build: 25242, date: "2026-09-01", title: "The Deploy to Azure form says to leave the branding empty",
    items: [
      { kind: "fixed", tool: "Self-hosting", text: "Two boxes on the Deploy to Azure form asked for something nobody deploying for the first time can have. Branding and Branding Url described what they do without saying what to put in them, and the honest answer is nothing: the look is designed INSIDE the app, from the gear next to Sign out, which needs the instance to exist and you to be signed in. Somebody standing at that form has no branding JSON to paste and no way to get one yet. Both tooltips now open with LEAVE EMPTY on a first deployment and say what actually happens next - deploy, sign in, design, and let Save to this deployment write the setting for you." },
      { kind: "improved", tool: "Self-hosting", text: "They also say what the boxes ARE for, which is the second deployment onward: redeploying an instance whose look you already have, or standing up a matching one for another team. And that it is one or the other, never both - branding wins over brandingUrl, so filling in both leaves the URL looking ignored for no reason a reader could work out." },
    ],
  },
  {
    build: 25241, date: "2026-09-01", title: "Self-hosting is in production",
    items: [
      { kind: "improved", tool: "Self-hosting", text: "Everything the self-hosting package is made of has gone to production as build 305, and the promotion queue is down to the two items that belong to the two beta-only tools. The image, the compose file, the install scripts, the Deploy to Azure template and SELF-HOSTING.md are on the production channel now, pointing at main and :latest there while this channel keeps pointing at beta and :beta - which is what queue item 92's carve-out existed to make sure of. The container's own app registration, the SELF-HOSTED ribbon and sign-in card, deployment branding with its size readout, the Content Security Policy fix for Azure Resource Manager, the passkey dynamic migration audit trail and the directory search in Conditional Access groups went with it." },
      { kind: "fixed", tool: "Roadmap", text: "R06 says so on this channel too, which is the step that gets missed: each channel carries its own copy of the page, so a promotion that only updates production leaves the beta card claiming the work is beta-only. It now reads live · beta 25195 · production 305. S02 was corrected alongside it - it had said production 297 since it shipped, but carried no shipped build of its own, so it could never age out of Now into Shipped before." },
    ],
  },
  {
    build: 25240, date: "2026-09-01", title: "The page goes back to its near-white",
    items: [
      { kind: "fixed", tool: "All tools", text: "The mint page background from build 25238 is withdrawn. The light theme's page colour goes back to the near-white it had before, and the white cards go back to sitting on it quietly. The mint did what it was asked to do - it gave the cards an edge - and the answer after looking at it across the app was that the cost was not worth the depth. One variable moves back; every surface, border and text colour is where it has been all along, and dark mode was never touched by either build." },
      { kind: "improved", tool: "All tools", text: "Nothing else changes with it. The background was one token, which is why it was cheap to try and is cheap to take back - the reason it was worth trying on the beta channel rather than arguing about." },
    ],
  },
  {
    build: 25239, date: "2026-08-31", title: "Groups the scan never knew about",
    items: [
      { kind: "new", tool: "Conditional Access groups", text: "⑥ Protect and ⑦ Migrate can now reach ANY group in the tenant, not only the ones the scan found. Both tabs listed exactly what they discovered — the groups the policies point at, and the role-assignable groups the baseline recognises — so a break-glass group no policy references yet, an exclusion group named nothing like the baseline, or a role-assignable group that predates all of this had no way in at all. There is now a search box under each list: type two characters, it reads the directory by display name, and every hit says what it is (role-assignable, dynamic, Microsoft 365, mail-enabled, on-premises, and how many policies reference it) before you add anything." },
      { kind: "new", tool: "Conditional Access groups", text: "A group added by hand is treated exactly like a scanned one rather than trusted because somebody typed it. ⑥ Protect reads its administrative-unit membership and routes it to its persona vault; ⑦ Migrate reads the directory roles it holds, counts the members that would move, and checks whether it already sits in a restricted unit — the same three reads a scanned candidate gets, because the plan has to rest on the tenant rather than on a name. It is pre-selected, marked added by hand with an ✕ to take it back off, and it SURVIVES a rescan: a rescan is a fresh reading of the tenant, not a reason to forget what you put on the list." },
      { kind: "improved", tool: "Conditional Access groups", text: "The ＋ Add button refuses before the write instead of after it. ⑦ Migrate will not take a group that is not role-assignable — there is nothing to convert, and ⑥ Protect is where it belongs — and ⑥ Protect will not take what the directory rejects as an administrative-unit member: a Microsoft 365 group, a mail-enabled security group, a distribution list or an on-premises-synced group. Each refusal names the way out rather than stopping at the word no, and the same guard now runs at the write itself, so a selection that survived a rescan cannot reach Graph and come back as an error nobody can read." },
      { kind: "fixed", tool: "Conditional Access groups", text: "In ⑥ Protect, an exclusion group no policy references had a DISABLED checkbox while the sentence printed under it said tick it deliberately if you want it protected. The row was telling you to do something the row would not let you do — and it made every hand-added group unusable, since a group nothing references is exactly what somebody searches for. It can be ticked now. It is still left out of the pre-selection and out of ☑ Select all, which is what that rule was actually for, and the counter beside the button now says which is which instead of calling all of them cannot be added." },
      { kind: "improved", tool: "Conditional Access groups", text: "Clicking a group on ① Check opens a panel that answers where this group is used — and then made you go and find each of those policies by hand. The policy names under Included in and Excluded from are links now: click one and its policy card opens, the same as every other policy list in the app. A name with no policy loaded behind it stays plain text and says so, rather than looking like a link that does nothing." },
    ],
  },
  {
    build: 25238, date: "2026-08-28", title: "The page has a green under it again",
    items: [
      { kind: "improved", tool: "Self-hosting", text: "SELF-HOSTING.md gains the step before every other step: installing Docker. It led with a curl one-liner that only works on a machine already set up for it, which is the wrong assumption for a document written for somebody standing up their first instance. Now there is a prerequisite section with the command per platform - brew install --cask docker-desktop, winget install -e --id Docker.DockerDesktop, and the Docker Engine guide for Linux with the usermod line that stops every command needing sudo - plus direct installer links for each architecture and a one-liner that answers whether Docker is actually ready." },
      { kind: "fixed", tool: "Self-hosting", text: "The Homebrew cask was renamed: it is docker-desktop now, and docker is the old token. Any note still saying brew install --cask docker is out of date, so the document says so rather than leaving somebody to work out why the command they were given does not do what they expect." },
      { kind: "fixed", tool: "Self-hosting", text: "Every multi-line command in the self-hosting documentation was bash, pasted by people on Windows. A backslash continues a line in bash and does nothing in PowerShell, so the first line ran alone and docker answered \"invalid reference format\" - an error naming neither the real problem nor the fix, followed by PowerShell complaining that -e is not a cmdlet. The docker run and the Azure restart now carry a PowerShell form alongside the bash one, with the backtick continuation and $() replaced by a variable, because the substitution syntax differs too and a half-translated command is worse than none." },
      { kind: "fixed", tool: "All tools", text: "The update window inside the app had the same fault and now writes its Azure block for the platform the browser is running on. The branding gear's Copy for container instructions lost their line continuation entirely and are one line: a backslash is wrong for PowerShell, a backtick is wrong for bash, and there is no wrapped form that is right for both." },
      { kind: "improved", tool: "Self-hosting", text: "The install scripts say the same thing at the moment it matters. Not finding Docker was answered with a download page to go and read; each script now prints the command for the platform it is running on, detected rather than guessed. install.ps1 also warns that Docker Desktop pulls in WSL 2 and that this needs a REBOOT - better known before starting than discovered halfway through - and both scripts now name how to start a daemon that is installed but down, which is the commonest way the quick start fails." },
      { kind: "improved", tool: "All tools", text: "The light theme's page background moves from a near-white with a hint of green to a proper mint, and the white cards now sit on something rather than fading into it. The old value was chosen to be quiet and ended up being nothing: on a bright screen it read as white, so a page of white tiles on a white page had no depth and the eye had nothing to tell a card edge from the canvas. One variable changed, the page background; every surface, border and text colour is untouched, so nothing that was legible before has moved." },
      { kind: "improved", tool: "All tools", text: "Dark mode is deliberately unchanged. Its background was never the one that read as flat, and moving both at once would have made a look that needed judging in two themes rather than one." },
    ],
  },
  {
    build: 25237, date: "2026-08-28", title: "The branding dialog says how big the look is",
    items: [
      { kind: "new", tool: "Self-hosting", text: "The branding gear now carries a live size readout above its buttons, updating as you type, pick colours or choose a logo. Builds 25235 and 25236 taught the two save routes to refuse a look too large to be an environment variable, which was the right call and still arrives at the worst moment: at the end of the job, on the click meant to finish it, about a logo chosen many fields earlier. The number is now a property of the look being designed rather than a verdict on it once it is done." },
      { kind: "improved", tool: "Self-hosting", text: "The readout names the embedded images separately - the logo is 90 KB of the 122 KB, say - because that is the part anyone can act on. A total alone invites trimming text that costs nothing, when one field is almost always the whole problem. When the images are paths instead of files it says so, since that is the fix the refusals recommend and it is worth seeing it working." },
      { kind: "improved", tool: "Self-hosting", text: "It measures through the same collect-and-serialise path that Copy for container and Save to this deployment judge, so the number on screen is the number those buttons will act on. Three colours: quiet under 24 KB, amber past it, red past the 48 KB ceiling with the reason and the two ways out. Download and Apply in this browser are called out as unaffected, because neither has a size limit and a red box should not scare anyone off the routes that still work." },
      { kind: "fixed", tool: "Self-hosting", text: "Watching that number is what found this: every downloaded file, clipboard value and saved container setting carried the logo TWICE. One uploaded mark has to serve both themes, so the sanitiser copies it to logoDark - and serialising the result wrote the whole data URI out a second time, against a hard 48 KB ceiling. It is now dropped on the way out, which is lossless because every route back in re-derives it. The three brandings kept alongside this repo fell from 20, 26 and 30 KB to 11, 16 and 17 - two of them out of the amber band entirely, without a pixel changing." },
    ],
  },
  {
    build: 25236, date: "2026-08-28", title: "Somewhere to type what the size limit asks for",
    items: [
      { kind: "fixed", tool: "Self-hosting", text: "Build 25235's size refusal told people to do two things the branding gear gave them no way to do - reference a logo by path, or set ENCA_BRANDING_URL - so it was advice with nowhere to act on it, which is not much better than the crash it replaced. Both now exist in the dialog. The logo and favicon get a path box beside their file pickers, for an image the deployment already serves; a chosen file still wins over a typed path, being the more deliberate gesture of the two. A path also keeps the branding small enough to travel as an environment variable at all, which is the whole point." },
      { kind: "new", tool: "Self-hosting", text: "On a Container Apps host the dialog gains a Branding JSON URL box. Fill it in and Save to this deployment writes ENCA_BRANDING_URL instead of the inline value - no size limit whatever, since the container fetches the file on every start - and clears the other variable, so there are never two sources of truth for one look. Leave it empty and the look is saved inline as before. A URL that is not plain https is refused in the dialog, before anything reaches Azure." },
      { kind: "fixed", tool: "Self-hosting", text: "Giving that path a text box meant tightening what the branding sanitiser accepts as an asset. It tested for the absence of a colon, which cannot see two things: a protocol-relative //evil.example/x.png, which is absolutely off-origin, and .. traversal. The Content-Security-Policy's img-src 'self' refuses the first in a browser, and that is defence in depth rather than a reason to accept the value - a branding names an asset ITS OWN deployment serves, and anything else is now rejected outright. The hole was reachable before this build through Import from JSON; a box to type in would have made it easy." },
      { kind: "improved", tool: "Self-hosting", text: "The path boxes open EMPTY on a deployment that has not set one, rather than pre-filled with the app's own logo path. Pre-filling would have looked helpful and quietly pinned every saved branding to one build's ?v= asset URL, leaving it pointing at a stale file some builds later." },
    ],
  },
  {
    build: 25235, date: "2026-08-28", title: "A branding big enough to stop a container from starting",
    items: [
      { kind: "fixed", tool: "Self-hosting", text: "Saving a branding with an embedded logo to an Azure Container App took the deployment down. Linux caps a SINGLE environment variable at 128 KB and hands the whole environment to exec, so a container carrying a bigger one never starts: not the entrypoint, not nginx, nothing, with \"argument list too long\" in the log and a site that is simply gone. ARM accepts the oversized value without complaint, so the failure lands at the next container start rather than at save time - and by then the page that would have explained it is the page that is down. Recovering means removing the variable from the portal or the CLI, which is a long way from where the button was pressed." },
      { kind: "improved", tool: "Self-hosting", text: "So it is now a refusal rather than a warning. Both routes - Save to this deployment and Copy for container - stop at 48 KB, well under the kernel's ceiling, and say what to do instead: serve the same JSON at a URL and set ENCA_BRANDING_URL, which has no size limit, or reference the logo as a relative path in the image rather than embedding it. Copy for container no longer even puts an oversized value on the clipboard. Handing somebody something that will break their deployment, with a caveat underneath, is what went wrong the first time. The Deploy to Azure template carries the same 48 KB cap on its branding parameter." },
      { kind: "improved", tool: "Self-hosting", text: "The lesson generalises and is worth stating: an environment variable is not a file, and the limit that bites is the operating system's rather than the platform's. Anything that might carry an image belongs at a URL or on a mount." },
    ],
  },
  {
    build: 25234, date: "2026-08-28", title: "Every Azure read this app makes was blocked, and nobody saw it",
    items: [
      { kind: "fixed", tool: "Group Analyzer", text: "The Content-Security-Policy never named management.azure.com, from the day the Azure area was written. Every call the app made to Azure Resource Manager was therefore refused by the browser before it left - so ticking Azure in the Group Analyzer read no subscriptions, no management groups and no role assignments. And because that tool is built to report an area it could not read rather than to fail, the result did not look like an error. It looked like a group with no Azure role assignments, which is a wrong answer given confidently, by a tool whose entire value is being right about what it found. Anyone who used the Azure area before this build should re-run it." },
      { kind: "improved", tool: "All tools", text: "Widening connect-src is not a thing to do quietly, so it is written down where it happened: the meta tag now carries a comment saying which host was added, why the app has always intended to reach it, and what the silent failure looked like. One host, named, reviewable in the diff." },
      { kind: "new", tool: "Self-hosting", text: "The branding gear can now save to the deployment itself. On an Azure Container Apps host a Save to this deployment button writes the look onto the container app's own ENCA_BRANDING setting - so it applies to EVERY visitor and survives restarts and image updates, because the setting lives on the Azure resource and not inside the container. It closes the loop that used to run: design the look, copy the value, leave the app, find the resource in the portal, paste it in." },
      { kind: "improved", tool: "Self-hosting", text: "This is the only place ENCA writes to Azure, and it is bounded on purpose. It changes one environment variable on the container app serving the page you are looking at, using the signed-in user's own token, with ARM consent asked on that click rather than at sign-in - a permission requested at the moment it is used is one somebody can actually judge. Nothing is stored and nothing is delegated: a user without rights on that resource gets Azure's own 403 and a message saying so. The container app is found by asking Resource Graph which app carries this page's ingress hostname, because the browser knows its own hostname and nothing else - not the subscription, not the resource group - and making somebody paste a resource id into a form is the friction this removes. The whole template is read and sent back rather than the env list alone, since a container-app patch replaces the containers wholesale and a narrower one would have dropped ENCA_CLIENT_ID and quietly moved the deployment back to the shared registration." },
      { kind: "improved", tool: "Self-hosting", text: "Two corrections that build 25232 described a build before they existed. The update window's Azure block leads with restarting the active revision rather than copying it - Container Apps pulls the image whenever a container starts, so a restart is the lightest thing that re-pulls - and it warns off az containerapp update with an unchanged image tag, which is not a revision-scope change and can do nothing at all. And the entrypoint no longer dies when ENCA_BRANDING is set on a deployment that also mounts selfhost-branding.json read-only." },
    ],
  },
  {
    build: 25233, date: "2026-08-28", title: "A setting nobody can see in the portal now says who set it",
    items: [
      { kind: "new", tool: "SMS & voice retirement", text: "Passkey dynamic migration answers the question that always follows the value: since when, and who did that? A 🕓 Who changed this? button beside 🔎 Check reads the directory audit log for edits to the authentication methods policy and writes the answer under the state strip - the transition in the strip's own words, not paused → paused, the person or app who made it, their IP address and the time, with every policy edit in the window behind a Show all. There is nowhere else to look this up: the property has no control in the Entra admin center, so it has no change record anybody can reach by clicking." },
      { kind: "new", tool: "SMS & voice retirement", text: "Three answers, and they are deliberately not written as one. Either the audit log recorded the property moving, and the name against it is the name that moved it; or the policy was edited without Entra diffing the nested property, which is said as exactly that, because putting a person's name against a change they may not have made is worse than admitting the log is unclear; or there is nothing in the window, which is reported as the WINDOW rather than as history - audit retention is licence-bound at roughly 30 days on P1 and P2, seven days otherwise, so no record means not in the window, never never happened." },
      { kind: "improved", tool: "SMS & voice retirement", text: "Its own button and its own scope, asked for on that click. AuditLog.Read.All is not needed to read or to pause the rollout, so a tenant that refuses it still gets the value - it just does not get the name, and the strip above is left exactly as it was rather than turned red by a failure that has nothing to do with what the setting says. The demo tenant carries demo audit records, parsed by the same code the real path uses, and a demo pause joins them so the history never contradicts the strip it belongs to." },
    ],
  },
  {
    build: 25232, date: "2026-08-28", title: "The sign-in card stops contradicting itself",
    items: [
      { kind: "fixed", tool: "All tools", text: "The sign-in card said \"Multi-tenant - read-only Microsoft Graph permissions\" on every deployment, including one whose entire point was being single-tenant, sitting directly underneath a notice that correctly said single-tenant. Whichever of the two a reader believed, the card had told them something false - on the screen where they decide whether to hand a registration delegated access to their directory. Both lines now come from one reading of AUTH_CONFIG.authority, so they cannot disagree. The static markup still says Multi-tenant, which is the right answer if the script never runs, because that is what the canonical site serves." },
      { kind: "improved", tool: "All tools", text: "The self-hosted ribbon reads SELF-HOSTED and stops there. It used to append \"- not enca.limon-it.nl\", which puts a vendor's domain on somebody else's sign-in page and reads as a watermark on their deployment. What the ribbon exists to prevent is a copy being mistaken for the canonical site, and saying SELF-HOSTED does that without naming anyone." },
      { kind: "improved", tool: "All tools", text: "The update window now leads with the command for the platform it is running on. On an azurecontainerapps.io host that is a restart of the active revision, not a docker pull there is nowhere to run; docker and the reviewed-fork route follow. Container Apps sets every container's image pull policy to always, so anything that starts a fresh container re-pulls the tag - a restart, a deactivate and activate, a new revision, or a scale-to-zero cold start - and restarting is the lightest of those. One command is deliberately NOT offered: az containerapp update with the same image tag, because an unchanged image reference is not a revision-scope change and can do nothing at all, which is worse than no command." },
      { kind: "improved", tool: "All tools", text: "Every block in that window has a Copy button, and where the clipboard is blocked - a plain http origin, or a denied permission - it selects the text and says to press Ctrl+C rather than being a button that silently does nothing." },
      { kind: "fixed", tool: "Self-hosting", text: "Setting ENCA_BRANDING on a deployment that ALSO mounts selfhost-branding.json read-only - which is what install.sh and the compose file do - killed the container. The write failed on the read-only file and took the whole entrypoint down with it, turning a merely redundant configuration into an instance that never starts. It now keeps the mounted file, says which of the two is in force, and carries on. The equivalent failure on js/authConfig.js stays fatal on purpose and now explains itself: carrying on there would serve the image's built-in registration while the operator believes their own is in use, and people would consent to the wrong application. A container that refuses to start is a problem you can see." },
      { kind: "improved", tool: "Self-hosting", text: "It also says plainly what it cannot do. The app is static files in a browser with no server behind it: nothing in it can restart a container, and anything that could would be a control plane you then have to trust. One honest exception is now documented rather than left to be discovered - Container Apps always pulls when a container starts, so with this template's scale-to-zero an idle instance picks up a republished tag by itself on the next request. A deployment that must stay pinned there should reference a digest, not a moving tag." },
    ],
  },
  {
    build: 25231, date: "2026-08-28", title: "Branding that reaches everyone, not one browser",
    items: [
      { kind: "fixed", tool: "Self-hosting", text: "The branding gear could design a look and then had nowhere to put it. Apply in this browser writes to localStorage - one person, one browser, by design - and the only way to reach every visitor was a selfhost-branding.json mounted at the site root, which a platform with no filesystem cannot do. On Azure Container Apps an organisation could brand its instance for itself and nobody else, which is the opposite of what branding an instance is for." },
      { kind: "new", tool: "Self-hosting", text: "ENCA_BRANDING on the container carries the look. The entrypoint writes it to selfhost-branding.json at the site root - the same path the gear's download tells you to serve from, so the file route and the variable route are one mechanism reached two ways rather than two things to keep in step. Raw JSON or base64, because pipelines mangle braces and quotes in environment variables, and telling somebody their branding is invalid when the platform ate it is a bad afternoon. ENCA_BRANDING_URL fetches the same JSON once at start, for a look too large to sit in a variable." },
      { kind: "new", tool: "Self-hosting", text: "The gear gains Copy for container next to Download. It produces the value, says how many KB it is, and prints the az containerapp update and docker run lines to paste it into - and when the look carries an embedded logo, warns that a variable may not hold it and points at ENCA_BRANDING_URL. Where the clipboard is unavailable, on a plain http origin or a denied permission, it falls back to a prompt holding the value rather than silently copying nothing." },
      { kind: "improved", tool: "Self-hosting", text: "Two refusals, both deliberate. Branding that does not parse is not written: a truncated file at that path is fetched on every page load and produces a failure nobody would think to trace back to an environment variable, so no file is better than a broken one. And a branding URL that cannot be reached warns and carries on rather than stopping the container - a logo nobody can fetch is a cosmetic problem, and refusing to serve the tool over it would turn it into an outage." },
    ],
  },
  {
    build: 25230, date: "2026-08-28", title: "Self-hosting without forking, actually",
    items: [
      { kind: "fixed", tool: "Self-hosting", text: "Self-hosting without forking was not true, and an Azure Container App is where it became obvious. The one value an organisation must change to own its identity - the client id of its own app registration - lived in a file inside the image, so changing it meant building your own image. On a platform with no filesystem to mount into there was no way at all. The documented alternative was worse than it looked: js/authConfig.local.js is gitignored AND was referenced by nothing, so the file the script told you to create was never loaded even if you made it." },
      { kind: "new", tool: "Self-hosting", text: "The container now takes ENCA_CLIENT_ID, ENCA_TENANT_ID and ENCA_AUTHORITY. An entrypoint applies them at start, and does nothing whatever when they are unset, so every existing deployment is unaffected. It writes above js/authConfig.js rather than editing values inside it, using the Object.assign hook that file already ended with - so nothing has to match a pattern in the app's own source, and a refactor upstream cannot silently break the injection and leave a container quietly signing in to the wrong registration. Idempotent, because a restarted container keeps its writable layer and would otherwise stack a block on every start." },
      { kind: "improved", tool: "Self-hosting", text: "Values that are not a plain guid or https URL are REFUSED, and the container fails to start naming the variable, rather than being escaped and served. An environment variable becomes a string literal in a script that every visitor to the sign-in page runs, so a value able to close that literal is script injection - and there is no legitimate client id the check rejects. Reachable everywhere the package goes: the clientId and tenantId parameters on the Deploy to Azure template, environment keys in docker-compose.yml, ENCA_CLIENT_ID for install.sh and -ClientId/-TenantId for install.ps1." },
      { kind: "fixed", tool: "All tools", text: "New-EncaAppRegistration.ps1 -SingleTenant patched js/authConfig.js with the new client id, which is the canonical app's identity, tracked in git and served from the canonical host. It printed the js/authConfig.local.js instructions and then overwrote the shared file anyway - leaving a working tree one git commit -a away from pointing the published site at a private tenant. It now leaves that file alone on a single-tenant run and says so, and points at the container variables as the route that needs no editing at all." },
      { kind: "fixed", tool: "All tools", text: "The same patch was also rewriting the file's own documentation. Its pattern matched any clientId followed by a quoted string, and js/authConfig.js opens with a header comment showing the example line clientId: \"<your Application (client) ID>\" - so every run replaced the placeholder in the instructions with a real tenant's id, teaching the next reader that a specific customer's guid is what belongs there. The pattern is now anchored to the assignment's own indentation, and a run that cannot find it says so and changes nothing rather than guessing." },
    ],
  },
  {
    build: 25229, date: "2026-08-28", title: "A self-hosted copy says so",
    items: [
      { kind: "fixed", tool: "All tools", text: "A self-hosted instance called itself BETA, in red, at the top of every page. It was not beta - it was somebody's own deployment, stood up on purpose on their own infrastructure - and the app had no way to tell the two apart, because it only knew production from not-production. An organisation told every day that the tool it deployed is a test build learns to ignore the ribbon, which is the one thing a ribbon exists to prevent." },
      { kind: "improved", tool: "All tools", text: "There are three deployments now, not two. Production is the canonical host. The publisher's own pre-production site is named in branding as betaHost and still wears the red BETA ribbon. Everything else - a container on localhost, an Azure Container App, a fork on its own domain - wears a slate SELF-HOSTED one and a [SELF-HOSTED] title tag, whether or not a selfhost-branding.json is served. localhost counts as self-hosted deliberately: docker run with a published port IS the documented quick start, and the build stamp on the sign-in card is what tells a developer which build they are looking at. Neither host name is reachable from the branding file, because a copy that could name itself the publisher's host could hide that it is a copy." },
      { kind: "new", tool: "All tools", text: "The sign-in screen says it too, and says more, because a ribbon is a glance and signing in is the moment that matters. On a self-hosted host the card names where it is served from, the build it is running, that it does not update itself, and - the part that decides whether signing in is safe - the full client ID of the app registration about to receive the consent, with whether its authority is the shared multi-tenant one or a single tenant. The client ID is shown whole and selectable: an identifier truncated for tidiness cannot be checked against your own tenant, which is worse than not showing it, because it looks like verification." },
      { kind: "improved", tool: "All tools", text: "New-EncaAppRegistration.ps1 documents -AppName as the self-hosting option it always quietly was. The registration lands in YOUR enterprise applications list, so it should carry your name for it, not a vendor's. Two traps are closed with it: the CA Documenter rename fallback no longer fires when a name was given on the command line - it is Limon-IT's own history, and searching for it in someone else's tenant could rename an unrelated app into theirs - and creating under a chosen name now prints what re-running with a DIFFERENT name would do, namely make a second registration with a new client ID and strand the consent recorded against the first." },
    ],
  },
  {
    build: 25228, date: "2026-08-28", title: "Self-hosting is testable before it is promoted",
    items: [
      { kind: "fixed", tool: "Self-hosting", text: "The Deploy to Azure button did not work, and could not have. It pointed at selfhost/azuredeploy.json on the main branch, where the self-hosting package does not exist yet - it is queue item 92, still on beta - so the portal answered with \"There was an error downloading the template from URI\". The same was true of both install one-liners and every raw.githubusercontent URL in the package: written for the world that exists after promotion, in a copy of the docs that only lives before it." },
      { kind: "improved", tool: "Self-hosting", text: "The beta copy now points at the beta branch and the beta image throughout - the Deploy button, the curl and irm one-liners, the compose file, the template's default image, and the install scripts' default tag. So the whole package can be tested here, on a real Azure deployment and a real container, instead of being verified for the first time on production. A banner at the top of SELF-HOSTING.md says which copy you are reading, because a page telling you to pull beta is wrong the moment it reaches main." },
      { kind: "new", tool: "Promotion queue", text: "That trade needed somewhere to live, so queue items can now carry a carve-out: the one field in promote.js that is an instruction rather than a description, for an item whose beta copy deliberately says something production must not. It renders in the queue and in the exported promotion order, where the working session actually reads it, and item 92 now names every rewrite the port has to perform plus the grep that proves it was complete. The plain-text check covers it like every other field." },
      { kind: "improved", tool: "Self-hosting", text: "One failure mode is now written down where it will be met rather than discovered: an Azure deployment that succeeds but never becomes healthy is almost always the GHCR package still being Private, and the Container App log stream is where that shows up as an unauthorised pull. Setting the package Public is the single manual step the workflow header has always mentioned and nothing else can do." },
    ],
  },
  {
    build: 25227, date: "2026-08-28", title: "Item 106 reached production 304",
    items: [
      { kind: "new", tool: "memberOf retirement", text: "The whole tool is live on enca.limon-it.nl as build 304 - both beta builds it spans, 25225 and 25226, promoted together because half of a three-surface scanner is exactly the thing the tool warns against being. Its version goes to 1.0 on both channels, since something a customer can open is not a 0.x thing; the BETA chip stays on the tile while it proves itself against real tenants. The next free tool number is now 35." },
    ],
  },
  {
    build: 25226, date: "2026-08-27", title: "All three surfaces, including the one nobody can see",
    items: [
      { kind: "new", tool: "memberOf retirement", text: "The third surface is read too. Entitlement-management auto-assignment policies can carry a memberOf rule, and 25225 shipped naming them as a gap and pointing at Microsoft's script instead. They are now scanned like the other two. This is the hardest of the three to check by hand: the rule sits in specificAllowedTargets, on a policy, inside an access package, inside a catalog - and there is no view anywhere in the portal that lists them across a tenant. The line is drawn where Microsoft's own script draws it, keeping only the policies that carry automaticRequestSettings, because a request-based policy has no rule to freeze." },
      { kind: "new", tool: "memberOf retirement", text: "Severity for these comes from whether the policy is actually handing something out. A policy with requestAccessForAllowedTargets set is auto-assigning an access package TODAY, so a frozen rule means new joiners silently stop receiving it - that is critical. One that is defined but not assigning is high. And removeAccessWhenTargetLeavesAllowedTargets gets called out on its own, because it is the quiet half: with the rule frozen nobody ever leaves the scope, so access that should have been revoked never is, while the setting still reads as on." },
      { kind: "improved", tool: "memberOf retirement", text: "Clean now means something stricter. The report tracks whether all three surfaces were actually read, and says so in those words: all three read and nothing found is nothing to migrate; two of three is NOT A CLEAN TENANT YET, with the unread surface named and the reason given. A surface nobody looked at is not a surface with nothing on it, and the green card is no longer available to a run that only looked at part of the problem." },
      { kind: "improved", tool: "memberOf retirement", text: "Reading entitlement management needs EntitlementManagement.Read.All, asked once on the run click while the gesture is fresh, exactly as the SMS and voice tool asks for its registration scope. Declining it is an answer rather than an error: the run carries on and that surface reports NOT READ. The read itself goes through the same candidate ladder the User or Group analyzer uses, because the relationship name moved between beta and v1.0 and ENCA runs on beta. Still reads only, still writes nothing." },
    ],
  },
  {
    build: 25225, date: "2026-08-27", title: "The rule that stops updating without telling anybody",
    items: [
      { kind: "new", tool: "memberOf retirement", text: "A second temporary tool, for a deadline that makes no noise. The memberOf dynamic rule operator has been in public preview since 2022 and Microsoft ends that preview on 3 November 2026. Rules using it do NOT fail on that date - they stop updating and stay in their last known state. A group frozen that day keeps handing out whatever membership it held: joiners are never added, leavers are never removed, and nothing anywhere on screen says anything. The tool reads every dynamic group and dynamic administrative unit in the tenant, finds the ones whose rule uses the operator, and counts down to the date." },
      { kind: "new", tool: "memberOf retirement", text: "It answers the question a scan cannot: what does it COST when this rule freezes. ENCA already holds the tenant's Conditional Access policies, so every affected group is crossed against them - and the two directions are not the same problem. A frozen group in an ENFORCED policy's EXCLUDE is a bypass that will never shrink again. A frozen group in an ENFORCED policy's INCLUDE is an enforcement gap, where the people who should be covered simply never arrive. Both are named per policy, with the policy's own state next to them. Group-based licensing is read for the same reason, and a rule that already points at a source group the directory no longer has is flagged as stale TODAY, months before the deadline." },
      { kind: "new", tool: "memberOf retirement", text: "The operator is detected by its documented user.memberof and device.memberof shape rather than the bare word, so an extension attribute somebody named memberOfDivision does not become a finding. Anything that says memberof WITHOUT matching that shape comes back as read-by-hand instead of being dropped: a scanner that quietly discards what it is unsure about is a scanner whose clean report cannot be trusted, and an empty result here is meant to mean something. Restricted-management administrative units are called out separately, because their membership decides who is shielded from tenant-wide admins." },
      { kind: "new", tool: "memberOf retirement", text: "READS ONLY, and asks for no extra consent - every read is covered by the permissions already granted. Rewriting a membership rule changes who is in a group and therefore who a Conditional Access policy hits, so the fix stays with a person in the portal. What the tool does instead is hand you the people to talk to: the owners of the affected groups, with a ready-to-send email asking each of them to replace the rule, convert the group to assigned, or say it can go. Administrative units have no owner in Entra and the modal says so rather than counting them silently. Markdown report and full CSV export, as everywhere else." },
      { kind: "new", tool: "memberOf retirement", text: "It also says what it does NOT read. Microsoft names three surfaces that can carry a memberOf rule; this tool reads two of them - dynamic groups and dynamic administrative units - and states on screen, in the report and in the export that entitlement-management auto-assignment policies are the third and are not covered here, with links to Microsoft's own script and to EMOS, which covers all three. A clean report from a tool that only looked at two thirds of the problem is worse than no report." },
    ],
  },
  {
    build: 25224, date: "2026-08-27", title: "Item 105 reached production 303",
    items: [
      { kind: "improved", tool: "SMS & voice retirement", text: "Reading, pausing and resuming passkey dynamic migration is live on enca.limon-it.nl as build 303, the day it was built. The order file named only build 25222, but 25223 - the state strip and the panel the tenant scan can no longer wipe - is the same item and travelled with it; promoting half of it would have shipped the write with the presentation that made the read look like it did nothing. Carved out of the port: the beta-only promotion-queue styles that sit beside the new strip's rules in the stylesheet. Items 92, 34 and 24 stay behind." },
    ],
  },
  {
    build: 25223, date: "2026-08-27", title: "A state you can read from across the room, and a panel the scan cannot wipe",
    items: [
      { kind: "fixed", tool: "SMS & voice retirement", text: "The dynamic-migration panel rendered inside the scan's own container, so clicking ▶ Check the tenant replaced it with the progress panel and the tenant's opt-out state disappeared from the screen — including a value the panel itself had just written. It now has its own block above the scan, with its own click and change handlers, and the two never clear each other: the scan owns its results area, the panel owns the one property it reads and writes." },
      { kind: "improved", tool: "SMS & voice retirement", text: "🔎 Check dynamic migration now looks like it did something. The answer is a coloured state strip — PAUSED in green, NOT PAUSED in amber, NOT CHECKED YET in grey, COULD NOT READ in red — with a state word in caps, the raw optOutSettings.passkeyDynamicMigration value and the time it was read underneath, a spinner in the strip while the read runs, and a flash plus a toast on every update. That last part is the point: a re-read that finds the same value is still an answer, and it used to be indistinguishable from a button that did nothing. A tenant where the property is absent and one where it reads false are drawn identically, because the exposure is identical — the difference is spelled out in words instead of colour." },
    ],
  },
  {
    build: 25222, date: "2026-08-27", title: "The September rollout you cannot see in the portal, read and paused from here",
    items: [
      { kind: "new", tool: "SMS & voice retirement", text: "Passkey dynamic migration is Microsoft's temporary opt-out from its OWN 1 September 2026 rollout — the day it auto-enables every SMS and voice user for passkeys and pulls them into a Microsoft-managed registration campaign. It is a Graph-only property, optOutSettings.passkeyDynamicMigration on the authentication methods policy, with no control anywhere in the Entra admin center: a tenant cannot see its own setting without calling Graph, and cannot tell \"we decided not to opt out\" from \"nobody ever looked\". The tool now answers both. A panel above the scan carries 🔎 Check dynamic migration, which reads the property, and one action button that pauses the rollout or, when it is already paused, resumes it. The full tenant scan seeds the panel too, so the answer costs no extra call after a run." },
      { kind: "new", tool: "SMS & voice retirement", text: "The write says what it is not. Pausing is tenant-wide and buys time to move people off SMS and voice on your own schedule; it does NOT move the 1 February 2027 retirement, after which Microsoft-provided SMS and voice stop and a phone-only user is blocked until they register a passkey. That sentence is the acknowledgement you tick before either button runs, and it changes when the tenant is already paused. Policy.ReadWrite.AuthenticationMethod is asked for on the click, Authentication Policy Administrator is named as the least-privileged role, and the result is verified by reading the property back — a tenant that does not expose it can answer the PATCH with a 204 and change nothing, which the panel now says out loud rather than reporting success." },
      { kind: "improved", tool: "SMS & voice retirement", text: "The tool is no longer described as read-only, on its tile or in its own header, because it now has exactly one write and hiding that would be worse than having it. Everything else in it still only reads. Background for the property and its three states: Roy Klooster, rksolutions.nl." },
    ],
  },
  {
    build: 25221, date: "2026-08-27", title: "Items 103 and 104 reached production 302",
    items: [
      { kind: "improved", tool: "All tools", text: "The (7) Migrate it button on a refused role-assignable row, the tab-bar fix that came with it, and the User or Group analyzer rename are live on enca.limon-it.nl as build 302. The two items promote together because their builds interleave — 25218 and 25220 are item 103, 25219 is item 104, and all three touch the same three files. The production build the queue measures against is now v1.0.302. Carved out of the port: the js/cischeck.js half of the rename, because CIS Benchmark is beta-only and that file does not exist on production. Items 92, 34 and 24 stay behind." },
    ],
  },
  {
    build: 25220, date: "2026-08-27", title: "The tab bar now follows a cross-tool jump",
    items: [
      { kind: "fixed", tool: "Conditional Access groups", text: "Jumping into this tool from another one — the new (7) Migrate it button in Protect exclusions, the Restricted AUs cannot-list, the import preflight, the migration corner badge — switched the screen but not the tab bar: the tool you came from stayed the active tab, and no Conditional Access groups tab appeared at all. The tab registration was the home tile's job, and the tile is only one of the ways in. It now lives in the open function itself, so every way in gets a Conditional Access groups tab beside the one you came from, exactly as if you had opened it from the home page." },
    ],
  },
  {
    build: 25219, date: "2026-08-27", title: "The analyzer is named after both things it analyzes",
    items: [
      { kind: "improved", tool: "User or Group analyzer", text: "Renamed from Group Analyzer. The tool has taken a user as well as a group since its first build, but the home tile only promised groups — so the user half went unfound by exactly the people it was built for. The new name says both. Nothing else moved: same tile, same reports, same permissions, and Jasper Baes' Microsoft Cloud Group Analyzer keeps its own name in the credit, because that is the name of his project, not ours." },
    ],
  },
  {
    build: 25218, date: "2026-08-27", title: "The refused row now carries the way out",
    items: [
      { kind: "improved", tool: "Protect exclusions", text: "A role-assignable group's row in the protection list refused the checkbox and explained why, but the way out — convert it to a plain group in CA groups (7) Migrate — was named only in the prose above the table. The refusal itself now ends in a (7) Migrate it button that takes you there; the conversion is not duplicated, because Migrate finds every role-assignable candidate in its own scan. From the standalone tool a toast says where you are being taken and to come back and protect the group afterwards. A frozen row — role-assignable AND already in a restricted unit — deliberately gets no button: its way out starts with removing it from the unit, and a Migrate button there would put the steps in the wrong order. The same row serves CA groups (6) Protect." },
    ],
  },
  {
    build: 25217, date: "2026-08-27", title: "Items 101 and 102 reached production 301",
    items: [
      { kind: "improved", tool: "All tools", text: "The 20px sidebar icons \u2014 one shared rule, both states \u2014 and the branding gear on every host are live on enca.limon-it.nl as build 301, the day they were built. The two items leave the queue together because their builds interleave, and the production build the queue measures against is v1.0.301. The beta-only test-checklist styles travelled nowhere: they were carved out of the port. Items 92, 34 and 24 stay behind." },
    ],
  },
  {
    build: 25216, date: "2026-08-27", title: "The icons changed size when the sidebar unfolded",
    items: [
      { kind: "fixed", tool: "All tools", text: "25214 gave the collapsed rail 20px icons and left the expanded list on the 13px it inherited from the button, so folding the sidebar out visibly shrank every icon and nudged it sideways. The size is now set once, on the shared rule, and applies to both states \u2014 the collapsed rule only re-centres the glyph in the 56px rail. Two numbers to keep in step is exactly how they fell out of step." },
      { kind: "improved", tool: "All tools", text: "The icon box widens from 22px to 26px to hold the bigger glyph without clipping, and cannot be squeezed by the flex row. That also brings its centre to within about 5px of where the rail centres it, so the fold barely moves it \u2014 it was 7px before, with a size change on top. The line height stays at 1 in the expanded list: a 20px glyph should not also make every row 20px taller when there are 37 entries and the column already scrolls. The rail keeps its airier spacing." },
    ],
  },
  {
    build: 25215, date: "2026-08-27", title: "The branding gear was hidden from the one host that pays for it",
    items: [
      { kind: "improved", tool: "All tools", text: "The \u2699 gear next to Sign out appears on every host now, production included. Two different things had been sitting behind one guard: the gear, which writes to localStorage and changes the look in THAT browser only, and the deployment file, which is served to every visitor. Only the second is a self-hosting mechanism. Anyone could already have the look by self-hosting, so denying it to the person running the hosted site was protecting nothing." },
      { kind: "fixed", tool: "All tools", text: "The deployment file stays non-production and so does the ribbon it softens: selfhost-branding.json is not fetched on the hosted site, and no amount of local branding produces a BETA or SELF-HOSTED ribbon there. BRANDING.host is still not configurable anywhere \u2014 it drives the production check, the ribbon and the export credit, and a wrong host would let a copy pass itself off as production. That reasoning was always about the served file rather than a per-browser preference, and the note in js/selfhost.js now says which is which instead of covering both with one sentence." },
      { kind: "improved", tool: "All tools", text: "On production the dialog says what it is: the settings apply to your browser only, nobody else sees them, Reset undoes it, and the downloaded file is for an instance you run yourself \u2014 serving it on the hosted site would do nothing, because the identity there comes from js/branding.js. The tooltip on the gear changes with the host for the same reason." },
    ],
  },
  {
    build: 25214, date: "2026-08-27", title: "In the collapsed rail the icon is the row",
    items: [
      { kind: "improved", tool: "All tools", text: "The icons in the collapsed sidebar go from the 13px they inherited from the button to 20px. Collapsed there is no label beside them, so the icon IS the row \u2014 and at button text size, on a 56px rail with thirty-odd of them stacked, it reads as a smudge rather than something to aim at. That is also the state the sidebar remembers between visits, so it is what most people see most of the time. Expanded rows are untouched: there the icon sits next to a label at text size, which is correct." },
    ],
  },
  {
    build: 25213, date: "2026-08-27", title: "Item 100 reached production 300",
    items: [
      { kind: "improved", tool: "SMS & voice retirement", text: "The Phone role column and the Notify users button are live on enca.limon-it.nl as build 300, the day after they were built. The queue item leaves and the production build the queue measures against is v1.0.300. Items 92, 34 and 24 stay behind." },
    ],
  },
  {
    build: 25212, date: "2026-08-26", title: "What the phone IS to each user, and the email that tells them",
    items: [
      { kind: "new", tool: "SMS & voice retirement", text: "A Phone role column states outright what the verdict only implied: whether the phone is the user's ONLY MFA method, the DEFAULT their sign-in prompts actually use today, or a backup sitting next to something better. The default is read from the preferred-method field in both its dialects, and it matters even when a passkey is registered - those users feel the retirement first, because every prompt they see today goes to the phone. In the summary line, the table, the Markdown report, and as two explicit yes/no columns in the CSV." },
      { kind: "new", tool: "SMS & voice retirement", text: "A Notify users button turns the result into the communication: the recipient list (the users whose verdict is locked out or migrate, disabled accounts skipped - or the whole scope when registration data was not read, and it says which) plus a ready-to-send plain-text email telling people to register a passkey at aka.ms/mysecurityinfo and then remove their phone method, with both retirement dates spelled out. Copy buttons for the BCC list and the text, a download of the whole thing, and an open-in-mail-app link that only appears when the list is small enough for a mailto URL to survive - a truncated link would silently notify an arbitrary prefix of the tenant. The bracketed service-desk lines are left for you on purpose; Microsoft's own templates are linked beside it." },
    ],
  },
  {
    build: 25211, date: "2026-08-26", title: "Item 99 reached production 299",
    items: [
      { kind: "improved", tool: "SMS & voice retirement", text: "Promoted to production as build 299, one day after it was built: the Temporary tools section and the whole tool - policy scope read the way Microsoft's script reads it, the users behind it, the registration-report verdicts and the Enabled-column fix from 25210. The only-here chip comes off on this channel too, the tool is 1.0 now (a tool a customer can open is not a 0.x thing - the BETA chip is what still says proving itself), and the queue's production build is v1.0.299. Items 92, 34 and 24 stay behind." },
    ],
  },
  {
    build: 25210, date: "2026-08-26", title: "The Enabled column stops answering with a question mark",
    items: [
      { kind: "fixed", tool: "SMS & voice retirement", text: "On an ALL USERS scope every row's Enabled column read as a question mark. The user list on that path comes from the registration-details report, which does not carry accountEnabled, and the tool refuses to guess - so it printed the honest unknown for twenty-five thousand rows at once, which is honest and useless. One paged read over the directory (id and accountEnabled only) now fills the flag in; a user past the read cap keeps the question mark, because past the cap unknown is still the truth. Direct user targets, which had the same gap, get the same fix." },
    ],
  },
  {
    build: 25209, date: "2026-08-26", title: "Items 93, 96, 97 and 98 reached production 298",
    items: [
      { kind: "improved", tool: "All tools", text: "Promoted to production as build 298: the side navigation with its tool numbers and collapsed rail (item 96, betas 25202, 25203 and 25206), fork detection with the update-from-upstream notice (item 93, beta 25195), the centred Help page and roadmap timeline (item 97, beta 25204), and the In beta today roadmap era (item 98, beta 25205). The four items leave the promotion queue and the production build the queue measures against is now v1.0.298." },
      { kind: "improved", tool: "Roadmap", text: "R15 Fork detection graduates from In beta today to Now on both channels - live at beta 25195, production 298 - which is the new era doing exactly what it was built for: a waiting room, not a second home for shipped work. The era keeps R01 CIS Benchmark and R06 Self-hosting, which stay beta-only; self-hosting's packaging (item 92) stays behind in the queue on purpose, as does the SMS and voice retirement tool (item 99)." },
    ],
  },
  {
    build: 25208, date: "2026-08-26", title: "A tool with an expiry date, in a section that says so",
    items: [
      { kind: "new", tool: "SMS & voice retirement", text: "T33, BETA, beta-site only, and openly TEMPORARY. Microsoft retires its own SMS and voice MFA delivery on 1 February 2027, and from 1 September 2026 every user still enabled for SMS or voice is auto-enabled for passkeys and nudged at sign-in; after the retirement a user whose ONLY MFA method is a phone number gets a BLOCKING passkey-registration prompt, with no opt-out. The tool reads the sms and voice authentication method configurations the way Microsoft's own Get-SmsVoicePolicyUsers.ps1 does — state, registration campaign, include and exclude targets resolved to names — and then goes further than the script: the scope is expanded to the actual users, and each one carries a verdict." },
      { kind: "new", tool: "SMS & voice retirement", text: "The verdict is about who actually USES a phone, not just who a policy names. With AuditLog.Read.All — asked once, on the run click, and a refusal degrades the run to scope-only instead of killing it — the registration-details report is joined per user: phone as the only MFA method (locked out after 1 Feb 2027), phone plus another MFA method (migrate — nudged from Sep 1, phone dies Feb 1), phishing-resistant method already registered (the retirement changes nothing), or in scope with no phone method registered at all. Filter chips per verdict, a countdown to both dates, the temporary opt-out (passkeyDynamicMigration) surfaced when the tenant exposes it, Markdown report and a full CSV export. An ALL USERS scope is read from the registration report, or from the directory capped and marked partial." },
      { kind: "new", tool: "All tools", text: "A new Temporary tools section sits FIRST on the home page, and this tool is its first tenant. The section is for deadline-driven tools: each one names the date it stops mattering, and both the tool and the section are removed once the last date has passed. Deliberately at the top — a deadline tool below the fold is a tool that gets opened after the deadline." },
    ],
  },
  {
    build: 25207, date: "2026-08-26", title: "The queue takes ticks, and hands back an order",
    items: [
      { kind: "new", tool: "All tools", text: "The promotion queue in Help grew a tick box per item and an export button. Tick the items you have verified on this channel, press export, and a small file comes down \u2014 the promotion order: the ticked numbers up front, each item's title, tools, builds, risk and files below, and a machine-readable block at the end. Hand that file to the working session and it becomes the promotion instruction. Ticks persist across reloads, keyed on the item's stable number, and a tick whose item ships is pruned rather than left pointing at nothing. Ported from TUNO, build 10444." },
      { kind: "new", tool: "All tools", text: "The file says on its face what it is and is not: the ORDER, not the verification. The receiving session still checks every item against what main actually contains before building the production commit \u2014 the queue's own oldest rule, and a nicer file format does not bend it. An export with nothing ticked refuses; a stale tick for an item that has already shipped refuses BY NAME rather than silently dropping it, because an order that quietly shrank is the same lie as a range that quietly shrank." },
      { kind: "improved", tool: "All tools", text: "Both refusals surface as a toast rather than an alert, and the download URL is released afterwards. Nothing about the queue's contents changed: it is still hand-maintained, still beta-only, and still says at the foot not to trust its own list over the changelog and the build numbers." },
    ],
  },
  {
    build: 25206, date: "2026-08-26", title: "The sidebar names the tools; now it numbers them too",
    items: [
      { kind: "improved", tool: "All tools", text: "Every row in the side navigation carries its tool number on the right, T01 through T32, the same permanent numbers the home tiles and the Tool numbers help section already use. They are what a tool is called when somebody quotes one to somebody else, and the sidebar is where you go looking for a tool \u2014 which made it the one place they were missing. Ported from TUNO, where the rail has had them since build 10391." },
      { kind: "fixed", tool: "All tools", text: "The number rides in its own span pushed to the right, and the row is a flex line rather than a block. Appended to the label it would have been the first thing ellipsised on a 240px rail \u2014 on exactly the longer names it is most useful for. Now the NAME truncates and the number stays. The four pages that deliberately carry no number (Overview, What's new, Roadmap, Help) render none rather than an empty gap, and the collapsed rail drops the numbers with the names, keeping both in the hover tooltip." },
    ],
  },
  {
    build: 25205, date: "2026-08-25", title: "Next was answering two different questions at once",
    items: [
      { kind: "improved", tool: "Roadmap", text: "A new era sits between Now and Next: IN BETA TODAY, running on the beta channel and not yet in production. \ud83d\udcd0 CIS Benchmark, \ud83d\udc33 Self-hosting with Docker and \ud83c\udf74 Fork detection move into it \u2014 the three cards already carrying that chip. Next keeps what is planned or partially done." },
      { kind: "improved", tool: "Roadmap", text: "They were answering two different questions from one list. R01 and R06 are running today and can be opened on this site right now; R12 and R13 are ideas with nothing behind them yet. Separated only by a small chip, the difference was easy to miss \u2014 and a reader on the beta channel could not tell which entries they were already able to use. Mixing them makes every row in the list worth less." },
      { kind: "improved", tool: "Roadmap", text: "The new era's timeline dot is filled, because these exist, and deliberately not green, because green means production throughout this map. When one of the three graduates its card moves to Now with the build it went live in, exactly as before: this is a waiting room, not a second home for shipped work." },
    ],
  },
  {
    build: 25204, date: "2026-08-25", title: "Two more blocks that collected all their slack on one side",
    items: [
      { kind: "fixed", tool: "All tools", text: "The Help page and the roadmap timeline sat hard against the left of the content column, so every pixel the column did not use piled up down the right. Both are centred now, and both keep their measure \u2014 920px and 820px are reading widths, so it is the block that moves to the middle, not the text that gets wider. A longer line is not more information." },
      { kind: "improved", tool: "All tools", text: "Found by sweep rather than by waiting for the next screenshot: every rule in the stylesheet with a max-width over 600px, checked for whether it centres. The rest of what that returned is right as it stands and the stylesheet now says so \u2014 modals are centred by their backdrop's flexbox, the tool intro card fills the column deliberately, and a paragraph measure inside a card must start at the card's edge, because centring body text inside a card is a different mistake." },
      { kind: "improved", tool: "All tools", text: "This was never the sidebar's doing. Main is 1180px in production while these blocks are 920 and 820, so the dead strip down the right of the Help page has been there all along; widening the column to 1500 beside the rail only made it impossible to miss." },
    ],
  },
  {
    build: 25203, date: "2026-08-25", title: "The page was centred; the thing inside it was not",
    items: [
      { kind: "fixed", tool: "All tools", text: "The home grid kept the 1180px cap it was given before the sidebar existed, while main widened to 1500px to make room beside the rail. So the section headings and the tiles sat against the left of the column and every pixel of slack collected on the right \u2014 the whole page read as pushed left, even though main itself centres correctly in both rail states. The block is centred in the column now, headings and tiles moving together." },
      { kind: "improved", tool: "All tools", text: "Centred rather than widened, deliberately. Letting the grid fill 1500px produces five columns of minmax(250px, 1fr), and a collapsed section shows four tiles \u2014 so every collapsed section would render four tiles in a five-wide row with a hole where the fifth belongs. Four across is the contract the collapse is built on, and it keeps its measure." },
      { kind: "fixed", tool: "All tools", text: "The footer sits outside main and was still centred on the viewport rather than on the content column, so with a sidebar present it drifted left of everything above it by half the rail. It follows the same offset as main now, in both rail states, and the narrow breakpoint releases all of it together when the sidebar goes." },
    ],
  },
  {
    build: 25202, date: "2026-08-25", title: "The sidebar arrives: every tool on the left, from anywhere",
    items: [
      { kind: "new", tool: "All tools", text: "A side navigation, ported from TUNO: once signed in, every tool sits in a fixed sidebar on the left, grouped exactly as on the home grid, reachable from any screen. The tab bar stays and the two do different jobs - the sidebar is where you CAN go, the tabs are what you HAVE open. The active entry follows the active tab, so the two can never disagree about where you are." },
      { kind: "new", tool: "All tools", text: "The chevron at the top folds the sidebar to a 56px icon rail; hovering the rail peeks it open as an overlay, and picking a tool folds it back. The collapsed state survives a refresh the same guarded-localStorage way the theme does. The content column centres in whatever space the rail leaves, so collapsing reads as a rail folding, not a page relayout." },
      { kind: "improved", tool: "All tools", text: "The signed-in shell widens from 1180px to a 1500px cap beside the sidebar - the header and the tab strip follow the content column. Below 1240px the sidebar goes and the shell returns to the centred column: the tab bar and the home grid keep every tool reachable, so the sidebar is a convenience, never the only door. The sign-in screen keeps its centred card and none of this exists before authentication." },
    ],
  },
  {
    build: 25201, date: "2026-08-24", title: "Items 90, 91, 94 and 95 reached production 297 — and 92 and 93 stayed behind on purpose",
    items: [
      { kind: "improved", tool: "All tools", text: "Queue items 90 (the action bar hiding under the toolbar), 91 (the host string leaving the header), 94 (the self-host branding gear, S02) and 95 (the per-audience demo retired from the repository) are live in production build 297. Removed from the queue; the numbers are retired rather than reused. productionBuild moves to v1.0.297." },
      { kind: "improved", tool: "All tools", text: "92 (the Docker self-hosting package, R06) and 93 (fork detection, R15) did NOT go, and build 25195 bundled all three of 92, 93 and 94 — so the port was a carve rather than a copy: js/selfhost.js and its three app.js hooks crossed, js/fork.js did not, and production's Content-Security-Policy keeps its current connect-src, because the upstream host was named there for the fork check alone. This is what the queue header means by one item per change: three items in one build cost a hand-separation that three builds would not have." },
      { kind: "improved", tool: "Roadmap", text: "S02's card reads live · beta 25195 · production 297 here and live · build 297 on main. R06 and R15 stay in beta today here and planned there, which is the honest reading on each channel. Main's copies of S01 and S03 are reworded rather than copied: this channel's versions describe a published image and a live fork notice, and production has neither until 92 and 93 follow." },
      { kind: "improved", tool: "All tools", text: "Item 95's reach is the part worth restating now it has landed: production no longer serves the /pvm front door or the mail-domain-triggered look. Anyone still using that entry point gets the default ENCA. The look itself was exported whole into a selfhost-branding.json before the removal, so it can be worn on a self-hosted instance — which is what the gear promoted alongside it exists for." },
    ],
  },
  {
    build: 25200, date: "2026-08-24", title: "The retired demo's name leaves the code, not just the code's behaviour",
    items: [
      { kind: "fixed", tool: "All tools", text: "Retiring the per-audience demo in 25196 removed its pages, logos and branding entry - but the customer's company name and both UPN domains still sat in the served JavaScript: an old changelog entry, a promotion-queue item and a comment in the branding file. All identifying strings are now scrubbed from every tracked file; the historical entries still describe what happened, they just no longer name who it happened with. What remains is the neutral pvm folder path in the ignore rules, which has to stay or the offline folders would be re-added by accident." },
      { kind: "improved", tool: "All tools", text: "Worth knowing about any scrub of this kind: git history is not rewritten by it. The identifiers remain in old commits on both remotes; removing them from history would mean a coordinated rewrite of every clone. The current build serves none of them, which is what the served site and every future fork gets." },
    ],
  },
  {
    build: 25199, date: "2026-08-24", title: "A branded instance stops flashing Limon-IT on every hard refresh",
    items: [
      { kind: "fixed", tool: "All tools", text: "index.html carries the default look as static markup and every app script loads at the end of the body, so on a hard refresh a branded self-hosted instance painted Limon-IT first and swapped to its own look only when the scripts arrived - and the deployment branding file is fetched even later than that. A small blocking script now runs in the head before first paint: it reads the brand this browser already knows - the gear's saved look, or a cache of the last fetched selfhost-branding.json - and injects the palette, logo and favicon before anything is drawn." },
      { kind: "improved", tool: "All tools", text: "The cache mirrors the fetch exactly: stored on success, cleared when the file is gone, untouched on a network error - so a removed branding stops appearing after one load and going briefly offline changes nothing. The one flash that remains is the very first visit in a browser, which has nothing cached yet; avoiding that too would mean a blocking network fetch before every paint, which taxes every load to save the first. The boot stylesheet hands over to the real branding code as soon as it runs, so the two can never disagree for more than a moment." },
    ],
  },
  {
    build: 25198, date: "2026-08-24", title: "Dark mode stops keeping the green to itself under a brand",
    items: [
      { kind: "fixed", tool: "All tools", text: "Under a custom brand, dark mode kept drawing the policy-card header in the default green while light mode wore the brand's colour. Light mode builds that header from the brand variables, but the dark rules hard-coded the muted greens - for the card header gradient, the matrix header, the selection bar and toast, and the page glow. Those are now brand-overridable variables (pchead-a, pchead-b, panel-deep, hero-glow) with the greens as fallbacks, so an unbranded deployment is pixel-identical and a branded dark mode finally matches its light mode." },
      { kind: "improved", tool: "All tools", text: "A branding file's colorsDark can now carry the four new variables; files without them keep the default dark chrome rather than breaking." },
    ],
  },
  {
    build: 25197, date: "2026-08-24", title: "The branding dialog can read the file it writes",
    items: [
      { kind: "new", tool: "All tools", text: "Import from JSON in the branding settings. The dialog could produce a selfhost-branding.json but not read one back - so a look made on one machine, or handed over by a customer, had to be retyped field by field. The new import button loads such a file into the form for REVIEW: nothing is saved or applied until Apply, and the file passes through exactly the same sanitiser as the fetched deployment file, because an imported file earns no more trust than a downloaded one." },
      { kind: "fixed", tool: "All tools", text: "Full palettes now survive the dialog. A branding file can carry every CSS variable per theme, but the form shows only the five identity colours - and Apply rebuilt the palette from those five, silently dropping the rest. The pickers now override their five entries in the palette the form was opened with instead of replacing it, so an imported or hand-edited full palette round-trips intact." },
    ],
  },
  {
    build: 25196, date: "2026-08-24", title: "A gear you can see, and the per-audience demo retires into a branding file",
    items: [
      { kind: "fixed", tool: "All tools", text: "The branding gear next to Sign out was drawn at the button's default text size and was easy to miss entirely - a settings entry nobody finds may as well not exist. It now draws at 21px in the same neutral button: larger glyph, same header height, still only on non-production hosts." },
      { kind: "improved", tool: "All tools", text: "The per-audience demo look was a demo of the override mechanism, and the demo is done: the entry, its logos and the /pvm front door have left the repository and the deployed sites. The look itself was exported whole - names, wordmark and favicon embedded as data URIs, login text, both full colour palettes - into a selfhost-branding.json, so trying it from now on means self-hosting it: serve that one file next to index.html and every visitor gets the branding. BRAND_OVERRIDES ships empty; the machinery - UPN matching, the brand query, the per-theme stylesheet injection - stays, working, for the day a real entry returns." },
    ],
  },
  {
    build: 25195, date: "2026-08-24", title: "Run it yourself: Docker self-hosting, a fork that knows it is behind, and branding without a fork",
    items: [
      { kind: "new", tool: "Self-hosting", text: "R06 first cut. A published Docker image - ghcr.io/nurejev/enca, nginx over these same files, built by CI as :latest from main and :beta from the beta channel - plus a docker compose example, one-command install scripts for Mac (install.sh) and Windows (install.ps1) that check Docker, pull, run and open the browser, and a Deploy to Azure button that stands up an Azure Container App with scale-to-zero, so an idle instance costs close to nothing. SELF-HOSTING.md ties it together and leads with the one step nothing can automate: every host you serve from must be a SPA redirect URI on the app registration - the step that produces the AADSTS50011 sign-in error when missed." },
      { kind: "new", tool: "All tools", text: "R15 fork detection. A copy running on a non-canonical host whose build is older than upstream now says so: a strip under the header reads how many builds behind it is, and opens the What's-new headline of every build in between, with the commands to update a Docker instance or pull main into a reviewed fork. Deliberately not auto-updating - that would defeat the reason for forking - and deliberately silent when upstream cannot be read, because offline or air-gapped is a legitimate way to run this and a wrong claim is worse than none. The Content-Security-Policy names the upstream host in connect-src for exactly this one check." },
      { kind: "new", tool: "All tools", text: "Branding for self-hosted instances, without forking. On any non-production host a gear appears next to Sign out: product and organisation names, logos, login text and light/dark identity colours, through the same override mechanism as the per-audience looks - chrome only, exports keep the neutral product credit. Apply keeps the look in this browser; Download produces selfhost-branding.json, and serving that file next to index.html gives every visitor the branding and softens the red BETA ribbon to a neutral SELF-HOSTED one. The canonical host is deliberately not configurable: it drives the production check and the export credit, and a settings dialog must not be able to make a copy claim to be production." },
      { kind: "new", tool: "Roadmap", text: "The roadmap grew a Self-hosted section with its own S-numbers, for what only makes sense on an instance you run yourself: S01 an optional SQLite store next to the container for Drift watch snapshots, reports and preferences - the hosted site keeps storing nothing anywhere - S02 the branding gear (live), S03 a stated update-channel choice. R06 and R15 moved to in beta today." },
    ],
  },
  {
    build: 25194, date: "2026-08-24", title: "The header said the app name twice, and one of them was not true",
    items: [
      { kind: "improved", tool: "All tools", text: "The host string next to the Tools button is gone. The ENCA chip sits two elements to its left, so the header was saying the same thing twice in a row that also has to fit a tenant name, a user, a theme button and sign-out." },
      { kind: "fixed", tool: "All tools", text: "It was also not what it appeared to be. That label rendered BRANDING.host \u2014 the brand's canonical PRODUCTION host \u2014 rather than the address you are actually on, so on the beta site, on a local server or on any fork it read enca.limon-it.nl while you were somewhere else. A line that looks like a location and is not one is worse than no line: the red BETA banner is what tells you which deployment you are on, and it should not have to argue with the header. BRANDING.host is untouched and still drives that banner, isProdHost, and the credit and stamp on exports." },
      { kind: "improved", tool: "All tools", text: "Its branding hook and the phone rule that used to hide it went with it, so nothing is left referring to an element that no longer exists." },
    ],
  },
  {
    build: 25193, date: "2026-08-24", title: "The action bar was hiding under the toolbar it is supposed to sit below",
    items: [
      { kind: "fixed", tool: "List Policies", text: "The green action bar slid underneath the toolbar and took its own first line with it. That line is the one carrying the policy count and the sentence explaining that Documentation, Backup and Gap analyse act on everything in view \u2014 so what was left was a strip of buttons apparently floating under the filters, with nothing saying what they would act on. The toolbar is z-index 40 and the bar 39, which is deliberate layering; the fault was the offset the bar sticks at, not the stacking." },
      { kind: "fixed", tool: "List Policies", text: "The formula was right and the measurement was stale. The sticky offsets were computed at load, on window resize and on a few render paths \u2014 but these boxes change height for reasons nothing calls a resize: the state chips render after the policies load, Select all grows from (0) to (105), a second open tab wraps the tool nav onto two rows, and the toolbar wraps Collapse all and Refresh onto a second line at some widths and not others. Any of those after the last measurement left the bar sticking at an offset for a toolbar that had since grown." },
      { kind: "improved", tool: "All tools", text: "So the boxes are observed rather than guessed at. A ResizeObserver on the header, the tool tab bar and the list toolbar recomputes the offsets whenever any of them actually changes size, which removes the whole class rather than the one path that was reported. The window resize listener stays as the fallback where ResizeObserver is not available, and the phone layout is untouched \u2014 there both bars are deliberately static, because a sticky toolbar on a phone eats a third of the viewport." },
    ],
  },
  {
    build: 25192, date: "2026-08-24", title: "R39 gets its design: what the second opinion reads, and what it is allowed to say",
    items: [
      { kind: "improved", tool: "Roadmap", text: "R39 is rewritten from a one-paragraph idea into a design. It starts as ONE button on the expanded policy card, next to the per-policy What-If flow, because that is already the corner where you interrogate a single policy. It is called Second opinion rather than anything with Analyse or AI in it: the name is the promise, advisory and labelled as such. A selection of two to five policies comes later, which is where conflict and shadowing analysis actually lives, and the whole set later still." },
      { kind: "improved", tool: "Roadmap", text: "One policy first is not timidity. It is the only scope where the answer can be checked against tools that already know the answer - MS Learn, CIS, the CA validator and the dependency inspector all judge a single policy deterministically. That is also why the model is handed those FINDINGS rather than the raw JSON alone: a model paraphrasing a check adds nothing except a chance to be subtly wrong. Gap analyse already tags every finding with a policy id, so the per-policy slice costs nothing to assemble." },
      { kind: "improved", tool: "Roadmap", text: "Every line it produces has to be one of two things, and they are rendered differently: a RELAYED finding, linked back to the tool that made it and styled like ENCA's own, or ITS OWN reading, marked as opinion and never dressed up as a check. When it contradicts a deterministic result the disagreement is shown loudly rather than resolved quietly - either the model is wrong or a check has a blind spot, and both are worth knowing. It fails soft per R32: it works with nothing but the policy and states what it did not see, which tells you the answer is thinner than it could be and exactly which button makes it better." },
      { kind: "improved", tool: "Roadmap", text: "Redaction is three tiers rather than one switch, because the obvious version destroys the signal. A policy name IS the stated intent, and intent-versus-implementation is precisely what a model is good at. Always replaced: tenant name and domain, user UPNs, object GUIDs. Kept: the baseline convention, CA numbers and the CAB-SEC and CAD-SEC families, which are published documentation rather than a secret. Replaced with the mapping held in the browser so a finding reads back to real names: the tenant's own group and location names, which are facts about that organisation. That split is one ENCA can already evaluate - it is the same convention-or-not question R28's group mapping answers." },
      { kind: "improved", tool: "Roadmap", text: "One exclusion is new. The output never reaches Create documentation alongside the deterministic findings: in one document a model's opinion and a CIS control result look equally authoritative, and they are not. The two that were already there stand - no generated PowerShell, and naming the API host in the Content-Security-Policy is a deliberate reviewable change rather than something to slip in early." },
    ],
  },
  {
    build: 25191, date: "2026-08-24", title: "R39 — AI analysis without growing a backend",
    items: [
      { kind: "new", tool: "Roadmap", text: "R39 — bring your own key and let a model read the policies with you: a second opinion on what a policy set actually does, and the useful half, which of them fight each other and how to resolve it. The obvious way to build that is a small server holding the key and forwarding the calls, and the card records outright that ENCA is not going to grow one. Static files in a browser, no server, nothing stored anywhere — that promise is worth more than the convenience of any single feature." },
      { kind: "new", tool: "Roadmap", text: "It does not need one. The Anthropic API can be called directly from the browser — CORS is enabled for it, opted into with a request header — so a bring-your-own-key analysis stays fully static. The card fixes the handling now rather than at build time: the key is pasted per session and held in memory, never in localStorage where it would outlive the tab and end up in a profile backup; it goes to one host and nowhere else; and the whole feature is off until somebody types a key in. Tools that reach for a proxy here are solving a problem this architecture does not have." },
      { kind: "improved", tool: "Roadmap", text: "The prerequisite is named rather than assumed: ENCA has no redaction pass today. A policy set carries the tenant's name, its group names, break-glass UPNs and the shape of its administrative model, and sending that to a third party because a checkbox was ticked is not a trade to make quietly. So the first half of the item is redaction in 📄 Create documentation — stable placeholders, the mapping kept in the browser so a finding reads back to real names — and the analysis rides on it. That redaction earns its place on its own: every export this tool already produces leaves the building with those names in it." },
      { kind: "improved", tool: "Roadmap", text: "Two things the card rules out in advance. No generated PowerShell — ENCA ships scripts written and tested deliberately, and a model improvising one that writes to a tenant is the wrong shape for a toolset whose pitch is that it cannot do much harm. And the model's output is never presented as a finding of ENCA's own; it is a second reader, labelled as one, with the redacted payload it saw available to inspect. Adding the API host to the Content-Security-Policy is called out as a deliberate, reviewable change rather than something to slip in early." },
    ],
  },
  {
    build: 25190, date: "2026-08-21", title: "Items 88 and 89 reached production 296, and the guard learned about the other branch",
    items: [
      { kind: "improved", tool: "All tools", text: "Queue items 88 (🧷 Update pre-requirements in 🧬 Baseline Policies) and 89 (the two dropdowns that did not look like dropdowns) are live in production build 296. Removed from the queue; the numbers are retired rather than reused. productionBuild moves to v1.0.296. Both tiles already carried UPDATED, so nothing new had to be flagged — which is what the tag discipline is supposed to feel like." },
      { kind: "fixed", tool: "All tools", text: "tools/check-plain-text.js read js/promote.js unconditionally, and this file is beta-only by design. The script is per-clone tooling that follows the working tree across branches, so the pre-commit hook its own header recommends would have thrown ENOENT and refused every commit on main — a guard that blocks the branch it was never meant to check. A file that is not on this branch is now nothing to check; a file that exists and cannot be parsed still throws, because that is a real problem. It went to production with 296 for the same reason: one hook, both branches." },
      { kind: "improved", tool: "All tools", text: "The queue is 34 and 24 again — the ❓ Help section for 📐 CIS Benchmark, and 📖 Baseline usage guide (R05). Neither moves without its tool, and neither tool is leaving this channel yet." },
    ],
  },
  {
    build: 25189, date: "2026-08-21", title: "The guard that only fires after the commit now runs before it",
    items: [
      { kind: "fixed", tool: "All tools", text: "Build 25188 put two formatting tags into its own changelog entry, so the beta page rendered them as literal angle brackets with the markup chip beside them. Stripped, emphasis carried in the words. That is the second time in a fortnight, and both times the self-check did its job and nobody was looking: it console.warns on every channel and shows a chip on beta, but both happen AFTER the commit is made." },
      { kind: "new", tool: "All tools", text: "tools/check-plain-text.js runs before it. It scans js/changelog.js, js/promote.js (title, what, why and every line of a test checklist) and the per-tool notes in js/version.js, names the file and the exact tags, and exits non-zero. It reuses the same regex as the in-app CL_MARKUP check on purpose - two copies that disagreed would be worse than one that is late. Its header carries the one-line git hook that makes it automatic." },
      { kind: "fixed", tool: "All tools", text: "Promotion queue items 61 and 62 had no test checklist. Every other item carries one, because the checklist is how the item gets verified before it ships rather than after; without it the reader has to reconstruct what to look at from the description. Both now have one, and the pre-requirements item leads with the check that matters - it must capture every policy, not the current selection." },
      { kind: "fixed", tool: "All tools", text: "Those two items were also numbered 61 and 62, which had already been used and shipped: 61 was the licence gap and 62 was the sign-in-failures interrupt attribution, both live in production since build 290. A number identifies one decision permanently, which is the entire reason for numbering them - push 61 has to mean one thing forever. They are renumbered 88 and 89, the next free numbers after 87." },
    ],
  },
  {
    build: 25188, date: "2026-08-20", title: "Two dropdowns that did not look like dropdowns",
    items: [
      { kind: "fixed", tool: "Protect exclusions", text: "The FALLBACK ADMINISTRATIVE UNIT picker rendered as a bare native control — no border treatment, no pointer cursor, and in dark mode a black box that looked nothing like every other dropdown in the app. Styling a select here is opt-in (class=\"btn\", or sitting inside a .wi-f wrapper), so a select added without it simply comes out unstyled. It now matches the rest. The CSV persona-mapping dropdown in ⑤ Import members had the same omission and is fixed with it — those were the only two." },
      { kind: "improved", tool: "All tools", text: "Because the styling is opt-in, the next one would have gone the same way. The verification now catches both kinds: the boot harness checks every select in the page DOM, where it can tell whether one sits inside a styled wrapper, and a source scan covers the selects written into JS templates — which never exist until a panel renders, and are exactly the ones that get forgotten. The source scan skips selects inside a standalone exported document (Gap analyse's HTML report ships its own stylesheet, so bare is correct there), deciding by the enclosing function rather than a fixed window, so a real miss in a neighbouring function is not swallowed with it." },
    ],
  },
  {
    build: 25187, date: "2026-08-20", title: "Baseline update pre-requirements",
    items: [
      { kind: "new", tool: "Baseline Policies", text: "\ud83e\uddf7 Update pre-requirements \u2014 one click, before you change anything, for the three things that cannot be captured afterwards. A configuration SNAPSHOT (JSON) goes first, because it is the only one that can be diffed against a later read in \ud83d\udcc9 Drift watch: it is what answers \"what did this change?\". Then a full policy BACKUP with every dependency resolved \u2014 groups, named locations, authentication strengths and contexts, terms of use \u2014 because a policy backup without its dependencies restores to a policy pointing at ids the tenant may no longer have, which is not a backup. Then DOCUMENTATION as Markdown, for the change record and the reviewer." },
      { kind: "improved", tool: "Baseline Policies", text: "It captures EVERY policy, not the current selection: a pre-requirement that took whatever happened to be ticked would be worse than none, because it would look complete. The three artefacts are attempted independently, so one failing does not cost the other two, and the run always ends in a report saying which were captured \u2014 with anything unreadable named rather than skipped silently: an area the snapshot could not read, a dependency that failed to fetch. A backup with a silent hole in it is the kind you find out about while restoring." },
      { kind: "improved", tool: "Baseline Policies", text: "If any step failed the report says so and tells you not to start the update, because a failed pre-requirement is not a formality \u2014 it is the copy you would have restored from. The report also states what each artefact answers and warns to keep all three together: the snapshot without the backup tells you what broke but not how to undo it." },
    ],
  },
  {
    build: 25186, date: "2026-08-20", title: "Items 86 and 87 reached production 295, and the tile that should have said so",
    items: [
      { kind: "improved", tool: "All tools", text: "Queue items 86 (the brief missing every device requirement written as a block) and 87 (the brief tied to the baseline revision it was checked against) are live in production build 295. Removed from the queue; the numbers are retired rather than reused. productionBuild moves to v1.0.295. 86 was the only HIGH-risk row in the queue and it was high risk because production was already wrong: the brief that gets handed to end users omitted CA205, CA301 and CA309 entirely." },
      { kind: "fixed", tool: "User impact brief", text: "The tile carried no NEW, BETA or UPDATED tag through 25184 and 25185 — the two builds that fixed a wrong brief and then tied it to the catalog. That tag is not decoration: it is what exempts a tile from the home-page collapse and lifts it to the top, so both builds landed behind “Show N more” unless you already knew to expand. Exactly the failure build 25146 was written about, on a tool whose output goes to the whole company. It is flagged now, on both channels." },
      { kind: "improved", tool: "All tools", text: "Production's release note for 293 now names (R38) the way its roadmap card always did — main described the item in the body but not the title, while this channel had it in both. Documentation is not queued; it travels with the next promotion, which is what it did." },
      { kind: "improved", tool: "All tools", text: "The queue is 34 and 24 again. Neither moves without its tool, and neither tool is leaving this channel yet: 34 is the ❓ Help section for 📐 CIS Benchmark, and 24 is 📖 Baseline usage guide (R05)." },
    ],
  },
  {
    build: 25185, date: "2026-08-20", title: "The brief now knows which baseline it was written against",
    items: [
      { kind: "new", tool: "User impact brief", text: "T32 is tied to T10 \ud83e\uddec Baseline Policies, because it has always depended on it without saying so. These rules match on POLICY SHAPE, and the bundled catalog decides what shape a requirement is written in. That is not theoretical: revision 2026-08-20 moved CA205 and CA301 from a compliant-device grant to a block with a device filter \u2014 the same requirement, expressed the only way Entra allows \u2014 and the brief silently stopped covering either of them. Nothing connected the two, so the next revision would have done it again." },
      { kind: "improved", tool: "User impact brief", text: "The rules now carry the revision they were last verified against. When the loaded catalog is newer, the brief says so at the top: both dates, what kind of thing a revision can change, and a link straight to Baseline Policies to compare. The same caveat is written into the Markdown and the Word export, under the title rather than at the end \u2014 a brief handed to people outlives the screen it was generated on, and that is the copy that gets quoted back at you." },
      { kind: "improved", tool: "Baseline Policies", text: "js/baselineData.js tells whoever bumps the revision what else to do: walk the brief's rules against the new catalog, then move the date. The on-screen warning is the safety net, not the process. A catalog that is absent, unreadable or OLDER than the rules is treated as fine and says nothing \u2014 a missing integration must not turn into a warning about something else." },
    ],
  },
  {
    build: 25184, date: "2026-08-20", title: "The brief left out every device requirement written as a block",
    items: [
      { kind: "fixed", tool: "User impact brief", text: "The company-device item matched a compliantDevice GRANT and nothing else \u2014 it explicitly excluded blocks. But Entra has no grant control meaning require Entra joined: only compliantDevice and domainJoinedDevice exist, so the baseline expresses that requirement the only way it can, as a BLOCK on everything a device filter does not cover. CA205 and CA301 (blocked unless Entra joined or hybrid joined) and CA309 (selected apps blocked unless compliant) were therefore absent from the brief altogether. Somebody reading it was told their Mac must be enrolled and never told that a Windows machine which is not joined is refused outright." },
      { kind: "improved", tool: "User impact brief", text: "Both forms now land in one item per audience, because to the person reading this they mean one thing: a personal or unmanaged machine will not get you in. The text names whichever consequences actually apply \u2014 enrolled and compliant, refused outright if not joined, or both \u2014 rather than one sentence covering cases that may not be in scope. And domainJoinedDevice, the hybrid-join grant, is recognised for the first time; it had never been matched at all." },
      { kind: "fixed", tool: "User impact brief", text: "The direction of a device filter is honoured, which is the difference between the requirement and its opposite. A filter names a set and the mode says whether the policy applies to that set or to everything else: exclude plus a positive rule blocks the devices that are NOT joined, and so does include plus a negated one. The other two combinations block company devices instead, and are deliberately not described as requiring one. Session policies carrying a device filter (CA005, CA007, CA202, CA206, CA214) stay out entirely \u2014 they limit what a session can do, they do not decide whether you get in." },
    ],
  },
  {
    build: 25183, date: "2026-08-20", title: "Items 84 and 85 reached production (294)",
    items: [
      { kind: "improved", tool: "All tools", text: "Queue items 84 (\ud83d\udde3 User impact brief can re-read the tenant, and says how old its answer is) and 85 (\ud83c\udfab Licence gap, \ud83d\udde3 User impact brief and \ud83d\udcaa Authentication strengths out of BETA, the first two renumbered 1.0) are live in production build 294. Removed from the queue; the numbers are retired rather than reused. What remains is the two beta-only tools, and neither can move without its tool." },
    ],
  },
  {
    build: 25182, date: "2026-08-20", title: "Three tools stop calling themselves unproven",
    items: [
      { kind: "improved", tool: "All tools", text: "\ud83c\udfab Licence gap, \ud83d\udde3 User impact brief and \ud83d\udcaa Authentication strengths are out of BETA. The chip comes off in all three places it appears \u2014 the home tile, the Help heading and the tool's own screen header, two of which are rendered from app.js rather than the markup and are exactly the ones a tile-only sweep would miss." },
      { kind: "improved", tool: "All tools", text: "Licence gap and User impact brief are renumbered 1.0. js/version.js has said since build 25078 that a tool which has reached production is at least 1.0 \u2014 whatever it accumulated on the beta channel, something a customer can open is not a 0.x thing, and it is the BETA chip rather than the version number that says still proving itself. Authentication strengths was already 1.0 and only carried the chip." },
      { kind: "improved", tool: "All tools", text: "Four tiles keep theirs, and should: \ud83d\udcd6 Baseline guide and \ud83d\udcd0 CIS Benchmark run on this channel only, \ud83d\udcdc Terms of use has not been asked for yet, and \ud83d\udeab Disable group nesting depends on a Graph property that is not generally available. A chip that everything carries is decoration; these four are the ones that still mean something." },
    ],
  },
  {
    build: 25181, date: "2026-08-20", title: "A brief you send to other people should not be quietly stale",
    items: [
      { kind: "new", tool: "User impact brief", text: "\u27f3 Re-read & analyse. This tool is DERIVED from the policy set already in memory rather than reading the tenant for itself, which is what makes it instant \u2014 and also means it was exactly as current as whenever the policies were last loaded, with nothing on screen saying when that was. The button re-reads the tenant, rebuilds the brief, and returns you HERE: a refresh normally ends on the policy list, and a re-read pressed inside a tool should not move you to a different one." },
      { kind: "improved", tool: "User impact brief", text: "The header says how old the answer is \u2014 just now, 5 min ago, 3 d ago \u2014 and says outright that policies change, so re-read before sending it anywhere. This is the one output in ENCA written to be handed to other people; a brief describing what users will notice, quoting policies that were edited this morning, is exactly the document that gets quoted back at you." },
      { kind: "fixed", tool: "All tools", text: "The tenant load now reports whether it actually succeeded, and stamps the policy set with a read time. Both were needed for the above and neither existed: without the first, a re-read whose sign-in had expired would have drawn the tool over the login screen; without the second, no tool that derives from the loaded policies could say how fresh it is. The read time is available to any of them now." },
    ],
  },
  {
    build: 25180, date: "2026-08-20", title: "Items 80 to 83 reached production 293",
    items: [
      { kind: "improved", tool: "All tools", text: "Queue items 80 (🎚 Report-only impact's chips and search), 81 (👥 REMOVE starting from what is assigned), 82 (the 2026-08-20 baseline catalog) and 83 (R38, restoring a policy's own exclusion group) are live in production build 293. Removed from the queue; the numbers are retired rather than reused. productionBuild moves to v1.0.293. That is everything this channel had built since 25175 — the four items and the four builds are the same set." },
      { kind: "improved", tool: "Baseline Policies", text: "Item 82 is the one that was quietly costing something every day it waited. Production was measuring every tenant against the 2026-07-21 revision, so it told customers CA205 and CA301 should be compliant-device grants when the baseline had already moved them to a BLOCK with an Entra-joined device filter. A stale catalog does not fail; it answers confidently and wrongly, and the answer is the one people act on. Both channels are on 2026-08-20 now." },
      { kind: "improved", tool: "Roadmap", text: "R38's card reads live · beta 25179 · production 293 on this channel and live · build 293 on main — step 3 of the promotion routine, the one that gets missed because the port is finished and working by the time it comes round. Items 80, 81 and 82 carry no Rnn reference and so have no card on either channel." },
      { kind: "improved", tool: "All tools", text: "The queue is 34 and 24 again, and both are stuck by design: 34 is the ❓ Help section written for 📐 CIS Benchmark, and a Help entry for a tile production does not have is a lie; 24 is 📖 Baseline usage guide (R05), whose prose has to survive real deployments first. Neither moves without its tool, and neither tool is leaving this channel yet." },
    ],
  },
  {
    build: 25179, date: "2026-08-20", title: "Put back the exclusion group a policy has lost (R38)",
    items: [
      { kind: "new", tool: "List Policies", text: "👥 Assign groups or roles gains an eighth action, and it is the only one that does not aim a single group list at everything you selected: RESTORE each policy's own CAxxx-Exclusion group. The baseline's per-policy exclusions cannot work the other way — CA200 wants CA200-Exclusion and CA201 wants CA201-Exclusion — so this action aims a DIFFERENT group at every policy, read from the CA number in the name. It exists because that reference is the first thing to go missing: a policy gets rebuilt, an older version is imported, somebody tidies an exclusion list, and the group is left in the directory with nothing pointing at it. Nothing notices, because a policy that lost its exclusion group looks exactly like one that never had it — until the day the exception it existed for is needed and the bypass is not there." },
      { kind: "new", tool: "List Policies", text: "Step 2 is a drift REPORT rather than a list of things to tick: how many policies are already correct, how many have lost the reference, how many name a group that does not exist in this tenant, and how many have no convention group at all. Only the repairs arrive ticked. Scope it to a selection to fix one policy, or to EVERY policy in the tenant for the sweep — the same question asked of everything, which is the only way to find out how far an estate has drifted. Groups that do not exist yet can be created from their baseline templates in the same run." },
      { kind: "improved", tool: "List Policies", text: "The group name is taken from the baseline catalog wherever the catalog has that CA number, which also means it knows when there is nothing to restore: 14 of the 99 baseline policies legitimately have no exclusion group of their own, and those are reported as such rather than having one invented for them. A policy carrying a CA number the catalog does not have gets the convention applied by inference and is labelled “derived”, so an assumption is visible before it is ticked. Nothing is ever replaced — the group is added to whatever the policy already excludes — but an exclusion WIDENS a policy, so a tenant-wide run asks for the typed ALL and the change report records the policy → group pairing instead of one group list." },
      { kind: "fixed", tool: "List Policies", text: "The REMOVE panel added in the previous build threw “asAssignedGroups is not defined” and stopped at “Reading the current assignment…” for everybody. Its helper functions were declared inside the wizard's Directory roles branch, and a function declaration inside a block is only assigned when that block actually runs — so the panel worked only if you had visited Directory roles first, which nobody does when Groups is the default target. They are declared at module level now, where they exist before the first render. Found by running the feature's own first test step, which is the argument for writing them." },
    ],
  },
  {
    build: 25178, date: "2026-08-20", title: "Baseline catalog revision 2026-08-20",
    items: [
      { kind: "improved", tool: "Baseline Policies", text: "The CloudFellows catalog is re-cut from the 2026-08-20 reference export. Same 99 policies — none added, none retired — and three real changes, all of them moving OFF a compliance grant. CA205 (Internals) and CA301 (Externals) both required a device marked compliant; both are now a BLOCK with a device filter, because there is no grant control that says “must be Entra joined” — the list is compliant device and hybrid joined device, nothing else — so the requirement has to be written as a block on everything that is not. CA205 admits Entra joined only; CA301 admits both join types, so hybrid joined devices are not locked out. CA213 (Internals) now includes the Persona-Internals group rather than a bespoke CA213-Inclusion group. The catalog revision moves to 2026-08-20 while the release stays R26.6 (v3.x): a tenant on the older patch versions is not out of release, only out of revision, and the tool header says which." },
      { kind: "fixed", tool: "Baseline Policies", text: "Most of what a naive re-cut would have called a change was not one. The guest-type wording moved on nine policies — “Guests/external: Local guests, B2B collaboration guests…” became “Guests & external users (all types, incl. service providers)” — because ENCA renders that selection more precisely now than it did when the July catalog was generated; the policies never changed. Group ORDER varies between reads for the same reason. Both were compared out rather than written in, so the diff the tool shows a tenant is about the tenant." },
      { kind: "improved", tool: "Baseline Policies", text: "Two things in the reference export were deliberately NOT taken, so the catalog stays a baseline rather than a copy of one tenant. Fifty-eight policies had dropped their own CAB-SEC-U-CAxxx-Exclusion group there; read as drift in that tenant rather than a redesign, the references are carried forward — the catalog and the bundled group templates have to reconcile exactly, and dropping them would leave 58 templates creating groups no policy names. And CA001 excluded a SEC-VIP-Exceptions group, which is outside the CAB-SEC convention and has no template, so shipping it would tell every tenant to create a group the baseline never defines. Both departures are written into the head of js/baselineData.js, where the next re-cut will find them." },
    ],
  },
  {
    build: 25177, date: "2026-08-20", title: "Removing an assignment started from a list of things that were not assigned",
    items: [
      { kind: "fixed", tool: "List Policies", text: "The two REMOVE actions in \ud83d\udc65 Assign groups or roles asked step 2 the wrong question. REMOVE acts on what a policy ALREADY has, and the panel offered the baseline catalog: ticking a group the policy never referenced did nothing at all, and a group that IS assigned but is not part of the baseline never appeared, so it could not be removed from here. The one action whose target set the tool can know for certain was the one that made you guess it. Step 2 now lists the groups the selected policies actually carry in that bucket." },
      { kind: "improved", tool: "List Policies", text: "They arrive TICKED, because for a removal the useful question is which ones should stay: untick those, and whatever is still ticked comes off. Untick all and Tick all sit above the list with a live count of what will be removed. Where several policies are selected each row says how many of them carry that group, and only those are rewritten." },
      { kind: "new", tool: "List Policies", text: "Names are read per object id rather than looked up in the baseline, so a group with any name at all shows correctly \u2014 and an id the directory no longer has is labelled a dangling reference instead of being rendered as its own GUID. Clearing one of those is a good reason to run this action, not an edge case. If the name read fails the group is still listed and still removable, marked as unresolved rather than dropped." },
      { kind: "improved", tool: "List Policies", text: "Selected policies with nothing in that bucket now say so and point at Back, instead of showing a catalog of groups that removing could not affect. And a REMOVE across the whole tenant asks for the typed ALL that tenant-wide rewrites already ask for: the list arrives fully ticked by design, so stripping every exclusion in the tenant would otherwise be three clicks with nothing in the way." },
    ],
  },
  {
    build: 25176, date: "2026-08-20", title: "Chips that counted one thing while the list showed another",
    items: [
      { kind: "fixed", tool: "Report-only impact", text: "The verdict chips read All (31), would block (5), prompts (4), no change (6) directly above the words \u201cNo report-only policy matches the current filter\u201d. Both were rendered from the same run and they disagreed about it: the chips counted every policy, the list counted what the search had left. Numbers win that argument with the reader, so the screen looked broken rather than empty. The chips now count the searched set, and they recount as you type." },
      { kind: "fixed", tool: "Report-only impact", text: "They also counted the wrong subject in Per user. That view filters on the worst verdict per USER, while the chips were showing per-POLICY counts \u2014 including a never in scope chip that no user can ever carry, so clicking it could only ever produce an empty list. Each view now counts its own rows." },
      { kind: "new", tool: "Report-only impact", text: "The box searches the GROUPS a policy targets, and suggests as you type. A deployment group is how a policy is scoped and it appears nowhere in the policy's own name, so searching one \u2014 the first thing anybody reaches for \u2014 returned nothing, with no hint that the box had never looked there. Suggestions come from this run: policy names and their target groups in Per policy, UPNs in Per user, so a typed term cannot silently match nothing." },
      { kind: "improved", tool: "Report-only impact", text: "An empty list says which of the two controls emptied it and carries the undo. Nothing matching the search quotes the term and states what the box actually searches; a search that hits while the chosen verdict has none of it gives both numbers and offers show all N as well as clear the search; a verdict empty with no search offers only the verdict reset. A verdict chip that drops to zero under a search stays visible rather than disappearing \u2014 a filter you cannot see is a filter you cannot clear." },
    ],
  },
  {
    build: 25175, date: "2026-08-20", title: "Item 79 reached production 292, and the queue is back to the two that cannot move",
    items: [
      { kind: "improved", tool: "All tools", text: "Queue item 79 — 🖥 Device reality check's duplicate run button, and the Try again both it and 🎫 Licence gap were missing on a run that ends without a result — is live in production build 292. Removed from the queue; the number is retired rather than reused. productionBuild moves to v1.0.292. No roadmap card carries it: like 78, it is a wiring fix with no Rnn reference, so steps 2 and 3 of the promotion routine do not apply." },
      { kind: "improved", tool: "Device reality check", text: "Worth recording where the fix landed on each channel, because the two numbers differ: the Rescan pattern reached production with 🎫 Licence gap at 290, and the gap it opened — a failed read leaving no run control at all — was found here one build later and is closed in production at 292. Production never ran Device reality check with the duplicate button hidden and no Try again behind it, which is the only reason this was a small fix rather than a broken tool on the live site." },
      { kind: "improved", tool: "All tools", text: "The queue is 34 and 24 again, and neither can move on its own: 34 is the ❓ Help section written for 📐 CIS Benchmark, and 24 is 📖 Baseline usage guide (R05). Both travel with their tool, and both tools stay on this channel by design. An empty-looking queue here means the two channels differ only by the things that are meant to differ." },
    ],
  },
  {
    build: 25174, date: "2026-08-20", title: "Item 78 reached production 291",
    items: [
      { kind: "improved", tool: "All tools", text: "Queue item 78 — 🗣 User impact brief opening without a tab, and the console warning for a breadcrumb name that resolves to none — is live in production build 291. Removed from the queue; the number is retired rather than reused. productionBuild moves to v1.0.291. No roadmap card carries it: the item is a wiring fix with no Rnn reference, so steps 2 and 3 of the promotion routine do not apply, and saying so is cheaper than somebody later looking for the card that was never there." },
      { kind: "improved", tool: "User impact brief", text: "Production 291 also carries the release note this channel already had and main did not: 290 tagged 🗂 List Policies as UPDATED while nothing in its notes named the tool. Queue item 76 changed that screen and its note had been filed under 🔍 Gap analyse alone. Nothing about the code moved — only what production says about itself, which is the half of a release that is easiest to leave half done." },
      { kind: "improved", tool: "All tools", text: "What is left in the queue is 79, and 34 and 24 behind it. 79 is a day old and has not been looked at on a real tenant yet; 34 and 24 cannot move at all without the tools they belong to." },
    ],
  },
  {
    build: 25173, date: "2026-08-20", title: "Two Check the coverage buttons, and no way back from a failed read",
    items: [
      { kind: "fixed", tool: "Device reality check", text: "The toolbar carried \u25b6 Check the coverage right next to the big one in the run prompt, and before a first run the two did exactly the same thing. The toolbar button is now \u27f3 Rescan and exists only once there is a result worth redoing \u2014 the shape Change audit uses and \ud83c\udfab Licence gap adopted in 25164." },
      { kind: "fixed", tool: "Device reality check", text: "Hiding that button exposed a worse problem underneath it. Two paths leave a run early \u2014 a declined Intune consent, and a failed read \u2014 and both write their explanation over the run prompt and return without re-rendering. With a toolbar button that only appears once there is a result, that left the tool with NO run control anywhere: the message told you what went wrong and gave you nothing to do about it short of leaving the tool and coming back. Both panels now carry Try again." },
      { kind: "fixed", tool: "Licence gap", text: "The same trap has been live here since 25164, when the Rescan pattern was introduced: a failed tenant read replaced the prompt with an error and hid the toolbar button, and the tool could only be recovered by reopening it. Its error panel carries Try again now too. The pattern is worth keeping \u2014 it just has to account for the runs that never produce a result." },
    ],
  },
  {
    build: 25172, date: "2026-08-19", title: "A tool that opens without a tab, and the one word that did it",
    items: [
      { kind: "fixed", tool: "User impact brief", text: "Opening the tool added no tab, and the home button stayed lit while you were standing on it. The cause is one word: the tool announced itself as 🗣 User impact brief and the tab registry had it as 🗣 User impact. The lookup matches the label exactly, found nothing, and took the branch meant for going home — which both skips pushing a tab and clears the active one. The two strings are the same now. It shipped to production 290 this way, which is the part worth remembering: nothing failed, nothing threw, and the only symptom was a missing tab on a tool nobody had opened twice yet." },
      { kind: "new", tool: "All tools", text: "A crumb name that resolves to no tab now says so in the console on any non-production host — the same isProdHost guard the changelog markup check uses. This is the second silent-string bug in a month (the changelog's own markup was the first) and the lesson is the same: an exact-match lookup with a quiet fallback will ship, because the fallback is a legitimate state for a different caller. Going home is still silent, because crumb(\"\") means exactly that." },
    ],
  },
  {
    build: 25171, date: "2026-08-19", title: "Seven of the nine reached production 290, and the queue is down to the two that cannot move",
    items: [
      { kind: "improved", tool: "All tools", text: "Queue items 67 (R28 — a tenant's own groups in the persona vaults), 70 (the 🔍 Gap analyse coverage flow), 73 and 74 (🎫 Licence gap: one run button, and the user read finished on big tenants), 75 (🚫 disable nesting is opt-in until it is GA), 76 (a way out of Gap analyse that says what it does) and 77 (🗣 User impact brief) are live in production build 290. Removed from the queue; the numbers are retired rather than reused. productionBuild moves to v1.0.290." },
      { kind: "improved", tool: "Conditional Access groups", text: "Item 75 is the one worth naming on its own: it was the only high-risk row in the queue, and it was high risk because production was already broken by it. Since build 284 every create path there set disableNesting by default, so on a tenant whose directory does not carry the property every single group created ended in a red failure — and the failure text sent the reader to ⑧ Disable nesting, which retried the same call and then offered to recreate the group. That dead end is gone from production as of 290." },
      { kind: "improved", tool: "Restricted AUs", text: "R28 was held back from production 287 while the seven items around it went, because it is the only change in that batch that alters where a write puts a group object. It ships in 290, one release behind its neighbours. Its roadmap card here now reads live · beta 25153 · production 290 rather than held from production, and the card's closing paragraph says so — the held wording exists to be temporary, and a card still claiming it after the item shipped is the same drift the wording was invented to prevent." },
      { kind: "new", tool: "User impact brief", text: "The tool had no ❓ Help entry — it was added on both channels in the promotion, because a tile a customer can open and nothing in Help explaining it is not a finished tool. The entry says what the brief is derived from, that every statement names its policies, how live-now is separated from at-go-live, which audiences exist and which are deliberately not audiences, and that the risk in BETA is wrong words rather than wrong writes. The 🚚 only here chip is off the tile: production carries it now." },
      { kind: "improved", tool: "All tools", text: "What is left in the queue is items 34 and 24, and neither can move by itself: 34 is the ❓ Help section written for 📐 CIS Benchmark, and a Help entry for a tile production does not have is a lie; 24 is 📖 Baseline usage guide (R05), whose prose has to survive a few real deployments first. Both travel with their tool. The CIS tool and this queue remain permanent residents of the beta channel." },
    ],
  },
  {
    build: 25170, date: "2026-08-19", title: "The baseline speaks first",
    items: [
      { kind: "improved", tool: "User impact brief", text: "The persona baseline (the CAxxx-numbered policies) is analyzed FIRST and carries the whole brief; policies without a persona CA number — a tenant's own ad-hoc set, an interim baseline — are analyzed last, in their own trailing section on screen, in the Markdown and in the Word export, marked as possibly temporary. One build in, the tool's first real tenant showed why: six interim DEVCF policies sat enforced next to 99 prepared baseline policies, and a brief that mixes the two announces a temporary 8-hour session rule with the same weight as the design it is about to be replaced by. The split uses the same persona rule Backup and the Gap checks already apply — a CAxxx number in the name — so the three tools cannot disagree about what the baseline is." },
    ],
  },
  {
    build: 25169, date: "2026-08-19", title: "The rollout email, written by the tenant itself",
    items: [
      { kind: "new", tool: "User impact brief", text: "A new tool (T32): the question every Conditional Access rollout stumbles over is not whether the policies are right but what to TELL PEOPLE — what they will notice, and what will deliberately no longer be possible. Writing that email by hand from a hundred policies means it is written once, goes stale, and describes the design rather than the tenant. This tool derives it from the policies actually deployed: 23 rules translate configuration into end-user language — MFA and phishing-resistant strengths, legacy-auth and device-code blocks, app protection on phones, view-only sessions on unmanaged devices, session lifetimes, country allowlists, the secure-network client, compliant devices, guest allowlists, admin O365 blocks, risk handling, guarded MFA registration, the Azure DevOps lockdown — each statement grouped per audience and backed by the named policies, with click-through to the policy card." },
      { kind: "new", tool: "User impact brief", text: "The states do the honest work: a statement backed by an enforced policy is marked live now, report-only reads as staged, Off as at go-live — so the brief never announces something that already happened, or promises today what only arrives at go-live. Service accounts, workload identities and the break-glass set are deliberately not audiences: nobody emails a service principal. Export is a Markdown draft through the report viewer or a text Word document built in the browser, both ending with an appendix naming the policies behind every sentence — the communications team gets a draft, the reviewer gets the evidence." },
    ],
  },
  {
    build: 25168, date: "2026-08-19", title: "A view picker with nothing selected is not a view picker",
    items: [
      { kind: "fixed", tool: "Gap analyse", text: "Gap analyse renders inside the List Policies screen rather than on one of its own, and that screen's Cards / List / Matrix picker stayed up over it. It could only switch AWAY from Gap analyse, never within it, and none of the three was highlighted \u2014 because none of them was where you were. A picker showing no selection reads as one that has lost its place. Worse, its Matrix means the policies-by-settings grid, while the Matrix tab in Gap analyse's own toolbar means users by policies: two buttons carrying one label on a single screen, and the only reason they never appeared side by side is that the second does not render until a run has finished." },
      { kind: "improved", tool: "Gap analyse", text: "The picker is hidden while Gap analyse is showing \u2014 the same treatment the policy search box, the state chips and the select-all already had \u2014 and one button labelled with what it does takes its place: \u2190 Back to policies. It returns you to whichever view you came from, so leaving the Matrix for Gap analyse and coming back lands on the Matrix rather than dumping you on Cards. Opened straight from the home tile, it falls back to the last policy view used." },
      { kind: "fixed", tool: "List Policies", text: "That exit had to exist rather than simply removing the picker: the green action bar is hidden in this view too, so the picker was the only control on the screen that could get you out of Gap analyse. Hiding it on its own would have left the tab bar as the only way back." },
    ],
  },
  {
    build: 25167, date: "2026-08-19", title: "The guard was right, and the build after it was not",
    items: [
      { kind: "fixed", tool: "All tools", text: "Build 25166 wrote 22 formatting tags across five of its own changelog items \u2014 b, i and code \u2014 five builds after 25162 added the check that catches exactly that, and one build after the check reached production. The beta page duly rendered them as literal angle brackets with a markup chip beside every one, which is the guard doing its job while nobody read it. The tags are stripped and the emphasis is carried in the words, as the header of this file has asked since 25156. js/promote.js and the per-tool notes in js/version.js were checked at the same time and are clean \u2014 both are escaped when rendered, so the same rule governs them." },
    ],
  },
  {
    build: 25166, date: "2026-08-19", title: "Disable nesting was promising something the directory refuses",
    items: [
      { kind: "fixed", tool: "CA groups", text: "A real tenant answered EVERY disableNesting write with 400 Request_BadRequest \u2014 \u201cUnexpected request made to property 'disableNesting' of resource 'Group'\u201d \u2014 on the create body as well as the PATCH. That wording is the directory saying it does not know the property NAME: not that it dislikes the value, and not \u201csettable only at creation\u201d, which is what the field reports had led us to assume. Checking Learn again settles it. The v1.0 Update group page names the property once, in a permissions note; the beta page does not list it as updatable; and NEITHER version's group resource carries it, in the property table or the JSON representation. The permission is documented, the property is on no published schema. It is not generally available." },
      { kind: "improved", tool: "CA groups", text: "So it is OFF BY DEFAULT on every create path, and offered as a tick in \u2460 Create missing groups and \u2461 Build a group manually instead. Since build 284 it was applied automatically everywhere \u2014 right in principle, and in a tenant without the property it meant a red failure line under every single group created, for a setting the panel had promised in its footnote. One constant, CaGroups.NESTING_GA, flips the default back the day Microsoft ships it, without touching a caller. \u2466 Migrate's nesting box follows the same default, and the nesting permission is requested only when the box is ticked." },
      { kind: "fixed", tool: "CA groups", text: "The request also goes to v1.0 now, for this property only. ENCA talks to /beta everywhere, and the only Learn page that names disableNesting is the v1.0 one \u2014 so a tenant that HAS the property should not be refused merely because we asked a version whose documentation does not carry it. Every other call is unchanged." },
      { kind: "fixed", tool: "CA groups", text: "\u2467 Disable nesting no longer walks you into a destructive dead end. When the property was unknown it reported the failure and then offered its fallback: rename the group aside, recreate it, move the members, repoint every policy \u2014 setting disableNesting in the create body, which is the request that had just been refused. A rebuild to arrive at the identical error. That refusal is now told apart from an ordinary one: the action stops being offered for the rest of the session, the report explains why nothing here can set it, and it points at a restricted management administrative unit, which limits who can change the members at all and is available today. An ordinary refusal \u2014 a group that already holds nested groups \u2014 still offers the recreate, because there it works." },
      { kind: "fixed", tool: "Import", text: "The \u267b\ufe0f preflight asked for disableNesting inside the batch that looks up the file's groups by name. On a tenant without the property that whole sub-request returns 400, leaving the lookup empty \u2014 which does not read as \u201ccould not check\u201d, it reads as \u201cnone of these groups exist in this tenant\u201d. A wrong answer rather than a failure, and the panel would have reported nothing being reused when everything was. Nesting is read on its own pass now, and anything unreadable stays \u201cnot reported\u201d." },
      { kind: "improved", tool: "All tools", text: "Nothing claims the setting was applied unless it read back as applied, and \u201cthis tenant has not got the feature\u201d is now a distinct outcome from \u201cthis group refused it\u201d everywhere it can occur \u2014 the create panels, the batch create result, \ud83d\udce5 Import's harden ticks and \u2466 Migrate. Roadmap R04 is unaffected: nesting was never the mechanism it turns on, and a restricted administrative unit still does that work." },
    ],
  },
  {
    build: 25165, date: "2026-08-19", title: "An exact tile next to a prefix-only list reads as a contradiction",
    items: [
      { kind: "improved", tool: "Licence gap", text: "Queue item 74 — on a 32k-member tenant the P2 tile said 20,622 short while the named list found 11,367, and both were right: the tile is count arithmetic (exact), the list covers only the users actually read, and the read capped at ~20k. Three fixes. The per-pass cap rose to ~50k users. The partial chip now says first N of M users read instead of just capped, so the prefix is a number rather than a vibe. And a Read-the-remaining-users button finishes the job: it continues the read from its saved nextLink — never starting over — judges the new users by exactly the same rules (one shared mapper serves the first pass and the continuation), re-analyzes in place, and stays bounded per click on tenants larger still. Admin-group exclusions and a mailbox check already done both survive the re-analysis." },
    ],
  },
  {
    build: 25164, date: "2026-08-19", title: "Two buttons doing the same thing is one too many",
    items: [
      { kind: "improved", tool: "Licence gap", text: "Queue item 73 — the toolbar carried a second Count the gap next to the big one in the run prompt, and before the first run they did exactly the same thing. The toolbar button is now Rescan and exists only once there is a result to redo — the same shape Change audit uses — so the empty screen has one obvious way in, and a finished screen has one obvious way to re-read the tenant." },
    ],
  },
  {
    build: 25163, date: "2026-08-19", title: "The logo and the changelog guard reached production",
    items: [
      { kind: "improved", tool: "All tools", text: "Queue item 71 — the official ENCA mark in the header, on the sign-in page and as the favicon — is live in production build 289. The three files went across byte-identical, with the version query intact: those filenames previously held the Limon-IT mark, so without it a returning visitor is served the old logo out of cache." },
      { kind: "improved", tool: "All tools", text: "Queue item 72 — the changelog's plain-text check — is live in production build 288, and shipped there ahead of this reconciliation rather than as part of it. Production was carrying 134 formatting tags and showing them, so the fix went to main in the same pass that fixed this channel. Both items are removed from the queue and their numbers retired rather than reused; productionBuild moves to v1.0.289." },
      { kind: "improved", tool: "All tools", text: "Neither item has a roadmap card, so there is no card to move — but the promotion routine's other three steps still applied, and this entry is the fourth. What remains queued is 70 (the Gap analyse coverage flow), 67 (custom groups in the persona vaults, deliberately held back), and the two beta-only tools, neither of which can move without its tool." },
    ],
  },
  {
    build: 25162, date: "2026-08-19", title: "The changelog is plain text, and now it says so when it is not",
    items: [
      { kind: "fixed", tool: "All tools", text: "Every b, i and code tag written into this page since build 25151 rendered as literal angle brackets — 146 of them across eleven releases. clEntries() escapes the item text and always has; the header of js/changelog.js has said so in capitals since build 25156, when the same thing was cleaned up for the first 228 tags. It was written there and then ignored. The tags are gone and the prose is untouched: 551 items across 270 releases compared before and after, and every one is identical once the markup is resolved." },
      { kind: "fixed", tool: "All tools", text: "Two HTML entities went with them \u2014 an escaped ampersand and an escaped pair of angle brackets, which would have rendered as their own source once the tags around them were removed — the same mistake wearing a different hat. One of the two predates this cycle and was missed by the 25156 sweep." },
      { kind: "new", tool: "All tools", text: "A comment nobody reads is not a guard, so the file now checks itself. On every channel a console warning names any release whose text carries formatting markup, because the mistake is usually found while porting to main and that is where a console is open. On the beta site the offending entry is additionally chipped in the What's-new list, so the author sees it on the screen they were already looking at. Production shows nothing: a customer should not be shown our authoring slips." },
      { kind: "improved", tool: "All tools", text: "The check is deliberately narrow. It flags only the tags an author reaches for to format — b, i, em, strong, code, u, br, small, mark — and the HTML entities. Prose that NAMES an element is legitimate and must not trip it: \"selecting from a <datalist>\" and \"loaded through <img src>\" are both real sentences in this changelog, and both still pass. Ten cases are checked, including a bare less-than sign in ordinary arithmetic." },
      { kind: "improved", tool: "All tools", text: "Three places were asking whether this is the production deployment, in three slightly different ways — the BETA banner, the promotion queue, and now this check. There is one isProdHost() and they share it. A blank or missing host answers no rather than letting an unconfigured build pass itself off as the real one." },
    ],
  },
  {
    build: 25161, date: "2026-08-19", title: "The logo, built the way the other product marks are",
    items: [
      { kind: "fixed", tool: "All tools", text: "Build 25160 shipped the ENCA mark as an icon tile — artwork with its own painted background, rounded by the stylesheet so it did not sit on the header as a square patch. That is not how the other Limon-IT product marks are built. TUNO's is transparent: no background rect, so it carries on any header colour with nothing behind it and no rounding to maintain. ENCA's is now built the same way, from the same drawing, and the rounding rule is gone rather than left applying to nothing." },
      { kind: "improved", tool: "All tools", text: "Two framings from one drawing, which is the part 25160 got backwards. The mark keeps the orbit ring (viewBox 84 84 856 856) — at 34px in the header and 76px on the sign-in card it is the ring that makes the mark read as a mark rather than a green dot. The favicon is cropped to the inner disc (270 263 484 484), because a browser tab renders it at 16–32 pixels and the ring is only noise there. 25160 used one over-cropped file for all three and had no favicon of its own." },
      { kind: "fixed", tool: "All tools", text: "A claim in 25160 was wrong and is withdrawn. It said the two marks sharing internal SVG ids would have made the dark one render in the light palette. They would not: an SVG loaded through <img src> or CSS content:url() is its own document, and its ids are scoped to it — the collision only exists if the markup is inlined, which it is not. The defensive id-suffixing is removed, so the files match the other product marks byte for byte outside their own glyph." },
      { kind: "improved", tool: "All tools", text: "The files go back to the names the rest of the family uses — logo-mark-light.svg, logo-mark-dark.svg, favicon.svg — and every reference to them carries ?v=. That is not decoration: those exact filenames previously held the Limon-IT mark, so without it a returning visitor keeps being served the old logo out of cache, on the one screen where it is most obvious." },
    ],
  },
  {
    build: 25160, date: "2026-08-19", title: "ENCA gets its own logo",
    items: [
      { kind: "new", tool: "All tools", text: "The official ENCA mark — the shield, keyhole and gear inside its ring — replaces the Limon-IT mark in the header, on the sign-in page and as the favicon. It is the app's own logo rather than the company's, which is what the sign-in page has needed since the tool was named: ENCA is what you are signing in to, and the header was introducing something else." },
      { kind: "improved", tool: "All tools", text: "Light and dark are separate artwork, not one file with the colours filtered. The dark variant is swapped in by the stylesheet rather than by script, so it is already correct on the sign-in screen before the app has finished booting — the moment where a wrong-theme logo is most visible, because there is nothing else on the page yet. Both paint their own background, so the mark carries on any header colour, and the stylesheet rounds them like an app icon rather than leaving a square patch." },
      { kind: "improved", tool: "All tools", text: "The framing is the one thing that changed about the artwork. As supplied it is a 1024px icon tile that spends its outer third on the dashed orbit ring — which reads beautifully at that size and is illegible at the 34 pixels the header actually uses, where the shield lands on about twelve of them. The viewBox is cropped to the inner disc: every element is still there, nothing is redrawn, and the original framing is recorded in a comment at the top of each file so it can be restored in one edit." },
      { kind: "fixed", tool: "All tools", text: "The two files shared every internal id — glow, softglow, bgg, goldg. SVG ids are document-global, so with both marks on one page the second one's gradients would have silently lost to the first and the dark mark would have rendered in the light palette. Each file's ids are now suffixed. The old Limon-IT mark and favicon are removed rather than left in assets/ for somebody to wire up again by mistake, and the licence note names both marks as excluded from the MIT terms." },
    ],
  },
  {
    build: 25159, date: "2026-08-19", title: "Gap analyse answers the question it never asked: how many of them do your policies actually reach?",
    items: [
      { kind: "new", tool: "Gap analyse", text: "A coverage flow above the results, and usually the first thing worth reading. Five stages, each a subset of the one above: everyone in scope → targeted by at least one active policy → covered by one that is actually enforced → required to do MFA → holding the licence their own policies oblige. The four summary cards each counted a different thing against a different denominator and none of them said how many people were in the tenant to begin with — so the one number everybody actually wants, how much of the tenant does this cover, could not be read off the screen at all." },
      { kind: "new", tool: "Gap analyse", text: "The drops are the finding, not the totals. Every bar is drawn against the same denominator, so the shape of the funnel is readable without doing arithmetic on five percentages — and a tenant with 900 targeted users and 40 covered by an enforced policy has a report-only backlog, not a coverage problem, which is a distinction no single number can carry. Users reached by no active policy at all and users targeted only by report-only policies are called out under the funnel: for the first group Conditional Access is not weak, it is absent." },
      { kind: "new", tool: "Gap analyse", text: "Every drop clicks through to exactly those users — and clicking again clears it, because a filter you cannot switch off is a trap on a list this long. The drop sets are deliberately not the summary cards' sets: “No MFA from CA” counts everyone without MFA including the users no policy reaches, while the funnel's MFA drop counts only those a policy does reach and still does not ask. Reusing the card filters would have put a number on the funnel that opened a different number of rows, so the predicate that counts a drop is the same one that filters the list. A stage with no drop offers no drop link — only the first row stays clickable, and it clears the filter." },
      { kind: "new", tool: "Gap analyse", text: "The licence stage reads its own data. The assigned licences ride along on the /users read the tool was doing anyway and the subscribed SKUs are one more call, both covered by permissions it already holds — so there is no extra consent and no dependency on 🎫 Licence gap having run first. The verdict comes from LicGap.licenceOf, now extracted so both tools share one definition of licensed; a second implementation is how two screens end up disagreeing about the same user, which has happened here before. P2 is required where a risk-based policy targets someone, P1 otherwise, and report-only counts — the obligation follows targeting, not enforcement." },
      { kind: "fixed", tool: "Gap analyse", text: "The first draft of the licence read would have been wrong on every real tenant, and confidently so. It resolved the users through /directoryObjects/getByIds, which returns only the common user property set and does not honour $select — so assignedLicenses came back absent for everybody, every user classified as unlicensed, and the stage reported that as a read rather than as a failure. Demo mode hid it completely, because the fixtures were hand-shaped with the fields present. The two fields now ride along on the /users read the tool was already doing, which is what makes the “no extra call” claim true; a user record carrying neither field is treated as NOT READ for that user, never as unlicensed." },
      { kind: "improved", tool: "Gap analyse", text: "Not read is not zero. A refused or broken licence read leaves that one stage saying not read with every other stage unaffected, because “we did not look” and “nobody is licensed” are opposite findings. Targeted users with no licence record at all — guests, or a capped read — are left out of the stage and counted separately rather than rounded up to licensed. The funnel itself is a pure function of the report, testable with node alone; building it caught a real bug in its own first draft, where the licence stage was measured against the MFA row instead of the targeted one and reported a drop of 1 while the list it opened held 2. 🔍 Gap analyse is v1.8." },
      { kind: "improved", tool: "Gap analyse", text: "Two smaller things the funnel dragged into the light. The exported report named its own filter from a three-entry lookup, so exporting under a coverage filter produced a deliverable whose scope line read “filtered:” and then nothing — every filter is nameable now, and the funnel in the export describes the whole run rather than the filtered subset, which would have made the drop set its own denominator and read 100% at every stage. And the per-user licence entitlement is deliberately stripped from the data embedded in that file: the report renders nothing from it, and this is the file that gets shared." },
      { kind: "improved", tool: "Gap analyse", text: "The group, user-type and search controls narrow the list below the funnel without narrowing the funnel, so a row reading −7 could open a list of 2. Clicking a drop now clears those three, because the funnel's promise is that −7 shows those seven — and while any of them is active the funnel says outright that the list is filtered further. The alternative, quietly recomputing the funnel against whatever is on screen, would have made the headline number move every time somebody typed in the search box." },
      { kind: "new", tool: "All tools", text: "Every row in 🚚 Waiting for production now carries a test checklist. Why already said what the risk was and what would have to be true for an item to graduate; it did not say how to find out, and an item whose graduation condition nobody knows how to check either ships untested or never ships. The steps name the tenant state each one needs and the outcome you should see, so a step can fail rather than be nodded through — and where a check needs a tenant nobody has to hand, the step says so, because knowing which check was skipped is worth more than a list pretending all of them were run. The three items already queued have been backfilled; an item without one is now marked as unfinished in the table itself." },
    ],
  },
  {
    build: 25158, date: "2026-08-19", title: "Eight of the nine reached production 287 — and the ninth says why it did not",
    items: [
      { kind: "improved", tool: "All tools", text: "Queue items 61 (🎫 Licence gap), 62 (🚦 Sign-in failures gathers the Conditional Access interrupts), 63 (📥 Import finishes the job on the groups it reuses — R04), 64 (🗄 Backup and 📄 Create documentation produce the baseline catalog on a baseline tenant), 65 (🧬 the CloudFellows rename — R35), 66 (🌐 named-location findings — R37), 68 (🔢 permanent T-numbers — R33) and 69 (🧬 both baselines as one table) are live in production build 287. Removed from the queue; the numbers are retired rather than reused. productionBuild moves to v1.0.287." },
      { kind: "improved", tool: "Roadmap", text: "The four cards with roadmap references now read live · beta NNNNN · production 287 on this channel and live · build 287 on main — R04, R35, R37 and R33. Both channels carry their own copy of the roadmap, and step 3 of the promotion routine is the one that gets missed because the port is finished and working by then; eight cards had drifted that way on 2026-08-17." },
      { kind: "improved", tool: "Restricted AUs", text: "Item 67 (R28 — custom groups in the persona vaults) was held back, and its card and its queue row both say so. It is the only change in the batch that alters where a write puts a group object, and a persona vault is an authorisation boundary: file a group in the wrong one and that persona's scoped administrator can edit another persona's exclusions. An empty mapping leaves every existing routing decision byte-for-byte as it was, so the risk is entirely in what an operator states — which is exactly why it wants a real tenant behind it first. The code is unchanged and still running here." },
      { kind: "improved", tool: "All tools", text: "The promotion queue's header gains a third reading of a card that carries no production clause. Two were documented — the tool is genuinely beta-only, or somebody skipped step 3 — and R28 is neither: it is finished, running, and deliberately left out of a release its neighbours went in. That case now has its own wording, “beta NNNNN · held from production”, because a held item and a forgotten one look identical on the card, and “no production clause” must never be something a reader has to interpret." },
      { kind: "improved", tool: "All tools", text: "Production 287 carries two gaps in the T-numbering, T21 and T29, and they are correct: they belong to 📐 CIS Benchmark and 📖 Baseline guide, which are still only here. The numbers are theirs from the day they were assigned, whether or not production carries the tool — when those two graduate they arrive as T21 and T29, not as the next free numbers. Both remain queued, and neither can move without its tool." },
    ],
  },
  {
    build: 25157, date: "2026-08-19", title: "Both baselines render as one table",
    items: [
      { kind: "improved", tool: "Baseline Policies", text: "The Cards / Table toggle is gone and the table is the only view — in both catalogs. It defaulted to the table for CloudFellows and to cards for the community catalogs, so the same screen answered the same question two different ways depending on which catalog you had clicked, and reading the two baselines against each other meant comparing a table with a wall of cards. A baseline comparison is a row per policy with a status; that is a table. Status filters, search and the collapsible persona sections are unchanged." },
      { kind: "improved", tool: "Baseline (Joey Verlinden)", text: "Opens as the same table as the CloudFellows catalog rather than as cards, which is the half of the split that made the two impossible to read side by side. Baseline Policies is v2.0, Baseline (Joey Verlinden) v1.2." },
      { kind: "fixed", tool: "Baseline Policies", text: "Collapse all works under the \"Not in baseline\" filter. It asked which personas were on screen using the card view's row set, which dropped every row with no baseline entry — exactly the rows that filter shows — so it found nothing and the button did nothing. It now selects the same rows the table draws, by the same three steps in the same order." },
      { kind: "fixed", tool: "Baseline Policies", text: "The card renderer went with it — renderCards, its policyCard helper and the 23 lines of CSS only they used. A view nobody can reach is not a feature held in reserve, it is a second answer waiting to disagree with the first the next time the comparison logic changes." },
    ],
  },
  {
    build: 25156, date: "2026-08-19", title: "Documentation follows the same rule as Backup on a baseline tenant",
    items: [
      { kind: "new", tool: "Create documentation", text: "On a baseline tenant the document describes the BASELINE CATALOG, not the tenant — the same rule 🗄 Backup got at build 25150, through the same helper, so the two cannot drift apart. The export modal opens with the scope stated and the number of the tenant's own policies being left out. A backup at least has a folder structure to give the omission away; a Word file handed over as “the baseline” has nothing, which is exactly why prose needed the rule more than JSON did." },
      { kind: "improved", tool: "Create documentation", text: "The scope is carried into the deliverable, not just the dialog. The PDF says it on the cover, the Markdown opens with it as a quote under the header, the Word title line carries it, and the PNG bundle gets a SCOPE.txt beside the images — every format states it in whatever it can hold, from one shared sentence so four formats cannot end up claiming different things. The document is read by somebody who was not there when it was made, and a policy that is absent leaves no trace of its absence. PNG is the exception and the modal now says so: loose images have no cover, header or companion file, so they are the one way to hand somebody a baseline export that cannot admit it is one." },
      { kind: "improved", tool: "Create documentation", text: "The restricted-unit appendix is deliberately NOT filtered. On a baseline tenant those units are the baseline's own persona vaults, so they are documented as they stand, scoped administrators included — and the note in the modal says so rather than leaving you to work out why one part of the document is narrowed and the other is not. Documentation is v1.7." },
      { kind: "improved", tool: "Named locations", text: "The overly-broad-range finding now says what to narrow it TO, per range and per address family: /24 for an office and /16 at the very widest for a whole corporate estate; /48 for an IPv6 site and /64 for a single network. A finding that says “narrow the range” and stops leaves the reader the part they came for, and a guess errs wide — which is the same finding again, one build later. It also points out that the prefix belongs to your addressing plan, not to the address you happened to sign in from." },
      { kind: "fixed", tool: "Named locations", text: "An IPv6 finding no longer opens by explaining what a /8 is. The sentence stated the IPv4 and the IPv6 fact together whichever one had fired, so half of it was a number the reader had to work out did not apply to them. Each family now gets its own explanation, and a location holding both still gets both. Named locations is v1.7." },
      { kind: "fixed", tool: "What's new", text: "Every b, i and code tag ever written into this page rendered as literal text. The renderer has escaped the item text since the changelog was added at build 161, so authors have been writing markup that was never going to work — 228 tags across the history, showing up as angle brackets mid-sentence. The tags are gone and the prose is untouched; this file is plain text, which is what it always actually was." },
    ],
  },
  {
    build: 25155, date: "2026-08-19", title: "The block-list check 25152 promised, and the tile tags 25153 forgot",
    items: [
      { kind: "fixed", tool: "Named locations", text: "The untrusted-IP finding was nagging about _Blocked IPs — the exact case 25152 said it suppressed. An underscore is a word character in a JavaScript regular expression, so \\bblock has no boundary to find in _Blocked IPs and the suppression never fired. A leading underscore is the usual way of pinning a list to the top of an alphabetical list in Entra, which makes it the single most likely spelling of the case the suppression exists for — so the check cried wolf about precisely the normal case it was written to stay quiet about. The boundaries are now explicit “not a letter or digit”, which an underscore satisfies, and blocklist as one word is matched too." },
      { kind: "fixed", tool: "Named locations", text: "Same check, opposite direction: \"bad\" is no longer a block-list word. It suppressed the finding for Bad Homburg office — a real place, and a location whose trusted flag somebody may genuinely want to hear about. A check that silently ignores a location because of where it is would be a worse failure than the nagging it was added to prevent. The IPv6 threshold comment said /48 while the code has always used /32; the code is right — a /32 is what an ISP is handed by its RIR, while a site is normally given a /48 — and the comment now says so." },
      { kind: "fixed", tool: "Import", text: "📥 Import was bumped to v2.7 by build 25153 and its home tile said nothing at all. The tile tag is what surfaces a changed tool on the home page, so a tool whose routing had just changed was the one tool nobody would be shown. Tag added, and this entry names the tool so the recency ranking can find it." },
      { kind: "fixed", tool: "Protect exclusions", text: "🔒 Protect exclusions, 👥 Conditional Access groups and 📄 Create documentation all changed behaviour in 25153 — the first two route through the tenant mapping, the third prints it on the restricted-unit pages — and none of the three had its per-tool version moved. A version that does not move is a reviewer being told nothing changed. 🔒 Protect is v1.7, 👥 CA groups v4.2, 📄 Create documentation v1.6." },
      { kind: "improved", tool: "Conditional Access groups", text: "Nothing about the mapping itself changed in this build, and nothing new is written to any tenant — this is 25152 and 25153 finishing the job they claimed to have finished." },
    ],
  },
  {
    build: 25154, date: "2026-08-19", title: "R33 — every tool gets a permanent number",
    items: [
      { kind: "new", tool: "All tools", text: "The roadmap items carry Rnn references so one can be pointed at without quoting its title. The tools went by name and emoji, which drift — tools get renamed, retitled, and once 🇳🇱 R26 lands, translated, at which point every English note about a tool stops being findable. Each tool now carries a permanent T-number, shown in the corner of its tile and in the tool's own header beside the per-tool version. The two sit together because they are opposite kinds of fact and are read together: the number never changes, the version always does." },
      { kind: "new", tool: "All tools", text: "T01–T31 were reconstructed from git, not assigned by preference — the first commit that put each tile in index.html, ordered by commit time, with tools that arrived in one commit ordered as they were written into the page. That makes the order a fact about the repository rather than a judgement, and it puts 🗂 List Policies, 📄 Create documentation, 🔍 Gap analyse and 🗄 Backup at T01–T04: the day this app existed at all." },
      { kind: "improved", tool: "All tools", text: "Never reused — not when a tool is retired, not when it is folded into another, because a recycled number makes every older note about it wrong, which is precisely the failure the number exists to prevent. A new tool takes the next free number (32 next) in the same commit that adds its tile, alongside the changelog entry and the promotion-queue row. The rule is written where the numbers live, in version.js, rather than in a card somebody has to find." },
      { kind: "improved", tool: "All tools", text: "Findable in the ⌨️ command palette: type T07, or just 7, and you land on 📘 MS Learn checks. An exact number match outranks every other kind of match, because a query that is a tool number is not an accident — and the bare digit works because somebody quoting a number out of a support case should not have to remember the prefix. Each tool row in the palette carries its number." },
      { kind: "improved", tool: "All tools", text: "Three things are deliberately not numbered: ❓ Help, 📋 What's new and 🗺 Roadmap. They are the app describing itself rather than tools that read a tenant, report on it or write to it — which is also why they carry no version. They go by name, and it is written down so nobody later closes the gap by numbering them and shifting everything else." },
      { kind: "improved", tool: "Roadmap", text: "R33 moves to Now, live · beta 25154. It was filed under On the horizon; it turned out to need no new machinery at all — a field beside each tool's version, and the discipline written down next to it." },
    ],
  },
  {
    build: 25153, date: "2026-08-19", title: "R28 — a tenant's own groups can go in the persona vaults",
    items: [
      { kind: "new", tool: "Restricted AUs", text: "🏷 Group personas — a per-tenant mapping from a group to the persona vault it belongs in. Everything here routed a group by reading the CA number in its name, which works for the baseline and nothing else: SEC-VIP-Exceptions and Contractors-NoMFA matched no persona, so ⑥ Protect skipped them, ＋ Bulk add never offered them, and break-glass had to be special-cased by name to work at all. Most tenants have groups that predate the baseline, and telling them their naming is wrong is not a feature. Say it once, in 🛡 Restricted AUs, and every tool routes it there afterwards." },
      { kind: "improved", tool: "Restricted AUs", text: "One function decides — CaMap.codeOf: this tenant's mapping first, the CA number second. ⑥ Protect, ＋ Bulk add, the persona chips, 📥 Import, the 🛡 Markdown report and the restricted-unit pages in 📄 Create documentation all go through it, so none of them can hold a different opinion about where a group belongs. The chips and ＋ Bulk add read mapped groups by id, one lookup each, because their scan is deliberately bounded to the CAB-SEC / CAD-SEC family and could never reach a group called Contractors-NoMFA however well it was mapped." },
      { kind: "improved", tool: "Restricted AUs", text: "It does not guess. Matching is exact: the group's object id, or its display name compared case-insensitively. Nothing is inferred from a prefix or a word in the name — a mapping nobody stated is how a group ends up in the wrong vault silently, and a vault is an authorisation boundary, so the cost of a wrong guess is one persona's scoped administrator holding another persona's exclusions. What the tenant states wins over the CA number, because somebody typed it against this group in this tenant, and ⑥ Protect marks such a row mapped here so a group filed somewhere its name does not explain always says why." },
      { kind: "improved", tool: "Restricted AUs", text: "And it does not hide the unmapped. 🔎 Find the unmapped groups resolves the group ids the loaded policies already reference and lists every one that nothing places, with a persona a click away — the tool reads that itself rather than borrowing the ① Check scan, so it works on a tenant where that scan was never run. A group whose id no longer resolves is deliberately left out: that is a dangling reference and ① Check's finding, and listing it here would send somebody to file a group that is gone. ⑥ Protect now says unmapped on the row instead of quietly skipping it." },
      { kind: "improved", tool: "Restricted AUs", text: "Kept with the tenant, not in the code — the browser's own storage keyed on the tenant id (not its name: two customers can share a display name, and a mapping landing in the wrong tenant would file groups into the wrong vaults). Nothing is written to your directory, nothing leaves the machine, and the site goes on storing nothing server-side. The two consequences are stated rather than hidden — it does not follow you to another browser, and a private window keeps it for the session only, which the panel says outright when storage is refused. ⭳ Export / ⭱ Import is the way round both, with replace or merge offered rather than chosen for you; filing a group from the unmapped list records the object id, which survives a rename in Entra as a typed name does not. 🛡 Restricted AUs is v1.7, 📥 Import v2.7." },
      { kind: "improved", tool: "Roadmap", text: "R28 moves to Now, live · beta 25153. It was reverted once, at build 25100, for being built as a stored mapping in each unit's description — the wrong reading of what \"kept with the tenant\" meant. The card now records what the mapping is, the two things it refuses to do, and where it actually lives. R36 is updated too: the per-baseline naming contract it needs now has the tenant half solved, and the same shape to copy." },
    ],
  },
  {
    build: 25152, date: "2026-08-19", title: "R37 — the named locations tool finally says what is wrong with them",
    items: [
      { kind: "new", tool: "Named locations", text: "The tool already resolved which policies use each location, counted the ones reachable only through All trusted locations, and warned at edit time that flipping the trusted flag moves every policy consuming it — and none of it became a finding. Four checks now run over exactly that data: the location list and the policies already in memory, no extra read of your tenant, which is why this went ahead of anything needing new Graph calls. They surface in a panel above the list, as a ⚠ badge on each row, in the per-location report and in the Markdown export — findings ahead of the inventory table, because the findings are why the file was opened." },
      { kind: "new", tool: "Named locations", text: "A dangling reference — a policy naming a location id this tenant no longer has, the same failure ① Check reports for groups and the same cause: something was tidied up while a policy still pointed at it. Entra keeps the stale id, so the condition reads as configured while matching nothing — for an EXCLUDE that means the exclusion silently stopped applying. High while an enforced policy still names it, medium when only disabled ones do, because that one comes back to life the day somebody switches the policy on." },
      { kind: "new", tool: "Named locations", text: "An empty country location matches no sign-in at all, and still reads as configured from every screen: a block scoped to it blocks nobody, an exclusion built on it excludes nobody. A location that includes unknown regions is deliberately not flagged — that one does match something. An overly broad IP range: a /0 is the whole internet and a /8 is 16.7 million addresses, neither of which is an office (for IPv6 the comparable line is a /32 allocation). A trusted location carrying one is raised a level, because every policy using All trusted locations inherits the range without ever naming it." },
      { kind: "new", tool: "Named locations", text: "The untrusted-IP check is the one that had to be careful. The trusted flag only changes behaviour when something actually consumes All trusted locations — so in a tenant where nothing does, the check says nothing at all rather than filling the screen with a preference. And an untrusted location is very often deliberate: where a Block policy names it, or the name says so itself, nothing is raised, because _Blocked IPs is untrusted on purpose and marking it trusted would be the bug. Everywhere else it is low, and the finding text names the deliberate block list as a valid reason to leave it exactly as it is. A check that cries wolf about the normal case is worse than no check." },
      { kind: "improved", tool: "Named locations", text: "The findings panel is not part of the row filter: a dangling reference belongs to no location, so a panel that came and went with the filter would hide the one finding with no row to hide behind. A ⚠ Findings chip narrows the list to the locations that have one, the badge and the panel both open the same per-location report, and the screen and the exported report read from the same computed result so they cannot disagree. The check logic is a pure function of (locations, policies) in locations.js — no DOM, no globals, no reads of its own — testable with node alone. 🌐 Named locations is v1.6." },
      { kind: "improved", tool: "Roadmap", text: "R37 moves to Now, live · beta 25152. The card keeps the open question open rather than quietly deciding it: findings are deliberately NOT in 🔍 Gap analyse, because that tool reads policies and this reads objects — a first non-policy finding there needs its own answer to what a finding is about. There is now an implementation to argue from." },
    ],
  },
  {
    build: 25151, date: "2026-08-19", title: "R35 — the bundled baseline is now the CloudFellows baseline",
    items: [
      { kind: "improved", tool: "Baseline Policies", text: "The baseline bundled here is published as the CloudFellows baseline — R26.6 (v3.x). It was the Limon-IT baseline; the release designation, the 99 policies and every version in them are byte-for-byte what they were yesterday. This is the name it goes by, not a new catalog — a tenant compared against it this morning gets exactly the same answer this afternoon." },
      { kind: "improved", tool: "Baseline Policies", text: "A rename is not one string, so all of them moved from one place. The catalog's label and author are what the tool header, the summary line under it and the Markdown gap report each read, which is why none of the three could be left behind — and the tile, the home overview and the Help section carry the new name too. The code comments that explain why a rule exists were changed as well: 📘 MS Learn's exclusion-group convention refers to the baseline by name, and a comment naming a thing that no longer exists is how the next person is misled." },
      { kind: "improved", tool: "Baseline Policies", text: "Two things deliberately untouched. The catalog id is still limonit — saved state and 📉 Drift watch snapshots key on it, so renaming it would have silently orphaned every comparison stored before today, and an identifier that appears in no interface has no reason to follow a display name. And the CAB-SEC / CAD-SEC group names are the tenant's own objects, not ours to rename: nothing in the catalog, the group templates or the persona routing moved. Display name everywhere, identifiers nowhere. 🧬 Baseline Policies is v1.9." },
      { kind: "improved", tool: "Roadmap", text: "R35 moves to Now, live · beta 25151. The card records what the rename covered and, more usefully, the two identifiers it refused to touch and why — which is the part a future rename will need." },
    ],
  },
  {
    build: 25150, date: "2026-08-19", title: "On a baseline tenant, Backup backs up the baseline — not the tenant",
    items: [
      { kind: "new", tool: "Backup (JSON)", text: "A baseline tenant is where the baseline is built, so a backup taken there is the baseline catalog — and it now behaves like one. The zip is scoped to the persona CAxxx policies, the same rule the 🔍 Gap and 📚 MS Learn checks already apply on these tenants, and everything else that tenant runs for itself is left out. The confirmation opens with a 🧬 warning saying so and how many of its own policies are being skipped, so nobody finds out from the file." },
      { kind: "new", tool: "Backup (JSON)", text: "Dependencies follow the scope, not the selection. The policies are filtered first and the groups, authentication strengths, named locations, authentication contexts and terms of use are read from the survivors — which is the whole safeguard, because a skipped policy that still contributed its groups would put objects in the catalog that only ever existed in one tenant. That zip gets imported into a customer months later, and by then the question “why is this group here?” has no one left to ask." },
      { kind: "improved", tool: "Backup (JSON)", text: "The scope survives the download. A baseline backup is named ConditionalAccess-BASELINE-… rather than -JSON-…, and carries a BackupScope.json naming the tenant, the policy count and how many were deliberately left out. A zip sits in a downloads folder long after the tenant that produced it is out of reach, and “is this the whole tenant or the catalog?” is not a question a folder of policy JSON can answer. 📥 Import skips the file by name — it describes the backup, it is not content in it." },
      { kind: "improved", tool: "Backup (JSON)", text: "The scoping follows the zip, not the tile. 📄 Create documentation's export modal offers the same JSON backup as one of its formats — the identical file, through a different door — and it now goes through the same filter. Which tile somebody happened to open is not a decision about what ends up in a baseline." },
      { kind: "improved", tool: "Backup (JSON)", text: "There is deliberately no override — no checkbox to take everything just this once. The header badge and the Help section both state the behaviour, and a selection that contains no baseline policy at all is refused with the reason instead of quietly producing an empty zip. 🗄 Backup is v1.3." },
    ],
  },
  {
    build: 25149, date: "2026-08-19", title: "Import stops walking past the groups it reuses (R04)",
    items: [
      { kind: "new", tool: "Import", text: "A group this import CREATES gets nesting disabled and a place in its persona vault. A group it REUSES got neither \u2014 and build 25129 only said so, which turned an invisible gap into a visible one without closing it: the panel told you the group was exposed and then sent you to two other tools. Each reusable row now carries a tick for what is genuinely still open on it \u2014 \ud83d\udeab disable nesting, \ud83d\udd12 file it into its persona vault \u2014 and ticking is the whole interface: nothing is pre-ticked. An existing group may hold members and sit somewhere deliberately, so the decision stays with the person who knows the tenant, not with the importer." },
      { kind: "improved", tool: "Import", text: "What CANNOT be done says why, on the row, instead of showing a checkbox that does nothing: role-assignable (convert it in \u2466 Migrate first \u2014 the flag is immutable and forbids both), dynamic (membership is rule-driven), a Microsoft 365 group (it can never go in a restricted unit), already protected, a group two personas share (filing it under one hands that persona's administrator the other's exclusions), or a persona whose vault does not exist yet \u2014 which names the code and points at the \ud83d\udee1 PROTECTION panel above. A disabled control with no explanation is not a safeguard, it is a dead end." },
      { kind: "improved", tool: "Import", text: "The writes run after the policies land, so an import that fails leaves every existing group exactly as it found it \u2014 and if nothing imported, the ticked changes are skipped and the report says they were. Membership is never touched. Both writes are ones the create path already makes and neither is destructive: Entra REFUSES the nesting change when a group already holds nested groups rather than forcing it, and administrative-unit membership can be undone. The one route that is destructive \u2014 recreating a group Entra refuses \u2014 stays in \u2467 Disable nesting behind its own typed confirmation, and converting a role-assignable group stays in \u2466 Migrate. One implementation each." },
      { kind: "fixed", tool: "Import", text: "Nothing is reported as done unless it was checked. Entra can accept a PATCH and quietly ignore an unknown property, so the nesting change is confirmed by reading the value back \u2014 the rule build 284 set for every create path \u2014 and a group whose write was refused is named in the change report as still unprotected, with the route that can still fix it, rather than rounded up to a clean run. The demo exercises the refusal too, so it does not tell a tidier story than a real tenant." },
      { kind: "improved", tool: "Roadmap", text: "R04 \u2014 retire role-assignable groups everywhere \u2014 moves to Now, live \u00b7 beta 25149. What remains is a property of a tenant rather than a gap in the tools: the flag only truly leaves once \u2466 Migrate has been run there, because nothing retires a group this app did not create. \ud83d\udce5 Import is v2.6, and the queue's production build is reconciled to 286." },
    ],
  },
  {
    build: 25148, date: "2026-08-19", title: "Roadmap R37 — the named locations tool reports what it already knows",
    items: [
      { kind: "new", tool: "Roadmap", text: "R37 — 🌐 Named locations resolves which policies use each location, counts the ones reachable only through All trusted locations, and warns at edit time that flipping the trusted flag moves every policy consuming it. None of that becomes a finding: it reaches no report, no export beyond the location list, and nothing in 🔍 Gap analyse, so a misconfigured location is visible only to somebody who opens that one screen and reads the row. The card records this as a REPORTING gap rather than a reading one — the data is already computed, which is why it goes ahead of anything needing new Graph calls." },
      { kind: "new", tool: "Roadmap", text: "It names four checks — a dangling location reference (the same failure ① Check reports for groups), an empty country location that matches nothing while still reading as configured, an overly broad IP range, and an untrusted IP location. The last one carries the warning: the trusted flag only changes behaviour when something consumes All trusted locations, so the check stays silent where nothing does, and a deliberate block list is untrusted on purpose and must be named as a valid reason to dismiss rather than nagged about. A check that cries wolf about the normal case is worse than no check. The open question is left open in writing — whether findings about OBJECTS belong in a tool that reads POLICIES." },
    ],
  },
  {
    build: 25147, date: "2026-08-19", title: "The error code knows which control stopped the sign-in",
    items: [
      { kind: "improved", tool: "Sign-in failures", text: "Interrupt attribution is narrowed by what the error code can actually demand. First real-tenant record: a 50097 (device authentication required) listed both the MFA policy and the sign-in-frequency policy, and the honest answer was only one of them — neither has a device control, but enforcing sign-in frequency in a browser means authenticating the DEVICE to read the session's auth timestamp, and on an unmanaged machine without a PRT that round-trip is the interrupt. Now the MFA-family codes (50074, 50076, 50072, 50079, 500121) attach to the applied policies carrying an MFA or authentication-strength control, 50097 to compliant/joined-device or sign-in-frequency controls, and 50158 to terms of use. When no applied control matches the code — terms-of-use agreements can surface under their own display name — attribution falls back to every control-bearing applied policy rather than dropping the record." },
    ],
  },
  {
    build: 25146, date: "2026-08-19", title: "A release the home page does not announce did not happen",
    items: [
      { kind: "fixed", tool: "Sign-in failures", text: "Build 25145 shipped the interrupt capture without the tile's UPDATED tag — and the tag is not decoration: it is what exempts a tile from the home-page collapse and lifts it to the top, so the change was invisible behind “Show 7 more” unless you already knew to expand. The tag is on, and the tile now says the tool covers interrupted sign-ins as well as failed ones." },
    ],
  },
  {
    build: 25145, date: "2026-08-19", title: "Interrupted is not a failure, which is exactly how it hid",
    items: [
      { kind: "improved", tool: "Sign-in failures", text: "Enforced mode also gathers the sign-ins Conditional Access INTERRUPTED — the abandoned MFA prompt, MFA enrolment, device authentication, terms of use. These never showed, and could not have: Graph's conditionalAccessStatus has no 'interrupted' value, so a policy stopping a sign-in mid-flow is logged as CA 'success' with only an interrupt error code (50074, 50076, 50072, 50079, 50097, 50158, 500121) to tell the tale — the failure filter was blind to them by design. A second server-filtered fetch on those codes is deduped into the failures, and each interrupt is attributed to the applied policies that actually imposed a control — an interrupt with no such policy (per-user MFA, security defaults) is not CA's doing and stays out. On screen: an amber interrupted badge per sign-in, Blocked / Interrupted filter chips, interrupt counts in the header, the per-policy table and the Markdown report, and 'interrupted' in the CSV's result column." },
    ],
  },
  {
    build: 25144, date: "2026-08-19", title: "A count you cannot click is a claim, not an answer",
    items: [
      { kind: "improved", tool: "Licence gap", text: "Promotion item 61 — the card said “1 to license” but the pop-out gave no way to tell WHICH one: fifty-two rows, buckets only readable from scattered tags. The breakdown chips are now clickable and open the pop-out pre-filtered to exactly that bucket; inside, a Category column names each row’s bucket and filter buttons (All / to license / disabled / no licences / shared-resource / likely) carry the same counts as the card — one shared classifier decides the bucket for both, so the numbers cannot disagree. The not-classifiable pill now says outright that those identities are not rows in the list (no member-user record), which previously read as rows gone missing." },
    ],
  },
  {
    build: 25143, date: "2026-08-19", title: "A role held through a group is people, not one opaque id",
    items: [
      { kind: "fixed", tool: "Licence gap", text: "Promotion item 61 — follow-up from the office365itpros comparison: /directoryRoles/members returns DIRECT assignments, which are not all users. A role held through a role-assignable group arrived as the group object — one opaque id that matched no member user, so the people holding the role that way were silently missing from the targeting of role-scoped policies (a gap the compared script shares). Group-typed role members are now expanded to their transitive users, service principals holding a role are ignored on purpose (they hold no user licences and previously counted as unclassifiable identities), and a failed group expansion marks only that role’s count approximate rather than poisoning the run." },
    ],
  },
  {
    build: 25142, date: "2026-08-18", title: "Compared against another calculator, and took its one good idea",
    items: [
      { kind: "improved", tool: "Licence gap", text: "Promotion item 61 — verified against office365itpros’ Get-UnlicensedEntraP1Users.PS1 (Tony Redmond, Aug 2026). Adopted its one insight we lacked: an enabled account holding NO licences of any kind is usually a service account or a sync artifact that never consumes Microsoft services — those gap users now get their own ‘no licences at all — service account?’ chip, a tag in the pop-out and a label in the export, so the to-license count stops being inflated by accounts nobody would buy for. The advice stays a decision, not a default: exclude them deliberately or license them deliberately — unlike the script, which silently drops every unlicensed account from the obligation." },
      { kind: "improved", tool: "Licence gap", text: "The differences NOT adopted, for the record: the script ignores report-only policies (they evaluate everyone in scope, and Microsoft’s own usage metric counts those evaluations), never subtracts exclusions from scoped policies, counts suspended/expired subscriptions as owned seats, judges per-user licensing on assignedPlans (the exact grace-period mismatch build 25141 fixed), and covers P1 only. Where the two calculators disagree on a tenant, those five points are why." },
    ],
  },
  {
    build: 25141, date: "2026-08-18", title: "Two numbers called themselves the gap, and both were right",
    items: [
      { kind: "fixed", tool: "Licence gap", text: "Promotion item 61 — on a real tenant the tile said 80 short while the named list said 47, and both were correct by their own definition: the tile counts targeted minus seats OWNED (live subscriptions only), while the list judged users by assignedPlans — which keeps a plan in GRACE after its subscription is suspended or expires, so dozens of users read as licensed by seats that are no longer owned. There is now one definition: each user’s p1/p2 comes from assignedLicenses matched against the SAME live SKU set the seat totals count, with per-user disabledPlans respected. Users whose only P1/P2 is a grace plan are IN the gap, counted in their own chip and labelled ‘in grace — seat no longer owned’ in the pop-out and the export — which is also the actionable insight: their licence disappears the day the grace period ends." },
      { kind: "improved", tool: "Licence gap", text: "Targeted identities with no member-user record — guests reached through an included group, or members beyond the user-read cap — were silently dropped from the named list, quietly widening the same tile-versus-list disagreement. They are now counted and shown as ‘not classifiable’, on the card and in the export. When the SKU read fails entirely, the per-user check falls back to assignedPlans and the result already says the gap cannot be computed against seats." },
    ],
  },
  {
    build: 25140, date: "2026-08-18", title: "One admin group was an assumption about how tenants are organised",
    items: [
      { kind: "improved", tool: "Licence gap", text: "Promotion item 61 — admin accounts rarely live in exactly one group: a tenant has its persona group, a break-glass group, sometimes a per-tier split. The exclusion now takes SEVERAL groups, picked one after another from the same auto-fill field — each shown as its own chip with its own ✕, so one group can be removed without losing the rest. The union of their transitive members is excluded through the same single merge point as before, which is what keeps the obligation, the per-policy sizes, the Gap column and both named lists incapable of disagreeing. The result and the export name every group; the intersect-with-members and capped-read honesty rules apply per group." },
    ],
  },
  {
    build: 25139, date: "2026-08-18", title: "Admin accounts are people who already have a licence",
    items: [
      { kind: "new", tool: "Licence gap", text: "Promotion item 61 — Microsoft’s licensing FAQ counts one employee with several internal accounts as ONE licence, so the adm- accounts sitting in every gap list are noise the moment their owners are licensed. The toolbar gains an optional ‘exclude an admin-accounts group’ picker: it auto-fills with the groups the loaded CA policies already reference (that is where an admin persona group usually lives — works in demo mode too) and searches the directory live from two typed characters. The group’s transitive user members drop out of every count, the per-policy sizes and Gap column, and both named lists." },
      { kind: "improved", tool: "Licence gap", text: "The exclusion is honest about its edges: the member set is intersected with the member-user list where that list is complete, so guests or out-of-scope objects inside the group cannot undercount the obligation; a capped member read marks the counts approximate; and the result and the Markdown export both state the exclusion out loud with its assumption — every member of that group maps to an already-licensed owner — and the instruction to document the mapping. Changing or clearing the group re-applies instantly from the kept run, nothing is re-read, and a mailbox-type check already done survives." },
    ],
  },
  {
    build: 25138, date: "2026-08-18", title: "The mailbox check reads the refusal, not just the answer",
    items: [
      { kind: "fixed", tool: "Licence gap", text: "Promotion item 61 — 🏷 Check mailbox types came back ‘not readable’ for every account on a real tenant, including an actual shared mailbox. Cause: Graph’s documented delegated permission is not enough in practice — a delegated token can only read ANOTHER mailbox’s settings when the signed-in person holds rights on that mailbox, so the direct userPurpose read is denied almost everywhere a SPA runs. The check now reads the refusal itself: gap users are unlicensed by definition, and a regular unlicensed user has NO mailbox — so ‘access denied’ proves a mailbox EXISTS without a licence, which is almost always shared, room or equipment. Those accounts are labelled ‘unlicensed mailbox — likely shared/resource’ with a verify-in-Exchange note, counted in their own pill, and exported as such; ‘mailbox not enabled / not found’ confirms a plain unlicensed account (‘no mailbox — regular account’). A direct read that does succeed (own mailbox, delegate rights) still returns the exact type. Only a genuinely unclassifiable error stays ‘not readable’." },
      { kind: "improved", tool: "Licence gap", text: "The check button says what a click will do before it is clicked: ‘Check mailbox types (N)’ counts the distinct gap users it will read, says ‘N of M’ when the 600 cap trims the list, and live progress (‘Checking 40 of 120…’) runs on the button during the \ read. Under the hood, batch responses now carry the Graph error code and status alongside the message — additive, no other consumer changes — because ‘Access is denied’ versus ‘mailbox not enabled’ is exactly the distinction the classification needs." },
    ],
  },
  {
    build: 25137, date: "2026-08-18", title: "A long list is not a decision — the gap now sorts itself into actions",
    items: [
      { kind: "improved", tool: "Licence gap", text: "Promotion item 61 — the named gap list moved out of the card into a searchable pop-out: a large tenant makes it hundreds of rows, and a card that long buries everything after it. The card now shows the decision breakdown instead — how many enabled real users to license, how many disabled accounts to clean up, and (after the mailbox check) how many shared/resource accounts should never have been in scope — with 👥 View all opening the dialog, filterable by name or UPN. The full list stays in the Markdown export either way." },
      { kind: "improved", tool: "Licence gap", text: "The per-policy table gains a Gap column next to Users in scope: how many users THIS policy targets without the licence it needs assigned — a P2 gap for a risk policy, P1 otherwise. Per-policy gaps overlap like the scope counts do (the obligation stays the union above), but the column shows at a glance WHICH policy drags unlicensed users in — an admin-scoped policy with gap 0 next to an All-users policy with gap 4 is the whole story in one row. A gap that cannot be computed (user list not read) renders as — rather than 0." },
      { kind: "new", tool: "Licence gap", text: "🏷 Check mailbox types — shared, room and equipment mailbox accounts are never licensed and should be disabled, but nothing on the user object says which account is which. The check reads mailboxSettings.userPurpose for the GAP users only (never the tenant; capped at 600, sent in $batch chunks) behind MailboxSettings.Read asked once on the click, labels the resource accounts “never licensed — disable or exclude it” on screen and in the export, and reports an unreadable mailbox as ‘not readable’ rather than silently counting it as a user. A new run invalidates the check." },
    ],
  },
  {
    build: 25136, date: "2026-08-18", title: "A gap you cannot name is a gap you cannot fix",
    items: [
      { kind: "improved", tool: "Licence gap", text: "Promotion item 61 — “2 users short” is not actionable until you know which two. The member users are now read with their assigned service plans, and every targeted user WITHOUT a P1 licence assigned (or P2, for risk-based policies) is named — UPN, display name, account state — on screen and in the Markdown export. Disabled accounts sort last and are labelled cleanup candidates, not purchases. The list is deliberately a different number from the tile: the tile counts targeted minus seats OWNED (what must be bought), the list counts targeted without a licence ASSIGNED (what can be fixed today), and the unassigned-seat count bridges the two — assigning is free, buying is not." },
      { kind: "improved", tool: "Licence gap", text: "The P2 half no longer disappears when the tenant has no risk-based policies — it now says so explicitly: no active risk policy means no P2 obligation today, owned P2 seats are named as not required by Conditional Access, and any DISABLED risk policy is called out as the obligation it becomes the day it is switched on. Reading the user list also makes the P1 union exact where it was arithmetic before." },
      { kind: "improved", tool: "Licence gap", text: "The honesty rules extend to the new read: a capped user read (20 pages, ~20k members) marks the named lists partial instead of pretending to be the whole tenant, and a failed user read reports “counted but not named”, never a clean empty list. Licences in grace period (capabilityStatus Warning) still count as assigned, and a P2 plan satisfies the P1 obligation." },
    ],
  },
  {
    build: 25135, date: "2026-08-18", title: "The licence number Microsoft warns about is not the one the blade shows you",
    items: [
      { kind: "new", tool: "Licence gap", text: "Promotion item 61 — Microsoft has started showing a “Licensing overage” warning on the Conditional Access page, and links it to the licence usage blade — which counts EVALUATED users, the ones who happened to trigger a policy last month. The obligation is on TARGETED users: every user a CA policy is scoped to needs Entra ID P1, and every user targeted by a risk-based policy needs P2, whether they signed in or not. A blade showing “2 of 25, fine” can sit on a tenant targeting all 121 of its users. 🎫 Licence gap (BETA) computes the targeted number — All-users minus resolvable exclusions, or the union of included users, transitive group members (nesting counts) and directory-role holders minus exclusions — takes the UNION across policies (one user under five policies needs one licence, never five) and compares it with the seats the tenant owns, matched on the AAD_PREMIUM / AAD_PREMIUM_P2 service plans so bundles count and suspended subscriptions do not. After Rudy Mens’ Get-EntraLicenseGap.ps1 (lazyadmin.nl)." },
      { kind: "new", tool: "Licence gap", text: "The result explains what you are looking at and what to do about it: why the gap exists (an All-users baseline — the recommended practice — sweeps in disabled accounts, stale synced users, service accounts and shared mailboxes the blade never shows, and the tenant’s own disabled-user count is named), and the ways to close it with their trade-offs — clean up and exclude before buying, map admin accounts to their owners (the counts are identities; Microsoft’s FAQ licenses people), narrow the targeting only as a deliberate decision because everyone outside a licensed-users group goes unprotected, Security defaults for small tenants (cannot coexist with CA), and buying what remains." },
      { kind: "new", tool: "Licence gap", text: "The numbers refuse to overstate their own precision: an unreadable or over-cap group, or an unreadable role, marks the count ≈ approximate instead of exact; a failed SKU read is “not read”, never zero seats; an unactivated directory role’s 404 counts as its true zero. Report-only policies count (they evaluate everyone in scope), disabled policies do not — but a disabled risk-based policy is named as the P2 obligation it becomes the day it is switched on. Guests are deliberately not counted; guest licensing is a different conversation. Reads only, covered entirely by the two baseline scopes — no extra consent, and it works in demo mode." },
    ],
  },
  {
    build: 25134, date: "2026-08-17", title: "Roadmap R04 was describing a tenant nobody has had since production 254",
    items: [
      { kind: "fixed", tool: "Roadmap", text: "R04\u2019s \"Still to do\" list had gone stale item by item and ended on a flat untruth: \"Production keeps creating role-assignable groups until this lands there.\" Production dropped the role-assignable checkbox in build 254, and the last panels describing it went in 284 \u2014 so the card was telling a reader that the thing it exists to retire was still being created for them. The rest of the list was no better: the bundled group templates and both baseline catalogs stopped asking for the flag, the MS Learn and CIS checks and the documentation exports never mention it, Group Analyzer only REPORTS it on a group it finds (which is the point of a group analyzer, not a leftover expectation), and \ud83d\udce5 Import already files the groups it creates into their persona vault." },
      { kind: "improved", tool: "Roadmap", text: "What is actually left is now what the card says: a group the import REUSES is left exactly as it is \u2014 the preflight added in build 285 says what it inherits, but filing it into its vault and disabling its nesting are still separate steps in \ud83d\udd12 Protect exclusions and \u2467 Disable nesting \u2014 and the flag only truly leaves a tenant once \u2466 Migrate has been run there, because nothing retires a group this app did not create. Roadmap prose is documentation, so it is not queued for promotion: it travels with the next port of index.html." },
    ],
  },
  {
    build: 25133, date: "2026-08-17", title: "Items 59 and 60 reached production (285)",
    items: [
      { kind: "improved", tool: "All tools", text: "Queue items 59 (\ud83d\udce5 Import finds the role-assignable groups a file would build on, and spells out what a reused group inherits \u2014 R04) and 60 (\u2466 Migrate survives navigating away and verifies the old group is gone, \ud83e\uddf9 Archived groups gains a safe select all, and five delete flows keep the scroll position) are live in production build 285. Removed from the queue; the numbers are retired rather than reused. Roadmap card R04 records the Import preflight as beta 25128 \u00b7 production 285, \ud83d\udc65 CA groups is v4.1 and \ud83d\udce5 Import v2.5 on both channels. Only the two beta-only tools remain queued, and neither can move without its tool." },
    ],
  },
  {
    build: 25132, date: "2026-08-17", title: "Migrate removes the old group from every policy, and proves it",
    items: [
      { kind: "fixed", tool: "CA groups", text: "\u2466 Migrate repointed policies using the reference list from the SCAN, so a policy edited since — by somebody else, or by an earlier group in the same run — was missed. That is not cosmetic: the old group stays assigned, and when the archive is tidied up later the policy is left naming an object id the directory no longer has. That is exactly what a dangling reference in \u2460 Check is, and how a tidy-up turns into a policy pointing at nothing. References are now re-read from the live policies at the moment of the repoint, and any found beyond what the scan knew about are reported." },
      { kind: "new", tool: "CA groups", text: "The removal is then VERIFIED by reading the policies back. Entra keeps a group id in a policy after the group is gone, so a removal that quietly did not take is invisible until the archive is deleted. If the old group is still referenced the run names the policies and warns not to delete the archived group yet; if the verification itself fails it says so rather than reporting a clean migration. Nothing here is reported as done unless it was checked." },
    ],
  },
  {
    build: 25131, date: "2026-08-17", title: "Select all in Archived groups, and it will not tick the dangerous ones",
    items: [
      { kind: "new", tool: "CA groups", text: "\ud83e\uddf9 Archived groups gains select all / deselect all. A tenant that has been through a few recreates can hold ninety of them, and ticking those one at a time is not a review, it is an endurance test." },
      { kind: "improved", tool: "CA groups", text: "Select all ticks only what is SAFE to delete: a group still referenced by a policy is never included, because one careless click across a list that long is exactly how a policy ends up pointing at nothing. Those rows stay individually tickable on purpose, and the button says how many it will take — \"Select all 91 safe\" — rather than implying it takes everything. Deselect all does clear everything, including a referenced row ticked by hand, because \"clear it\" should mean what it says. A live count shows how many of the total are ticked and how many are being deliberately left out." },
      { kind: "improved", tool: "CA groups", text: "The toolbar updates without rebuilding the table. A full re-render on every tick would have thrown away the scroll position inside the modal — the same annoyance fixed for the delete lists one build earlier, and it would have been introduced here in the act of fixing it there. The typed DELETE confirmation and the tick count now gate the button from one place, so a bulk toggle can no longer leave it stale." },
    ],
  },
  {
    build: 25130, date: "2026-08-17", title: "A migration you navigate away from is still visible, and deleting keeps your place",
    items: [
      { kind: "fixed", tool: "CA groups", text: "\u2466 Migrate's progress log and bar were bound to the panel's two elements once, at the start of the run. Leaving the tool and coming back re-renders that panel, which throws those elements away \u2014 so the migration carried on writing into nodes no longer on the page, and you returned to an empty panel with no way to tell whether anything was still happening. That matters more here than in most places: the recreate renames the original group ASIDE before building its replacement, so a run that stopped halfway leaves groups sitting under an archive name. Progress now lives with the run and every write re-finds its element, so the panel can be destroyed and rebuilt as often as it likes." },
      { kind: "new", tool: "All tools", text: "A badge in the corner shows \"\u2466 Migrating 3/12\" from any screen while a migration is in flight, with a progress bar, and takes you back to the panel in one click. Closing the tab mid-run asks for confirmation \u2014 it can leave a group renamed aside with its replacement half-built \u2014 and \u27f3 Rescan now refuses while a run is going rather than quietly discarding it." },
      { kind: "fixed", tool: "All tools", text: "Deleting from a list no longer jumps back to the top. Named locations, authentication contexts, authentication strengths, terms of use and administrative units all re-render the whole panel after a delete, which reset the scroll \u2014 so clearing several meant scrolling back down after every one. The position is kept across the re-render, and the browser clamps it when the list got shorter, which is the right answer for deleting the last row." },
    ],
  },
  {
    build: 25129, date: "2026-08-17", title: "Importing into a tenant that partly has the groups says what it inherits",
    items: [
      { kind: "new", tool: "Import", text: "A tenant that already has some of a file's groups is the normal case, and the two halves are treated very differently. Groups that exist are REUSED \u2014 policies bind to them, nothing is duplicated, nothing about them changes \u2014 while groups that are created get nesting disabled and get filed into their persona vault. Placement deliberately skips an existing group, because it may hold members and sit somewhere on purpose. All defensible; all previously invisible, because a reused group appeared in the report as a bare name. Its nesting, its protection and whether it even matched the shape the file expects were unstated, and silence there reads as \"fine\"." },
      { kind: "new", tool: "Import", text: "The preflight now lists every group that will be reused with what is actually inherited: nesting disabled, allowed, or NOT REPORTED by this tenant (which is not the same as allowed \u2014 a plain read does not return the property); already in a restricted unit, or unprotected with the note that the import will not file an existing group into a vault; and a Microsoft 365 group, which can never go in one." },
      { kind: "new", tool: "Import", text: "It also catches a SHAPE MISMATCH nothing checked before: the file expects a dynamic group with a membership rule and the tenant has an assigned group of that name, so the rule is never applied and the group keeps whatever members it has \u2014 or the reverse, where the file expects assigned and the tenant's dynamic rule goes on deciding the membership. Both would have imported cleanly and quietly. No extra requests for any of it: the same batch that finds role-assignable groups now selects the other fields, and protection comes from one tenant-wide read." },
    ],
  },
  {
    build: 25128, date: "2026-08-17", title: "Import finds the role-assignable groups a file would build on (R04)",
    items: [
      { kind: "new", tool: "Import", text: "R04 \u2014 a baseline exported from a tenant that still used the role-assignable flag brings those groups with it, and importing on top of them is not neutral. The flag is immutable, it forbids controlling nesting, and it cannot be combined with a restricted management administrative unit \u2014 a group carrying both has nobody who can change its members. So the policies would import cleanly, land on groups the baseline has deliberately moved away from, and the \ud83d\udee1 protection step would silently skip exactly those. The preflight now reads the groups THIS FILE brings, one batch, and names any that already exist here as role-assignable." },
      { kind: "improved", tool: "Import", text: "It does not do the conversion itself, and says why. Converting means recreating the group \u2014 rename the original aside, create a plain security group with nesting disabled, copy the members, repoint every referencing policy, then place it in the restricted unit \u2014 which already exists in \u2466 Migrate behind a typed confirmation, with its own report and the archived original as the rollback. A second copy of a destructive operation is how the two drift apart, so this hands over instead. Importing now and converting later stays a choice; the report lists them as unprotected." },
      { kind: "improved", tool: "Import", text: "A failed read is reported as \"could not check\", never as clean \u2014 the same rule the restricted-AU preflight follows. Finding none renders nothing rather than an empty panel, and the panel sits ABOVE \ud83d\udee1 PROTECTION because it decides whether protection can work at all." },
    ],
  },
  {
    build: 25127, date: "2026-08-17", title: "Promoting is four steps, and the queue now says so",
    items: [
      { kind: "improved", tool: "All tools", text: "The eight cards that drifted in 25126 drifted because the routine was written down as one step \u2014 remove the row, bump the production build \u2014 when it is four. The promotion queue's header rules and the rendered \ud83d\udea6 Waiting for production section now both spell them out: remove the row and bump productionBuild; set the roadmap card on MAIN to live \u00b7 build NNN; set the SAME card on beta to live \u00b7 beta NNNNN \u00b7 production NNN; add the changelog entry on both channels." },
      { kind: "improved", tool: "All tools", text: "It also records WHICH step gets missed and why, because that is the part a rule cannot enforce: the third, since the port is finished and working by then, and each channel carries its own index.html so promoting only ever touches main's roadmap. And it states how to read the symptom \u2014 a shipped card saying \"live \u00b7 beta NNNNN\" with no production clause is either a tool that genuinely has not been promoted, or that step being skipped." },
    ],
  },
  {
    build: 25126, date: "2026-08-17", title: "Eight roadmap cards still called themselves beta-only after reaching production",
    items: [
      { kind: "fixed", tool: "Roadmap", text: "R27 read \"live \u00b7 beta 25115\" on the beta channel while being in production since build 283 \u2014 so the roadmap said beta-only and the promotion queue, correctly, showed no gap. The two disagreed because each channel carries its own roadmap: promoting an item updates main's copy of the card, and nothing updated beta's. R07, R08, R09, R10, R29, R30 and R31 had drifted the same way. All eight now name the production build they reached, in the form R11 and R14 already used." },
      { kind: "improved", tool: "Roadmap", text: "The wording is consistent too: four of them said \"live \u00b7 build 250xx\", using \"build\" for a five-digit beta number, which reads like a production release to anybody who does not know the two series apart. Every shipped card now reads \"live \u00b7 beta NNNNN \u00b7 production NNN\", or beta alone when the tool genuinely has not been promoted \u2014 R05, whose tool is still beta-only, correctly says beta alone." },
    ],
  },
  {
    build: 25125, date: "2026-08-17", title: "Roadmap R35 and R36 — the baseline gets a new name and a second one gets equal standing",
    items: [
      { kind: "new", tool: "Roadmap", text: "R35 \u2014 the bundled baseline is renamed from Limon-IT baseline \u2014 R26.6 (v3.x) to CloudFellows baseline \u2014 R26.6 (v3.x). The card records that a rename is not one string: it appears in the tool header, the catalog label and line, the Help section, and the documentation and Markdown exports that stamp which baseline a tenant was measured against. It also records the two things it must NOT touch \u2014 the catalog id, which saved state and Drift watch snapshots key on, and the CAB-SEC / CAD-SEC group names, which are the tenant's objects and not ours to rename. Display name everywhere, identifiers nowhere." },
      { kind: "new", tool: "Roadmap", text: "R36 \u2014 the Joey Verlinden baseline becomes a first-class baseline instead of comparison-only. Group checks, group creation, persona checks and restricted-AU creation all stop at the bundled catalog today; the plan is that picking a baseline changes what every downstream tool works against. Plus fetching the latest release from his repository rather than shipping a transcription \u2014 the catalog here is a hand-checked snapshot pinned at commit 38469a4, accurate the day it was written and stale the day he pushes." },
      { kind: "new", tool: "Roadmap", text: "R36 names the three things that make it more than plumbing, so it is not picked up as a small job. His exclusion groups are named after the policy rather than by CA number, and every routing decision in Protect, Bulk add and the RMAU baseline reads a CA number out of a group name \u2014 the same gap R28 opens for a tenant's own groups. His personas differ and do not map onto our CA ranges at all, so the persona vaults are per-baseline rather than a rename of ours. And a live fetch is a trust boundary: unauthenticated GitHub is rate-limited and a release can be malformed, so the bundled snapshot stays as the fallback and the tool has to say which of the two it used rather than failing quietly to the old one." },
    ],
  },
  {
    build: 25124, date: "2026-08-17", title: "Items 56-58 reached production (284)",
    items: [
      { kind: "improved", tool: "All tools", text: "Queue items 56 (policy ID on the expanded card), 57 (every create path disables group nesting, and says whether it took) and 58 (the create panels describe what they actually create) are live in production build 284. Removed from the queue; the numbers are retired rather than reused. Only the two beta-only tools remain queued, and neither can move without its tool." },
    ],
  },
  {
    build: 25123, date: "2026-08-17", title: "The create panels stopped describing a group they no longer make",
    items: [
      { kind: "fixed", tool: "CA groups", text: "Four places still told you that groups are created as role-assignable security groups, that membership can then only be changed by a Privileged Role Administrator, and that creation requires that role — none of which has been true since build 25026, when role-assignable creation was retired. The Assign wizard footnote, the batch-create panel, its per-row label and the scope table now describe what actually happens: a plain security group with nesting disabled, protected by a restricted administrative unit if you want membership out of reach, with 🔒 Protect as the route." },
      { kind: "fixed", tool: "CA groups", text: "The Help entry still described ↻ Recreate role-assignable, an action removed in 3.3, and framed a non-role-assignable group as the problem. It is the other way round: the flag is retired, so a plain group is correct and a role-assignable one is what gets flagged, with ⑦ Migrate as the way out. Documentation that describes a button nobody can find is worse than none — it sends somebody looking." },
    ],
  },
  {
    build: 25122, date: "2026-08-17", title: "Say that nesting was disabled, and say what \"assigned\" meant",
    items: [
      { kind: "fixed", tool: "CA groups", text: "25121 made every create disable group nesting, and then said nothing about it — so a security setting that WAS applied looked identical to one that was not, and a create where it failed looked like a clean success. The ② Create result line and the ① Create missing groups list now report the outcome per group: 🚫 nesting disabled, or ⚠ nesting could NOT be disabled with the reason and a pointer to ⑧ Disable nesting. The panel also says up front that a group is created with nesting disabled, and names the extra consent, so it is expected rather than discovered." },
      { kind: "fixed", tool: "CA groups", text: "\"✓ created testGroupsMM — assigned\" read as assigned TO something. It was the membership type — the radio button above — so it now says \"assigned membership (you add the members)\" or \"dynamic membership\". A reused group says \"reused, and left as it is\", including its nesting setting: an existing group is not silently reconfigured." },
    ],
  },
  {
    build: 25121, date: "2026-08-17", title: "Every group this tool creates has nesting disabled",
    items: [
      { kind: "fixed", tool: "CA groups", text: "disableNesting was set by exactly two of the ten create paths — ⑦ Migrate and the nesting recreate. ① Create missing groups, 👥 Assign groups or roles, 📥 Import, create-by-name and the Restricted AUs baseline all created groups with nesting ALLOWED, and none of the 100 group templates set it either. So the one moment the property reliably takes — creation — was the moment every ordinary create skipped, and fixing it afterwards meant the destructive recreate: archiving a group that policies already reference. Every create path now asks for it." },
      { kind: "improved", tool: "CA groups", text: "It is requested twice and then verified. The property goes in the create body AND is confirmed by a PATCH afterwards, because the field reports say it only takes at creation while Microsoft documents it as patchable with Group-NestingSupport.ReadWrite.All — doing both means whichever is true in this tenant, the group ends up right. A plain GET never returns the property, so it is read back by name; \"absent\" is ambiguous and is not read as success." },
      { kind: "improved", tool: "CA groups", text: "Nothing here is allowed to cost you the group. A tenant that rejects the property on create has the create retried without it — but only when the error actually names that field, so an unrelated validation error still fails loudly instead of being swallowed. A group whose nesting could not be set comes back marked nesting still allowed, with the reason, rather than reported as done; the ⑧ Disable nesting step can then finish it. Dynamic groups (members are rule-driven, and only users and devices may be members) and role-assignable ones (Entra already refuses group-in-group) are skipped as redundant." },
    ],
  },
  {
    build: 25120, date: "2026-08-17", title: "The policy ID survives opening the card",
    items: [
      { kind: "fixed", tool: "List Policies", text: "The compact card showed the policy ID and the expanded one did not, so opening a policy to look at it properly took away the one string that identifies it — on the card that gets exported, screenshotted and pasted into a ticket. Two policies can share a name, a version and a persona; the portal is reached by id. It now sits in the footer of both, on the exported card as well, and one click selects the whole GUID because the reason to read an id is to paste it somewhere." },
      { kind: "fixed", tool: "List Policies", text: "While adding it: five attributes were built from the policy id without escaping it — data-card, data-png, data-open and two checkboxes. A policy id is a GUID from Graph, so this was defence in depth rather than a live hole, but an attribute built from data is either escaped or it is not, and \"it happens to be a GUID today\" is not a rule. Found by the test written for the new footer, not by reading." },
    ],
  },
  {
    build: 25119, date: "2026-08-17", title: "Reconcile production 283",
    items: [
      { kind: "improved", tool: "All tools", text: "Queue items 53 (restricted-unit documentation pages), 54 (persona group suggestions carry the protection check) and 55 (the baseline report stops answering a question it never asked) are live in production build 283 — verified against main file by file, not taken from the commit message. Removed from the queue and productionBuild moved to v1.0.283; the numbers are retired rather than reused. Only the two beta-only tools remain queued, and neither can move without its tool. A queue that still lists what has shipped is worse than no queue, because promoting from it re-applies live changes." },
    ],
  },
  {
    build: 25118, date: "2026-08-17", title: "A column that was never read, and a link that went nowhere",
    items: [
      { kind: "fixed", tool: "Restricted AUs", text: "The persona baseline report printed a Scoped admin column it never populated. Scoped administrators were only known for units the tool created in that same run; for a unit that already existed there was no record, so the cell printed an em dash — and the footnote about a vault nobody can open turned that silence into a finding. A tenant with four Groups Administrators scoped to its break-glass unit was documented as having none. The report never called scopedRoleMembers at all. The column is gone rather than half-filled, and the report now states what it covers: whether each persona's unit exists and is restricted, nothing more. A grant made while creating a unit is still reported, on the row it belongs to." },
      { kind: "improved", tool: "Restricted AUs", text: "The same report now says outright that a restricted unit outside the persona baseline is not listed. It checks the baseline names against the tenant, so a unit the tenant has under any other name could never appear — which is how a unit holding a frozen group stayed invisible in a report that looked complete. For scoped administrators, protected groups and policy dependencies it points at 🛡 Restricted AUs and at 📄 Create documentation, both of which read the tenant rather than a name list." },
      { kind: "fixed", tool: "All tools", text: "📖 Read the setup manual on roadmap card R14 did nothing when clicked, and the 🔒 Security & risk links shared the fault. Each was bound once at script load, but the roadmap cards these links sit on are moved into 🗄 Shipped as they age, so the binding did not reliably reach the anchor the reader clicks. The handler is now delegated on the document, and every one of these anchors carries a real file path instead of href=\"#\" — so even with the script broken the link reaches the document rather than jumping to the top of the page." },
    ],
  },
  {
    build: 25117, date: "2026-08-17", title: "A group that cannot go in says so, instead of being offered",
    items: [
      { kind: "fixed", tool: "Restricted AUs", text: "The persona chips were built from the group NAMES the baseline knows about, so they offered two things they should not: groups this tenant does not have, and groups it has that cannot be protected. Clicking a role-assignable one produced exactly the frozen group — editable by nobody — that this tool exists to prevent. The chips are now backed by the same bounded scan ＋ Bulk add runs: what can be added is a click, and what cannot is listed with the reason." },
      { kind: "improved", tool: "Restricted AUs", text: "There is now ONE verdict function behind both the bulk panel and the chips. It was duplicated logic in two places, which would have disagreed the first time either was corrected — and the reasons are ordered deliberately: already a member, then Microsoft 365 group, mail-enabled security, distribution, role-assignable, then already in another restricted unit. A role-assignable candidate carries a route to ⑦ Migrate rather than only a diagnosis, and a group already in a DIFFERENT unit explains that adding it here widens who can reach it rather than narrowing it." },
      { kind: "improved", tool: "Restricted AUs", text: "The type-ahead under the chips carries the same verdicts on its options, so the manual route cannot offer what the chips just refused. The scan is cached per persona and starts when the unit is opened; until it lands the row says it is checking, and if it fails it says so and leaves the manual box working rather than pretending the tenant has nothing." },
    ],
  },
  {
    build: 25116, date: "2026-08-17", title: "Device reality and short audit windows reach production 282",
    items: [
      { kind: "improved", tool: "Device reality check", text: "Promotion item 35 reached production build 282. Device reality check is now v1.0 and out of BETA, carrying NEW on both channels: per CA policy and platform it joins the Conditional Access device grant to its Intune compliance or app-protection assignment, reads the tenant default first, names OR alternatives and exports the evidence as Markdown." },
      { kind: "fixed", tool: "Device reality check", text: "Incomplete evidence can no longer become a confident verdict. If an Intune policy's assignments cannot be re-read, a relevant membership cannot be read, or a membership hits the read cap, the result is not proven — never “assigned to nothing,” covered from a truncated list, or uncovered from a failed read. Direct assignments and complete transitive membership overlap still prove coverage." },
      { kind: "improved", tool: "Change audit", text: "Promotion item 52 reached production build 282. The 1-, 4- and 24-hour incident windows, their human-readable screen/export labels, and the matching Drift watch guidance are now the same on beta and production." },
      { kind: "improved", tool: "Roadmap", text: "R11 now records production build 282. R27 remains the next independent promotable change — item 53 — and its optional, fail-soft restricted-unit pages stay on beta until that number is selected." },
      { kind: "improved", tool: "All tools", text: "The beta promotion queue now compares against production v1.0.282 and removes exactly rows 35 and 52. The remaining numbered gap is 53 (R27), 34 (CIS Help, inseparable from the beta-only CIS tool) and 24 (Baseline guide)." },
    ],
  },
  {
    build: 25115, date: "2026-08-17", title: "Restricted-unit pages belong in the document (R27)",
    items: [
      { kind: "new", tool: "Create documentation", text: "R27 is now the thing its roadmap card asked for: restricted administrative units are optional pages inside the same Word, PDF, Markdown or PNG-bundle documentation as the Conditional Access policies, not a second Markdown report in the Restricted AUs tool. The appendix opens with a review summary and gives every restricted unit its own page: persona and CA range, the objects it protects, every policy that includes or excludes each protected group, the people scoped to the unit, and whether the actual directory role definition contains a group-membership update action." },
      { kind: "new", tool: "Create documentation", text: "The questions an auditor arrives with lead the output: who could widen an exclusion and what would happen if they did. A unit with nobody scoped, an empty unit and a role-assignable group frozen inside a restricted unit are findings rather than footnotes. Failed reads remain unknown — never silently re-labelled empty or safe — and policy impact is calculated from all tenant policies even when the exported policy-page selection is narrower." },
      { kind: "improved", tool: "Create documentation", text: "The restricted-unit integration is optional and deliberately fail-soft. Create documentation reads the unit list, members, scoped roles and role definitions for itself; it does not depend on the Restricted AUs screen having run or on state another tool left behind. A missing permission, unavailable endpoint, unreadable unit or supplemental-page render failure is recorded or skipped locally while the core policy document continues to export. The existing Restricted AUs Export MD stays the raw inventory it has always been." },
      { kind: "fixed", tool: "Roadmap", text: "R14 — the single-tenant app registration — said available now while still sitting inside Next. It shipped in beta build 25014 and reached production in 273, so it now lives in the shipped timeline where the roadmap's own rule says it belongs. R27 moves from Next to Now with this build." },
      { kind: "improved", tool: "Roadmap", text: "R32 and R34 now say the integration rule explicitly. Connections between tools are welcome shortcuts and enrichments, but never prerequisites: the core owns its reads and result, integrations sit behind optional adapters, and tests cover them absent and throwing. If another tool is unavailable or broken, convenience may disappear; the main tool may not break with it." },
      { kind: "fixed", tool: "Device reality check", text: "Help ended by saying coverage was judged only from assignment targets and that memberships were not expanded, directly contradicting the membership pass added in build 25110. It now describes the actual ladder: direct assignments first, transitive user-overlap matching when names cannot prove coverage, and not proven when a scope cannot be read safely. The Permissions overview now names Device reality check beside both Intune read scopes it asks for." },
      { kind: "improved", tool: "Change audit", text: "The home tile and both rendered headers now carry UPDATED for the new short incident windows. Updated and new tools are always kept in view on the collapsed home page; an untagged change is an invisible change." },
    ],
  },
  {
    build: 25114, date: "2026-08-17", title: "Change audit can zoom in to the last hour",
    items: [
      { kind: "improved", tool: "Change audit", text: "The audit window now goes down to the last 1 hour, 4 hours or 24 hours, alongside 7, 30 and 90 days. A fresh policy rollout or active incident no longer means reading and paging through a week of unrelated directory changes just to answer who touched it. The filter is applied in the Graph query, so a shorter choice also means less data read; changing the range after a result immediately re-reads that window." },
      { kind: "improved", tool: "Change audit", text: "Short windows stay human everywhere: the result heading, Markdown report and a loaded snapshot say “1 hour”, “4 hours” or “24 hours”, never a fractional number of days. Help now explains the incident-versus-review ranges and tells Drift watch users to choose an audit window that reaches back before the suspected drift if they want actor attribution." },
    ],
  },
  {
    build: 25113, date: "2026-08-14", title: "This site had been announcing the wrong version for 13 builds",
    items: [
      { kind: "fixed", tool: "All tools", text: "The sign-in screen and footer read v1.0.251-beta.12. They should have read v1.0.250-beta.112. The version label derived its cycle by dividing the build number by 100, which works right up until a cycle passes its 99th iteration — and this one did, at build 25100, thirteen builds ago. Everything after that rolled over into the next hundred, so the site announced itself as a beta of production build 251: a release that had already shipped thirty builds earlier. The cycle is now stated outright rather than derived, which makes the iteration count unbounded (beta.100, beta.112, beta.250 — as far as a cycle runs) and the rollover impossible to repeat. Nothing about the build numbers themselves changes." },
      { kind: "fixed", tool: "All tools", text: "The same page disagreed with itself: 🚚 Waiting for production printed “this site is v1.0.250-beta.112” from a hand-maintained field while the footer computed v1.0.251-beta.12 from the build. That field is gone — the header now reads the app's own label, because a version is not a judgement call. Only the production build stays hand-maintained there, since a static site genuinely cannot know what the other channel is running." },
      { kind: "improved", tool: "All tools", text: "A note left in the code for whoever cuts the next cycle: the cycle number was originally read as “the production build this beta cycle will become”, and that stopped being true once work began graduating one queue number at a time — production walked 250 to 281 while this cycle stayed 250. It is a cycle name, not a promise, and it is now documented as one." },
    ],
  },
  {
    build: 25112, date: "2026-08-14", title: "Roadmap: tools as independent, numbered, portable modules",
    items: [
      { kind: "improved", tool: "Roadmap", text: "Three new items that are one architectural direction. R32 — every tool must be able to run on its own, with nothing but a signed-in session: whatever it needs it reads itself, instead of rendering from state another tool happened to leave behind; the newest tools already live this way, the older ones grew up sharing and need untangling one at a time. R33 — permanent T-numbers for the tools themselves, assigned in the order each tool entered ENCA and never reused, the same discipline the roadmap's R-references already follow — so “T07 misbehaves” means one thing across both channels, every build, and any future language. R34 — every tool easy to port to other applications: logic as a pure module with a documented contract, wiring thin enough to rewrite in an afternoon, the way the newer tools are already built. R32 is the precondition for R34, and R34 is the honest test of R32: a module you can lift into a different application is one that was actually decoupled." },
    ],
  },
  {
    build: 25111, date: "2026-08-14", title: "The verdicts explain themselves, and “assigned to nothing” must be earned",
    items: [
      { kind: "improved", tool: "Device reality check", text: "The four verdicts are now defined where they are read, not just used: a legend on the summary card and a full explanation in Help. ✅ covered — proof was found (All-devices / All-users assignment, the include group assigned directly, or every member matched by the membership pass); it says the check has someone to answer for, not that the compliance policy is strict. ⚠️ not proven — Intune policies exist but coverage could not be proven: an unenumerable CA scope (All users, guests, roles), a partial member match, a device-group assignment that cannot be matched to users, or an empty include group — not necessarily broken, but “nobody can show you this works”, which for an audit is usually the same problem. ❌ uncovered — a proven gap: no Intune policy for the platform, or none of the scope's members in any assigned group; the tenant default decides whether that means silent passes or blocked users. 🚫 n/a — the control cannot exist on the platform at all." },
      { kind: "fixed", tool: "Device reality check", text: "Policies showed as “assigned to nothing” that are assigned. The list-level $expand=assignments is not reliable — on real tenants it comes back empty for whole families (app protections notoriously, some compliance policies too), and an empty answer is indistinguishable from a genuinely unassigned policy. Any policy the expand returns without assignments now gets its assignments re-read individually before the analysis sees it, so “assigned to nothing” is a finding again rather than an artefact — and the membership pass matches against the real groups instead of judging a false empty." },
    ],
  },
  {
    build: 25110, date: "2026-08-14", title: "The verdict names the groups — and matches the members",
    items: [
      { kind: "improved", tool: "Device reality check", text: "A “not proven” verdict said only group-assigned (3 policies) and listed the policy names — which told you there was a gap without telling you who is in it. WHICH groups those policies are assigned to is exactly what decides who falls through to the tenant default, so every Intune policy on a verdict now carries its assignment inline: policy → the groups it is assigned to, with its exclusion groups named too, because an exclusion is how coverage leaks just as quietly. Shown as a sub-list on the card and in the Markdown report." },
      { kind: "improved", tool: "Device reality check", text: "A different group name does not mean a user is not covered. The first release judged coverage by assignment names alone, so a CA policy including CAB-SEC-U-Persona-Externals read as uncovered even when every member of that group also sits in the “MAM — All BYOD” group Intune actually assigns. Where assignment names cannot prove coverage, the tool now expands the memberships (transitive, so nesting counts) of the CA include groups and the Intune-assigned groups and matches the USERS: all matched → covered by membership, some → “n of m members covered”, none → uncovered. Per-policy Intune exclusions count against that policy only — a user excluded from one compliance policy can still be covered by another. The honest edges stay honest: All-users / guest / role scopes cannot be enumerated and stay “not proven”; an Intune policy assigned a DEVICE group is named as unmatchable to users rather than counted as a gap; an unreadable group or one over the read cap falls back to assignment names instead of pretending to be empty. The pass only runs when something is flagged, and the summary says how many groups were matched." },
    ],
  },
  {
    build: 25109, date: "2026-08-14", title: "The other half of “require compliant device” (R11)",
    items: [
      { kind: "new", tool: "Device reality check", text: "🖥 Compliant-device reality check — roadmap item R11, beta-site only. A grant control demanding a compliant device is only worth what Intune's compliance policies are worth: the CA side names WHO must present a compliant device, the Intune side decides WHICH devices can ever be one, and neither portal checks that the two halves meet. The tool reads the compliance policies (settings catalog included — Linux only exists there) with their assignments and gives a verdict per CA policy and PER PLATFORM, because compliance is per-platform and “covered on Windows, wide open on macOS” is exactly the shape of the gap. What is read FIRST is the tenant default for devices with no compliance policy at all — Intune's “Mark devices with no compliance policy assigned as” toggle — because that single setting decides what every gap means: Compliant → an uncovered device passes the CA grant silently; Not compliant → the same gap surfaces as blocked users, loud but not silent. Coverage is proven from assignment targets (All devices / All users, or the CA include group directly assigned) and everything else is reported as “not proven” rather than assumed — memberships are not expanded and the tool says so. OR-alternatives are named per policy, since compliant-device-OR-MFA does not block an uncovered device, it just waves it through on MFA — a gap in what the policy name promises, not in availability. The same check runs for app protection behind “require approved client app”, flagged as unsatisfiable outside iOS and Android. Policy names open the policy card; Markdown report; demo mode. Reads only — DeviceManagementConfiguration.Read.All and DeviceManagementApps.Read.All, asked once on the click." },
    ],
  },
  {
    build: 25108, date: "2026-08-14", title: "Items 48-51 reached production (281)",
    items: [
      { kind: "improved", tool: "All tools", text: "Queue items 48 (searchable bulk scoped-admin grant), 49 (flagged home tiles ranked by recency), 50 (the per-unit scoped-admin field really takes several people) and 51 (tool count on the home heading) are live in production build 281. Removed from the queue; the numbers are retired rather than reused. Only the two beta-only tools remain queued, and neither can move without its tool." },
    ],
  },
  {
    build: 25107, date: "2026-08-14", title: "Items 44 and 47 reached production (280)",
    items: [
      { kind: "improved", tool: "All tools", text: "Queue items 44 (Gap analyse scans only named users or groups) and 47 (persona groups offered when adding to a restricted unit) are live in production build 280. Removed from the queue; the numbers are retired rather than reused." },
    ],
  },
  {
    build: 25106, date: "2026-08-14", title: "How many tools there are, next to the question",
    items: [
      { kind: "new", tool: "All tools", text: "\"What do you want to do?\" now says how many tools there are to do it with. The number is counted from the tiles on the page rather than written down, so it cannot drift from what is actually there — a hand-maintained count is wrong one release after it is typed. Help cards are excluded: they explain the tools rather than being them, and counting them would inflate the number by three. Hovering gives how many are new or in beta." },
    ],
  },
  {
    build: 25105, date: "2026-08-14", title: "The scoped-admin field really does take several people",
    items: [
      { kind: "fixed", tool: "Restricted AUs", text: "Typing a second administrator after a ; found nobody. The type-ahead searched the WHOLE field, so the moment a separator was typed the search term became \"adm-irse@devcf.onmicrosoft.com;tula\" and matched nothing — the field looked broken exactly when it was being used the way it invites. It now searches the entry being typed, remembers what precedes it, and puts a pick from the list back after it: choosing from a datalist replaces the whole value, which would otherwise have eaten the names already entered." },
      { kind: "fixed", tool: "Restricted AUs", text: "And the grant itself only ever granted one. \"a@x.com;b@x.com\" was sent as a single UPN, so it failed as one unresolvable user rather than succeeding twice — the field has looked like a list for months without being one. Each person is now a separate grant with its own outcome, reported as a fraction with the failures named, consent asked once rather than per person, and the unit re-read once at the end." },
    ],
  },
  {
    build: 25104, date: "2026-08-14", title: "The tile that just changed comes first",
    items: [
      { kind: "fixed", tool: "All tools", text: "A collapsed home section has four slots and ✍️ Manage the tenant has five flagged tiles, so one is always buried — and page order decided which. 🛡 Restricted AUs, changed in the build before this one, lost its slot to a BETA badge that had been sitting there for weeks. Flagged tiles are now ranked by RECENCY, read from the changelog: the build number of the newest entry naming that tool. A tool the changelog has never named sorts last among the flagged rather than first, because no date is not a recent date." },
      { kind: "improved", tool: "All tools", text: "The newest is also leftmost rather than merely on screen, and the count on the button now says \"new, beta or updated\" — it always counted UPDATED tiles, and calling them \"new or beta\" made the number look wrong to anybody who checked it." },
    ],
  },
  {
    build: 25103, date: "2026-08-14", title: "Search for the people you are granting, in bulk too",
    items: [
      { kind: "improved", tool: "Restricted AUs", text: "👤 Grant scoped administrators across units took a comma-separated list of UPNs, which assumes you already know them — so the fastest route was to leave the tool and go look them up, which is the same complaint that made adding a group a picker. Search a person by name, pick, and they join the list as a chip you can take back off." },
      { kind: "improved", tool: "Restricted AUs", text: "Pasting a list still works, and both routes feed ONE list: the picker writes the same field the paste box holds rather than keeping its own array. Two sources of truth for who is being granted is how somebody ends up holding a role they had been removed from. The grant count under the units reads that same list, so it never disagrees with what is about to happen." },
    ],
  },
  {
    build: 25102, date: "2026-08-14", title: "Items 40-43 reached production (279)",
    items: [
      { kind: "improved", tool: "All tools", text: "Queue items 40 (local release time), 41 (external user types named on a policy card), 42 (What-If searches the tenant's apps) and 43 (filter the policies that did not apply) are live in production build 279. Removed from the promotion queue; the numbers are retired rather than reused." },
    ],
  },
  {
    build: 25101, date: "2026-08-14", title: "Adding a group works like granting a scoped administrator",
    items: [
      { kind: "improved", tool: "Restricted AUs", text: "Adding a member to a persona vault was a free-text box over every group in the tenant, which makes the right answer exactly as hard to reach as the wrong one. The unit already knows its persona, so the groups whose CA number maps to it are now offered by name, one click each — the same shape granting a scoped administrator already has, where what belongs here comes first and anything else is still possible. Nobody should have to remember that CAB-SEC-U-CA101-Exclusion is the Admins one." },
      { kind: "improved", tool: "Restricted AUs", text: "Groups already in the unit are not offered again, and when none are left the row says so instead of sitting there empty. Any other group is still typed in below — and while you type, the suggestion list puts this persona's groups first, labelled as belonging here, with the rest of the baseline after. Break-glass units match by intent rather than by CA number, as everywhere else." },
    ],
  },
  {
    build: 25100, date: "2026-08-14", title: "R27 and R28 reverted — the wrong reading of both",
    items: [
      { kind: "fixed", tool: "Restricted AUs", text: "Builds 25098 (R28) and 25099 (R27) are reverted in full. R28 was built as a stored mapping in each unit's description, and R27 as a second Markdown document; neither is what was asked for. Queue items 45 and 46 are withdrawn and their numbers retired — a number is never reused, including when the work it named is taken back. Both roadmap cards return to Next as planned, with their references intact." },
    ],
  },
  {
    build: 25097, date: "2026-08-14", title: "Gap analyse can scan only who you asked about (R29)",
    items: [
      { kind: "new", tool: "Gap analyse", text: "R29 — Scope → \"Only these users or groups\" names principals before the scan and judges only those: the same policies, the same verdicts, a fraction of the reads. The matrix was always the right output; the scope was not. The question is usually narrow — is this contractor covered, what does the finance team bypass, did that exclusion group leave anybody exposed — and answering it should not mean reading every user in the tenant first." },
      { kind: "new", tool: "Gap analyse", text: "A named group is expanded to its members, nested groups included. The scan judges people, not groups: a group being in scope of one policy says nothing about a member another policy excludes, and a row per group would answer a question nobody asked." },
      { kind: "improved", tool: "Gap analyse", text: "The result says what it was scoped to, on screen above the counts and in the exported report. \"No risky bypasses\" over four named people and over the whole tenant are different answers that otherwise render identically — and the scoped one is the easier of the two to mistake for the other." },
    ],
  },
  {
    build: 25096, date: "2026-08-14", title: "Filter the policies that did not apply (R30)",
    items: [
      { kind: "new", tool: "What-If", text: "R30 — a run against a real tenant answers with two policies that apply and 107 that do not, each with its reason. That is the honest answer and it is unreadable as one block, because the question behind it is almost never \"show me everything\": it is a persona question — why did no Admins policy apply to this admin — or a number question, what happened to CA103. The list now filters by persona and by CA number, using the same CA ranges 🗂 List Policies groups by through the same helper, so the ranges stay one idea across the toolset rather than two implementations that drift." },
      { kind: "new", tool: "What-If", text: "A count per reason comes first — \"94 user out of scope · 8 platform not in scope · 5 user excluded\" — and each count is a filter. When a policy you expected is missing, the reason is what you are hunting for, so it should be the thing you can click. The counts travel into the Markdown export as well." },
      { kind: "improved", tool: "What-If", text: "\"Scenario does not say\" is its own reason rather than a kind of out-of-scope. A policy that scopes sign-in risk when the scenario left risk blank was not ruled out — the run simply could not evaluate it, and that is a prompt to fill a field in, not a finding about the policy. Grouping the two together made an incomplete scenario look like a clean result." },
    ],
  },
  {
    build: 25095, date: "2026-08-14", title: "What-If searches your apps, not their GUIDs (R31)",
    items: [
      { kind: "new", tool: "What-If", text: "R31 — Target resource → Other now searches the tenant's own applications by name and fills the id in, instead of asking for a raw GUID. Nobody knows their apps by GUID, so answering that meant leaving the tool, finding the enterprise application in the portal and copying the id back; and a mistyped GUID did not fail, it quietly described a sign-in to an app nobody has — the same class of mistake as a wrong country code, and the reason R08 exists." },
      { kind: "improved", tool: "What-If", text: "A pasted App ID keeps working and is resolved to a name underneath the box, so the choice is verifiable before the run. An id with no service principal in this tenant is reported — \"a policy can still name it, so the run will use it as typed\" — rather than refused: 📥 Import already has to handle exactly that, so an id ENCA cannot name is legitimate, not invalid. What is refused is a typed word that matches no application, because that is neither a name nor an id and would otherwise be evaluated as a resource nobody has." },
    ],
  },
  {
    build: 25094, date: "2026-08-14", title: "Which external users, not just \"external users\"",
    items: [
      { kind: "improved", tool: "List Policies", text: "A policy card showed − Guests & external users and stopped there, so the exclusion that decides whether a policy reaches your CSP partner's delegated admins read the same as one that does not. The selection is six independent types and the card now names them: \"Guests & external users: B2B collaboration guests · NOT service providers\". When all six are selected it says so — \"all types, incl. service providers\" — because the collapsed form still has to answer the question. A selection scoped to named tenants says how many, since an exclusion covering two partner tenants does not cover a third." },
      { kind: "improved", tool: "List Policies", text: "Include and exclude now read the same way. The include side already listed the types under a different label (\"Guests/external:\"); both use one formatter, so the two halves of a policy can be compared without translating between them." },
    ],
  },
  {
    build: 25093, date: "2026-08-14", title: "The release time was an hour in the future",
    items: [
      { kind: "fixed", tool: "All tools", text: "The sign-in stamp read 15:00 CEST at 13:52. The conversion was right and the recorded value was wrong: builds 25090-25092 (and production 277) carried a local Amsterdam time in a field documented as UTC, so every stamp was displayed two hours late — typing a local time into a field labelled UTC is the same mistake the local-time display was added to prevent, made one build after adding it. The field is now set from the clock rather than by hand, and says so." },
      { kind: "fixed", tool: "Roadmap", text: "R08 🌐 Type the country, get the code shipped in build 25065 and its card never left \"Next\" — the tool has had the ISO type-ahead for a week while the roadmap still called it planned. Moved to Now with the build it went live in. A roadmap that describes shipped work as planned is worse than no roadmap: it is the one page somebody checks before asking whether a thing exists." },
    ],
  },
  {
    build: 25092, date: "2026-08-14", title: "Service provider checks reached production",
    items: [
      { kind: "improved", tool: "MS Learn checks", text: "Queue item 39 — the five service provider (CSP / GDAP) exclusion checks — is live in production build 277. Removed from the promotion queue; the number is retired rather than reused." },
    ],
  },
  {
    build: 25091, date: "2026-08-14", title: "The release time reads in your own timezone",
    items: [
      { kind: "improved", tool: "All tools", text: "The build stamp on the sign-in screen shows the release time where you are — 2026-08-14 14:05 GMT+2 in Amsterdam rather than 12:05Z. The value is still recorded once in UTC, because a build is cut at one instant; but \"when was this last updated?\" is asked by somebody sitting in a timezone, and an ISO Z stamp made every one of them do the arithmetic. Hovering gives the UTC original and names the timezone it was converted to, so a screenshot taken in another country still reconciles with a note in a ticket." },
    ],
  },
  {
    build: 25090, date: "2026-08-14", title: "Which exclusions a service provider needs",
    items: [
      { kind: "new", tool: "MS Learn checks", text: "Five checks for the partner who administers this tenant on your behalf. A CSP or GDAP delegated admin is matched by the Service provider users external user type and by nothing else — they hold no account, no group membership and no device here, so the break-glass exclusion and the persona groups never reach them. The checks find: an external-user exclusion listing the other five types but not this one; a Block policy their sign-in falls into (the documented cause of a partner losing admin-on-behalf-of); a compliant or hybrid-joined device requirement they cannot satisfy without cross-tenant device trust (AADSTS530004); grant controls documented as unsupported for external users — approved client app, app protection policy, password change; and a guest MFA policy that omits the one external identity holding admin roles here. Exclusions scoped to named tenants are read as named: an exclusion covering two partner tenants does not cover a third." },
      { kind: "new", tool: "MS Learn checks", text: "The checks are judged against the tenant rather than in the abstract. Cross-tenant access settings are read once for partners flagged isServiceProvider and their inbound trust: a partner whose compliant-device claims you already accept raises no device finding, and a tenant with no service provider partner has all five checks skipped rather than answered — the summary says which and why. When the settings cannot be read the checks still run and state that the trust configuration was not verified, because that is a different sentence from there being no partner." },
      { kind: "improved", tool: "MS Learn checks", text: "Two of the five build a fix: adding Service provider users to an existing include or exclude selection is mechanical. The other three need a decision — trust the partner's device claims, or exclude them — and decline rather than guess. 17 checks became 22." },
    ],
  },
  {
    build: 25089, date: "2026-08-14", title: "Best-practice checks move to Compare against a baseline",
    items: [
      { kind: "improved", tool: "All tools", text: "🛡 Best-practice & bypass checks moves from 🔍 Analyse & simulate into 🧬 Compare against a baseline. It measures the tenant against a reference standard, which is exactly what that section is for; it sat with the simulators because that is where it was written, not because that is where somebody would look for it. No behaviour changes and no version bump — the tool is untouched, only its home." },
    ],
  },
  {
    build: 25088, date: "2026-08-14", title: "Item 38 reached production",
    items: [
      { kind: "improved", tool: "All tools", text: "Production is build 275: the shared sign-in window between 🚦 Sign-in failures and 🎚 Report-only impact, the actual sign-ins shown behind a would-deny verdict, and the six per-tool versions that had not moved for changes already shipped. The gap is 24 and 34 — both Help or tool work waiting on a beta-only tool, so neither can travel on its own." },
    ],
  },
  {
    build: 25087, date: "2026-08-14", title: "Report-only impact shows the sign-ins, not just the count",
    items: [
      { kind: "new", tool: "Report-only impact", text: "🚦 Sign-in failures shows a failed sign-in in full — which policies failed and on which controls, the failure reason and error code, the client and device. Report-only impact gave a count and a derived explanation, which is thinner than the record that produced it. A would-deny row now carries up to three of the ACTUAL sign-ins behind it, in the same shape: the controls the policy demanded, then the client, OS, location and device state. Capped at three deliberately — this is evidence for a reader, not a log, and keeping all of them would hold the window in memory twice over." },
      { kind: "improved", tool: "Report-only impact", text: "Where the sign-in ALSO failed for an enforced reason, the failure reason and error code appear as they do in Sign-in failures — “Device authentication is required. (50097)”. Where it did not, the row says so outright: the sign-in itself succeeded and this policy only recorded what it would have done. That absence is the whole meaning of report-only, and leaving it blank would read as missing data instead." },
    ],
  },
  {
    build: 25086, date: "2026-08-14", title: "One sign-in window, two tools — and the versions that were never bumped",
    items: [
      { kind: "fixed", tool: "Sign-in failures", text: "In report-only mode this tool and 🎚 Report-only impact issue the byte-for-byte SAME Graph read — the entire window, unfiltered, because report-only verdicts cannot be filtered server-side. Switching between them read it twice: on a real tenant, ten thousand records and minutes of waiting, twice, for one answer. Whichever runs second now reuses what the first read and says so, with the age of the data. ⟳ Rescan always re-reads the tenant, and the truncation flag travels with the records — a window that was cut short is a different fact from a complete one, and inheriting the rows without inheriting that would overstate what the second tool knows." },
      { kind: "improved", tool: "Sign-in failures", text: "Enforced-failure mode deliberately keeps its own read: it adds conditionalAccessStatus eq 'failure' server-side, so serving it from the shared window would mean filtering ten thousand records in the browser to answer a question Graph answers cheaply. Shared only where the query is identical." },
      { kind: "fixed", tool: "All tools", text: "Six tools changed today without their per-tool version moving — What-If, Report-only impact, Sign-in failures, Named locations, Conditional Access groups and Restricted AUs — so tiles carried the UPDATED chip while still showing the version they shipped with, which tells a reviewer nothing changed. That is the one thing the number exists to say. All six are bumped, and the rule now sits in capitals where the versions are edited: if a changelog entry names a tool, that tool's version moves, in the same commit." },
    ],
  },
  {
    build: 25085, date: "2026-08-14", title: "Items 35, 36 and 37 reached production",
    items: [
      { kind: "improved", tool: "All tools", text: "Production is build 274: the findable bulk scoped-admin grant (35), why Report-only impact would deny a user (36), and What-If naming its blockers while no longer counting report-only policies as blocking (37). Item 34 stayed behind on purpose — it is the Help section for 📐 CIS Benchmark, and that tool is beta-only; a Help entry for a tile nobody has would be a lie, so it travels with the tool. The gap is 24 and 34, both waiting on beta-only tools." },
    ],
  },
  {
    build: 25084, date: "2026-08-14", title: "The What-If report names the blocker too",
    items: [
      { kind: "improved", tool: "What-If", text: "The Markdown export said “access would be BLOCKED” and left the reader to find which of ten policies did it — the same fault the screen had, in the artefact that actually gets pasted into a ticket. It now names the blocking policies in the result line, marks them in the policy list, and states separately when a report-only policy would block once enforced (including the case where today's answer is that the sign-in succeeds)." },
    ],
  },
  {
    build: 25083, date: "2026-08-14", title: "Which policy would block this sign-in",
    items: [
      { kind: "fixed", tool: "What-If", text: "The verdict counted REPORT-ONLY policies as blocking. A report-only policy records what it would have done and changes nothing, so a scenario whose only Block policy was staged came back as “Access would be blocked” for a sign-in that in fact succeeds today — the opposite of the answer being asked for. The verdict now comes from the enforced policies alone, and a report-only block is reported separately as “would block once enforced”. Grant controls are split the same way: what you must satisfy comes from the enforced policies, with the report-only ones listed as what would additionally be required." },
      { kind: "improved", tool: "What-If", text: "“Access would be blocked” with ten applying policies left you to work out which one did it. The blockers are now named in the verdict and clickable straight through to the policy, and marked in the list below — ⛔ this is the block, or “would block once enforced” for a staged one. The verdict states its cause rather than making the reader hunt for it." },
    ],
  },
  {
    build: 25082, date: "2026-08-14", title: "Why the policy would say no",
    items: [
      { kind: "new", tool: "Report-only impact", text: "A user's “why” explained why the policy was IN SCOPE — member of an included group, no exclude caught them — which is not the question a go-live turns on. A row reading “59 would be denied” under a policy called Windows-Compliant leaves you guessing that the device was not compliant. It now says so: “needs a compliant device — device NOT compliant, Azure AD joined, Windows”. The facts were in the sign-in record; the tool was reading only the applied-policy verdict." },
      { kind: "improved", tool: "Report-only impact", text: "Written as evidence, not as a diagnosis, because Graph returns no per-control verdict — it gives what the policy enforced and what the sign-in carried, and the honest form is to state both. A device with NO compliance state on the record is reported as unregistered rather than as non-compliant: a different problem with a different fix, and guessing between them would be the tool inventing a cause. An MFA control that the sign-in did satisfy says another control in the same policy is the one that failed, rather than contradicting the record." },
      { kind: "improved", tool: "Report-only impact", text: "Only a denial gets an explanation. An interruption was satisfied by doing the extra step, so describing it as a refusal would be wrong — and a Block policy is reported as blocking outright rather than as “needing” something, since nothing the user does would help." },
    ],
  },
  {
    build: 25081, date: "2026-08-13", title: "The bulk grant was there and nobody could find it",
    items: [
      { kind: "fixed", tool: "Restricted AUs", text: "R07 shipped in build 25068 and was effectively invisible: its entry point was one line of small print at the FOOT of the baseline checklist, below eleven rows of units. It rendered, it worked, and it was in a place nobody scrolls to — which for a feature is the same as not shipping it. It is now its own panel with a heading, above the unit cards, and there is a 👤 Scoped admins across units button in the toolbar next to ⟳ Refresh and ＋ New restricted AU, where actions live." },
      { kind: "fixed", tool: "Restricted AUs", text: "The panel no longer hangs off the baseline checklist at all, so it exists on a tenant whose units are not the baseline's — before this, no baseline meant no bulk grant, for no reason anybody chose. It hides itself when there is only one restricted unit, since a grid over one row is a form with extra steps." },
      { kind: "improved", tool: "Restricted AUs", text: "The closed panel counts the units it has read that have NOBODY scoped to them — the state where a unit's members cannot be changed by anyone — because that is the reason to open it." },
      { kind: "fixed", tool: "Restricted AUs", text: "The new toolbar button first did nothing: the toolbar sits outside the panel body whose click handler I attached it to. Third time that shape of mistake has appeared in this tool; it is wired directly now, through the same code path rather than a copy." },
    ],
  },
  {
    build: 25080, date: "2026-08-13", title: "A release stamp you can trust",
    items: [
      { kind: "new", tool: "All tools", text: "The sign-in screen shows the version AND the time the build was cut, in UTC. The date alone cannot separate two releases on the same day, which is precisely when somebody needs to know whether what they pushed is live — that is a question about minutes. UTC on purpose: a shared answer beats a local one when the person asking and the person who pushed are in different places." },
      { kind: "improved", tool: "All tools", text: "Items 6, 32 and 33 reached production as build 273 — your own single-tenant app registration, the 1.0 tool versions, and the Help sections for the four production tools that had none. 📐 CIS Benchmark's Help section stays here as item 34: the tool is beta-only, and a Help entry for a tile nobody has would be a lie." },
    ],
  },
  {
    build: 25079, date: "2026-08-13", title: "The five tools with no Help section",
    items: [
      { kind: "fixed", tool: "All tools", text: "🎫 Authentication contexts, 💪 Authentication strengths, 📜 Terms of use, ♻ Recycle bin and 📐 CIS Benchmark had no Help section at all — and since the Help contents list is built from those headings, they were absent from Help entirely rather than merely thin. Every tile now has one. The check added in build 25077 compares the tool tiles against the Help headings, which is how these were found; before that, a tool could ship, graduate out of BETA and never acquire documentation with nothing to notice." },
      { kind: "improved", tool: "Authentication contexts", text: "The new section leads with the thing that bites: the id is the contract. c1 is what applications request and what the ACRS claim carries, so a context can be renamed freely and never renumbered — and delete follows Graph's own rules, which are stated before you try rather than arriving as a raw 403 or 400." },
      { kind: "improved", tool: "Authentication strengths", text: "Documents that a strength is classified by its WEAKEST combination — it is only as strong as the easiest way to satisfy it, which is the number worth reading rather than the name somebody gave it — and that changing the combinations is its own Graph action rather than part of an edit." },
      { kind: "improved", tool: "Recycle bin", text: "States the one thing that matters on a restore: a policy comes back IN THE STATE IT WAS DELETED IN. One that was On enforces again the moment it is restored — not after a review — which is why that restore demands a typed confirmation and shows the stored state first. Restoring a trusted named location is called out too: every policy using All trusted locations follows it again immediately, so the blast radius is wider than the one object." },
      { kind: "improved", tool: "CIS Benchmark", text: "Documents the four outcomes rather than pass/fail — a policy that meets every criterion while Off has done the work but cannot be scored as a pass, because the benchmark's audit requires it enabled — and what the tool cannot judge: the benchmark also asks that exclusions are documented and reviewed annually, which is manual and is carried as such rather than assumed." },
    ],
  },
  {
    build: 25078, date: "2026-08-13", title: "A tool in production is at least 1.0",
    items: [
      { kind: "improved", tool: "All tools", text: "🛡 Restricted AUs (0.8), 📉 Drift watch (0.3), 💪 Authentication strengths (0.2) and 📜 Terms of use (0.2) were all shipping to customers while numbered as though they were experiments. Something a customer can open is not a 0.x thing, whatever it accumulated on the beta channel — and it is the BETA chip, not the version number, that says “still proving itself”. All four are 1.0. Only 📐 CIS Benchmark and 📖 Baseline guide stay below, because those really are beta-channel-only, and the rule is now written where the versions are edited so the next graduation does not forget it." },
    ],
  },
  {
    build: 25077, date: "2026-08-13", title: "Report-only impact had no Help section",
    items: [
      { kind: "fixed", tool: "Report-only impact", text: "The tool has never had a Help section — it graduated out of BETA without one, and the Help contents list is built from those headings, so it was simply absent from Help. Added: per policy versus per user and why both exist, the new why-a-user-was-interrupted explanation, and the point that matters most about a forecast — a verdict is only as good as its window, and a policy with no evidence is called out rather than counted as safe, because “nobody was affected” and “nobody signed in” look identical in a summary and only one is a reason to go live. This is the second tool found missing its Help section in two days; the check now compares the tool tiles against the Help headings instead of trusting that a new tool arrived with one." },
    ],
  },
  {
    build: 25076, date: "2026-08-13", title: "Why that user would be interrupted",
    items: [
      { kind: "new", tool: "Report-only impact", text: "A policy named LowMediumUserRisk reporting “3 interrupted” invites exactly one question — low, or medium? — and the answer was in the sign-in records all along and being discarded. The drill-down now reads “user risk low ×2, user risk medium ×1”, in both the per-user and the per-policy views. Counted per level rather than summarised, because two lows and one medium is a different go-live decision from three mediums." },
      { kind: "improved", tool: "Report-only impact", text: "User risk and sign-in risk are kept separate and labelled, since a policy can key off either and merging them into one number would be right about half the time. A tenant without Entra ID P2 gets “hidden” from Graph, and that is reported as hidden rather than quietly as no risk — the difference between “no risk was involved” and “you cannot see whether it was” is the whole value of the verdict. A sign-in that passed adds no explanation, because there is nothing to explain." },
    ],
  },
  {
    build: 25075, date: "2026-08-13", title: "Roadmap: search apps by name in What-If",
    items: [
      { kind: "improved", tool: "Roadmap", text: "Added R31 🧪 What-If — search the tenant's apps, not their GUIDs. “Other — enter an App ID” asks for a raw GUID, so answering it means leaving the tool, finding the enterprise application in the portal and copying the id back; and a mistyped GUID does not fail, it quietly describes a sign-in to an app nobody has — the same class of mistake as a wrong country code. The card records a type-ahead over the tenant's service principals, and the constraint that a pasted GUID must keep working: a policy can reference an application with no service principal here, which 📥 Import already has to handle, so an id ENCA cannot name is still legitimate and should be marked “not found in this tenant” rather than rejected." },
    ],
  },
  {
    build: 25074, date: "2026-08-13", title: "Roadmap: filter What-If's non-matches",
    items: [
      { kind: "improved", tool: "Roadmap", text: "Added R30 🧪 What-If — filter the policies that did not apply. A run against a real tenant answers with two policies that apply and 107 that do not, each with its reason: honest, and unreadable. The question behind that list is a persona question (why did none of the Admins policies apply to this admin) or a number question (what happened to CA103), so the card records filtering by persona and CA number using the same ranges 🗂 List Policies already groups by — one idea across the toolset rather than two. It also records a count per reason, since when an expected policy is missing the reason is what you are hunting for; the per-policy reasons stay either way, because a summary replacing them would answer a different question." },
    ],
  },
  {
    build: 25073, date: "2026-08-13", title: "Help had two of everything",
    items: [
      { kind: "fixed", tool: "All tools", text: "The Help page carried a SECOND copy of its own opening — heading, contents container and the List Policies section — giving the document two elements with id=\"screen-help\" and two with id=\"helpToc\", and List Policies twice in the contents. I introduced it in build 25070: a port copied a block out of the production file using an end marker that matched further down than intended, so the roadmap change dragged a slice of the Help page along with it. Removed, and the check now looks for duplicate element ids across the whole document rather than only for balanced tags — a duplicate id is valid-looking HTML that quietly breaks getElementById." },
      { kind: "fixed", tool: "All tools", text: "The 🚚 Waiting for production panel was putting two entries into the Help contents — its own title and “Staying on this channel”, the second of which is a subsection rather than a section. The contents list is of TOOLS; the queue is a beta-channel note about the gap between builds, and it is now excluded outright rather than depending on whether it happened to be injected before the list was built." },
    ],
  },
  {
    build: 25072, date: "2026-08-13", title: "Roadmap: scope Gap analyse to who you asked about",
    items: [
      { kind: "improved", tool: "Roadmap", text: "Added R29 🔍 Gap analyse — scan only who you asked about. It builds a users × policies matrix for every user it can read, which on any real tenant is a long read producing a wide answer when the question was narrow: is this contractor covered, what does the finance team bypass. The matrix is the right output; the scope is not. The card records the two things a scoped scan has to get right — a group must mean its MEMBERS including nested ones, or the answer is about a group rather than about people, and the report must state what was scoped as prominently as what it found, because a clean matrix over eleven users looks exactly like a clean matrix over the tenant and only one of those is reassuring." },
    ],
  },
  {
    build: 25071, date: "2026-08-13", title: "Roadmap: custom groups in the persona vaults",
    items: [
      { kind: "improved", tool: "Roadmap", text: "Added R28 🏷 Custom groups in the persona vaults. Everything that routes a group to a vault reads the CA number in its name, which works for the baseline and nothing else — a tenant's own exclusion group matches no persona, so ⑥ Protect skips it without a fallback chosen by hand, ＋ Bulk add never offers it, and break-glass had to be special-cased by name to work at all. Most tenants have groups that predate the baseline, and telling them their naming is wrong is not a feature. The card records a per-tenant mapping, kept with the tenant rather than in the code, and the two things it must not do: guess, and hide the unmapped." },
    ],
  },
  {
    build: 25070, date: "2026-08-13", title: "The roadmap retires what it delivered",
    items: [
      { kind: "new", tool: "Roadmap", text: "A SHIPPED BEFORE section at the foot of the page, outside the timeline. An item moves there on its own once it is more than 15 builds old, so “Now” stays what is actually current rather than everything ever delivered. Nothing is deleted — a roadmap that forgets what it delivered is only a wish list, and a retired reference still has to resolve for older notes about it to mean anything." },
      { kind: "improved", tool: "Roadmap", text: "The ageing is computed rather than maintained: each shipped card carries the build it went live in, and the page already knows which build it is running. Hand-moving them would make the roadmap only as current as the last time somebody remembered. The two channels count differently — production 271, beta 25070 — and the same file travels between them, so a card is aged only when its build and the running build are from the SAME series; otherwise it stays put, which is the honest answer to “I cannot tell”." },
    ],
  },
  {
    build: 25069, date: "2026-08-13", title: "The restricted-unit export names names",
    items: [
      { kind: "fixed", tool: "Restricted AUs", text: "📄 Export MD printed whatever happened to be cached, so a document produced without opening every card was a list of unit names and GUIDs — the two facts that matter least about a vault. It now reads each unit's members and scoped administrators first, showing progress on the button, and one unreadable unit is recorded as unreadable rather than costing the whole document." },
      { kind: "improved", tool: "Restricted AUs", text: "Names lead and the object id is demoted to a footnote — it is real information for a support case and the least interesting fact in a review. The two failure states are now stated outright rather than left as an absence: a unit with no members says it shields nothing yet, and a unit with no scoped role says “nobody — its members cannot be changed by anyone”, which is the single most important sentence such a document can contain. A frozen member is marked as frozen with the reason." },
      { kind: "improved", tool: "Roadmap", text: "Added R27 📄 Documentation for the restricted units — the same treatment 📄 Create documentation gives the policies: what each unit protects, which policies depend on those groups, who is scoped to it, and the two questions an auditor actually asks — who could widen an exclusion, and what would happen if they did." },
    ],
  },
  {
    build: 25069, date: "2026-08-13", title: "The policy gap names the policies",
    items: [
      { kind: "fixed", tool: "Baseline guide", text: "When the readiness check says, for example, 93 of 99 catalog policies are present, the list underneath now names the six missing policies by their full CA number and policy name. It previously showed only per-persona totals, which still left the operator to find the actual gaps elsewhere." },
      { kind: "improved", tool: "Baseline guide", text: "Policy readiness now uses the same policy-by-policy CA-number and name-corroboration matcher as Baseline Policies. An unrelated numbered policy in the same persona can no longer fill the count, and a CA-number clash is named as a clash rather than treated as coverage." },
    ],
  },
  {
    build: 25068, date: "2026-08-13", title: "Grant scoped administrators across units",
    items: [
      { kind: "new", tool: "Restricted AUs", text: "R07 — 👤 Grant scoped administrators across units. Name the people once, tick the units once, and the grid is applied. A restricted unit with no scoped administrator is one whose members NOBODY can change, so these grants are not paperwork; and granted one person on one unit at a time, four people across eleven baseline units is 44 separate acts where the risk is not the tedium but the omission — miss one and that persona is unmanageable, which nothing announces. Units that currently have nobody scoped are flagged in the list for exactly that reason." },
      { kind: "improved", tool: "Restricted AUs", text: "Deliberately a grid rather than an “apply to all”: who may reach the Admins exclusions is not automatically who may reach the Externals ones, and a button that assumed otherwise would quietly undo the per-persona split the units exist to create. Every unit × administrator pair is its own outcome — a run where one unit refuses reports 2 of 4 rather than rounding to done, and names which unit and why." },
      { kind: "improved", tool: "Restricted AUs", text: "The directory role is activated once and each administrator resolved once, not once per grant: eleven units by four people is 44 grants but four lookups. Each unit's cached scoped-role list is dropped afterwards so the card cannot show a stale answer." },
    ],
  },
  {
    build: 25067, date: "2026-08-13", title: "The actions come to the group",
    items: [
      { kind: "new", tool: "Conditional Access groups", text: "R10 — click a group in ① Check and the overlay now lists what you can do with THAT group, each button carrying it across: ③ read its members, ④ assign it to policies, ⑥ protect it, ⑦ convert it, or ② create it if it does not exist. All of this was reachable before by opening the right tab and finding the row a second time — three steps of re-finding something already selected, with a tab strip that gave no clue which of the seven applied." },
      { kind: "improved", tool: "Conditional Access groups", text: "Only what makes sense is offered, which is most of the value: a group that does not exist yet cannot have its members read, a ROLE-ASSIGNABLE group is offered ⑦ Migrate rather than ⑥ Protect (a restricted unit would leave nobody able to edit it), and a group already in a vault is not offered protection a second time. A group that is both role-assignable and already in a unit is told it is frozen and that the unit must be left first — the order matters and getting it wrong is how the deadlock is entered rather than escaped." },
      { kind: "improved", tool: "Conditional Access groups", text: "⑤ Import members is offered as a destination but pre-selects nothing, because that step takes a whole CSV rather than one group. Promising a carry-over that cannot happen would be worse than not offering the button." },
    ],
  },
  {
    build: 25066, date: "2026-08-13", title: "Items 21 and 23 reached production",
    items: [
      { kind: "improved", tool: "All tools", text: "Production is now build 268: break-glass groups matched by local naming with the CA number winning over a name match (21), and flagged tiles sorting first in a collapsed section with the expanded choice scoped to the build (23). The gap is down to 6, 24, 25 and 26." },
    ],
  },
  {
    build: 25065, date: "2026-08-13", title: "Type the country, get the code",
    items: [
      { kind: "new", tool: "Named locations", text: "R08 — a country named location is built by typing the COUNTRY, not the code. The picker suggests from the ISO 3166-1 list and adds the match as a chip showing both the code and the name, because a wrong code is still a VALID code: the policy saves, looks right in the portal, and covers the wrong country until somebody is blocked or, worse, is not. Ireland is IE; IR is Iran. Austria is AT, Australia AU. Sweden is SE, Switzerland CH." },
      { kind: "improved", tool: "Named locations", text: "Pasting still works and is normalised in place — names, aliases and codes all become codes, so “NL, BE, Germany, UK, ie” becomes NL, BE, DE, GB, IE. Anything not recognised is NAMED and reported rather than dropped, including after the field has been rewritten: a code silently discarded is a country silently not covered, which is the same failure from the other direction. UK and EU are rejected outright — neither is an ISO 3166-1 code, and the United Kingdom is GB." },
      { kind: "improved", tool: "Named locations", text: "The 249 codes are not typed from memory, which would be exactly the mistake this prevents. They come from the ISO 3166-1 register and were then confirmed against the ICU database, which knows all 249 and 31 more — AC, AN, EU, UK, XK and the rest are exceptionally reserved, deprecated or user-assigned rather than officially assigned, and are deliberately absent." },
      { kind: "improved", tool: "All tools", text: "📖 Baseline guide and 📉 Drift watch move to 🗂 Explore & document. Both are read-only — one answers “what should be here and in what order”, the other “is it still what we signed off” — so neither belonged among the tools that write, where the guide in particular read as something that would go and do the deployment for you." },
      { kind: "fixed", tool: "Baseline guide", text: "R05 shipped without a Help section. Every other tool has one and the Help contents list is built from those headings, so the newest tool was the only one absent from Help entirely. Added: why the order is what it is, why Terms of use sits on its own (it has no Graph create API), and where the guide hands over to 🎚 Report-only impact." },
    ],
  },
  {
    build: 25063, date: "2026-08-13", title: "The baseline guide reads your tenant (R05)",
    items: [
      { kind: "new", tool: "Baseline guide", text: "📖 Baseline usage guide — roadmap item R05, beta-site only. The deployment knowledge that lived in whoever has done it before, written down as six steps that each carry the REASON they sit where they do: the persona model and its CA ranges first (read live from the catalog), groups and their restricted-AU vaults before the policies that make them worth attacking, named locations / authentication strengths / contexts before the policies that reference them by id, Terms of use before import — the one dependency with no create API — then policies imported Off on purpose, then Off → report-only → 🎚 forecast → enforced, Global last, break-glass excluded from every single one first. 🔎 Read the tenant turns each step into a readiness check that names what is missing BEFORE the step is run: n of m baseline groups and restricted units by name, the trusted-location flag, published contexts, agreements (Agreement.Read.All asked on the click; declined reads as “not read”, never as an empty tenant), per-persona coverage against the 99-policy catalog, and the Off / report-only / enforced tally. Every step links the tool that does the work. Reads only, Markdown readiness report, demo mode." },
    ],
  },
  {
    build: 25062, date: "2026-08-13", title: "An expanded section no longer outlives the release",
    items: [
      { kind: "fixed", tool: "All tools", text: "Manage the tenant opened expanded even on a fresh visit. Nothing was broken — the section was expanded because it had been expanded, once, and the choice was remembered forever. That was wrong in two ways. A release that adds or changes tools has changed what the section CONTAINS, so “show me all eleven”, decided against a different eleven, is no longer an answer to the question being asked; and an expanded section has no top, which silently defeats R09 putting what changed at the top of a collapsed one. The choice is now remembered within a build and reset by the next one." },
      { kind: "improved", tool: "All tools", text: "The old stored format was a bare list of section names. It is read once and discarded rather than migrated: it carries no build, so there is no honest way to decide whether it still applies, and one collapsed visit costs a single click." },
    ],
  },
  {
    build: 25061, date: "2026-08-13", title: "The queue lists changes, not descriptions of changes",
    items: [
      { kind: "fixed", tool: "All tools", text: "🚚 Waiting for production had grown five rows that were roadmap cards and one that was this table's own styling — documentation about the work rather than the work — and they buried the three rows anybody actually has to decide about. Roadmap cards, changelog entries and the queue itself are no longer listed at all: they describe changes rather than being them, and they travel with whatever promotion happens next, which is why a port copies the roadmap and Help along with the code. The gap is now 6, 21 and 23, which is what it always really was." },
    ],
  },
  {
    build: 25060, date: "2026-08-13", title: "The roadmap keeps what it delivered",
    items: [
      { kind: "fixed", tool: "Roadmap", text: "An item that shipped was being DELETED from the roadmap. It should move from “Next — being worked toward” into “Now”, keeping its reference: a roadmap that forgets what it delivered is only a wish list, and the reference is what lets an older note about R02 still resolve to something. 📉 Drift watch (R02), ⌨️ the command palette (R03) and flagged tiles first (R09) are restored into Now, each carrying the build it went live in. The rule is now stated in the roadmap intro so it is not left to whoever ships the next one." },
    ],
  },
  {
    build: 25059, date: "2026-08-13", title: "What changed comes first, and the queue shows only the gap",
    items: [
      { kind: "improved", tool: "All tools", text: "R09 — in a COLLAPSED home section the NEW / BETA / UPDATED tiles now sort to the front. They already claimed one of the four visible slots, but kept their position in page order, so a flagged tile sitting ninth was on screen and still read as an afterthought. Done with CSS order rather than by moving anything: nothing is reparented, expanding restores the authored order exactly, and the grid's grouping — which is meaningful — survives untouched." },
      { kind: "fixed", tool: "All tools", text: "🚚 Waiting for production listed 📉 Drift watch and ⌨️ the command palette under “staying on this channel”, describing them as having graduated. Something that has shipped is not a difference between the channels and belongs in neither list — it made a table whose entire job is “what is here and not there” read as a history. Removed, and the section now says outright that it is the gap and only the gap, with the “staying” list restricted to things that exist here and are deliberately not going." },
    ],
  },
  {
    build: 25058, date: "2026-08-13", title: "R02 and R03 went live",
    items: [
      { kind: "improved", tool: "All tools", text: "📉 Drift watch (R02) and the ⌨️ command palette (R03) are out of BETA and in production as build 267 — Drift watch taking the administrative-unit snapshot area with it. Their roadmap cards leave “Next”, and their references retire with them: R02 and R03 are not reused, so the remaining numbers keep their gaps rather than shuffling up. A reference that moved would make every older note about it wrong." },
    ],
  },
  {
    build: 25057, date: "2026-08-13", title: "Roadmap items have references now",
    items: [
      { kind: "improved", tool: "Roadmap", text: "Every roadmap item carries a reference — R01 to R26 — so one can be pointed at without quoting its title, the same way the promotion queue is worked by number. A reference belongs to its item permanently: it is never reused once the item ships, because a number that gets recycled makes every older note about it wrong. The numbers are deliberately NOT a priority order; the eras above them are what says when, and the intro says so rather than leaving it to be assumed from the sequence." },
    ],
  },
  {
    build: 25056, date: "2026-08-13", title: "Roadmap: somewhere to keep things, if you host it yourself",
    items: [
      { kind: "improved", tool: "Roadmap", text: "🐳 Self-hosting with Docker gains the reason it is worth more than a different URL. Nothing survives the tab closing today, by design — there is no server to keep it on, so a drift snapshot is a file you download and a report is a file you save. A self-hosted instance could offer an optional SQLite store holding snapshots, reports and per-tenant preferences, so a baseline signed off in March can be compared against in November without anyone having had to keep track of a JSON file. Written as opt-in and self-hosted only: the hosted site keeps storing nothing, because “nothing is kept anywhere” is worth more than the convenience — and tokens stay out of it either way, since they belong in the browser session and nowhere else." },
    ],
  },
  {
    build: 25055, date: "2026-08-13", title: "One queue number per change",
    items: [
      { kind: "fixed", tool: "All tools", text: "The promotion queue had three unrelated roadmap cards filed under a single number, which defeats the point of numbering them: “push 17” has to mean one decision, not three that happened to be written on the same day, and bundling them made it impossible to promote one without the others. Split into 17 (bulk grant scoped administrators), 19 (baseline usage guide) and 20 (self-hosting with Docker), with the break-glass naming work as 21. The rule is now written into the header of js/promote.js so the next entry cannot quietly repeat it: one item per change, and only work that must ship together shares a number." },
    ],
  },
  {
    build: 25054, date: "2026-08-13", title: "Break-glass groups by whatever they are called",
    items: [
      { kind: "improved", tool: "Restricted AUs", text: "＋ Bulk add on the break-glass unit now finds groups named the way tenants actually name them — Emergency_Access1, Emergency_Access2, EmergencyAccess, Break-Glass, BG-… — rather than only the baseline's own CAB-SEC-U-BreakGlass. Two changes were needed: the name rule matches on intent, and the group query looks under those prefixes too, since a group called Emergency_Access1 was not being READ at all, only unmatched. Anything holding the accounts that bypass every policy belongs in the same vault whatever it has been called." },
      { kind: "fixed", tool: "Protect exclusions", text: "The CA NUMBER now wins over a name match, in every tool that routes. CAB-SEC-U-CA101-EmergencyAccess is an Admins exclusion group that somebody filed deliberately, and a coincidence of wording should not send it to the break-glass vault — the break-glass and frontline name rules are the fallback for groups carrying no number at all. “Emergency Response Team” is still not offered: it is neither." },
      { kind: "improved", tool: "Restricted AUs", text: "Help now says plainly that bulk add offers GROUPS, and warns against adding the break-glass user accounts themselves — a Global Administrator inside a restricted unit cannot have their password reset by anybody, which is precisely what has to work during the incident those accounts exist for." },
    ],
  },
  {
    build: 25053, date: "2026-08-13", title: "Roadmap: a baseline guide, and self-hosting",
    items: [
      { kind: "improved", tool: "Roadmap", text: "Added 📖 Baseline usage guide. The toolset can build the baseline but cannot say what it IS or what order to do it in, so that knowledge lives in whoever has done it before — the least durable place to keep it. The card records an in-app guide that reads the tenant while it explains: what each persona covers and its CA range, the dependency order with the reason for each step rather than just the sequence, and a readiness check per step that says what is missing BEFORE you run it." },
      { kind: "improved", tool: "Roadmap", text: "Added 🐳 Self-hosting with Docker. ENCA is static files and a browser, so it is trivially self-hostable — and a tool that reads Conditional Access is exactly what an organisation will want served from its own infrastructure whatever the code does. A published nginx image plus a compose example, pairing with the single-tenant app registration already available. The card leads with the one step that cannot be automated: every host must be registered as a SPA redirect URI, which is the omission that produces the confusing sign-in error." },
    ],
  },
  {
    build: 25052, date: "2026-08-13", title: "Drift watch sees the vaults",
    items: [
      { kind: "new", tool: "Drift watch", text: "Administrative units are now a snapshot area. They live nowhere near the Conditional Access blade, but a restricted unit is what stops a tenant-wide Groups Administrator adding somebody to an exclusion group — so a group quietly leaving one widens the bypass surface exactly as much as editing the policy would, and until now nothing in the toolset would have noticed it happen. Members and scoped role grants are captured with the units; the read is a ladder, so a tenant that rejects the $expand still gets the units themselves, which is enough to catch the worst case of one being deleted." },
      { kind: "new", tool: "Drift watch", text: "Ranked to match what the change means rather than how big it looks. A MEMBER REMOVED from a restricted unit is Critical — from that moment any tenant-wide Groups Administrator can add themselves to that exclusion group. A SCOPED ADMINISTRATOR ADDED is High: somebody new can now edit the protected groups, and an over-scoped unit is the failure worth shouting about, where one that lost an administrator is a management problem. A unit DELETED is Critical. The isMemberManagementRestricted flag is immutable, so if it ever appears to have moved, the object is not the one you snapshotted — also Critical." },
      { kind: "improved", tool: "Drift watch", text: "The GUID→name map now includes the administrative units, so a change reads as “a member left CAB-SEC-RMAU-ADM-Exclusions” rather than as two GUIDs. AdministrativeUnit.Read.All is asked for on the click like every other on-demand scope; declining it never blocks the snapshot — the area is reported as not captured, which is the one thing this tool must never round to “no drift”." },
    ],
  },
  {
    build: 25051, date: "2026-08-13", title: "Restricted AUs is out of BETA",
    items: [
      { kind: "improved", tool: "Restricted AUs", text: "The BETA chip comes off the tile, the tool header, the Help heading and the baseline panel. It shipped to production in build 253 and has since gained the per-persona baseline, bulk add, frozen-group detection and routing that the rest of the toolset now depends on — a tool other tools rely on should not still be labelled provisional." },
      { kind: "fixed", tool: "Restricted AUs", text: "The beta tile also carried an “only here” chip claiming the tool runs on the beta channel and not in production. That stopped being true at build 253, twelve production releases ago; the chip was simply never removed. Only 📐 CIS Benchmark and 📉 Drift watch carry it now, and for both of them it is accurate." },
      { kind: "improved", tool: "Roadmap", text: "Restricted AUs moves out of “Next — being worked toward” and into “Now”, where it belongs." },
    ],
  },
  {
    build: 25050, date: "2026-08-13", title: "Roadmap: bulk grant scoped administrators",
    items: [
      { kind: "improved", tool: "Roadmap", text: "Added 👤 Bulk grant scoped administrators. Members can be bulk-added to a persona vault since build 25047, but the people who may manage them still cannot: a scoped role is granted one administrator, on one unit, at a time — four people across eleven units is 44 separate grants. The risk is not the tedium but the gap, because a restricted unit with no scoped administrator is one whose members NOBODY can change. The card also records that the tool should show current grants across all units together, since “who can manage the Externals exclusions?” currently means opening eleven cards." },
    ],
  },
  {
    build: 25049, date: "2026-08-13", title: "Three items reached production",
    items: [
      { kind: "improved", tool: "All tools", text: "Production is now build 265: the Import protection preflight and group placement (item 11), the roadmap card for country-name to ISO-code lookup (15), and the persona work — Factory workers at CA1200, the workload-identity vault, and ＋ Bulk add (16). Item 13's roadmap card went with them: it had been cleared from this queue back at build 261 without ever being ported, which is exactly what the header of js/promote.js warns about, so the roadmap was diffed against production rather than taken on the queue's word. Only item 6 is left waiting." },
    ],
  },
  {
    build: 25048, date: "2026-08-13", title: "Demo import placement read the wrong field",
    items: [
      { kind: "fixed", tool: "Import", text: "The simulated placement shown in demo mode still read a group's vault from info.persona, which build 25046 stopped setting when routing moved to the CA number in the group's own name — so every group in the demo report came back “no persona could be read”, describing a failure that a real run would not have. Reads info.code now. Only demo output was affected; a real import placed groups correctly throughout." },
    ],
  },
  {
    build: 25047, date: "2026-08-13", title: "Fill a persona vault in one go",
    items: [
      { kind: "new", tool: "Restricted AUs", text: "A baseline persona unit gains ＋ Bulk add — it finds this tenant's security groups whose CA number falls in that persona's range and adds the ticked ones in one run, matched by the same rule ⑥ Protect routes by so the two cannot disagree. Adding twenty groups one at a time through the type-ahead is the same decision twenty times, and the failure mode is not noticing you stopped at nineteen. A unit that is not one of the baseline personas offers nothing, because there would be no persona to gather." },
      { kind: "improved", tool: "Restricted AUs", text: "What CANNOT be added is listed as prominently as what can, each with its reason, because those rows need a different action rather than another attempt: a role-assignable group (it would be frozen — convert it with ⑦ Migrate first), a Microsoft 365, mail-enabled security or distribution group (only cloud security groups may be members of a restricted unit), one already in this unit, and one already in ANOTHER restricted unit — that last is not a duplicate but a widening, since a scoped administrator on any unit an object belongs to can manage it." },
      { kind: "fixed", tool: "Restricted AUs", text: "Added Rmau.codeForAu. Working out which persona an administrative unit belongs to was briefly attempted with the group-name rule, which reads a CA number — and an administrative unit's name has none, so every unit looked like “not a persona unit”. Caught before shipping: the panel appeared for nothing at all." },
    ],
  },
  {
    build: 25046, date: "2026-08-13", title: "Two personas the numbering knew about and the baseline did not",
    items: [
      { kind: "fixed", tool: "List Policies", text: "CA1200–CA1299 is the FACTORY WORKERS persona, but the persona table stopped at CA1100, so those policies grouped under a heading that read “CA1200+” — a range with no name, which is how a persona becomes invisible in a review. Named now, and the FW vault gains its CA range: it was matched only by group name before, so a CA1250 exclusion group routed nowhere." },
      { kind: "new", tool: "Restricted AUs", text: "CAB-SEC-RMAU-WLI-Exclusions joins the baseline for workload identities (CA900–CA999), which had no vault at all — eleven units now, still comfortable against the 100-unit tenant limit. It will often be empty and that is correct rather than a mistake: those policies target SERVICE PRINCIPALS, and a service principal cannot be a member of an administrative unit — only users, groups and devices can. The unit holds whatever exclusion GROUPS the range uses, which is worth separating because they gate the automation that runs with nobody behind it." },
      { kind: "improved", tool: "Import", text: "Import now decides a group's vault with the same single rule ⑥ Protect uses — the CA number in the group's own name — instead of inferring it from the personas of the policies that reference it. Inference could not answer for the break-glass group (every persona excludes it) and had no answer at all when the referencing policies were not part of the selection. Persona inference survives only as the fallback for a name carrying no CA number." },
      { kind: "fixed", tool: "Restricted AUs", text: "A scoped role member could show a raw GUID where the role name belongs. The id→name map is read once per session from /directoryRoles, which lists only ACTIVATED roles — so a role activated after that read, by this very tool granting an administrator on a unit created minutes earlier, was missing from it and the card printed the id. Unknown ids are now looked up individually; if even that fails the id is still shown, because a wrong name would be worse than an ugly one." },
    ],
  },
  {
    build: 25045, date: "2026-08-13", title: "Where a group actually lives, without hunting for it",
    items: [
      { kind: "fixed", tool: "Protect exclusions", text: "A baseline exclusion group that no policy currently references was not listed at all, so its protection state was unreachable — CAB-SEC-U-CA001-Exclusion could be sitting frozen inside the Global unit and nothing anywhere in the app would say so. The candidate list now also includes groups the baseline expects and that are named like exclusion groups, marked “not referenced”. They are never pre-selected and select-all skips them: they are there to be seen, not acted on by default." },
      { kind: "new", tool: "Conditional Access groups", text: "① Check gains a PROTECTION column — 🔒 the unit the group is in, “not in a unit”, or 🧊 frozen when it is role-assignable and restricted at once. Answering “where does this group live?” previously meant knowing to open ⑥ Protect and run a scan there, which is not a thing anyone should have to know." },
      { kind: "improved", tool: "Protect exclusions", text: "Administrative-unit membership is read in ONE call for the whole tenant ($expand=members on /administrativeUnits) instead of one call per candidate group. The old shape would have made the scan cost grow with the baseline now that unreferenced groups are included. A failed read shows “unknown” rather than “unprotected” — the reassuring answer is the one that must never be a guess — and it cannot cost you the group scan." },
      { kind: "fixed", tool: "Restricted AUs", text: "On an administrative-unit card the ✕ remove button dropped onto a line of its own as soon as a member carried two chips (group + frozen), reading as a stray button attached to nothing. It now sits at the right of its row whatever the chip count." },
    ],
  },
  {
    build: 25044, date: "2026-08-13", title: "The Protect search box actually searches",
    items: [
      { kind: "fixed", tool: "Protect exclusions", text: "The search box did nothing while you typed. Its handler was attached to the CHANGE event rather than INPUT, and a text field fires change only when it loses focus — so the list stayed exactly as it was, however much you typed, until you clicked elsewhere. The type-ahead suggestions worked throughout, which made it look alive while the list underneath ignored every keystroke. Also shipped to production as build 262." },
      { kind: "fixed", tool: "Protect exclusions", text: "The test meant to cover this set the search term in memory and re-rendered, so it exercised the filter but never the event that reaches it. It now types into the real field and dispatches a real input event — and fails against the previous build, which is the only way to know a regression test tests anything." },
    ],
  },
  {
    build: 25043, date: "2026-08-13", title: "Roadmap: type the country, get the code",
    items: [
      { kind: "improved", tool: "Roadmap", text: "Added 🌐 Type the country, get the code. A country named location takes two-letter ISO 3166-1 codes typed by hand, and a wrong code is still a VALID code — the policy saves, looks right, and covers the wrong country until somebody is blocked or, worse, is not. Ireland is IE; IR is Iran. The plan is a type-ahead over the full ISO list that matches on country name and fills the code in, rejecting anything that is not a real code at entry rather than after the fact." },
    ],
  },
  {
    build: 25042, date: "2026-08-13", title: "Two more items reached production",
    items: [
      { kind: "improved", tool: "All tools", text: "Production is now build 261. Item 14 (per-persona routing in ⑥ Protect, the search box, and frozen-group detection) and item 13 (the roadmap card) have shipped, so the queue is down to item 11 — the Import protection preflight — and item 6, your own single-tenant app registration. The per-channel release-note fix went out separately as build 260." },
    ],
  },
  {
    build: 25041, date: "2026-08-13", title: "Release notes stopped appearing in production",
    items: [
      { kind: "fixed", tool: "All tools", text: "The What's-new popup had gone permanently silent in production on any browser that had also opened the beta site. Both channels wrote the “last seen build” to one localStorage key while their build numbers come from two incompatible series — production counts 259, beta counts 25040 — so the check “have you already seen this?” compared 25040 against 259, decided yes, and returned. Not for one release: for every future one, because a production build number can never overtake a beta number. The marker is now per channel, and a value from the wrong series reads as “not seen”, so a browser already stuck heals itself on the next visit rather than needing its storage cleared. Beta additionally adopts the old value when it was a beta number, so nobody is shown a release note twice." },
    ],
  },
  {
    build: 25040, date: "2026-08-13", title: "Every exclusion group to its own vault",
    items: [
      { kind: "fixed", tool: "Protect exclusions", text: "⑥ Protect filed every selected group into ONE administrative unit chosen from a dropdown, which quietly undid the point of having a unit per persona. Protect CA001 and CA101 in the same run and the Admins exclusion group landed in the Global vault, handing the Global vault's scoped administrators control of policies they have nothing to do with. Each group is now routed by the CA number in its name — CA001 to GLO, CA101 to ADM, CA1001 to DevOps — and the destination is shown per row before anything is written. The four-digit numbers were checked: CA1001 resolves to DevOps, not to CA001." },
      { kind: "improved", tool: "Protect exclusions", text: "Nothing is filed by proximity. A group whose persona unit does not exist yet, or whose name carries no CA number the baseline recognises, is SKIPPED and named rather than placed in whichever unit was nearest — and the summary separates the two reasons, because they need different fixes. The fallback unit is now unset by default: it used to default to the first restricted unit in the list, which is Global on most tenants, so an unrecognised group could be filed into the Global vault by nothing more than list order." },
      { kind: "improved", tool: "Protect exclusions", text: "Scoped administrators are granted on EVERY unit the run wrote to rather than one of them — with the groups now spread across several persona units, an administrator scoped to only the first would be unable to manage most of what they had just been named for. Each grant is a separate line in the log and the report. The change report gains a per-unit breakdown and an administrative-unit column." },
      { kind: "new", tool: "Protect exclusions", text: "A search box above the list, with type-ahead over the group names. It narrows what the scan already found — no directory lookup — and select-all now applies to what is visible rather than to the whole list hiding behind the filter." },
      { kind: "new", tool: "Restricted AUs", text: "🧊 FROZEN groups are now detected. A group that is role-assignable AND sits in a restricted unit can have its members changed by nobody: only Global Administrator and Privileged Role Administrator may edit a role-assignable group's membership, and a restricted unit blocks exactly those two. ENCA has refused to create that state since build 254, but it can be inherited from a tenant configured earlier or from the portal — and nothing looked at what was already inside a unit. The administrative-unit member read now asks for isAssignableToRole (it never did, which is the only reason this was invisible), and the deadlock is called out on the AU card, in ⑥ Protect's protection column, and on the ⑦ Check row. Both flags are immutable, so the way out is to remove the group from the unit — which restores Global / Privileged Role Administrator — and then convert it with ⑦ Migrate." },
    ],
  },
  {
    build: 25039, date: "2026-08-13", title: "Roadmap: flagged tiles first",
    items: [
      { kind: "improved", tool: "Roadmap", text: "Added 🔝 Flagged tiles first in a collapsed section. Today a flagged tile claims one of the four visible slots but keeps its position in page order, so it can be on screen and still read as an afterthought — and a section with five flagged tools loses one below the fold. The plan is to lift them to the top of the collapsed view, newest first, and restore normal order on expand." },
    ],
  },
  {
    build: 25038, date: "2026-08-13", title: "Break-glass gets a vault of its own",
    items: [
      { kind: "new", tool: "Restricted AUs", text: "A tenth unit joins the baseline: CAB-SEC-RMAU-BreakGlass. CAB-SEC-U-BreakGlass is excluded from very nearly every policy in the baseline, so it belongs to no single persona — and that is precisely the argument for giving it its own unit rather than filing it under Global. Whoever can edit that group can walk through every policy at once, so it deserves a shorter list of scoped administrators than anything else. The name deliberately carries no -Exclusions suffix, because the unit holds the emergency access group itself rather than a persona's exclusions." },
      { kind: "improved", tool: "Import", text: "The break-glass group is now placed by NAME rather than by inferring a persona from the policies that reference it. Inference could only ever call it ambiguous — correctly, since every persona excludes it — which meant the one group most worth protecting was the one guaranteed to be left unplaced. The preflight also offers the break-glass unit whenever the backup contains that group, even though no policy name mentions a break-glass persona." },
      { kind: "improved", tool: "Restricted AUs", text: "Help now warns against adding the break-glass USER ACCOUNTS to a restricted unit. A Global Administrator inside one cannot have their password reset by anybody, because no role that can reset a Global Administrator's password can be assigned at administrative-unit scope — recovery means removing the account from the unit first, which is the opposite of what you want during an incident. Protect the group's membership; leave the accounts out." },
    ],
  },
  {
    build: 25037, date: "2026-08-13", title: "Three more items reached production",
    items: [
      { kind: "improved", tool: "All tools", text: "Production is now build 258. Items 8 (pickers above their lists on an administrative unit card) and 10 (one restricted administrative unit per persona, with the derived-check fix from build 25036) have shipped, and item 9 turned out to have gone to production back in build 256 without the queue being told — the exact failure this list warns about in its own header, so the numbers were reconciled against what main actually contains rather than against what the queue claimed. Item 11 (the Import protection preflight) now stands alone, since its dependency is live." },
    ],
  },
  {
    build: 25036, date: "2026-08-13", title: "The baseline check no longer offers to create what is already there",
    items: [
      { kind: "fixed", tool: "Restricted AUs", text: "After creating the nine units the panel could still read “0 present · 9 missing” and offer to create them again, while the cards immediately below it showed all nine sitting in the tenant. The check was computed once and cached on the panel's state, so ⟳ Refresh — and any other re-render — updated the list of units without updating the verdict about them. The check is now derived on every render from the units currently loaded, so the panel and the cards can no longer disagree." },
      { kind: "improved", tool: "Restricted AUs", text: "Units created in this session are held as present even if a subsequent read does not show them yet. Directory writes are not read-your-writes consistent, so a re-read seconds after a create can legitimately come back without them — and a panel that offers to create what it has just created is worse than one running a few seconds behind the tenant. Ticks you made are kept across the refresh, minus anything that is no longer missing." },
    ],
  },
  {
    build: 25035, date: "2026-08-13", title: "Import checks the vaults before it fills them",
    items: [
      { kind: "new", tool: "Import", text: "A protection preflight sits above the policy list. It checks that a restricted administrative unit exists for each persona your selection actually touches — usually two or three, not all nine — and offers to create the missing ones, restricted, with you scoped as Groups Administrator. Creating them is a separate click from Import on purpose: creating administrative units and granting yourself a role is a different kind of act from restoring policies and should not ride along inside a button labelled Import. It never blocks the import either — skip it and everything still lands, just unprotected, and the report names each group." },
      { kind: "new", tool: "Import", text: "Every group the import CREATES is added to its persona's restricted unit, so a tenant-wide Groups Administrator cannot afterwards widen a Conditional Access exclusion. A group that already existed is left alone — it may be where it is on purpose, and that is not the import's decision. A group used by TWO personas is not placed either: an object can sit in several restricted units and a scoped administrator on any one of them can manage it, so filing a shared group under one persona would hand that persona's administrator control of the other's exclusions, and filing it under both would hand it to either. The report names every unplaced group and says which of the two reasons applies." },
      { kind: "fixed", tool: "Import", text: "The import report claimed every group it created was “(assigned, role-assignable)”. That stopped being true in build 254, when the baseline moved off role-assignable groups — a role-assignable group's members can only be changed by Global Administrator or Privileged Role Administrator, neither of which can be assigned at administrative-unit scope, so such a group inside a restricted unit has nobody who can edit it. The groups were already being created correctly; only the report was wrong, and it is the sort of line that gets quoted into a design document." },
      { kind: "improved", tool: "Import", text: "A failed placement is reported, never swallowed: the group exists and the policies will use it either way, so nothing about the tenant would reveal the gap. Each one is listed as “the group exists and is in use, but is not protected”. If the administrative units cannot be read at all, the panel says it could not check rather than reporting everything present." },
    ],
  },
  {
    build: 25034, date: "2026-08-13", title: "Help catches up with the baseline panel",
    items: [
      { kind: "fixed", tool: "Restricted AUs", text: "The Help section still described the tool as it was before build 25033 — it said nothing about the persona baseline check, so the first thing the tool now shows was the one thing the documentation did not mention. Help now covers why there is one unit per persona rather than one shared vault, that creating a unit also grants you Groups Administrator scoped to it and why that second half is not optional, and what to do about a name already taken by a non-restricted unit. The permissions footnote also notes that directory writes are not read-your-writes consistent, so a unit that has just been created may lag the list below it." },
    ],
  },
  {
    build: 25033, date: "2026-08-13", title: "One restricted administrative unit per persona",
    items: [
      { kind: "new", tool: "Restricted AUs", text: "The tool now opens with a BASELINE panel that checks the tenant for the nine administrative units the baseline expects — CAB-SEC-RMAU-GLO / ADM / INT / EXT / GUESTUSERS / GUESTAdmins / SA / DevOps / FW-Exclusions — and offers to create the missing ones. One unit per persona is the point: a scoped administrator for the Admins exclusions should not be able to touch the Externals exclusions, and a single shared unit gives exactly that. Each unit is created with isMemberManagementRestricted, and the account running it is granted Groups Administrator scoped to the unit in the same step — an administrative unit with no scoped administrator is a vault nobody can open, because the restricted flag is precisely what blocks the tenant-wide roles. Select all, tick individually, or produce a Markdown report of the current state." },
      { kind: "new", tool: "Restricted AUs", text: "A name clash is called out rather than silently skipped. If an administrative unit already exists under an expected name but WITHOUT the restricted flag, it is shown as “name taken — not restricted” and is not offered for creation: the flag is set at creation and is immutable, so that unit cannot be upgraded. The fix is to rename it and create a restricted replacement, or to adopt a different name for the persona — and the report says so in as many words." },
      { kind: "improved", tool: "Restricted AUs", text: "The creation log survives the re-read that follows it. Each unit reports its two outcomes separately — created, and scoped administrator granted — because a unit that exists but has no administrator is a real half-outcome, not a failure, and it is the case most worth reading. Directory writes are not read-your-writes consistent, so the summary is carried over from what actually happened rather than inferred from the list that is re-fetched afterwards." },
    ],
  },
  {
    build: 25032, date: "2026-08-12", title: "Sections collapse again",
    items: [
      { kind: "fixed", tool: "All tools", text: "Manage the tenant and Analyse & simulate started EXPANDED. Cause: flagged tiles (NEW / BETA / UPDATED) were exempt from the collapse and sat on top of the four-tile budget rather than inside it — and with six flagged tools in one section that meant ten of eleven tiles showing, which is the opposite of collapsing. Flagged tiles now claim the four slots FIRST, in page order, but do not add to them, so both sections start collapsed as intended. Anything flagged that still does not fit is counted on the button — “Show 7 more · 2 new or beta” — so it is announced rather than silently buried. Tile order never changes; only visibility does." },
    ],
  },
  {
    build: 25031, date: "2026-08-12", title: "The picker comes before the list",
    items: [
      { kind: "improved", tool: "Restricted AUs", text: "On an administrative-unit card, the add-member box and the grant-a-scoped-administrator row now sit ABOVE their lists instead of below them. A protected AU can hold dozens of groups, and with the list first the input you opened the card to use was pushed off the bottom — you scrolled past everything to reach the one control that does something. Both sections read heading → picker → list now, and the empty scoped-role message says “grant one above” to match." },
    ],
  },
  {
    build: 25030, date: "2026-08-12", title: "Six items reached production",
    items: [
      { kind: "improved", tool: "All tools", text: "Production is now v1.0.254. Items 1, 2, 3, 4, 5 and 7 have been re-landed there and are removed from 🚚 Waiting for production: no longer creating role-assignable groups, ⑥ Protect refusing them (with select-all and ⟳ Re-check), the ⑦ Migrate wizard, the new ② Create model with an optional restricted AU, the ③ Members add bar, and the two roadmap cards. What remains on this channel: item 6, your own single-tenant app registration — plus the CIS Benchmark and this queue itself, both beta-only by design and now listed as such rather than left to look forgotten." },
    ],
  },
  {
    build: 25029, date: "2026-08-12", title: "Re-check protection without starting over",
    items: [
      { kind: "improved", tool: "Protect exclusions", text: "\u27f3 Re-check protection sits next to the Protect button. The protection column is a point-in-time read \u2014 somebody may have protected a group from the portal, \u2466 Migrate may have replaced one, or an earlier run may have half-succeeded \u2014 and until now the only way to refresh it was to leave the tab and rescan, losing the selection you had built. It re-reads each candidate\u2019s administrative-unit membership and the list of restricted AUs (one may have been created since), keeps your selection, and drops any group that is protected now, whose checkbox goes disabled in the same pass. A group whose re-read fails keeps its previous answer rather than being reported as unprotected." },
    ],
  },
  {
    build: 25028, date: "2026-08-12", title: "Picking a suggestion sticks",
    items: [
      { kind: "fixed", tool: "Restricted AUs", text: "Choosing a name from the scoped-administrator suggestions filled the field and then immediately reopened the dropdown over it, so the choice looked as though it had not taken. Cause: selecting from a <datalist> fires the same input event as typing does, so the pick re-ran the directory query, rewrote the options, and the browser reopened the list. A query is now skipped when the field exactly matches an option already offered \u2014 which means the value came from the list rather than the keyboard. Typing something new still searches, so nothing is lost." },
      { kind: "fixed", tool: "Conditional Access groups", text: "The same fix on the \u2462 Members \u002b Add bar (user and group) and on the Restricted AUs add-member box \u2014 all four type-ahead fields in the tool behaved this way, so all four are guarded rather than only the one that was reported." },
    ],
  },
  {
    build: 25027, date: "2026-08-12", title: "A list of what is waiting for production",
    items: [
      { kind: "new", tool: "All tools", text: "Help gains 🚚 Waiting for production, visible ONLY on the beta channel — the same non-production host test the BETA ribbon uses, so nobody on enca.limon-it.nl sees a list of things they do not have. It shows both build numbers and every promotable change as a NUMBERED row with what it is, why it matters, the beta builds it spans, the files it touches, and a risk rating: high means a real problem in production until it lands, medium a missing capability with nothing broken, low convenience or documentation. The numbers are stable and hand-assigned so a change can be named out loud — \u201cpush number 3 to main\u201d. A second list records what is deliberately NOT promoted (today the CIS Benchmark) so the absence reads as a decision rather than an oversight. It is hand-maintained in js/promote.js, because the app is static files in a browser and cannot read git or diff two branches \u2014 the section says so itself, and tells you to trust the changelog and the build numbers over the table if they ever disagree." },
    ],
  },
  {
    build: 25026, date: "2026-08-12", title: "Stop creating role-assignable groups",
    items: [
      { kind: "improved", tool: "Conditional Access groups", text: "The baseline no longer creates role-assignable groups. The default changed at the source: Assign.createGroup used to make every ASSIGNED group role-assignable unless told otherwise, which is why the whole estate ended up that way \u2014 it now creates an ordinary security group, and only an explicit roleAssignable:true still asks for one. The \u2461 Create builder drops the checkbox and gains a PROTECTION section instead: assigned or dynamic, with an optional placement in a restricted management administrative unit (existing one, or create the default). The order trap is stated rather than discovered \u2014 once a group is in the AU only an AU-scoped role can add members, so for an assigned group you add members first and protect afterwards, while a dynamic group fills itself from its rule and is safe to protect at creation." },
      { kind: "improved", tool: "Conditional Access groups", text: "\u21bb Recreate role-assignable is removed, and its modal with it rather than left dead in the file where it would be one wire away from creating them again. The \u2460 Check drift flag is INVERTED: a plain assigned group used to be reported as drift for not being role-assignable, which is now backwards \u2014 a role-assignable group is the one with somewhere to go, and its row carries a button into \u2466 Migrate. MS Learn\u2019s create-the-missing-group fix also stops asking for role-assignable." },
      { kind: "improved", tool: "All tools", text: "New on the roadmap: \ud83e\uddf9 Retire role-assignable groups everywhere, marked started \u2014 with what is done and what is not. Still carrying the old shape: the bundled group templates and the baseline catalog, the MS Learn and CIS checks, Group Analyzer and the documentation exports, and the persona import path, which should create protected groups directly instead of leaving protection as a later step. Production keeps creating role-assignable groups until this reaches it." },
    ],
  },
  {
    build: 25025, date: "2026-08-12", title: "Roadmap: group actions where you are already looking",
    items: [
      { kind: "improved", tool: "All tools", text: "New on the roadmap: \ud83c\udf9b Group actions where you are already looking. Clicking a group in \u2460 Check opens a card that only READS \u2014 object id, type, the policies that include or exclude it, its members. Everything you might then want to DO lives on a different numbered tab, so you close the card, find the right step, and hunt for the group again. List Policies already solves this: every policy card carries its own Documentation, Backup, Assign and Policy-state buttons. The plan is the same treatment for a group \u2014 create (\u2461), members (\u2462), assign (\u2463), import members (\u2464), protect (\u2465), migrate (\u2466), disable nesting, and open it in \ud83d\udd17 Group Analyzer \u2014 with each action offered only when it actually applies, so a role-assignable group is not offered \u2465 Protect and one already in a restricted AU is not offered it twice." },
    ],
  },
  {
    build: 25024, date: "2026-08-12", title: "The add bar fills in the obvious answer",
    items: [
      { kind: "improved", tool: "Conditional Access groups", text: "\u2462 Members: when only one group\u2019s members are loaded, the add bar fills that group in \u2014 there is only one possible answer, so making you pick it was busywork \u2014 and the hint says so. With several groups loaded it keeps whatever you used last, but only if that group is still loaded; otherwise it clears the field rather than leaving a stale name behind, because guessing among several groups is how a member lands in the wrong exclusion." },
    ],
  },
  {
    build: 25023, date: "2026-08-12", title: "Select all in Protect, and honest wording about role-assignable groups",
    items: [
      { kind: "improved", tool: "Protect exclusions", text: "Select-all / deselect-all above the exclusion-group list. \u201cAll\u201d means all SELECTABLE: a role-assignable group or one already inside a restricted AU has a disabled checkbox, so they are neither counted nor toggled \u2014 an \u2018all\u2019 that includes rows you cannot tick is a lie, and the counter says how many cannot be added." },
      { kind: "fixed", tool: "Protect exclusions", text: "The list header still read \u201crole-assignable groups are already modifiable only by privileged roles\u201d, which implied adding them was merely unnecessary. It is not: a restricted AU blocks Global Administrator and Privileged Role Administrator, the only roles that can edit a role-assignable group\u2019s members, so a group carrying both protections has nobody who can change them. The header now says they cannot be added and points at \u2466 Migrate to convert them first." },
    ],
  },
  {
    build: 25022, date: "2026-08-12", title: "Add a member without leaving the matrix",
    items: [
      { kind: "new", tool: "Conditional Access groups", text: "\u2462 Members gains an \u002b Add bar. Type two letters and the directory suggests users by display name or UPN; the group side offers the groups whose members are already loaded, so the matrix can show the result immediately instead of asking you to re-read. The new member appears straight away and the group is then re-read to confirm it \u2014 directory writes are not read-your-writes consistent, so the optimistic row stands if the read has not caught up. Adding someone already in the group says so rather than failing, and an unknown group or an empty field is refused before any write." },
      { kind: "improved", tool: "Conditional Access groups", text: "\u2466 Migrate keeps the restricted-AU choice, the nesting toggle, the acknowledgement and the Migrate button pinned to the bottom of the panel while you scroll the group list. Picking the last of forty groups no longer means scrolling back down to find the button." },
    ],
  },
  {
    build: 25021, date: "2026-08-12", title: "Migrate asks before it scans, and looks like the rest of the tool",
    items: [
      { kind: "improved", tool: "Conditional Access groups", text: "\u2466 Migrate scanned the moment you opened the tab, which is the wrong manners for the most expensive read in the tool \u2014 it checks every role-assignable group for directory-role assignments and restricted-AU membership, and counts each one\u2019s members. A \u25b6 Scan button now starts it, exactly like \u2465 Protect: a scan in flight survives navigating away, the result stays until an explicit rescan, and the gate says what will be read and that nothing is written." },
      { kind: "improved", tool: "Conditional Access groups", text: "The wizard is laid out like the rest of Conditional Access groups \u2014 .cg-panel sections with the same uppercase headings and the same scrolling pick list \u2014 instead of borrowing Drift watch\u2019s card styling, which made step \u2466 look like a different tool bolted on. A failed scan now offers \u25b6 Try again in the same panel style rather than a bare error line." },
    ],
  },
  {
    build: 25020, date: "2026-08-12", title: "Say how many members are about to move",
    items: [
      { kind: "improved", tool: "Conditional Access groups", text: "\u2466 Migrate\u2019s step 3 read \u201cCopy the members across\u201d with no number, because the group scan does not load members \u2014 so the one figure worth checking before migrating a break-glass group was missing. The scan now counts them, and counts them the SAME WAY THE COPY READS THEM: direct members of every type, via /groups/{id}/members. The \u2462 Members tab deliberately counts something else (transitiveMembers of type user), and quoting that number here would have promised a total the copy does not move. The step also now says the archived group keeps its own copy \u2014 the migration copies rather than moves, which is exactly what makes the archived original a working rollback. Where the count cannot be read the step says so instead of silently omitting it." },
    ],
  },
  {
    build: 25019, date: "2026-08-12", title: "Migrate in stages if you want to",
    items: [
      { kind: "improved", tool: "Conditional Access groups", text: "\u2466 Migrate gains a select-all / deselect-all control above the list, with a live \u201cN of M selected\u201d count that follows the individual checkboxes rather than drifting from them." },
      { kind: "improved", tool: "Conditional Access groups", text: "Placing the new groups in a restricted AU is now optional. Untick it and the migration converts the groups \u2014 recreated as plain, members carried, policies repointed \u2014 and stops there, so you can verify the membership before restricting who may manage it. The step list, the acknowledgement text and the Markdown report all follow the choice instead of promising something that will not happen, and the wizard is explicit that a converted-but-unplaced group is an ordinary group any tenant-wide Groups Administrator can edit. Finishing later needs nothing new: they are plain groups now, so \u2465 Protect picks them up like any other \u2014 the results screen carries a button straight to it." },
    ],
  },
  {
    build: 25018, date: "2026-08-12", title: "Migrate the baseline off role-assignable groups",
    items: [
      { kind: "new", tool: "Conditional Access groups", text: "\u2466 Migrate (BETA) moves the baseline from role-assignable groups to a restricted management administrative unit. Role-assignable was only ever used here for a side effect \u2014 membership reachable only by Global Administrator or Privileged Role Administrator \u2014 and a restricted AU does that better, because it lets you NAME who may manage the groups. It also sheds the role-assignable costs: the 500-per-tenant cap, no dynamic membership, no control over nesting. The two cannot be combined, which is what forces a migration rather than simply protecting in place. isAssignableToRole is immutable, so each group is RECREATED, and the order is the safety property: rename the current group aside as \u201c(migrated YYYY-MM-DD)\u201d, create a plain group under the original name with nesting disabled by default, COPY THE MEMBERS, add the new group to every policy, remove the old one, and only then place the new group in the restricted AU. Members move before the AU placement because afterwards only an AU-scoped role could add them; the new group joins each policy before the old one leaves, so no exclusion ever briefly disappears. Skipped with the reason shown: a group that holds a directory role (a plain group cannot carry one), one already inside a restricted AU, one missing from the tenant, one already plain \u2014 and one whose role check failed, which is skipped rather than risked. Typed acknowledgement, live per-group progress, Markdown report, and the archived originals keep their members as your rollback until you delete them from \ud83e\uddf9 Archived groups." },
      { kind: "improved", tool: "Conditional Access groups", text: "\ud83e\uddf9 Archived groups now also finds the \u201c(migrated \u2026)\u201d leftovers the new wizard creates, so the housekeeping that deletes them is the same one you already use for (legacy \u2026), (nesting \u2026) and -static-\u2026 archives." },
    ],
  },
  {
    build: 25017, date: "2026-08-12", title: "Two protections that cancel each other out",
    items: [
      { kind: "fixed", tool: "Protect exclusions", text: "The tool would let you put a ROLE-ASSIGNABLE group into a restricted management administrative unit. Do that and nobody can change its members again: a role-assignable group admits only Global Administrator or Privileged Role Administrator (owners aside), a restricted AU blocks exactly those two, and neither role can be assigned at AU scope. For a break-glass exclusion group, discovering that during an incident would be the worst possible moment. Such groups were already left unticked, but the reason given was wrong \u2014 \u201calready modifiable only by privileged roles; adding it is optional\u201d \u2014 and nothing stopped you ticking one. Now the checkbox is disabled, the row says plainly what would happen, and the write filters them out as well, because a selection can survive a rescan. It is recoverable if you already did it: Global Administrator and Privileged Role Administrator can still manage the AU itself, so remove the group from the restricted AU and its membership becomes editable again (allow up to 30 minutes for protections to lift)." },
      { kind: "improved", tool: "Conditional Access groups", text: "The \u2465 Protect help and the Restricted AUs help both state the mutual exclusion, and which to choose: for a CA exclusion group a restricted AU is usually the better of the two, because it lets you name who may manage the members instead of leaving it to whoever holds Privileged Role Administrator." },
    ],
  },
  {
    build: 25016, date: "2026-08-12", title: "Where to host your own copy",
    items: [
      { kind: "improved", tool: "All tools", text: "SINGLE-TENANT.md gains a \u201cWhere to host it\u201d section, because the obvious answer has a trap in it: a PRIVATE GitHub repository still gives you a PUBLIC website. Publishing Pages from a private repo needs Pro, Team or Enterprise Cloud, and restricting who may VIEW the site is Enterprise Cloud only \u2014 so on Pro or Team you get private source and a public site. The section says plainly what a public site does and does not expose: the client ID is not a secret (a SPA is a public client by design, which is why there is no client secret), no tenant data is ever written to the files, and with -RequireAssignment an unassigned visitor cannot get past sign-in anyway \u2014 but your OWN changes are visible, including the CA exclusion group names in js/groupTemplates.js, which is the reason to pick a gated host if that matters to you. Also the two things that bite on Pages: delete the upstream CNAME or your fork fights enca.limon-it.nl for the domain, and a project page serves from a subpath (https://org.github.io/enca/) which must be registered as the redirect URI exactly, trailing slash included \u2014 the app computes its own redirect URI from origin + pathname, so it asks for precisely that. A comparison table covers Azure Static Web Apps, Storage + Front Door and an internal server for anyone who needs the site itself private." },
    ],
  },
  {
    build: 25015, date: "2026-08-12", title: "Lock the app to yourself first, widen later",
    items: [
      { kind: "new", tool: "All tools", text: "New-EncaAppRegistration.ps1 gains -RequireAssignment. It sets \u201cAssignment required\u201d on the enterprise application (servicePrincipal.appRoleAssignmentRequired) and assigns the account running the script, so from that moment only you can open the tool \u2014 everyone else is refused at sign-in with AADSTS50105 until you widen it. Add others in the same run with -AssignTo, by UPN or group display name, or later from Entra ID > Enterprise applications > Users and groups. Order matters and the script enforces it: the requirement is switched on only AFTER at least one principal is successfully assigned, and you are always the first tried \u2014 flipping it first would seal the app shut with nobody able to open it, including the person who just created it. If nothing could be assigned it says so and leaves the requirement off. Documented in SINGLE-TENANT.md with the caveats that bite: Entra ignores NESTED groups for app assignment (direct membership only, and it fails silently), guests need assigning too, and this gates who may OPEN the tool rather than what they can do inside \u2014 an assigned Global Administrator is still a Global Administrator. It is a front door, not a permission model." },
    ],
  },
  {
    build: 25014, date: "2026-08-12", title: "Run ENCA on your own app registration",
    items: [
      { kind: "new", tool: "All tools", text: "\ud83c\udfe2 Your own single-tenant app registration is no longer a roadmap item — it is a supported route with a manual. ./New-EncaAppRegistration.ps1 -SingleTenant creates an AzureADMyOrg registration inside your tenant (SPA platform, PKCE, no secret, implicit grant off), points it at your own redirect URIs, and prints the client ID and authority to paste. Those go in a new js/authConfig.local.js, which the app merges over its defaults — so your tenant-specific values never touch a file upstream also edits, and pulling a later release stays a clean merge instead of a conflict on every version bump. SINGLE-TENANT.md is the walkthrough: prerequisites, five steps, how to verify it worked, the errors you will hit (AADSTS50011 is a redirect-URI mismatch, AADSTS700016 is the wrong client ID), and the part people skip — a pinned copy stops receiving fixes the moment you pin it, so the guide shows how to diff against upstream and read the What's-new entries in between. Readable inside the app from the roadmap card. The sign-in mechanism does not change; what changes is who owns the registration, and so who can review, audit and revoke it." },
      { kind: "improved", tool: "All tools", text: "A tool that is NEW, BETA or UPDATED is now exempt from the home-page collapse entirely, rather than merely counted on the \u25bc Show more button. Announcing a release and then hiding it behind a toggle was the opposite of a release. Flagged tools are shown on top of the four-tile budget, not out of it, so the everyday tools stay visible too, and the button counts only what is genuinely hidden (and disappears when nothing is). New \u2018UPDATED\u2019 chip for a tool that changed in the current release, alongside NEW and BETA \u2014 carried this cycle by List Policies, Conditional Access groups and Protect exclusions. The convention, including clearing UPDATED at the start of the next cycle, is written next to the tiles in index.html, because a stale flag quietly defeats the collapse." },
    ],
  },
  {
    build: 25013, date: "2026-08-12", title: "Where beta and production stand",
    items: [
      { kind: "improved", tool: "All tools", text: "PRODUCTION PARITY, as of production build 253. Everything on this channel has now been carried to enca.limon-it.nl except the CIS Benchmark. Landed in 253: 🛡 Restricted AUs and ⌨️ the command palette (both keeping their BETA tag), the ⑥ Protect 400 'conflicting object' fix, the missing CAB-SEC-U-CA1009-Exclusion group template, the representative demo group sample, the 🎯 CA result card in the per-policy What-If, and thirteen roadmap entries. Landed earlier, in 252: 📉 Drift watch (BETA) and the collapsed home-page sections; in 251: Report-only impact out of BETA and the NEW badge off Sign-in failures." },
      { kind: "improved", tool: "All tools", text: "STILL BETA-ONLY: 📐 CIS Benchmark (v0.5) — the tenant's CA policies scored against CIS Microsoft 365 Foundations Benchmark v7.0.0 section 5.2.2. It stays here until it has been run against enough real tenants to trust its verdicts in production. Everything else on this site also exists on production; where a tool differs, this channel is the newer one." },
      { kind: "improved", tool: "All tools", text: "HOW TO READ THIS: builds here are five digits (NNNII — 25013 renders as v1.0.250-beta.13), production builds are plain integers (253). The two series never collide, and each is monotone on its own site, so the What's-new overlay behaves the same on either. A change lands here first, then as its own production build — the two branches are not merged, so a feature exists twice in the history under two numbers." },
    ],
  },
  {
    build: 25012, date: "2026-08-12", title: "A removed member actually leaves the card",
    items: [
      { kind: "fixed", tool: "Restricted AUs", text: "Removing a member (or a scoped role grant) left the row on the card. The tool was already discarding its cache and re-reading after the write — the problem is that Entra directory writes are not read-your-writes consistent: the DELETE returns 204 and the very next GET of the same collection still lists the object, so the honest re-read faithfully restored the row that had just been deleted. Changes now apply to the card immediately and are then confirmed against the directory with backoff (three tries over about four seconds). If the directory has not caught up by then the card keeps showing what you did rather than resurrecting a deleted row, and a second toast says the directory is still catching up. Adding a member has the same lag in the other direction and gets the same treatment, and both boxes clear once the entry is on the list." },
    ],
  },
  {
    build: 25011, date: "2026-08-12", title: "Granting a scoped administrator stops fighting the directory role",
    items: [
      { kind: "fixed", tool: "Restricted AUs", text: "Granting a scoped administrator could fail with 400 \"A conflicting object with one or more of the specified property values is present in the directory\". Cause: GET /directoryRoles only returns roles that are ACTIVATED in the tenant, so a role that exists but is not returned by the lookup looks absent — and the obvious next step, activating it, conflicts with the role that was there all along. Resolution is now a ladder: the documented alternate-key GET /directoryRoles(roleTemplateId='…'), then $filter, then activation, and if activation conflicts, an unfiltered list matched client-side (case-insensitively) that no declined filter can defeat. A conflict is read as evidence the role exists, not as a failure. A genuine 403 still surfaces, and if the role really is absent the message says so rather than silently grabbing the wrong role." },
      { kind: "fixed", tool: "Restricted AUs", text: "Granting someone who already holds that role on that administrative unit now says exactly that — \"already holds that role on this administrative unit, nothing to change\" — and refreshes the card, instead of relaying Graph's conflict wording as though something had broken." },
      { kind: "fixed", tool: "Protect exclusions", text: "The ⑥ Protect flow's scoped-administrator grant activated the Groups Administrator role the same fragile way and could fail identically. Both now share the one resilient resolver." },
    ],
  },
  {
    build: 25010, date: "2026-08-12", title: "The baseline reconciles; demo stops lying about it",
    items: [
      { kind: "fixed", tool: "Conditional Access groups", text: "The baseline catalog referenced CAB-SEC-U-CA1009-Exclusion — the exclusion for CA1009, which blocks non-DevOps personas from Azure DevOps — but no group template defined it. The Check tab therefore expected a group it could never offer to create, and the ✎ Create action had no template to build from. The template is added, and catalog and templates now reconcile exactly: every one of the 98 group names the baseline references has a template, and no template is orphaned." },
      { kind: "fixed", tool: "Conditional Access groups", text: "Demo mode showed the first 24 group templates in file order, which happened to be BreakGlass plus twenty-odd consecutive numbered exclusions — so the persona groups and the Emergency_Access pair never appeared, and demo mode read as though the baseline had forgotten them. It now shows a representative sample: every named group (personas, break-glass, Teams shared devices, deployment groups, Emergency_Access1 and 2) followed by one exclusion per persona band, so the numbering scheme is visible instead of twenty neighbours from the same range." },
      { kind: "fixed", tool: "Restricted AUs", text: "👤 Scoped admins did nothing when the card was already expanded — it re-opened an open card and scrolled to the button you had just pressed. It now lands on the grant box, focuses it and flashes it briefly, so it gives feedback whether the card was open or closed." },
    ],
  },
  {
    build: 25009, date: "2026-08-12", title: "The home page stops being a wall",
    items: [
      { kind: "improved", tool: "All tools", text: "Each section on the home page now shows its first four tools, with the rest behind a ▼ Show N more toggle — Analyse & simulate had grown to ten tiles and Manage the tenant to eleven, which is a lot to scroll past to reach the section you wanted. Sections of four or fewer are untouched, so no button appears where there is nothing to hide. Your choice per section is remembered between visits. Two things kept honest: a tool that just shipped cannot vanish silently, so the button counts the hidden NEW and BETA tiles (\"Show 7 more · 4 new or beta\"), and hidden tiles stay fully reachable — the tab bar, the + menu, roadmap links and Ctrl+K all open them exactly as before, because collapsing the grid must not amputate navigation. Sections are keyed by their heading, not their position, so adding a section later does not re-collapse a different one." },
    ],
  },
  {
    build: 25008, date: "2026-08-12", title: "Drift watch says which side failed",
    items: [
      { kind: "fixed", tool: "Drift watch", text: "A snapshot taken before build 25005 recorded Authentication strengths as unreadable (the $expand 400 fixed in that build), and every later comparison against that file kept reporting it — in red, as though the tenant were refusing the read right now. The area now says which side failed. A snapshot that lacks an area is marked 'stale snapshot' in muted type and tells you the fix: take a fresh snapshot and it is covered from then on. A failure in the current run stays red, because that one is real. When both sides failed, both reasons are given — before, only the snapshot's was, which hid a live problem behind an old one. The summary line makes the same split instead of counting them together." },
    ],
  },
  {
    build: 25007, date: "2026-08-12", title: "Restricted AUs stop making you type from memory",
    items: [
      { kind: "improved", tool: "Restricted AUs", text: "Both boxes on an AU card now suggest. Add member is pre-seeded with your baseline group names before you type a character — those are the groups the administrative unit exists to protect, so the common case is now a pick rather than a recall — and folds in live directory results for any other group or user as you type. The scoped-administrator box suggests users from Entra by display name or UPN, the same type-ahead the Protect flow has always had. Restricted AUs also gains a help section covering the parts that surprise people: roles are not granted in the Edit dialog, the restricted flag is immutable, and a 403 on a member change is the shield working." },
      { kind: "new", tool: "All tools", text: "Roadmap: 🍴 Fork detection and update-from-upstream. A tenant that forks, reviews and pins its own copy — which the security document recommends for high-assurance environments — stops hearing about fixes the moment it does. The plan is for a forked deployment to notice it is one, say how many builds behind it is, show the What's-new entries between its pinned build and upstream, and give the commands to pull main in and re-review the diff. Deliberately not auto-updating: that would defeat the reason for forking." },
    ],
  },
  {
    build: 25006, date: "2026-08-12", title: "Ctrl+K, and two tools grow up",
    items: [
      { kind: "new", tool: "All tools", text: "⌨️ Command palette (BETA): Ctrl+K — ⌘+K on a Mac — anywhere in the app opens a search box. Type a few letters and Enter lands you in the tool; type a CA number or part of a policy name and it opens that policy card directly, without going through List Policies first. Matching takes initials as well as substrings, so 'gap' finds Gap analyse and 'bpbc' finds Best-practice & bypass checks. Arrows move, Enter opens, Esc or Ctrl+K closes, clicking outside closes. Tools are searchable before sign-in, and the footer says how many policies are searchable rather than promising some that are not loaded yet. Straight off the roadmap: past twenty-odd tools a tile grid stops being the fastest way in." },
      { kind: "improved", tool: "Restricted AUs", text: "Granting a scoped administrator was only reachable by clicking a card header — so people looked under ✎ Edit, which is a PATCH of the AU's own name and description and says nothing about roles. Each card now carries a 👤 Scoped admins button, with the current count, that opens the panel where roles are granted and revoked; the Edit dialog points at it instead of leaving the question hanging." },
      { kind: "improved", tool: "Report-only impact", text: "Out of BETA. The go-live forecast has held up: per-policy would-be-denied / interrupted / unchanged read from the sign-in log, per-user worst case, verdict chips including the staged policy with no traffic at all, 1-hour to 30-day windows and a Markdown export." },
      { kind: "improved", tool: "Sign-in failures", text: "The NEW badge is retired — it has been in production long enough that the label had stopped meaning anything." },
    ],
  },
  {
    build: 25005, date: "2026-08-12", title: "Drift watch: readable cards, and strengths that actually read",
    items: [
      { kind: "fixed", tool: "Drift watch", text: "The result cards had no padding — text sat flush against the card border and the longest lines ran into it. Cause: the shared .list-card sets overflow:hidden and deliberately leaves spacing to whatever it wraps, which for every other tool is a table carrying its own cell padding. Drift watch wraps plain prose, so it needed its own. Long Graph error text now wraps instead of widening the card." },
      { kind: "fixed", tool: "Drift watch", text: "Authentication strengths came back as 'not captured' in tenants that reject $expand: /policies/authenticationStrengthPolicies?$expand=combinationConfigurations returns 400 'Query option Expand is not allowed' in some directories. The read now falls back to the plain shape — the same retry the Authentication strengths tool has always had — so the area is captured instead of skipped. And if one snapshot used the rich shape while the other fell back, the area says so, because fields missing from one side are an artefact of the read, not drift anybody caused." },
    ],
  },
  {
    build: 25004, date: "2026-08-12", title: "Drift watch — does the tenant still look like we left it?",
    items: [
      { kind: "new", tool: "Drift watch", text: "New beta-only tool answering the question Change audit cannot: does the Conditional Access configuration still look like it did when we signed it off? Take a snapshot — policies, named locations, authentication strengths and authentication contexts, downloaded as one JSON file you keep — then load it back days, months or a year later and the tenant is re-read and compared object by object. No server, nothing uploaded, and no 30-day limit, because the history is your file rather than Microsoft's audit log (which keeps ~30 days on P1/P2 and 7 otherwise). Findings are ranked the way the risk actually runs: a policy switched Off or down to report-only, an exclusion widened, a named location turned trusted are Critical; a rename is Low. GUIDs resolve to group and location names, and fields that move on their own (modifiedDateTime) are ignored, so a policy nobody touched reads as unchanged instead of as noise. An area that failed to read is reported as 'not captured' — never as 'no drift', because a clean bill of health nobody verified is worse than no answer. Run 🕓 Change audit first and each drifted object also names who changed it, for changes still inside audit retention; older drift is shown without attribution rather than with a guess. Markdown report for the review file. The field-level diff engine is the audit tool's, reused rather than reimplemented, so a change reads the same in both places." },
      { kind: "improved", tool: "All tools", text: "The roadmap grew by twelve: 📉 Drift watch (in beta today), 🖥 Compliant-device reality check and ↩️ Undo for writes join Next; 🏢 Several tenants at once, 🌐 Named locations vs. the sign-in log, 🤝 Cross-tenant access settings, 🎫 CAE and token protection coverage and 📋 Change plan export join Later; 🚀 Go-live checklist, 📏 Naming-convention linter, 🇳🇱 Dutch interface and ⌨️ Command palette sit on the horizon. Two are worth calling out as blind spots rather than features: a grant control demanding a compliant device is only worth what Intune's compliance policies are worth, and nothing checks that half today; and trusted IP ranges routinely outlive the offices they describe. Build 25004 (v1.0.250-beta.4)." },
    ],
  },
  {
    build: 25003, date: "2026-08-12", onlyBrand: "pvm", title: "The house look follows the account",
    items: [
      { kind: "improved", tool: "All tools", text: "Signing in with an account on the demo audience's second UPN domain now applies its look automatically, exactly as the first domain already did — no need for the branded front door. (This entry is visible only on branded sessions; the audience's identifying details were scrubbed from this record in build 25200, after the demo retired.)" },
    ],
  },
  {
    build: 25002, date: "2026-08-12", title: "Bring your own app registration — on the map",
    items: [
      { kind: "improved", tool: "All tools", text: "The roadmap's Next era gains 🏢 Your own single-tenant app registration. Today every tenant consents to one multi-tenant application owned by Limon-IT; the plan is to let a tenant register ENCA as a single-tenant SPA (AzureADMyOrg) of its own — own client ID, own consent record, own redirect URIs, own audit trail — so no application outside the directory holds a delegated grant. The sign-in platform is unchanged either way (SPA, authorization code + PKCE, no client secret); what moves is ownership of the registration. Security & risk has recommended this for high-assurance tenants all along — the work is making it a supported path (a -SingleTenant switch on the registration script, a client ID read from configuration, and a guide to the trade-off) instead of a manual fork-and-edit. The card links straight into the security document. Build 25002 (v1.0.250-beta.2)." },
    ],
  },
  {
    build: 25001, date: "2026-08-11", title: "Baseline tenants say so",
    items: [
      { kind: "improved", tool: "All tools", text: "Signing in from a baseline tenant now shows a 🧪 badge next to the tenant name: this session has more options than a regular tenant — the Gap and MS Learn checks review the persona baseline including policies deployed Off, and MS Learn's Apply-fixes can write here. The behaviour existed; now it announces itself instead of being a hidden mode. (Production took 249 for its own change, so this cycle targets 250 — build 25001, v1.0.250-beta.1.)" },
    ],
  },
  {
    build: 24901, date: "2026-08-11", title: "Restricted AUs joins the roadmap",
    items: [
      { kind: "improved", tool: "All tools", text: "The roadmap's Next era now names 🛡 Restricted AUs alongside the CIS Benchmark — in beta today, clickable straight into the tool here (and to the beta site when read from production). Production took release 248 for its side of this change, so the beta cycle now targets 249 — this build is 24901 (v1.0.249-beta.1)." },
    ],
  },
  {
    build: 24801, date: "2026-08-11", title: "Restricted AUs: the vaults get a face",
    items: [
      { kind: "new", tool: "Restricted AUs", text: "New beta-only tool managing restricted management administrative units — the vaults the ⑥ Protect flow creates around CA exclusion groups. Every AU listed (restricted first, standard for context), each expandable to its members — group members carry badges showing which CA policies include or exclude them — and its scoped role grants. Add a member by group name or user UPN, remove one, grant or revoke a scoped administrator (Groups, User, Helpdesk or License Administrator), edit name and description, create new (the restricted flag is set at creation and immutable — the tool says so instead of letting you find out), delete with typed confirmation and the honest warning that members merely lose their shield. A 403 on member changes is explained for what it is: the protection working. Markdown export for the review file. Note the version: production overtook the old cycle number, so beta now targets release 248 — this build is 24801 (v1.0.248-beta.1)." },
      { kind: "improved", tool: "All tools", text: "The roadmap's 🔓 Revoke-permissions-when-done idea is marked partially done: the Permissions panel's How-to-revoke guide (three routes, ready-to-run PowerShell, honest consequences) shipped as the first step — the one-click version remains on the map, with the design constraint documented in the guide itself." },
    ],
  },
  {
    build: 23018, date: "2026-08-11", title: "The inline bar centres like everything else",
    items: [
      { kind: "fixed", tool: "All tools", text: "The inline progress bar (RMAU scan, CSV import, CA groups scan) hugged the left edge while the spinner and status text sat centred — it now centres with them." },
    ],
  },
  {
    build: 23017, date: "2026-08-11", title: "Gap analyse gets the full busy panel",
    items: [
      { kind: "improved", tool: "Gap analyse", text: "The matrix build showed only a status sentence with a small inline bar — easy to miss and visibly not the same component every other long read uses. It now shows the full shared busy panel in place of the results: spinner, wide brand-coloured bar driven by the counted phases (group expansion, role resolution), and the current phase with elapsed time. The one-line status next to the Run button stays for a glance." },
    ],
  },
  {
    build: 23016, date: "2026-08-11", title: "Assign groups works again",
    items: [
      { kind: "fixed", tool: "List Policies", text: "The Assign groups or roles wizard opened to an empty dialog — just Cancel and Next. Cause: a duplicate element id. The Authentication strengths tool (added in build 227) reused the wizard's asBody id for its own screen, and the browser hands back whichever comes first in the document — so the wizard had been writing its steps into a hidden screen ever since. The strengths screen's element is renamed and every step renders in the dialog again. Lesson absorbed: new tools get prefix-checked against existing ids." },
    ],
  },
  {
    build: 23015, date: "2026-08-11", title: "Roadmap mentions are doors",
    items: [
      { kind: "improved", tool: "All tools", text: "Tool names on the roadmap timeline are now clickable — 🎚 Report-only impact, 💪 Authentication strengths and 📋 What's new open the tool itself, and 📐 CIS Benchmark opens where it lives: the tool here on the beta site, the beta site itself when read from production." },
    ],
  },
  {
    build: 23014, date: "2026-08-11", title: "Consent, and the way back out",
    items: [
      { kind: "new", tool: "All tools", text: "The Permissions panel gains a 🔒 How to revoke button: an expandable guide to taking consent away again — self-service via myaccount.microsoft.com, the Enterprise-applications route for admins, and the surgical Graph PowerShell (with this deployment's real client ID, copy button included) that strips the write scopes while keeping the read base. With the consequences stated honestly: nothing breaks (tools simply re-prompt on the click, the same model that granted them), it is not instant (issued tokens live ~1 hour — pair with Revoke-MgUserSignInSession), an AllPrincipals grant re-prompts every user while a Principal grant hits one account, and the deletion lands in the audit log. Doing this from inside the app would need DelegatedPermissionGrant.ReadWrite.All — a bigger permission than the ones being cleaned up — which is exactly why it is a documented procedure here and a careful roadmap item, not a button that writes." },
    ],
  },
  {
    build: 23013, date: "2026-08-11", title: "Beta exclusives say so",
    items: [
      { kind: "improved", tool: "All tools", text: "Tools that run only on the beta site now carry an 'only here' chip on their home tile (today: 📐 CIS Benchmark) — and the production site grew a matching card pointing at the beta site, so on either channel it is visible which tools are beta-exclusive and where to find them." },
    ],
  },
  {
    build: 23012, date: "2026-08-11", title: "The roadmap becomes a timeline",
    items: [
      { kind: "improved", tool: "All tools", text: "The roadmap now reads as a timeline running from Now into the future: what shipped recently anchors the top, then Next (📐 CIS Benchmark alignment — in beta today, graduating once proven against enough real tenants — 🔐 improving security, 🔓 revoking permissions when done), Later (✏️ editable policies) and On the horizon (🏗 the policy builder, which builds on editing). The line literally fades toward the future, because that part is steered by what users ask for." },
    ],
  },
  {
    build: 23011, date: "2026-08-11", title: "The roadmap, in the open",
    items: [
      { kind: "new", tool: "All tools", text: "A 🗺 Roadmap card sits next to What's new and Help: where ENCA is heading, stated in the open — 🔐 implementing the security documentation's own hardening advice as defaults, ✏️ editing a policy's conditions and controls from its card with a field-level diff before the PATCH, 🏗 a guided policy builder that preflights in What-If and creates in report-only by default, and 🔓 one click to drop the consented write scopes when the work is done, so sessions end least-privileged. Order and scope follow real-tenant feedback." },
    ],
  },
  {
    build: 23010, date: "2026-08-11", title: "The security document reads like a document",
    items: [
      { kind: "fixed", tool: "All tools", text: "The in-app security documentation rendered every hard-wrapped source line as its own paragraph — huge gaps, broken bold, numbered lists as loose sentences — and used barely half the screen. Wrapped lines are now joined back into their paragraphs and list items before rendering, the Markdown viewer learned ordered lists, and the report viewer grew to use the whole canvas (up to 94% of the viewport, taller reading area) — which benefits every tool report, not just this document. And the dimmed backdrop behind every dialog was hardcoded to the neutral brand's deep green — on a branded tenant, opening any dialog tinted the page the wrong colour; it now derives from the active brand's own deep tone." },
    ],
  },
  {
    build: 23009, date: "2026-08-11", title: "Read the security story before you sign in",
    items: [
      { kind: "improved", tool: "All tools", text: "The security & risk documentation (SECURITY.md) is now one click away inside the app: a link on the sign-in screen — readable BEFORE trusting the tool with a session — and a 🔒 Security link in the footer of every signed-in screen. It fetches the document that deploys with the site and renders it in the report viewer, so what you read is exactly the revision you are running." },
    ],
  },
  {
    build: 23008, date: "2026-08-11", title: "The security story, written down",
    items: [
      { kind: "new", tool: "All tools", text: "SECURITY.md ships with the repository: how ENCA is built (static, no backend, nothing stored anywhere), the delegated-only permission model and why it cannot exceed the signed-in admin, what leaves the browser (Graph calls and anonymous counts — the complete list), the in-app hardening, and an honest reckoning of residual risks for tenants and for the operator — delegated-write blast radius, supply chain, extensions, lookalikes, local exports — each with its mitigation, plus recommendations for security teams (consent policies, PIM just-in-time, fork-review-pin) and a private vulnerability-reporting channel. Linked from the README's Security section." },
    ],
  },
  {
    build: 23007, date: "2026-08-11", title: "The progress bar reaches every counted loop",
    items: [
      { kind: "improved", tool: "All tools", text: "The shared count-up bar now also runs wherever a tool walks a counted list: the Exclusion analyzer's group expansion ('Expanding group 4/112' now moves a bar, not just a sentence), the Conditional Access groups scan (group lookups and member reads), the CSV import's user resolution and member reads, the RMAU protection scan, and the Group Analyzer's source-by-source sweep. One visual, same brand colours, everywhere something is fetched at length." },
    ],
  },
  {
    build: 23006, date: "2026-08-11", title: "One progress visual for every long read; impact says who a policy aims at",
    items: [
      { kind: "improved", tool: "Report-only impact", text: "A 🔴 verdict said WHO gets hit but not WHY they are in scope. Each policy card now shows the assignment it targets — include and exclude entries by name, straight from the policy in memory, with a link to the full policy card — and every affected user gets a why? button that resolves their directory membership against the policy's includes: 'member of included group X', 'holds included role Y', 'targeted directly', or 'the policy targets All users' (plus the reminder that no exclude entry caught them — that is why the sign-in applied)." },
      { kind: "improved", tool: "All tools", text: "The count-up progress bar the Report-only impact tool introduced is now the one busy visual for everything that reads at length: Sign-in failures (both modes) and the Change audit show the same bar, running count, page number and elapsed time — and Gap analyse drives it through its group-expansion and role-resolution loops, inline next to the status text. Each tool owns its own instance, so two reads running in background tabs never write into each other's panel, and every read survives switching tabs. The audit read is now also capped at 10,000 entries (with a notice when the window truncates) instead of unbounded." },
    ],
  },
  {
    build: 23005, date: "2026-08-11", title: "The progress bar wears the brand",
    items: [
      { kind: "fixed", tool: "Report-only impact", text: "The busy-state progress bar now fills in the brand's own dark colours — its gradient ended in a colour the brand overrides never touched, so on a branded tenant a stray green leaked into the bar. It now runs deep-to-primary of whatever brand is active (navy under a navy brand, green on the neutral look). Production also picks up the width fix the bar already had in beta — there it could still collapse to a sliver." },
    ],
  },
  {
    build: 23004, date: "2026-08-11", title: "Strengths grow their advanced options; three tools graduate",
    items: [
      { kind: "new", tool: "Authentication strengths", text: "Advanced options, as in the portal: restrict Passkeys (FIDO2) to specific AAGUIDs — with one-click presets for Microsoft Authenticator (Android + iOS) and Windows Hello (hardware, VBS, software), or any custom AAGUID — and restrict certificate-based authentication to specific issuer SKIs and policy OIDs (max 5 each, per Graph). Existing restrictions load with the strength ($expand), show on the cards and in the Markdown report, and edits apply only the difference: create, update or remove per configuration. A new strength carries its restrictions in the create call itself." },
      { kind: "fixed", tool: "All tools", text: "With many tabs open, the tab bar could not be scrolled back to its start — the home button and first tabs were unreachable. A centred flex strip that overflows hides its left side from scrolling entirely (a CSS classic); the strip is now centred with auto-margins instead, which scrolls normally, and switching tools keeps the active tab in view. Tall dialogs (like the grown strength editor) now scroll internally instead of pushing Save off screen." },
      { kind: "improved", tool: "All tools", text: "Out of BETA: 🎫 Authentication contexts, ♻ Recycle bin and 🔗 Group Analyzer — all three at v1.0 after tenant-side use." },
    ],
  },
  {
    build: 23003, date: "2026-08-11", title: "Shorter windows for fresh questions",
    items: [
      { kind: "improved", tool: "Report-only impact", text: "1-hour and 4-hour ranges join 1/7/30 days — flip a policy to report-only, drive some traffic, and check the impact of the last hour without paging in a whole day of a large tenant's log." },
      { kind: "improved", tool: "Sign-in failures", text: "The same 1-hour and 4-hour ranges — when the helpdesk phone rings, the failure is minutes old, not days." },
    ],
  },
  {
    build: 23002, date: "2026-08-11", title: "The long read shows its work",
    items: [
      { kind: "improved", tool: "Report-only impact", text: "Reading the sign-in window can take minutes in a large tenant — report-only verdicts cannot be server-filtered, so every page is fetched. The busy state now narrates: a running sign-in count, the page number and elapsed time, plus a progress bar toward the record cap, updated as each page lands. Switch tabs and back and it picks up mid-flight instead of showing a mute spinner." },
    ],
  },
  {
    build: 23001, date: "2026-08-11", title: "Report-only impact: the go-live forecast",
    items: [
      { kind: "new", tool: "Report-only impact", text: "New tool (BETA): what happens the day a report-only policy goes live, answered from the sign-in log. Where Sign-in failures keeps only the failures, this keeps every report-only verdict — so each staged policy gets a denominator and a verdict: 🔴 would block users (who, on which app, how often), 🟡 prompts only (interrupted for MFA or another control they can satisfy), 🟢 no change, or ⚪ no evidence — a staged policy with zero traffic is listed too, because 'no data' is the answer that should stop a go-live. The per-user view flips the question: for this person, the combined effect of everything in report-only at once, worst case first. Distribution bar per policy, per-user drill-down with apps and last-seen, policy names open the policy card, 1/7/30-day window, Markdown export for the change advisory board. Production released 229 (the usage counting that was beta 22905), so the beta cycle now targets release 230 — this build is 23001 (v1.0.230-beta.1)." },
    ],
  },
  {
    build: 22905, date: "2026-08-11", title: "Counting visits, not visitors",
    items: [
      { kind: "new", tool: "All tools", text: "ENCA now measures its own use — and only that. GoatCounter (a privacy-first, cookie-less counter) records page views and one event per tool-screen open: the tool's name and the channel (production or beta), nothing else. No identifiers, no tenant names, nothing from the Graph session; a blocked script changes nothing about how ENCA works. The README's privacy paragraph says exactly this. It answers one question the roadmap needs answered: which of these tools do people actually use." },
    ],
  },
  {
    build: 22904, date: "2026-08-11", title: "Recreate carries everyone, and says so",
    items: [
      { kind: "fixed", tool: "Conditional Access groups", text: "Recreate as role-assignable: the member move (added in build 219) only carried USER members — service principals and devices were left behind silently, which for a service-account persona group means an empty include. All member types now come across; the one thing that cannot is a nested group, because Entra forbids groups as members of a role-assignable group — those are named in the change report instead of failing quietly. And the confirm dialog no longer claims the new group starts empty (a leftover from before the member move existed): copying the members is now step ③ of the plan it shows." },
    ],
  },
  {
    build: 22903, date: "2026-08-11", title: "CIS: staged policies get their own tier",
    items: [
      { kind: "improved", tool: "CIS Benchmark", text: "Catalog r4, after reviewing the engine in Jhope188's CA Policy Analyzer. Disabled policies are now evaluated too: a policy that meets every criterion while Off lands in its own ⏸ Configured (Off) tier — own chip, own count, one state switch from passing — instead of disappearing into fail. It is deliberately NOT scored as pass: the benchmark's audit requires state = enabled, and the control says so (their analyzer shows such matches green with a state tag; an auditor would not). Staged-rollout baselines finally look like what they are." },
      { kind: "improved", tool: "CIS Benchmark", text: "5.2.2.5 tells you when you are close: a strength that carries the phishing-resistant methods but also allows extras — the classic PR + TAP onboarding strength — now reads 'close: includes the PR methods but also allows temporaryAccessPass…; remove the extras or document the deviation' instead of a flat combination miss. Their analyzer passes ANY admin auth-strength policy with a verify-yourself note; that reports compliance the benchmark letter does not support, so it was reviewed and deliberately not adopted." },
    ],
  },
  {
    build: 22902, date: "2026-08-11", title: "The what-if flow says how it ends",
    items: [
      { kind: "improved", tool: "List Policies", text: "The per-policy what-if flow now closes with a 🎯 CA result card: the actual sign-in verdict — denied, succeeds only after which controls (one-of or all-of, with the session shaping), or succeeds unconditionally — plus the tenant reality on a second line: Enforced (On, this is the real outcome today), Report-only (recorded but not enforced), or Off (becomes the outcome the moment the policy is switched On). The flow above stays the policy's logic; the result card is what the user at the door actually experiences." },
    ],
  },
  {
    build: 22901, date: "2026-08-11", title: "Beta catches up with production",
    items: [
      { kind: "new", tool: "All tools", text: "Production's builds 227 and 228 merged into the beta channel: the four new manage tools (\ud83c\udfab Authentication contexts, \ud83d\udcaa Authentication strengths, \ud83d\udcdc Terms of use, \u267b Recycle bin), the dependency-popup Manage-in-tool jump, and the terms-of-use PDF fixes now run here too \u2014 alongside the beta-only CIS Benchmark tool. This cycle now targets release 229, so this build is 22901 (v1.0.229-beta.1)." },
    ],
  },
  {
    build: 228, date: "2026-08-11", title: "Terms of use: the PDFs arrive",
    items: [
      { kind: "fixed", tool: "Terms of use", text: "PDFs and languages were invisible and uploads failed — three bugs, one release after shipping. The Graph LIST endpoint never returns the agreement files' content, so every agreement is now fetched individually with $expand=files: languages and the ⭳ PDF download appear on the cards, and the edit dialog lists the current PDFs per language (with the default marker and a view/download button). Creating an agreement failed because the POST included update-only properties — it now sends exactly what the create API accepts (name, view-before-accepting, the PDF) and applies per-device acceptance and the re-accept schedule in a follow-up PATCH. And Save awaits the file reader, so saving immediately after picking a PDF can no longer race the upload." },
    ],
  },
  {
    build: 227, date: "2026-08-10", title: "Two new tools: contexts and strengths",
    items: [
      { kind: "new", tool: "Authentication contexts", text: "A new manage tool (BETA): the Conditional Access authentication contexts — the step-up requirements apps, Protected Actions and sensitivity labels can ask for (c1-c99). Every defined context is a card with its publish state and the policies that enforce it (a published context no policy enforces is called out: callers requesting it get no step-up). Create in a free slot, rename, publish or unpublish with one click, and delete exactly where Graph allows it — unpublished and unreferenced only, behind a typed confirmation. The id is treated as what it is: the contract apps request and the ACRS claim carries, never changeable." },
      { kind: "improved", tool: "List Policies", text: "The dependency popup is now a junction into the manage tools: open an authentication strength, terms-of-use agreement, named location or authentication context from any policy card and a Manage-in-tool button takes you straight to the matching tool, pre-filtered to that item. See it on a policy, fix it in its tool, one click apart." },
      { kind: "new", tool: "Terms of use", text: "A new manage tool (BETA): the terms-of-use agreements Conditional Access can require. Every agreement as a card with its behaviour (view-before-accepting, per-device acceptance, re-accept schedule, expiration), its PDFs per language with direct download, and the policies requiring it. Create an agreement with a PDF upload, edit the behaviour settings, and check acceptances on demand — accepted and declined counts with the latest record, requesting AgreementAcceptance.Read.All only at that moment. Deleting is blocked while any policy still requires the agreement, because that delete would leave the policy with a dangling terms-of-use grant. Replacing a PDF or adding languages stays in the portal for now — the tool says so rather than pretending." },
      { kind: "new", tool: "Recycle bin", text: "A new manage tool (BETA): the Conditional Access recycle bin. Deleted policies and named locations stay restorable for 30 days — this tool lists everything still inside the window with what it did, its state at deletion, when it went and how many days it has left (expiring-soon filter included), and restores with the right guard rails: a policy that was On at deletion enforces again the moment it comes back, so that restore demands a typed confirmation; a name now taken again is flagged before you create a duplicate; a trusted location warns that every All-trusted policy follows it again immediately. After a policy restore the live policy set reloads, so every other tool sees it. (Yes — the delete flows used to say Conditional Access has no recycle bin. It does now, and so does ENCA.)" },
      { kind: "new", tool: "Authentication strengths", text: "A new manage tool (BETA): the Conditional Access authentication strengths. The three built-in strengths appear read-only with their full combination lists; custom strengths can be created, renamed, re-combined and — when no policy grants them — deleted behind a typed confirmation. Each strength is classified by its weakest allowed combination (phishing-resistant / MFA / allows single-factor), each card shows the policies granting it, and the combination picker groups the catalog by class — with the live catalog read from Graph so new methods appear without a code change. Edits use Graph's split model correctly: PATCH for name and description, the dedicated updateAllowedCombinations action for the combinations." },
    ],
  },
  {
    build: 226, date: "2026-08-10", title: "Tabs keep your place",
    items: [
      { kind: "fixed", tool: "All tools", text: "Switching tool tabs no longer jumps to the top of the page \u2014 each screen's scroll position is remembered and restored when you come back. And reopening List Policies (or Create documentation) keeps the cards / list / matrix view you last chose instead of resetting to cards; only Gap analyse still resets, since it shares the screen with a different view. (Production hotfix \u2014 builds 222\u2013225 are on the beta channel.)" },
    ],
  },
  {
    build: 22701, date: "2026-08-10", title: "Beta gets its own numbers",
    items: [
      { kind: "improved", tool: "All tools", text: "The beta channel now has its own build series: five-digit numbers NNNII, where NNN is the production build this beta cycle will become and II the iteration — this build is 22701, shown as v1.0.227-beta.1. Production stays on plain integers (build 226 is the tabs-keep-your-place hotfix). No more shared number line between the channels: a beta build can never collide with a production build, and the label says at a glance which channel you are looking at. On release, the cycle's beta entries are consolidated into one production changelog entry." },
    ],
  },
  {
    build: 225, date: "2026-08-10", title: "Pilot groups count, and tabs keep your place",
    items: [
      { kind: "fixed", tool: "All tools", text: "Switching tool tabs no longer jumps to the top of the page — each screen's scroll position is remembered and restored when you come back. And reopening List Policies keeps the cards / list / matrix view you last chose instead of resetting to cards. (This fix is app-wide and safe for production ahead of the CIS beta.)" },
      { kind: "improved", tool: "CIS Benchmark", text: "Catalog r3 — the deployment model's pilot phase now counts: a policy whose user include is entirely CAD- deployment groups is treated as All users (the include-group names are resolved via Graph for this), with a note that the benchmark's audit reads includeUsers = All, so switch the policy to All users when the pilot completes or document the pilot scope. This is why a Global persona policy mid-rollout no longer fails every users: All criterion." },
      { kind: "improved", tool: "CIS Benchmark", text: "Sharper misses: the token-protection resource criterion (5.2.2.16) now names exactly which of Exchange Online / SharePoint Online / Teams Services is absent — 'missing only: Microsoft Teams Services' is a one-line fix that the generic label hid. Sign-in-frequency misses (5.2.2.4, 5.2.2.13) show the interval actually found ('found 14 days — the benchmark requires 7 days or less'), and a phishing-resistant-strength miss (5.2.2.5) says whether the strength was unresolvable or which non-phishing-resistant combinations it allows." },
    ],
  },
  {
    build: 224, date: "2026-08-10", title: "CIS learns the persona model",
    items: [
      { kind: "fixed", tool: "CIS Benchmark", text: "The tool now sits in the tool tab bar — it was missing from the tab list, so it could not be opened from the ＋ menu or pinned as a tab." },
      { kind: "improved", tool: "CIS Benchmark", text: "The three administrator-scoped controls (5.2.2.1 MFA for admins, 5.2.2.4 sign-in frequency + non-persistent browser, 5.2.2.5 phishing-resistant strength) scored 0/15 admin roles against baselines that scope admin policies through a persona group — an Admins / E-Admins group include — instead of directory roles, because the benchmark's Graph audit only reads includeRoles. Admin persona groups now satisfy the admin-scope criterion, recognised by the Admins token in the policy name plus a group include. A control passed this way carries a note: the audit letter expects includeRoles, so document the group as the tenant's administrator scope and verify every admin-role holder is actually in it." },
      { kind: "fixed", tool: "CIS Benchmark", text: "Catalog r2, two criteria corrected to match the benchmark's own leniency notes: a sign-in frequency of Every time satisfies 5.2.2.13 (stricter than any 7-day interval), and a policy granting a single control satisfies the OR-operator criterion on 5.2.2.9/.10 — with one control selected, the stored operator makes no functional difference." },
    ],
  },
  {
    build: 223, date: "2026-08-10", title: "CIS on its own track",
    items: [
      { kind: "improved", tool: "CIS Benchmark", text: "The tool header now carries its version (v0.2, hover for the release notes) like every other tool — it was the one head missing the stamp. And the CIS content is now managed on its own release track: the benchmark catalog (the 17 controls and their assessment criteria in cisdata.js) has a revision stamp of its own, shown in the header and in the Markdown report. A new benchmark version, an added control or a corrected criterion bumps the catalog revision — independent of the app build and of the other beta tools — so a reviewer can always tell which catalog produced a given assessment." },
    ],
  },
  {
    build: 222, date: "2026-08-10", title: "Scored against CIS",
    items: [
      { kind: "new", tool: "CIS Benchmark", text: "A new tool: the tenant's Conditional Access policies assessed against the CIS Microsoft 365 Foundations Benchmark v7.0.0 — all 17 automated recommendations of section 5.2.2 Conditional Access. Per control: pass, report-only (a policy meets every criterion but isn't enforced) or fail, with the benchmark's Graph audit criteria spelled out and — for every failing control — the nearest policies and exactly which criteria they miss, so the result doubles as the remediation map. Level 1 / Level 2 profile filter, licence-awareness (the three Identity Protection controls read 'not licensed' instead of 'fail' when the tenant has no Entra ID P2), an overall and per-level compliance score, and a Markdown compliance report. It's a CA compliance slice of the benchmark, not a full M365 scan — and it says so. Recommendation numbers and titles referenced from the CIS Benchmark, © Center for Internet Security; the full benchmark text is not reproduced." },
    ],
  },
  {
    build: 221, date: "2026-08-10", title: "Stop reporting what you already fixed",
    items: [
      { kind: "fixed", tool: "MS Learn checks", text: "A policy that already excluded the shared-device group was still reported as breaking Teams devices. Every one of these checks remediates by adding that exclusion — but the detection never looked at whether it was already there, so CA004 showed the device-code finding while plainly excluding CAB-SEC-U-TeamsSharedDevices on the card above it. A finding whose entire remediation is already in place is not a lesser problem, it is not a problem: those are now suppressed rather than downgraded, and the summary says how many were handled that way so nothing goes quietly missing." },
      { kind: "fixed", tool: "MS Learn checks", text: "The convention groups (break-glass, shared devices) are resolved before the checks run rather than after. They were looked up only to build the fixes, which is why the checks could not tell an existing exclusion from a missing one. It costs one directory lookup before the first paint — a fair trade for not reporting problems that were solved months ago." },
    ],
  },
  {
    build: 220, date: "2026-08-10", title: "The shared-devices group it already had",
    items: [
      { kind: "fixed", tool: "MS Learn checks", text: "The shared-devices fixes asked for a group ENCA already ships. CAB-SEC-U-TeamsSharedDevices is the displayName in the bundled group templates and the name every exclusion in the R26.6 catalog actually uses — CA000, CA004, CA007, CA008, CA014, CA015, CA016 — but it was missing from the list of names these fixes accept, so a tenant that had done exactly the right thing was told six findings needed a group that did not exist. It is now the canonical name; the four older spellings stay as aliases." },
      { kind: "fixed", tool: "MS Learn checks", text: "Create now builds from the bundled template when there is one. It always made a bare, empty role-assignable group — but the shared-devices template is dynamic, with a membership rule that picks up the Teams Rooms resource accounts by their service plans, so it fills itself. The old path left an empty group to populate by hand and named it something the baseline never references. (Role-assignable and dynamic are mutually exclusive in Entra, so the template has to win.)" },
    ],
  },
  {
    build: 219, date: "2026-08-10", title: "Recreates: bring the members, then clean up after",
    items: [
      { kind: "fixed", tool: "Conditional Access groups", text: "Disable nesting is no longer offered on a role-assignable group. Entra already refuses to put a group inside one — “Group nesting isn't supported. A group can't be added as a member of a role-assignable group” — so the property would have changed nothing, and the recreate it may have led to would have been a new object id for no gain at all. The row says why instead." },
      { kind: "fixed", tool: "Conditional Access groups", text: "Recreating a group as role-assignable now carries its members across. It never did: it renamed the original, created the replacement, moved every policy — and left the new group empty, so an include group applied to nobody and an exclude group excluded nobody until someone noticed and copied the members by hand. Both recreate paths use the same move now, and both ask for RoleManagement.ReadWrite.Directory alongside Group.ReadWrite.All, because Microsoft is explicit that Group.ReadWrite.All alone cannot manage the membership of a role-assignable group." },
      { kind: "new", tool: "Conditional Access groups", text: "🧹 Archived groups, in ① Check: the leftovers every recreate deliberately leaves behind — “X (legacy 2026-08-04)”, “X (nesting …)”, “X-static-…” — found, listed and deletable. Each row shows what replaced it, how many members it still has and which policies still reference it. Anything a policy still points at is left unticked, because deleting it would leave that policy targeting nothing; anything still holding members is flagged, because that means its members were never carried across. Typed confirmation, a Markdown record of what was removed, and a reminder that a deleted group is restorable for 30 days — and that Group Analyzer, linked from the dialog, is what tells you whether Intune, licensing or Azure RBAC still point at the old id." },
    ],
  },
  {
    build: 218, date: "2026-08-10", title: "It assigns roles too, so it says so",
    items: [
      { kind: "improved", tool: "List Policies", text: "The action is called Assign groups or roles now — on the selection bar, on the per-policy card, in the help and at the top of the change report. It has been able to set directory roles since build 211, but the label still promised only groups, which is a good way to keep a capability hidden from the people who would use it. The wizard title follows what you are doing: “Assign groups or roles” while you are still choosing, then the specific one." },
    ],
  },
  {
    build: 217, date: "2026-08-10", title: "Legacy auth: the block and the noise — and a scorecard you can click",
    items: [
      { kind: "fixed", tool: "Best-practice & bypass checks", text: "Twelve HIGH findings next to a 100-point legacy signal was both too loud and too quiet. The per-policy 'legacy targeted but not blocked' finding now correlates with the tenant's dedicated block, the way the DRS and platform checks already do: with an enabled tenant-wide legacy block, a grant policy that merely lists legacy client types drops to LOW ('covered by the tenant-wide block' — CA applies the union, the block wins), with the reminder that the block's own exclusions are the only legacy path left. A block that is enabled but narrower than All users downgrades them to MEDIUM instead; no block at all stays HIGH. The scorecard mirrors it: 100 only when the block covers everyone, 70 for a narrower block, 50 report-only, 0 none." },
      { kind: "improved", tool: "Best-practice & bypass checks", text: "The Zero Trust scorecard now filters the findings: click a pillar or a signal and the list below narrows to the finding categories that signal is derived from — 'Legacy authentication blocked' shows only the Legacy Authentication findings, 'Break-glass identified' only Break-Glass Coverage, a pillar shows everything its signals draw on. A dismissable chip in the filter bar names the active categories, the severity chips count only what is on screen, and clicking the same signal again — or All — clears it." },
    ],
  },
  {
    build: 216, date: "2026-08-10", title: "Select all shown, in the role picker",
    items: [
      { kind: "improved", tool: "Conditional Access groups", text: "The directory-role picker gains Select all shown, which takes whatever the list is currently displaying — so it follows both the “administrator roles only” tickbox and the search box. Search for Teams and it selects every Teams role; untick the filter and it selects every built-in template. It adds to the selection rather than replacing it, so several searches can be combined into one assignment." },
    ],
  },
  {
    build: 215, date: "2026-08-10", title: "The beta banner, front and centre",
    items: [
      { kind: "improved", tool: "All tools", text: "The BETA \u2014 not production marker moved from the top-right corner to the middle of the top bar: a bold red banner centred over the header, unmissable in screenshots and demos alike." },
    ],
  },
  {
    build: 214, date: "2026-08-10", title: "Credit where the block is",
    items: [
      { kind: "fixed", tool: "Best-practice & bypass checks", text: "The scorecard's 'Legacy authentication blocked' signal scored 0 when ANY legacy-auth finding existed — so an unrelated policy that lists legacy client types without blocking them erased the credit for a real, enabled legacy-auth block (e.g. CA002-BLOCK-…-LegacyAuthentication). The signal is now measured from the policies directly: 100 for an enabled block targeting legacy client types, 50 when the block only exists in report-only, 0 when there is none. Findings still tell the full story either way." },
    ],
  },
  {
    build: 213, date: "2026-08-10", title: "A posture score, and seven checks deeper",
    items: [
      { kind: "new", tool: "Best-practice & bypass checks", text: "Zero Trust scorecard — three pillars (Verify explicitly, Least privilege, Assume breach), each a weighted average of 0-100 signals derived from the policy set and the findings, with an overall posture number on the summary and in the Markdown export. A number, not a verdict: it points at the findings, it does not replace them. Modeled on the scorecard in Jhope188's CA Policy Analyzer (independent reimplementation, credited in the README)." },
      { kind: "new", tool: "Best-practice & bypass checks", text: "Seven new checks: no sign-in-risk / no user-risk policy (Identity Protection signals computed but unused), Microsoft-managed policy detection including disabled Baseline Security Mode phantom drafts (MC1246002), platform-scoped policies without an unknown-platform block (the platform condition comes from the user agent, which is spoofable), named-location hygiene (dangling location references, 'All trusted locations' while IP locations sit unmarked, country locations with empty country lists), broad MFA policies with client-app-type holes, disabled resilience defaults, and authentication-context / Protected Actions policies (basic MFA instead of a strength, All-users scoping, report-only step-up, missing break-glass exclusions)." },
      { kind: "new", tool: "All tools", text: "Beta channel: a deployment on any host other than the production one wears a permanent BETA ribbon and a [BETA] page title, so a test deployment can never be mistaken for production." },
    ],
  },
  {
    build: 212, date: "2026-08-04", title: "146 roles, and only one of them showing",
    items: [
      { kind: "fixed", tool: "List Policies", text: "A policy scoped to many things showed only the first of them. The list row and the card summary printed users.inc[0] and nothing else — no count, no ellipsis — so a policy assigned a group plus 145 directory roles read exactly like one assigned a single group, and an assignment that had just been written looked like it had not been. Both now say “+N more”. The applications column already did this; the user column never did." },
      { kind: "fixed", tool: "Conditional Access groups", text: "The assign wizard only reloaded the policies when it was closed with the Close button. Closing it with Cancel, or by clicking outside it, left the app showing the state from before the write. Any way out now reloads, and only when something actually changed." },
      { kind: "improved", tool: "Conditional Access groups", text: "The role picker is about administrator roles, which is what people mean when they ask for them. “All built-in roles” has gone: directoryRoleTemplates includes Guest User, Restricted Guest User, Device Join and the Partner support roles, and offering all 146 behind one button is how a policy ends up scoped to things nobody intended. The list defaults to roles with “Administrator” in the name plus the privileged set, the quick pick selects exactly those, and a tickbox reveals the rest with a note about what is in there." },
    ],
  },
  {
    build: 211, date: "2026-08-04", title: "Assign directory roles, not just groups",
    items: [
      { kind: "new", tool: "Conditional Access groups", text: "The assign wizard can now target a policy's Directory roles — the same include and exclude the portal offers under Users. Choose Groups or Directory roles at the top, and the same actions apply to whichever you picked, bar “Set INCLUDE to All Users”, which has no role equivalent and is hidden. This is the assignment behind every “require MFA for admins” policy, and it was the one thing the wizard could not express." },
      { kind: "new", tool: "Conditional Access groups", text: "Quick picks: Microsoft's privileged set — the fourteen roles Microsoft names as the minimum to require MFA on (Global, Application, Authentication, Billing, Cloud Application, Conditional Access, Exchange, Helpdesk, Password, Privileged Authentication, Privileged Role, Security, SharePoint and User Administrator) — or every built-in role, or clear. The set is held as names and resolved against this tenant's own role templates rather than hard-coded GUIDs, because a wrong GUID would silently target nothing at all." },
      { kind: "improved", tool: "Conditional Access groups", text: "The wizard is explicit about the limit that catches people out: Conditional Access enforces built-in roles only. Custom roles and administrative-unit-scoped assignments are not covered by a policy scoped this way — said at the point of choosing, again in the review, and once more in the change report. Setting include roles on a policy that currently covers All users warns that it will narrow to those roles." },
      { kind: "fixed", tool: "Conditional Access groups", text: "The no-op check that skips policies an assign would not change compared only groups and users. A role-only edit therefore compared equal and would have been skipped on every policy — the run reporting success having written nothing. It compares roles now." },
    ],
  },
  {
    build: 210, date: "2026-08-04", title: "Small things: version on the tool, autofill on the search",
    items: [
      { kind: "improved", tool: "All tools", text: "The version badge now sits on the tool's own header card, not only on the home tile — which is where you are when you wonder whether what you are looking at has changed since last time. Hovering it still gives the full note of what that version covers. It survives the tool re-rendering its own header, so it does not vanish after a scan." },
      { kind: "improved", tool: "Sign-in failures", text: "The search box autocompletes, like the user fields elsewhere in the app. Two sources, in order: the users and apps that actually appear in the current result — the only ones worth typing once a scan has run — and then the directory, for when it has not. Typing two characters searches Entra; focusing the empty box offers what is already on screen." },
    ],
  },
  {
    build: 209, date: "2026-08-04", title: "Sign in without a pop-up (for Edge work profiles)",
    items: [
      { kind: "fixed", tool: "All tools", text: "Microsoft Edge signed into a work profile could loop the sign-in forever, while the same account in the same browser without a profile worked. Edge's automatic profile switching decides a work sign-in belongs to another profile and reopens the pop-up in that profile's window — which severs the link back to the page that opened it. The pop-up then has no way to hand the response back, so Entra just asks again." },
      { kind: "new", tool: "All tools", text: "A redirect sign-in is now available: “Pop-up not working? Sign in without one” under the sign-in button. It navigates this tab instead of opening a window, so there is no opener to lose, and the choice is remembered — the sign-in button uses it from then on, with the link offering to switch back. Returning from it carries straight on into the tenant rather than showing the sign-in screen to somebody who has just signed in. The pop-up remains the default; it keeps the page as you left it." },
      { kind: "improved", tool: "All tools", text: "A pop-up that closes on its own now names Edge's profile switching as the first thing to check, since that is a browser problem with a one-click fix rather than anything to do with the tenant." },
    ],
  },
  {
    build: 208, date: "2026-08-04", title: "The sign-in popup that ate its own answer",
    items: [
      { kind: "fixed", tool: "All tools", text: "Sign-in could loop on Microsoft's account picker: pick an account, land on /common/reprocess, and be asked to pick an account again, forever. The redirect URI is this app's own page, so after authentication the popup navigated back here and loaded the entire application again — every script, and a second MSAL instance — inside a window whose only job was to hand its own URL back to the opener. That second instance could consume the authorization response before the opener read it, leaving the sign-in with nothing to complete and the picker to reappear. The popup, and the hidden iframe used for silent token renewal, now stop loading the moment they see they are carrying an auth response. Nothing else changes: no new redirect URI, so no app registration needs touching." },
    ],
  },
  {
    build: 207, date: "2026-08-04", title: "A sign-in that tells you why it failed",
    items: [
      { kind: "fixed", tool: "All tools", text: "A failed sign-in could return you to the sign-in screen saying nothing at all. MSAL reports user_cancelled for any pop-up that closes without a token — not just the one you close yourself, but also a Conditional Access policy interrupting the sign-in, a tenant that has not consented, or an account blocked from the app — and the handler treated every one of those as “they changed their mind” and returned silently. It now always says what happened, in place under the sign-in button rather than as an alert you dismiss, and recognises the codes that matter: blocked by Conditional Access, MFA needed, device policy, consent missing, app not present in the tenant, redirect URI, wrong account type. Each one says what to do next, and the raw code and timestamp sit underneath in one click-to-select line for a ticket." },
    ],
  },
  {
    build: 206, date: "2026-08-04", title: "The logo, properly this time",
    items: [
      { kind: "fixed", tool: "All tools", text: "205 fixed half of it. The policy-card marks stopped being hard-coded, but they read the deployment's own BRANDING — and a per-audience override does not mutate that. activeBrand() builds a merged copy for the chrome and leaves the global untouched, so under an override the header wore the right logo while every policy card still drew the deployment's. The active look is now published as Brand.current and that is what draws the marks. Exports are deliberately excluded and still carry the neutral product credit, which is the entire point of an override changing chrome only." },
    ],
  },
  {
    build: 205, date: "2026-08-04", title: "A logo that should not have been there",
    items: [
      { kind: "fixed", tool: "All tools", text: "A rebranded deployment was still showing the Limon-IT mark on every policy card. js/branding.js was meant to be the one file that carries the identity, but js/render.js hard-coded assets/logo-mark-light.svg and assets/logo-mark-dark.svg for the two on-screen policy marks, so a fork's own logo never reached them. Both now come from branding, and a wide wordmark keeps its aspect instead of being squashed into a 30-pixel square. Exports are unaffected — they carry the customer's tenant branding and never a product logo, which was already correct." },
      { kind: "fixed", tool: "Conditional Access groups", text: "Disable nesting could be offered on the archived half of an earlier recreate — a group still called “… (legacy 2026-08-04)”. Acting there is wrong twice over: the live group is the one without the suffix, and a recreate would have created a permanent new group still carrying the archive suffix in its name, then renamed the old one to “… (legacy …) (nesting …)”. It now recognises all three archive shapes this tool leaves behind and refuses, pointing at the live group instead." },
      { kind: "new", tool: "All tools", text: "Reports and confirmations that tell you to check Group Analyzer now link to it. Markdown rendering learned links, including an in-app form that closes whatever is open and lands you on the tool — being told to go and find something is not the same as being taken there." },
      { kind: "fixed", tool: "All tools", text: "Builds 203 and 204 were dated 2026-07-28. They were released today. Corrected — and the note on the List Policies mobile fix no longer blames a sticky offset that build 201 had already fixed properly; the real reason that toolbar stops sticking on a phone is that it wraps to five rows and pinning a quarter of the viewport leaves nothing to read." },
    ],
  },
  {
    build: 204, date: "2026-08-04", title: "List Policies on a phone, and more than one scoped admin",
    items: [
      { kind: "improved", tool: "List Policies", text: "Usable on a phone. The toolbar is no longer sticky below 680px — not because the offset was wrong (build 201 already measures that correctly) but because on a narrow screen this particular toolbar wraps to five rows, and pinning a quarter of the viewport leaves nothing to read. The action bar under it stops sticking for the same reason. The policy card was a three-column grid, which at 390 pixels gave columns barely wider than a word; it is one column, with the dividers that assumed three of them removed. And the list table was width:100%, so it crushed its columns instead of scrolling; it scrolls now. The state filters swipe sideways rather than stacking three rows deep, and the action bar wraps to two rows instead of one squeezed line." },
      { kind: "improved", tool: "Protect exclusions", text: "The scoped-administrator box takes more than one account. Separate them with a comma — a break-glass pair, or an admin plus the team that covers them, which is exactly the shape you want when the whole point is that tenant-level admins can no longer manage these groups. Each account is resolved and granted on its own, so one bad UPN no longer costs the others, and every outcome reaches the change report by name; an account that already holds the scoped role is reported as such rather than as a failure. Type-ahead now completes the entry after the last comma instead of searching for the whole line. Applies to both entrances — the standalone tile and CA groups ⑥." },
    ],
  },
  {
    build: 203, date: "2026-08-04", title: "Close the side door: disable group nesting",
    items: [
      { kind: "new", tool: "Conditional Access groups", text: "🚫 Disable group nesting (BETA), on any present, non-dynamic group in ① Check. A nested group is an invisible route into a Conditional Access assignment: someone adds a group to a group, a policy's scope widens, and the policy itself was never touched — so nothing in a review of that policy shows it happened. Entra's beta disableNesting property closes it: with the property set, no group can be added as a member. On a persona group, where the whole design assumes membership is deliberate, that is worth having." },
      { kind: "new", tool: "Conditional Access groups", text: "Detection is honest about what it cannot know. A plain read does not return disableNesting at all — only an explicit request for that one property does — so ① Check asks for it separately, after the table is already on screen, and reports three states rather than two: disabled, allowed, or not reported. “Not reported” means this tenant does not surface the property yet; it does not mean nesting is allowed, and the tool does not pretend otherwise." },
      { kind: "new", tool: "Conditional Access groups", text: "The write path tries the harmless thing first. Microsoft documents a dedicated permission for updating this property but does not list the property as updatable, and in the field it currently only takes at creation — so ENCA attempts the in-place change and then reads the value back to confirm, because Entra will happily accept a PATCH and silently ignore a property it does not recognise. Only if that genuinely fails does it offer to recreate the group — rename the current one aside, create it again with nesting disabled, move the user members, repoint every Conditional Access assignment — behind its own separate typed confirmation, never the first one. When Microsoft finishes shipping this, the recreate simply stops being reached." },
      { kind: "new", tool: "Conditional Access groups", text: "It refuses to run on a group that already contains nested groups, and says which ones. A nesting-disabled group cannot hold them, so recreating would quietly drop those memberships — and with them every user who was only a member through the nested group. That is exactly the kind of loss that is discovered months later, so the tool stops and hands you the list instead of proceeding and reporting the damage afterwards." },
      { kind: "new", tool: "Conditional Access groups", text: "If a recreate is needed the group gets a new object ID. Conditional Access assignments are moved for you; app assignments, Intune, group-based licensing and Azure RBAC are not, and the confirmation says so and points at Group Analyzer. The old group is renamed rather than deleted, so it is recoverable, and a failed create rolls the rename back rather than leaving the tenant half-changed. Needs Group-NestingSupport.ReadWrite.All and Group.ReadWrite.All, on demand. Background: Daniel Bradley, ourcloudnetwork.com." },
    ],
  },
  {
    build: 202, date: "2026-07-28", title: "Protect keeps its result",
    items: [
      { kind: "improved", tool: "Protect exclusions", text: "Same manners as Sign-in failures now: opening the tool shows a ▶ Scan button instead of immediately reading the directory, the result stays when you switch tabs and come back (until an explicit ⟳ Rescan), and a scan in flight survives navigating away. The shared group scan also loads on demand rather than on open, so just visiting the tool costs nothing. Applies to both entrances — the standalone tile and CA groups ⑥. The scoped-administrator field also auto-completes UPNs now, the same way the What-If user field does." },
    ],
  },
  {
    build: 201, date: "2026-07-28", title: "Sign-in failures, phone-sized",
    items: [
      { kind: "fixed", tool: "All tools", text: "On a phone, the sticky chrome (header, tool tab bar, each screen's toolbar) overlapped the content and stole taps — the layer offsets were hard-coded for a one-row desktop header, and on a narrow screen the header wraps taller. The offsets are now measured from the real header and tab-bar heights (and re-measured on resize and screen changes), so every sticky layer — toolbars, the Help table of contents, the List screen's action bar, the pinned labels — lands where the previous layer actually ends, at any width." },
      { kind: "improved", tool: "Sign-in failures", text: "The per-sign-in list is now the DEFAULT view — a failed sign-in is usually investigated one event at a time, and the newest event is the one you came for; Per policy stays one tap away for the aggregate picture. And because this is exactly the tool that gets opened from a phone when something is blocking someone right now, it now behaves on small screens: full-width search, the policy chips as one swipeable strip instead of a wall, tighter cards with wrapping instead of clipping, and the Per-policy table scrolls sideways." },
    ],
  },
  {
    build: 200, date: "2026-07-28", title: "Protect reads top-down",
    items: [
      { kind: "improved", tool: "Protect exclusions", text: "The panel now reads in the order you work: the administrative unit, scoped administrator and confirmation first, the group list below it — with a clearer explanation of why only the unprotected ASSIGNED exclusion groups are pre-selected. Dynamic groups are opt-in: their members follow a membership rule, not manual adds — the restriction still guards the group object (rule edits included) — and role-assignable groups are already privileged-only. The confirmation tick also survives toggling groups now." },
    ],
  },
  {
    build: 198, date: "2026-07-28", title: "Protect exclusions gets its own front door",
    items: [
      { kind: "new", tool: "Protect exclusions", text: "The exclusion-group protection workflow is now also a tool of its own on the home grid — same engine as CA groups ⑥ Protect (one state, one renderer, two entrances): restricted management administrative unit created if missing or reused, per-group protection status, optional AU-scoped Groups Administrator, explicit acknowledgement, Markdown report. Opening either view primes the other — the group scan is shared." },
    ],
  },
  {
    build: 197, date: "2026-07-28", title: "Exclusion groups, out of reach",
    items: [
      { kind: "new", tool: "Conditional Access groups", text: "⑥ Protect — membership of a CA exclusion group is a Conditional Access bypass, and any tenant-level Groups/User Administrator can quietly hand it out. The new tab places the exclusion groups in a restricted management administrative unit (isMemberManagementRestricted — set at creation, immutable), after which only roles scoped to that administrative unit can change their members; tenant-wide admins, Global Administrator included, drop to read. Shows which exclusion groups are already protected, creates or reuses the restricted AU, and can grant one account Groups Administrator scoped to the AU so membership stays manageable — recommended, and called out because it also affects this tool's own ⑤ Import members. Behind an explicit acknowledgement; ends with a Markdown report. Needs AdministrativeUnit.ReadWrite.All (added to the app-registration script — re-run it against an existing app to pick the permission up), the Privileged Role Administrator role, and Entra ID P1 for AU administrators. Cloud security groups only — mail-enabled and on-premises-synced groups are rejected by Graph." },
    ],
  },
  {
    build: 196, date: "2026-07-27", title: "Compare users and Named locations are out of BETA",
    items: [
      { kind: "improved", tool: "Compare users", text: "Out of BETA, at v1.0. Nothing about it changed in this build — the badge is off because the tool has held up: per-policy assignment for two to eight users with the group, role or direct exclusion behind every difference, the membership grid underneath it, and the optional What-If sign-in run per user. It stays read-only and resolves per user, so it is unaffected by tenant size." },
      { kind: "improved", tool: "Named locations", text: "Out of BETA, at v1.4. It still writes to the tenant, and that badge stays: create, edit and delete IP-range and country locations, with CIDR and ISO-code validation, a warning when the trusted flag changes what policies do, and a typed confirmation before deleting a location a policy still references." },
      { kind: "fixed", tool: "All tools", text: "The README still listed Sign-in failures as BETA, three builds after it graduated. Corrected." },
    ],
  },
  {
    build: 195, date: "2026-07-27", title: "The summary follows you down the page",
    items: [
      { kind: "improved", tool: "Group Analyzer", text: "The summary chips now sit in a strip that stays put while you scroll — in both the sweep and the single-group view. On an account with a few hundred references the counts are the navigation (each area chip jumps to its section), and having them scroll away meant returning to the top to move anywhere. The object's name rides along, so it stays obvious whose result you are reading, and in the sweep the search box and the unused-only toggle come with it." },
      { kind: "improved", tool: "Group Analyzer", text: "The single-group header no longer buries the counts under a wall of group memberships. The object ID and the “member of / contains / roles” lines moved into their own card below the strip, where a hundred-group membership list can be as long as it likes." },
    ],
  },
  {
    build: 194, date: "2026-07-27", title: "Sweep only the groups Conditional Access actually uses",
    items: [
      { kind: "new", tool: "Group Analyzer", text: "New sweep scope, and the new default: Only groups used by Conditional Access. It takes the include and exclude groups off every policy already loaded — enabled, report-only and Off alike — so it needs no directory enumeration at all and is bounded by your baseline rather than by the size of the tenant. On a 20 000-group tenant it is the difference between a sweep you plan and one you just run. It is also the question worth asking here: not “which of my 20 000 groups is dead”, but “now that Conditional Access depends on this group, what else does it touch?”" },
      { kind: "new", tool: "Group Analyzer", text: "Dangling references are kept, not dropped. When a policy names a group id the directory can no longer resolve, that row stays in the sweep flagged “not in the directory”, with the policies that name it — because the policy still points at it, so that assignment targets nobody, and a policy quietly scoped to nothing deserves more attention than a group that is merely unused. A chip filters the table down to them, the popup spells out the consequence, and they carry through to the Markdown, HTML and CSV exports." },
      { kind: "improved", tool: "Group Analyzer", text: "Opening the tool no longer reads a page of groups to seed the single-group picker. With the sweep as the default mode that list is not even on screen, so it is fetched when the picker is actually reached — switching to single-group mode, or clicking into the box." },
    ],
  },
  {
    build: 193, date: "2026-07-27", title: "Lemon headings, and the sweep up front",
    items: [
      { kind: "improved", tool: "All tools", text: "In dark, tool card titles are lemon rather than white — the same role the accent plays on limon-it.nl, where it is green in light and lemon in dark. Section labels stay white: on the site only the small eyebrow labels take the accent, headings do not. The BETA pill is now an outlined lemon chip rather than a solid one, because a solid lemon pill sitting beside a lemon title turns the whole line one colour." },
      { kind: "improved", tool: "Group Analyzer", text: "Sweep every group is the default mode. It is the more useful first move — it answers “which of my groups is dead” across the whole tenant, and any single group is one click away from the result." },
      { kind: "improved", tool: "All tools", text: "The NEW badge is off CA validator, What-If and Change audit. They have been in for several builds; a badge that never comes off stops meaning anything." },
    ],
  },
  {
    build: 192, date: "2026-07-27", title: "Dark mode, in Limon-IT colours",
    items: [
      { kind: "improved", tool: "All tools", text: "The dark theme now uses limon-it.nl's own palette, value for value: the background, surfaces, borders, ink and the sage muted tone are lifted straight from the site, and the lemon is the logo lemon (#f7d65a) rather than the duller shade this theme had drifted to. The greens are deeper and greener, so the tools and the site read as one product instead of two." },
      { kind: "improved", tool: "All tools", text: "More than a palette swap: the site's rule is that the green is the surface and the lemon is the signal, and this theme had it the other way round. So in dark, tool titles are white rather than green, the BETA and NEW pills are the site's lemon category pill (uppercase, letter-spaced, dark green text), the primary button is lemon, and the home screen carries the site's two-tone hero glow. Light mode is untouched — there the green is the accent, exactly as on the site." },
      { kind: "fixed", tool: "All tools", text: "Dark-mode rules that need more than a variable swap were only written for the explicit theme picker, so anyone on Auto with a dark OS got the light-mode active tab — white text on green. Every dark rule now exists in both branches, and they are kept in parity." },
      { kind: "fixed", tool: "All tools", text: "The faint tone used for “not applicable” rows and disclosure carets fell below 3:1 against the new, lighter surface. Lifted back over the line; every other text pair in the theme checks out at AA or better." },
    ],
  },
  {
    build: 191, date: "2026-07-27", title: "Group Analyzer: a way back, and a way to sweep less",
    items: [
      { kind: "new", tool: "Group Analyzer", text: "Deep analyze no longer costs you the sweep. Drilling into a single group keeps the finished sweep loaded, and ← Back to the sweep appears above the result to put it straight back — same groups, same search, same “only unused” filter, no second scan. It survives analysing several groups in a row, and is cleared only by a new sweep or Reset." },
      { kind: "new", tool: "Group Analyzer", text: "A sweep can be narrowed by name: starts with, ends with or contains. Naming conventions live at both ends of a name, so a prefix like CAB-SEC- is usually enough to cut a 20 000-group tenant down to the set worth looking at — and “Groups in scope” then counts matches rather than raw groups, so “first 100” means a hundred groups you care about. The filter runs server-side where Graph supports it (endsWith needs $count, which pairs with the ConsistencyLevel header ENCA already sends) and falls back to filtering locally where a tenant rejects it. The scope is carried into the sweep header and into every export." },
      { kind: "new", tool: "Group Analyzer", text: "Purview, as far as Graph allows: the container sensitivity label on a group is now read and reported under Microsoft 365. It is worth having — the label drives the team's and site's privacy, guest access and external sharing, so membership plus label is the real posture. It is also the only part of Purview with a Microsoft Graph surface: DLP policies, retention policies, label publishing policies, insider risk and communication compliance live behind Security & Compliance PowerShell, which a static site cannot call. The help text says so outright rather than letting a clean result imply Purview was checked." },
      { kind: "new", tool: "Group Analyzer", text: "The summary chips do something. In a sweep, “groups” clears the filters, “with no usage found” toggles the unused-only list, “services read” opens the receipt — every service read, what it found and how long it took — and “not read” jumps to the failures. On a single group, each area chip jumps to its section." },
      { kind: "fixed", tool: "All tools", text: "A checkbox sitting inside a What-If–style form field was being inflated into a 38-pixel bordered square: the rule that gives text inputs and selects their height was matching every input, tick boxes included." },
      { kind: "fixed", tool: "Group Analyzer", text: "When all candidate shapes of a call failed, the “Not read” entry said only “none of 3 known shapes worked” and swallowed the individual reasons — the joiner used the same separator the error shortener splits on. The per-URL reasons are back." },
    ],
  },
  {
    build: 190, date: "2026-07-27", title: "Group Analyzer: no second scan, and two calls that were quietly failing",
    items: [
      { kind: "improved", tool: "Group Analyzer", text: "Clicking a group in a tenant sweep no longer re-runs the whole analysis. The sweep already holds every (group, object) hit, so the row now opens a popup that filters what is in memory — instant, on a tenant of any size. The one thing a sweep genuinely cannot know is inheritance, because it matches each group only against itself; the popup says so and offers ⤢ Deep analyze, which re-reads that single group with its parent groups expanded. Markdown, HTML and CSV export straight from the popup, for that group alone." },
      { kind: "fixed", tool: "Group Analyzer", text: "Intune scripts came back 403 while compliance and configuration profiles read fine, which looked like a role problem and was not: PowerShell scripts, macOS shell scripts and remediations sit behind their own permission, DeviceManagementScripts.Read.All, and are not covered by DeviceManagementConfiguration.Read.All. It is now requested with the rest of the Intune area and added to the app registration script." },
      { kind: "fixed", tool: "Group Analyzer", text: "Access packages came back 400 on both calls. The cause was nesting inside an $expand — $expand=accessPackage($select=…) and $expand=resourceRoleScopes($expand=scope,role) — which Graph rejects outright while naming nothing. Both are now single-level expands, and because entitlement management has renamed these relationships between versions before, each call tries a short ladder of known spellings and takes the first that answers instead of failing on the first miss." },
      { kind: "improved", tool: "Group Analyzer", text: "A failure now says what to do about it. Under “Not read”, each entry carries the permission the call needs and, separately, the directory or Intune role the signed-in user needs on top of it — those are different things, and a consented scope is often not enough. A 404 is called out as normal for a workload the tenant does not use, rather than looking like a fault." },
      { kind: "new", tool: "Group Analyzer", text: "Export HTML: a self-contained report — summary cards, every reference grouped by service, and the “Not read” list — that opens on any machine with no access to the tenant. The artefact to attach to a change request when the argument is that a group must not be touched. Available for a single group, for a whole sweep, and from the per-group popup." },
      { kind: "fixed", tool: "Group Analyzer", text: "The tenant-sweep card had a dead band above the search row and its content ran off the right edge: it reused the shared sticky toolbar, which is built for the top of a screen and breaks inside a card that clips its overflow. The card now has its own toolbar and the table scrolls instead of the card." },
      { kind: "improved", tool: "All tools", text: "A failed Graph read used to throw a bare “Graph request failed (403)”. It now carries Graph's own message, code and details — the same treatment writes already had — so every tool says whether it hit a missing scope, a missing role or a malformed query." },
    ],
  },
  {
    build: 189, date: "2026-07-27", title: "Where is this group actually used?",
    items: [
      { kind: "new", tool: "Group Analyzer", text: "New tool (BETA) in Analyse & simulate. A group is a shared handle: one admin scopes a Conditional Access policy to it, another targets an Intune configuration profile at it, a third grants it a role on an Azure subscription — and nobody sees the whole picture, so adding a member has consequences that are invisible at the moment of the change. Paste a group name, a UPN or an object ID and get every place it is referenced, across 23 services: Entra ID (group nesting, administrative units, directory roles including PIM eligibility, enterprise application assignments, group-based licensing, the authentication methods policy, Conditional Access, access packages, admin-consent reviewers and — for a user — what they have actually registered), Intune (enrolment device-limit and platform restrictions, compliance policies, configuration profiles across device / settings catalog / ADMX, PowerShell and shell scripts and remediations, app protection, app configuration, app assignments, Autopilot profiles, Windows update profiles), Microsoft 365 (whether the group is an M365 group with a team on it) and Azure RBAC across every subscription and management group you can read, down to resource scope. After Jasper Baes' Microsoft Cloud Group Analyzer, re-implemented in the browser against delegated permissions — nothing installed, no client secret." },
      { kind: "new", tool: "Group Analyzer", text: "Parent groups are taken along. If the group is nested inside another group, anything targeting the parent reaches these members too — those hits are reported with “via parent group …” in the Matched via column, so an inherited reference is never mistaken for a direct one. For a user, every group they are a member of and every directory role they hold is in scope, so you see what the person is actually subject to." },
      { kind: "new", tool: "Group Analyzer", text: "Sweep every group: the same checks run tenant-wide and produce a group × service count table plus the list of groups nothing references — the starting point for a clean-up. Each service is read once and matched against every group, so a sweep costs little more than a single lookup; the per-group lookups (nesting, administrative units, app assignments, licensing, Teams) are batched 20 at a time through Graph's $batch and can be switched off for a fast first pass. Click any row to analyse that group on its own." },
      { kind: "new", tool: "Group Analyzer", text: "Nothing is read that you did not ask for. Entra, Intune, Microsoft 365 and Azure are ticked independently, and each area asks for its own permissions at the moment you tick it — while the click is still a live user gesture, which is where a consent popup actually survives. Azure is a different resource entirely (management.azure.com), so it gets its own token and its own consent, never bundled with Graph. Any service that failed or was never granted is listed by name with the reason under “Not read”: nothing found only ever means nothing found in what was actually read." },
      { kind: "new", tool: "All tools", text: "The permissions overview on the home screen now lists the six additional read scopes Group Analyzer can ask for and, separately, the Azure Resource Manager permission — marked as its own resource rather than mixed into the Graph consent request." },
    ],
  },
  {
    build: 188, date: "2026-07-23", title: "Compare users, side by side",
    items: [
      { kind: "new", tool: "Compare users", text: "New tool (BETA) in Analyse & simulate: add two to eight users and see where Conditional Access treats them differently. Per enabled or report-only policy, whether each user is included, excluded (hover for the group, role or direct exclusion behind it) or not targeted — rows where the users differ are flagged, and a differences-only toggle (on by default) hides the rest. A membership grid shows the groups and directory roles behind those differences. Optionally describe one What-If sign-in (resource, platform, client, IP/country, device state, risk) and it runs once per user through the What-If engine — a verdict per user, then the per-policy matrix of who it would actually hit. Markdown export of the whole comparison. Resolution is per user (transitiveMemberOf), so no tenant-wide group expansion — it stays fast on any tenant size." },
    ],
  },
  {
    build: 187, date: "2026-07-22", title: "Updates inherit what already works",
    items: [
      { kind: "fixed", tool: "Import", text: "Updating an existing policy (match & replace) could fail with a bare Graph 400 when the newer baseline version carried a terms-of-use or custom authentication-strength id from the source tenant that the dependency map couldn't place — even though the policy being replaced obviously has working ids. Those ids now fall back to the replaced policy's own terms of use / strength (tenant-valid by definition), with a note in the change report. A failed update also now says explicitly that an update is create-new-version-then-switch-old-Off, and that the current policy is untouched and still active when the create fails." },
    ],
  },
  {
    build: 186, date: "2026-07-22", title: "Import members stays inside the baseline",
    items: [
      { kind: "fixed", tool: "Conditional Access groups", text: "⑤ Import members offered every assignable group the scan knew — including ad-hoc groups only referenced by policies, so a persona named Global could auto-map to a Global-U-Exclude-MFA-P exclusion group by name coincidence. The target list (and the auto-mapping) is now restricted to baseline deployment-model groups — the bundled templates and the active catalogs — by default; a checkbox opts the remaining policy-referenced groups back in when you really mean one of them. Mappings you picked by hand are never overwritten by the toggle." },
    ],
  },
  {
    build: 185, date: "2026-07-22", title: "Pilot users, meet your groups",
    items: [
      { kind: "new", tool: "Conditional Access groups", text: "⑤ Import members — bulk-add deployment-test users to the CA groups from a CSV, the browser equivalent of the Add-UsersToCAGroup PowerShell script. A UPN column is enough; with a Persona column (multi-persona cells split on , ; | or spaces) every user is auto-routed to the mapped group, pre-matched against the tenant's group names — including abbreviated conventions (internals → …-INT). Users are resolved, existing memberships pre-checked (already-members are skipped, not re-added), and nothing is written until an explicit review step. Dynamic groups are excluded — Entra manages those memberships. Produces a Markdown change report per group. Consents Group.ReadWrite.All on demand." },
      { kind: "improved", tool: "Sign-in failures", text: "Out of BETA." },
    ],
  },
  {
    build: 184, date: "2026-07-22", title: "From a failure to the policy in one click",
    items: [
      { kind: "improved", tool: "Sign-in failures", text: "Policy names are now links that open the policy's card — the same card as in List Policies, with the What-if flow and per-policy actions — from the Per policy table, the pinned label, and the failed-policy lines of an expanded sign-in. Log → policy card → What-If: the whole trace of a failed sign-in without leaving the tool." },
    ],
  },
  {
    build: 183, date: "2026-07-22", title: "Which policy was I reading again?",
    items: [
      { kind: "fixed", tool: "Sign-in failures", text: "Expanding a policy with dozens of sign-ins scrolled the policy's own row — and with it the name — off screen. The expanded list now carries a pinned label with the policy name, sign-in count and unmet controls that stays just below the toolbar while you scroll through it, with an ✕ to collapse the policy from wherever you are." },
    ],
  },
  {
    build: 182, date: "2026-07-22", title: "Help finds its headings again",
    items: [
      { kind: "fixed", tool: "Help", text: "Clicking a section chip in the Help table of contents could scroll the section's heading underneath the ToC itself. The ToC is sticky and wraps to more rows as tools are added — with the Sign-in failures chip it crossed onto a third row at common window widths, and the fixed scroll offset no longer covered it. The jump (and the scroll-spy highlight) now measure the ToC's actual height instead of assuming it." },
    ],
  },
  {
    build: 181, date: "2026-07-22", title: "The sign-in log joins the toolbox",
    items: [
      { kind: "new", tool: "Sign-in failures", text: "New tool. Reads the Entra sign-in log and shows which sign-ins Conditional Access failed and which policy did it — grouped per policy, so the policy generating the noise sits on top, with distinct users, affected apps and the grant controls that weren't met. Two modes: Enforced (conditionalAccessStatus = failure, filtered by Graph) and Report-only (policies that would have failed — the sign-ins complete, so the window is read and filtered in the browser, capped at 10 000). Any logged sign-in can be replayed in What-If with one click — user, app, platform, client, IP, country and device state prefilled — so the log tells you which policy failed and What-If tells you why. Exports: CSV with one line per sign-in × failing policy (pivot-table and SIEM friendly) and a per-policy Markdown report. Needs AuditLog.Read.All, requested when you run it." },
    ],
  },
  // Build 180 ("One file to rebrand a fork", js/branding.js) is deliberately
  // not listed. This changelog is what a tenant-side reader sees; how the repo
  // is re-skinned for a fork is not their release note. The capability is
  // documented in README.md under "Rebranding a fork".
  {
    build: 179, date: "2026-07-22", title: "Make dynamic: a create that was not a create",
    items: [
      { kind: "fixed", tool: "Conditional Access groups", text: "⟳ Make dynamic could report success while doing damage. Group creation reuses a group of the same name if it finds one, and the directory is eventually consistent — so straight after the rename the lookup still returned the OLD group and handed back its id. The add and remove steps then ran against the same id, which stripped the group from every policy it was assigned to instead of replacing it. Creation is now forced (no name reuse) and, as a second guard, the run aborts and rolls the rename back if the new group ever comes back with the id of the old one — before any policy is touched. The change report now prints both ids. If you ran this on build 178 and the two ids in the report are identical, the group's policy assignments were removed: re-add it with Assign → ADD to EXCLUDE." },
    ],
  },
  {
    build: 178, date: "2026-07-22", title: "Convert a group to dynamic membership",
    items: [
      { kind: "new", tool: "Conditional Access groups", text: "⟳ Make dynamic on any group the template says should be dynamic but the tenant has as assigned. A plain security group is converted in place — same id, so every policy, app and role assignment keeps pointing at it. A role-assignable group cannot be dynamic at all (Entra makes the two mutually exclusive, and isAssignableToRole is immutable), so it is replaced: the old group is renamed -static-YYYYMMDD and kept as the rollback, a dynamic group is created under the original name, added to every policy that referenced the old one, and only then is the old one removed from those policies — so no policy is left without either group mid-flight. Typed confirmation, a step-by-step log and a change report, and the warning that the replacement is not role-assignable." },
    ],
  },
  {
    build: 177, date: "2026-07-22", title: "Clear a search in one click",
    items: [
      { kind: "improved", tool: "All tools", text: "Every search box now has a × to clear it — all eight of them, from the policy list to Change audit — and Escape does the same while the box has focus. It appears only when there is something to clear." },
    ],
  },
  {
    build: 176, date: "2026-07-22", title: "Named locations: a report per location, and config snapshots",
    items: [
      { kind: "new", tool: "Named locations", text: "Click a location name — in cards or the table — to open its report: every range or country, what the trusted flag actually means for it, and the full list of policies that name it plus the ones covering it via “All trusted locations”, each clickable through to the policy card. The cards now only summarise usage, so eighteen policy names no longer fill them." },
      { kind: "new", tool: "Named locations", text: "📄 Documentation (MD) writes up a single location on its own, next to the existing whole-inventory export." },
      { kind: "new", tool: "Named locations", text: "⭳ Export JSON saves the configuration of every location, and ⇄ Compare loads an earlier export back to show what moved: changed ranges, countries or trusted flags, locations that have since been deleted, and ones created since. Matched by display name, with a Markdown export of the differences." },
    ],
  },
  {
    build: 175, date: "2026-07-22", title: "An unknown app no longer costs you the whole policy",
    items: [
      { kind: "fixed", tool: "Import", text: "A policy that excludes a Microsoft first-party app this tenant has no service principal for — the Defender apps the baseline exempts, for instance — was rejected outright by Graph with a bare 400, losing the policy. If the service principal cannot be created, the importer now retries once without that reference and the policy lands (Off). Every drop is listed in the change report, with the warning that a dropped exclusion makes the policy apply more widely than the source did." },
      { kind: "improved", tool: "Import", text: "A 400 now names the specific application it could not resolve — “no service principal for MicrosoftDefenderATP XPlat (a3b7…)” instead of “references 2 application(s) by id”." },
    ],
  },
  {
    build: 174, date: "2026-07-22", title: "Named locations: tighter cards and a table view",
    items: [
      { kind: "improved", tool: "Named locations", text: "Cards are smaller and now tile in a grid — at least two side by side, more on a wide screen — with the Edit and Delete buttons on their own row and the policy list capped so one location used by thirty policies cannot stretch its card past the rest." },
      { kind: "new", tool: "Named locations", text: "A Table view next to Cards: name, type, definition, which policies use it (named or via “All trusted”) and the actions, one line per location. On a tenant with dozens of locations this is the view you actually want." },
    ],
  },
  {
    build: 173, date: "2026-07-22", title: "CA validator: open the policy from the report",
    items: [
      { kind: "improved", tool: "CA validator", text: "Click a policy name in the validation report — compact or detailed view — and its full policy card opens, so you can check the actual assignment behind a simulated result without leaving the tool. In the detailed view the rest of the header still collapses the table." },
      { kind: "improved", tool: "CA validator", text: "Out of BETA: it now carries the NEW badge, like What-If and Change audit." },
    ],
  },
  {
    build: 172, date: "2026-07-22", title: "Change audit leaves BETA",
    items: [
      { kind: "improved", tool: "Change audit", text: "Out of BETA — it has proven itself on a large tenant (thousands of entries, summary roll-up, snapshot compare), so it now carries the same NEW badge as What-If. Nothing about how it works changed." },
    ],
  },
  {
    build: 171, date: "2026-07-22", title: "CA Doc is now ENCA — new name, new address",
    items: [
      { kind: "improved", tool: "All tools", text: "The toolset is renamed ENCA (Entra Conditional Access) and now lives at enca.limon-it.nl. cadoc.limon-it.nl redirects, so old bookmarks and the footer on documents you generated earlier keep working. Nothing about your tenant changes: the app registration keeps the same application ID, so no one has to consent again." },
      { kind: "fixed", tool: "Change audit", text: "Audit snapshots exported under the old name (schema cadoc-audit/1) still load for comparison — the rename does not orphan the history you already collected." },
      { kind: "fixed", tool: "All tools", text: "Arriving for the first time no longer opens the whole changelog at once, just the newest release. This matters right now because the new address is a new origin, so every browser looks like a first visit." },
    ],
  },
  {
    build: 170, date: "2026-07-22", title: "Workload ID licence check and post-import housekeeping",
    items: [
      { kind: "improved", tool: "Import", text: "Conditional Access for workload identities needs the separately purchased Microsoft Entra Workload ID licence, which is not part of Entra ID P1 or P2. The importer now reads the tenant's subscriptions first: without that licence the CA900-range policies are marked 🔒 and left out entirely instead of being attempted and rejected by Graph with a bare 400. The change report says which ones were held back and how to get the licence." },
      { kind: "new", tool: "List Policies", text: "🧹 Housekeeping — a match & replace import leaves the version it supersedes in place, switched Off, as your rollback, and nothing ever cleaned those up. The button appears when such policies exist, lists each one next to the policy that replaced it, and hands the ones you tick to the normal delete flow with its JSON backup and typed confirmation." },
    ],
  },
  {
    build: 169, date: "2026-07-21", title: "Imports that were failing with a bare 400",
    items: [
      { kind: "fixed", tool: "Import", text: "Policies that exclude Microsoft first-party apps — Defender for Endpoint, Defender for Mobile TVM, Device Registration Service — failed with an unexplained 400 on tenants that had never used those apps, because a policy can only name an application that has a service principal here. The importer now checks every referenced app up front and creates the missing service principals before importing." },
      { kind: "fixed", tool: "Import", text: "Workload-identity policies no longer have a persona deploy group forced onto them. Graph rejects a policy that carries both a service-principal scope and a user scope, which is why the WorkloadIDs policies failed; their assignment is now kept as-is, like E-Admins." },
      { kind: "improved", tool: "Import", text: "A 400 from Graph now names the likely cause — app references needing a service principal, a workload-identity scope conflict, insider risk, or a terms of use that must exist first — instead of just the raw error." },
    ],
  },
  {
    build: 168, date: "2026-07-21", title: "A clearer home button",
    items: [
      { kind: "improved", tool: "All tools", text: "Both home controls — the icon in the tab bar and the Tools button in the header — now use a drawn house icon instead of a glyph, bigger and easier to hit, and the tab-bar one highlights when you are on the tools page." },
    ],
  },
  {
    build: 166, date: "2026-07-21", title: "The selection bar sits where it should",
    items: [
      { kind: "fixed", tool: "List Policies", text: "The green selection bar overlapped the toolbar whenever the toolbar wrapped to a second row — searching, or a narrower window, was enough to trigger it. Its position is now measured from the toolbar's real height, and it wraps rather than clipping its own buttons." },
    ],
  },
  {
    build: 165, date: "2026-07-21", title: "Audit snapshots you can compare against",
    items: [
      { kind: "new", tool: "Change audit", text: "Export the current read as JSON, then load that snapshot on a later run to see what has happened since. Entra only keeps about 30 days of audit log and nothing is stored server-side, so exporting is how you build real history: new entries are badged and filterable, and anything the snapshot holds that Entra has since dropped is listed separately — at that point your export is the only copy." },
    ],
  },
  {
    build: 164, date: "2026-07-21", title: "A readable change audit on busy tenants",
    items: [
      { kind: "improved", tool: "Change audit", text: "Opens on a Summary view that rolls the log up per resource — one row per policy or group with how many adds, removes and updates it saw, how many distinct people moved, and who did it. On a large tenant that turns thousands of near-identical entitlement-management events into a handful of readable rows; click one for the individual changes, or switch to Timeline for the raw feed." },
    ],
  },
  {
    build: 163, date: "2026-07-21", title: "Change audit defaults and a read that holds",
    items: [
      { kind: "improved", tool: "Change audit", text: "Defaults to the last 7 days." },
      { kind: "fixed", tool: "Change audit", text: "A read in progress now survives switching tabs — come back and it is still running, or already finished, instead of showing the Run button again and starting a second read." },
    ],
  },
  {
    build: 162, date: "2026-07-21", title: "Auditing exclusion group membership",
    items: [
      { kind: "new", tool: "Change audit", text: "Also watches membership of the groups your policies include or exclude. Adding someone to an exclusion group widens a bypass without any policy being edited, so it never appears as a policy change — those additions and removals are now listed alongside, showing who was moved, to which group, by whom, and which policies that group exempts them from." },
    ],
  },
  {
    build: 161, date: "2026-07-21", title: "What's new, and a changelog page",
    items: [
      { kind: "new", tool: "What's new", text: "A “What's new” overlay after sign-in showing only what has landed since your last visit, and a full changelog page listing every release — reachable from its own tile, the tab bar, or by clicking the build number in the footer." },
    ],
  },
  {
    build: 160, date: "2026-07-21", title: "Setup script covers the audit permission",
    items: [
      { kind: "fixed", tool: "Setup", text: "The app-registration script now registers and consents AuditLog.Read.All, so Change audit works after a fresh setup. Re-run it against your existing app to add the permission." },
    ],
  },
  {
    build: 159, date: "2026-07-21", title: "Session-only policies are simulated",
    items: [
      { kind: "improved", tool: "CA validator", text: "Policies with only session controls are simulated instead of skipped — sign-in frequency, persistent browser, token protection, app-enforced restrictions, MDA app control and CAE now appear as expected controls carrying their configured value. Only a policy with no controls at all is skipped." },
      { kind: "improved", tool: "CA validator", text: "Both views group policies by persona." },
    ],
  },
  {
    build: 158, date: "2026-07-21", title: "Change audit, and sections on the home page",
    items: [
      { kind: "new", tool: "Change audit", text: "New tool. Reads the Entra directory audit log and shows who changed which Conditional Access resource, when, and exactly what changed — a field-level diff (state: report-only → enabled, one group added to an exclusion) rather than a wall of JSON. Covers policies, named locations, authentication strengths and contexts, and terms of use, with the actor and their source IP. Needs the AuditLog.Read.All permission, requested when you run it." },
      { kind: "improved", tool: "All tools", text: "The tools home page is grouped into sections — explore and document, analyse and simulate, compare against a baseline, manage the tenant — now that the tool count has grown." },
    ],
  },
  {
    build: 157, date: "2026-07-21", title: "Exclusion risk review",
    items: [
      { kind: "new", tool: "Exclusion analyzer", text: "New Risk review: every policy with exclusions scored for governance — privileged roles or all guests excluded, direct user exclusions, oversized exclusion lists, stale disabled accounts (including ones sitting inside an excluded group) and report-only exclusions — worst first, with the reasoning. Flag patterns follow Tiago S. Carvalho's CA exclusions audit." },
    ],
  },
  {
    build: 156, date: "2026-07-21", title: "Leaner group lookups",
    items: [
      { kind: "improved", tool: "Conditional Access groups", text: "A scope selector, defaulting to only the groups your policies actually reference, so a big tenant no longer looks up every template and baseline group. The member scan is now a picker — read the groups you care about instead of all of them, since each one costs a Graph call." },
    ],
  },
  {
    build: 155, date: "2026-07-21", title: "Named location usage fixed",
    items: [
      { kind: "fixed", tool: "Named locations", text: "Locations consumed through “All trusted locations” were reported as unused — nearly every trusted location in a real tenant. That implicit coverage is now resolved and labelled separately from a direct reference." },
      { kind: "improved", tool: "Named locations", text: "Global Secure Access compliant-network locations are recognised as their own type instead of being shown as IP ranges, and marked service-managed." },
    ],
  },
  {
    build: 154, date: "2026-07-21", title: "The exclusion matrix keeps its headers",
    items: [
      { kind: "fixed", tool: "Exclusion analyzer", text: "The policy column headers and the exclusion column stay pinned while you scroll the matrix, so you can always tell which policy a mark belongs to." },
    ],
  },
  {
    build: 152, date: "2026-07-21", title: "Named locations",
    items: [
      { kind: "new", tool: "Named locations", text: "New tool. View, create, edit and delete the IP-range and country named locations your policies target, and see which policies use each one. Validates CIDR (IPv4 and IPv6) and ISO country codes, warns when changing the trusted flag would move policies that use “All trusted locations”, and requires a typed confirmation before deleting a location a policy still references." },
    ],
  },
  {
    build: 151, date: "2026-07-21", title: "Group members, and a cleaner Gap analyse",
    items: [
      { kind: "improved", tool: "Exclusion analyzer", text: "A group's member count is now a link that opens the member list with UPNs, plus a CSV export." },
      { kind: "fixed", tool: "Gap analyse", text: "The policy list's green action bar no longer sits on top of the analysis output, and the policy-only search and filters are hidden in that view." },
    ],
  },
  {
    build: 148, date: "2026-07-21", title: "What-If",
    items: [
      { kind: "new", tool: "What-If", text: "New tool. Describe a sign-in — user, target resource, platform, client app, IP or country, device state and risk — and every enabled or report-only policy is evaluated against it: which apply, with the grant and session controls to satisfy, and which do not, each with the first condition that wasn't met. Mirrors the Entra What If tool." },
    ],
  },
  {
    build: 147, date: "2026-07-21", title: "Validator scoping made complete",
    items: [
      { kind: "fixed", tool: "CA validator", text: "Running against a persona group now shows the catch-all policies that reach it alongside its own, honours exclusions on a group it is nested inside, and lists the policies that do not reach it with the reason rather than dropping them silently." },
    ],
  },
  {
    build: 146, date: "2026-07-21", title: "Baseline diffs and target autocomplete",
    items: [
      { kind: "improved", tool: "Baseline Policies", text: "A Changes column shows what a newer baseline version actually changes against the deployed policy — added and removed assignments, and grant or session control differences." },
      { kind: "improved", tool: "CA validator", text: "The “Run against” box suggests matching groups and users as you type." },
    ],
  },
  {
    build: 145, date: "2026-07-21", title: "A compact validator view",
    items: [
      { kind: "improved", tool: "CA validator", text: "Opens on a Compact view — one summary card per policy showing what it enforces, on which apps, clients and conditions, and who it does not apply to — instead of every simulation as its own row. Detailed keeps the full grid." },
    ],
  },
  {
    build: 144, date: "2026-07-21", title: "Results that stick around",
    items: [
      { kind: "improved", tool: "All tools", text: "The Exclusion analyzer, Best-practice checks and CA validator no longer re-scan every time you come back to their tab — the result is cached, with a Run button to start and Rescan to refresh." },
      { kind: "improved", tool: "All tools", text: "A close-all-tabs button in the tab bar, and Help moved to the end of the tool list." },
      { kind: "fixed", tool: "All tools", text: "Mobile: filter chips and the validator's target row wrap properly, and wide report tables scroll inside their own container instead of pushing the page off-screen." },
    ],
  },
  {
    build: 143, date: "2026-07-21", title: "Run the validator against one persona",
    items: [
      { kind: "new", tool: "CA validator", text: "A “Run against” box scopes the whole report to a single persona group or user — only the policies that actually apply to that principal, with their group and role membership taken into account." },
    ],
  },
  {
    build: 142, date: "2026-07-21", title: "CA validator",
    items: [
      { kind: "new", tool: "CA validator", text: "New tool. For each policy, the sign-in simulations it implies and the control each one should — or should not — enforce, with the excluded side inverted to prove the policy does not fire there. Ported from Jasper Baes' Conditional Access Validator." },
    ],
  },
  {
    build: 140, date: "2026-07-21", title: "Help as a proper tool",
    items: [
      { kind: "new", tool: "Help", text: "Help is a full tool with its own page and tab, documenting every tool, each option and what to expect from it, with a sticky table of contents that follows you as you scroll." },
    ],
  },
  {
    build: 137, date: "2026-07-21", title: "Smarter imports",
    items: [
      { kind: "new", tool: "Import", text: "Choose an assignment mode: deploy new policies onto the persona deploy groups, or match & replace — a policy already in the tenant keeps its current assignment and state, gains any new exclusion groups the update adds, and the superseded version is switched Off." },
    ],
  },
  {
    build: 132, date: "2026-07-21", title: "Click to filter the exclusion matrix",
    items: [
      { kind: "improved", tool: "Exclusion analyzer", text: "Click a user or group row, or a policy column, to filter the matrix down to what is actually in scope and drop the empty cells." },
    ],
  },
  {
    build: 131, date: "2026-07-21", title: "Baseline groups and the R26.6 catalog",
    items: [
      { kind: "improved", tool: "Conditional Access groups", text: "One-click create for a missing baseline group, including TeamsSharedDevices as a dynamic group with the Teams Rooms membership rule, and a recreate path for a group that should be role-assignable but isn't." },
      { kind: "improved", tool: "Baseline Policies", text: "Catalog updated to the 2026-07-21 R26.6 export, including the new TeamsSharedDevices exclusion on the global session and risk policies." },
    ],
  },
];

// Where each MAJOR version starts, per channel series — the 📋 What's new page
// shows the current major open and folds every older one into an Archive, and
// the overlay after sign-in only speaks about the current major. A release
// older than every start listed here is "1.x". `production` is the production
// integer that IS x.0.0; `beta` is the first beta build after it (the beta
// cycle named after the release it will become, 323 → 32301).
const CHANGELOG_MAJORS = [
  { version: "2.0", production: 322, beta: 32301 },
];

// The newest build that has changelog copy — what the overlay compares against.
const CHANGELOG_LATEST = CHANGELOG.length ? CHANGELOG[0].build : 0;
