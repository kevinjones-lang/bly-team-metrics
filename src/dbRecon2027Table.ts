/** Spreadsheet-style telemetry columns, presets, and filters for staff PONDS and AGENTS tables. */

import { asNum, type ScopeMode, type TierId } from "./dbRecon2027Model";

export type TelemetryKind = "AGENTS" | "PONDS";
export type ColumnPreset = "default" | "gaps" | "ylopo" | "all";
export type NumericOp = ">=" | "<=";
export type ColumnKind = "text" | "num" | "id";

export type SharedNumericField =
  | "total_contacts"
  | "good_email_have"
  | "good_email_missing"
  | "full_address_have"
  | "full_address_missing"
  | "ylopo_link_have"
  | "ylopo_link_missing"
  | "seller_report_have"
  | "seller_report_missing"
  | "effective_seller_alert_have"
  | "effective_seller_alert_missing"
  | "actionable"
  | "remaining_excl_unsynced"
  | "remaining_has_ylopo_link"
  | "remaining_needs_ylopo_add"
  | "remaining_tx"
  | "remaining_non_tx"
  | "tx_remaining_delta_vs_dec23";

export type TelemetryColId =
  | "name"
  | "remaining"
  | "tier"
  | "fub_status"
  | "fub_role"
  | "fub_user_id"
  | "pond_owner"
  | "pond_id"
  | SharedNumericField;

export type NumericField = SharedNumericField | "remaining";

export type TelemetryCol = {
  id: TelemetryColId;
  label: string;
  kind: ColumnKind;
  agentsOnly?: boolean;
  pondsOnly?: boolean;
};

export type NumericFilter = {
  field: NumericField;
  op: NumericOp;
  value: number;
};

export type QuickChipId = "tx" | "hasYlopo" | "needsYlopo" | "missingEmail" | "missingAddr";

export type TelemetryRow = {
  id: string;
  name: string;
  tier: TierId | null;
  fub_status: string | null;
  fub_role: string | null;
  fub_user_id: number | null;
  pond_owner: string | null;
  pond_id: number | null;
  remaining: number | null;
} & Record<SharedNumericField, number | null>;

export const SHARED_NUMERIC_FIELDS: SharedNumericField[] = [
  "total_contacts",
  "good_email_have",
  "good_email_missing",
  "full_address_have",
  "full_address_missing",
  "ylopo_link_have",
  "ylopo_link_missing",
  "seller_report_have",
  "seller_report_missing",
  "effective_seller_alert_have",
  "effective_seller_alert_missing",
  "actionable",
  "remaining_excl_unsynced",
  "remaining_has_ylopo_link",
  "remaining_needs_ylopo_add",
  "remaining_tx",
  "remaining_non_tx",
  "tx_remaining_delta_vs_dec23",
];

export const NUMERIC_FILTER_FIELDS: { id: NumericField; label: string }[] = [
  { id: "remaining_tx", label: "TX remaining" },
  { id: "remaining", label: "Remaining (scope)" },
  { id: "good_email_missing", label: "Missing email" },
  { id: "full_address_missing", label: "Missing address" },
  { id: "remaining_has_ylopo_link", label: "Has Ylopo (remaining)" },
  { id: "remaining_needs_ylopo_add", label: "Needs Ylopo add" },
  { id: "total_contacts", label: "Total contacts" },
  { id: "effective_seller_alert_have", label: "Effective seller alerts" },
  { id: "remaining_non_tx", label: "Non-TX remaining" },
  { id: "remaining_excl_unsynced", label: "Remaining excl. unsynced" },
  { id: "actionable", label: "Actionable" },
  { id: "good_email_have", label: "Good email have" },
  { id: "full_address_have", label: "Full address have" },
  { id: "ylopo_link_have", label: "Ylopo link have" },
  { id: "ylopo_link_missing", label: "Ylopo link missing" },
  { id: "seller_report_have", label: "Seller report have" },
  { id: "seller_report_missing", label: "Seller report missing" },
  { id: "effective_seller_alert_missing", label: "Seller alert missing" },
  { id: "tx_remaining_delta_vs_dec23", label: "TX delta vs Dec 23" },
];

export const QUICK_CHIPS: { id: QuickChipId; label: string; field: NumericField }[] = [
  { id: "tx", label: "TX > 0", field: "remaining_tx" },
  { id: "hasYlopo", label: "Ready (Has Ylopo) > 0", field: "remaining_has_ylopo_link" },
  { id: "needsYlopo", label: "Needs Ylopo > 0", field: "remaining_needs_ylopo_add" },
  { id: "missingEmail", label: "Missing Email > 0", field: "good_email_missing" },
  { id: "missingAddr", label: "Missing Addr > 0", field: "full_address_missing" },
];

