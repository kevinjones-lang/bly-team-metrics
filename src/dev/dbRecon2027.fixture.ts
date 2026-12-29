/** Local fixture for Database Reconciliation 2027 daily snapshots. Not live telemetry. */

import type {
  AgentRow,
  BreakdownRow,
  CountyPullRow,
  PlanRow,
  PondRow,
  ReconFixture,
  SpendRow,
  TeamRow,
} from "../dbRecon2027Model";

const UPDATED = "2026-12-28T19:28:16.851Z";

function teamRow(partial: Pick<TeamRow, "snapshot_key" | "snapshot_label" | "snapshot_date" | "sort_order" | "is_locked"> & Partial<TeamRow>): TeamRow {
  return {
    total_contacts: null,
    good_email: null,
    full_address: null,
    ylopo_link: null,
    seller_report_fub: null,
    effective_seller_alert: null,
    good_email_and_address: null,
    strict_actionable: null,
    remaining_actionable_all_states: null,
    remaining_actionable_tx: null,
    remaining_non_tx: null,
    direct_assigned_contacts: null,
    pond_contacts: null,
    notes: null,
    source: "fixture",
    updated_at: UPDATED,
    ...partial,
  };
}

function agentRow(partial: Pick<AgentRow, "snapshot_key" | "fub_user_id" | "sheet_name"> & Partial<AgentRow>): AgentRow {
  return {
    agent_id: null,
    agents_full_name: partial.sheet_name,
    match_status: "matched",
    fub_status: "Active",
    fub_role: "Agent",
    total_contacts: null,
    good_email_have: null,
    good_email_missing: null,
    full_address_have: null,
    full_address_missing: null,
    ylopo_link_have: null,
    ylopo_link_missing: null,
    seller_report_have: null,
    seller_report_missing: null,
    effective_seller_alert_have: null,
    effective_seller_alert_missing: null,
    actionable: null,
    remaining_excl_unsynced: null,
    remaining_has_ylopo_link: null,
    remaining_needs_ylopo_add: null,
    remaining_tx: null,
    remaining_non_tx: null,
    tx_remaining_delta_vs_dec23: null,
    source: "fixture",
    updated_at: UPDATED,
    ...partial,
  };
}

function pondRow(partial: Pick<PondRow, "snapshot_key" | "pond_id" | "pond_name"> & Partial<PondRow>): PondRow {
  return {
    pond_owner: "Jesse Jones (17)",
    total_contacts: null,
    good_email_have: null,
    good_email_missing: null,
    full_address_have: null,
    full_address_missing: null,
    ylopo_link_have: null,
    ylopo_link_missing: null,
    seller_report_have: null,
    seller_report_missing: null,
    effective_seller_alert_have: null,
    effective_seller_alert_missing: null,
    actionable: null,
    remaining_excl_unsynced: null,
    remaining_has_ylopo_link: null,
    remaining_needs_ylopo_add: null,
    remaining_tx: null,
    remaining_non_tx: null,
    tx_remaining_delta_vs_dec23: null,
    source: "fixture",
    updated_at: UPDATED,
    ...partial,
  };
}

const ANCHOR_TEAM: TeamRow[] = [
  teamRow({
    snapshot_key: "dec07",
    snapshot_label: "Dec 7 Baseline [LOCKED]",
    snapshot_date: "2026-12-07",
    sort_order: 1,
    is_locked: true,
    total_contacts: 67716,
    good_email: 25536,
    full_address: 39329,
    ylopo_link: 44994,
    seller_report_fub: 2128,
    effective_seller_alert: 2128,
    remaining_actionable_tx: 1840,
    remaining_actionable_all_states: 2210,
    remaining_non_tx: 370,
  }),
  teamRow({
    snapshot_key: "dec18",
    snapshot_label: "Dec 18, 2026 Milestone (Reference)",
    snapshot_date: "2026-12-18",
    sort_order: 2,
    is_locked: false,
    total_contacts: 67829,
    good_email: 25784,
    full_address: 40504,
    ylopo_link: 46051,
    seller_report_fub: 6045,
    effective_seller_alert: null,
    remaining_actionable_tx: 1510,
    remaining_actionable_all_states: 1888,
    remaining_non_tx: 378,
  }),
  teamRow({
    snapshot_key: "dec23",
    snapshot_label: "Dec 23 Actuals [LOCKED]",
    snapshot_date: "2026-12-23",
    sort_order: 3,
    is_locked: true,
    total_contacts: 66853,
    good_email: 25573,
    full_address: 40490,
    ylopo_link: 46841,
    seller_report_fub: 15639,
    effective_seller_alert: 15665,
    remaining_actionable_tx: 980,
    remaining_actionable_all_states: 1290,
    remaining_non_tx: 310,
  }),
];

