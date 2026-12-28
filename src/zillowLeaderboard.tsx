// Team Leaderboard for #/zillow: all agents from payload.zillow.agents.agents, ranked High → Fair → Low, then PCVR.
import { useMemo, useState } from "react";
import { sameAgent, AgentSelect } from "./agent";
import { AgentPin } from "./agentPin";
import { SortableAgentTable, type Col } from "./zillowTable";
import { shortDate } from "./zillowPeriods";
import { CoachingBreakdown, CriteriaLegend, coachPanelId } from "./zillowCoach";

const ok = (v: any) => typeof v === "number" && isFinite(v);
const num = (v: any) => (ok(v) ? Math.round(v).toLocaleString("en-US") : "—");
const pct = (v: any) => (ok(v) ? `${Math.round(v * 10) / 10}%` : "—");

const TIER_ORDER: Record<string, number> = { High: 0, Fair: 1, Low: 2 };

export type RankedAgent = {
  rank: number;
  agent: string;
  overall_performance: string | null;
  predicted_cvr: number | null;
  pickup_rate_l90d: number | null;
  total_buyer_l90d: number | null;
  eligible_preapprovals_l90d: number | null;
  zhl_preapproval_target: number | null;
  total_closed_trx_l90d: number | null;
  pending_trx_l90d: number | null;
  closed_pending: number | null;
  pre_vs_target: number | null;
  insights?: string | null;
  zhl_preapproval_target_rating?: string | null;
  eligible_met_withs_l90d?: number | null;
  total_funded_l90d?: number | null;
  raw: any;
};

function closedPending(a: any): number | null {
  const c = ok(a?.total_closed_trx_l90d) ? a.total_closed_trx_l90d : null;
  const p = ok(a?.pending_trx_l90d) ? a.pending_trx_l90d : null;
  if (c == null && p == null) return null;
  return (c ?? 0) + (p ?? 0);
}

function paAttainment(a: any): number | null {
  if (!ok(a?.zhl_preapproval_target) || a.zhl_preapproval_target === 0) return ok(a?.eligible_preapprovals_l90d) ? a.eligible_preapprovals_l90d : null;
  if (!ok(a?.eligible_preapprovals_l90d)) return null;
  return a.eligible_preapprovals_l90d / a.zhl_preapproval_target;
}

/** Rank 1..N: High, then Fair, then Low; PCVR descending; then closed+pending, buyer leads, name. */
export function rankLeaderboard(rows: any[]): RankedAgent[] {
  const sorted = [...(rows || [])].sort((a, b) => {
    const ra = TIER_ORDER[a?.overall_performance] ?? 9;
    const rb = TIER_ORDER[b?.overall_performance] ?? 9;
    if (ra !== rb) return ra - rb;
    const pa = ok(a?.predicted_cvr) ? a.predicted_cvr : -1;
    const pb = ok(b?.predicted_cvr) ? b.predicted_cvr : -1;
    if (pa !== pb) return pb - pa;
    const ca = closedPending(a) ?? -1;
    const cb = closedPending(b) ?? -1;
    if (ca !== cb) return cb - ca;
    const ba = ok(a?.total_buyer_l90d) ? a.total_buyer_l90d : -1;
    const bb = ok(b?.total_buyer_l90d) ? b.total_buyer_l90d : -1;
    if (ba !== bb) return bb - ba;
    return String(a?.agent || "").localeCompare(String(b?.agent || ""), "en-US");
  });
  return sorted.map((a, i) => ({
    rank: i + 1,
    agent: a?.agent || "—",
    overall_performance: a?.overall_performance || null,
    predicted_cvr: ok(a?.predicted_cvr) ? a.predicted_cvr : null,
    pickup_rate_l90d: ok(a?.pickup_rate_l90d) ? a.pickup_rate_l90d : null,
    total_buyer_l90d: ok(a?.total_buyer_l90d) ? a.total_buyer_l90d : null,
    eligible_preapprovals_l90d: ok(a?.eligible_preapprovals_l90d) ? a.eligible_preapprovals_l90d : null,
    zhl_preapproval_target: ok(a?.zhl_preapproval_target) ? a.zhl_preapproval_target : null,
    total_closed_trx_l90d: ok(a?.total_closed_trx_l90d) ? a.total_closed_trx_l90d : null,
    pending_trx_l90d: ok(a?.pending_trx_l90d) ? a.pending_trx_l90d : null,
    closed_pending: closedPending(a),
    pre_vs_target: paAttainment(a),
    insights: a?.insights ?? null,
    zhl_preapproval_target_rating: a?.zhl_preapproval_target_rating ?? null,
    eligible_met_withs_l90d: ok(a?.eligible_met_withs_l90d) ? a.eligible_met_withs_l90d : null,
    total_funded_l90d: ok(a?.total_funded_l90d) ? a.total_funded_l90d : null,
    raw: a,
  }));
}

