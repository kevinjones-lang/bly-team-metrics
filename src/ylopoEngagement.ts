/** Client engagement totals from Ylopo Stars Performance. Aggregates only — no lead PII. */
import { isNum } from "./ylopoModel.ts";

export type EmailCard = {
  sent?: number | null;
  unique_opens?: number | null;
  open_rate_pct?: number | null;
  unique_clicks?: number | null;
  click_rate_pct?: number | null;
};

export type EmailMonth = {
  sent?: number | null;
  opens?: number | null;
  clicks?: number | null;
};

export type RemarketingCard = {
  site_returns?: number | null;
  new_registered?: number | null;
  re_registrations?: number | null;
  spend?: number | null;
};

export type AiTextingCard = {
  sent?: number | null;
  leads?: number | null;
  responded?: number | null;
  rate_pct?: number | null;
};

export type RangeCard = {
  label?: string | null;
  engaged_leads?: number | null;
  return_visits?: number | null;
  remarketing?: RemarketingCard | null;
  ai_texting?: AiTextingCard | null;
  email?: {
    all?: EmailCard | null;
    buyer?: EmailCard | null;
    seller?: EmailCard | null;
    bonded?: EmailCard | null;
  } | null;
};

export type SplitWindow = {
  days?: number | null;
  return_visits?: number | null;
  return_visits_per_day?: number | null;
  email_all_sent?: number | null;
  email_all_opens?: number | null;
  email_all_clicks?: number | null;
  email_all_clicks_per_day?: number | null;
};

export type MonthRow = {
  month?: string | null;
  days?: number | null;
  partial?: boolean | null;
  return_visits?: number | null;
  return_visits_dec1_26?: number | null;
  engaged_daily_sum?: number | null;
  email_all?: EmailMonth | null;
  email_buyer?: EmailMonth | null;
  email_seller?: EmailMonth | null;
};

export type ClientEngagement = {
  as_of?: string | null;
  data_through_date?: string | null;
  source?: string | null;
  database_performance_live?: {
    actively_monitoring?: number | null;
    actively_nurturing?: number | null;
    priority_alert_leads_30d?: number | null;
  } | null;
  december_split_2026?: {
    nov_2026?: SplitWindow | null;
    dec_1_15?: SplitWindow | null;
    dec_16_26?: SplitWindow | null;
  } | null;
  card_totals?: {
    mtd?: RangeCard | null;
    last_30_days?: RangeCard | null;
    last_6_months?: RangeCard | null;
    ytd_2026?: RangeCard | null;
    last_year_2025?: RangeCard | null;
  } | null;
  monthly_2026?: MonthRow[] | null;
  monthly_2025?: MonthRow[] | null;
};

export type CompareView = "mtd" | "mom" | "yoy" | "ytd" | "predec";
export type EmailCampaign = "all" | "buyer" | "seller";

export const COMPARE_VIEWS: { id: CompareView; label: string }[] = [
  { id: "mtd", label: "MTD" },
  { id: "mom", label: "MoM daily pace" },
  { id: "yoy", label: "YoY" },
  { id: "ytd", label: "YTD" },
  { id: "predec", label: "Pre-Dec vs Dec" },
];

export const EMAIL_CAMPAIGNS: { id: EmailCampaign; label: string }[] = [
  { id: "all", label: "All Email" },
  { id: "buyer", label: "Buyer Listing Alerts" },
  { id: "seller", label: "Seller Alert Emails" },
];

export const RANGE_KEYS = ["mtd", "last_30_days", "last_6_months", "ytd_2026", "last_year_2025"] as const;
export type RangeKey = (typeof RANGE_KEYS)[number];

const PII = /[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}|\b(?:\+?1[-.\s]?)?\(?\d{3}\)?[-.\s]\d{3}[-.\s]\d{4}\b/i;

export function perDay(total: unknown, days: unknown): number | null {
  if (!isNum(total) || !isNum(days) || days <= 0) return null;
  return total / days;
}

export function pctChange(current: unknown, prior: unknown): number | null {
  if (!isNum(current) || !isNum(prior) || prior === 0) return null;
  return ((current - prior) / prior) * 100;
}

export function timesChange(current: unknown, prior: unknown): number | null {
  if (!isNum(current) || !isNum(prior) || prior === 0) return null;
  return current / prior;
}

