/** Database Reconciliation 2027 — null-safe metrics, tiers, and view models. Never coerce null to 0. */

/** Snapshot key from `db_recon_2027_team.snapshot_key` (anchors, daily `YYYY-MM-DD`, or `current`). */
export type SnapshotKey = string;

export const SNAPSHOT_DEC07 = "dec07";
export const SNAPSHOT_DEC18 = "dec18";
export const SNAPSHOT_DEC23 = "dec23";
export const SNAPSHOT_CURRENT = "current";

export const ANCHOR_SNAPSHOT_KEYS = [
  SNAPSHOT_DEC07,
  SNAPSHOT_DEC18,
  SNAPSHOT_DEC23,
  SNAPSHOT_CURRENT,
] as const;
export type AnchorSnapshotKey = (typeof ANCHOR_SNAPSHOT_KEYS)[number];

const ISO_DATE_KEY = /^\d{4}-\d{2}-\d{2}$/;
const MONTH_SHORT = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"] as const;

export type ReconMode = "TEAM" | "AGENT";
export type ScopeMode = "tx" | "all";
export type DeltaMode = "abs" | "delta";
export type TierId = "preflight" | "taxi" | "climb" | "cruise" | "mission-ready";
export type StaffTable = "PONDS" | "AGENTS" | "RECON" | "DEFINITIONS";
export type PlanStatus = "done" | "in_progress" | "up_next" | "planned";

export type TeamRow = {
  snapshot_key: string;
  snapshot_label: string;
  snapshot_date: string | null;
  sort_order: number;
  is_locked: boolean;
  total_contacts: number | null;
  good_email: number | null;
  full_address: number | null;
  ylopo_link: number | null;
  seller_report_fub: number | null;
  effective_seller_alert: number | null;
  good_email_and_address: number | null;
  strict_actionable: number | null;
  remaining_actionable_all_states: number | null;
  remaining_actionable_tx: number | null;
  remaining_non_tx: number | null;
  direct_assigned_contacts: number | null;
  pond_contacts: number | null;
  notes: string | null;
  source: string;
  updated_at: string;
};

export type AgentRow = {
  snapshot_key: string;
  fub_user_id: number;
  sheet_name: string;
  agent_id: string | null;
  agents_full_name: string | null;
  match_status: string;
  fub_status: string | null;
  fub_role: string | null;
  total_contacts: number | null;
  good_email_have: number | null;
  good_email_missing: number | null;
  full_address_have: number | null;
  full_address_missing: number | null;
  ylopo_link_have: number | null;
  ylopo_link_missing: number | null;
  seller_report_have: number | null;
  seller_report_missing: number | null;
  effective_seller_alert_have: number | null;
  effective_seller_alert_missing: number | null;
  actionable: number | null;
  remaining_excl_unsynced: number | null;
  remaining_has_ylopo_link: number | null;
  remaining_needs_ylopo_add: number | null;
  remaining_tx: number | null;
  remaining_non_tx: number | null;
  tx_remaining_delta_vs_dec23: number | null;
  source: string;
  updated_at: string;
};

export type PondRow = {
  snapshot_key: string;
  pond_id: number;
  pond_name: string;
  pond_owner: string | null;
  total_contacts: number | null;
  good_email_have: number | null;
  good_email_missing: number | null;
  full_address_have: number | null;
  full_address_missing: number | null;
  ylopo_link_have: number | null;
  ylopo_link_missing: number | null;
  seller_report_have: number | null;
  seller_report_missing: number | null;
  effective_seller_alert_have: number | null;
  effective_seller_alert_missing: number | null;
  actionable: number | null;
  remaining_excl_unsynced: number | null;
  remaining_has_ylopo_link: number | null;
  remaining_needs_ylopo_add: number | null;
  remaining_tx: number | null;
  remaining_non_tx: number | null;
  tx_remaining_delta_vs_dec23: number | null;
  source: string;
  updated_at: string;
};

export type SpendRow = {
  vendor_key: string;
  vendor_label: string;
  period: string | null;
  spend_usd: number | string | null;
  contacts_enhanced: number | null;
  cost_per_contact_enhanced: number | string | null;
  status: string | null;
  notes: string | null;
  sort_order: number;
  source: string;
  updated_at: string;
};

export type BreakdownRow = {
  id: number;
  section: string;
  segment_group: string | null;
  label: string;
  snapshot_key: string | null;
  dec07_value: number | string | null;
  dec23_value: number | string | null;
  value: number | string | null;
  pct_of_total: number | string | null;
  pct_of_base: number | string | null;
  synced_in_fub: number | null;
  still_blank_in_fub: number | null;
  notes: string | null;
  sort_order: number;
  source: string;
  updated_at: string;
};

export type DefinitionRow = {
  id: number;
  term: string;
  plain_english: string;
  exact_rule: string;
  sort_order: number;
  source: string;
  updated_at: string;
};

export type PlanRow = {
  id: number;
  phase_code: string;
  title: string;
  status: PlanStatus | string;
  status_label: string;
  owner_team: string;
  summary: string;
  key_metrics: string;
  sort_order: number;
  as_of: string | null;
  updated_at?: string;
};

export type CountyPullScope = "team" | "kevin_pilot";

export type CountyPullRow = {
  fub_user_id: number;
  agent_id: string | null;
  agent_name: string;
  scope: CountyPullScope | string;
  queue_rank: number | null;
  status: string;
  eligible_good_email: number;
  searched: number;
  high_confidence: number;
  ambiguous: number;
  unsearchable: number;
  no_match: number;
  loaded_in_fub: number;
  awaiting_approval: number;
  load_batch: string | null;
  notes: string | null;
  as_of: string;
  updated_at: string;
};

