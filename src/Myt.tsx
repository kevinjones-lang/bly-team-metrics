// Multi-Year Trends tab: one year x month table per metric, report-month and scope selectors, print layout.
// Data: payload.myt from myt_build.py (tracker metrics first, Bly Team Metrics Tracker sheet fills gaps). Null = no source coverage, shown as an em dash (never zero-filled).
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { usePersist, AgentSelect } from "./agent";
import { AgentPin } from "./agentPin";
import { createPortal } from "react-dom";
import "./myt.css";
import { useChartTip, ChartTip, monthRows, exactN, exactUsd } from "./chartTip";
import { useSorted } from "./kit";

type Metric = { k: string; label: string; tag?: string; conflict?: number; src: string; fmt: string; team?: number; missing?: number; why?: string; agg?: string; num?: string; den?: string; fixed?: string; group: string; flag?: Record<string, string> };
type Grid = (number | null)[][];
const MON = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const MONL = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

function fmt(v: number | null | undefined, f: string): string {
  if (v === null || v === undefined || !isFinite(v)) return "—";
  if (f === "$") return (v < 0 ? "-$" : "$") + Math.round(Math.abs(v)).toLocaleString("en-US");
  if (f === "%") return (v * 100).toFixed(2) + "%";
  if (f === "d") return v.toFixed(2);
  return Number.isInteger(Math.round(v * 100) / 100) ? Math.round(v).toLocaleString("en-US") : v.toFixed(1);
}
function pct(a: number | null, b: number | null): string {
  if (a === null || b === null || !isFinite(a) || !isFinite(b) || b === 0) return "—";
  const p = ((a - b) / Math.abs(b)) * 100; return (p > 0 ? "+" : "") + p.toFixed(1) + "%";
}
const sumN = (xs: (number | null)[]) => { const v = xs.filter((x): x is number => x !== null); return v.length ? v.reduce((a, b) => a + b, 0) : null; };

/** MLS first export year (1997) - 2018 (Kevin 2026-12-15): myt.json keeps years/scopes 2019+ and carries MLS rows in D.mls (team + Deb only, sales/rental sides and volume).
 * Prepend them here; every other metric and scope gets blank rows for those years (no MLS source: shown as a dash, never $0). */
function withMls(d: any) {
  if (!d || !d.mls || !d.mls.years || !d.mls.years.length) return d;
  const n = d.mls.years.length; const pad = () => Array.from({ length: n }, () => Array(12).fill(null));
  const scopes: any = {};
  for (const sc of Object.keys(d.scopes)) { scopes[sc] = {}; for (const v of Object.keys(d.scopes[sc])) { scopes[sc][v] = {};
    for (const k of Object.keys(d.scopes[sc][v])) { const pre = d.mls.scopes?.[sc]?.[v]?.[k]; scopes[sc][v][k] = [...(pre ?? pad()), ...d.scopes[sc][v][k]]; } } }
  return { ...d, years: [...d.mls.years, ...d.years], scopes, liveYear0: d.years[0] };
}

function engine(D: any, scope: string, v: string) {
  const S = D.scopes[scope] || {};
  const raw = (k: string, fixed?: string): Grid | null => { const g = (S[fixed || v] || {})[k]; return g || null; };
  const isTeam = scope === "team";
  // aggregate a base series over a set of month indexes
  const aggBase = (m: Metric | undefined, k: string, yi: number, months: number[], fixed?: string, mode?: string): number | null => {
    const g = raw(k, fixed); if (!g) return null;
    const xs = months.map((i) => g[yi][i]);
    if (mode === "total" && months.length === 12 && isTeam && !xs.some((x) => x !== null)) {
      const a = (D.ann || {})[k]; const t = a ? a[String(D.years[yi])] : undefined; if (t !== undefined && t !== null) return t;  // annual-only source year
    }
    if (k === "agents" || k === "active") {
      if (k === "agents" && mode === "total" && months.length === 12) return xs.some((x) => x !== null) ? D.agents_tot[String(D.years[yi])] ?? null : null;
      const v2 = xs.filter((x): x is number => x !== null); return v2.length ? v2.reduce((a, b) => a + b, 0) / v2.length : null;
    }
    if (m && m.agg === "last") { for (let i = months.length - 1; i >= 0; i--) if (xs[i] !== null) return xs[i]; return null; }
    return sumN(xs);
  };
  const val = (m: Metric, yi: number, months: number[], mode?: string): number | null => {
    if (m.missing) return null;
    if (m.num && m.den) {
      const n = aggBase(undefined, m.num, yi, months, m.fixed, mode), d = aggBase(undefined, m.den, yi, months, m.fixed, mode);
      return n === null || d === null || d === 0 ? null : n / d;
    }
    return aggBase(m, m.k, yi, months, m.fixed, mode);
  };
  return { val, isTeam, mlsScope: !!(D.mls && D.mls.scopes && D.mls.scopes[scope]), has: (m: Metric) => !m.missing && (m.num ? !!raw(m.num, m.fixed) && !!raw(m.den!, m.fixed) : !!raw(m.k, m.fixed)) };
}

