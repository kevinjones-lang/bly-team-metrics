import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties, type KeyboardEvent } from "react";
import { supabase } from "./sb";
import "./dbRecon2027.css";
import {
  AGENT_SNAPSHOTS,
  SNAPSHOTS,
  TIERS,
  agentDisplayName,
  agentsForSnapshot,
  asNum,
  assetUrl,
  breakdownNum,
  breakdownPct,
  clampAgentSnapshot,
  contactsToMissionReady,
  contactsToNextTier,
  deltaOf,
  deltaPct,
  fmtCount,
  fmtDelta,
  fmtMoney,
  fmtPct,
  gaugeArc,
  gaugePoint,
  isActiveAgent,
  isTelemetryTab,
  pctOf,
  pondsForSnapshot,
  readinessPct,
  remainingForScope,
  resolveAgentField,
  resolvePondField,
  resolveTeamField,
  sectionLabel,
  stepSnapshot,
  teamByKey,
  tierFrom,
  tierMeta,
  uniqueAgents,
  waterfallTone,
  type AgentRow,
  type BreakdownRow,
  type DefinitionRow,
  type DeltaMode,
  type LeadershipTable,
  type PondRow,
  type ReconFixture,
  type ReconMode,
  type ScopeMode,
  type SnapshotKey,
  type SpendRow,
  type TeamRow,
  type TierId,
} from "./dbRecon2027Model";
import {
  COLUMN_PRESETS,
  NUMERIC_FILTER_FIELDS,
  QUICK_CHIPS,
  SHARED_NUMERIC_FIELDS,
  chipFilter,
  columnMeta,
  compareTelemetry,
  distinctText,
  filterSignature,
  matchesNumeric,
  parseThreshold,
  presetColumns,
  rowNumber,
  rowText,
  statusOptions,
  sumColumn,
  telemetryColumns,
  upsertNumericFilter,
  type ColumnPreset,
  type NumericField,
  type NumericFilter,
  type NumericOp,
  type QuickChipId,
  type TelemetryColId,
  type TelemetryKind,
  type TelemetryRow,
} from "./dbRecon2027Table";

type LoadState = "loading" | "ready" | "error";

function Crest() {
  const [src, setSrc] = useState(assetUrl("mission-crest.svg"));
  return (
    <img
      className="recon-crest"
      src={src}
      alt=""
      width={36}
      height={36}
      onError={() => setSrc(assetUrl("mission-crest.png"))}
    />
  );
}

function Gauge(props: {
  label: string;
  value: number | null;
  max: number | null;
  display: string;
  sub?: string;
  delta?: string | null;
  deltaNeg?: boolean;
  hero?: boolean;
  parked?: boolean;
  ghost?: number | null;
  accent?: string;
  tip?: string;
  na?: boolean;
}) {
  const size = 200;
  const cx = 100;
  const cy = 100;
  const r = 74;
  const t = props.parked || props.value == null || props.max == null || props.max === 0 ? 0 : props.value / props.max;
  const needle = gaugePoint(cx, cy, 58, props.parked ? 0 : t);
  const ghostT = props.ghost != null && props.max ? props.ghost / props.max : null;
  const ghost = ghostT != null ? gaugePoint(cx, cy, r, ghostT) : null;
  const tipStart = gaugePoint(cx, cy, r, 0.86);
  return (
    <div className={"ck-gauge" + (props.hero ? " hero" : "")}>
      <div className="ck-placard" style={{ textAlign: "center", marginBottom: 4 }}>{props.label}</div>
      <svg viewBox="0 0 200 200" width={size} height={size} role="img" aria-label={props.label}>
        <circle cx={cx} cy={cy} r={92} fill="#0D1016" stroke="#2A3140" strokeWidth="2" />
        <path d={gaugeArc(cx, cy, r)} fill="none" stroke="#2A3140" strokeWidth="12" strokeLinecap="round" />
        <path d={gaugeArc(cx, cy, r, 135, 270 * Math.max(0, Math.min(1, props.parked ? 0 : t)))} fill="none" stroke={props.accent ?? "#2BBBAD"} strokeWidth="12" strokeLinecap="round" />
        {props.hero ? <path d={`M ${tipStart.x} ${tipStart.y} A ${r} ${r} 0 0 1 ${gaugePoint(cx, cy, r, 1).x} ${gaugePoint(cx, cy, r, 1).y}`} fill="none" stroke="#49A647" strokeWidth="12" strokeLinecap="round" /> : null}
        {ghost ? <circle cx={ghost.x} cy={ghost.y} r={4} fill="#E1BA62" stroke="#12151C" strokeWidth="1" /> : null}
        <line x1={cx} y1={cy} x2={needle.x} y2={needle.y} stroke="#E1BA62" strokeWidth="3" strokeLinecap="round" />
        <circle cx={cx} cy={cy} r={7} fill="#C0A062" />
      </svg>
      <div className="ck-odometer">
        {props.na ? <div className="ck-na">N/A (Ref)</div> : <div className="val ck-num">{props.display}</div>}
        {props.sub ? <div className="ck-placard">{props.sub}</div> : null}
        {props.delta ? <div className={"ck-delta" + (props.deltaNeg ? " neg" : "")}>{props.delta}</div> : null}
      </div>
    </div>
  );
}

function Switch(props: { label: string; on: boolean; onLabel: string; offLabel: string; onToggle: () => void }) {
  return (
    <button type="button" className="recon-switch" role="switch" aria-checked={props.on} aria-label={props.label} onClick={props.onToggle}>
      <span className="ck-placard">{props.label}</span>
      <span className="recon-bat" aria-hidden />
      <b>{props.on ? props.onLabel : props.offLabel}</b>
    </button>
  );
}