export const COLUMN_PRESETS: { id: ColumnPreset; label: string }[] = [
  { id: "default", label: "Default" },
  { id: "gaps", label: "Missing Gaps" },
  { id: "ylopo", label: "Actionable / Ylopo" },
  { id: "all", label: "All Columns" },
];

const SHARED_COLS: TelemetryCol[] = [
  { id: "total_contacts", label: "Contacts", kind: "num" },
  { id: "good_email_have", label: "Email have", kind: "num" },
  { id: "good_email_missing", label: "Email missing", kind: "num" },
  { id: "full_address_have", label: "Address have", kind: "num" },
  { id: "full_address_missing", label: "Address missing", kind: "num" },
  { id: "ylopo_link_have", label: "Ylopo have", kind: "num" },
  { id: "ylopo_link_missing", label: "Ylopo missing", kind: "num" },
  { id: "seller_report_have", label: "Seller report have", kind: "num" },
  { id: "seller_report_missing", label: "Seller report missing", kind: "num" },
  { id: "effective_seller_alert_have", label: "Alerts have", kind: "num" },
  { id: "effective_seller_alert_missing", label: "Alerts missing", kind: "num" },
  { id: "actionable", label: "Actionable", kind: "num" },
  { id: "remaining_excl_unsynced", label: "Remaining excl. unsynced", kind: "num" },
  { id: "remaining_has_ylopo_link", label: "Has link", kind: "num" },
  { id: "remaining_needs_ylopo_add", label: "Needs add", kind: "num" },
  { id: "remaining_tx", label: "TX remaining", kind: "num" },
  { id: "remaining_non_tx", label: "Non-TX remaining", kind: "num" },
  { id: "tx_remaining_delta_vs_dec23", label: "TX Δ vs Dec 23", kind: "num" },
];

export function telemetryColumns(kind: TelemetryKind, scope: ScopeMode): TelemetryCol[] {
  const remainingLabel = scope === "tx" ? "TX left" : "All left";
  const name: TelemetryCol = { id: "name", label: kind === "PONDS" ? "Pond" : "Agent", kind: "text" };
  const remaining: TelemetryCol = { id: "remaining", label: remainingLabel, kind: "num" };
  const tier: TelemetryCol = { id: "tier", label: "Tier", kind: "text" };
  switch (kind) {
    case "AGENTS":
      return [
        name,
        remaining,
        tier,
        { id: "fub_status", label: "Status", kind: "text", agentsOnly: true },
        { id: "fub_role", label: "Role", kind: "text", agentsOnly: true },
        { id: "fub_user_id", label: "FUB user id", kind: "id", agentsOnly: true },
        ...SHARED_COLS,
      ];
    case "PONDS":
      return [
        name,
        remaining,
        tier,
        { id: "pond_owner", label: "Pond owner", kind: "text", pondsOnly: true },
        { id: "pond_id", label: "Pond id", kind: "id", pondsOnly: true },
        ...SHARED_COLS,
      ];
    default: {
      const _n: never = kind;
      return _n;
    }
  }
}

export function presetColumns(kind: TelemetryKind, preset: ColumnPreset): TelemetryColId[] {
  switch (preset) {
    case "default":
      return ["name", "total_contacts", "good_email_have", "full_address_have", "ylopo_link_have", "effective_seller_alert_have", "remaining", "remaining_has_ylopo_link", "remaining_needs_ylopo_add"];
    case "gaps":
      return ["name", "good_email_missing", "full_address_missing", "ylopo_link_missing", "seller_report_missing", "effective_seller_alert_missing"];
    case "ylopo":
      return ["name", "actionable", "remaining_tx", "remaining_non_tx", "remaining_excl_unsynced", "remaining_has_ylopo_link", "remaining_needs_ylopo_add", "effective_seller_alert_have"];
    case "all":
      return telemetryColumns(kind, "tx").map((c) => c.id);
    default: {
      const _n: never = preset;
      return _n;
    }
  }
}

export function columnMeta(kind: TelemetryKind, scope: ScopeMode, id: TelemetryColId): TelemetryCol | undefined {
  return telemetryColumns(kind, scope).find((c) => c.id === id);
}

