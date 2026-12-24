// ======================================================================
// Persona group templates — extracted from the reference group export
// (EXAMPLE_Export_groups). Used by the Assign-groups tool to create
// missing groups directly via Graph.
//
// CHANGED in build 25026: assigned groups are NO LONGER created
// role-assignable. That flag was only ever used for a side effect — keeping
// membership out of reach of tenant-wide group administrators — and a
// restricted management administrative unit does that better, names who may
// manage the group, and can be undone. The two cannot be combined either: a
// group carrying both has nobody who can change its members. Existing
// role-assignable groups move across with CA groups ⑦ Migrate.
//
// Templates marked "dynamic" are created dynamic with their membership rule
// intact; for those the rule is the point.
//
// The TeamsSharedDevices rule names the service plans Microsoft lists ONLY in
// device SKUs (the same catalog as js/teamsdev.js — keep the two in step).
// Until build 25248 it named three Teams ROOMS plans and nothing else, so a
// tenant on Teams Shared Space phones or Phone resource accounts had those
// accounts outside the group. The 📞 Teams devices tool derives the exact set
// for a tenant from its subscribed SKUs and rewrites the rule on the group.
// ======================================================================
const GROUP_TEMPLATES = [
  {
    "displayName": "CAB-SEC-U-BreakGlass",
    "description": "Description of CAB-SEC-U-BreakGlass",
    "mailNickname": "CABSECUBreakGlass"
  },
  {
    "displayName": "CAB-SEC-U-TeamsSharedDevices",
    "description": "Teams Rooms, panels, common-area phones and Teams Phone resource accounts — excluded from Conditional Access controls these devices cannot satisfy (R26.6). Dynamic membership on the service plans that exist ONLY in device licences: Teams Rooms Basic/Pro/Standard/Premium, Teams Shared Space (Specialty devices), Teams Phone Resource Account — and NOT holding a user-suite plan (SharePoint Plan 1/2/Kiosk), so a person whose own account carries a device licence stays out. Check and update the rule against this tenant with the Teams devices tool.",
    "mailNickname": "CABSECUTeamsSharedDevices",
    "dynamic": true,
    "membershipRule": "((user.assignedPlans -any (assignedPlan.servicePlanId -eq \"8081ca9c-188c-4b49-a8e5-c23b5e9463a8\" -and assignedPlan.capabilityStatus -eq \"Enabled\")) -or (user.assignedPlans -any (assignedPlan.servicePlanId -eq \"ec17f317-f4bc-451e-b2da-0167e5c260f9\" -and assignedPlan.capabilityStatus -eq \"Enabled\")) -or (user.assignedPlans -any (assignedPlan.servicePlanId -eq \"c8529366-cffd-4415-ab8f-be0144a33ab1\" -and assignedPlan.capabilityStatus -eq \"Enabled\")) -or (user.assignedPlans -any (assignedPlan.servicePlanId -eq \"0374d34c-6be4-4dbb-b3f0-26105db0b28a\" -and assignedPlan.capabilityStatus -eq \"Enabled\")) -or (user.assignedPlans -any (assignedPlan.servicePlanId -eq \"ecc74eae-eeb7-4ad5-9c88-e8b2bfca75b8\" -and assignedPlan.capabilityStatus -eq \"Enabled\")) -or (user.assignedPlans -any (assignedPlan.servicePlanId -eq \"92c6b761-01de-457a-9dd9-793a975238f7\" -and assignedPlan.capabilityStatus -eq \"Enabled\")) -or (user.assignedPlans -any (assignedPlan.servicePlanId -eq \"79d69417-9e27-4a13-b7a5-80c513145533\" -and assignedPlan.capabilityStatus -eq \"Enabled\")) -or (user.assignedPlans -any (assignedPlan.servicePlanId -eq \"bdaa59a3-74fd-4137-981a-31d4f84eb8a0\" -and assignedPlan.capabilityStatus -eq \"Enabled\")) -or (user.assignedPlans -any (assignedPlan.servicePlanId -eq \"f47330e9-c134-43b3-9993-e7f004506889\" -and assignedPlan.capabilityStatus -eq \"Enabled\")) -or (user.assignedPlans -any (assignedPlan.servicePlanId -eq \"0628a73f-3b4a-4989-bd7b-0f8823144313\" -and assignedPlan.capabilityStatus -eq \"Enabled\")) -or (user.assignedPlans -any (assignedPlan.servicePlanId -eq \"cfce7ae3-4b41-4438-999c-c0e91f3b7fb9\" -and assignedPlan.capabilityStatus -eq \"Enabled\"))) -and (user.assignedPlans -all ((assignedPlan.servicePlanId -ne \"5dbe027f-2339-4123-9542-606e4d348a72\" -or assignedPlan.capabilityStatus -ne \"Enabled\") -and (assignedPlan.servicePlanId -ne \"c7699d2e-19aa-44de-8edf-1736da088ca1\" -or assignedPlan.capabilityStatus -ne \"Enabled\") -and (assignedPlan.servicePlanId -ne \"902b47e5-dcb2-4fdc-858b-c63a90a2bdb9\" -or assignedPlan.capabilityStatus -ne \"Enabled\")))"
  },
  {
    "displayName": "CAB-SEC-U-CA001-Exclusion",
    "description": "Description of CAB-SEC-U-CA001-Exclusion",
    "mailNickname": "CABSECUCA001Exclusion"
  },
  {
    "displayName": "CAB-SEC-U-CA002-Exclusion",
    "description": "Description of CAB-SEC-U-CA002-Exclusion",
    "mailNickname": "CABSECUCA002Exclusion"
  },
  {
    "displayName": "CAB-SEC-U-CA003-Exclusion",
    "description": "Description of CAB-SEC-U-CA003-Exclusion",
    "mailNickname": "CABSECUCA003Exclusion"
  },
  {
    "displayName": "CAB-SEC-U-CA004-Exclusion",
    "description": "Description of CAB-SEC-U-CA004-Exclusion",
    "mailNickname": "CABSECUCA004Exclusion"
  },
  {
    "displayName": "CAB-SEC-U-CA005-Exclusion",
    "description": "Description of CAB-SEC-U-CA005-Exclusion",
    "mailNickname": "CABSECUCA005Exclusion"
  },
  {
    "displayName": "CAB-SEC-U-CA006-Exclusion",
    "description": "Description of CAB-SEC-U-CA006-Exclusion",
    "mailNickname": "CABSECUCA006Exclusion"
  },
  {
    "displayName": "CAB-SEC-U-CA007-Exclusion",
    "description": "Description of CAB-SEC-U-CA007-Exclusion",
    "mailNickname": "CABSECUCA007Exclusion"
  },
  {
    "displayName": "CAB-SEC-U-CA008-Exclusion",
    "description": "Description of CAB-SEC-U-CA008-Exclusion",
    "mailNickname": "CABSECUCA008Exclusion"
  },
  {
    "displayName": "CAB-SEC-U-CA009-Exclusion",
    "description": "Description of CAB-SEC-U-CA009-Exclusion",
    "mailNickname": "CABSECUCA009Exclusion"
  },
  {
    "displayName": "CAB-SEC-U-CA010-Exclusion",
    "description": "Description of CAB-SEC-U-CA010-Exclusion",
    "mailNickname": "CABSECUCA010Exclusion"
  },
  {
    "displayName": "CAB-SEC-U-CA011-Exclusion",
    "description": "Description of CAB-SEC-U-CA011-Exclusion",
    "mailNickname": "CABSECUCA011Exclusion"
  },
  {
    "displayName": "CAB-SEC-U-CA012-Exclusion",
    "description": "Description of CAB-SEC-U-CA012-Exclusion",
    "mailNickname": "CABSECUCA012Exclusion"
  },
  {
    "displayName": "CAB-SEC-U-CA013-Exclusion",
    "description": "CA Baseline group - CAB-SEC-U-CA013-Exclusion",
    "mailNickname": "CABSECUCA013Exclusion"
  },
  {
    "displayName": "CAB-SEC-U-CA014-Exclusion",
    "description": "CA Baseline group - CAB-SEC-U-CA014-Exclusion",
    "mailNickname": "CABSECUCA014Exclusion"
  },
  {
    "displayName": "CAB-SEC-U-CA015-Exclusion",
    "description": "CA Baseline group - CAB-SEC-U-CA015-Exclusion",
    "mailNickname": "CABSECUCA015Exclusion"
  },
  {
    "displayName": "CAB-SEC-U-CA016-Exclusion",
    "description": "CA Baseline group - CAB-SEC-U-CA016-Exclusion",
    "mailNickname": "CABSECUCA016Exclusion"
  },
  {
    "displayName": "CAB-SEC-U-CA017-Exclusion",
    "description": "CA Baseline group - CAB-SEC-U-CA017-Exclusion",
    "mailNickname": "CABSECUCA017Exclusion"
  },
  {
    "displayName": "CAB-SEC-U-CA018-Exclusion",
    "description": "CA Baseline group - exclusion for CA018 (Windows Intune enrollment only from a trusted location)",
    "mailNickname": "CABSECUCA018Exclusion"
  },
  {
    "displayName": "CAB-SEC-U-CA019-Exclusion",
    "description": "CA Baseline group - exclusion for CA019 (MFA for Azure management, all users)",
    "mailNickname": "CABSECUCA019Exclusion"
  },
  {
    "displayName": "CAB-SEC-U-CA020-Exclusion",
    "description": "CA Baseline group - exclusion for CA020 (Graph tools block)",
    "mailNickname": "CABSECUCA020Exclusion"
  },
  {
    "displayName": "CAB-SEC-U-GraphTools",
    "description": "Accounts that may sign in to Microsoft Graph Command Line Tools and Graph Explorer",
    "mailNickname": "CABSECUGraphTools"
  },
  {
    "displayName": "CAB-SEC-U-AdminServiceAccounts",
    "description": "CA Baseline group - service accounts that hold an Entra admin role (active or eligible). Excluded from the admin policies CA101-CA110 and CA112, which now target the admin roles as well as CAB-SEC-U-Persona-Admins; they get their own policy or an app binding instead of personal MFA",
    "mailNickname": "CABSECUAdminServiceAccounts"
  },
  {
    "displayName": "CAB-SEC-U-CA100-Exclusion",
    "description": "Description of CAB-SEC-U-CA100-Exclusion",
    "mailNickname": "CABSECUCA100Exclusion"
  },
  {
    "displayName": "CAB-SEC-U-CA1000-Exclusion",
    "description": "Description of CAB-SEC-U-CA1000-Exclusion",
    "mailNickname": "CABSECUCA1000Exclusion"
  },
  {
    "displayName": "CAB-SEC-U-CA1001-Exclusion",
    "description": "Description of CAB-SEC-U-CA1001-Exclusion",
    "mailNickname": "CABSECUCA1001Exclusion"
  },
  {
    "displayName": "CAB-SEC-U-CA1002-Exclusion",
    "description": "Description of CAB-SEC-U-CA1002-Exclusion",
    "mailNickname": "CABSECUCA1002Exclusion"
  },
  {
    "displayName": "CAB-SEC-U-CA1003-Exclusion",
    "description": "Description of CAB-SEC-U-CA1003-Exclusion",
    "mailNickname": "CABSECUCA1003Exclusion"
  },
  {
    "displayName": "CAB-SEC-U-CA1004-Exclusion",
    "description": "Description of CAB-SEC-U-CA1004-Exclusion",
    "mailNickname": "CABSECUCA1004Exclusion"
  },
  {
    "displayName": "CAB-SEC-U-CA1005-Exclusion",
    "description": "Description of CAB-SEC-U-CA1005-Exclusion",
    "mailNickname": "CABSECUCA1005Exclusion"
  },
  {
    "displayName": "CAB-SEC-U-CA1006-Exclusion",
    "description": "Description of CAB-SEC-U-CA1006-Exclusion",
    "mailNickname": "CABSECUCA1006Exclusion"
  },
  {
    "displayName": "CAB-SEC-U-CA1009-Exclusion",
    "description": "CA Baseline group - exclusion for CA1009 (Block non-DevOps personas from Azure DevOps)",
    "mailNickname": "CABSECUCA1009Exclusion"
  },
  {
    "displayName": "CAB-SEC-U-CA1007-Exclusion",
    "description": "",
    "mailNickname": "9f73fb05e"
  },
  {
    "displayName": "CAB-SEC-U-CA101-Exclusion",
    "description": "Description of CAB-SEC-U-CA101-Exclusion",
    "mailNickname": "CABSECUCA101Exclusion"
  },
  {
    "displayName": "CAB-SEC-U-CA102-Exclusion",
    "description": "Description of CAB-SEC-U-CA102-Exclusion",
    "mailNickname": "CABSECUCA102Exclusion"
  },
  {
    "displayName": "CAB-SEC-U-CA103-Exclusion",
    "description": "Description of CAB-SEC-U-CA103-Exclusion",
    "mailNickname": "CABSECUCA103Exclusion"
  },
  {
    "displayName": "CAB-SEC-U-CA104-Exclusion",
    "description": "Description of CAB-SEC-U-CA104-Exclusion",
    "mailNickname": "CABSECUCA104Exclusion"
  },
  {
    "displayName": "CAB-SEC-U-CA105-Exclusion",
    "description": "Description of CAB-SEC-U-CA105-Exclusion",
    "mailNickname": "CABSECUCA105Exclusion"
  },
  {
    "displayName": "CAB-SEC-U-CA106-Exclusion",
    "description": "Description of CAB-SEC-U-CA106-Exclusion",
    "mailNickname": "CABSECUCA106Exclusion"
  },
  {
    "displayName": "CAB-SEC-U-CA107-Exclusion",
    "description": "Description of CAB-SEC-U-CA107-Exclusion",
    "mailNickname": "CABSECUCA107Exclusion"
  },
  {
    "displayName": "CAB-SEC-U-CA108-Exclusion",
    "description": "Description of CAB-SEC-U-CA108-Exclusion",
    "mailNickname": "CABSECUCA108Exclusion"
  },
  {
    "displayName": "CAB-SEC-U-CA109-Exclusion",
    "description": "Description of CAB-SEC-U-CA109-Exclusion",
    "mailNickname": "CABSECUCA109Exclusion"
  },
  {
    "displayName": "CAB-SEC-U-CA110-Exclusion",
    "description": "Description of CAB-SEC-U-CA110-Exclusion",
    "mailNickname": "CABSECUCA110Exclusion"
  },
  {
    "displayName": "CAB-SEC-U-CA111-Exclusion",
    "description": "",
    "mailNickname": "a469a46ce"
  },
  {
    "displayName": "CAB-SEC-U-CA112-Exclusion",
    "description": "Description of CAB-SEC-U-CA112-Exclusion",
    "mailNickname": "CABSECUCA112Exclusion"
  },
  {
    "displayName": "CAB-SEC-U-CA113-Exclusion",
    "description": "CA Baseline group - exclusion for CA113 (Admins only through Global Secure Access, Windows)",
    "mailNickname": "CABSECUCA113Exclusion"
  },
  {
    "displayName": "CAB-SEC-U-CA114-Exclusion",
    "description": "CA Baseline group - exclusion for CA114 (Admins only through Global Secure Access, macOS)",
    "mailNickname": "CABSECUCA114Exclusion"
  },
  {
    "displayName": "CAB-SEC-U-CA115-Exclusion",
    "description": "CA Baseline group - exclusion for CA115 (Admins only through Global Secure Access, iOS)",
    "mailNickname": "CABSECUCA115Exclusion"
  },
  {
    "displayName": "CAB-SEC-U-CA116-Exclusion",
    "description": "CA Baseline group - exclusion for CA116 (Admins only through Global Secure Access, Android)",
    "mailNickname": "CABSECUCA116Exclusion"
  },
  {
    "displayName": "CAB-SEC-U-CA200-Exclusion",
    "description": "Description of CAB-SEC-U-CA200-Exclusion",
    "mailNickname": "CABSECUCA200Exclusion"
  },
  {
    "displayName": "CAB-SEC-U-CA201-Exclusion",
    "description": "Description of CAB-SEC-U-CA201-Exclusion",
    "mailNickname": "CABSECUCA201Exclusion"
  },
  {
    "displayName": "CAB-SEC-U-CA202-Exclusion",
    "description": "Description of CAB-SEC-U-CA202-Exclusion",
    "mailNickname": "CABSECUCA202Exclusion"
  },
  {
    "displayName": "CAB-SEC-U-CA203-Exclusion",
    "description": "Description of CAB-SEC-U-CA203-Exclusion",
    "mailNickname": "CABSECUCA203Exclusion"
  },
  {
    "displayName": "CAB-SEC-U-CA204-Exclusion",
    "description": "Description of CAB-SEC-U-CA204-Exclusion",
    "mailNickname": "CABSECUCA204Exclusion"
  },
  {
    "displayName": "CAB-SEC-U-CA205-Exclusion",
    "description": "Description of CAB-SEC-U-CA205-Exclusion",
    "mailNickname": "CABSECUCA205Exclusion"
  },
  {
    "displayName": "CAB-SEC-U-CA206-Exclusion",
    "description": "Description of CAB-SEC-U-CA206-Exclusion",
    "mailNickname": "CABSECUCA206Exclusion"
  },
  {
    "displayName": "CAB-SEC-U-CA207-Exclusion",
    "description": "Description of CAB-SEC-U-CA207-Exclusion",
    "mailNickname": "CABSECUCA207Exclusion"
  },
  {
    "displayName": "CAB-SEC-U-CA208-Exclusion",
    "description": "Description of CAB-SEC-U-CA208-Exclusion",
    "mailNickname": "CABSECUCA208Exclusion"
  },
  {
    "displayName": "CAB-SEC-U-CA209-Exclusion",
    "description": "Description of CAB-SEC-U-CA209-Exclusion",
    "mailNickname": "CABSECUCA209Exclusion"
  },
  {
    "displayName": "CAB-SEC-U-CA210-Exclusion",
    "description": "Description of CAB-SEC-U-CA210-Exclusion",
    "mailNickname": "CABSECUCA210Exclusion"
  },
  {
    "displayName": "CAB-SEC-U-CA211-Exclusion",
    "description": "Description of CAB-SEC-U-CA211-Exclusion",
    "mailNickname": "CABSECUCA211Exclusion"
  },
  {
    "displayName": "CAB-SEC-U-CA212-Exclusion",
    "description": "Description of CAB-SEC-U-CA212-Exclusion",
    "mailNickname": "CABSECUCA212Exclusion"
  },
  {
    "displayName": "CAB-SEC-U-CA213-Exclusion",
    "description": "Description of CAB-SEC-U-CA213-Exclusion",
    "mailNickname": "CABSECUCA213Exclusion"
  },
  {
    "displayName": "CAB-SEC-U-CA213-Inclusion",
    "description": "Description of CAB-SEC-U-CA213-Inclusion",
    "mailNickname": "CABSECUCA213Exclusion"
  },
  {
    "displayName": "CAB-SEC-U-CA214-Exclusion",
    "description": "Description of CAB-SEC-U-CA214-Exclusion",
    "mailNickname": "CABSECUCA214Exclusion"
  },
  {
    "displayName": "CAB-SEC-U-CA215-Exclusion",
    "description": "Description of CAB-SEC-U-CA215-Exclusion",
    "mailNickname": "CABSECUCA215Exclusion"
  },
  {
    "displayName": "CAB-SEC-U-CA216-Exclusion",
    "description": "Description of CAB-SEC-U-CA216-Exclusion",
    "mailNickname": "CABSECUCA216Exclusion"
  },
  {
    "displayName": "CAB-SEC-U-CA217-Exclusion",
    "description": "Description of CAB-SEC-U-CA217-Exclusion",
    "mailNickname": "CABSECUCA217Exclusion"
  },
  {
    "displayName": "CAB-SEC-U-CA218-Exclusion",
    "description": "Description of CAB-SEC-U-CA218-Exclusion",
    "mailNickname": "CABSECUCA218Exclusion"
  },
  {
    "displayName": "CAB-SEC-U-CA300-Exclusion",
    "description": "Description of CAB-SEC-U-CA300-Exclusion",
    "mailNickname": "CABSECUCA300Exclusion"
  },
  {
    "displayName": "CAB-SEC-U-CA301-Exclusion",
    "description": "Description of CAB-SEC-U-CA301-Exclusion",
    "mailNickname": "CABSECUCA301Exclusion"
  },
  {
    "displayName": "CAB-SEC-U-CA302-Exclusion",
    "description": "Description of CAB-SEC-U-CA302-Exclusion",
    "mailNickname": "CABSECUCA302Exclusion"
  },
  {
    "displayName": "CAB-SEC-U-CA303-Exclusion",
    "description": "Description of CAB-SEC-U-CA303-Exclusion",
    "mailNickname": "CABSECUCA303Exclusion"
  },
  {
    "displayName": "CAB-SEC-U-CA304-Exclusion",
    "description": "Description of CAB-SEC-U-CA304-Exclusion",
    "mailNickname": "CABSECUCA304Exclusion"
  },
  {
    "displayName": "CAB-SEC-U-CA305-Exclusion",
    "description": "Description of CAB-SEC-U-CA305-Exclusion",
    "mailNickname": "CABSECUCA305Exclusion"
  },
  {
    "displayName": "CAB-SEC-U-CA306-Exclusion",
    "description": "CA Baseline group - CAB-SEC-U-CA306-Exclusion",
    "mailNickname": "CABSECUCA306Exclusion"
  },
  {
    "displayName": "CAB-SEC-U-CA307-Exclusion",
    "description": "CA Baseline group - CAB-SEC-U-CA307-Exclusion",
    "mailNickname": "CABSECUCA307Exclusion"
  },
  {
    "displayName": "CAB-SEC-U-CA308-Exclusion",
    "description": "CA Baseline group - CAB-SEC-U-CA308-Exclusion",
    "mailNickname": "CABSECUCA308Exclusion"
  },
  {
    "displayName": "CAB-SEC-U-CA309-Exclusion",
    "description": "CA Baseline group - CAB-SEC-U-CA309-Exclusion",
    "mailNickname": "CABSECUCA309Exclusion"
  },
  {
    "displayName": "CAB-SEC-U-CA400-Exclusion",
    "description": "Description of CAB-SEC-U-CA400-Exclusion",
    "mailNickname": "CABSECUCA400Exclusion"
  },
  {
    "displayName": "CAB-SEC-U-CA401-Exclusion",
    "description": "Description of CAB-SEC-U-CA401-Exclusion",
    "mailNickname": "CABSECUCA401Exclusion"
  },
  {
    "displayName": "CAB-SEC-U-CA402-Exclusion",
    "description": "Description of CAB-SEC-U-CA402-Exclusion",
    "mailNickname": "CABSECUCA402Exclusion"
  },
  {
    "displayName": "CAB-SEC-U-CA403-Exclusion",
    "description": "Description of CAB-SEC-U-CA403-Exclusion",
    "mailNickname": "CABSECUCA403Exclusion"
  },
  {
    "displayName": "CAB-SEC-U-CA404-Exclusion",
    "description": "Description of CAB-SEC-U-CA404-Exclusion",
    "mailNickname": "CABSECUCA404Exclusion"
  },
  {
    "displayName": "CAB-SEC-U-CA405-Exclusion",
    "description": "Description of CAB-SEC-U-CA405-Exclusion",
    "mailNickname": "CABSECUCA405Exclusion"
  },
  {
    "displayName": "CAB-SEC-U-CA406-Exclusion",
    "description": "",
    "mailNickname": "5d7a8a774"
  },
  {
    "displayName": "CAB-SEC-U-CA500-Exclusion",
    "description": "Description of CAB-SEC-U-CA500-Exclusion",
    "mailNickname": "CABSECUCA500Exclusion"
  },
  {
    "displayName": "CAB-SEC-U-CA501-Exclusion",
    "description": "Description of CAB-SEC-U-CA501-Exclusion",
    "mailNickname": "CABSECUCA501Exclusion"
  },
  {
    "displayName": "CAB-SEC-U-CA502-Exclusion",
    "description": "Description of CAB-SEC-U-CA502-Exclusion",
    "mailNickname": "CABSECUCA502Exclusion"
  },
  {
    "displayName": "CAB-SEC-U-CA503-Exclusion",
    "description": "Description of CAB-SEC-U-CA503-Exclusion",
    "mailNickname": "CABSECUCA503Exclusion"
  },
  {
    "displayName": "CAB-SEC-U-CA504-Exclusion",
    "description": "Description of CAB-SEC-U-CA504-Exclusion",
    "mailNickname": "CABSECUCA504Exclusion"
  },
  {
    "displayName": "CAB-SEC-U-CA505-Exclusion",
    "description": "Description of CAB-SEC-U-CA505-Exclusion",
    "mailNickname": "CABSECUCA505Exclusion"
  },
  {
    "displayName": "CAB-SEC-U-CA506-Exclusion",
    "description": "Description of CAB-SEC-U-CA506-Exclusion",
    "mailNickname": "CABSECUCA506Exclusion"
  },
  {
    "displayName": "CAB-SEC-U-CA507-Exclusion",
    "description": "Description of CAB-SEC-U-CA507-Exclusion",
    "mailNickname": "CABSECUCA507Exclusion"
  },
  {
    "displayName": "CAB-SEC-U-CA508-Exclusion",
    "description": "CA Baseline group - CAB-SEC-U-CA508-Exclusion",
    "mailNickname": "CABSECUCA508Exclusion"
  },
  {
    "displayName": "CAB-SEC-U-CA600-Exclusion",
    "description": "Description of CAB-SEC-U-CA600-Exclusion",
    "mailNickname": "CABSECUCA600Exclusion"
  },
  {
    "displayName": "CAB-SEC-U-CA601-Exclusion",
    "description": "",
    "mailNickname": "0659a25af"
  },
  {
    "displayName": "CAB-SEC-U-CA602-Exclusion",
    "description": "Description of CAB-SEC-U-CA602-Exclusion",
    "mailNickname": "CABSECUCA602Exclusion"
  },
  {
    "displayName": "CAB-SEC-U-CA603-Exclusion",
    "description": "Description of CAB-SEC-U-CA603-Exclusion",
    "mailNickname": "CABSECUCA603Exclusion"
  },
  {
    "displayName": "CAB-SEC-U-CA604-Exclusion",
    "description": "Description of CAB-SEC-U-CA604-Exclusion",
    "mailNickname": "CABSECUCA604Exclusion"
  },
  {
    "displayName": "CAB-SEC-U-ExternalAdmins",
    "description": "External admins who cannot run this tenant's Global Secure Access client - excluded from CA113-CA116. Filled by hand; review every quarter.",
    "mailNickname": "CABSECUExternalAdmins"
  },
  {
    "displayName": "CAB-SEC-U-Persona-Admins",
    "description": "Description of CAB-SEC-U-Persona-Admins",
    "mailNickname": "CABSECUPersonaAdmins"
  },
  {
    "displayName": "CAB-SEC-U-Persona-DevOps",
    "description": "Description of CAB-SEC-U-Persona-DevOps",
    "mailNickname": "CABSECUPersonaDevOps"
  },
  {
    "displayName": "CAB-SEC-U-Persona-Externals",
    "description": "Group for all External users",
    "mailNickname": "CABSECUPersonaExternals",
    "dynamic": true,
    "membershipRule": "(user.userType -eq \"External\")"
  },
  {
    "displayName": "CAB-SEC-U-Persona-GuestAdmins",
    "description": "Group for all Guest Admins",
    "mailNickname": "CABSECUPersonaGuestAdmins",
    "dynamic": true,
    "membershipRule": "(user.userType -eq \"GuestAdmin\")"
  },
  {
    "displayName": "CAB-SEC-U-Persona-GuestUsers",
    "description": "Group for all Guest users",
    "mailNickname": "CABSECUPersonaGuestUsers",
    "dynamic": true,
    "membershipRule": "(user.userPrincipalName -contains \"#EXT#\")"
  },
  {
    "displayName": "CAB-SEC-U-Persona-Internals",
    "description": "All Entra ID P1 enabled users",
    "mailNickname": "CABSECUPersonaInternals",
    "dynamic": true,
    "membershipRule": "user.assignedPlans -any (assignedPlan.servicePlanId -eq \"41781fb2-bc02-4b7c-bd55-b576c07bb09d\" -and assignedPlan.capabilityStatus -eq \"Enabled\")"
  },
  {
    "displayName": "CAB-SEC-U-Persona-Microsoft365ServiceAccounts",
    "description": "Description of CAB-SEC-U-Persona-Microsoft365ServiceAccounts",
    "mailNickname": "CABSECUPersonaMicrosoft365ServiceAccounts"
  },
  {
    "displayName": "CAD-SEC-U-DG-GLO",
    "description": "CA Baseline group - CAD-SEC-U-DG-GLO",
    "mailNickname": "CADSECUDGGLO"
  },
  {
    "displayName": "CAD-SEC-U-DG-GUESTAdmins",
    "description": "CA Baseline group - CAD-SEC-U-DG-GUESTAdmins",
    "mailNickname": "CADSECUDGGUESTAdmins"
  },
  {
    "displayName": "CAD-SEC-U-DG-INT",
    "description": "CA Baseline group - CAD-SEC-U-DG-INT",
    "mailNickname": "CADSECUDGINT"
  },
  {
    "displayName": "Emergency_Access1",
    "description": "CA Baseline group - Emergency_Access1",
    "mailNickname": "EmergencyAccess1"
  },
  {
    "displayName": "Emergency_Access2",
    "description": "CA Baseline group - Emergency_Access2",
    "mailNickname": "EmergencyAccess2"
  }
];