export type CountyPullTotals = {
  agents: number;
  eligible: number;
  searched: number;
  high_confidence: number;
  ambiguous: number;
  unsearchable: number;
  no_match: number;
  loaded_in_fub: number;
  awaiting_approval: number;
};

export type CountyPullStatusFilter = "all" | "complete" | "awaiting" | "skipped" | "zero";

export type ReconFixture = {
  isStaff: boolean;
  team: TeamRow[];
  agents: AgentRow[];
  ponds: PondRow[];
  spend: SpendRow[];
  breakdown: BreakdownRow[];
  definitions?: DefinitionRow[];
  plan?: PlanRow[];
  countyPulls?: CountyPullRow[];
};

export type ResolvedNum = { value: number | null; fallback: boolean };

/**
 * Locked Stretch 2027 coverage targets.
 * Good Email is 80% of total contacts.
 * Full Address and Ylopo Link are 80% of the Good Email target (64% of DB).
 * Seller Alert is 80% of the Full Address target (51.2% of DB).
 * Counts use `Math.round(...)` so TEAM and AGENT views stay accurate on every future snapshot.
 */
export const DB_RECON_2027_CASCADE = 0.80;
export const DB_RECON_2027_YLOPO_OF_GOOD_EMAIL = 0.80;
export const DB_RECON_2027_GOOD_EMAIL_SHARE = 0.80;
export const DB_RECON_2027_FULL_ADDRESS_OF_GOOD_EMAIL = 0.80;
export const DB_RECON_2027_SELLER_ALERT_OF_FULL_ADDRESS = 0.80;

export const DB_RECON_2027_TARGETS = {
  good_email: DB_RECON_2027_GOOD_EMAIL_SHARE,
  full_address: DB_RECON_2027_GOOD_EMAIL_SHARE * DB_RECON_2027_FULL_ADDRESS_OF_GOOD_EMAIL,
  ylopo_link: DB_RECON_2027_GOOD_EMAIL_SHARE * DB_RECON_2027_YLOPO_OF_GOOD_EMAIL,
  seller_report_fub: DB_RECON_2027_GOOD_EMAIL_SHARE * DB_RECON_2027_FULL_ADDRESS_OF_GOOD_EMAIL * DB_RECON_2027_SELLER_ALERT_OF_FULL_ADDRESS,
  effective_seller_alert: DB_RECON_2027_GOOD_EMAIL_SHARE * DB_RECON_2027_FULL_ADDRESS_OF_GOOD_EMAIL * DB_RECON_2027_SELLER_ALERT_OF_FULL_ADDRESS,
} as const;

export type DbRecon2027TargetId = keyof typeof DB_RECON_2027_TARGETS;

export const TIERS: { id: TierId; label: string; short: string; criteria: string; min: number; max: number; asset: string }[] = [
  { id: "preflight", label: "Stage 1: Baseline", short: "Baseline", criteria: "Under 25% of the TX seller-alert queue is complete", min: 0, max: 24.9, asset: "tier-preflight.webp" },
  { id: "taxi", label: "Stage 2: Building Coverage", short: "Building Coverage", criteria: "25–49% of the TX seller-alert queue is complete", min: 25, max: 49.9, asset: "tier-taxi.webp" },
  { id: "climb", label: "Stage 3: Strong Progress", short: "Strong Progress", criteria: "50–74% of the TX seller-alert queue is complete", min: 50, max: 74.9, asset: "tier-climb.webp" },
  { id: "cruise", label: "Stage 4: Nearly Complete", short: "Nearly Complete", criteria: "75–94% of the TX seller-alert queue is complete", min: 75, max: 94.9, asset: "tier-cruise.webp" },
  { id: "mission-ready", label: "Stage 5: Mission Ready", short: "Mission Ready", criteria: "95%+ complete, or the TX queue is at zero", min: 95, max: 100, asset: "tier-mission-ready.webp" },
];

export const TIER_NEXT: Record<TierId, number | null> = {
  preflight: 25,
  taxi: 50,
  climb: 75,
  cruise: 95,
  "mission-ready": null,
};

export function assetUrl(file: string): string {
  return `${import.meta.env.BASE_URL}db-recon/${file}`;
}

export function asNum(v: unknown): number | null {
  if (v == null || v === "") return null;
  const n = typeof v === "number" ? v : Number(v);
  return Number.isFinite(n) ? n : null;
}

export function fmtCount(v: number | null | undefined): string {
  if (v == null || !Number.isFinite(v)) return "—";
  return Math.round(v).toLocaleString("en-US");
}

export function fmtPct(v: number | null | undefined, digits = 1): string {
  if (v == null || !Number.isFinite(v)) return "—";
  return `${v.toFixed(digits)}%`;
}

export function fmtMoney(v: unknown): string {
  const n = asNum(v);
  if (n == null) return "—";
  return n.toLocaleString("en-US", { style: "currency", currency: "USD" });
}

export function fmtDelta(v: number | null | undefined): string {
  if (v == null || !Number.isFinite(v)) return "—";
  const n = Math.round(v);
  const sign = n > 0 ? "+" : "";
  return `${sign}${n.toLocaleString("en-US")}`;
}

export function pctOf(part: number | null, whole: number | null): number | null {
  if (part == null || whole == null || whole === 0) return null;
  return (part / whole) * 100;
}

/** Stretch target count from total contacts. Null/negative totals stay null; 0 stays 0. */
export function stretchTargetCount(totalContacts: number | null, targetPct: number): number | null {
  if (totalContacts == null || !Number.isFinite(totalContacts) || totalContacts < 0) return null;
  if (!Number.isFinite(targetPct) || targetPct < 0) return null;
  return Math.round(totalContacts * targetPct);
}

