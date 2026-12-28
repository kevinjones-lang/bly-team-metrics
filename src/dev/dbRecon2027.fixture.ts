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

const BREAKDOWN: BreakdownRow[] = [
  { id: 1, section: "tx_chunking", segment_group: null, label: "Has Ylopo Link", snapshot_key: "current", dec07_value: null, dec23_value: null, value: 210, pct_of_total: null, pct_of_base: null, synced_in_fub: null, still_blank_in_fub: null, notes: null, sort_order: 1, source: "fixture", updated_at: UPDATED },
  { id: 2, section: "tx_chunking", segment_group: null, label: "Needs Ylopo Add", snapshot_key: "current", dec07_value: null, dec23_value: null, value: 162, pct_of_total: null, pct_of_base: null, synced_in_fub: null, still_blank_in_fub: null, notes: null, sort_order: 2, source: "fixture", updated_at: UPDATED },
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

export function dbRecon2027Fixture(opts?: { legacy?: boolean }): ReconFixture {
  const legacy = opts?.legacy === true;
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
    isStaff: true,
    team: legacy ? [...ANCHOR_TEAM, { ...LIVE_TEAM, sort_order: 4 }] : [...ANCHOR_TEAM, ...dailyTeam, LIVE_TEAM],
    agents: buildAgents(!legacy),
    ponds: buildPonds(!legacy),
    spend: SPEND,
    breakdown: BREAKDOWN,
    plan: PLAN,
    countyPulls: COUNTY,
  };
}