function Spark({ rows, years, cur }: { rows: (number | null)[][]; years: number[]; cur: number }) {
  const W = 220, H = 64, P = 4;
  const show = rows.map((r, i) => ({ r, y: years[i] })).filter((x) => x.y <= cur).slice(-3);
  const all = show.flatMap((x) => x.r).filter((x): x is number => x !== null);
  if (!all.length) return <div className="myt-spark empty">no data</div>;
  const lo = Math.min(0, ...all), hi = Math.max(...all) || 1;
  const X = (i: number) => P + (i * (W - 2 * P)) / 11, Yp = (v: number) => H - P - ((v - lo) * (H - 2 * P)) / (hi - lo || 1);
  const col = ["#B9B4A8", "#C0A062", "#00519B"].slice(-show.length);
  return (
    <figure className="myt-spark" aria-label="Monthly trend, last three years">
      <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" role="img">
        {show.map((s, j) => {
          let d = "", pen = false;
          s.r.forEach((x, i) => { if (x === null) { pen = false; return; } d += (pen ? "L" : "M") + X(i).toFixed(1) + " " + Yp(x).toFixed(1); pen = true; });
          return <path key={s.y} d={d} fill="none" stroke={col[j]} strokeWidth={j === show.length - 1 ? 2 : 1.4} vectorEffect="non-scaling-stroke" />;
        })}
      </svg>
      <figcaption>{show.map((s, j) => <span key={s.y}><i style={{ background: col[j] }} />{s.y}</span>)}</figcaption>
    </figure>
  );
}

/** Year totals first year -> report year (Kevin 2026-12-15): MLS years in gold, live years in blue, the report year marked YTD when partial. Only for metrics with MLS history in this scope. */
function YearBars({ rows, D, ry, rep, avg, money }: { rows: { y: number; tot: number | null; months: (number | null)[] }[]; D: any; ry: number; rep: number; avg: boolean; money: boolean }) {
  const W = 300, H = 64, P = 2;
  const { fig, t, bind, close } = useChartTip(); const ex = money ? exactUsd : exactN;
  const pts = rows.filter((r) => r.y <= ry);
  const vals = pts.map((r) => r.tot).filter((x): x is number => x !== null);
  if (!vals.length) return null;
  const hi = Math.max(...vals) || 1, bw = (W - 2 * P) / pts.length;
  const partial = ry === D.cur[0] && rep === D.cur[1];
  const tr = t ? pts[t.i] : null; const srcOf = (y: number) => (isMlsY(D, y) ? "MLS · Deb's ID" : y === ry && partial ? "Live · year to date" : "Live");
  return (
    <figure ref={fig as any} className="myt-ybars ctip-fig" aria-label={"Year " + (avg ? "values" : "totals") + " " + pts[0].y + " to " + ry + "; gold = MLS, Deb's MLS ID only; blue = live tracker"}>
      <svg viewBox={"0 0 " + W + " " + H} preserveAspectRatio="none" role="img">
        {pts.map((r, i) => r.tot === null ? null : <rect key={r.y} x={P + i * bw + 0.5} width={Math.max(bw - 1, 1)} y={H - P - (r.tot / hi) * (H - 2 * P)} height={(r.tot / hi) * (H - 2 * P)} fill={isMlsY(D, r.y) ? "#C0A062" : r.y === ry && partial ? "#8FB3D9" : "#00519B"}><title>{r.y + (isMlsY(D, r.y) ? " (MLS, Deb's MLS ID only)" : "") + (r.y === ry && partial ? " YTD" : "")}</title></rect>)}
        {pts.map((r, i) => <rect key={"h" + r.y} x={P + i * bw} width={bw} y={0} height={H} fill={t && t.i === i ? "rgba(18,21,28,0.10)" : "transparent"} {...bind(i)} />)}
      </svg>
      {t && tr ? <ChartTip x={t.x} pinned={t.pinned} onClose={close} title={String(tr.y)} src={srcOf(tr.y)} lines={[{ label: avg ? "Year" : "Year total", value: ex(tr.tot) }]}
        months={{ cols: [{ label: "Value" }], rows: monthRows([tr.months], ex, false) }} /> : null}
      <figcaption><span>{pts[0].y}</span><span><i style={{ background: "#C0A062" }} />MLS, Deb's ID</span><span><i style={{ background: "#00519B" }} />Live</span><span>{ry}{partial ? " YTD" : ""}</span></figcaption>
    </figure>
  );
}