const DAILY_TEAM: { key: string; label: string; sort: number; contacts: number; email: number; address: number; ylopo: number; alerts: number; rem: number }[] = [
  { key: "2026-12-24", label: "Dec 24", sort: 33, contacts: 66910, email: 26840, address: 40910, ylopo: 47420, alerts: 17110, rem: 860 },
  { key: "2026-12-25", label: "Dec 25", sort: 34, contacts: 66940, email: 27610, address: 41220, ylopo: 47980, alerts: 18640, rem: 740 },
  { key: "2026-12-26", label: "Dec 26", sort: 35, contacts: 66970, email: 28550, address: 41540, ylopo: 48410, alerts: 20120, rem: 610 },
  { key: "2026-12-27", label: "Dec 27", sort: 36, contacts: 66990, email: 29480, address: 41860, ylopo: 48890, alerts: 21640, rem: 490 },
  { key: "2026-12-28", label: "Dec 28", sort: 37, contacts: 67002, email: 30399, address: 42144, ylopo: 49388, alerts: 23033, rem: 372 },
];

const LIVE_TEAM = teamRow({
  snapshot_key: "current",
  snapshot_label: "Current / Live",
  snapshot_date: "2026-12-28",
  sort_order: 32000,
  is_locked: false,
  total_contacts: 67002,
  good_email: 30399,
  full_address: 42144,
  ylopo_link: 49388,
  seller_report_fub: 22996,
  effective_seller_alert: 23033,
  remaining_actionable_tx: 372,
  remaining_actionable_all_states: 640,
  remaining_non_tx: 268,
});

const AGENTS = [
  { id: 7, name: "Abbie Reeves", dec23: { contacts: 414, email: 202, address: 335, ylopo: 335, alerts: 149, rem: 19 }, live: { contacts: null as number | null, email: 261, address: 352, ylopo: null as number | null, alerts: 226, rem: 15 } },
  { id: 172, name: "Adriana Sanchez", dec23: { contacts: 35, email: 14, address: 12, ylopo: 31, alerts: 4, rem: 1 }, live: { contacts: null, email: 31, address: 23, ylopo: null, alerts: 15, rem: 5 } },
  { id: 166, name: "Alex Huerta", dec23: { contacts: 187, email: 18, address: 23, ylopo: 24, alerts: 13, rem: 0 }, live: { contacts: null, email: 28, address: 25, ylopo: null, alerts: 19, rem: 1 } },
];

const PONDS = [
  { id: 4, name: "Active Lead Pond", dec23: { contacts: 820, email: 30, address: 14, ylopo: 22, alerts: 9, rem: 3 }, live: { contacts: null as number | null, email: 37, address: 18, ylopo: null as number | null, alerts: 12, rem: 1 } },
  { id: 16, name: "CLOSED LEADS - PAST TEAM MEMBERS", dec23: { contacts: 4100, email: 190, address: 310, ylopo: 280, alerts: 110, rem: 90 }, live: { contacts: null, email: 221, address: 354, ylopo: null, alerts: 137, rem: 78 } },
];

function dailyAgentMetrics(base: (typeof AGENTS)[number], dayIndex: number) {
  return {
    contacts: (base.dec23.contacts ?? 0) + dayIndex,
    email: base.dec23.email + dayIndex * 4,
    address: base.dec23.address + dayIndex * 2,
    ylopo: dayIndex === 2 ? null : base.dec23.ylopo + dayIndex,
    alerts: base.dec23.alerts + dayIndex * 5,
    rem: Math.max(0, base.dec23.rem - dayIndex),
  };
}

function dailyPondMetrics(base: (typeof PONDS)[number], dayIndex: number) {
  return {
    contacts: (base.dec23.contacts ?? 0) + dayIndex * 3,
    email: base.dec23.email + dayIndex,
    address: base.dec23.address + dayIndex,
    ylopo: dayIndex === 2 ? null : base.dec23.ylopo + dayIndex,
    alerts: base.dec23.alerts + dayIndex * 2,
    rem: Math.max(0, base.dec23.rem - dayIndex),
  };
}

