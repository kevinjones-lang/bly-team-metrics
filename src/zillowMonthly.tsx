// Agent Monthly Progress: Jan–Dec 2026 per-agent trajectory from payload.periods.agent_boards.*.by_month.
import { useMemo, useState } from "react";
import { sameAgent } from "./agent";
import {
  boardRows, byMonthLoaded, monthBoardFor, monthChipLabel, monthYearLabel, type YearMonths,
} from "./zillowPeriods";

const ok = (v: any) => typeof v === "number" && isFinite(v);
const num = (v: any) => (ok(v) ? Math.round(v).toLocaleString("en-US") : "—");
const pct = (v: any) => (ok(v) ? `${Math.round(v * 10) / 10}%` : "—");

type MetricPick = { id: string; label: string; cat: "buyer_connections" | "zhl"; key: string; kind: "count" | "rate" };

const BUYER_METRICS: MetricPick[] = [
  { id: "buyer_connections", label: "Buyer connections", cat: "buyer_connections", key: "buyer_connections", kind: "count" },
  { id: "pickup_rate", label: "Pickup %", cat: "buyer_connections", key: "pickup_rate", kind: "rate" },
  { id: "meetings", label: "Met", cat: "buyer_connections", key: "meetings", kind: "count" },
  { id: "appointments", label: "Appointments", cat: "buyer_connections", key: "appointments", kind: "count" },
  { id: "offers", label: "Offers", cat: "buyer_connections", key: "offers", kind: "count" },
  { id: "buyer_pending_closed", label: "Pending + closed", cat: "buyer_connections", key: "buyer_pending_closed", kind: "count" },
  { id: "avg_predicted_cvr", label: "Pred. CVR", cat: "buyer_connections", key: "avg_predicted_cvr", kind: "rate" },
];

const ZHL_METRICS: MetricPick[] = [
  { id: "preferred_buyer_connections", label: "Preferred buyer connections", cat: "zhl", key: "preferred_buyer_connections", kind: "count" },
  { id: "eligible_met_with_connections", label: "Eligible met-with", cat: "zhl", key: "eligible_met_with_connections", kind: "count" },
  { id: "zhl_preapprovals", label: "ZHL pre-approvals", cat: "zhl", key: "zhl_preapprovals", kind: "count" },
  { id: "preapproval_target_monthly", label: "Pre-approval target", cat: "zhl", key: "preapproval_target_monthly", kind: "count" },
  { id: "funded_loans", label: "Funded loans", cat: "zhl", key: "funded_loans", kind: "count" },
];

function fmt(kind: "count" | "rate", v: any): string {
  return kind === "rate" ? pct(v) : num(v);
}

function field(row: any, keys: string[]): any {
  if (!row) return null;
  for (const k of keys) if (row[k] != null) return row[k];
  return null;
}

function namesFromBoards(data: any, months: string[]): string[] {
  const names = new Set<string>();
  for (const a of data?.agents?.agents || []) if (a?.agent) names.add(a.agent);
  for (const cat of ["buyer_connections", "zhl"] as const) {
    for (const ym of months) {
      for (const r of boardRows(monthBoardFor(data, cat, ym))) if (r?.agent) names.add(r.agent);
    }
  }
  return [...names].sort((a, b) => a.localeCompare(b, "en-US"));
}

function presentMetrics(data: any, months: string[], catalog: MetricPick[]): MetricPick[] {
  return catalog.filter((m) => months.some((ym) => boardRows(monthBoardFor(data, m.cat, ym)).some((r) => r && r[m.key] != null)));
}