/** Stretch target count for one metric, using the locked 80% cascade. */
export function stretchTargetCountFor(id: DbRecon2027TargetId, totalContacts: number | null): number | null {
  const goodEmailTarget = stretchTargetCount(totalContacts, DB_RECON_2027_TARGETS.good_email);
  switch (id) {
    case "good_email":
      return goodEmailTarget;
    case "full_address":
      if (goodEmailTarget == null) return null;
      return Math.round(goodEmailTarget * DB_RECON_2027_FULL_ADDRESS_OF_GOOD_EMAIL);
    case "ylopo_link":
      if (goodEmailTarget == null) return null;
      return Math.round(goodEmailTarget * DB_RECON_2027_YLOPO_OF_GOOD_EMAIL);
    case "seller_report_fub":
    case "effective_seller_alert": {
      const fullAddressTarget = stretchTargetCountFor("full_address", totalContacts);
      if (fullAddressTarget == null) return null;
      return Math.round(fullAddressTarget * DB_RECON_2027_SELLER_ALERT_OF_FULL_ADDRESS);
    }
    default: {
      const _n: never = id;
      return _n;
    }
  }
}

/** Percent of the Stretch target. Target 0 or missing → null (never NaN / Infinity). */
export function pctOfTarget(actual: number | null, targetCount: number | null): number | null {
  if (actual == null || targetCount == null || targetCount === 0) return null;
  return (actual / targetCount) * 100;
}

/** Progress-bar fill scaled to the Stretch target, capped at 100. */
export function targetFillPct(actual: number | null, targetCount: number | null): number {
  const pct = pctOfTarget(actual, targetCount);
  if (pct == null || !Number.isFinite(pct)) return 0;
  return Math.max(0, Math.min(100, pct));
}

export function contactsToTarget(actual: number | null, targetCount: number | null): number | null {
  if (actual == null || targetCount == null) return null;
  return Math.max(0, targetCount - actual);
}

export function targetMet(actual: number | null, targetCount: number | null): boolean {
  return actual != null && targetCount != null && targetCount > 0 && actual >= targetCount;
}

export function fmtTargetPct(targetPct: number): string {
  if (!Number.isFinite(targetPct)) return "—";
  const pct = Math.round(targetPct * 1000) / 10;
  return Number.isInteger(pct) ? `${pct}%` : `${pct.toFixed(1)}%`;
}

/** Parenthetical shown next to a Stretch target count on Full Database progress. */
export function stretchTargetCaption(id: DbRecon2027TargetId): string {
  switch (id) {
    case "good_email":
      return fmtTargetPct(DB_RECON_2027_TARGETS.good_email);
    case "full_address":
      return `${fmtTargetPct(DB_RECON_2027_FULL_ADDRESS_OF_GOOD_EMAIL)} of Good Email target · ${fmtTargetPct(DB_RECON_2027_TARGETS.full_address)} of DB`;
    case "ylopo_link":
      return `${fmtTargetPct(DB_RECON_2027_YLOPO_OF_GOOD_EMAIL)} of Good Email target · ${fmtTargetPct(DB_RECON_2027_TARGETS.ylopo_link)} of DB`;
    case "seller_report_fub":
    case "effective_seller_alert":
      return `${fmtTargetPct(DB_RECON_2027_SELLER_ALERT_OF_FULL_ADDRESS)} of Full Address target · ${fmtTargetPct(DB_RECON_2027_TARGETS.effective_seller_alert)} of DB`;
    default: {
      const _n: never = id;
      return _n;
    }
  }
}

export function deltaOf(current: number | null, baseline: number | null): number | null {
  if (current == null || baseline == null) return null;
  return current - baseline;
}

export function deltaPct(current: number | null, baseline: number | null): number | null {
  if (current == null || baseline == null || baseline === 0) return null;
  return ((current - baseline) / baseline) * 100;
}

/** Readiness % = alerts / (alerts + remaining) * 100. Denominator 0 → null (N/A). */
export function readinessPct(alerts: number | null, remaining: number | null): number | null {
  if (alerts == null || remaining == null) return null;
  const denom = alerts + remaining;
  if (denom === 0) return null;
  return (alerts / denom) * 100;
}

export function tierFrom(pct: number | null, remaining: number | null): TierId | null {
  if (remaining === 0) return "mission-ready";
  if (pct == null) return null;
  if (pct >= 95) return "mission-ready";
  if (pct >= 75) return "cruise";
  if (pct >= 50) return "climb";
  if (pct >= 25) return "taxi";
  return "preflight";
}

export function tierMeta(id: TierId | null) {
  if (!id) return null;
  return TIERS.find((t) => t.id === id) ?? null;
}

/** Contacts still to clear so remaining work sits at or under the 95% Mission Ready band. Spec example: 1,309. */
export function contactsToMissionReady(alerts: number | null, remaining: number | null): number | null {
  if (alerts == null || remaining == null) return null;
  if (remaining === 0) return 0;
  const total = alerts + remaining;
  if (total === 0) return null;
  const allowed = Math.ceil(total * 0.05);
  return Math.max(0, remaining - allowed);
}

export function contactsToNextTier(alerts: number | null, remaining: number | null): { next: TierId | null; need: number | null; nextPct: number | null } {
  const pct = readinessPct(alerts, remaining);
  const tier = tierFrom(pct, remaining);
  if (remaining === 0) return { next: null, need: 0, nextPct: null };
  if (alerts == null || remaining == null || tier == null) return { next: null, need: null, nextPct: null };
  const nextPct = TIER_NEXT[tier];
  if (nextPct == null) return { next: null, need: 0, nextPct: null };
  const total = alerts + remaining;
  const targetAlerts = Math.ceil((nextPct / 100) * total);
  const need = Math.max(0, Math.min(remaining, targetAlerts - alerts));
  const next = TIERS.find((t) => t.min === nextPct)?.id ?? null;
  return { next, need, nextPct };
}