function buildAgents(includeDaily: boolean): AgentRow[] {
  const rows: AgentRow[] = [];
  for (const agent of AGENTS) {
    rows.push(agentRow({
      snapshot_key: "dec23",
      fub_user_id: agent.id,
      sheet_name: agent.name,
      total_contacts: agent.dec23.contacts,
      good_email_have: agent.dec23.email,
      full_address_have: agent.dec23.address,
      ylopo_link_have: agent.dec23.ylopo,
      seller_report_have: agent.dec23.alerts,
      effective_seller_alert_have: agent.dec23.alerts,
      remaining_tx: agent.dec23.rem,
    }));
    if (includeDaily) {
      DAILY_TEAM.forEach((day, i) => {
        const m = dailyAgentMetrics(agent, i + 1);
        rows.push(agentRow({
          snapshot_key: day.key,
          fub_user_id: agent.id,
          sheet_name: agent.name,
          total_contacts: m.contacts,
          good_email_have: m.email,
          full_address_have: m.address,
          ylopo_link_have: m.ylopo,
          seller_report_have: m.alerts,
          effective_seller_alert_have: m.alerts,
          remaining_tx: m.rem,
        }));
      });
    }
    rows.push(agentRow({
      snapshot_key: "current",
      fub_user_id: agent.id,
      sheet_name: agent.name,
      total_contacts: agent.live.contacts,
      good_email_have: agent.live.email,
      full_address_have: agent.live.address,
      ylopo_link_have: agent.live.ylopo,
      seller_report_have: agent.live.alerts,
      effective_seller_alert_have: agent.live.alerts,
      remaining_tx: agent.live.rem,
    }));
  }
  return rows;
}

function buildPonds(includeDaily: boolean): PondRow[] {
  const rows: PondRow[] = [];
  for (const pond of PONDS) {
    rows.push(pondRow({
      snapshot_key: "dec23",
      pond_id: pond.id,
      pond_name: pond.name,
      total_contacts: pond.dec23.contacts,
      good_email_have: pond.dec23.email,
      full_address_have: pond.dec23.address,
      ylopo_link_have: pond.dec23.ylopo,
      effective_seller_alert_have: pond.dec23.alerts,
      remaining_tx: pond.dec23.rem,
    }));
    if (includeDaily) {
      DAILY_TEAM.forEach((day, i) => {
        const m = dailyPondMetrics(pond, i + 1);
        rows.push(pondRow({
          snapshot_key: day.key,
          pond_id: pond.id,
          pond_name: pond.name,
          total_contacts: m.contacts,
          good_email_have: m.email,
          full_address_have: m.address,
          ylopo_link_have: m.ylopo,
          effective_seller_alert_have: m.alerts,
          remaining_tx: m.rem,
        }));
      });
    }
    rows.push(pondRow({
      snapshot_key: "current",
      pond_id: pond.id,
      pond_name: pond.name,
      total_contacts: pond.live.contacts,
      good_email_have: pond.live.email,
      full_address_have: pond.live.address,
      ylopo_link_have: pond.live.ylopo,
      effective_seller_alert_have: pond.live.alerts,
      remaining_tx: pond.live.rem,
    }));
  }
  return rows;
}

const SPEND: SpendRow[] = [
  { vendor_key: "ylopo", vendor_label: "Ylopo (Manual Enrichment)", period: "Dec 2026", spend_usd: "0.00", contacts_enhanced: 20929, cost_per_contact_enhanced: "0.0000", status: "Verified ($0 Incremental)", notes: "Fixture spend row.", sort_order: 1, source: "fixture", updated_at: UPDATED },
  { vendor_key: "propstream", vendor_label: "PropStream (Dec 1–27)", period: "Dec 1–27, 2026", spend_usd: "152.40", contacts_enhanced: 1270, cost_per_contact_enhanced: "0.1200", status: "Verified (DeeBee)", notes: "Fixture spend row.", sort_order: 2, source: "fixture", updated_at: UPDATED },
  { vendor_key: "total", vendor_label: "TOTAL ENRICHMENT SPEND", period: "Dec 2026", spend_usd: "152.40", contacts_enhanced: 22199, cost_per_contact_enhanced: "0.0069", status: "Live Rollup", notes: "Fixture spend row.", sort_order: 5, source: "fixture", updated_at: UPDATED },
];

