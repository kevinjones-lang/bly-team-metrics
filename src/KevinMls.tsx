// "Kevin · My MLS History": Kevin Jones' own pre-Bly MLS production, by year and by brokerage office.
// This file contains NO data. The numbers live in Supabase public.kevin_mls_history; row-level security lets only Kevin's signed-in
// identity (public.is_kevin()) read them, so every other session, admin or anonymous request gets zero rows.
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import "./mainscreen.css";
import "./history.css";
import "./myt.css";
import { supabase } from "./sb";
import { useAgent, TeamOnly } from "./agent";
import { useChartTip, ChartTip, monthRows, exactN, exactUsd } from "./chartTip";

const ok = (v: any): v is number => typeof v === "number" && Number.isFinite(v);
const PAL = ["#00519B", "#C0A062", "#12151C", "#7A9E7E", "#9C5B5B"];
const MYT_ROWS = 10;
const AUSTIN = "Austin Jones at KWCL (credited to Kevin)";

/** True only when the server says the signed-in user is Kevin (public.is_kevin()). Anything else, including an error, is false. */
export function useIsKevin(uid?: string): boolean {
  const [k, setK] = useState(false);
  useEffect(() => {
    let off = false; setK(false);
    supabase.auth.getSession().then(({ data }) => { if (!data.session) return; return supabase.rpc("is_kevin").then(({ data: d, error }) => { if (!off) setK(!error && d === true); }); }).catch(() => { if (!off) setK(false); });
    return () => { off = true; };
  }, [uid]);
  return k;
}

type Off = { id: string; name: string; first_close: string; last_close: string } & Record<string, any>;
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const dfmt = (iso: string) => { const [y, m, d] = iso.split("-"); return MONTHS[+m - 1] + " " + +d + ", " + y; };

function StackChart({ years, offices, color, money }: { years: any[]; offices: Off[]; color: (id: string) => string; money: boolean }) {
  const W = 720, H = 250, pl = money ? 64 : 38, pr = 8, pt = 10, pb = 26;
  const key = money ? "sales_volume" : "sales_sides", mkey = money ? "sales_volume" : "sales_sides";
  const tot = years.map((y) => (y.sales_sides === null ? 0 : y[key] as number)); const max = Math.max(1, ...tot) * 1.08; const n = years.length; const bw = (W - pl - pr) / Math.max(1, n);
  const Y = (v: number) => pt + (H - pt - pb) * (1 - v / max); const ex = money ? exactUsd : exactN;
  const { fig, t, bind, close } = useChartTip(); const ty = t ? years[t.i] : null;
  const ticks = [0, 0.25, 0.5, 0.75, 1].map((q) => (max / 1.08) * q);
  return (<figure className="mx-chart hx-chart ctip-fig" ref={fig as any}>
    <figcaption className="serif">{money ? "Sales volume by year (by side), colored by brokerage" : "Sales sides by year, colored by brokerage"}</figcaption>
    <svg viewBox={"0 0 " + W + " " + H} role="img" aria-label={money ? "Sales volume by year and brokerage" : "Sales sides by year and brokerage"}>
      {ticks.map((q, i) => <g key={i}><line x1={pl} x2={W - pr} y1={Y(q)} y2={Y(q)} stroke="#E6E2D8" /><text x={pl - 4} y={Y(q) + 3} textAnchor="end" className="mx-ax">{money ? "$" + Math.round(q).toLocaleString("en-US") : Math.round(q)}</text></g>)}
      {years.map((y, i) => { let acc = 0; return (<g key={y.year}>
        {offices.map((o) => { const v = y.offices?.[o.id]?.[key] ?? 0; const y0 = Y(acc), y1 = Y(acc + v); acc += v; return <rect key={o.id} x={pl + i * bw + bw * 0.14} width={bw * 0.72} y={y1} height={Math.max(0, y0 - y1)} fill={color(o.id)} />; })}
        {y.gap ? <text x={pl + i * bw + bw / 2} y={H - pb - 4} textAnchor="middle" className="mx-ax">—</text> : null}
        <text x={pl + i * bw + bw / 2} y={H - 8} textAnchor="middle" className="mx-ax">{y.year}</text></g>); })}
      {years.map((y, i) => <rect key={"h" + y.year} x={pl + i * bw} width={bw} y={pt} height={H - pt - pb} fill={t && t.i === i ? "rgba(0,81,155,0.06)" : "transparent"} {...bind(i)}><title>{String(y.year)}</title></rect>)}
    </svg>
    {t && ty ? <ChartTip x={t.x} pinned={t.pinned} onClose={close} title={String(ty.year)} src="MLS · Kevin's ID"
      lines={ty.gap ? [{ label: "No records in the export for this year", value: "—" }] : [...offices.filter((o) => ty.offices?.[o.id]).map((o) => ({ label: o.name, value: ex(ty.offices[o.id][key]), color: color(o.id) })), ...(offices.length > 1 ? [{ label: "Total", value: ex(ty[key]) }] : []), ...(ty.split && ty.split.austin?.[key] ? [{ label: "of which yours", value: ex(ty.split.own[key]) }, { label: "of which " + AUSTIN, value: ex(ty.split.austin[key]) }] : [])]}
      months={ty.gap ? null : { cols: [...offices.filter((o) => ty.offices?.[o.id]).map((o) => ({ label: o.id, color: color(o.id) })), ...(offices.length > 1 ? [{ label: "Total" }] : [])],
        rows: monthRows([...offices.filter((o) => ty.offices?.[o.id]).map((o) => ty.offices[o.id].months?.[mkey]), ...(offices.length > 1 ? [ty.months?.[mkey]] : [])], ex, false) }} /> : null}
    <div className="mx-legend">{offices.map((o) => <span key={o.id}><i style={{ background: color(o.id) }} />{o.name}</span>)}<span className="muted">— = no records in the export that year</span></div>
  </figure>);
}