export function isDailySnapshotKey(key: SnapshotKey): boolean {
  return ISO_DATE_KEY.test(key);
}

export function isAnchorSnapshotKey(key: SnapshotKey): key is AnchorSnapshotKey {
  return (ANCHOR_SNAPSHOT_KEYS as readonly string[]).includes(key);
}

export type SnapshotKind = "live" | "locked" | "milestone" | "daily";

export type SnapshotStop = {
  key: SnapshotKey;
  label: string;
  short: string;
  date: string | null;
  locked: boolean;
  kind: SnapshotKind;
};

export function snapshotKind(row: Pick<TeamRow, "snapshot_key" | "is_locked">): SnapshotKind {
  if (row.snapshot_key === SNAPSHOT_CURRENT) return "live";
  if (row.is_locked) return "locked";
  if (row.snapshot_key === SNAPSHOT_DEC18) return "milestone";
  return "daily";
}

export function snapshotStatusLabel(kind: SnapshotKind): string {
  switch (kind) {
    case "live":
      return "LIVE TELEMETRY";
    case "locked":
      return "LOCKED SNAPSHOT";
    case "milestone":
      return "MILESTONE";
    case "daily":
      return "DAILY SNAPSHOT";
    default: {
      const _n: never = kind;
      return _n;
    }
  }
}

export function formatDailyShort(iso: string | null | undefined, key: SnapshotKey): string {
  const src = iso && ISO_DATE_KEY.test(iso) ? iso : (ISO_DATE_KEY.test(key) ? key : "");
  if (!src) return key.replace(/_/g, " ").toUpperCase();
  const month = MONTH_SHORT[Number(src.slice(5, 7)) - 1];
  const day = Number(src.slice(8, 10));
  if (!month || !Number.isFinite(day)) return key.toUpperCase();
  return `${month} ${day}`.toUpperCase();
}

function snapshotShort(row: TeamRow): string {
  switch (row.snapshot_key) {
    case SNAPSHOT_DEC07:
      return "DEC 7";
    case SNAPSHOT_DEC18:
      return "DEC 18";
    case SNAPSHOT_DEC23:
      return "DEC 23";
    case SNAPSHOT_CURRENT:
      return "LIVE";
    default:
      return formatDailyShort(row.snapshot_date, row.snapshot_key);
  }
}

function stopFromRow(row: TeamRow): SnapshotStop {
  return {
    key: row.snapshot_key,
    label: row.snapshot_label?.trim() || snapshotShort(row),
    short: snapshotShort(row),
    date: row.snapshot_date,
    locked: row.is_locked,
    kind: snapshotKind(row),
  };
}

const FALLBACK_STOPS: SnapshotStop[] = [
  { key: SNAPSHOT_DEC07, label: "Dec 7 Baseline", short: "DEC 7", date: "2026-12-07", locked: true, kind: "locked" },
  { key: SNAPSHOT_DEC18, label: "Dec 18 Reference", short: "DEC 18", date: "2026-12-18", locked: false, kind: "milestone" },
  { key: SNAPSHOT_DEC23, label: "Dec 23 Actuals", short: "DEC 23", date: "2026-12-23", locked: true, kind: "locked" },
  { key: SNAPSHOT_CURRENT, label: "Current / Live", short: "LIVE", date: null, locked: false, kind: "live" },
];

export function sortTeamSnapshots(rows: TeamRow[]): TeamRow[] {
  return rows.slice().sort((a, b) => {
    if (a.sort_order !== b.sort_order) return a.sort_order - b.sort_order;
    return String(a.snapshot_date ?? "").localeCompare(String(b.snapshot_date ?? ""));
  });
}

/** Ordered selector stops from team rows. Omits a dated today-row when `current` already covers that date. */
export function teamSnapshotStops(team: TeamRow[]): SnapshotStop[] {
  if (!team.length) return FALLBACK_STOPS;
  const ordered = sortTeamSnapshots(team);
  const liveDate = ordered.find((row) => row.snapshot_key === SNAPSHOT_CURRENT)?.snapshot_date ?? null;
  return ordered
    .filter((row) => {
      if (!isDailySnapshotKey(row.snapshot_key)) return true;
      if (!liveDate) return true;
      return row.snapshot_date !== liveDate && row.snapshot_key !== liveDate;
    })
    .map(stopFromRow);
}

/** Agent view: Dec 23, daily keys that have agent rows, and LIVE. */
export function agentSnapshotStops(teamStops: SnapshotStop[], agents: AgentRow[]): SnapshotStop[] {
  const keysWithAgents = new Set(agents.map((row) => row.snapshot_key));
  return teamStops.filter((stop) => {
    if (stop.key === SNAPSHOT_DEC07 || stop.key === SNAPSHOT_DEC18) return false;
    if (stop.key === SNAPSHOT_DEC23 || stop.key === SNAPSHOT_CURRENT) return true;
    return keysWithAgents.has(stop.key);
  });
}

export function snapshotKeys(stops: SnapshotStop[]): SnapshotKey[] {
  return stops.map((stop) => stop.key);
}

/** By Agent / Ponds tables have no dec07 or dec18 rows, so those milestones read Dec 23. */
export function tableSnapshotKey(key: SnapshotKey): SnapshotKey {
  if (key === SNAPSHOT_DEC07 || key === SNAPSHOT_DEC18) return SNAPSHOT_DEC23;
  return key;
}