export function AgentMonthlyProgress({
  data, yearInfo, focus, monthSel,
}: {
  data: any;
  yearInfo: YearMonths;
  focus: string | null;
  monthSel: string;
}) {
  const months = yearInfo.months.length ? yearInfo.months : [];
  const buyerReady = byMonthLoaded(data, "buyer_connections");
  const zhlReady = byMonthLoaded(data, "zhl");
  const anyReady = buyerReady || zhlReady;
  const names = useMemo(() => namesFromBoards(data, months), [data, months]);
  const [who, setWho] = useState(focus && names.some((n) => sameAgent(n, focus)) ? (names.find((n) => sameAgent(n, focus)) || names[0] || "") : (names[0] || ""));
  const buyerMetrics = useMemo(() => presentMetrics(data, months, BUYER_METRICS), [data, months]);
  const zhlMetrics = useMemo(() => presentMetrics(data, months, ZHL_METRICS), [data, months]);
  const compareOpts = [...buyerMetrics, ...zhlMetrics];
  const [metricId, setMetricId] = useState(compareOpts[0]?.id || "buyer_connections");
  const metric = compareOpts.find((m) => m.id === metricId) || compareOpts[0] || BUYER_METRICS[0];
  const highlight = monthSel === "mtd" ? yearInfo.mtd : (months.includes(monthSel) ? monthSel : null);
  const loadedMonths = months.filter((ym) => monthBoardFor(data, "buyer_connections", ym) || monthBoardFor(data, "zhl", ym));
  const missingMonths = months.filter((ym) => !monthBoardFor(data, "buyer_connections", ym) && !monthBoardFor(data, "zhl", ym));

  if (!months.length) {
    return <div className="zl-banner">2026 months are not in this snapshot yet, so monthly progress cannot be shown.</div>;
  }

  if (!anyReady) {
    return (
      <div className="zl-banner">
        Per-agent 2026 monthly counts have not been loaded yet. This view fills in automatically when
        {" "}Buyer Connections and ZHL <code>by_month</code> boards are in the live snapshot. No monthly numbers are estimated.
      </div>
    );
  }

  const trajectory = months.map((ym) => {
    const buyer = monthBoardFor(data, "buyer_connections", ym);
    const zhl = monthBoardFor(data, "zhl", ym);
    const bRow = buyer ? boardRows(buyer).find((r) => r?.agent && who && sameAgent(String(r.agent), who)) : null;
    const zRow = zhl ? boardRows(zhl).find((r) => r?.agent && who && sameAgent(String(r.agent), who)) : null;
    return { ym, buyer, zhl, bRow, zRow };
  });

  return (
    <>
      <p className="zl-cap">
        Month-by-month {yearInfo.year} counts for one agent, plus a team comparison across months.
        Blank cells mean that month or field is not in the snapshot.
      </p>
      {missingMonths.length ? (
        <p className="zl-cap">
          {missingMonths.length === months.length
            ? "No 2026 month boards are loaded yet."
            : `${missingMonths.map((m) => monthYearLabel(m)).join(", ")} ${missingMonths.length === 1 ? "has" : "have"} not been loaded yet.`}
        </p>
      ) : null}
      <div className="zl-leader-filters">
        <label className="agentsel" style={{ maxWidth: 320 }}>
          <span>Agent</span>
          <select value={who} onChange={(e) => setWho(e.target.value)} aria-label="Agent monthly progress">
            {names.map((n) => <option key={n} value={n}>{n}</option>)}
          </select>
        </label>
      </div>
      <h3 className="serif" style={{ fontSize: 18, marginTop: 12 }}>{who || "Agent"} · {yearInfo.year} trajectory</h3>
      <div className="tablewrap">
        <table className="zl-table zl-progress">
          <thead>
            <tr>
              <th>Month</th>
              <th className="r">Buyer cxns</th>
              <th className="r">Pickup %</th>
              <th className="r">Met</th>
              <th className="r">Pend+Closed</th>
              <th className="r">Preferred</th>
              <th className="r">Elig. met</th>
              <th className="r">Pre-approvals</th>
              <th className="r">Target</th>
              <th className="r">Funded</th>
            </tr>
          </thead>
          <tbody>
            {trajectory.map(({ ym, buyer, zhl, bRow, zRow }) => {
              const loaded = !!(buyer || zhl);
              return (
                <tr key={ym} className={highlight === ym ? "zl-month-on" : undefined}>
                  <td>{monthChipLabel(ym, yearInfo.partial)}</td>
                  {!loaded ? (
                    <td colSpan={9} className="zl-muted">{monthYearLabel(ym)} per-agent counts have not been loaded yet.</td>
                  ) : (
                    <>
                      <td className="r">{buyer ? num(field(bRow, ["buyer_connections"])) : "—"}</td>
                      <td className="r">{buyer ? pct(field(bRow, ["pickup_rate"])) : "—"}</td>
                      <td className="r">{buyer ? num(field(bRow, ["meetings"])) : "—"}</td>
                      <td className="r">{buyer ? num(field(bRow, ["buyer_pending_closed", "activity_pending_closed_trx"])) : "—"}</td>
                      <td className="r">{zhl ? num(field(zRow, ["preferred_buyer_connections"])) : "—"}</td>
                      <td className="r">{zhl ? num(field(zRow, ["eligible_met_with_connections"])) : "—"}</td>
                      <td className="r">{zhl ? num(field(zRow, ["zhl_preapprovals", "preapprovals"])) : "—"}</td>
                      <td className="r">{zhl ? num(field(zRow, ["preapproval_target_monthly"])) : "—"}</td>
                      <td className="r">{zhl ? num(field(zRow, ["funded_loans"])) : "—"}</td>
                    </>
                  )}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      {loadedMonths.length && compareOpts.length ? (
        <>
          <h3 className="serif" style={{ fontSize: 18, marginTop: 16 }}>Compare agents across months</h3>
          <label className="agentsel" style={{ maxWidth: 360, margin: "8px 0 12px" }}>
            <span>Metric</span>
            <select value={metric.id} onChange={(e) => setMetricId(e.target.value)} aria-label="Comparison metric">
              {compareOpts.map((m) => <option key={m.id} value={m.id}>{m.label}</option>)}
            </select>
          </label>
          <div className="tablewrap">
            <table className="zl-table zl-progress">
              <thead>
                <tr>
                  <th>Agent</th>
                  {months.map((ym) => <th key={ym} className={`r${highlight === ym ? " zl-month-on" : ""}`}>{monthChipLabel(ym, yearInfo.partial)}</th>)}
                </tr>
              </thead>
              <tbody>
                {names.map((name) => (
                  <tr key={name} style={who && sameAgent(name, who) ? { background: "#EAF2FA" } : undefined}>
                    <td>{name}</td>
                    {months.map((ym) => {
                      const block = monthBoardFor(data, metric.cat, ym);
                      if (!block) return <td key={ym} className="r">—</td>;
                      const row = boardRows(block).find((r) => r?.agent && sameAgent(String(r.agent), name));
                      return <td key={ym} className="r">{fmt(metric.kind, row ? row[metric.key] : null)}</td>;
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      ) : null}
    </>
  );
}