export function tierCounts(rows: RankedAgent[]): { high: number; fair: number; low: number; unrated: number } {
  const out = { high: 0, fair: 0, low: 0, unrated: 0 };
  for (const r of rows) {
    if (r.overall_performance === "High") out.high += 1;
    else if (r.overall_performance === "Fair") out.fair += 1;
    else if (r.overall_performance === "Low") out.low += 1;
    else out.unrated += 1;
  }
  return out;
}

const LEADER_COLS: Col[] = [
  { key: "rank", label: "#", kind: "count" },
  { key: "agent", label: "Agent", kind: "text" },
  { key: "overall_performance", label: "Tier", kind: "rating" },
  { key: "predicted_cvr", label: "PCVR", kind: "rate" },
  {
    key: "pre_vs_target", label: "Pre-approvals vs target", kind: "count",
    render: (r) => `${num(r.eligible_preapprovals_l90d)} / ${num(r.zhl_preapproval_target)}`,
  },
  { key: "pickup_rate_l90d", label: "Pickup %", kind: "rate" },
  { key: "total_buyer_l90d", label: "Buyer leads", kind: "count" },
  {
    key: "closed_pending", label: "Closed / pending", kind: "count",
    render: (r) => `${num(r.total_closed_trx_l90d)} / ${num(r.pending_trx_l90d)}`,
  },
];

