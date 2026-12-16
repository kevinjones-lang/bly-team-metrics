// History data: MLS years (payload.history, built by /workspace/metrics/history/build_history.py) stitched to the live tracker years (payload.myt).
// Every year comes from exactly one source. MLS rows are used only for years BEFORE history.live_start.year; live rows only from that year on.
export type Scope = "team" | "deb";
export type HRow = {
  year: number; src: "mls" | "live"; partial?: boolean;
  sales: number | null; list: number | null; buy: number | null;       // sales sides (list side + buy side)
  vol: number | null; listVol: number | null; buyVol: number | null;   // volume by side
  avg: number | null; rentals: number | null;                           // rentals / leases sides, kept out of sales
  deals: number | null; dealVol: number | null; both: number | null;    // MLS only: each deal once, and how many deals had both sides
  m?: Partial<Record<"list" | "buy" | "listVol" | "buyVol" | "sales" | "vol" | "rentals", (number | null)[]>>;  // the 12 months (null = not covered), for chart tooltips
};
export type Built = { rows: HRow[]; liveStart: number | null; mlsFrom: number | null; mlsTo: number | null; liveAsOf: string | null; hasHistory: boolean; hasLive: boolean };

let SRC: any = null;
/** Called by App once the snapshot loads, so the Team view chart can read it without prop drilling. */
export const setHistorySource = (p: any) => { SRC = p; };
export const getHistorySource = () => SRC;

const ok = (v: any): v is number => typeof v === "number" && Number.isFinite(v);
const sumYear = (g: any, yi: number): number | null => { const a: any[] | undefined = g?.[yi]; if (!a) return null; const xs = a.filter(ok); return xs.length ? xs.reduce((s, x) => s + x, 0) : null; };
const addM = (a?: (number | null)[], b?: (number | null)[]) => (a || b ? Array.from({ length: 12 }, (_, i) => { const x = a?.[i] ?? null, y = b?.[i] ?? null; return x === null && y === null ? null : (x ?? 0) + (y ?? 0); }) : undefined);
const plus = (a: number | null, b: number | null) => (a === null && b === null ? null : (a ?? 0) + (b ?? 0));

export function buildRows(payload: any, scope: Scope): Built {
  const H = payload?.history, M = payload?.myt;
  const liveStart: number | null = H?.live_start?.year ?? null;
  const rows: HRow[] = [];
  const mls = (H?.years ?? []).filter((r: any) => liveStart === null || r.year < liveStart);
  for (const r of mls) rows.push({ year: r.year, src: "mls", sales: r.sales_sides, list: r.list_sides, buy: r.buy_sides, vol: r.sales_volume, listVol: r.list_volume, buyVol: r.buy_volume,
    avg: r.avg_price, rentals: r.rental_sides, deals: r.sales_deals, dealVol: r.deal_volume, both: r.both_side_deals,
    m: r.months ? { list: r.months.list_sides, buy: r.months.buy_sides, listVol: r.months.list_volume, buyVol: r.months.buy_volume, sales: r.months.sales_sides, vol: r.months.sales_volume, rentals: r.months.rental_sides } : undefined });
  let hasLive = false; let liveAsOf: string | null = null;
  if (M?.scopes && M?.years) {
    const key = scope === "team" ? "team" : Object.keys(M.scopes).find((k) => /^deborah\b.*\bbly$/i.test(k.trim()));
    const S = key ? M.scopes[key]?.x : null; const A = key ? M.scopes[key]?.all : null;   // x = sales without leases/referrals, all = with
    const cur = M.years[M.years.length - 1];
    if (S) M.years.forEach((y: number, yi: number) => {
      if (liveStart !== null && y < liveStart) return;
      const list = sumYear(S.lsold, yi), buy = sumYear(S.bsold, yi), lv = sumYear(S.lsold_vol, yi), bv = sumYear(S.bsold_vol, yi);
      const sales = plus(list, buy), vol = plus(lv, bv);
      hasLive = true;
      rows.push({ year: y, src: "live", partial: y === cur, sales, list, buy, vol, listVol: lv, buyVol: bv, avg: sales && vol !== null ? vol / sales : null,
        rentals: sumYear(A?.lr_closed, yi), deals: null, dealVol: null, both: null,
        m: { list: S.lsold?.[yi], buy: S.bsold?.[yi], listVol: S.lsold_vol?.[yi], buyVol: S.bsold_vol?.[yi], sales: addM(S.lsold?.[yi], S.bsold?.[yi]), vol: addM(S.lsold_vol?.[yi], S.bsold_vol?.[yi]), rentals: A?.lr_closed?.[yi] } });
    });
    liveAsOf = M.generated ?? null;
  }
  rows.sort((a, b) => a.year - b.year);
  return { rows, liveStart, mlsFrom: mls.length ? mls[0].year : null, mlsTo: mls.length ? mls[mls.length - 1].year : null, liveAsOf, hasHistory: !!H, hasLive };
}

export const fmtN = (v: number | null | undefined) => (ok(v) ? Math.round(v).toLocaleString("en-US") : "—");
export const fmtUsd = (v: number | null | undefined) => (ok(v) ? "$" + Math.round(v).toLocaleString("en-US") : "—");
export const fmtUsdK = (v: number | null | undefined) => (!ok(v) ? "—" : Math.abs(v) >= 1e9 ? "$" + (v / 1e9).toFixed(2) + "B" : Math.abs(v) >= 1e6 ? "$" + (v / 1e6).toFixed(1) + "M" : Math.abs(v) >= 1e3 ? "$" + (v / 1e3).toFixed(0) + "K" : "$" + Math.round(v));
export const fmtPct = (v: number | null | undefined, signed = false) => (ok(v) ? (signed && v > 0 ? "+" : "") + (v * 100).toFixed(1) + "%" : "—");
/** Year-over-year change (both eras count a both-sides deal as 2 sides since Kevin's 2026-12-15 rule, so 2018 -> 2019 is computed too); blank where either year is missing/zero. */
export function yoy(rows: HRow[], i: number, f: (r: HRow) => number | null): number | null {
  if (i === 0) return null; const a = rows[i], b = rows[i - 1];
  const x = f(a), y = f(b);
  return ok(x) && ok(y) && y !== 0 ? (x - y) / Math.abs(y) : null;
}