const PLAN: PlanRow[] = [
  { id: 1, phase_code: "P1", title: "Baseline lock", status: "done", status_label: "Completed", owner_team: "Ops", summary: "Dec 7 baseline locked.", key_metrics: "67,716 contacts", sort_order: 1, as_of: "2026-12-07" },
  { id: 2, phase_code: "P2", title: "Daily snapshot cadence", status: "in_progress", status_label: "In Progress", owner_team: "Ops", summary: "Store a team snapshot every day until the 2027 job is done.", key_metrics: "Daily YYYY-MM-DD keys", sort_order: 2, as_of: "2026-12-28" },
];

function breakdownRow(partial: Pick<BreakdownRow, "id" | "section" | "label" | "sort_order"> & Partial<BreakdownRow>): BreakdownRow {
  return {
    segment_group: null,
    snapshot_key: "current",
    dec07_value: null,
    dec23_value: null,
    value: null,
    pct_of_total: null,
    pct_of_base: null,
    synced_in_fub: null,
    still_blank_in_fub: null,
    notes: null,
    source: "fixture",
    updated_at: UPDATED,
    ...partial,
  };
}

const BREAKDOWN: BreakdownRow[] = [
  breakdownRow({ id: 1, section: "tx_chunking", label: "Has Ylopo Link", value: 210, sort_order: 1 }),
  breakdownRow({ id: 2, section: "tx_chunking", label: "Needs Ylopo Add", value: 162, sort_order: 2 }),
];

