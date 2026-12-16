// Hover / tap tooltips for the plain-SVG charts (History, Trend Report, Team Snapshot YoY card, Multi-Year Trends year bars).
// Kevin 2026-12-15: exact numbers on hover (no rounding or K/M), period + source named, and the 12 months of a year listed exactly.
import { useEffect, useRef, useState, type ReactNode } from "react";
import "./charttip.css";

export const MON = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const ok = (v: any): v is number => typeof v === "number" && Number.isFinite(v);
/** Exact count: whole sides as integers; a co-agent split share keeps its decimals (e.g. 12.5), never rounded away. */
export const exactN = (v: number | null | undefined) => (!ok(v) ? "—" : Number.isInteger(v) ? v.toLocaleString("en-US") : v.toLocaleString("en-US", { maximumFractionDigits: 2 }));
/** Full dollars, e.g. $44,544,086. */
export const exactUsd = (v: number | null | undefined) => (!ok(v) ? "—" : "$" + Math.round(v).toLocaleString("en-US"));
export const exactPct = (v: number | null | undefined) => (!ok(v) ? "—" : (v > 0 ? "+" : "") + (v * 100).toFixed(2) + "%");

type Tip = { i: number; x: number; pinned: boolean } | null;
/** One tooltip per chart. bind(i) goes on each period's hit area: mouse hover shows it, a tap/click pins it (touch screens), tap again or × closes. */
export function useChartTip() {
  const fig = useRef<HTMLElement | null>(null);
  const [t, setT] = useState<Tip>(null);
  useEffect(() => {
    if (!t?.pinned) return;
    const away = (e: PointerEvent) => { if (fig.current && !fig.current.contains(e.target as Node)) setT(null); };
    const esc = (e: KeyboardEvent) => { if (e.key === "Escape") setT(null); };
    document.addEventListener("pointerdown", away); document.addEventListener("keydown", esc);
    return () => { document.removeEventListener("pointerdown", away); document.removeEventListener("keydown", esc); };
  }, [t?.pinned]);
  const xOf = (e: { clientX: number }) => { const r = fig.current?.getBoundingClientRect(); return r ? (e.clientX - r.left) / r.width : 0.5; };
  const bind = (i: number) => ({
    onPointerEnter: (e: React.PointerEvent) => { if (e.pointerType === "mouse") setT((c) => (c?.pinned ? c : { i, x: xOf(e), pinned: false })); },
    onPointerLeave: (e: React.PointerEvent) => { if (e.pointerType === "mouse") setT((c) => (c && !c.pinned ? null : c)); },
    onClick: (e: React.MouseEvent) => { const x = xOf(e); setT((c) => (c && c.i === i && c.pinned ? null : { i, x, pinned: true })); },
    style: { cursor: "pointer" } as React.CSSProperties,
  });
  return { fig, t, bind, close: () => setT(null) };
}

export type TipLine = { label: string; value: string; color?: string };
export type TipMonths = { cols: { label: string; color?: string }[]; rows: string[][] } | null;
/** The tooltip box. x = 0..1 across the chart; it flips to the left of the pointer past the middle. */
export function ChartTip({ x, pinned, onClose, title, src, lines, months, note }: { x: number; pinned: boolean; onClose: () => void; title: string; src: string; lines: TipLine[]; months?: TipMonths; note?: ReactNode }) {
  const right = x > 0.5;
  return (
    <div className={"ctip" + (pinned ? " pinned" : "")} role="tooltip" style={right ? { right: (1 - x) * 100 + "%" } : { left: x * 100 + "%" }}>
      <div className="ctip-h"><b>{title}</b><span className="ctip-src">{src}</span>{pinned ? <button className="ctip-x" onClick={onClose} aria-label="Close">×</button> : null}</div>
      {lines.map((l) => <div className="ctip-l" key={l.label}><span>{l.color ? <i style={{ background: l.color }} /> : null}{l.label}</span><b>{l.value}</b></div>)}
      {months && months.rows.length ? <table className="ctip-m"><thead><tr><th>Month</th>{months.cols.map((c) => <th key={c.label}>{c.color ? <i style={{ background: c.color }} /> : null}{c.label}</th>)}</tr></thead>
        <tbody>{months.rows.map((r, j) => <tr key={j}><th>{MON[j]}</th>{r.map((v, k) => <td key={k}>{v}</td>)}</tr>)}</tbody></table> : null}
      {note ? <div className="ctip-n">{note}</div> : null}
    </div>
  );
}
/** Month rows for a tooltip: one column per series (+ total when more than one series). */
export function monthRows(series: ((number | null)[] | null | undefined)[], f: (v: number | null) => string, total: boolean): string[][] {
  if (!series.some((s) => s && s.length)) return [];
  return MON.map((_, j) => { const vs = series.map((s) => (s ? s[j] ?? null : null)); const cells = vs.map((v) => f(v));
    if (total) { const xs = vs.filter(ok); cells.push(xs.length ? f(xs.reduce((a, b) => a + b, 0)) : "—"); } return cells; });
}