export function teamByKey(rows: TeamRow[], key: SnapshotKey): TeamRow | undefined {
  return rows.find((r) => r.snapshot_key === key);
}

export function resolveTeamField(team: TeamRow[], key: SnapshotKey, field: keyof TeamRow): ResolvedNum {
  const row = teamByKey(team, key);
  const direct = asNum(row?.[field]);
  if (direct != null) return { value: direct, fallback: false };
  if (key === SNAPSHOT_CURRENT) {
    const locked = asNum(teamByKey(team, SNAPSHOT_DEC23)?.[field]);
    if (locked != null) return { value: locked, fallback: true };
  }
  return { value: null, fallback: false };
}

export function agentDisplayName(row: AgentRow): string {
  return (row.agents_full_name && row.agents_full_name.trim()) || row.sheet_name;
}

export function agentsForSnapshot(rows: AgentRow[], key: SnapshotKey): AgentRow[] {
  const exact = rows.filter((r) => r.snapshot_key === key);
  if (exact.length) return exact;
  if (key === SNAPSHOT_CURRENT || key === SNAPSHOT_DEC07 || key === SNAPSHOT_DEC18) {
    return rows.filter((r) => r.snapshot_key === SNAPSHOT_DEC23);
  }
  return [];
}

export function resolveAgentField(rows: AgentRow[], userId: number, key: SnapshotKey, field: keyof AgentRow): ResolvedNum {
  const row = rows.find((r) => r.fub_user_id === userId && r.snapshot_key === key);
  const direct = asNum(row?.[field]);
  if (direct != null) return { value: direct, fallback: false };
  if (key === SNAPSHOT_CURRENT) {
    const locked = asNum(rows.find((r) => r.fub_user_id === userId && r.snapshot_key === SNAPSHOT_DEC23)?.[field]);
    if (locked != null) return { value: locked, fallback: true };
  }
  return { value: null, fallback: false };
}

export function pondsForSnapshot(rows: PondRow[], key: SnapshotKey): PondRow[] {
  const exact = rows.filter((r) => r.snapshot_key === key);
  if (exact.length) return exact;
  if (key === SNAPSHOT_CURRENT || key === SNAPSHOT_DEC07 || key === SNAPSHOT_DEC18) {
    return rows.filter((r) => r.snapshot_key === SNAPSHOT_DEC23);
  }
  return [];
}

export function resolvePondField(rows: PondRow[], pondId: number, key: SnapshotKey, field: keyof PondRow): ResolvedNum {
  const row = rows.find((r) => r.pond_id === pondId && r.snapshot_key === key);
  const direct = asNum(row?.[field]);
  if (direct != null) return { value: direct, fallback: false };
  if (key === SNAPSHOT_CURRENT) {
    const locked = asNum(rows.find((r) => r.pond_id === pondId && r.snapshot_key === SNAPSHOT_DEC23)?.[field]);
    if (locked != null) return { value: locked, fallback: true };
  }
  return { value: null, fallback: false };
}

export function remainingForScope(tx: number | null, all: number | null, nonTx: number | null, scope: ScopeMode): number | null {
  switch (scope) {
    case "tx":
      return tx;
    case "all":
      if (all != null) return all;
      if (tx != null && nonTx != null) return tx + nonTx;
      return null;
    default: {
      const _n: never = scope;
      return _n;
    }
  }
}

export function uniqueAgents(rows: AgentRow[]): AgentRow[] {
  const map = new Map<number, AgentRow>();
  for (const row of rows) {
    const prev = map.get(row.fub_user_id);
    if (!prev || row.snapshot_key === SNAPSHOT_CURRENT) map.set(row.fub_user_id, row);
  }
  return [...map.values()].sort((a, b) => agentDisplayName(a).localeCompare(agentDisplayName(b)));
}

export function isActiveAgent(row: AgentRow): boolean {
  return (row.fub_status ?? "").toLowerCase() === "active";
}

export function polar(cx: number, cy: number, r: number, angleDeg: number): { x: number; y: number } {
  const a = ((angleDeg - 90) * Math.PI) / 180;
  return { x: cx + r * Math.cos(a), y: cy + r * Math.sin(a) };
}

/** 270° arc from 135° to 405° (standard aircraft gauge). */
export function gaugeArc(cx: number, cy: number, r: number, start = 135, sweep = 270): string {
  const s = polar(cx, cy, r, start);
  const e = polar(cx, cy, r, start + sweep);
  const large = sweep > 180 ? 1 : 0;
  return `M ${s.x} ${s.y} A ${r} ${r} 0 ${large} 1 ${e.x} ${e.y}`;
}

export function gaugePoint(cx: number, cy: number, r: number, t: number, start = 135, sweep = 270): { x: number; y: number } {
  const clamped = Math.max(0, Math.min(1, t));
  return polar(cx, cy, r, start + clamped * sweep);
}

export function snapshotIndex(key: SnapshotKey, keys: SnapshotKey[]): number {
  const i = keys.indexOf(key);
  return i < 0 ? 0 : i;
}

export function stepSnapshot(key: SnapshotKey, dir: -1 | 1, keys: SnapshotKey[]): SnapshotKey {
  if (!keys.length) return key;
  const i = snapshotIndex(key, keys);
  const next = Math.max(0, Math.min(keys.length - 1, i + dir));
  return keys[next] ?? key;
}

export function clampSnapshot(key: SnapshotKey, keys: SnapshotKey[]): SnapshotKey {
  if (keys.includes(key)) return key;
  if (keys.includes(SNAPSHOT_CURRENT)) return SNAPSHOT_CURRENT;
  if (keys.includes(SNAPSHOT_DEC23)) return SNAPSHOT_DEC23;
  return keys[keys.length - 1] ?? SNAPSHOT_CURRENT;
}