export function oneDecimal(v: unknown, empty = "—"): string {
  if (!isNum(v)) return empty;
  return v.toLocaleString("en-US", { minimumFractionDigits: 1, maximumFractionDigits: 1 });
}

export function signedPct(v: unknown, empty = "—"): string {
  if (!isNum(v)) return empty;
  const n = Math.round(v * 10) / 10;
  const body = Math.abs(n).toLocaleString("en-US", { minimumFractionDigits: 1, maximumFractionDigits: 1 });
  return `${n > 0 ? "+" : n < 0 ? "−" : ""}${body}%`;
}

export function timesText(v: unknown, empty = "—"): string {
  if (!isNum(v)) return empty;
  return `${(Math.round(v * 10) / 10).toLocaleString("en-US", { minimumFractionDigits: 1, maximumFractionDigits: 1 })}×`;
}

export function monthByName(rows: readonly MonthRow[] | null | undefined, month: string): MonthRow | null {
  return rows?.find((row) => row.month === month) ?? null;
}

export function emailMonth(row: MonthRow | null | undefined, campaign: EmailCampaign): EmailMonth | null {
  if (!row) return null;
  switch (campaign) {
    case "all":
      return row.email_all ?? null;
    case "buyer":
      return row.email_buyer ?? null;
    case "seller":
      return row.email_seller ?? null;
    default: {
      const _n: never = campaign;
      return _n;
    }
  }
}

export function hasPii(value: unknown): boolean {
  return PII.test(JSON.stringify(value ?? null));
}

export function readClientEngagement(value: unknown): ClientEngagement | null {
  if (value == null || typeof value !== "object" || Array.isArray(value)) return null;
  if (hasPii(value)) return null;
  const data = value as ClientEngagement;
  if (!data.card_totals?.mtd || !Array.isArray(data.monthly_2026) || !Array.isArray(data.monthly_2025)) return null;
  return data;
}

/** Snapshot payload first; otherwise the verified Stars pull stored with this tab. */
export function resolveClientEngagement(fromPayload: unknown, fallback?: unknown): ClientEngagement | null {
  return readClientEngagement(fromPayload) ?? readClientEngagement(fallback);
}

export type Headlines = {
  mtdReturnVisits: number | null;
  mtdReturnPace: number | null;
  novReturnPace: number | null;
  momReturnPacePct: number | null;
  yoyReturnPct: number | null;
  ytdReturn2026: number | null;
  ytdReturn2025: number | null;
  ytdReturnPct: number | null;
  earlyDecPace: number | null;
  lateDecPace: number | null;
  reboundPct: number | null;
  mtdUniqueClicks: number | null;
  mtdClickRate: number | null;
  ytdUniqueClicks: number | null;
  ytdClickRate: number | null;
  mtdDailyClicks: number | null;
  mtdClickPace: number | null;
  novClickPace: number | null;
  momClickPacePct: number | null;
  yoyClickTimes: number | null;
  mtdUniqueOpens: number | null;
  mtdOpenRate: number | null;
  mtdSent: number | null;
  ytdUniqueOpens: number | null;
  ytdOpenRate: number | null;
  ytdSent: number | null;
  sellerSentNov: number | null;
  sellerSentDec: number | null;
  sellerSentTimes: number | null;
  sellerMtdOpens: number | null;
  sellerMtdOpenRate: number | null;
  sellerMtdClicks: number | null;
  sellerMtdClickRate: number | null;
  sellerClicksNov: number | null;
  sellerClicksDec: number | null;
  sellerClickTimes: number | null;
  engagedMtd: number | null;
  engagedLast30: number | null;
  engagedLast6m: number | null;
  engagedYtd2026: number | null;
  engagedYtd2025: number | null;
  engagedYoyPct: number | null;
  monitoring: number | null;
  nurturing: number | null;
  priorityAlerts: number | null;
};