/** Local preview rows for the Dec 28 SkySlope audit. Role-level missing counts are fixture allocations that sum to the published 3,791 / 410 totals. */
const SKYSLOPE_AUDIT: BreakdownRow[] = [
  breakdownRow({ id: 101, section: "skyslope_client_contacts_audit_dec2026", segment_group: "scope", label: "SkySlope Transactions Audited", value: 3006, notes: "2,631 sales + 375 listings, Dec 15 2020 – Dec 27 2026", sort_order: 1 }),
  breakdownRow({ id: 102, section: "skyslope_client_contacts_audit_dec2026", segment_group: "scope", label: "All Client Contact Rows", value: 8075, notes: "6,526 unique people", sort_order: 2 }),
  breakdownRow({ id: 103, section: "skyslope_client_contacts_audit_dec2026", segment_group: "scope", label: "Duplicate Contact Rows", value: 2627, notes: "941 groups", sort_order: 3 }),
  breakdownRow({ id: 104, section: "skyslope_client_contacts_audit_dec2026", segment_group: "scope", label: "Closed Buyers Rows", value: 2299, notes: "1,690 Bly + 609 Seller Rep Only", sort_order: 4 }),
  breakdownRow({ id: 105, section: "skyslope_client_contacts_audit_dec2026", segment_group: "scope", label: "Live FUB Contacts Audited Against", value: 67007, notes: "As of Dec 28, 2026, 7:20 PM CT", sort_order: 5 }),
  breakdownRow({ id: 106, section: "skyslope_client_contacts_audit_dec2026", segment_group: "fub_overall", label: "Matched in FUB", value: 3469, sort_order: 6 }),
  breakdownRow({ id: 107, section: "skyslope_client_contacts_audit_dec2026", segment_group: "fub_overall", label: "Not in FUB", value: 3791, sort_order: 7 }),
  breakdownRow({ id: 108, section: "skyslope_client_contacts_audit_dec2026", segment_group: "fub_overall", label: "Ambiguous (Multiple FUB Matches)", value: 184, sort_order: 8 }),
  breakdownRow({ id: 109, section: "skyslope_client_contacts_audit_dec2026", segment_group: "fub_overall", label: "Entity / Trust / LLC (No Email Match)", value: 619, sort_order: 9 }),
  breakdownRow({ id: 110, section: "skyslope_client_contacts_audit_dec2026", segment_group: "fub_overall", label: "Placeholders (TBD / NA)", value: 12, sort_order: 10 }),
  breakdownRow({ id: 111, section: "skyslope_client_contacts_audit_dec2026", segment_group: "not_in_fub_by_role", label: "Closed Seller", value: 1019, notes: "62 with valid email · 957 without valid email", sort_order: 11 }),
  breakdownRow({ id: 112, section: "skyslope_client_contacts_audit_dec2026", segment_group: "not_in_fub_by_role", label: "Closed Buyer", value: 1080, notes: "152 with valid email · 928 without valid email", sort_order: 12 }),
  breakdownRow({ id: 113, section: "skyslope_client_contacts_audit_dec2026", segment_group: "not_in_fub_by_role", label: "Cancelled Seller", value: 518, notes: "41 with valid email · 477 without valid email", sort_order: 13 }),
  breakdownRow({ id: 114, section: "skyslope_client_contacts_audit_dec2026", segment_group: "not_in_fub_by_role", label: "Closed Tenant", value: 364, notes: "51 with valid email · 313 without valid email", sort_order: 14 }),
  breakdownRow({ id: 115, section: "skyslope_client_contacts_audit_dec2026", segment_group: "not_in_fub_by_role", label: "Cancelled Buyer", value: 366, notes: "52 with valid email · 314 without valid email", sort_order: 15 }),
  breakdownRow({ id: 116, section: "skyslope_client_contacts_audit_dec2026", segment_group: "not_in_fub_by_role", label: "Closed Landlord", value: 285, notes: "24 with valid email · 261 without valid email", sort_order: 16 }),
  breakdownRow({ id: 117, section: "skyslope_client_contacts_audit_dec2026", segment_group: "not_in_fub_by_role", label: "Cancelled Landlord", value: 47, notes: "6 with valid email · 41 without valid email", sort_order: 17 }),
  breakdownRow({ id: 118, section: "skyslope_client_contacts_audit_dec2026", segment_group: "not_in_fub_by_role", label: "Active Seller", value: 36, notes: "9 with valid email · 27 without valid email", sort_order: 18 }),
  breakdownRow({ id: 119, section: "skyslope_client_contacts_audit_dec2026", segment_group: "not_in_fub_by_role", label: "Pending Buyer", value: 21, notes: "4 with valid email · 17 without valid email", sort_order: 19 }),
  breakdownRow({ id: 120, section: "skyslope_client_contacts_audit_dec2026", segment_group: "not_in_fub_by_role", label: "Pending Seller", value: 19, notes: "3 with valid email · 16 without valid email", sort_order: 20 }),
  breakdownRow({ id: 121, section: "skyslope_client_contacts_audit_dec2026", segment_group: "not_in_fub_by_role", label: "Cancelled Tenant", value: 17, notes: "2 with valid email · 15 without valid email", sort_order: 21 }),
  breakdownRow({ id: 122, section: "skyslope_client_contacts_audit_dec2026", segment_group: "not_in_fub_by_role", label: "Active Landlord", value: 9, notes: "3 with valid email · 6 without valid email", sort_order: 22 }),
  breakdownRow({ id: 123, section: "skyslope_client_contacts_audit_dec2026", segment_group: "not_in_fub_by_role", label: "Other Non-Closed Seller", value: 4, notes: "1 with valid email · 3 without valid email", sort_order: 23 }),
  breakdownRow({ id: 124, section: "skyslope_client_contacts_audit_dec2026", segment_group: "not_in_fub_by_role", label: "Pending Tenant", value: 3, notes: "0 with valid email · 3 without valid email", sort_order: 24 }),
  breakdownRow({ id: 125, section: "skyslope_client_contacts_audit_dec2026", segment_group: "not_in_fub_by_role", label: "Pending Landlord", value: 2, notes: "0 with valid email · 2 without valid email", sort_order: 25 }),
  breakdownRow({ id: 126, section: "skyslope_client_contacts_audit_dec2026", segment_group: "not_in_fub_by_role", label: "Other Non-Closed Buyer", value: 1, notes: "0 with valid email · 1 without valid email", sort_order: 26 }),
  breakdownRow({ id: 127, section: "skyslope_client_contacts_audit_dec2026", segment_group: "closed_buyers", label: "Bly Closed Buyers · Matched", value: 1240, sort_order: 27 }),
  breakdownRow({ id: 128, section: "skyslope_client_contacts_audit_dec2026", segment_group: "closed_buyers", label: "Bly Closed Buyers · Not in FUB", value: 380, sort_order: 28 }),
  breakdownRow({ id: 129, section: "skyslope_client_contacts_audit_dec2026", segment_group: "closed_buyers", label: "Bly Closed Buyers · Ambiguous / Entity / Placeholder", value: 70, sort_order: 29 }),
  breakdownRow({ id: 130, section: "skyslope_client_contacts_audit_dec2026", segment_group: "closed_buyers", label: "Seller Rep Only · Matched", value: 55, sort_order: 30 }),
  breakdownRow({ id: 131, section: "skyslope_client_contacts_audit_dec2026", segment_group: "closed_buyers", label: "Seller Rep Only · Not in FUB", value: 514, sort_order: 31 }),
  breakdownRow({ id: 132, section: "skyslope_client_contacts_audit_dec2026", segment_group: "closed_buyers", label: "Seller Rep Only · Ambiguous / Entity / Placeholder", value: 40, sort_order: 32 }),
  breakdownRow({ id: 133, section: "skyslope_client_contacts_audit_dec2026", segment_group: "closed_buyers_addresses", label: "Exact or Normalized Address Match", value: 888, sort_order: 33 }),
  breakdownRow({ id: 134, section: "skyslope_client_contacts_audit_dec2026", segment_group: "closed_buyers_addresses", label: "Same-Street Format / Unit / City Diff", value: 80, sort_order: 34 }),
  breakdownRow({ id: 135, section: "skyslope_client_contacts_audit_dec2026", segment_group: "closed_buyers_addresses", label: "Truly Different Address in FUB", value: 262, sort_order: 35 }),
  breakdownRow({ id: 136, section: "skyslope_client_contacts_audit_dec2026", segment_group: "closed_buyers_addresses", label: "Still Missing Street in FUB", value: 10, sort_order: 36 }),
  breakdownRow({ id: 137, section: "skyslope_client_contacts_audit_dec2026", segment_group: "closed_buyers_addresses", label: "SkySlope Contact Mailing Address Present", value: 16, sort_order: 37 }),
  breakdownRow({ id: 138, section: "skyslope_client_contacts_audit_dec2026", segment_group: "phases_completed", label: "Phase 1", value: 114, notes: "Completed", sort_order: 38 }),
  breakdownRow({ id: 139, section: "skyslope_client_contacts_audit_dec2026", segment_group: "phases_completed", label: "Phase 2", value: 106, notes: "Completed", sort_order: 39 }),
  breakdownRow({ id: 140, section: "skyslope_client_contacts_audit_dec2026", segment_group: "phases_completed", label: "Phase 3", value: 76, notes: "Completed", sort_order: 40 }),
];