export function LeaderboardTab({
  data, asOf, focus, onOpenProgress,
}: {
  data: any;
  asOf?: string;
  focus: string | null;
  onOpenProgress: (agentName: string | null) => void;
}) {
  const ranked = useMemo(() => rankLeaderboard(data?.agents?.agents || []), [data]);
  const counts = useMemo(() => tierCounts(ranked), [ranked]);
  const [q, setQ] = useState("");
  const [tier, setTier] = useState<"all" | "High" | "Fair" | "Low">("all");
  const [picked, setPicked] = useState<string | null>(focus);
  const [openCoach, setOpenCoach] = useState<Record<string, boolean>>({});
  const filtered = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return ranked.filter((r) => {
      if (tier !== "all" && r.overall_performance !== tier) return false;
      if (needle && !String(r.agent).toLowerCase().includes(needle)) return false;
      return true;
    });
  }, [ranked, q, tier]);
  const selected = ranked.find((r) => picked && sameAgent(r.agent, picked))
    || ranked.find((r) => focus && sameAgent(r.agent, focus))
    || null;
  const refresh = shortDate(data?.last_refresh_label || data?.periods?.last_refresh_label) || data?.last_refresh || "—";
  const pulled = data?.pulled_at || data?.periods?.pulled_at || null;
  const period = data?.agents?.period || "Last 90 Day Funnel Metrics";

  if (!ranked.length) {
    return (
      <section className="section">
        <AgentPin><AgentSelect /></AgentPin>
        <h2 className="serif">Team Leaderboard</h2>
        <div className="zl-banner">The agent leaderboard is not in this snapshot yet.</div>
      </section>
    );
  }

  return (
    <section className="section">
      <AgentPin><AgentSelect /></AgentPin>
      <h2 className="serif">Team Leaderboard</h2>
      <p className="zl-cap">
        {ranked.length} agents · {period}. Sorted High → Fair → Low, then Predicted CVR.
        {data?.agents?.rows_complete === false ? " Roster may be partial." : ""}
      </p>
      <div className="zl-asof-stamp">
        Tableau refresh {refresh}
        {asOf ? ` · snapshot ${asOf}` : ""}
        {pulled ? ` · pulled ${pulled}` : ""}
      </div>
      <div className="zl-tier-pills" aria-label="Tier counts">
        <span className="zl-tier-pill High">{counts.high} High</span>
        <span className="zl-tier-pill Fair">{counts.fair} Fair</span>
        <span className="zl-tier-pill Low">{counts.low} Low</span>
        {counts.unrated ? <span className="zl-tier-pill empty">{counts.unrated} Unrated</span> : null}
        <span className="zl-tier-sum">{counts.high} High · {counts.fair} Fair · {counts.low} Low</span>
      </div>
      <CriteriaLegend />
      <div className="zl-leader-filters">
        <label className="agentsel" style={{ maxWidth: 280 }}>
          <span>Search</span>
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Agent name" aria-label="Search agents" />
        </label>
        <div className="seg ft-seg" role="group" aria-label="Filter by tier">
          {(["all", "High", "Fair", "Low"] as const).map((id) => (
            <button key={id} type="button" className={tier === id ? "on active" : ""} onClick={() => setTier(id)}>
              {id === "all" ? "All tiers" : id}
            </button>
          ))}
        </div>
      </div>
      {selected ? (
        <div className="zl-myscore" style={{ marginTop: 12 }}>
          <h3 className="serif" style={{ margin: 0, fontSize: 20 }}>#{selected.rank} · {selected.agent}</h3>
          <div className="zl-sub">{period}</div>
          <div style={{ marginBottom: 10 }}>
            {selected.overall_performance ? <span className={`zl-rating ${selected.overall_performance}`}>{selected.overall_performance}</span> : <span className="zl-rating empty">Unrated</span>}
            {selected.zhl_preapproval_target_rating ? <span className={`zl-rating ${selected.zhl_preapproval_target_rating}`} style={{ marginLeft: 8 }}>ZHL {selected.zhl_preapproval_target_rating}</span> : null}
          </div>
          <div className="zl-myscore-grid">
            <div className="zl-stat"><div className="k">Predicted CVR</div><div className="v serif">{pct(selected.predicted_cvr)}</div></div>
            <div className="zl-stat"><div className="k">Pickup rate</div><div className="v serif">{pct(selected.pickup_rate_l90d)}</div></div>
            <div className="zl-stat"><div className="k">Buyer leads</div><div className="v serif">{num(selected.total_buyer_l90d)}</div></div>
            <div className="zl-stat"><div className="k">Closed / pending</div><div className="v serif">{num(selected.total_closed_trx_l90d)} / {num(selected.pending_trx_l90d)}</div></div>
            <div className="zl-stat"><div className="k">Pre-approvals / target</div><div className="v serif">{num(selected.eligible_preapprovals_l90d)} / {num(selected.zhl_preapproval_target)}</div></div>
            <div className="zl-stat"><div className="k">Eligible met-with</div><div className="v serif">{num(selected.eligible_met_withs_l90d)}</div></div>
            <div className="zl-stat"><div className="k">Funded</div><div className="v serif">{num(selected.total_funded_l90d)}</div></div>
          </div>
          {selected.insights ? <div className="zl-tip">{selected.insights}</div> : null}
          <div style={{ marginTop: 12 }}>
            <button type="button" className="ghost dark" onClick={() => onOpenProgress(selected.agent)}>View 2026 monthly progress</button>
          </div>
        </div>
      ) : null}
      <p className="zl-cap">Click a row to inspect that agent. Use the ▸ caret to open that agent's coaching breakdown. Rank stays the team rank even after search, filter, or column sort.</p>
      <SortableAgentTable
        cols={LEADER_COLS}
        rows={filtered}
        pinned={[]}
        onRowClick={(r) => setPicked(r.agent)}
        rowStyle={(r) => ((picked && sameAgent(r.agent, picked)) || (focus && sameAgent(r.agent, focus)) ? { background: "#EAF2FA" } : undefined)}
        expand={{
          isOpen: (r) => !!openCoach[r.agent],
          onToggle: (r) => setOpenCoach((cur) => ({ ...cur, [r.agent]: !cur[r.agent] })),
          panelId: (r) => coachPanelId(r.agent),
          render: (r) => <CoachingBreakdown agent={r.raw || r} />,
        }}
      />
      {filtered.length !== ranked.length ? <p className="zl-cap">Showing {filtered.length} of {ranked.length} agents.</p> : null}
    </section>
  );
}