/** MLS years (1997-2018) only for metrics/scopes that have MLS data; elsewhere they collapse to one "no MLS source" line. */
const isMlsY = (D: any, y: number) => !!(D.src_years && D.src_years[String(y)]);
const hasMls = (m: Metric, E: any, D: any) => !!(E.mlsScope && D.mls_keys && (m.num ? D.mls_keys.includes(m.num) && D.mls_keys.includes(m.den) : D.mls_keys.includes(m.k)));
function tableRows(m: Metric, E: any, D: any, rep: number, ry: number) {
  const years: number[] = D.years.filter((y: number) => y <= ry && (hasMls(m, E, D) || !isMlsY(D, y)));
  const yi = (y: number) => D.years.indexOf(y);
  const mi = rep - 1, all = [...Array(12).keys()], ytd = [...Array(rep).keys()];
  const missing = m.missing || !E.has(m);
  return years.map((y) => {
    const months = all.map((i) => (missing ? null : E.val(m, yi(y), [i])));
    const tot = missing ? null : E.val(m, yi(y), all, "total");
    const pm = mi > 0 ? months[mi - 1] : (yi(y - 1) >= 0 && !missing ? E.val(m, yi(y - 1), [11]) : null);
    const ly = yi(y - 1) >= 0 && !missing ? E.val(m, yi(y - 1), [mi]) : null;
    const yt = missing ? null : E.val(m, yi(y), ytd), lyt = yi(y - 1) >= 0 && !missing ? E.val(m, yi(y - 1), ytd) : null;
    return { y, months, tot, mom: pct(months[mi], pm), yoy: pct(months[mi], ly), ytdp: pct(yt, lyt) };
  });
}