const HAR_BUYERS: BreakdownRow[] = [
  breakdownRow({ id: 201, section: "har_buyers_verification_dec2026", segment_group: "har_scope", label: "All-Time HAR Buyers Verified", value: 2079, pct_of_total: 100.0, sort_order: 1 }),
  breakdownRow({ id: 202, section: "har_buyers_verification_dec2026", segment_group: "har_scope", label: "Still Own Property (Active Homeowners)", value: 1210, pct_of_total: 58.2, sort_order: 2 }),
  breakdownRow({ id: 203, section: "har_buyers_verification_dec2026", segment_group: "har_scope", label: "Named Buyers", value: 1578, pct_of_total: 75.9, sort_order: 3 }),
  breakdownRow({ id: 204, section: "har_buyers_verification_dec2026", segment_group: "har_scope", label: "2020–2026 Buyers Still Own", value: 801, pct_of_total: 76.2, sort_order: 4 }),
  breakdownRow({ id: 205, section: "har_buyers_verification_dec2026", segment_group: "har_scope", label: "Pre-2020 Buyers Still Own", value: 409, pct_of_total: 39.8, sort_order: 5 }),
  breakdownRow({ id: 206, section: "har_buyers_verification_dec2026", segment_group: "ownership_status", label: "Still Owns & Lives There", value: 998, pct_of_total: 82.5, sort_order: 6 }),
  breakdownRow({ id: 207, section: "har_buyers_verification_dec2026", segment_group: "ownership_status", label: "Still Owns — Rental / Absentee", value: 183, pct_of_total: 15.1, sort_order: 7 }),
  breakdownRow({ id: 208, section: "har_buyers_verification_dec2026", segment_group: "ownership_status", label: "Still Owns — Trust / Family Match", value: 29, pct_of_total: 2.4, sort_order: 8 }),
  breakdownRow({ id: 209, section: "har_buyers_verification_dec2026", segment_group: "fub_handoff", label: "Existing FUB Active Homeowners (Updates Queued)", value: 1018, pct_of_total: 84.1, sort_order: 9 }),
  breakdownRow({ id: 210, section: "har_buyers_verification_dec2026", segment_group: "fub_handoff", label: "Unique Single FUB Person IDs", value: 959, sort_order: 10 }),
  breakdownRow({ id: 211, section: "har_buyers_verification_dec2026", segment_group: "fub_handoff", label: "Flagged Ambiguous / Unresolved (Hold for Review)", value: 30, sort_order: 11 }),
  breakdownRow({ id: 212, section: "har_buyers_verification_dec2026", segment_group: "fub_handoff", label: "Missing from FUB (Fresh RPR Valuation Pass)", value: 192, pct_of_total: 15.9, sort_order: 12 }),
  breakdownRow({ id: 213, section: "har_buyers_verification_dec2026", segment_group: "missing_by_county", label: "Galveston", value: 104, sort_order: 13 }),
  breakdownRow({ id: 214, section: "har_buyers_verification_dec2026", segment_group: "missing_by_county", label: "Harris", value: 61, sort_order: 14 }),
  breakdownRow({ id: 215, section: "har_buyers_verification_dec2026", segment_group: "missing_by_county", label: "Brazoria", value: 12, sort_order: 15 }),
  breakdownRow({ id: 216, section: "har_buyers_verification_dec2026", segment_group: "missing_by_county", label: "Fort Bend", value: 8, sort_order: 16 }),
  breakdownRow({ id: 217, section: "har_buyers_verification_dec2026", segment_group: "missing_by_county", label: "Montgomery", value: 4, sort_order: 17 }),
  breakdownRow({ id: 218, section: "har_buyers_verification_dec2026", segment_group: "missing_by_county", label: "Liberty", value: 3, sort_order: 18 }),
];