export default function DbReconciliation2027({ fixture }: { fixture?: ReconFixture }) {
  const [load, setLoad] = useState<LoadState>(fixture ? "ready" : "loading");
  const [error, setError] = useState<string | null>(null);
  const [isStaff, setIsStaff] = useState(fixture?.isStaff ?? false);
  const [team, setTeam] = useState<TeamRow[]>(fixture?.team ?? []);
  const [agents, setAgents] = useState<AgentRow[]>(fixture?.agents ?? []);
  const [ponds, setPonds] = useState<PondRow[]>(fixture?.ponds ?? []);
  const [spend, setSpend] = useState<SpendRow[]>(fixture?.spend ?? []);
  const [breakdown, setBreakdown] = useState<BreakdownRow[]>(fixture?.breakdown ?? []);
  const [definitions, setDefinitions] = useState<DefinitionRow[]>(fixture?.definitions ?? []);

  const [mode, setMode] = useState<ReconMode>("TEAM");
  const [snapshot, setSnapshot] = useState<SnapshotKey>("current");
  const [deltaMode, setDeltaMode] = useState<DeltaMode>("abs");
  const [scope, setScope] = useState<ScopeMode>("tx");
  const [gearsOn, setGearsOn] = useState(true);
  const [gearAngle, setGearAngle] = useState(0);
  const [agentId, setAgentId] = useState<number | null>(null);
  const [agentQuery, setAgentQuery] = useState("");
  const [tableKind, setTableKind] = useState<LeadershipTable>("PONDS");
  const [tableQuery, setTableQuery] = useState("");
  const [sortKey, setSortKey] = useState("remaining");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("desc");
  const [tierFilter, setTierFilter] = useState<TierId | null>(null);
  const [statusFilter, setStatusFilter] = useState("");
  const [roleFilter, setRoleFilter] = useState("");
  const [ownerFilter, setOwnerFilter] = useState("");
  const [numericFilters, setNumericFilters] = useState<NumericFilter[]>([]);
  const [quickChips, setQuickChips] = useState<QuickChipId[]>([]);
  const [numField, setNumField] = useState<NumericField>("remaining_tx");
  const [numOp, setNumOp] = useState<NumericOp>(">=");
  const [numValue, setNumValue] = useState("0");
  const [agentCols, setAgentCols] = useState<TelemetryColId[]>(() => presetColumns("AGENTS", "default"));
  const [pondCols, setPondCols] = useState<TelemetryColId[]>(() => presetColumns("PONDS", "default"));
  const [agentPreset, setAgentPreset] = useState<ColumnPreset | "custom">("default");
  const [pondPreset, setPondPreset] = useState<ColumnPreset | "custom">("default");
  const [columnsOpen, setColumnsOpen] = useState(false);
  const [defQuery, setDefQuery] = useState("");
  const reduceMotion = useRef(false);

  const bumpGears = useCallback((dir: 1 | -1 = 1) => {
    setGearAngle((a) => a + dir * 45);
  }, []);

  useEffect(() => {
    reduceMotion.current = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  }, []);

  useEffect(() => {
    if (fixture) {
      setIsStaff(fixture.isStaff);
      setTeam(fixture.team);
      setAgents(fixture.agents);
      setPonds(fixture.isStaff ? fixture.ponds : []);
      setSpend(fixture.isStaff ? fixture.spend : []);
      setBreakdown(fixture.isStaff ? fixture.breakdown : []);
      setDefinitions(fixture.isStaff ? (fixture.definitions ?? []) : []);
      setLoad("ready");
      return;
    }
    let cancel = false;
    (async () => {
      setLoad("loading");
      setError(null);
      let staff = false;
      try {
        const rpc = await supabase.rpc("is_staff");
        staff = !rpc.error && rpc.data === true;
      } catch {
        staff = false;
      }
      if (cancel) return;
      setIsStaff(staff);
      const teamQ = supabase.from("db_recon_2027_team").select("*").order("sort_order");
      const agentQ = supabase.from("db_recon_2027_agents").select("*");
      const [teamRes, agentRes] = await Promise.all([teamQ, agentQ]);
      if (cancel) return;
      if (teamRes.error || agentRes.error) {
        setError(teamRes.error?.message || agentRes.error?.message || "Could not load reconciliation telemetry.");
        setLoad("error");
        return;
      }
      setTeam((teamRes.data ?? []) as TeamRow[]);
      setAgents((agentRes.data ?? []) as AgentRow[]);
      if (staff) {
        const [pondRes, spendRes, breakRes, defRes] = await Promise.all([
          supabase.from("db_recon_2027_ponds").select("*"),
          supabase.from("db_recon_2027_spend").select("*").order("sort_order"),
          supabase.from("db_recon_2027_breakdown").select("*").order("sort_order"),
          supabase.from("db_recon_2027_definitions").select("id, term, plain_english, exact_rule, sort_order, source, updated_at").order("sort_order"),
        ]);
        if (cancel) return;
        if (pondRes.error || spendRes.error || breakRes.error || defRes.error) {
          setError(pondRes.error?.message || spendRes.error?.message || breakRes.error?.message || defRes.error?.message || "Could not load leadership telemetry.");
          setLoad("error");
          return;
        }
        setPonds((pondRes.data ?? []) as PondRow[]);
        setSpend((spendRes.data ?? []) as SpendRow[]);
        setBreakdown((breakRes.data ?? []) as BreakdownRow[]);
        setDefinitions((defRes.data ?? []) as DefinitionRow[]);
      } else {
        setPonds([]);
        setSpend([]);
        setBreakdown([]);
        setDefinitions([]);
      }
      setLoad("ready");
    })();
    return () => { cancel = true; };
  }, [fixture]);

  const roster = useMemo(() => uniqueAgents(agents), [agents]);
  useEffect(() => {
    if (!roster.length) { setAgentId(null); return; }
    setAgentId((cur) => (cur != null && roster.some((a) => a.fub_user_id === cur) ? cur : roster[0].fub_user_id));
  }, [roster]);

  const agentView = mode === "AGENT";
  const activeSnap = agentView ? clampAgentSnapshot(snapshot) : snapshot;
  const teamRow = teamByKey(team, activeSnap);
  const locked = teamRow?.is_locked ?? activeSnap !== "current";
  const live = activeSnap === "current";

  const selectedAgent = roster.find((a) => a.fub_user_id === agentId) ?? roster[0] ?? null;
  const filteredRoster = roster.filter((a) => agentDisplayName(a).toLowerCase().includes(agentQuery.trim().toLowerCase()) || a.sheet_name.toLowerCase().includes(agentQuery.trim().toLowerCase()));

  const grain = { ["--ck-grain" as string]: `url(${assetUrl("panel-grain.svg")})` } as CSSProperties;

  const changeSnap = (key: SnapshotKey) => {
    if (agentView && !AGENT_SNAPSHOTS.includes(key)) return;
    if (key === snapshot) return;
    const order = SNAPSHOTS.map((s) => s.key);
    bumpGears(order.indexOf(key) >= order.indexOf(snapshot) ? 1 : -1);
    setSnapshot(key);
  };

  const onKnobKey = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
      e.preventDefault();
      const next = stepSnapshot(activeSnap, e.key === "ArrowRight" ? 1 : -1, agentView);
      changeSnap(next);
    }
  };

  const changeMode = (next: ReconMode) => {
    if (next === mode) return;
    if (next === "LEADERSHIP" && !isStaff) return;
    bumpGears(1);
    setMode(next);
    if (next === "AGENT") setSnapshot((s) => clampAgentSnapshot(s));
  };

  if (load === "loading") {
    return (
      <div className="recon-cockpit" style={grain}>
        <div className="recon-status">Loading Database Reconciliation 2027 telemetry…</div>
      </div>
    );
  }
  if (load === "error") {
    return (
      <div className="recon-cockpit" style={grain}>
        <div className="recon-status recon-error">{error ?? "Telemetry unavailable."}</div>
      </div>
    );
  }

  const teamTotal = resolveTeamField(team, activeSnap, "total_contacts");
  const teamEmail = resolveTeamField(team, activeSnap, "good_email");
  const teamAddr = resolveTeamField(team, activeSnap, "full_address");
  const teamYlopo = resolveTeamField(team, activeSnap, "ylopo_link");
  const teamAlert = resolveTeamField(team, activeSnap, "effective_seller_alert");
  const teamRemTx = resolveTeamField(team, activeSnap, "remaining_actionable_tx");
  const teamRemAll = resolveTeamField(team, activeSnap, "remaining_actionable_all_states");
  const teamNonTx = resolveTeamField(team, activeSnap, "remaining_non_tx");
  const baseAlert = resolveTeamField(team, "dec07", "effective_seller_alert");
  const baseTotal = resolveTeamField(team, "dec07", "total_contacts");
  const baseEmail = resolveTeamField(team, "dec07", "good_email");
  const baseAddr = resolveTeamField(team, "dec07", "full_address");
  const baseYlopo = resolveTeamField(team, "dec07", "ylopo_link");
  const baseRemTx = resolveTeamField(team, "dec07", "remaining_actionable_tx");

  const agentField = (field: keyof AgentRow) => selectedAgent ? resolveAgentField(agents, selectedAgent.fub_user_id, activeSnap, field) : { value: null, fallback: false };
  const agentTotal = agentField("total_contacts");
  const agentEmail = agentField("good_email_have");
  const agentAddr = agentField("full_address_have");
  const agentYlopo = agentField("ylopo_link_have");
  const agentAlert = agentField("effective_seller_alert_have");
  const agentRemTx = agentField("remaining_tx");
  const agentRemAll = agentField("remaining_excl_unsynced");
  const agentNonTx = agentField("remaining_non_tx");
  const agentHasLink = agentField("remaining_has_ylopo_link");
  const agentNeedsAdd = agentField("remaining_needs_ylopo_add");
  const agentBaseAlert = selectedAgent ? resolveAgentField(agents, selectedAgent.fub_user_id, "dec23", "effective_seller_alert_have") : { value: null, fallback: false };
  const agentBaseTotal = selectedAgent ? resolveAgentField(agents, selectedAgent.fub_user_id, "dec23", "total_contacts") : { value: null, fallback: false };
  const agentBaseEmail = selectedAgent ? resolveAgentField(agents, selectedAgent.fub_user_id, "dec23", "good_email_have") : { value: null, fallback: false };
  const agentBaseAddr = selectedAgent ? resolveAgentField(agents, selectedAgent.fub_user_id, "dec23", "full_address_have") : { value: null, fallback: false };
  const agentBaseYlopo = selectedAgent ? resolveAgentField(agents, selectedAgent.fub_user_id, "dec23", "ylopo_link_have") : { value: null, fallback: false };
  const agentBaseRemTx = selectedAgent ? resolveAgentField(agents, selectedAgent.fub_user_id, "dec23", "remaining_tx") : { value: null, fallback: false };

  const usingAgent = mode === "AGENT";
  const total = usingAgent ? agentTotal : teamTotal;
  const email = usingAgent ? agentEmail : teamEmail;
  const addr = usingAgent ? agentAddr : teamAddr;
  const ylopo = usingAgent ? agentYlopo : teamYlopo;
  const alert = usingAgent ? agentAlert : teamAlert;
  const remTx = usingAgent ? agentRemTx : teamRemTx;
  const remAll = usingAgent ? agentRemAll : teamRemAll;
  const nonTx = usingAgent ? agentNonTx : teamNonTx;
  const remaining = remainingForScope(remTx.value, remAll.value, nonTx.value, scope);
  const baselineAlert = usingAgent ? agentBaseAlert : baseAlert;
  const baselineTotal = usingAgent ? agentBaseTotal : baseTotal;
  const baselineEmail = usingAgent ? agentBaseEmail : baseEmail;
  const baselineAddr = usingAgent ? agentBaseAddr : baseAddr;
  const baselineYlopo = usingAgent ? agentBaseYlopo : baseYlopo;
  const baselineRem = usingAgent ? agentBaseRemTx : baseRemTx;
  const vsLabel = usingAgent ? "vs Dec 23" : "vs Dec 7";

  const ready = readinessPct(alert.value, remTx.value);
  const tier = tierFrom(ready, remTx.value);
  const tierInfo = tierMeta(tier);
  const toReady = contactsToMissionReady(alert.value, remTx.value);
  const nextUnlock = contactsToNextTier(alert.value, remTx.value);

  const hasLink = usingAgent
    ? agentHasLink.value
    : (() => {
        const row = breakdown.find((b) => b.section === "tx_chunking" && /Has Ylopo Link/i.test(b.label));
        return row ? breakdownNum(row, "value") : null;
      })();
  const needsAdd = usingAgent
    ? agentNeedsAdd.value
    : (() => {
        const row = breakdown.find((b) => b.section === "tx_chunking" && /Needs Ylopo Add/i.test(b.label));
        return row ? breakdownNum(row, "value") : null;
      })();

  const showDelta = deltaMode === "delta";
  const alertDelta = deltaOf(alert.value, baselineAlert.value);
  const alertDeltaPct = deltaPct(alert.value, baselineAlert.value);
  const clearedPct = remTx.value != null && baselineRem.value ? ((baselineRem.value - remTx.value) / baselineRem.value) * 100 : null;

  const knobAngle = SNAPSHOTS.find((s) => s.key === activeSnap)?.angle ?? 135;
  const gearsLive = gearsOn && !reduceMotion.current;
  const driverRot = gearsLive || gearsOn ? gearAngle : 0;
  const followerRot = gearsOn ? -(4 / 3) * gearAngle : 0;

  const ylopoReadyPct = hasLink != null && remaining ? (hasLink / remaining) * 100 : pctOf(hasLink, remTx.value);
  const plaques = [
    { id: "10k", label: "10K+ Alerts", lit: (alert.value ?? 0) >= 10000 },
    { id: "80tx", label: "80%+ TX Queue Cleared", lit: (clearedPct ?? 0) >= 80 },
    { id: "90yl", label: "90%+ Ylopo-Ready", lit: (ylopoReadyPct ?? 0) >= 90 },
    { id: "95", label: "Mission Ready 95%", lit: (ready ?? 0) >= 95 || remTx.value === 0 },
    { id: "zero", label: "Zero TX Queue", lit: remTx.value === 0 },
  ];

  const fleet = TIERS.map((t) => {
    const members = roster.filter((a) => isActiveAgent(a)).filter((a) => {
      const al = resolveAgentField(agents, a.fub_user_id, "current", "effective_seller_alert_have").value;
      const rem = resolveAgentField(agents, a.fub_user_id, "current", "remaining_tx").value;
      return tierFrom(readinessPct(al, rem), rem) === t.id;
    });
    return { ...t, count: members.length, ids: members.map((m) => m.fub_user_id) };
  });

  const tableSnap = activeSnap === "dec07" || activeSnap === "dec18" ? "dec23" : activeSnap;
  const pondSource = pondsForSnapshot(ponds, tableSnap);
  const agentSource = agentsForSnapshot(agents, tableSnap);
  const telemetryKind: TelemetryKind = tableKind === "PONDS" ? "PONDS" : "AGENTS";
  const visibleCols = telemetryKind === "PONDS" ? pondCols : agentCols;
  const columnPreset = telemetryKind === "PONDS" ? pondPreset : agentPreset;
  const allCols = telemetryColumns(telemetryKind, scope);
  const shownCols = visibleCols
    .map((id) => columnMeta(telemetryKind, scope, id))
    .filter((c): c is NonNullable<typeof c> => Boolean(c));

  const blankNums = (): Pick<TelemetryRow, (typeof SHARED_NUMERIC_FIELDS)[number]> => {
    const out = {} as Pick<TelemetryRow, (typeof SHARED_NUMERIC_FIELDS)[number]>;
    for (const field of SHARED_NUMERIC_FIELDS) out[field] = null;
    return out;
  };

  const pondTelemetry: TelemetryRow[] = pondSource.map((p) => {
    const nums = blankNums();
    for (const field of SHARED_NUMERIC_FIELDS) nums[field] = resolvePondField(ponds, p.pond_id, activeSnap, field).value;
    const rem = remainingForScope(nums.remaining_tx, nums.remaining_excl_unsynced, nums.remaining_non_tx, scope);
    return {
      id: String(p.pond_id),
      name: p.pond_name,
      tier: tierFrom(readinessPct(nums.effective_seller_alert_have, nums.remaining_tx), nums.remaining_tx),
      fub_status: null,
      fub_role: null,
      fub_user_id: null,
      pond_owner: p.pond_owner,
      pond_id: p.pond_id,
      remaining: rem,
      ...nums,
    };
  });
  const agentTelemetry: TelemetryRow[] = agentSource.map((a) => {
    const nums = blankNums();
    for (const field of SHARED_NUMERIC_FIELDS) nums[field] = resolveAgentField(agents, a.fub_user_id, activeSnap, field).value;
    const rem = remainingForScope(nums.remaining_tx, nums.remaining_excl_unsynced, nums.remaining_non_tx, scope);
    return {
      id: String(a.fub_user_id),
      name: agentDisplayName(a),
      tier: tierFrom(readinessPct(nums.effective_seller_alert_have, nums.remaining_tx), nums.remaining_tx),
      fub_status: a.fub_status,
      fub_role: a.fub_role,
      fub_user_id: a.fub_user_id,
      pond_owner: null,
      pond_id: null,
      remaining: rem,
      ...nums,
    };
  });
  const sourceRows = telemetryKind === "PONDS" ? pondTelemetry : agentTelemetry;
  const statusChoices = statusOptions(distinctText(agentTelemetry.map((r) => r.fub_status)));
  const roleChoices = distinctText(agentTelemetry.map((r) => r.fub_role));
  const ownerChoices = distinctText(pondTelemetry.map((r) => r.pond_owner));
  const q = tableQuery.trim().toLowerCase();
  const chipNumeric = quickChips.map(chipFilter);
  const tableRows = sourceRows.filter((r) => {
    if (q && !r.name.toLowerCase().includes(q) && !(r.pond_owner ?? "").toLowerCase().includes(q) && !(r.fub_role ?? "").toLowerCase().includes(q)) return false;
    if (telemetryKind === "AGENTS" && statusFilter && (r.fub_status ?? "") !== statusFilter) return false;
    if (telemetryKind === "AGENTS" && roleFilter && (r.fub_role ?? "") !== roleFilter) return false;
    if (telemetryKind === "PONDS" && ownerFilter && (r.pond_owner ?? "") !== ownerFilter) return false;
    if (tierFilter && r.tier !== tierFilter) return false;
    if (!numericFilters.every((f) => matchesNumeric(r, f))) return false;
    if (!chipNumeric.every((f) => matchesNumeric(r, f))) return false;
    return true;
  });
  const sortedRows = [...tableRows].sort((a, b) => compareTelemetry(a, b, sortKey, sortDir === "asc" ? 1 : -1));
  const activeFilterCount = filterSignature({
    query: tableQuery,
    status: telemetryKind === "AGENTS" ? statusFilter : "",
    role: telemetryKind === "AGENTS" ? roleFilter : "",
    owner: telemetryKind === "PONDS" ? ownerFilter : "",
    tier: tierFilter,
    numeric: numericFilters,
    chips: quickChips,
  });

  const toggleSort = (key: string) => {
    if (sortKey === key) setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    else { setSortKey(key); setSortDir(key === "name" || key === "tier" || key === "fub_status" || key === "fub_role" || key === "pond_owner" ? "asc" : "desc"); }
  };

  const resetFilters = () => {
    setTableQuery("");
    setStatusFilter("");
    setRoleFilter("");
    setOwnerFilter("");
    setTierFilter(null);
    setNumericFilters([]);
    setQuickChips([]);
    setNumValue("0");
  };

  const applyPreset = (preset: ColumnPreset) => {
    const next = presetColumns(telemetryKind, preset);
    if (telemetryKind === "PONDS") { setPondCols(next); setPondPreset(preset); }
    else { setAgentCols(next); setAgentPreset(preset); }
    if (!next.includes(sortKey as TelemetryColId)) setSortKey("name");
  };

  const toggleColumn = (id: TelemetryColId) => {
    if (id === "name") return;
    const cur = telemetryKind === "PONDS" ? pondCols : agentCols;
    const next = cur.includes(id) ? cur.filter((c) => c !== id) : [...cur, id];
    const ordered = ["name" as TelemetryColId, ...allCols.map((c) => c.id).filter((c) => c !== "name" && next.includes(c))];
    if (telemetryKind === "PONDS") { setPondCols(ordered); setPondPreset("custom"); }
    else { setAgentCols(ordered); setAgentPreset("custom"); }
    if (!ordered.includes(sortKey as TelemetryColId)) setSortKey("name");
  };

  const addNumericFilter = () => {
    const value = parseThreshold(numValue);
    if (value == null) return;
    setNumericFilters((cur) => upsertNumericFilter(cur, { field: numField, op: numOp, value }));
  };

  const cellText = (row: TelemetryRow, id: TelemetryColId) => {
    const meta = columnMeta(telemetryKind, scope, id);
    if (!meta) return "—";
    if (meta.kind === "text") {
      if (id === "tier") return tierMeta(row.tier)?.label ?? "—";
      const t = rowText(row, id);
      return t || "—";
    }
    if (meta.kind === "id") {
      const n = rowNumber(row, id);
      return n == null ? "—" : String(n);
    }
    return fmtCount(rowNumber(row, id));
  };

  const waterfallRows = breakdown.filter((b) => b.section === "broad_24438_waterfall").sort((a, b) => a.sort_order - b.sort_order);
  const cutRows = breakdown.filter((b) => b.section === "broad_24438_cuts").sort((a, b) => a.sort_order - b.sort_order);
  const defNeedle = defQuery.trim().toLowerCase();
  const visibleDefs = definitions
    .slice()
    .sort((a, b) => a.sort_order - b.sort_order)
    .filter((d) => !defNeedle || d.term.toLowerCase().includes(defNeedle) || d.plain_english.toLowerCase().includes(defNeedle) || d.exact_rule.toLowerCase().includes(defNeedle));

  const waterfall = breakdown.filter((b) => b.section === "broad_24438_waterfall" || b.section === "actionable_funnel" || b.section === "tx_chunking" || b.section === "sweep_outcome" || b.section === "broad_24438_cuts");
  const sections = [...new Set(waterfall.map((b) => b.section))];

  const funnelMax = total.value;
  const funnel = [
    { label: "Total contacts", value: total.value, tone: "" },
    { label: "Good email", value: email.value, tone: "" },
    { label: "Full address", value: addr.value, tone: "gold" },
    { label: "Ylopo link", value: ylopo.value, tone: "teal" },
    { label: "Effective seller alerts", value: alert.value, tone: "teal" },
  ];

  const stepAgent = (dir: -1 | 1) => {
    if (!roster.length || selectedAgent == null) return;
    const i = roster.findIndex((a) => a.fub_user_id === selectedAgent.fub_user_id);
    const next = roster[(i + dir + roster.length) % roster.length];
    setAgentId(next.fub_user_id);
    bumpGears(dir);
  };

  const deltaText = (cur: number | null, base: number | null) => {
    if (!showDelta) return null;
    const d = deltaOf(cur, base);
    if (d == null) return "—";
    return `${fmtDelta(d)} ${vsLabel}`;
  };

  return (
    <div className={"recon-cockpit" + (gearsOn ? " gears-on" : "")} style={grain}>
      <span className="ck-screw tl" /><span className="ck-screw tr" /><span className="ck-screw bl" /><span className="ck-screw br" />

      <header className="recon-glare">
        <div className="recon-brand">
          <Crest />
          <div>
            <h1 className="recon-title">Database Reconciliation 2027</h1>
            <div className={"recon-led " + (live ? "live" : "lock")}>
              <i />
              {live ? "LIVE TELEMETRY" : "LOCKED SNAPSHOT"}
            </div>
          </div>
        </div>
        <div className="recon-modes" role="tablist" aria-label="Cockpit mode">
          <button type="button" className={"recon-mode" + (mode === "TEAM" ? " on" : "")} onClick={() => changeMode("TEAM")}>TEAM</button>
          <button type="button" className={"recon-mode" + (mode === "AGENT" ? " on" : "")} onClick={() => changeMode("AGENT")}>AGENT</button>
          {isStaff ? <button type="button" className={"recon-mode" + (mode === "LEADERSHIP" ? " on" : "")} onClick={() => changeMode("LEADERSHIP")}>LEADERSHIP</button> : null}
        </div>
        <div className="recon-toggles">
          <Switch label="DELTA" on={showDelta} onLabel="Δ" offLabel="ABS" onToggle={() => { setDeltaMode((m) => m === "abs" ? "delta" : "abs"); bumpGears(1); }} />
          <Switch label="SCOPE" on={scope === "all"} onLabel="ALL STATES" offLabel="TX ONLY" onToggle={() => { setScope((s) => s === "tx" ? "all" : "tx"); bumpGears(-1); }} />
          <Switch label="GEARS" on={gearsOn} onLabel="ON" offLabel="OFF" onToggle={() => setGearsOn((g) => !g)} />
        </div>
      </header>

      <section className="recon-deck">
        <div className="recon-bay">
          <div className="ck-placard" style={{ textAlign: "center" }}>Snapshot</div>
          <div className="recon-knob-wrap">
            <div
              className="recon-knob"
              role="slider"
              tabIndex={0}
              aria-label="Snapshot rotary knob"
              aria-valuemin={0}
              aria-valuemax={agentView ? 1 : 3}
              aria-valuenow={SNAPSHOTS.findIndex((s) => s.key === activeSnap)}
              aria-valuetext={SNAPSHOTS.find((s) => s.key === activeSnap)?.label}
              onKeyDown={onKnobKey}
              onClick={() => changeSnap(stepSnapshot(activeSnap, 1, agentView) === activeSnap ? (agentView ? "dec23" : "dec07") : stepSnapshot(activeSnap, 1, agentView))}
            >
              <div className="recon-knob-pointer" style={{ transform: `rotate(${knobAngle}deg)` }} />
              <div className="recon-knob-hub" />
            </div>
            <div className="recon-detents">
              {SNAPSHOTS.map((s) => {
                const dim = agentView && !AGENT_SNAPSHOTS.includes(s.key);
                return (
                  <button
                    key={s.key}
                    type="button"
                    className={"recon-detent" + (activeSnap === s.key ? " on" : "") + (dim ? " dim" : "")}
                    disabled={dim}
                    onClick={() => changeSnap(s.key)}
                  >
                    {s.short}
                  </button>
                );
              })}
            </div>
            {agentView ? <div className="ck-placard recon-agent-note">Per-agent baseline starts Dec 23</div> : null}
          </div>
          <div className="gear-scale">
            <div className="gear-window" aria-hidden>
              <img className="gear-driver" src={assetUrl("gear-driver-16t.svg")} alt="" width={120} height={120} style={{ transform: `rotate(${driverRot}deg)` }} />
              <img className="gear-follower" src={assetUrl("gear-follower-12t.svg")} alt="" width={96} height={96} style={{ transform: `rotate(${followerRot}deg)` }} />
            </div>
          </div>
        </div>

        <div className="recon-bay">
          <div className="recon-hero">
            <Gauge
              hero
              label="Effective Seller Alerts"
              value={alert.value}
              max={Math.max(alert.value ?? 0, baselineAlert.value ?? 0, 1) * 1.15}
              display={fmtCount(alert.value)}
              na={alert.value == null}
              parked={alert.value == null}
              ghost={usingAgent ? null : baselineAlert.value}
              accent="#2BBBAD"
              sub={alert.fallback ? "Dec 23 ref" : (teamRow?.snapshot_label ?? "")}
              delta={alert.value == null ? null : (showDelta && alertDelta != null ? `${fmtDelta(alertDelta)} ${vsLabel}${alertDeltaPct != null ? ` / ${fmtDelta(alertDeltaPct)}%` : ""}` : fmtPct(pctOf(alert.value, total.value)) + " of total")}
              deltaNeg={(alertDelta ?? 0) < 0}
            />
          </div>
          <div className="recon-gauges">
            <Gauge label="Total Contacts" value={total.value} max={Math.max(total.value ?? 0, baselineTotal.value ?? 0, 1)} display={fmtCount(total.value)} na={total.value == null} parked={total.value == null} sub={total.fallback ? "Dec 23 ref" : undefined} delta={deltaText(total.value, baselineTotal.value)} accent="#1E6FBF" />
            <Gauge label="Good Email" value={email.value} max={total.value} display={fmtCount(email.value)} na={email.value == null} parked={email.value == null} sub={fmtPct(pctOf(email.value, total.value)) + " of total"} delta={deltaText(email.value, baselineEmail.value)} accent="#1E6FBF" />
            <Gauge label="Full Address" value={addr.value} max={total.value} display={fmtCount(addr.value)} na={addr.value == null} parked={addr.value == null} sub={fmtPct(pctOf(addr.value, total.value)) + " of total"} delta={deltaText(addr.value, baselineAddr.value)} accent="#C0A062" />
            <Gauge label="Ylopo Link" value={ylopo.value} max={total.value} display={fmtCount(ylopo.value)} na={ylopo.value == null} parked={ylopo.value == null} sub={ylopo.fallback ? "Dec 23 ref" : fmtPct(pctOf(ylopo.value, total.value)) + " of total"} delta={deltaText(ylopo.value, baselineYlopo.value)} accent="#2BBBAD" />
          </div>
        </div>

        <div className="recon-bay recon-count">
          <Gauge
            label={scope === "tx" ? "TX Remaining" : "All States Remaining"}
            value={remaining}
            max={Math.max(remaining ?? 0, baselineRem.value ?? 0, 1)}
            display={fmtCount(remaining)}
            na={remaining == null}
            parked={remaining == null}
            accent="#FF7A59"
            sub={clearedPct != null ? `${fmtPct(clearedPct)} cleared ${vsLabel}` : "Cleared —"}
            delta={showDelta ? deltaText(remaining, scope === "tx" ? baselineRem.value : null) : (ready != null ? `Readiness ${fmtPct(ready)}` : "Readiness N/A")}
            deltaNeg
          />
          <div className="recon-leds">
            <div className="recon-ledbar">
              <span className="ck-placard">Has Ylopo Link</span>
              <span className="ck-num">{fmtCount(hasLink)}</span>
              <div className="track"><div className="fill ok" style={{ width: `${Math.max(0, Math.min(100, pctOf(hasLink, remaining) ?? 0))}%` }} /></div>
            </div>
            <div className="recon-ledbar">
              <span className="ck-placard">Needs Ylopo Add</span>
              <span className="ck-num">{fmtCount(needsAdd)}</span>
              <div className="track"><div className="fill need" style={{ width: `${Math.max(0, Math.min(100, pctOf(needsAdd, remaining) ?? 0))}%` }} /></div>
            </div>
          </div>
        </div>
      </section>

      <section className="recon-console">
        {mode === "TEAM" ? (
          <>
            <div className="recon-panel">
              <h2>2027 Flight Plan</h2>
              <div className="waypoint-track">
                {TIERS.map((t) => {
                  const earned = tier != null && TIERS.findIndex((x) => x.id === tier) >= TIERS.findIndex((x) => x.id === t.id);
                  const now = tier === t.id;
                  return (
                    <div key={t.id} className={"waypoint" + (earned ? "" : " locked") + (now ? " now hero-badge" : "")}>
                      <img src={assetUrl(earned ? t.asset : "tier-locked.webp")} alt="" width={now ? 56 : 36} height={now ? 56 : 36} />
                      <div className="bar"><i style={{ width: earned ? "100%" : "0%" }} /></div>
                      <div className="ck-placard">{t.label}</div>
                    </div>
                  );
                })}
              </div>
              <p className="ck-placard" style={{ marginTop: 12 }}>
                Team readiness {ready == null ? "N/A" : fmtPct(ready)} · {tierInfo?.label ?? "UNRANKED"}
              </p>
              <p className="ck-num" style={{ margin: "6px 0 0", color: "#F3F1EB" }}>
                Next Team Unlock: {toReady == null ? "—" : `${fmtCount(toReady)} TX contacts to Mission Ready`}
                {remTx.value != null ? ` · ${fmtCount(remTx.value)} to Zero Queue` : ""}
              </p>
            </div>
            <div className="recon-panel">
              <h2>Team Milestone Plaques</h2>
              <div className="plaque-row">
                {plaques.map((p) => <span key={p.id} className={"plaque" + (p.lit ? " lit" : " next")}>{p.label}</span>)}
              </div>
            </div>
            <div className="recon-panel">
              <h2>Tuesday Meeting Spotlight</h2>
              <div className="spotlight">
                <div className="spot"><span className="ck-placard">Effective alerts</span><b className="ck-num">{fmtCount(alert.value)}</b></div>
                <div className="spot"><span className="ck-placard">TX remaining</span><b className="ck-num">{fmtCount(remTx.value)}</b></div>
                <div className="spot"><span className="ck-placard">Readiness</span><b className="ck-num">{ready == null ? "N/A" : fmtPct(ready)}</b></div>
                <div className="spot"><span className="ck-placard">Cleared vs Dec 7</span><b className="ck-num">{clearedPct == null ? "—" : fmtPct(clearedPct)}</b></div>
              </div>
              <div className="funnel" style={{ marginTop: 12 }}>
                {funnel.map((f) => (
                  <div key={f.label} className="funnel-row">
                    <span className="ck-placard">{f.label}</span>
                    <div className="track"><div className={"fill " + f.tone} style={{ width: `${Math.max(0, Math.min(100, pctOf(f.value, funnelMax) ?? 0))}%` }} /></div>
                    <span className="ck-num">{fmtCount(f.value)}</span>
                  </div>
                ))}
              </div>
            </div>
          </>
        ) : null}

        {mode === "AGENT" ? (
          <>
            {isStaff ? (
              <div className="recon-panel">
                <h2>Agent Tuner</h2>
                <div className="agent-tuner">
                  <label>
                    <span className="ck-placard">Search agents</span>
                    <input value={agentQuery} onChange={(e) => setAgentQuery(e.target.value)} placeholder="Name" />
                  </label>
                  <button type="button" onClick={() => stepAgent(-1)}>Prev</button>
                  <button type="button" onClick={() => stepAgent(1)}>Next</button>
                </div>
                <div className="agent-radios" role="radiogroup" aria-label="Select agent">
                  {filteredRoster.map((a) => (
                    <label key={a.fub_user_id} className={selectedAgent?.fub_user_id === a.fub_user_id ? "on" : ""}>
                      <input
                        type="radio"
                        name="recon-agent"
                        checked={selectedAgent?.fub_user_id === a.fub_user_id}
                        onChange={() => { setAgentId(a.fub_user_id); bumpGears(1); }}
                      />
                      {agentDisplayName(a)}
                    </label>
                  ))}
                </div>
              </div>
            ) : null}
            <div className="recon-panel">
              <h2>{selectedAgent ? agentDisplayName(selectedAgent) : "Your readiness"}</h2>
              <div className="ready-meter">
                <img src={assetUrl(tier ? (tierMeta(tier)?.asset ?? "tier-locked.webp") : "tier-locked.webp")} alt="" width={56} height={56} />
                <div style={{ flex: 1 }}>
                  <div className="ck-placard">{tierInfo?.label ?? "Readiness N/A"} · {ready == null ? "N/A" : fmtPct(ready)}</div>
                  <div className="ready-track"><i style={{ width: `${Math.max(0, Math.min(100, ready ?? 0))}%` }} /></div>
                </div>
              </div>
              <div className="unlock-tiles" style={{ marginTop: 12 }}>
                <div className="unlock-tile">
                  <span className="ck-placard">Next unlock</span>
                  <b className="ck-num">{nextUnlock.need == null ? "—" : fmtCount(nextUnlock.need)}</b>
                  <span className="ck-placard">{nextUnlock.next ? `contacts to ${tierMeta(nextUnlock.next)?.label}` : "Mission Ready hold"}</span>
                </div>
                <div className="unlock-tile">
                  <span className="ck-placard">Has Ylopo Link</span>
                  <b className="ck-num">{fmtCount(agentHasLink.value)}</b>
                  <span className="ck-placard">Fastest-win queue</span>
                </div>
                <div className="unlock-tile">
                  <span className="ck-placard">Needs Ylopo Add</span>
                  <b className="ck-num">{fmtCount(agentNeedsAdd.value)}</b>
                  <span className="ck-placard">Add link, then alert</span>
                </div>
              </div>
            </div>
          </>
        ) : null}

        {mode === "LEADERSHIP" && isStaff ? (
          <>
            <div className="recon-panel">
              <h2>Fleet Readiness</h2>
              <div className="fleet-strip">
                {fleet.map((f) => (
                  <button key={f.id} type="button" className={"fleet-cell" + (tierFilter === f.id ? " on" : "")} onClick={() => { setTableKind("AGENTS"); setTierFilter((cur) => cur === f.id ? null : f.id); setColumnsOpen(false); }}>
                    <img src={assetUrl(f.asset)} alt="" width={36} height={36} />
                    <b className="ck-num">{f.count}</b>
                    <span className="ck-placard">{f.label}</span>
                  </button>
                ))}
              </div>
            </div>
            <div className="recon-panel">
              <h2>Enrichment Spend & Fuel Meter</h2>
              <div className="spend-grid">
                {spend.map((v) => (
                  <article key={v.vendor_key} className={"cartridge" + (v.vendor_key === "total" ? " total" : "")}>
                    <div className="ck-placard">{v.vendor_label}</div>
                    <div className="amt ck-num">{fmtMoney(v.spend_usd)}</div>
                    <div className="ck-num">{fmtCount(v.contacts_enhanced)} contacts enhanced · {v.cost_per_contact_enhanced == null ? "—" : fmtMoney(v.cost_per_contact_enhanced)} / contact</div>
                    <div className="ck-placard">{v.status ?? "—"}{v.period ? ` · ${v.period}` : ""}</div>
                    {v.notes ? <p>{v.notes}</p> : null}
                  </article>
                ))}
              </div>
            </div>
            <div className="recon-panel">
              <h2>24,438 Hygiene + Actionable Waterfall</h2>
              {sections.map((sec) => (
                <div key={sec} className="man-sec">
                  <div className="ck-placard">{sectionLabel(sec)}</div>
                  <div className="manifold">
                    {waterfall.filter((r) => r.section === sec).map((r) => {
                      const val = breakdownNum(r, "value") ?? breakdownNum(r, "dec23_value");
                      const mag = val == null ? 0 : Math.min(100, Math.abs(asNum(r.pct_of_base) ?? asNum(r.pct_of_total) ?? 0) || Math.min(100, Math.abs(val) / 244.38));
                      return (
                        <div key={r.id} className={"man-row" + ((val ?? 0) < 0 ? " neg" : "")}>
                          <span>{r.label}</span>
                          <div className="track"><div className="fill" style={{ width: `${mag}%` }} /></div>
                          <span className="ck-num">{fmtCount(val)}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
            <div className="recon-panel">
              <h2>{tableKind === "RECON" ? "24,438 Reconciliation" : tableKind === "DEFINITIONS" ? "Definitions" : "Telemetry Table"}</h2>
              <div className="rocker" role="tablist" aria-label="Leadership reference tabs">
                {(["PONDS", "AGENTS", "RECON", "DEFINITIONS"] as LeadershipTable[]).map((tab) => (
                  <button
                    key={tab}
                    type="button"
                    role="tab"
                    aria-selected={tableKind === tab}
                    className={tableKind === tab ? "on" : ""}
                    onClick={() => { setTableKind(tab); setColumnsOpen(false); }}
                  >
                    {tab === "RECON" ? "24,438 RECON" : tab}
                  </button>
                ))}
              </div>

              {isTelemetryTab(tableKind) ? (
                <>
                  <div className="recon-filterbar">
                    <div className="recon-filter-row">
                      <input className="recon-search" value={tableQuery} onChange={(e) => setTableQuery(e.target.value)} placeholder={tableKind === "PONDS" ? "Search ponds" : "Search agents"} />
                      {tableKind === "AGENTS" ? (
                        <>
                          <label className="recon-filter">
                            <span className="ck-placard">Status</span>
                            <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
                              <option value="">All</option>
                              {statusChoices.map((s) => <option key={s} value={s}>{s}</option>)}
                            </select>
                          </label>
                          <label className="recon-filter">
                            <span className="ck-placard">Role</span>
                            <select value={roleFilter} onChange={(e) => setRoleFilter(e.target.value)}>
                              <option value="">All</option>
                              {roleChoices.map((s) => <option key={s} value={s}>{s}</option>)}
                            </select>
                          </label>
                        </>
                      ) : (
                        <label className="recon-filter">
                          <span className="ck-placard">Pond Owner</span>
                          <select value={ownerFilter} onChange={(e) => setOwnerFilter(e.target.value)}>
                            <option value="">All</option>
                            {ownerChoices.map((s) => <option key={s} value={s}>{s}</option>)}
                          </select>
                        </label>
                      )}
                      <label className="recon-filter">
                        <span className="ck-placard">Tier</span>
                        <select value={tierFilter ?? ""} onChange={(e) => setTierFilter((e.target.value || null) as TierId | null)}>
                          <option value="">All</option>
                          {TIERS.map((t) => <option key={t.id} value={t.id}>{t.label}</option>)}
                        </select>
                      </label>
                      <button type="button" className={"recon-chipbtn" + (columnsOpen ? " on" : "")} onClick={() => setColumnsOpen((o) => !o)}>Columns</button>
                      <button type="button" className="recon-chipbtn" onClick={resetFilters} disabled={activeFilterCount === 0}>Reset Filters</button>
                    </div>
                    <div className="recon-chiprow" aria-label="Quick numeric filters">
                      {QUICK_CHIPS.map((chip) => (
                        <button
                          key={chip.id}
                          type="button"
                          className={"recon-chip" + (quickChips.includes(chip.id) ? " on" : "")}
                          onClick={() => setQuickChips((cur) => cur.includes(chip.id) ? cur.filter((id) => id !== chip.id) : [...cur, chip.id])}
                        >
                          {chip.label}
                        </button>
                      ))}
                    </div>
                    <div className="recon-numfilter">
                      <span className="ck-placard">Numeric filter</span>
                      <select value={numField} onChange={(e) => setNumField(e.target.value as NumericField)} aria-label="Numeric filter column">
                        {NUMERIC_FILTER_FIELDS.map((f) => <option key={f.id} value={f.id}>{f.label}</option>)}
                      </select>
                      <select value={numOp} onChange={(e) => setNumOp(e.target.value as NumericOp)} aria-label="Numeric filter operator">
                        <option value=">=">≥ min</option>
                        <option value="<=">≤ max</option>
                      </select>
                      <input value={numValue} onChange={(e) => setNumValue(e.target.value)} inputMode="decimal" aria-label="Numeric filter value" />
                      <button type="button" className="recon-chipbtn" onClick={addNumericFilter}>Add / Set</button>
                    </div>
                    {activeFilterCount > 0 ? (
                      <div className="recon-activefilters">
                        <span className="ck-placard">{activeFilterCount} filter{activeFilterCount === 1 ? "" : "s"} active</span>
                        {numericFilters.map((f) => (
                          <button key={`${f.field}-${f.op}`} type="button" className="recon-chip on" onClick={() => setNumericFilters((cur) => cur.filter((x) => !(x.field === f.field && x.op === f.op)))}>
                            {NUMERIC_FILTER_FIELDS.find((n) => n.id === f.field)?.label ?? f.field} {f.op} {f.value} ×
                          </button>
                        ))}
                      </div>
                    ) : null}
                    {columnsOpen ? (
                      <div className="recon-colpicker" role="dialog" aria-label="Column picker">
                        <div className="recon-chiprow">
                          {COLUMN_PRESETS.map((p) => (
                            <button key={p.id} type="button" className={"recon-chip" + (columnPreset === p.id ? " on" : "")} onClick={() => applyPreset(p.id)}>{p.label}</button>
                          ))}
                        </div>
                        <div className="recon-colgrid">
                          {allCols.map((col) => (
                            <label key={col.id} className={"recon-colopt" + (col.id === "name" ? " locked" : "")}>
                              <input
                                type="checkbox"
                                checked={visibleCols.includes(col.id)}
                                disabled={col.id === "name"}
                                onChange={() => toggleColumn(col.id)}
                              />
                              {col.label}
                            </label>
                          ))}
                        </div>
                      </div>
                    ) : null}
                    <div className="recon-summarystrip">
                      <span className="ck-num">Showing {sortedRows.length} of {sourceRows.length}</span>
                      {activeFilterCount > 0 ? <span className="ck-placard">Filtered totals below</span> : <span className="ck-placard">All rows</span>}
                    </div>
                  </div>
                  <div className="recon-tablewrap">
                    <table>
                      <thead>
                        <tr>
                          {shownCols.map((col) => (
                            <th key={col.id} className={col.kind === "text" ? "" : "num"} onClick={() => toggleSort(col.id)}>
                              {col.label}{sortKey === col.id ? (sortDir === "asc" ? " ↑" : " ↓") : ""}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {sortedRows.map((r) => (
                          <tr key={r.id}>
                            {shownCols.map((col) => (
                              <td key={col.id} className={col.kind === "text" ? "" : "num"}>{cellText(r, col.id)}</td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                      <tfoot>
                        <tr>
                          {shownCols.map((col, i) => (
                            <td key={col.id} className={col.kind === "text" ? "" : "num"}>
                              {i === 0 ? `Totals · ${sortedRows.length}` : col.kind === "num" ? fmtCount(sumColumn(sortedRows, col.id)) : "—"}
                            </td>
                          ))}
                        </tr>
                      </tfoot>
                    </table>
                  </div>
                  <div className="recon-cards">
                    {sortedRows.map((r) => (
                      <article key={r.id} className="recon-card">
                        <h3>{r.name}</h3>
                        <dl>
                          {shownCols.filter((c) => c.id !== "name").map((col) => (
                            <div key={col.id} className="recon-card-pair">
                              <dt>{col.label}</dt>
                              <dd className="ck-num">{cellText(r, col.id)}</dd>
                            </div>
                          ))}
                        </dl>
                      </article>
                    ))}
                    <article className="recon-card recon-card-total">
                      <h3>Filtered totals · {sortedRows.length} of {sourceRows.length}</h3>
                      <dl>
                        {shownCols.filter((c) => c.kind === "num").map((col) => (
                          <div key={col.id} className="recon-card-pair">
                            <dt>{col.label}</dt>
                            <dd className="ck-num">{fmtCount(sumColumn(sortedRows, col.id))}</dd>
                          </div>
                        ))}
                      </dl>
                    </article>
                  </div>
                </>
              ) : null}

              {tableKind === "RECON" ? (
                <div className="recon-ref">
                  <div className="ck-placard">Waterfall · broad_24438_waterfall</div>
                  <div className="recon-tablewrap recon-refwrap">
                    <table className="recon-reftable">
                      <thead>
                        <tr>
                          <th>Step</th>
                          <th className="num">Contacts</th>
                          <th className="num">% of base</th>
                          <th>Notes</th>
                        </tr>
                      </thead>
                      <tbody>
                        {waterfallRows.map((r) => {
                          const val = breakdownNum(r, "value") ?? breakdownNum(r, "dec23_value");
                          const tone = waterfallTone(r);
                          return (
                            <tr key={r.id} className={tone ? `wf-${tone}` : ""}>
                              <td>{r.label}</td>
                              <td className="num">{fmtCount(val)}</td>
                              <td className="num">{fmtPct(breakdownPct(r))}</td>
                              <td className="recon-note">{r.notes ?? "—"}</td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                  <div className="recon-cards recon-refcards">
                    {waterfallRows.map((r) => {
                      const val = breakdownNum(r, "value") ?? breakdownNum(r, "dec23_value");
                      const tone = waterfallTone(r);
                      return (
                        <article key={r.id} className={"recon-card" + (tone ? ` wf-${tone}` : "")}>
                          <h3>{r.label}</h3>
                          <dl>
                            <div className="recon-card-pair"><dt>Contacts</dt><dd className="ck-num">{fmtCount(val)}</dd></div>
                            <div className="recon-card-pair"><dt>% of base</dt><dd className="ck-num">{fmtPct(breakdownPct(r))}</dd></div>
                          </dl>
                          <p className="recon-note">{r.notes ?? "—"}</p>
                        </article>
                      );
                    })}
                  </div>
                  <div className="ck-placard" style={{ marginTop: 14 }}>Additional 24,438 cuts · broad_24438_cuts</div>
                  <div className="recon-tablewrap recon-refwrap">
                    <table className="recon-reftable">
                      <thead>
                        <tr>
                          <th>Cut</th>
                          <th className="num">Contacts</th>
                          <th className="num">%</th>
                          <th>Notes</th>
                        </tr>
                      </thead>
                      <tbody>
                        {cutRows.map((r) => {
                          const val = breakdownNum(r, "value") ?? breakdownNum(r, "dec23_value");
                          return (
                            <tr key={r.id}>
                              <td>{r.label}</td>
                              <td className="num">{fmtCount(val)}</td>
                              <td className="num">{fmtPct(breakdownPct(r))}</td>
                              <td className="recon-note">{r.notes ?? "—"}</td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                  <div className="recon-cards recon-refcards">
                    {cutRows.map((r) => {
                      const val = breakdownNum(r, "value") ?? breakdownNum(r, "dec23_value");
                      return (
                        <article key={r.id} className="recon-card">
                          <h3>{r.label}</h3>
                          <dl>
                            <div className="recon-card-pair"><dt>Contacts</dt><dd className="ck-num">{fmtCount(val)}</dd></div>
                            <div className="recon-card-pair"><dt>%</dt><dd className="ck-num">{fmtPct(breakdownPct(r))}</dd></div>
                          </dl>
                          <p className="recon-note">{r.notes ?? "—"}</p>
                        </article>
                      );
                    })}
                  </div>
                </div>
              ) : null}

              {tableKind === "DEFINITIONS" ? (
                <div className="recon-ref">
                  <input className="recon-search" value={defQuery} onChange={(e) => setDefQuery(e.target.value)} placeholder="Search metrics, definitions, or field rules" />
                  <div className="ck-placard" style={{ margin: "10px 0" }}>{visibleDefs.length} of {definitions.length} terms</div>
                  <div className="recon-tablewrap recon-refwrap">
                    <table className="recon-reftable">
                      <thead>
                        <tr>
                          <th>Metric / Term</th>
                          <th>Plain-English Definition</th>
                          <th>Exact Filter / Field Rule</th>
                        </tr>
                      </thead>
                      <tbody>
                        {visibleDefs.map((d) => (
                          <tr key={d.id}>
                            <td>{d.term}</td>
                            <td className="recon-note">{d.plain_english}</td>
                            <td><code className="recon-rule">{d.exact_rule}</code></td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  <div className="recon-cards recon-defcards">
                    {visibleDefs.map((d) => (
                      <article key={d.id} className="recon-card">
                        <h3>{d.term}</h3>
                        <p className="recon-note">{d.plain_english}</p>
                        <code className="recon-rule">{d.exact_rule}</code>
                      </article>
                    ))}
                  </div>
                </div>
              ) : null}
            </div>
          </>
        ) : null}
      </section>
    </div>
  );
}