function MetricTable({ m, E, D, rep, ry }: { m: Metric; E: any; D: any; rep: number; ry: number }) {
  const mlsOn = hasMls(m, E, D);
  const years: number[] = D.years.filter((y: number) => y <= ry && (mlsOn || !isMlsY(D, y)));
  const yi = (y: number) => D.years.indexOf(y);
  const mi = rep - 1, all = [...Array(12).keys()], ytd = [...Array(rep).keys()];
  const missing = m.missing || !E.has(m);
  const cell = (y: number, i: number) => (missing ? null : E.val(m, yi(y), [i]));
  const rows = years.map((y) => {
    const months = all.map((i) => cell(y, i));
    const tot = missing ? null : E.val(m, yi(y), all, "total");
    const cm = months[mi];
    const pm = mi > 0 ? months[mi - 1] : (yi(y - 1) >= 0 && !missing ? E.val(m, yi(y - 1), [11]) : null);
    const ly = yi(y - 1) >= 0 && !missing ? E.val(m, yi(y - 1), [mi]) : null;
    const yt = missing ? null : E.val(m, yi(y), ytd), lyt = yi(y - 1) >= 0 && !missing ? E.val(m, yi(y - 1), ytd) : null;
    return { y, months, tot, mom: pct(cm, pm), yoy: pct(cm, ly), ytdp: pct(yt, lyt) };
  });
  const isAvg = m.num || m.k === "agents" || m.k === "active" || m.agg === "last";
  // Sort only (Kevin 2026-10-30): rows are years compared side by side and the table already has a Total column; a sum across years is not a figure anyone uses.
  const { order, head, mark } = useSorted(rows, (r, k) => (k === 0 ? r.y : k <= 12 ? r.months[k - 1] : [r.tot, r.mom, r.yoy, r.ytdp][k - 13]));
  // Kevin 2026-12-15: 10 year rows visible at a time, headings stay put, years scroll inside the table block; opens on the newest 10.
  const sref = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const el = sref.current; if (!el) return;
    const fit = () => {
      const trs = Array.from(el.querySelectorAll<HTMLElement>("tbody tr"));
      if (el.closest(".myt-print") || trs.length <= MYT_ROWS) { el.style.maxHeight = ""; el.classList.remove("myt-vscroll"); return; }
      const th = el.querySelector<HTMLElement>("thead");
      const rh = Math.max(...trs.map((t) => t.getBoundingClientRect().height));
      const hbar = el.offsetHeight - el.clientHeight - 2; // horizontal scrollbar, when there is one
      el.style.maxHeight = Math.ceil((th ? th.getBoundingClientRect().height : 0) + rh * MYT_ROWS + Math.max(hbar, 0) + 2) + "px";
      el.classList.add("myt-vscroll");
    };
    fit(); el.scrollTop = el.scrollHeight;
    window.addEventListener("resize", fit); return () => window.removeEventListener("resize", fit);
  }, [rows.length, ry]);
  return (
    <section className={"myt-metric" + (missing ? " is-missing" : "")}>
      <header className="myt-mh">
        <div>
          <h3 className="serif">{m.label}</h3>
          <p className="myt-src">{missing ? <><b>Missing source.</b> {m.why || "No data for this scope."}</> : m.src}</p>
          {m.tag ? <p className="myt-tags"><span className={"myt-tag " + (m.tag === "Tracker" ? "t" : m.tag === "Bly sheet" ? "s" : m.tag === "Recruiting sheet" ? "r" : "b")}>Source: {m.tag}</span>{m.conflict ? <span className="myt-tag c">Sheet differs &gt;5% (see list above)</span> : null}</p> : null}
        </div>
        {!missing ? <div className="myt-charts">{mlsOn ? <YearBars rows={rows} D={D} ry={ry} rep={rep} avg={!!isAvg} money={m.fmt === "$"} /> : null}<Spark rows={rows.map((r) => r.months)} years={years} cur={ry} /></div> : null}
      </header>
      <div ref={sref} className="myt-scroll" tabIndex={0} role="region" aria-label={m.label + " by year and month (scroll for more years)"}>
        <table className="myt-table">
          <thead><tr><th className="yr" {...head(0)}>Year{mark(0)}</th>{MON.map((x, i) => <th key={x} className={i === mi ? "sel" : ""} {...head(i + 1)}>{x}{mark(i + 1)}</th>)}
            <th className="tot" {...head(13)}>{isAvg ? (m.agg === "last" ? "Dec / last" : "Year") : "Total"}{mark(13)}</th><th className="chg" {...head(14)}>MOM %{mark(14)}<small>{MON[mi]}</small></th><th className="chg" {...head(15)}>YOY %{mark(15)}<small>{MON[mi]}</small></th><th className="chg" {...head(16)}>YTD %{mark(16)}<small>Jan–{MON[mi]}</small></th></tr></thead>
          <tbody>{!mlsOn && E.mlsScope && D.liveYear0 && D.years[0] < D.liveYear0 ? <tr className="myt-mlsrow"><th className="yr">{D.years[0]}–{D.liveYear0 - 1}<small className="myt-mlsy"> MLS</small></th><td colSpan={16} className="myt-mlsnone">No MLS source for this metric{m.fmt === "$" ? " (no GCI or dollar data in MLS)" : ""}: blank, not zero.</td></tr> : null}
            {order.map((j) => rows[j]).map((r) => (
            <tr key={r.y} className={(r.y === ry ? "cur" : "") + (D.src_years && D.src_years[String(r.y)] ? " myt-mlsrow" : "")}><th className="yr">{r.y}{D.src_years && D.src_years[String(r.y)] ? <small className="myt-mlsy" title={D.src_years[String(r.y)]}>MLS · Deb's ID</small> : null}</th>
              {r.months.map((x, i) => <td key={i} className={i === mi ? "sel" : ""}>{fmt(x, m.fmt)}</td>)}
              <td className="tot">{fmt(r.tot, m.fmt)}{m.flag && m.flag[String(r.y)] ? <sup className="myt-flag" title={m.flag[String(r.y)]}>*</sup> : null}</td><td className={"chg " + sign(r.mom)}>{r.mom}</td><td className={"chg " + sign(r.yoy)}>{r.yoy}</td><td className={"chg " + sign(r.ytdp)}>{r.ytdp}</td></tr>))}
          </tbody>
        </table>
      </div>
      {m.flag ? Object.entries(m.flag).map(([y, t]) => <p key={y} className="myt-flagnote">* {y}: {t}</p>) : null}
    </section>
  );
}
const MYT_ROWS = 10;
const sign = (s: string) => (s.startsWith("+") ? "up" : s.startsWith("-") ? "down" : "");

