// History tab + Multi-year trend report + Team-view year-over-year card. Hand-written; contains no data.
// Data: payload.history (MLS aggregates by year, Deb Bly's MLS ID only) + payload.myt (live tracker). See historyData.ts.
import { useMemo, useState } from "react";
import "./mainscreen.css";
import "./history.css";
import { useAgent, TeamOnly, usePersist } from "./agent";
import { useChartTip, ChartTip, monthRows, exactN, exactUsd, exactPct } from "./chartTip";
import { buildRows, getHistorySource, fmtN, fmtUsd, fmtUsdK, fmtPct, yoy, type HRow, type Scope, type Built } from "./historyData";

const C = { blue: "#00519B", gold: "#C0A062", charcoal: "#12151C", grey: "#8C8A84", line: "#D6D0C2" };
const ok = (v: any): v is number => typeof v === "number" && Number.isFinite(v);

/* ---------- footnote text, shared ---------- */
function Provenance({ b, scope, compact }: { b: Built; scope: Scope; compact?: boolean }) {
  if (!b.hasHistory) return <p className="mx-note">MLS history is not in this snapshot yet. It appears after the next daily refresh.</p>;
  const ls = b.liveStart;
  return (<div className="hx-foot">
    <p><b>Where the numbers come from.</b> {b.mlsFrom}–{b.mlsTo}: HAR MLS sold export, <b>Deb Bly's MLS ID only</b>. The export holds no other agents, so for these years the team total equals Deb's number{scope === "deb" ? "" : " (the Team and Deb Bly views match until " + (ls ?? "") + ")"}.
      {ls ? <> Jan {ls} to today: the live tracker (Sisu / SkySlope). Each year uses one source only; nothing is blended. Live data starts Jan {ls}, so the cutover is the calendar year: <b>MLS = Jan {b.mlsFrom} – Dec {b.mlsTo}; live = Jan {ls} onward</b>{b.rows.some((r) => r.partial) ? <>; the current year is year to date{b.liveAsOf ? " (tracker as of " + String(b.liveAsOf).slice(0, 10) + ")" : ""}</> : null}.</> : null}</p>
    {compact ? null : <>
      <p><b>Definitions (same in both eras).</b> Sales sides = list side + buy side. A deal where we had both sides counts as 2 sides and its price counts on each side, so its volume doubles (Kevin's rule, 2026-12-15; the way Sisu counts, 2 records per double-sided deal). SkySlope and eXp count 1 file per deal, so their file counts run lower than sides. "Deals (each once)" and "Both-sides deals" are MLS-only reference columns. Rentals are kept out of sales: MLS years show rentals only (rent amounts are not volume); live years show the tracker's leases and referrals. Volume = Close Price (MLS) or Sisu price (live). No GCI exists in the MLS data and none is estimated.</p>
      <p><b>Privacy.</b> Yearly totals only. No addresses, MLS numbers, clients or other agents.</p></>}
  </div>);
}

/* ---------- charts (plain SVG) ---------- */
type Ser = { key: (r: HRow) => number | null; color: string; label: string; m?: (r: HRow) => (number | null)[] | undefined };
const tipSrc = (r: HRow) => (r.src === "mls" ? "MLS · Deb's ID" : r.partial ? "Live · year to date" : "Live");
function BarsChart({ title, rows, series, money, ariaLabel, note }: { title: string; rows: HRow[]; series: Ser[]; money?: boolean; ariaLabel?: string; note?: string }) {
  const W = 720, H = 250, pl = money ? 52 : 38, pr = 8, pt = 10, pb = 26;
  const tot = rows.map((r) => series.reduce((s, x) => s + (x.key(r) ?? 0), 0));
  const max = Math.max(1, ...tot) * 1.08; const n = rows.length; const bw = (W - pl - pr) / Math.max(1, n);
  const Y = (v: number) => pt + (H - pt - pb) * (1 - v / max); const f = money ? fmtUsdK : fmtN;
  const ticks = [0, 0.25, 0.5, 0.75, 1].map((t) => max / 1.08 * t);
  const cut = rows.findIndex((r) => r.src === "live");
  const step = n > 18 ? 2 : 1;
  const { fig, t, bind, close } = useChartTip(); const tr = t ? rows[t.i] : null; const ex = money ? exactUsd : exactN;
  return (<figure className="mx-chart hx-chart ctip-fig" ref={fig as any}>
    <figcaption className="serif">{title}</figcaption>
    <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={ariaLabel ?? title}>
      {ticks.map((t, i) => <g key={i}><line x1={pl} x2={W - pr} y1={Y(t)} y2={Y(t)} stroke="#E6E2D8" /><text x={pl - 4} y={Y(t) + 3} textAnchor="end" className="mx-ax">{f(t)}</text></g>)}
      {rows.map((r, i) => { let acc = 0; return (<g key={r.year} opacity={t && t.i === i ? 1 : r.src === "mls" ? 0.6 : 1}>
        {series.map((s) => { const v = s.key(r) ?? 0; const y0 = Y(acc), y1 = Y(acc + v); acc += v; return <rect key={s.label} x={pl + i * bw + bw * 0.14} width={bw * 0.72} y={y1} height={Math.max(0, y0 - y1)} fill={s.color} />; })}
        {i % step === 0 ? <text x={pl + i * bw + bw / 2} y={H - 8} textAnchor="middle" className="mx-ax">{r.year}</text> : null}</g>); })}
      {cut > 0 ? <g><line x1={pl + cut * bw} x2={pl + cut * bw} y1={pt} y2={H - pb} stroke={C.charcoal} strokeDasharray="4 3" /><text x={pl + cut * bw - 4} y={pt + 8} textAnchor="end" className="mx-ax">MLS (Deb's ID)</text><text x={pl + cut * bw + 4} y={pt + 8} className="mx-ax">Live tracker</text></g> : null}
      {rows.map((r, i) => <rect key={"h" + r.year} x={pl + i * bw} width={bw} y={pt} height={H - pt - pb} fill={t && t.i === i ? "rgba(0,81,155,0.06)" : "transparent"} {...bind(i)}><title>{r.year + " · " + tipSrc(r)}</title></rect>)}
    </svg>
    {t && tr ? <ChartTip x={t.x} pinned={t.pinned} onClose={close} title={String(tr.year)} src={tipSrc(tr)}
      lines={[...series.map((s) => ({ label: s.label, value: ex(s.key(tr)), color: s.color })), ...(series.length > 1 ? [{ label: "Total", value: ex(series.reduce((a, s) => a + (s.key(tr) ?? 0), 0)) }] : [])]}
      months={series.some((s) => s.m) ? { cols: [...series.map((s) => ({ label: s.label.replace(/ volume$/, ""), color: s.color })), ...(series.length > 1 ? [{ label: "Total" }] : [])], rows: monthRows(series.map((s) => s.m?.(tr)), ex, series.length > 1) } : null}
      note={tr.src === "mls" && tr.m && Object.values(tr.m).some((a) => a && a.some((v) => v === null)) ? "— = month before the first record in the MLS export" : undefined} /> : null}
    <div className="mx-legend">{series.map((s) => <span key={s.label}><i style={{ background: s.color }} />{s.label}</span>)}<span className="muted">lighter bars = MLS years</span></div>
    {note ? <div className="mx-proj">{note}</div> : null}
  </figure>);
}
function LinesChart({ title, rows, lines, pct, ariaLabel }: { title: string; rows: HRow[]; lines: { f: (r: HRow, i: number) => number | null; color: string; label: string; m?: (r: HRow) => (number | null)[] | undefined }[]; pct?: boolean; ariaLabel?: string }) {
  const { fig, t, bind, close } = useChartTip(); const ex = pct ? exactPct : exactN;
  const W = 720, H = 220, pl = 44, pr = 8, pt = 10, pb = 26; const n = rows.length; const bw = (W - pl - pr) / Math.max(1, n);
  const vals = lines.flatMap((l) => rows.map((r, i) => l.f(r, i))).filter(ok);
  const lo = Math.min(0, ...(vals.length ? vals : [0])), hi = Math.max(pct ? 0.1 : 1, ...(vals.length ? vals : [1])) * 1.1;
  const Y = (v: number) => pt + (H - pt - pb) * (1 - (v - lo) / (hi - lo)); const X = (i: number) => pl + i * bw + bw / 2;
  const f = (v: number) => (pct ? fmtPct(v) : fmtN(v)); const ticks = [0, 1, 2, 3, 4].map((t) => lo + ((hi - lo) * t) / 4);
  const cut = rows.findIndex((r) => r.src === "live"); const step = n > 18 ? 2 : 1;
  const path = (g: (r: HRow, i: number) => number | null) => rows.reduce((p, r, i) => { const v = g(r, i); if (!ok(v)) return p; const prev = i > 0 ? g(rows[i - 1], i - 1) : null; const brk = !ok(prev); return p + (brk ? "M" : "L") + X(i).toFixed(1) + "," + Y(v).toFixed(1); }, "");
  return (<figure className="mx-chart hx-chart ctip-fig" ref={fig as any}>
    <figcaption className="serif">{title}</figcaption>
    <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={ariaLabel ?? title}>
      {ticks.map((t, i) => <g key={i}><line x1={pl} x2={W - pr} y1={Y(t)} y2={Y(t)} stroke={Math.abs(t) < 1e-9 ? "#9C9686" : "#E6E2D8"} /><text x={pl - 4} y={Y(t) + 3} textAnchor="end" className="mx-ax">{f(t)}</text></g>)}
      {rows.map((r, i) => (i % step === 0 ? <text key={r.year} x={X(i)} y={H - 8} textAnchor="middle" className="mx-ax">{r.year}</text> : null))}
      {cut > 0 ? <g><line x1={pl + cut * bw} x2={pl + cut * bw} y1={pt} y2={H - pb} stroke={C.charcoal} strokeDasharray="4 3" /><text x={pl + cut * bw - 4} y={pt + 8} textAnchor="end" className="mx-ax">MLS</text><text x={pl + cut * bw + 4} y={pt + 8} className="mx-ax">Live</text></g> : null}
      {lines.map((l) => <g key={l.label}><path d={path(l.f)} fill="none" stroke={l.color} strokeWidth={2} />{rows.map((r, i) => { const v = l.f(r, i); return ok(v) ? <circle key={r.year} cx={X(i)} cy={Y(v)} r={t && t.i === i ? 4 : 2.4} fill={l.color} /> : null; })}</g>)}
      {rows.map((r, i) => <rect key={"h" + r.year} x={pl + i * bw} width={bw} y={pt} height={H - pt - pb} fill={t && t.i === i ? "rgba(0,81,155,0.06)" : "transparent"} {...bind(i)}><title>{r.year + " · " + tipSrc(r)}</title></rect>)}
    </svg>
    {t && rows[t.i] ? <ChartTip x={t.x} pinned={t.pinned} onClose={close} title={String(rows[t.i].year)} src={tipSrc(rows[t.i])}
      lines={lines.map((l) => ({ label: l.label, value: ex(l.f(rows[t.i], t.i)), color: l.color }))}
      months={lines.some((l) => l.m) ? { cols: lines.filter((l) => l.m).map((l) => ({ label: "Sides", color: l.color })), rows: monthRows(lines.filter((l) => l.m).map((l) => l.m!(rows[t.i])), exactN, false) } : null} /> : null}
    <div className="mx-legend">{lines.map((l) => <span key={l.label}><i style={{ background: l.color }} />{l.label}</span>)}<span className="muted">dashed line = MLS → live cutover</span></div>
  </figure>);
}

const tag = (r: HRow) => (r.src === "mls" ? "MLS" : r.partial ? "Live (YTD)" : "Live");
function useScope(): [Scope, (s: Scope) => void] { return usePersist<Scope>("hx-scope", "team", (v) => v === "team" || v === "deb"); }
function ScopeBar({ scope, set }: { scope: Scope; set: (s: Scope) => void }) {
  return <div className="mx-bar"><div className="mx-seg">{([["team", "Team total"], ["deb", "Deb Bly"]] as [Scope, string][]).map(([k, l]) => <button key={k} className={scope === k ? "on" : ""} aria-pressed={scope === k} onClick={() => set(k)}>{l}</button>)}</div>
    <span className="mx-hint">{scope === "team" ? "Team total: live years = whole team; MLS years = Deb Bly's MLS ID only" : "Deb Bly: her own production in both sources"}</span></div>;
}
function Table({ cols, rows }: { cols: string[]; rows: (string | number)[][] }) {
  return (<div className="mx-tw"><table className="mx-t hx-t"><thead><tr>{cols.map((c, i) => <th key={c + i} className={i > 1 ? "num" : undefined}>{c}</th>)}</tr></thead>
    <tbody>{rows.map((r, j) => <tr key={j} className={String(r[1]).startsWith("MLS") ? "hx-mls" : undefined}>{r.map((c, i) => <td key={i} className={i > 1 ? "num" : undefined}>{c}</td>)}</tr>)}</tbody></table></div>);
}
const sumRows = (rs: HRow[], f: (r: HRow) => number | null) => rs.reduce((s, r) => s + (f(r) ?? 0), 0);
function Kpis({ rows, label, to }: { rows: HRow[]; label: string; to: string }) {
  if (!rows.length) return null; const sales = sumRows(rows, (r) => r.sales), vol = sumRows(rows, (r) => r.vol);
  return (<div className="hx-kp"><h3 className="serif mx-h">{label}</h3><div className="mx-kpis">
    {[["Sales sides", fmtN(sales), "list " + fmtN(sumRows(rows, (r) => r.list)) + " · buy " + fmtN(sumRows(rows, (r) => r.buy))], ["Sales volume", fmtUsdK(vol), "by side · " + to], ["Avg price", sales ? fmtUsd(vol / sales) : "—", "volume ÷ sides"], ["Rentals", fmtN(sumRows(rows, (r) => r.rentals)), "sides, kept out of sales"]]
      .map(([t, v, s]) => <div className="mx-kpi" key={t}><div className="mx-kpi-t">{t}</div><div className="mx-kpi-v sm serif">{v}</div><div className="mx-kpi-sub">{s}</div></div>)}</div></div>);
}

/* ---------- History tab ---------- */
export default function History({ payload }: { payload: any }) {
  const { agent } = useAgent(); const [scope, setScope] = useScope();
  const b = useMemo(() => buildRows(payload, scope), [payload, scope]);
  if (agent) return <div className="page-body"><h1 className="page-title serif">History</h1><TeamOnly what="History" /></div>;
  const rows = b.rows; const mls = rows.filter((r) => r.src === "mls"), live = rows.filter((r) => r.src === "live");
  const last = rows[rows.length - 1];
  const tbl = [...rows].reverse().map((r) => [r.year, tag(r), fmtN(r.sales), fmtN(r.list), fmtN(r.buy), fmtUsd(r.vol), fmtUsd(r.listVol), fmtUsd(r.buyVol), fmtUsd(r.avg), fmtN(r.rentals), fmtN(r.deals), r.src === "mls" ? fmtN(r.both) : "—"]);  // deals/both are MLS-only reference columns
  return (<div className="page-body hx">
    <h1 className="page-title serif">History</h1>
    <p className="summary">Closed production by year{b.mlsFrom ? ", " + b.mlsFrom : ""} to today. MLS history fills the years before the live tracker starts; one source per year. <a href="#/history-report">Open the multi-year trend report →</a></p>
    {!b.hasHistory ? <Provenance b={b} scope={scope} /> : <>
      <ScopeBar scope={scope} set={setScope} />
      <div className="hx-banner"><b>MLS years ({b.mlsFrom}–{b.mlsTo}): Deb Bly's MLS ID only.</b> Team total = Deb's number for those years. Live tracker from Jan {b.liveStart}. {scope === "team" ? "" : "Deb Bly view: MLS years = every side under her MLS ID (teammates' deals listed under her ID are included); live years = the sides credited to her own Sisu records. Sides are counted the same way in both eras, but what counts as Deb's differs, so her line drops in 2019."}</div>
      <div className="hx-two"><Kpis rows={mls} label={"MLS · " + b.mlsFrom + "–" + b.mlsTo} to="Deb's MLS ID" />{live.length ? <Kpis rows={live} label={"Live tracker · " + b.liveStart + (last?.partial ? "–" + last.year + " YTD" : "–" + (last?.year ?? ""))} to="Sisu" /> : null}</div>
      <div className="mx-charts">
        <BarsChart title="Sales sides by year (list + buy)" rows={rows} series={[{ key: (r) => r.list, color: C.blue, label: "List sides", m: (r) => r.m?.list }, { key: (r) => r.buy, color: C.gold, label: "Buy sides", m: (r) => r.m?.buy }]} ariaLabel="Sales sides by year, list and buy" />
        <BarsChart title="Sales volume by year" rows={rows} money series={[{ key: (r) => r.listVol, color: C.blue, label: "List-side volume", m: (r) => r.m?.listVol }, { key: (r) => r.buyVol, color: C.gold, label: "Buy-side volume", m: (r) => r.m?.buyVol }]} ariaLabel="Sales volume by year, list side and buy side" />
        <LinesChart title="Rentals / leases sides by year (separate from sales)" rows={rows} lines={[{ f: (r) => r.rentals, color: C.charcoal, label: "Rentals (MLS) · leases & referrals (live)", m: (r) => r.m?.rentals }]} />
      </div>
      <h3 className="serif mx-h">By year</h3>
      <Table cols={["Year", "Source", "Sales sides", "List sides", "Buy sides", "Sales volume (by side)", "List-side volume", "Buy-side volume", "Avg price", "Rentals sides*", "Deals (each once, MLS)", "Both-sides deals (MLS)"]} rows={tbl} />
      <p className="mx-note">* Rentals sides: MLS years = Property Type Rental only (rent is not volume, so no rental volume); live years = the tracker's leases and referrals. Rentals are not in any sales column. "Deals (each once)" and "Both-sides deals" are MLS-only reference columns; every sides and volume column counts a both-sides deal as 2 sides with its price on each side, in both eras.</p>
      <Provenance b={b} scope={scope} />
    </>}
  </div>);
}

/* ---------- Multi-year trend report ---------- */
export function TrendReport({ payload }: { payload: any }) {
  const { agent } = useAgent(); const [scope, setScope] = useScope();
  const b = useMemo(() => buildRows(payload, scope), [payload, scope]);
  if (agent) return <div className="page-body"><h1 className="page-title serif">Multi-year trend report</h1><TeamOnly what="The multi-year trend report" /></div>;
  const rows = b.rows;
  const body = rows.map((r, i) => { const star = r.partial ? "*" : ""; const y = (f: (x: HRow) => number | null) => { const v = yoy(rows, i, f); return v === null ? "—" : fmtPct(v, true) + star + (i > 0 && rows[i - 1].src !== r.src ? "†" : ""); };
    const tot = (r.list ?? 0) + (r.buy ?? 0);
    return [r.year, tag(r), fmtN(r.sales), y((x) => x.sales), fmtUsd(r.vol), y((x) => x.vol), fmtUsd(r.avg), tot ? fmtPct((r.list ?? 0) / tot) : "—", tot ? fmtPct((r.buy ?? 0) / tot) : "—", fmtN(r.rentals), y((x) => x.rentals)]; }).reverse();
  return (<div className="page-body hx">
    <h1 className="page-title serif">Multi-year trend report</h1>
    <p className="summary">Year-over-year units, volume, list vs buy mix and rentals, {b.mlsFrom ?? ""} to today. <a href="#/history">← Back to History</a> · <a href="#/myt">Month-by-month tables ({b.mlsFrom ?? 2019}+)</a></p>
    {!b.hasHistory ? <Provenance b={b} scope={scope} /> : <>
      <ScopeBar scope={scope} set={setScope} />
      <div className="hx-banner"><b>MLS years ({b.mlsFrom}–{b.mlsTo}): Deb Bly's MLS ID only.</b> Live tracker from Jan {b.liveStart}. Both eras count a both-sides deal as 2 sides, so year-over-year runs straight through 2018 → 2019 (the source still changes there).</div>
      <div className="mx-charts">
        <BarsChart title="Units: sales sides by year" rows={rows} series={[{ key: (r) => r.sales, color: C.blue, label: "Sales sides", m: (r) => r.m?.sales }]} />
        <BarsChart title="Volume by year" rows={rows} money series={[{ key: (r) => r.vol, color: C.gold, label: "Sales volume (by side)", m: (r) => r.m?.vol }]} />
        <LinesChart title="Year-over-year change: units and volume" pct rows={rows} lines={[{ f: (_r, i) => yoy(rows, i, (x) => x.sales), color: C.blue, label: "Units % change" }, { f: (_r, i) => yoy(rows, i, (x) => x.vol), color: C.gold, label: "Volume % change" }]} />
        <LinesChart title="List vs buy mix: share of sales sides" pct rows={rows} lines={[{ f: (r) => { const t = (r.list ?? 0) + (r.buy ?? 0); return t ? (r.list ?? 0) / t : null; }, color: C.blue, label: "List side %" }, { f: (r) => { const t = (r.list ?? 0) + (r.buy ?? 0); return t ? (r.buy ?? 0) / t : null; }, color: C.gold, label: "Buy side %" }]} />
        <LinesChart title="Rentals / leases sides (separate line)" rows={rows} lines={[{ f: (r) => r.rentals, color: C.charcoal, label: "Rentals (MLS) · leases & referrals (live)", m: (r) => r.m?.rentals }]} />
      </div>
      <h3 className="serif mx-h">By year</h3>
      <Table cols={["Year", "Source", "Units (sales sides)", "Units YoY", "Volume (by side)", "Volume YoY", "Avg price", "List %", "Buy %", "Rentals sides*", "Rentals YoY"]} rows={body} />
      <p className="mx-note">{rows.some((r) => r.partial) ? "* Current year is year to date, so its % change compares part of a year with a full year. " : ""}* Rentals: MLS years = rentals only; live years = leases and referrals. Rentals are never in the units or volume columns. † 2019 is compared with 2018 from MLS (team = Deb's MLS ID only in 2018); rentals change definition there.</p>
      <Provenance b={b} scope={scope} />
    </>}
  </div>);
}

/* ---------- Team view card (Snapshot tab) ---------- */
export function YoYCard() {
  const payload = getHistorySource(); const [m, setM] = usePersist<"u" | "v">("yoy-m", "u", (v) => v === "u" || v === "v");
  const b = useMemo(() => buildRows(payload, "team"), [payload]);
  if (!payload?.history || !b.rows.length) return null;
  const mk = (title: string, money: boolean) => <BarsChart title={title} rows={b.rows} money={money}
    series={money ? [{ key: (r) => r.listVol, color: C.blue, label: "List-side volume", m: (r) => r.m?.listVol }, { key: (r) => r.buyVol, color: C.gold, label: "Buy-side volume", m: (r) => r.m?.buyVol }] : [{ key: (r) => r.list, color: C.blue, label: "List sides", m: (r) => r.m?.list }, { key: (r) => r.buy, color: C.gold, label: "Buy sides", m: (r) => r.m?.buy }]}
    note={"MLS years " + b.mlsFrom + "–" + b.mlsTo + " = Deb Bly's MLS ID only; live tracker from Jan " + b.liveStart + ". Sales only (leases, referrals and rentals excluded, so it will not match Closed Units above when that switch includes them); rentals are on the History tab."} />;
  return (<div className="mx-stack hx-yoy">
    <div className="mx-bar"><h3 className="serif mx-h" style={{ margin: 0 }}>Year over year, {b.mlsFrom} to today</h3>
      <div className="mx-seg">{([["u", "Units"], ["v", "Volume"]] as ["u" | "v", string][]).map(([k, l]) => <button key={k} className={m === k ? "on" : ""} aria-pressed={m === k} onClick={() => setM(k)}>{l}</button>)}</div>
      <a className="hx-link" href="#/history">History tab →</a> <a className="hx-link" href="#/history-report">Trend report →</a></div>
    {m === "u" ? mk("Sales sides by year", false) : mk("Sales volume by year", true)}
  </div>);
}