export function breakdownNum(row: BreakdownRow, field: "value" | "dec07_value" | "dec23_value" | "pct_of_total" | "pct_of_base"): number | null {
  return asNum(row[field]);
}

export function sectionLabel(section: string): string {
  switch (section) {
    case "actionable_funnel":
      return "Actionable funnel";
    case "tx_chunking":
      return "TX remaining chunks";
    case "sweep_outcome":
      return "Dec 18–22 sweep outcome";
    case "broad_24438_waterfall":
      return "24,438 hygiene waterfall";
    case "broad_24438_cuts":
      return "24,438 cuts";
    case "county_address_pulls_dec2026":
      return "County Address Pulls (Dec 2026)";
    case "skyslope_client_contacts_audit_dec2026":
      return "SkySlope All-Time Client Contacts & FUB Audit";
    case "har_buyers_verification_dec2026":
      return "All-Time HAR Buyers Verification & FUB Handoff";
    default:
      return section.replace(/_/g, " ");
  }
}

export function breakdownPct(row: BreakdownRow): number | null {
  return breakdownNum(row, "pct_of_base") ?? breakdownNum(row, "pct_of_total");
}

export type WaterfallTone = "start" | "subtotal" | "final" | "deduct" | "";

export function waterfallTone(row: BreakdownRow): WaterfallTone {
  const value = breakdownNum(row, "value") ?? breakdownNum(row, "dec23_value");
  if ((value ?? 0) < 0) return "deduct";
  if (/^Starting Broad Count/i.test(row.label)) return "start";
  if (/^Subtotal/i.test(row.label)) return "subtotal";
  if (/Strict Actionable|Genuinely Remaining Actionable/i.test(row.label)) return "final";
  return "";
}

export function isTelemetryTab(tab: StaffTable): tab is "PONDS" | "AGENTS" {
  switch (tab) {
    case "PONDS":
    case "AGENTS":
      return true;
    case "RECON":
    case "DEFINITIONS":
      return false;
    default: {
      const _n: never = tab;
      return _n;
    }
  }
}

export function asPlanStatus(status: string): PlanStatus {
  switch (status) {
    case "done":
    case "in_progress":
    case "up_next":
    case "planned":
      return status;
    default:
      return "planned";
  }
}

export function planStatusLabel(row: PlanRow): string {
  if (row.status_label.trim()) return row.status_label;
  const status = asPlanStatus(row.status);
  switch (status) {
    case "done":
      return "Completed";
    case "in_progress":
      return "In Progress";
    case "up_next":
      return "Up Next";
    case "planned":
      return "Planned";
    default: {
      const _n: never = status;
      return _n;
    }
  }
}

const COUNTY_URL_RE = /https?:\/\/[^\s)]+/gi;
const COUNTY_SHEET_RE = /(?:docs|drive)\.google\.com\/[^\s)]+/gi;
const COUNTY_LEAD_FUB_RE = /\bFUB\s*\d{5,}\b/gi;

/** Strip sheet URLs and lead-level FUB ids from county-pull notes before render. */
export function sanitizeCountyNotes(notes: string | null | undefined): string | null {
  if (notes == null) return null;
  const cleaned = notes
    .replace(COUNTY_URL_RE, "")
    .replace(COUNTY_SHEET_RE, "")
    .replace(COUNTY_LEAD_FUB_RE, "")
    .replace(/\s{2,}/g, " ")
    .replace(/\s+([,.;:])/g, "$1")
    .trim();
  return cleaned || null;
}

export function countyPullNum(value: unknown): number {
  return asNum(value) ?? 0;
}

export function emptyCountyTotals(): CountyPullTotals {
  return {
    agents: 0,
    eligible: 0,
    searched: 0,
    high_confidence: 0,
    ambiguous: 0,
    unsearchable: 0,
    no_match: 0,
    loaded_in_fub: 0,
    awaiting_approval: 0,
  };
}

export function sumCountyPulls(rows: CountyPullRow[]): CountyPullTotals {
  return rows.reduce<CountyPullTotals>((acc, row) => ({
    agents: acc.agents + 1,
    eligible: acc.eligible + countyPullNum(row.eligible_good_email),
    searched: acc.searched + countyPullNum(row.searched),
    high_confidence: acc.high_confidence + countyPullNum(row.high_confidence),
    ambiguous: acc.ambiguous + countyPullNum(row.ambiguous),
    unsearchable: acc.unsearchable + countyPullNum(row.unsearchable),
    no_match: acc.no_match + countyPullNum(row.no_match),
    loaded_in_fub: acc.loaded_in_fub + countyPullNum(row.loaded_in_fub),
    awaiting_approval: acc.awaiting_approval + countyPullNum(row.awaiting_approval),
  }), emptyCountyTotals());
}

export function countyPullsForScope(rows: CountyPullRow[], scope: CountyPullScope): CountyPullRow[] {
  return rows.filter((row) => row.scope === scope);
}

export function countyStatusBucket(row: CountyPullRow): CountyPullStatusFilter {
  const status = (row.status ?? "").trim().toLowerCase();
  if (status.includes("awaiting") || countyPullNum(row.awaiting_approval) > 0) return "awaiting";
  if (status.includes("zero eligible") || status.includes("0 eligible")) return "zero";
  if (status.includes("skip")) return "skipped";
  if (status.includes("complete")) return "complete";
  return "all";
}