export function rowText(row: TelemetryRow, id: TelemetryColId): string {
  switch (id) {
    case "name":
      return row.name;
    case "tier":
      return row.tier ?? "";
    case "fub_status":
      return row.fub_status ?? "";
    case "fub_role":
      return row.fub_role ?? "";
    case "pond_owner":
      return row.pond_owner ?? "";
    case "fub_user_id":
      return row.fub_user_id == null ? "" : String(row.fub_user_id);
    case "pond_id":
      return row.pond_id == null ? "" : String(row.pond_id);
    case "remaining":
    case "total_contacts":
    case "good_email_have":
    case "good_email_missing":
    case "full_address_have":
    case "full_address_missing":
    case "ylopo_link_have":
    case "ylopo_link_missing":
    case "seller_report_have":
    case "seller_report_missing":
    case "effective_seller_alert_have":
    case "effective_seller_alert_missing":
    case "actionable":
    case "remaining_excl_unsynced":
    case "remaining_has_ylopo_link":
    case "remaining_needs_ylopo_add":
    case "remaining_tx":
    case "remaining_non_tx":
    case "tx_remaining_delta_vs_dec23":
      return "";
    default: {
      const _n: never = id;
      return _n;
    }
  }
}

export function rowNumber(row: TelemetryRow, id: TelemetryColId | NumericField): number | null {
  switch (id) {
    case "name":
    case "tier":
    case "fub_status":
    case "fub_role":
    case "pond_owner":
      return null;
    case "fub_user_id":
      return row.fub_user_id;
    case "pond_id":
      return row.pond_id;
    case "remaining":
      return row.remaining;
    case "total_contacts":
    case "good_email_have":
    case "good_email_missing":
    case "full_address_have":
    case "full_address_missing":
    case "ylopo_link_have":
    case "ylopo_link_missing":
    case "seller_report_have":
    case "seller_report_missing":
    case "effective_seller_alert_have":
    case "effective_seller_alert_missing":
    case "actionable":
    case "remaining_excl_unsynced":
    case "remaining_has_ylopo_link":
    case "remaining_needs_ylopo_add":
    case "remaining_tx":
    case "remaining_non_tx":
    case "tx_remaining_delta_vs_dec23":
      return row[id];
    default: {
      const _n: never = id;
      return _n;
    }
  }
}

export function compareTelemetry(a: TelemetryRow, b: TelemetryRow, key: string, dir: 1 | -1): number {
  const col = key as TelemetryColId;
  const metaKind: ColumnKind | null =
    col === "name" || col === "tier" || col === "fub_status" || col === "fub_role" || col === "pond_owner" ? "text"
      : col === "fub_user_id" || col === "pond_id" ? "id"
        : "num";
  if (metaKind === "text") return rowText(a, col).localeCompare(rowText(b, col)) * dir;
  const an = rowNumber(a, col);
  const bn = rowNumber(b, col);
  if (an == null && bn == null) return 0;
  if (an == null) return 1;
  if (bn == null) return -1;
  return (an - bn) * dir;
}

export function matchesNumeric(row: TelemetryRow, filter: NumericFilter): boolean {
  const n = rowNumber(row, filter.field);
  if (n == null) return false;
  switch (filter.op) {
    case ">=":
      return n >= filter.value;
    case "<=":
      return n <= filter.value;
    default: {
      const _n: never = filter.op;
      return _n;
    }
  }
}

export function chipFilter(id: QuickChipId): NumericFilter {
  const chip = QUICK_CHIPS.find((c) => c.id === id);
  return { field: chip?.field ?? "remaining_tx", op: ">=", value: 1 };
}

export function sumColumn(rows: TelemetryRow[], id: TelemetryColId): number | null {
  const meta = id === "name" || id === "tier" || id === "fub_status" || id === "fub_role" || id === "pond_owner" || id === "fub_user_id" || id === "pond_id";
  if (meta) return null;
  let sum = 0;
  let seen = false;
  for (const row of rows) {
    const n = rowNumber(row, id);
    if (n == null) continue;
    sum += n;
    seen = true;
  }
  return seen ? sum : null;
}

export function distinctText(values: Array<string | null | undefined>): string[] {
  return [...new Set(values.map((v) => (v ?? "").trim()).filter(Boolean))].sort((a, b) => a.localeCompare(b));
}

export function statusOptions(fromData: string[]): string[] {
  const extras = fromData.filter((v) => v !== "Active" && v !== "Inactive");
  return ["Active", "Inactive", ...extras];
}

export function parseThreshold(raw: string): number | null {
  const n = asNum(raw.trim());
  return n;
}

export function upsertNumericFilter(list: NumericFilter[], next: NumericFilter): NumericFilter[] {
  return [...list.filter((f) => !(f.field === next.field && f.op === next.op)), next];
}

export function filterSignature(parts: {
  query: string;
  status: string;
  role: string;
  owner: string;
  tier: TierId | null;
  numeric: NumericFilter[];
  chips: QuickChipId[];
}): number {
  return (
    (parts.query.trim() ? 1 : 0) +
    (parts.status ? 1 : 0) +
    (parts.role ? 1 : 0) +
    (parts.owner ? 1 : 0) +
    (parts.tier ? 1 : 0) +
    parts.numeric.length +
    parts.chips.length
  );
}