function Report({ D, scope, v, rep, ry, groups, sel }: { D: any; scope: string; v: string; rep: number; ry: number; groups: string[]; sel: Set<string> }) {
  const E = useMemo(() => engine(D, scope, v), [D, scope, v]);
  const ms: Metric[] = D.metrics.filter((m: Metric) => (scope === "team" || !m.team) && groups.includes(m.group) && sel.has(m.k));
  const byG: Record<string, Metric[]> = {};
  ms.forEach((m) => (byG[m.group] = byG[m.group] || []).push(m));
  return (
    <div className="myt-report">
      <div className="myt-head">
        <div className="myt-head-l"><div className="myt-kicker">{scope === "team" ? "Team Multi-Year Trends" : "Multi-Year Trends"}</div>
          <h2 className="serif">{scope === "team" ? "The Bly Team" : scope}</h2>
          <div className="myt-month serif">{MONL[rep - 1]} {ry}</div></div>
        <div className="myt-head-r">
          <div>The Bly Team · eXp Realty</div>
          <div>*MOM = {MON[rep - 1]} vs prior month · YOY = {MON[rep - 1]} vs same month prior year · YTD = Jan–{MON[rep - 1]} vs the same months of the prior year</div>
          <div>{sel.size >= D.metrics.length ? "All metrics" : `${ms.length} selected metrics · ${Object.keys(byG).join(", ") || "none"}`}</div>
          <div>Leases &amp; referrals {v === "all" ? "included" : "excluded"} · Data as of {D.generated}{ry === D.cur[0] && rep === D.cur[1] ? " (month to date)" : ""}</div>
        </div>
      </div>
      {Object.entries(byG).map(([g, list]) => (
        <div key={g} className="myt-group"><h2 className="myt-gh serif">{g}</h2>{E.mlsScope && list.some((m) => hasMls(m, E, D)) ? <p className="myt-mlsband"><b>{D.years[0]}–{D.liveYear0 - 1}: MLS, Deb's MLS ID only</b> (gold rows and bars; HAR sold export, a both-sides deal = 2 sides, rentals = sides only). Live tracker from {D.liveYear0}. Metrics with no MLS source (listings taken, GCI, per-agent) stay blank for those years, not $0.</p> : null}{list.map((m) => <MetricTable key={m.k} m={m} E={E} D={D} rep={rep} ry={ry} />)}</div>))}
    </div>
  );
}

const PRESETS: { id: string; label: string; groups?: string[] }[] = [
  { id: "all", label: "All" },
  { id: "production", label: "Production", groups: ["Pipeline", "Production"] },
  { id: "money", label: "Money", groups: ["GCI & company dollar", "P&L"] },
  { id: "recruiting", label: "Recruiting", groups: ["Agents & recruiting"] },
  { id: "activity", label: "Activity", groups: ["Leads & activity", "ISA"] },
  { id: "isa", label: "ISA", groups: ["ISA"] },
];
const LS = "myt.metrics.v1";
function initialSel(D: any): Set<string> {
  const all: string[] = D ? D.metrics.map((m: Metric) => m.k) : [];
  try {
    const q = new URLSearchParams(window.location.search).get("myt");
    if (q) return new Set(q.split(",").filter((k) => all.includes(k)));
    const ls = localStorage.getItem(LS);
    if (ls) { const v = JSON.parse(ls); if (Array.isArray(v)) return new Set(v.filter((k: string) => all.includes(k))); }
  } catch { /* ignore */ }
  return new Set(all);
}
function saveBlob(blob: Blob, name: string) {
  const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = name;
  document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}
const fileBase = (scope: string, ry: number, rep: number) => `Bly_Team_MYT_${(scope === "team" ? "Team" : scope).replace(/[^A-Za-z0-9]+/g, "_")}_${ry}-${String(rep).padStart(2, "0")}`;
function exportRows(D: any, scope: string, v: string, rep: number, ry: number, list: Metric[]) {
  const E = engine(D, scope, v);
  return list.map((m) => ({ m, rows: tableRows(m, E, D, rep, ry) }));
}
const raw2 = (x: number | null, f: string) => (x === null || x === undefined || !isFinite(x) ? null : f === "%" ? Math.round(x * 10000) / 10000 : Math.round(x * 100) / 100);

function Picker({ D, scopeMetrics, sel, setSel, onClose }: { D: any; scopeMetrics: Metric[]; sel: Set<string>; setSel: (s: Set<string>) => void; onClose: () => void }) {
  const [q, setQ] = useState("");
  const groups: string[] = Array.from(new Set(scopeMetrics.map((m) => m.group)));
  const shown = (m: Metric) => !q || (m.label + " " + m.group).toLowerCase().includes(q.toLowerCase());
  const setMany = (ks: string[], on: boolean) => { const n = new Set(sel); ks.forEach((k) => (on ? n.add(k) : n.delete(k))); setSel(n); };
  const preset = (p: typeof PRESETS[number]) => setSel(new Set(D.metrics.filter((m: Metric) => !p.groups || p.groups.includes(m.group)).map((m: Metric) => m.k)));
  const nSel = scopeMetrics.filter((m) => sel.has(m.k)).length;
  return (
    <div className="myt-pick-wrap" role="dialog" aria-modal="true" aria-label="Choose metrics" onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="myt-pick">
        <div className="myt-pick-h"><b className="serif">Choose metrics</b><span>{nSel} of {scopeMetrics.length} selected</span><button className="myt-x" onClick={onClose} aria-label="Close">×</button></div>
        <input className="myt-search" type="search" placeholder="Search metrics" value={q} onChange={(e) => setQ(e.target.value)} />
        <div className="myt-presets">{PRESETS.map((p) => <button key={p.id} onClick={() => preset(p)}>{p.label}</button>)}
          <button onClick={() => setMany(scopeMetrics.map((m) => m.k), false)}>None</button></div>
        <div className="myt-pick-list">
          {groups.map((g) => { const gm = scopeMetrics.filter((m) => m.group === g && shown(m)); if (!gm.length) return null; return (
            <fieldset key={g} className="myt-pick-g"><legend>{g}<span><button onClick={() => setMany(gm.map((m) => m.k), true)}>All</button><button onClick={() => setMany(gm.map((m) => m.k), false)}>None</button></span></legend>
              {gm.map((m) => <label key={m.k} className="myt-pick-i"><input type="checkbox" checked={sel.has(m.k)} onChange={(e) => setMany([m.k], e.target.checked)} />{m.label}</label>)}
            </fieldset>); })}
        </div>
        <div className="myt-pick-f"><button className="primary" onClick={onClose}>Show {nSel} metrics</button></div>
      </div>
    </div>
  );
}

const lkey = (s: string) => s.toLowerCase().replace(/[^a-z]/g, "");
export default function Myt({ data, lrOn = true, agent, setAgent, agentList }: { data: any; lrOn?: boolean; agent?: string | null; setAgent?: (a: string | null) => void; agentList?: string[] }) {
  const D = useMemo(() => withMls(data), [data]);
  const [scope0, setScope] = usePersist("ms", "team");
  const aScope = agent && D ? Object.keys(D.scopes).find((k) => k !== "team" && lkey(k) === lkey(agent)) : undefined;
  const scope = agent ? (aScope ?? "team") : setAgent ? "team" : scope0;
  const [ym, setYm] = usePersist("ym", D ? `${D.cur[0]}-${String(D.cur[1]).padStart(2, "0")}` : "");
  const groupsAll: string[] = D ? Array.from(new Set(D.metrics.map((m: Metric) => m.group))) : [];
  const [grp, setGrp] = usePersist("mg", "all");
  const [printing, setPrinting] = useState(false);
  const [sel, setSelRaw] = useState<Set<string>>(() => initialSel(D));
  const [pick, setPick] = useState(false);
  const [dl, setDl] = useState(false);
  const [msg, setMsg] = useState("");
  const confSort = useSorted((D?.conflicts || []) as any[], (c: any, k: number) => [c.metric, c.year, c.months, c.tracker, c.sheet, c.diff_pct][k]);
  const setSel = (n: Set<string>) => { setSelRaw(n); try { localStorage.setItem(LS, JSON.stringify([...n])); } catch { /* ignore */ } };
  useEffect(() => {
    const after = () => { setPrinting(false); document.body.classList.remove("myt-printing"); };
    window.addEventListener("afterprint", after); return () => window.removeEventListener("afterprint", after);
  }, []);
  if (!D) return <div className="section"><h2 className="serif">Multi-Year Trends</h2><p className="caption">Multi-year data is not in this snapshot yet. It is added by the next daily pipeline run.</p></div>;
  const opts: string[] = [];
  const y0 = D.mls && D.mls.scopes && D.mls.scopes[scope] ? D.years[0] : (D.liveYear0 ?? D.years[0]);
  for (let y = D.cur[0]; y >= y0; y--) for (let m = 12; m >= 1; m--) if (y < D.cur[0] || m <= D.cur[1]) opts.push(`${y}-${String(m).padStart(2, "0")}`);
  const ry = +ym.slice(0, 4), rep = +ym.slice(5, 7);
  const scopes = ["team", ...Object.keys(D.scopes).filter((s) => s !== "team" && !/^(jesse jones|ralph\b)/i.test(s.trim()) && (!agentList || agentList.some((a) => lkey(a) === lkey(s))))];
  if (agent && !aScope) return <div className="section"><h2 className="serif">Multi-Year Trends · {agent}</h2><p className="caption">— No Multi-Year Trends rows for this agent in this snapshot.</p></div>;
  const groups = grp === "all" ? groupsAll : [grp];
  const scopeMetrics: Metric[] = D.metrics.filter((m: Metric) => scope === "team" || !m.team);
  const chosen = scopeMetrics.filter((m) => sel.has(m.k) && groups.includes(m.group));
  const shareLink = () => {
    const u = new URL(window.location.href); u.searchParams.set("myt", [...sel].join(","));
    navigator.clipboard?.writeText(u.toString()).then(() => setMsg("View link copied"), () => setMsg(u.toString())); setDl(false);
  };
  const doCsv = () => {
    const esc = (x: any) => { const t = x === null || x === undefined ? "" : String(x); return /[",\n]/.test(t) ? '"' + t.replace(/"/g, '""') + '"' : t; };
    const out: string[] = [`The Bly Team - Multi-Year Trends,${esc(scope === "team" ? "The Bly Team" : scope)},${MONL[rep - 1]} ${ry},Data as of ${D.generated}`, ""];
    exportRows(D, scope, v, rep, ry, chosen).forEach(({ m, rows }) => {
      out.push(esc(m.label) + "," + esc(m.group) + "," + esc("Source: " + (m.tag || "")));
      out.push(["Year", ...MON, "Total", "MOM %", "YOY %", "YTD %"].join(","));
      rows.forEach((r) => out.push([r.y, ...r.months.map((x) => raw2(x, m.fmt)), raw2(r.tot, m.fmt), r.mom, r.yoy, r.ytdp].map(esc).join(",")));
      if (m.flag) Object.entries(m.flag).forEach(([y, t]) => out.push(esc(`* ${y}: ${t}`)));
      out.push("");
    });
    saveBlob(new Blob(["\ufeff" + out.join("\r\n")], { type: "text/csv;charset=utf-8" }), fileBase(scope, ry, rep) + ".csv"); setDl(false);
  };
  const doXlsx = async () => {
    setDl(false); setMsg("Preparing Excel file…");
    const { default: writeExcelFile } = await import("write-excel-file/browser");
    const used = new Set<string>();
    const sheets = exportRows(D, scope, v, rep, ry, chosen).map(({ m, rows }) => {
      let name = m.label.replace(/[\\/?*[\]:]/g, " ").replace(/\s+/g, " ").slice(0, 31).trim(); let i = 2; while (used.has(name)) name = name.slice(0, 28) + " " + i++; used.add(name);
      const fm = m.fmt === "$" ? "$#,##0;-$#,##0" : m.fmt === "%" ? "0.00%" : m.fmt === "d" ? "0.00" : "#,##0.##";
      const head = (t: string) => ({ value: t, fontWeight: "bold", backgroundColor: "#F3EFE6" });
      const data: any[] = [
        [{ value: "The Bly Team · Multi-Year Trends", fontWeight: "bold", color: "#00519B" }],
        [{ value: `${m.label} · ${scope === "team" ? "The Bly Team" : scope} · ${MONL[rep - 1]} ${ry} · data as of ${D.generated}` }],
        [{ value: `Source: ${m.tag || ""}. ${m.src || ""}`.slice(0, 900) }],
        [],
        ["Year", ...MON, "Total", "MOM %", "YOY %", "YTD %"].map(head),
        ...rows.map((r) => [{ value: r.y, fontWeight: "bold" }, ...r.months.map((x) => { const v2 = raw2(x, m.fmt); return v2 === null ? null : { value: v2, type: Number, format: fm }; }), (() => { const v2 = raw2(r.tot, m.fmt); return v2 === null ? null : { value: v2, type: Number, format: fm, fontWeight: "bold" }; })(), { value: r.mom }, { value: r.yoy }, { value: r.ytdp }]),
        ...(m.flag ? Object.entries(m.flag).map(([y, t]) => [{ value: `* ${y}: ${t}`, color: "#A3332B" }]) : []),
      ];
      return { data, sheet: name, columns: [{ width: 8 }, ...MON.map(() => ({ width: 12 })), { width: 14 }, { width: 9 }, { width: 9 }, { width: 9 }], stickyRowsCount: 5 };
    });
    if (!sheets.length) { setMsg("No metrics selected"); return; }
    try { const blob = await (writeExcelFile as any)(sheets).toBlob(); saveBlob(blob, fileBase(scope, ry, rep) + ".xlsx"); setMsg(""); }
    catch (e: any) { setMsg("Excel export failed: " + (e?.message || e)); }
  };
  const doPrint = () => { setPrinting(true); document.body.classList.add("myt-printing"); setTimeout(() => window.print(), 60); };
  const conf: any[] = D.conflicts || [], notes: string[] = D.sheet_notes || [];
  const v = lrOn ? "all" : "x";
  return (
    <div className="myt">
      {setAgent || agent ? <AgentPin><AgentSelect /></AgentPin> : (
        <AgentPin>
          <label className="agentsel"><span>Scope</span>
            <select value={scope} onChange={(e) => setScope(e.target.value)} aria-label="Select agent">
              {scopes.map((s) => <option key={s} value={s}>{s === "team" ? "The Bly Team (company)" : s}</option>)}
            </select>
          </label>
        </AgentPin>
      )}
      <div className="section myt-controls">
        <h2 className="serif">Multi-Year Trends</h2>
        <p className="caption">{D.mls_note ? <>{D.mls_note} Live tracker from {D.liveYear0}. Both eras count a deal where we had both sides as 2 sides, volume on each side. </> : null}Yearly view: <a href="#/history">History</a> and the <a href="#/history-report">multi-year trend report</a>.</p>
        <p className="caption">One table per metric, a row for each year since {D.years[0]} ({D.liveYear0 ? D.years[0] + "–" + (D.liveYear0 - 1) + " from MLS, Deb's MLS ID only; " + D.liveYear0 + " on from the tracker" : "as far back as Sisu goes"}), Jan–Dec, the year total, and MOM, YOY and YTD change for the report month. A dash (—) means no source covers that month. It is not a zero. Leases and referrals follow the global toggle in Filters. Each table is tagged with its source: Tracker (Sisu, FUB, eXp file, P&amp;L), Recruiting sheet (By The Numbers, snapshot {D.asof?.recruiting}), Bly sheet (Bly Team Metrics Tracker, snapshot {D.asof?.sheet}), or a combination. Tracker numbers win wherever they cover the same month; for recruiting, the recruiting sheet wins over the Bly sheet; the Bly sheet fills the rest. Recruiting tables show counts only.</p>
        <div className="myt-ctl">
          <label>Report month<select value={ym} onChange={(e) => setYm(e.target.value)}>{opts.map((o) => <option key={o} value={o}>{MONL[+o.slice(5) - 1]} {o.slice(0, 4)}</option>)}</select></label>
          <label>Section<select value={grp} onChange={(e) => setGrp(e.target.value)}><option value="all">All sections</option>{groupsAll.map((g) => <option key={g} value={g}>{g}</option>)}</select></label>
          <button className="myt-pick-btn" onClick={() => setPick(true)} aria-haspopup="dialog">Metrics · {chosen.length} of {scopeMetrics.filter((m) => groups.includes(m.group)).length}</button>
          <div className="myt-dl">
            <button className="primary myt-print-btn" onClick={() => setDl(!dl)} aria-haspopup="menu" aria-expanded={dl}>Download ▾</button>
            {dl ? <div className="myt-dl-menu" role="menu">
              <button role="menuitem" onClick={() => { setDl(false); doPrint(); }}>PDF (print view)</button>
              <button role="menuitem" onClick={doXlsx}>Excel (.xlsx, one sheet per metric)</button>
              <button role="menuitem" onClick={doCsv}>CSV</button>
              <button role="menuitem" onClick={shareLink}>Copy link to this view</button>
            </div> : null}
          </div>
        </div>
        {msg ? <p className="caption myt-msg" role="status">{msg}</p> : null}
        {scope !== "team" ? <p className="caption">Agent view shows agent-level Sisu metrics and the agent's eXp team share. Team-only metrics (agent count, recruiting, P&amp;L, FUB totals, ISA) appear under The Bly Team.</p> : null}
        {conf.length || notes.length ? <details className="myt-missing"><summary>Tracker vs Bly sheet: {conf.length} differences over 5% · sheet corrections applied ({notes.length})</summary>
          <ul>{notes.map((n: string, i: number) => <li key={"n" + i}>{n}</li>)}</ul>
          <div className="myt-scroll"><table className="myt-table myt-conf"><thead><tr>{["Metric", "Year", "Months", "Tracker (used)", "Bly sheet", "Diff"].map((h, k) => <th key={h} className={k ? undefined : "yr"} {...confSort.head(k)}>{h}{confSort.mark(k)}</th>)}</tr></thead>
            <tbody>{confSort.order.map((j) => conf[j]).map((c: any, i: number) => { const f = /Volume|GCI|Dollar|Income|Profit|Expenses/.test(c.metric) ? "$" : "n"; return <tr key={i}><th className="yr">{c.metric}</th><td>{c.year}</td><td>{c.months}</td><td>{fmt(c.tracker, f)}</td><td>{fmt(c.sheet, f)}</td><td>{(c.diff_pct > 0 ? "+" : "") + c.diff_pct}%</td></tr>; })}</tbody></table></div></details> : null}
      </div>
      <Report D={D} scope={scope} v={v} rep={rep} ry={ry} groups={groups} sel={sel} />
      {pick ? createPortal(<Picker D={D} scopeMetrics={scopeMetrics} sel={sel} setSel={setSel} onClose={() => setPick(false)} />, document.body) : null}
      {printing ? createPortal(<div className="myt-print"><Report D={D} scope={scope} v={v} rep={rep} ry={ry} groups={groups} sel={sel} /></div>, document.body) : null}
    </div>
  );
}