export function headlines(data: ClientEngagement): Headlines {
  const mtd = data.card_totals?.mtd;
  const ytd = data.card_totals?.ytd_2026;
  const lastYear = data.card_totals?.last_year_2025;
  const last30 = data.card_totals?.last_30_days;
  const last6 = data.card_totals?.last_6_months;
  const dec26 = monthByName(data.monthly_2026, "Dec");
  const nov26 = monthByName(data.monthly_2026, "Nov");
  const dec25 = monthByName(data.monthly_2025, "Dec");
  const split = data.december_split_2026;
  const mtdReturnPace = perDay(mtd?.return_visits, dec26?.days);
  const novReturnPace = perDay(split?.nov_2026?.return_visits ?? nov26?.return_visits, split?.nov_2026?.days ?? nov26?.days);
  const mtdClickPace = perDay(dec26?.email_all?.clicks, dec26?.days);
  const novClickPace = perDay(split?.nov_2026?.email_all_clicks ?? nov26?.email_all?.clicks, split?.nov_2026?.days ?? nov26?.days);
  const earlyDecPace = perDay(split?.dec_1_15?.return_visits, split?.dec_1_15?.days);
  const lateDecPace = perDay(split?.dec_16_26?.return_visits, split?.dec_16_26?.days);
  return {
    mtdReturnVisits: mtd?.return_visits ?? null,
    mtdReturnPace,
    novReturnPace,
    momReturnPacePct: pctChange(mtdReturnPace, novReturnPace),
    yoyReturnPct: pctChange(mtd?.return_visits, dec25?.return_visits_dec1_26),
    ytdReturn2026: ytd?.return_visits ?? null,
    ytdReturn2025: lastYear?.return_visits ?? null,
    ytdReturnPct: pctChange(ytd?.return_visits, lastYear?.return_visits),
    earlyDecPace,
    lateDecPace,
    reboundPct: pctChange(lateDecPace, earlyDecPace),
    mtdUniqueClicks: mtd?.email?.all?.unique_clicks ?? null,
    mtdClickRate: mtd?.email?.all?.click_rate_pct ?? null,
    ytdUniqueClicks: ytd?.email?.all?.unique_clicks ?? null,
    ytdClickRate: ytd?.email?.all?.click_rate_pct ?? null,
    mtdDailyClicks: dec26?.email_all?.clicks ?? null,
    mtdClickPace,
    novClickPace,
    momClickPacePct: pctChange(mtdClickPace, novClickPace),
    yoyClickTimes: timesChange(dec26?.email_all?.clicks, dec25?.email_all?.clicks),
    mtdUniqueOpens: mtd?.email?.all?.unique_opens ?? null,
    mtdOpenRate: mtd?.email?.all?.open_rate_pct ?? null,
    mtdSent: mtd?.email?.all?.sent ?? null,
    ytdUniqueOpens: ytd?.email?.all?.unique_opens ?? null,
    ytdOpenRate: ytd?.email?.all?.open_rate_pct ?? null,
    ytdSent: ytd?.email?.all?.sent ?? null,
    sellerSentNov: nov26?.email_seller?.sent ?? null,
    sellerSentDec: mtd?.email?.seller?.sent ?? dec26?.email_seller?.sent ?? null,
    sellerSentTimes: timesChange(mtd?.email?.seller?.sent ?? dec26?.email_seller?.sent, nov26?.email_seller?.sent),
    sellerMtdOpens: mtd?.email?.seller?.unique_opens ?? null,
    sellerMtdOpenRate: mtd?.email?.seller?.open_rate_pct ?? null,
    sellerMtdClicks: mtd?.email?.seller?.unique_clicks ?? null,
    sellerMtdClickRate: mtd?.email?.seller?.click_rate_pct ?? null,
    sellerClicksNov: nov26?.email_seller?.clicks ?? null,
    sellerClicksDec: dec26?.email_seller?.clicks ?? null,
    sellerClickTimes: timesChange(dec26?.email_seller?.clicks, nov26?.email_seller?.clicks),
    engagedMtd: mtd?.engaged_leads ?? null,
    engagedLast30: last30?.engaged_leads ?? null,
    engagedLast6m: last6?.engaged_leads ?? null,
    engagedYtd2026: ytd?.engaged_leads ?? null,
    engagedYtd2025: lastYear?.engaged_leads ?? null,
    engagedYoyPct: pctChange(ytd?.engaged_leads, lastYear?.engaged_leads),
    monitoring: data.database_performance_live?.actively_monitoring ?? null,
    nurturing: data.database_performance_live?.actively_nurturing ?? null,
    priorityAlerts: data.database_performance_live?.priority_alert_leads_30d ?? null,
  };
}