const COUNTY: CountyPullRow[] = [
  {
    fub_user_id: 7,
    agent_id: null,
    agent_name: "Abbie Reeves",
    scope: "team",
    queue_rank: 1,
    status: "Complete",
    eligible_good_email: 40,
    searched: 40,
    high_confidence: 12,
    ambiguous: 3,
    unsearchable: 2,
    no_match: 23,
    loaded_in_fub: 10,
    awaiting_approval: 2,
    load_batch: "Dec 2026",
    notes: "Fixture county pull.",
    as_of: "2026-12-28",
    updated_at: UPDATED,
  },
];

export function dbRecon2027Fixture(opts?: { legacy?: boolean; isStaff?: boolean; includeSkySlopeAudit?: boolean; includeHarBuyers?: boolean }): ReconFixture {
  const legacy = opts?.legacy === true;
  const includeSkySlopeAudit = opts?.includeSkySlopeAudit !== false;
  const includeHarBuyers = opts?.includeHarBuyers !== false;
  const breakdown = [
    ...BREAKDOWN,
    ...(includeSkySlopeAudit ? SKYSLOPE_AUDIT : []),
    ...(includeHarBuyers ? HAR_BUYERS : []),
  ];
  const dailyTeam = DAILY_TEAM.map((day) => teamRow({
    snapshot_key: day.key,
    snapshot_label: day.label,
    snapshot_date: day.key,
    sort_order: day.sort,
    is_locked: false,
    total_contacts: day.contacts,
    good_email: day.email,
    full_address: day.address,
    ylopo_link: day.ylopo,
    seller_report_fub: day.alerts - 20,
    effective_seller_alert: day.alerts,
    remaining_actionable_tx: day.rem,
    remaining_actionable_all_states: day.rem + 180,
    remaining_non_tx: 180,
  }));
  return {
    isStaff: opts?.isStaff !== false,
    team: legacy ? [...ANCHOR_TEAM, { ...LIVE_TEAM, sort_order: 4 }] : [...ANCHOR_TEAM, ...dailyTeam, LIVE_TEAM],
    agents: buildAgents(!legacy),
    ponds: buildPonds(!legacy),
    spend: SPEND,
    breakdown,
    plan: PLAN,
    countyPulls: COUNTY,
  };
}