export function matchesCountyStatusFilter(row: CountyPullRow, filter: CountyPullStatusFilter): boolean {
  switch (filter) {
    case "all":
      return true;
    case "complete":
      return (row.status ?? "").toLowerCase().includes("complete");
    case "awaiting":
      return countyStatusBucket(row) === "awaiting";
    case "skipped":
      return (row.status ?? "").toLowerCase().includes("skip") && countyStatusBucket(row) !== "zero";
    case "zero":
      return countyStatusBucket(row) === "zero";
    default: {
      const _n: never = filter;
      return _n;
    }
  }
}

export function countyPullForAgent(rows: CountyPullRow[], fubUserId: number | null | undefined): CountyPullRow | null {
  if (fubUserId == null) return rows[0] ?? null;
  return rows.find((row) => row.fub_user_id === fubUserId) ?? null;
}

export const SKYSLOPE_CLIENT_CONTACTS_AUDIT_SECTION = "skyslope_client_contacts_audit_dec2026";

export const SKYSLOPE_AUDIT_GROUPS = [
  "scope",
  "fub_overall",
  "not_in_fub_by_role",
  "closed_buyers",
  "closed_buyers_addresses",
  "phases_completed",
] as const;
export type SkySlopeAuditGroup = (typeof SKYSLOPE_AUDIT_GROUPS)[number];

export type SkySlopeEmailSplit = { withEmail: number; withoutEmail: number };

export type SkySlopeAuditModel = {
  rows: BreakdownRow[];
  scope: BreakdownRow[];
  fubOverall: BreakdownRow[];
  notInFubByRole: BreakdownRow[];
  closedBuyers: BreakdownRow[];
  closedBuyerAddresses: BreakdownRow[];
  phasesCompleted: BreakdownRow[];
  contactRows: number | null;
  matchedInFub: number | null;
  notInFub: number | null;
  notInFubWithValidEmail: number | null;
  closedBuyerRows: number | null;
  blyClosedBuyersMatched: number | null;
};

const EMAIL_SPLIT_RE = /(\d[\d,]*)\s+with valid email\s*[·•\-–]\s*(\d[\d,]*)\s+without valid email/i;

function parseCountToken(raw: string): number | null {
  const n = Number(raw.replace(/,/g, ""));
  return Number.isFinite(n) ? n : null;
}

export function isSkySlopeAuditGroup(value: string | null | undefined): value is SkySlopeAuditGroup {
  return (SKYSLOPE_AUDIT_GROUPS as readonly string[]).includes(value ?? "");
}

export function skyslopeAuditRows(breakdown: BreakdownRow[]): BreakdownRow[] {
  return breakdown
    .filter((row) => row.section === SKYSLOPE_CLIENT_CONTACTS_AUDIT_SECTION)
    .slice()
    .sort((a, b) => a.sort_order - b.sort_order || a.id - b.id);
}

export function skyslopeAuditGroup(rows: BreakdownRow[], group: SkySlopeAuditGroup): BreakdownRow[] {
  return rows.filter((row) => row.segment_group === group);
}

export function findSkySlopeAuditRow(rows: BreakdownRow[], label: string): BreakdownRow | null {
  const needle = label.trim().toLowerCase();
  return rows.find((row) => row.label.trim().toLowerCase() === needle) ?? null;
}

export function skySlopeAuditValue(rows: BreakdownRow[], label: string): number | null {
  const row = findSkySlopeAuditRow(rows, label);
  return row ? breakdownNum(row, "value") : null;
}

export function parseNotInFubEmailSplit(notes: string | null | undefined): SkySlopeEmailSplit | null {
  if (!notes) return null;
  const match = sanitizeCountyNotes(notes)?.match(EMAIL_SPLIT_RE);
  if (!match) return null;
  const withEmail = parseCountToken(match[1]);
  const withoutEmail = parseCountToken(match[2]);
  if (withEmail == null || withoutEmail == null) return null;
  return { withEmail, withoutEmail };
}

export function sumNotInFubValidEmail(rows: BreakdownRow[]): number | null {
  let total = 0;
  let seen = false;
  for (const row of rows) {
    const split = parseNotInFubEmailSplit(row.notes);
    if (!split) continue;
    seen = true;
    total += split.withEmail;
  }
  return seen ? total : null;
}

export function skySlopeAuditNotes(notes: string | null | undefined): string | null {
  return sanitizeCountyNotes(notes);
}

export function isSellerRepOnlyBuyerRow(row: BreakdownRow): boolean {
  return /seller\s*rep/i.test(row.label);
}

export function isBlyClosedBuyerMatchedRow(row: BreakdownRow): boolean {
  return /bly/i.test(row.label) && /matched/i.test(row.label) && !/not in fub/i.test(row.label);
}

export function isAddressProportionRow(row: BreakdownRow): boolean {
  return !/mailing address/i.test(row.label);
}

export function skyslopeAuditModel(breakdown: BreakdownRow[]): SkySlopeAuditModel | null {
  const rows = skyslopeAuditRows(breakdown);
  if (!rows.length) return null;
  const scope = skyslopeAuditGroup(rows, "scope");
  const fubOverall = skyslopeAuditGroup(rows, "fub_overall");
  const notInFubByRole = skyslopeAuditGroup(rows, "not_in_fub_by_role");
  const closedBuyers = skyslopeAuditGroup(rows, "closed_buyers");
  const closedBuyerAddresses = skyslopeAuditGroup(rows, "closed_buyers_addresses");
  const phasesCompleted = skyslopeAuditGroup(rows, "phases_completed");
  const matchedBly = closedBuyers.find(isBlyClosedBuyerMatchedRow) ?? null;
  return {
    rows,
    scope,
    fubOverall,
    notInFubByRole,
    closedBuyers,
    closedBuyerAddresses,
    phasesCompleted,
    contactRows: skySlopeAuditValue(scope, "All Client Contact Rows"),
    matchedInFub: skySlopeAuditValue(fubOverall, "Matched in FUB"),
    notInFub: skySlopeAuditValue(fubOverall, "Not in FUB"),
    notInFubWithValidEmail: sumNotInFubValidEmail(notInFubByRole),
    closedBuyerRows: skySlopeAuditValue(scope, "Closed Buyers Rows"),
    blyClosedBuyersMatched: matchedBly ? breakdownNum(matchedBly, "value") : null,
  };
}