function useTenRows(n: number) {
  const ref = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const el = ref.current; if (!el) return;
    const fit = () => {
      const trs = Array.from(el.querySelectorAll<HTMLElement>("tbody tr"));
      if (trs.length <= MYT_ROWS) { el.style.maxHeight = ""; el.classList.remove("myt-vscroll"); return; }
      const th = el.querySelector<HTMLElement>("thead"); const rh = Math.max(...trs.map((x) => x.getBoundingClientRect().height));
      const hbar = el.offsetHeight - el.clientHeight - 2;
      el.style.maxHeight = Math.ceil((th ? th.getBoundingClientRect().height : 0) + rh * MYT_ROWS + Math.max(hbar, 0) + 2) + "px"; el.classList.add("myt-vscroll");
    };
    fit(); el.scrollTop = el.scrollHeight; window.addEventListener("resize", fit); return () => window.removeEventListener("resize", fit);
  }, [n]);
  return ref;
}

function Body({ P }: { P: any }) {
  const offices: Off[] = P.offices; const color = (id: string) => PAL[Math.max(0, offices.findIndex((o) => o.id === id)) % PAL.length];
  const y0 = P.years[0].year, y1 = P.years[P.years.length - 1].year; const byY = new Map<number, any>(P.years.map((y: any) => [y.year, y]));
  const years: any[] = []; const gaps: number[] = [];
  for (let y = y0; y <= y1; y++) { const r = byY.get(y); if (r) years.push(r); else { years.push({ year: y, gap: true, sales_sides: null }); gaps.push(y); } }
  const T = P.totals; const sref = useTenRows(years.length);
  const cell = (v: any, f: (x: any) => string) => (v === null || v === undefined ? "—" : f(v));
  return (<>
    <div className="hx-banner"><b>Private: visible only to you.</b> Your own MLS production (under your MLS ID), {y0}–{y1}, before and outside The Bly Team. {P.austin ? <>Includes <b>{AUSTIN}</b>: Austin Jones' sides while the office on his side was KWCL01, each credited to you as that side (deduped by listing and side, so nothing counts twice; where you had the other side it is a both-sides deal). </> : null}It is not in any team total, the History tab, Multi-Year Trends or any agent view. {P.note.includes("Sides") ? "Sides = list side + buy side; a deal with both sides counts 2 sides with its price on each side. Rentals are a separate line (sides only; MLS Close Price on a rental is monthly rent). No GCI or commission exists in this data and none is estimated." : ""}</div>
    <div className="mx-kpis">{[["Sales sides", exactN(T.sales_sides), "list " + exactN(T.list_sides) + " · buy " + exactN(T.buy_sides)], ["Sales volume (by side)", exactUsd(T.sales_volume), "list " + exactUsd(T.list_volume) + " · buy " + exactUsd(T.buy_volume)], ["Avg price", exactUsd(T.avg_price), "volume ÷ sides"], ["Rentals", exactN(T.rental_sides), "sides, kept out of sales"], ["Deals (each once)", exactN(T.sales_deals), exactN(T.both_side_deals) + " with both sides"]]
      .map(([a, b, c]) => <div className="mx-kpi" key={a}><div className="mx-kpi-t">{a}</div><div className="mx-kpi-v sm serif">{b}</div><div className="mx-kpi-sub">{c}</div></div>)}</div>
    <div className="mx-charts"><StackChart years={years} offices={offices} color={color} money={false} /><StackChart years={years} offices={offices} color={color} money /></div>
    <h3 className="serif mx-h">By brokerage office</h3>
    <div className="mx-tw"><table className="mx-t hx-t"><thead><tr><th>Brokerage (office on your side)</th><th>Office ID</th><th>First close</th><th>Last close</th><th className="num">Sales sides</th><th className="num">List</th><th className="num">Buy</th><th className="num">Volume (by side)</th><th className="num">Avg price</th><th className="num">Rentals sides*</th><th className="num">Deals (each once)</th><th className="num">Both-sides deals</th></tr></thead>
      <tbody>{offices.map((o) => <tr key={o.id}><td><i style={{ display: "inline-block", width: 9, height: 9, borderRadius: 2, marginRight: 6, background: color(o.id) }} />{o.name}</td><td>{o.id}</td><td>{dfmt(o.first_close)}</td><td>{dfmt(o.last_close)}</td><td className="num">{exactN(o.sales_sides)}</td><td className="num">{exactN(o.list_sides)}</td><td className="num">{exactN(o.buy_sides)}</td><td className="num">{exactUsd(o.sales_volume)}</td><td className="num">{exactUsd(o.avg_price)}</td><td className="num">{exactN(o.rental_sides)}</td><td className="num">{exactN(o.sales_deals)}</td><td className="num">{exactN(o.both_side_deals)}</td></tr>)}</tbody></table></div>
    <h3 className="serif mx-h">By year</h3>
    <div ref={sref} className="myt-scroll" tabIndex={0} role="region" aria-label="Your MLS production by year (scroll for more years)"><table className="myt-table" style={{ minWidth: 1320 }}>
      <thead><tr><th className="yr">Year</th><th>Brokerage</th><th>Sales sides</th><th>Yours: sales · rentals</th><th>{AUSTIN}: sales · rentals</th><th>List sides</th><th>Buy sides</th><th>Volume (by side)</th><th>List-side volume</th><th>Buy-side volume</th><th>Avg price</th><th>Rentals sides*</th><th>Deals (each once)</th><th>Both-sides deals</th></tr></thead>
      <tbody>{years.map((r) => <tr key={r.year} className={r.gap ? "myt-mlsrow" : ""}><th className="yr">{r.year}</th>
        {r.gap ? <td colSpan={13} className="myt-mlsnone">No records in the export for {r.year} (not zero; the export may not cover it).</td> : <>
          <td style={{ textAlign: "left" }}>{Object.keys(r.offices).map((id) => offices.find((o) => o.id === id)?.id).join(" + ")}</td>
          <td>{exactN(r.sales_sides)}</td><td>{exactN(r.split?.own?.sales_sides)} · {exactN(r.split?.own?.rental_sides)}</td><td>{exactN(r.split?.austin?.sales_sides)} · {exactN(r.split?.austin?.rental_sides)}</td><td>{exactN(r.list_sides)}</td><td>{exactN(r.buy_sides)}</td><td>{exactUsd(r.sales_volume)}</td><td>{exactUsd(r.list_volume)}</td><td>{exactUsd(r.buy_volume)}</td><td>{cell(r.avg_price, exactUsd)}</td><td>{exactN(r.rental_sides)}</td><td>{exactN(r.sales_deals)}</td><td>{exactN(r.both_side_deals)}</td></>}</tr>)}</tbody></table></div>
    {P.austin ? <p className="mx-note"><b>Yours vs {AUSTIN}</b>, all years: sales sides {exactN(P.years.reduce((a: number, y: any) => a + (y.split?.own?.sales_sides ?? 0), 0))} vs {exactN(P.years.reduce((a: number, y: any) => a + (y.split?.austin?.sales_sides ?? 0), 0))}; volume {exactUsd(P.years.reduce((a: number, y: any) => a + (y.split?.own?.sales_volume ?? 0), 0))} vs {exactUsd(P.years.reduce((a: number, y: any) => a + (y.split?.austin?.sales_volume ?? 0), 0))}; rental sides {exactN(P.years.reduce((a: number, y: any) => a + (y.split?.own?.rental_sides ?? 0), 0))} vs {exactN(P.years.reduce((a: number, y: any) => a + (y.split?.austin?.rental_sides ?? 0), 0))}. Your manual adds count as yours.</p> : null}
    <p className="mx-note">* Rentals sides: Property Type Rental only; rent is not volume, so no rental volume. "Deals (each once)" and "Both-sides deals" are reference columns; every sides and volume column counts a both-sides deal as 2 sides with its price on each side.{gaps.length ? " Years with no records (" + gaps.join(", ") + ") are shown as — rather than 0." : ""}</p>
    <div className="hx-foot"><p><b>Office names merged.</b> {P.office_names_merged.map((m: any) => m.office_id + " → " + m.canonical + " (" + m.spellings_merged.map((s: any) => "\"" + s.as_written + "\" ×" + s.rows).join(", ") + ")").join("; ")}.</p>
      {P.manual_adds?.length ? <p><b>Manual adds (your call, not shown on you in MLS).</b> {P.manual_adds.map((m: any) => dfmt(m.close_date) + ": one " + m.side + " side, " + m.property_type + ", " + exactUsd(m.close_price) + ", " + (offices.find((o) => o.id === m.office_id)?.name ?? m.office_id) + " (" + m.note + ")").join("; ")}.</p> : null}
      <p><b>Source.</b> {P.source} Built {P.generated}. Aggregates only: no addresses, MLS numbers or clients.</p></div>
  </>);
}

export default function KevinMls() {
  const { agent } = useAgent(); const [P, setP] = useState<any>(null); const [err, setErr] = useState("");
  useEffect(() => { let off = false; supabase.from("kevin_mls_history").select("payload").eq("id", 1).maybeSingle().then(({ data, error }) => { if (off) return; if (error) setErr("Could not load."); else if (!data) setErr("No data for this account."); else setP(data.payload); }); return () => { off = true; }; }, []);
  if (agent) return <div className="page-body"><h1 className="page-title serif">Kevin · My MLS History</h1><TeamOnly what="Kevin · My MLS History" /></div>;
  return (<div className="page-body hx">
    <h1 className="page-title serif">Kevin · My MLS History</h1>
    <p className="summary">Your own MLS production from before The Bly Team, split by brokerage office.</p>
    {P ? <Body P={P} /> : <p className="caption">{err || "Loading…"}</p>}
  </div>);
}
