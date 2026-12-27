// Period views for the Zillow page: agent-board period picker helpers and the months-as-columns tables
// (Team Details / Funnel) with a Total column and YoY. Numbers come from payload.periods only (Tableau captures);
// totals are computed by the normalizer (Tableau Grand Total, sum of months, verified ratio, or none -> dash).
import { useMemo } from "react";
import { SortableAgentTable, type Col } from "./zillowTable";

const MON = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const fin = (v: any): v is number => typeof v === "number" && isFinite(v);

/** Parse a month label ("2026-04", "Apr 2026", "April 2026", "Apr '26", "Apr") to { y, m } (m 0–11; y null when absent). */
export function parseMonth(label: any): { y: number | null; m: number } | null {
  const s = String(label ?? "").trim();
  let x = /^(\d{4})-(\d{1,2})(?:-\d{1,2})?$/.exec(s);
  if (x && +x[2] >= 1 && +x[2] <= 12) return { y: +x[1], m: +x[2] - 1 };
  x = /^(\d{1,2})\/(\d{4})$/.exec(s);
  if (x && +x[1] >= 1 && +x[1] <= 12) return { y: +x[2], m: +x[1] - 1 };
  x = /^([A-Za-z]{3,})\.?(?:[\s,'-]+(\d{2}|\d{4}))?$/.exec(s);
  if (!x) return null;
  const m = MON.findIndex((n) => n.toLowerCase() === x![1].slice(0, 3).toLowerCase());
  if (m < 0) return null;
  const y = x[2] ? (x[2].length === 2 ? 2000 + +x[2] : +x[2]) : null;
  return { y, m };
}

/** Short axis tick for a month label: "2026-04" / "Apr 2026" / "April" -> "Apr"; other labels are cut to 3 chars. */
export function monthTick(label: any): string {
  const p = parseMonth(label);
  return p ? MON[p.m] : String(label ?? "").slice(0, 3);
}

/**
 * Month labels in calendar order (year, then month), whatever order the payload object came in
 * (Postgres jsonb stores object keys by length then bytes, so { Apr, May, Jun, … } comes back Apr, Aug, Jul, …).
 * Labels without a year are a rolling window: the window starts after the largest gap in the 12-month cycle,
 * so Nov, Dec, Jan stays Nov → Jan. Unparseable labels keep their relative order after the months.
 */
export function chronoMonths<T>(items: T[], labelOf: (t: T) => any = (t) => t): T[] {
  const parsed = items.map((t, i) => ({ t, i, p: parseMonth(labelOf(t)) }));
  const ok = parsed.filter((x) => x.p);
  const bad = parsed.filter((x) => !x.p);
  let start = 0;
  const yearless = ok.filter((x) => x.p!.y == null).map((x) => x.p!.m);
  if (yearless.length) {
    const ms = [...new Set(yearless)].sort((a, b) => a - b);
    let gap = -1;
    ms.forEach((m, k) => {
      const next = k + 1 < ms.length ? ms[k + 1] : ms[0] + 12;
      if (next - m > gap) { gap = next - m; start = ms[(k + 1) % ms.length]; }
    });
  }
  const key = (p: { y: number | null; m: number }) =>
    p.y != null ? p.y * 12 + p.m : ((p.m - start + 12) % 12);
  ok.sort((a, b) => {
    const ay = a.p!.y, by = b.p!.y;
    if ((ay == null) !== (by == null)) return a.i - b.i; // mixed styles: leave as given
    return key(a.p!) - key(b.p!) || a.i - b.i;
  });
  return [...ok, ...bad].map((x) => x.t);
}

/** "October 28, 2026" -> "Oct 28, 2026" (label as Tableau shows it, shortened). */
export function shortDate(label?: string | null): string {
  if (!label) return "—";
  const m = /^([A-Za-z]+)\s+(\d{1,2}),\s*(\d{4})$/.exec(label.trim());
  return m ? `${m[1].slice(0, 3)} ${m[2]}, ${m[3]}` : label;
}

/** "10/1/2026 to 10/30/2026" -> "Oct 1 – Oct 30, 2026"; anything else is returned as-is. */
export function shortRange(rr?: string | null): string | null {
  if (!rr) return null;
  const m = /^(\d{1,2})\/(\d{1,2})\/(\d{4})\s+to\s+(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(rr.trim());
  if (!m) return rr;
  const a = `${MON[+m[1] - 1]} ${+m[2]}`, b = `${MON[+m[4] - 1]} ${+m[5]}`;
  return m[3] === m[6] ? `${a} – ${b}, ${m[6]}` : `${a}, ${m[3]} – ${b}, ${m[6]}`;
}

export type PeriodId = "mtd" | "prev_month" | "l3m" | "ytd";
export const PERIOD_LABEL: Record<PeriodId, string> = { mtd: "Month to date", prev_month: "Last month", l3m: "Last 3 months", ytd: "Year to date" };
export const PERIOD_ORDER: PeriodId[] = ["mtd", "prev_month", "l3m", "ytd"];

/** Board for a period: L3M is the default block already in the payload; the others come from payload.periods. */
export function boardFor(data: any, cat: "buyer_connections" | "zhl", p: PeriodId): any {
  if (p === "l3m") return data.agents?.by_metric_category?.[cat];
  return data.periods?.agent_boards?.[cat]?.[p] ?? null;
}
export function periodsAvailable(data: any, cat: "buyer_connections" | "zhl"): PeriodId[] {
  return PERIOD_ORDER.filter((p) => !!boardFor(data, cat, p));
}

const YM_KEY = /^\d{4}-\d{2}$/;

/** Per-agent calendar-month boards: payload.periods.agent_boards[cat].by_month["2026-MM"]. */
export function byMonthMap(data: any, cat: "buyer_connections" | "zhl"): Record<string, any> | null {
  const raw = data?.periods?.agent_boards?.[cat]?.by_month;
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return null;
  return raw as Record<string, any>;
}

export function byMonthLoaded(data: any, cat: "buyer_connections" | "zhl"): boolean {
  const map = byMonthMap(data, cat);
  return !!(map && Object.keys(map).some((k) => YM_KEY.test(k) && map[k] && typeof map[k] === "object"));
}

/** One month's per-agent board, or null when that month is absent. Never invents rows. */
export function monthBoardFor(data: any, cat: "buyer_connections" | "zhl", ym: string): any | null {
  if (!YM_KEY.test(ym)) return null;
  const map = byMonthMap(data, cat);
  const block = map?.[ym];
  if (!block || typeof block !== "object" || Array.isArray(block)) return null;
  return block;
}

export function boardRows(block: any): any[] {
  return Array.isArray(block?.rows) ? block.rows : [];
}

export function monthBoardCaption(block: any, ym: string, partial?: string | null): string {
  if (!block) return monthChipLabel(ym, partial);
  const bits: string[] = [];
  if (typeof block.period === "string" && block.period.trim() && !/^\d{4}-\d{2}$/.test(block.period.trim())) bits.push(block.period.trim());
  else if (typeof block.period_label === "string" && block.period_label.trim()) bits.push(block.period_label.trim());
  if (typeof block.date_filter === "string" && block.date_filter.trim()) bits.push(block.date_filter.trim());
  else if (typeof block.date_window === "string" && block.date_window.trim()) bits.push(block.date_window.trim());
  const range = shortRange(block.resolved_range) || (typeof block.resolved_range === "string" ? block.resolved_range : null);
  if (range) bits.push(range);
  if (typeof block.derived_from === "string" && block.derived_from.trim()) bits.push(`from ${block.derived_from.trim()}`);
  return bits.join(" · ");
}

export function agentRowForMonth(block: any, agentName: string, match: (a: string, b: string) => boolean): any | null {
  return boardRows(block).find((r) => r?.agent && match(String(r.agent), agentName)) || null;
}

export function fmtVal(kind: string, v: any): string {
  if (!fin(v)) return "—";
  if (kind === "rate") return `${(Math.round(v * 10) / 10).toFixed(1)}%`;
  return Number.isInteger(v) ? v.toLocaleString("en-US") : (Math.round(v * 10) / 10).toLocaleString("en-US", { minimumFractionDigits: 1, maximumFractionDigits: 1 });
}

const YM = /^\d{4}-\d{2}$/;

/** "2026-04" -> "Apr 2026". */
export function monthYearLabel(ym: string): string {
  if (!YM.test(ym)) return ym;
  return `${MON[+ym.slice(5) - 1]} ${ym.slice(0, 4)}`;
}

/** Current-year month chip: "Dec 2026 · MTD" when that month is the partial month. */
export function monthChipLabel(ym: string, partial?: string | null): string {
  const lab = monthYearLabel(ym);
  return partial && ym === partial ? `${lab} · MTD` : lab;
}

export function prevYearMonth(ym: string): string | null {
  if (!YM.test(ym)) return null;
  const y = +ym.slice(0, 4), m = +ym.slice(5);
  return m === 1 ? `${y - 1}-12` : `${y}-${String(m - 1).padStart(2, "0")}`;
}

export type YearMonths = { year: number; months: string[]; partial: string | null; mtd: string | null };

/** Current-year months found in payload.periods.monthly, plus the partial / MTD month. */
export function yearMonthsFromData(data: any): YearMonths {
  const monthly = data?.periods?.monthly || {};
  const all = new Set<string>();
  let partial: string | null = typeof data?.periods?.partial_month === "string" ? data.periods.partial_month : null;
  for (const t of Object.values(monthly) as any[]) {
    for (const m of t?.months || []) if (YM.test(m)) all.add(m);
    if (!partial && typeof t?.partial_month === "string") partial = t.partial_month;
  }
  const sorted = chronoMonths([...all]);
  const latest = sorted[sorted.length - 1] || null;
  const year = partial && YM.test(partial) ? +partial.slice(0, 4) : latest ? +latest.slice(0, 4) : new Date().getFullYear();
  const months = sorted.filter((m) => m.startsWith(String(year)));
  const mtd = partial && months.includes(partial) ? partial : (latest && latest.startsWith(String(year)) ? latest : months[months.length - 1] || null);
  return { year, months, partial, mtd };
}

export type MonthSel = "mtd" | "all" | string;

export function resolveMonthSel(sel: string, info: YearMonths): string | null {
  if (sel === "all") return null;
  if (sel === "mtd") return info.mtd;
  if (info.months.includes(sel)) return sel;
  return info.mtd;
}

export function monthSelIsValid(sel: string, info: YearMonths): boolean {
  return sel === "mtd" || sel === "all" || info.months.includes(sel);
}

/** Agent-board period that matches the shared month selector, or null when that month has no per-agent snapshot. */
export function agentPeriodForMonthSel(sel: string, info: YearMonths): PeriodId | null {
  if (sel === "all") return "ytd";
  const month = resolveMonthSel(sel, info);
  if (!month || !info.mtd) return null;
  if (month === info.mtd) return "mtd";
  if (month === prevYearMonth(info.mtd)) return "prev_month";
  return null;
}

export function monthIndex(table: any, month: string): number {
  return (table?.months || []).indexOf(month);
}

export function metricAt(table: any, metric: string, month: string): { value: number | null; kind: string } | null {
  const i = monthIndex(table, month);
  if (i < 0) return null;
  const row = (table?.rows || []).find((r: any) => r.metric === metric);
  if (!row) return null;
  const v = row.values?.[i];
  return { value: fin(v) ? v : null, kind: row.kind || "count" };
}

export function monthHasAnyValue(table: any, month: string): boolean {
  const i = monthIndex(table, month);
  if (i < 0) return false;
  return (table?.rows || []).some((r: any) => fin(r.values?.[i]));
}

export function firstMonthWithData(table: any): string | null {
  const months: string[] = chronoMonths(table?.months || []);
  return months.find((m) => monthHasAnyValue(table, m)) || months[0] || null;
}

/** Average of finite values in `year`, skipping the partial month so MTD does not pull the average down. */
export function yearAverage(table: any, metric: string, year: number, partial?: string | null): number | null {
  const row = (table?.rows || []).find((r: any) => r.metric === metric);
  if (!row) return null;
  const vals: number[] = [];
  (table.months || []).forEach((m: string, i: number) => {
    if (!String(m).startsWith(String(year))) return;
    if (partial && m === partial) return;
    const v = row.values?.[i];
    if (fin(v)) vals.push(v);
  });
  if (!vals.length) return null;
  return vals.reduce((a, b) => a + b, 0) / vals.length;
}

function isRateLike(kind: string, metric?: string): boolean {
  return kind === "rate" || (kind === "rolling" && /% to|% of|rate/i.test(metric || ""));
}

function changeText(kind: string, cur: number | null, prior: number | null, metric?: string): string {
  if (!fin(cur) || !fin(prior)) return "—";
  const d = cur - prior;
  if (isRateLike(kind, metric)) return `${d >= 0 ? "+" : ""}${(Math.round(d * 10) / 10).toFixed(1)} pts`;
  const pct = prior !== 0 ? ` (${d >= 0 ? "+" : ""}${Math.round((100 * d) / Math.abs(prior))}%)` : "";
  const n = Number.isInteger(d) ? d.toLocaleString("en-US") : (Math.round(d * 10) / 10).toLocaleString("en-US");
  return `${d >= 0 ? "+" : ""}${n}${pct}`;
}

export function PeriodBar({
  info, value, onChange,
}: {
  info: YearMonths;
  value: string;
  onChange: (v: string) => void;
}) {
  if (!info.months.length) return null;
  const mtdOn = value === "mtd" || (!!info.mtd && value === info.mtd);
  const allOn = value === "all";
  return (
    <div className="zl-monthbar" role="group" aria-label="Period and month">
      <div className="zl-monthbar-k">Period / Month</div>
      <div className="zl-month-quick">
        {info.mtd ? (
          <button type="button" className={mtdOn ? "on" : ""} aria-pressed={mtdOn} onClick={() => onChange("mtd")}>
            {monthChipLabel(info.mtd, info.partial || info.mtd)}
          </button>
        ) : null}
        <button type="button" className={allOn ? "on" : ""} aria-pressed={allOn} onClick={() => onChange("all")}>
          All {info.year} / YTD
        </button>
      </div>
      <div className="zl-monthbar-k" style={{ marginTop: 10 }}>{info.year} months</div>
      <div className="zl-month-pills">
        {info.months.map((m) => {
          const on = value === m || (mtdOn && m === info.mtd);
          return (
            <button key={m} type="button" className={on ? "on" : ""} aria-pressed={on} onClick={() => onChange(m === info.mtd ? "mtd" : m)}>
              {monthChipLabel(m, info.partial)}
            </button>
          );
        })}
      </div>
    </div>
  );
}

export function MonthSummary({
  table, month, year, partial, refresh, title, emptyNote, headlines,
}: {
  table: any;
  month: string;
  year: number;
  partial: string | null;
  refresh?: string;
  title: string;
  emptyNote?: string;
  headlines?: string[];
}) {
  if (!table) return <div className="zl-banner">{emptyNote || `${title} is not in this snapshot.`}</div>;
  const inTable = monthIndex(table, month) >= 0;
  const hasVals = inTable && monthHasAnyValue(table, month);
  if (!inTable || !hasVals) {
    const start = firstMonthWithData(table);
    const note = emptyNote
      || (!inTable && start ? `${title} data starts ${monthYearLabel(start)}.` : `${title} for ${monthChipLabel(month, partial)} is not in this snapshot yet.`);
    return <div className="zl-banner">{note}</div>;
  }
  const prior = prevYearMonth(month);
  const priorIn = prior && monthIndex(table, prior) >= 0 ? prior : null;
  const heads = (headlines && headlines.length ? headlines : (table.rows || []).slice(0, 4).map((r: any) => r.metric)).filter((m: string) => (table.rows || []).some((r: any) => r.metric === m));
  const missing = (table.rows || []).filter((r: any) => {
    const cell = metricAt(table, r.metric, month);
    return !cell || cell.value == null;
  });
  const avgNote = partial
    ? `${year} average uses full months only (${monthYearLabel(`${year}-01`).slice(0, 3)}–${monthYearLabel(prevYearMonth(partial) || `${year}-01`)}), not ${monthYearLabel(partial)} MTD.`
    : `${year} average uses the ${year} months in this table.`;
  return (
    <div className="zl-month-focus">
      <h3 className="serif" style={{ fontSize: 18, margin: "12px 0 4px" }}>{title} · {monthChipLabel(month, partial)}</h3>
      <p className="zl-cap">
        Single-month view{partial && month === partial ? " · month to date" : ""}
        {refresh ? ` · Tableau refresh ${refresh}` : ""}.
        {priorIn ? ` Compared with ${monthYearLabel(priorIn)}.` : ""}
      </p>
      {heads.length ? (
        <div className="zl-grid cols-2" style={{ marginTop: 12 }}>
          {heads.map((metric: string) => {
            const cell = metricAt(table, metric, month);
            const prev = priorIn ? metricAt(table, metric, priorIn) : null;
            const avg = yearAverage(table, metric, year, partial);
            return (
              <div className="zl-card" key={metric}>
                <div className="zl-card-k">{metric}</div>
                <div className="zl-card-period">{monthChipLabel(month, partial)}</div>
                <div className="zl-card-v serif">{fmtVal(cell?.kind || "count", cell?.value)}</div>
                <div className="zl-meta">
                  {priorIn ? <>vs {monthYearLabel(priorIn)} {fmtVal(prev?.kind || cell?.kind || "count", prev?.value)} ({changeText(cell?.kind || "count", cell?.value ?? null, prev?.value ?? null, metric)}). </> : null}
                  {avg != null ? <>{year} avg {fmtVal(cell?.kind || "count", avg)}.</> : null}
                </div>
              </div>
            );
          })}
        </div>
      ) : null}
      {missing.length ? (
        <p className="zl-cap">{missing.map((r: any) => r.metric).join(", ")} {missing.length === 1 ? "is" : "are"} blank for {monthChipLabel(month, partial)} in this Tableau refresh.</p>
      ) : null}
      <div className="tablewrap" style={{ marginTop: 12 }}>
        <table className="zl-table zl-month-cmp">
          <thead>
            <tr>
              <th>Metric</th>
              <th className="r">{monthChipLabel(month, partial)}</th>
              <th className="r">{priorIn ? monthYearLabel(priorIn) : "Prior month"}</th>
              <th className="r">Change</th>
              <th className="r">{year} avg</th>
            </tr>
          </thead>
          <tbody>
            {(table.rows || []).map((r: any) => {
              const cell = metricAt(table, r.metric, month);
              const prev = priorIn ? metricAt(table, r.metric, priorIn) : null;
              const avg = yearAverage(table, r.metric, year, partial);
              return (
                <tr key={r.metric}>
                  <td>{r.metric}</td>
                  <td className="r">{fmtVal(r.kind, cell?.value)}</td>
                  <td className="r">{fmtVal(r.kind, prev?.value)}</td>
                  <td className="r">{changeText(r.kind, cell?.value ?? null, prev?.value ?? null, r.metric)}</td>
                  <td className="r">{fmtVal(r.kind, avg)}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <p className="zl-cap zl-muted">{avgNote} Blank cells show —. On a narrow screen, swipe the table sideways for prior month and the {year} average.</p>
      {partial && month === partial && priorIn ? <p className="zl-cap zl-muted">{monthYearLabel(month)} is month to date; {monthYearLabel(priorIn)} is a full month.</p> : null}
    </div>
  );
}

export function stagesFromMonth(table: any, month: string, metrics: string[]): { stage: string; value: number; pct_of_prev?: number | null }[] {
  return metrics.map((metric, i) => {
    const cur = metricAt(table, metric, month)?.value ?? null;
    const prev = i > 0 ? (metricAt(table, metrics[i - 1], month)?.value ?? null) : null;
    const value = fin(cur) ? cur : 0;
    const pct = i > 0 && fin(prev) && prev !== 0 && fin(cur) ? (100 * cur) / prev : null;
    return { stage: metric, value, pct_of_prev: pct };
  });
}
const TOTAL_TITLE: Record<string, string> = {
  tableau: "Tableau Grand Total", sum: "Sum of the months shown", ratio: "Ratio of summed numerator and denominator", none: "No valid total for this row",
};

/** Months-as-columns table with a Total column; every column header sorts the rows (metric A–Z, numbers high–low then low–high). */
export function MonthlyTable({ table, refresh, yoyNote, extraNote }: { table: any; refresh?: string; yoyNote?: string | null; extraNote?: React.ReactNode }) {
  const months: string[] = table?.months || [];
  const labels: string[] = table?.month_labels || months;
  const partial: string | null = table?.partial_month || null;
  const rows = useMemo(
    () => (table?.rows || []).map((r: any) => {
      const o: any = { metric: r.metric, _r: r, total: fin(r.total) ? r.total : null };
      months.forEach((m, i) => { o[m] = fin(r.values?.[i]) ? r.values[i] : null; });
      return o;
    }),
    [table],
  );
  const cols: Col[] = useMemo(() => [
    { key: "metric", label: "Metric", kind: "text", style: { whiteSpace: "normal", minWidth: 130 } },
    // Columns in calendar order; values stay keyed by month, so a reordered payload still lines up.
    ...chronoMonths(months.map((m, i) => ({ m, i })), (x) => x.m).map(({ m, i }): Col => ({
      key: m, label: m === partial ? `${labels[i]} · MTD` : labels[i], kind: "count",
      render: (row: any) => fmtVal(row._r.kind, row[m]),
    })),
    {
      key: "total", label: "Total", kind: "count", style: { fontWeight: 600, background: "#F8F6F0" },
      render: (row: any) => {
        const r = row._r;
        const t = TOTAL_TITLE[r.total_source] + (r.total_note ? ` · ${r.total_note}` : "");
        return <span title={t}>{fmtVal(r.kind, r.total)}{r.total_source === "ratio" ? <sup className="zl-dagger">‡</sup> : null}{r.total_note && r.total_source === "sum" ? <sup className="zl-dagger">*</sup> : null}</span>;
      },
    },
  ], [table]);
  if (!table || !months.length) return null;
  const blanksNotes = (table.rows || []).filter((r: any) => r.total_source === "sum" && r.total_note);
  const ratioNotes = (table.rows || []).filter((r: any) => r.total_source === "ratio");
  const hasDash = (table.rows || []).some((r: any) => r.total_source === "none");
  const yoy = table.yoy || {};
  return (
    <div className="zl-monthly-wrap">
      <p className="zl-cap">
        By month · {table.coverage}{partial ? ` · ${labels[months.indexOf(partial)]} is a partial month (month to date)` : ""}
        {refresh ? ` · Tableau refresh ${refresh}` : ""}. Click any column to sort.
      </p>
      {table.carried_note ? <p className="zl-cap zl-muted">{table.carried_note}</p> : null}
      {extraNote ? <p className="zl-cap">{extraNote}</p> : null}
      <SortableAgentTable cols={cols} rows={rows} rowKey="metric" pinned={[]} className="zl-monthly" />
      <p className="zl-cap zl-muted">
        Total: {table.has_grand_total ? "Tableau's Grand Total (month sums match it)" : "sum of the months shown for count rows"}
        {ratioNotes.length ? <>; ‡ {ratioNotes.map((r: any) => `${r.metric} = ${String(r.total_note).replace(/\.$/, "")}`).join("; ")}</> : null}
        {blanksNotes.length ? <>; * {blanksNotes.map((r: any) => `${r.metric}: ${String(r.total_note).replace(/\.$/, "")}`).join("; ")}</> : null}
        {hasDash ? <>; — means no valid total (rolling windows, or rates without a Tableau aggregate or clear numerator/denominator)</> : null}.
        {" "}Blank cells show —.
      </p>
      <YoyBlock yoy={yoy} fallback={yoyNote} />
    </div>
  );
}

/** Year-over-year: only months whose same month one year earlier is in the data. Never shown otherwise. */
export function YoyBlock({ yoy, fallback }: { yoy: any; fallback?: string | null }) {
  const by: any[] = yoy?.by_month || [];
  if (!yoy?.available || !by.length) {
    const note = yoy?.note || fallback;
    return note ? <p className="zl-cap zl-muted">{note}</p> : null;
  }
  const lab = (m: string) => `${MON[+m.slice(5) - 1]} ${m.slice(0, 4)}`;
  return (
    <div style={{ marginTop: 12 }}>
      <h4 className="serif" style={{ fontSize: 16, margin: "8px 0" }}>Year over year</h4>
      {by.map((b) => (
        <div key={b.month} className="tablewrap" style={{ marginBottom: 8 }}>
          <table className="zl-table">
            <thead>
              <tr><th>{lab(b.month)}{b.partial ? " · MTD" : ""} vs {lab(b.prior_month)}</th><th className="r">{lab(b.month)}</th><th className="r">{lab(b.prior_month)}</th><th className="r">Change</th></tr>
            </thead>
            <tbody>
              {b.rows.map((r: any) => (
                <tr key={r.metric}>
                  <td>{r.metric}</td>
                  <td className="r">{fmtVal(r.kind, r.value)}</td>
                  <td className="r">{fmtVal(r.kind, r.prior_value)}</td>
                  <td className="r">
                    {r.kind === "rate" ? `${r.change >= 0 ? "+" : ""}${(Math.round(r.change * 10) / 10).toFixed(1)} pts`
                      : `${r.change >= 0 ? "+" : ""}${fmtVal("count", r.change)}${fin(r.change_pct) ? ` (${r.change_pct >= 0 ? "+" : ""}${Math.round(r.change_pct)}%)` : ""}`}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {b.partial ? <p className="zl-cap zl-muted">{lab(b.month)} is month to date; {lab(b.prior_month)} is a full month.</p> : null}
        </div>
      ))}
    </div>
  );
}