export const HAR_BUYERS_VERIFICATION_SECTION = "har_buyers_verification_dec2026";

export const HAR_BUYERS_GROUPS = [
  "har_scope",
  "ownership_status",
  "fub_handoff",
  "missing_by_county",
] as const;
export type HarBuyersGroup = (typeof HAR_BUYERS_GROUPS)[number];

export type HarBuyersModel = {
  rows: BreakdownRow[];
  scope: BreakdownRow[];
  ownershipStatus: BreakdownRow[];
  fubHandoff: BreakdownRow[];
  missingByCounty: BreakdownRow[];
  verified: number | null;
  stillOwn: number | null;
  stillOwnPct: number | null;
  fubUpdatesQueued: number | null;
  missingFromFub: number | null;
};

export function harBuyersRows(breakdown: BreakdownRow[]): BreakdownRow[] {
  return breakdown
    .filter((row) => row.section === HAR_BUYERS_VERIFICATION_SECTION)
    .slice()
    .sort((a, b) => a.sort_order - b.sort_order || a.id - b.id);
}

export function harBuyersGroup(rows: BreakdownRow[], group: HarBuyersGroup): BreakdownRow[] {
  return rows.filter((row) => row.segment_group === group);
}

export function findHarBuyersRow(rows: BreakdownRow[], label: string): BreakdownRow | null {
  const needle = label.trim().toLowerCase();
  return rows.find((row) => row.label.trim().toLowerCase() === needle) ?? null;
}

export function harBuyersValue(rows: BreakdownRow[], label: string): number | null {
  const row = findHarBuyersRow(rows, label);
  return row ? breakdownNum(row, "value") : null;
}

export function harBuyersPct(rows: BreakdownRow[], label: string): number | null {
  const row = findHarBuyersRow(rows, label);
  return row ? breakdownNum(row, "pct_of_total") : null;
}

export function harBuyersNotes(notes: string | null | undefined): string | null {
  return sanitizeCountyNotes(notes);
}

export function harBuyersModel(breakdown: BreakdownRow[]): HarBuyersModel | null {
  const rows = harBuyersRows(breakdown);
  if (!rows.length) return null;
  const scope = harBuyersGroup(rows, "har_scope");
  const ownershipStatus = harBuyersGroup(rows, "ownership_status");
  const fubHandoff = harBuyersGroup(rows, "fub_handoff");
  const missingByCounty = harBuyersGroup(rows, "missing_by_county");
  return {
    rows,
    scope,
    ownershipStatus,
    fubHandoff,
    missingByCounty,
    verified: harBuyersValue(scope, "All-Time HAR Buyers Verified"),
    stillOwn: harBuyersValue(scope, "Still Own Property (Active Homeowners)"),
    stillOwnPct: harBuyersPct(scope, "Still Own Property (Active Homeowners)"),
    fubUpdatesQueued: harBuyersValue(fubHandoff, "Existing FUB Active Homeowners (Updates Queued)"),
    missingFromFub: harBuyersValue(fubHandoff, "Missing from FUB (Fresh RPR Valuation Pass)"),
  };
}

export function planSummary(rows: PlanRow[]): { completed: number; total: number; current: PlanRow | null } {
  const ordered = rows.slice().sort((a, b) => a.sort_order - b.sort_order);
  const completed = ordered.filter((r) => asPlanStatus(r.status) === "done").length;
  const current = ordered.find((r) => asPlanStatus(r.status) === "in_progress")
    ?? ordered.find((r) => asPlanStatus(r.status) === "up_next")
    ?? null;
  return { completed, total: ordered.length, current };
}

export type FullDbMetric = {
  id: "ylopo_link" | "good_email" | "full_address" | "seller_report_fub";
  label: string;
  value: number | null;
  total: number | null;
  baseline: number | null;
  targetPct: number;
  targetCount: number | null;
  targetCaption: string;
};

export function fullDatabaseMetrics(args: {
  ylopo: number | null;
  email: number | null;
  address: number | null;
  sellerAlert: number | null;
  total: number | null;
  baseYlopo: number | null;
  baseEmail: number | null;
  baseAddress: number | null;
  baseSellerAlert: number | null;
}): FullDbMetric[] {
  const target = (id: DbRecon2027TargetId) => ({
    targetPct: DB_RECON_2027_TARGETS[id],
    targetCount: stretchTargetCountFor(id, args.total),
    targetCaption: stretchTargetCaption(id),
  });
  return [
    { id: "ylopo_link", label: "Has Ylopo Link", value: args.ylopo, total: args.total, baseline: args.baseYlopo, ...target("ylopo_link") },
    { id: "good_email", label: "Good Email", value: args.email, total: args.total, baseline: args.baseEmail, ...target("good_email") },
    { id: "full_address", label: "Full Address", value: args.address, total: args.total, baseline: args.baseAddress, ...target("full_address") },
    { id: "seller_report_fub", label: "Ylopo Seller Alert Link", value: args.sellerAlert, total: args.total, baseline: args.baseSellerAlert, ...target("seller_report_fub") },
  ];
}
