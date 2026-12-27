// Client Engagement Trends on the Ylopo tab. Totals only; range cards are range-deduplicated uniques.
import { useState } from "react";
import { ChartTip, useChartTip } from "./chartTip";
import { countText, isNum, moneyText, pctText, stamp } from "./ylopoModel";
import bundled from "./dev/ylopo.engagement.json";
import {
  COMPARE_VIEWS,
  EMAIL_CAMPAIGNS,
  RANGE_KEYS,
  emailMonth,
  headlines,
  monthByName,
  oneDecimal,
  resolveClientEngagement,
  signedPct,
  timesText,
  type ClientEngagement,
  type CompareView,
  type EmailCampaign,
  type MonthRow,
  type RangeCard,
  type RangeKey,
} from "./ylopoEngagement";

const NAVY = "#00519B";
const GOLD = "#C0A062";
const GREEN = "#2E7D4F";

const RANGE_LABEL: Record<RangeKey, string> = {
  mtd: "MTD",
  last_30_days: "Last 30d",
  last_6_months: "Last 6m",
  ytd_2026: "2026 YTD",
  last_year_2025: "2025 Full Year",
};

function axisTick(v: number): string {
  const abs = Math.abs(v);
  return abs >= 1000 ? `${(v / 1000).toLocaleString("en-US", { maximumFractionDigits: 1 })}k` : String(Math.round(v));
}

function monthLabel(row: MonthRow | undefined): string {
  const name = row?.month || "—";
  return row?.partial ? `${name}*` : name;
}

function Kpi({
  k,
  period,
  value,
  hint,
  extra,
}: {
  k: string;
  period: string;
  value: string;
  hint?: string | null;
  extra?: (string | null | undefined)[];
}) {
  const missing = value === "No data";
  return (
    <div className={"yp-card" + (missing ? " is-empty" : "")}>
      <div className="yp-k">{k}</div>
      <div className="yp-period">{period}</div>
      <div className="yp-v serif">{value}</div>
      {hint ? <div className="yp-meta">{hint}</div> : null}
      {(extra ?? []).filter((line): line is string => Boolean(line)).map((line) => (
        <div className="yp-meta" key={line}>{line}</div>
      ))}
    </div>
  );
}

function ViewSwitch({ value, onChange }: { value: CompareView; onChange: (v: CompareView) => void }) {
  return (
    <div className="seg yp-seg" role="tablist" aria-label="Engagement comparison view">
      {COMPARE_VIEWS.map((view) => (
        <button
          key={view.id}
          type="button"
          role="tab"
          aria-selected={view.id === value}
          className={view.id === value ? "on" : ""}
          onClick={() => onChange(view.id)}
        >
          {view.label}
        </button>
      ))}
    </div>
  );
}

function CampaignSwitch({ value, onChange }: { value: EmailCampaign; onChange: (v: EmailCampaign) => void }) {
  return (
    <div className="seg yp-seg" role="tablist" aria-label="Email campaign">
      {EMAIL_CAMPAIGNS.map((item) => (
        <button
          key={item.id}
          type="button"
          role="tab"
          aria-selected={item.id === value}
          className={item.id === value ? "on" : ""}
          onClick={() => onChange(item.id)}
        >
          {item.label}
        </button>
      ))}
    </div>
  );
}

function HeadlineKpis({ data, view }: { data: ClientEngagement; view: CompareView }) {
  const h = headlines(data);
  const through = data.data_through_date ? `through ${data.data_through_date}` : "No data";
  switch (view) {
    case "mtd":
      return (
        <div className="yp-grid cols-3">
          <Kpi k="Home Search Site Return Visits" period={`MTD Dec 1–26, 2026 · ${through}`} value={countText(h.mtdReturnVisits, "No data")} hint={isNum(h.mtdReturnPace) ? `${oneDecimal(h.mtdReturnPace)} / day` : null} extra={[`Mid-December rebound: Dec 1–15 ${oneDecimal(h.earlyDecPace)}/day → Dec 16–26 ${oneDecimal(h.lateDecPace)}/day (${signedPct(h.reboundPct)})`]} />
          <Kpi k="Email Link Clicks (All Campaigns)" period="MTD unique clicks" value={countText(h.mtdUniqueClicks, "No data")} hint={isNum(h.mtdClickRate) ? `${pctText(h.mtdClickRate)} rate` : null} extra={[isNum(h.mtdDailyClicks) ? `Daily clicks sum ${countText(h.mtdDailyClicks)} · ${oneDecimal(h.mtdClickPace)} / day` : null]} />
          <Kpi k="Email Opens (All Campaigns)" period="MTD unique opens" value={countText(h.mtdUniqueOpens, "No data")} hint={isNum(h.mtdOpenRate) ? `${pctText(h.mtdOpenRate)} rate on ${countText(h.mtdSent)} sent` : null} />
          <Kpi k="Seller Alert Surge" period="Dec MTD vs Nov" value={timesText(h.sellerSentTimes)} hint={`Sent ${countText(h.sellerSentNov)} → ${countText(h.sellerSentDec)}`} extra={[`MTD ${countText(h.sellerMtdOpens)} unique opens (${pctText(h.sellerMtdOpenRate)}) · ${countText(h.sellerMtdClicks)} unique clicks (${pctText(h.sellerMtdClickRate)})`, `Daily clicks sum ${countText(h.sellerClicksNov)} → ${countText(h.sellerClicksDec)} (${timesText(h.sellerClickTimes)})`]} />
          <Kpi k="Total Engaged Leads (Unique)" period="MTD Dec 1–26, 2026" value={countText(h.engagedMtd, "No data")} extra={[`Last 30d ${countText(h.engagedLast30)} · Last 6m ${countText(h.engagedLast6m)}`]} />
          <Kpi k="Live Database Performance" period="Stars live reading" value={countText(h.monitoring, "No data")} hint="Actively Monitoring" extra={[`Actively Nurturing ${countText(h.nurturing)}`, `Priority Alert Leads (30d) ${countText(h.priorityAlerts)}`]} />
        </div>
      );
    case "mom":
      return (
        <div className="yp-grid cols-3">
          <Kpi k="Return Visits, MoM daily pace" period="Dec 1–26 vs Nov 2026" value={signedPct(h.momReturnPacePct)} hint={`${oneDecimal(h.mtdReturnPace)} / day vs Nov ${oneDecimal(h.novReturnPace)} / day`} extra={[`Nov ${countText(monthByName(data.monthly_2026, "Nov")?.return_visits)} over 30 days · Dec ${countText(h.mtdReturnVisits)} over 26 days`]} />
          <Kpi k="Email clicks, MoM daily pace" period="Daily clicks sum, all campaigns" value={signedPct(h.momClickPacePct)} hint={`${oneDecimal(h.mtdClickPace)} / day vs Nov ${oneDecimal(h.novClickPace)} / day`} extra={[`Dec daily clicks ${countText(h.mtdDailyClicks)} · Nov ${countText(monthByName(data.monthly_2026, "Nov")?.email_all?.clicks)}`]} />
          <Kpi k="Seller Alert sent, Dec vs Nov" period="Monthly sent" value={timesText(h.sellerSentTimes)} hint={`${countText(h.sellerSentNov)} → ${countText(h.sellerSentDec)}`} extra={[`Daily clicks sum ${countText(h.sellerClicksNov)} → ${countText(h.sellerClicksDec)} (${timesText(h.sellerClickTimes)})`]} />
        </div>
      );
    case "yoy":
      return (
        <div className="yp-grid cols-3">
          <Kpi k="Return Visits, YoY" period="Dec 1–26, 2026 vs Dec 1–26, 2025" value={signedPct(h.yoyReturnPct)} hint={`${countText(h.mtdReturnVisits)} vs ${countText(monthByName(data.monthly_2025, "Dec")?.return_visits_dec1_26)}`} />
          <Kpi k="Email clicks, YoY" period="Daily clicks sum, Dec 1–26 vs Dec 2025" value={timesText(h.yoyClickTimes)} hint={`${countText(h.mtdDailyClicks)} vs ${countText(monthByName(data.monthly_2025, "Dec")?.email_all?.clicks)}`} />
          <Kpi k="Engaged Leads, YoY" period="2026 YTD vs 2025 full year" value={signedPct(h.engagedYoyPct)} hint={`${countText(h.engagedYtd2026)} vs ${countText(h.engagedYtd2025)}`} />
        </div>
      );
    case "ytd":
      return (
        <div className="yp-grid cols-3">
          <Kpi k="Home Search Site Return Visits" period="2026 YTD vs 2025" value={countText(h.ytdReturn2026, "No data")} hint={`${signedPct(h.ytdReturnPct)} vs 2025 ${countText(h.ytdReturn2025)}`} />
          <Kpi k="Email Link Clicks (All Campaigns)" period="2026 YTD unique clicks" value={countText(h.ytdUniqueClicks, "No data")} hint={isNum(h.ytdClickRate) ? `${pctText(h.ytdClickRate)} rate` : null} />
          <Kpi k="Email Opens (All Campaigns)" period="2026 YTD unique opens" value={countText(h.ytdUniqueOpens, "No data")} hint={isNum(h.ytdOpenRate) ? `${pctText(h.ytdOpenRate)} rate on ${countText(h.ytdSent)} sent` : null} />
          <Kpi k="Total Engaged Leads (Unique)" period="2026 YTD vs 2025" value={countText(h.engagedYtd2026, "No data")} hint={`${signedPct(h.engagedYoyPct)} vs 2025 ${countText(h.engagedYtd2025)}`} extra={[`Last 30d ${countText(h.engagedLast30)} · Last 6m ${countText(h.engagedLast6m)}`]} />
          <Kpi k="Live Database Performance" period="Stars live reading" value={countText(h.monitoring, "No data")} hint="Actively Monitoring" extra={[`Actively Nurturing ${countText(h.nurturing)}`, `Priority Alert Leads (30d) ${countText(h.priorityAlerts)}`]} />
        </div>
      );
    case "predec":
      return (
        <div className="yp-grid cols-3">
          <Kpi k="Pre-December daily pace" period="Nov 2026 return visits" value={`${oneDecimal(h.novReturnPace)} / day`} hint={`${countText(data.december_split_2026?.nov_2026?.return_visits)} visits over ${countText(data.december_split_2026?.nov_2026?.days)} days`} />
          <Kpi k="Early December" period="Dec 1–15, 2026" value={`${oneDecimal(h.earlyDecPace)} / day`} hint={`${countText(data.december_split_2026?.dec_1_15?.return_visits)} visits over ${countText(data.december_split_2026?.dec_1_15?.days)} days`} extra={[`Email clicks ${oneDecimal(data.december_split_2026?.dec_1_15?.email_all_clicks_per_day)} / day`]} />
          <Kpi k="Post-Push rebound" period="Dec 16–26, 2026" value={`${oneDecimal(h.lateDecPace)} / day`} hint={`${signedPct(h.reboundPct)} vs Dec 1–15`} extra={[`${countText(data.december_split_2026?.dec_16_26?.return_visits)} visits over ${countText(data.december_split_2026?.dec_16_26?.days)} days`, `Email clicks ${oneDecimal(data.december_split_2026?.dec_16_26?.email_all_clicks_per_day)} / day`]} />
        </div>
      );
    default: {
      const _n: never = view;
      return _n;
    }
  }
}

type Series = { name: string; color: string; values: (number | null)[]; kind: "bar" | "line" };

function ComboChart({
  title,
  caption,
  labels,
  series,
  format,
  note,
}: {
  title: string;
  caption?: string;
  labels: string[];
  series: Series[];
  format: (v: number) => string;
  note?: string;
}) {
  const { fig, t, bind, close } = useChartTip();
  const finite = series.flatMap((s) => s.values.filter(isNum));
  if (!labels.length || !finite.length) {
    return (
      <figure className="yp-chart">
        <figcaption className="serif">{title}</figcaption>
        {caption ? <p className="yp-cap">{caption}</p> : null}
        <p className="yp-empty">No data</p>
      </figure>
    );
  }
  const peak = Math.max(...finite);
  const W = 720;
  const H = 240;
  const PL = 52;
  const PR = 12;
  const PT = 16;
  const PB = 32;
  const top = peak > 0 ? peak * 1.12 : 1;
  const innerW = W - PL - PR;
  const innerH = H - PT - PB;
  const groupW = innerW / labels.length;
  const bars = series.filter((s) => s.kind === "bar");
  const barW = Math.min(bars.length === 1 ? 28 : 16, (groupW * 0.7) / Math.max(1, bars.length));
  const yOf = (v: number) => PT + innerH - (v / top) * innerH;
  const xMid = (i: number) => PL + i * groupW + groupW / 2;
  const ticks = [0, top / 2, top];
  const active = t ? labels[t.i] : null;
  return (
    <figure className="yp-chart ctip-fig" ref={fig as never}>
      <figcaption className="serif">{title}</figcaption>
      {caption ? <p className="yp-cap">{caption}</p> : null}
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={title}>
        {ticks.map((tick) => (
          <g key={tick}>
            <line x1={PL} x2={W - PR} y1={yOf(tick)} y2={yOf(tick)} stroke="#E6E2D8" />
            <text x={PL - 6} y={yOf(tick) + 3} textAnchor="end" fontSize="10" fill="#6B6B6B">{axisTick(tick)}</text>
          </g>
        ))}
        {labels.map((label, i) => {
          const gx = PL + i * groupW;
          return (
            <g key={label + i}>
              {bars.map((s, si) => {
                const v = s.values[i];
                if (!isNum(v)) return null;
                const h = v > 0 ? (v / top) * innerH : 0;
                const x = gx + (groupW - bars.length * barW) / 2 + si * barW;
                return h > 0 ? <rect key={s.name} x={x} y={yOf(v)} width={Math.max(1, barW - 2)} height={h} fill={s.color} rx="1" /> : (
                  <text key={s.name} x={x + barW / 2} y={PT + innerH - 3} textAnchor="middle" fontSize="10" fill="#6B6B6B">0</text>
                );
              })}
              <text x={gx + groupW / 2} y={H - 10} textAnchor="middle" fontSize="11" fill="#6B6B6B">{label}</text>
            </g>
          );
        })}
        {series.filter((s) => s.kind === "line").map((s) => {
          const pts = s.values.map((v, i) => (isNum(v) ? `${xMid(i)},${yOf(v)}` : null)).filter((p): p is string => Boolean(p));
          return (
            <g key={s.name}>
              {pts.length > 1 ? <polyline points={pts.join(" ")} fill="none" stroke={s.color} strokeWidth="2.5" /> : null}
              {s.values.map((v, i) => isNum(v) ? <circle key={i} cx={xMid(i)} cy={yOf(v)} r="3.5" fill={s.color} /> : null)}
            </g>
          );
        })}
        {labels.map((label, i) => (
          <rect key={"h" + label + i} x={PL + i * groupW} width={groupW} y={PT} height={innerH} fill={t && t.i === i ? "rgba(0,81,155,0.06)" : "transparent"} {...bind(i)} />
        ))}
      </svg>
      {t && active ? (
        <ChartTip
          x={t.x}
          pinned={t.pinned}
          onClose={close}
          title={active}
          src="Ylopo Stars Performance"
          lines={series.map((s) => ({ label: s.name, value: isNum(s.values[t.i]) ? format(s.values[t.i] as number) : "—", color: s.color }))}
          note={note}
        />
      ) : null}
      <div className="yp-legend">
        {series.map((s) => <span key={s.name}><i style={{ background: s.color }} />{s.name}</span>)}
      </div>
    </figure>
  );
}

function PaceCallout({ data }: { data: ClientEngagement }) {
  const h = headlines(data);
  const rows = [
    { label: "Pre-Dec (Nov)", value: h.novReturnPace },
    { label: "Early Dec (1–15)", value: h.earlyDecPace },
    { label: "Post-Push (16–26)", value: h.lateDecPace },
  ];
  const peak = Math.max(1, ...rows.map((r) => (isNum(r.value) ? r.value : 0)));
  return (
    <div className="yp-pace">
      <div className="yp-k">Return-visit daily pace</div>
      <p className="yp-cap">Pre-December vs Early December vs Post-Push. Mid-December rebound: Dec 1–15 {oneDecimal(h.earlyDecPace)}/day → Dec 16–26 {oneDecimal(h.lateDecPace)}/day ({signedPct(h.reboundPct)}).</p>
      {rows.map((row) => (
        <div className="yp-pace-row" key={row.label}>
          <div className="yp-pace-lab">{row.label}</div>
          <div className="yp-pace-track">
            {isNum(row.value) ? <div className="yp-pace-fill" style={{ width: `${(row.value / peak) * 100}%` }} /> : null}
          </div>
          <div className="yp-pace-val">{isNum(row.value) ? `${oneDecimal(row.value)}/day` : "No data"}</div>
        </div>
      ))}
    </div>
  );
}

function ReturnVisitsChart({ data }: { data: ClientEngagement }) {
  const y2026 = data.monthly_2026 ?? [];
  const y2025 = data.monthly_2025 ?? [];
  const labels = y2026.map((row, i) => monthLabel(row) || y2025[i]?.month || "—");
  return (
    <>
      <ComboChart
        title="Monthly Home Search Site Return Visits (2026 vs. 2025 YoY)"
        caption="2026 bars vs 2025 line. Dec* 2026 is partial through Dec 26 (26 days). Hover or tap a month for exact totals."
        labels={labels}
        format={countText}
        note="Dec 2026 is month-to-date through Dec 26, so the bar is not a full-month total."
        series={[
          { name: "2026", color: NAVY, kind: "bar", values: y2026.map((row) => (isNum(row.return_visits) ? row.return_visits : null)) },
          { name: "2025", color: GOLD, kind: "line", values: y2025.map((row) => (isNum(row.return_visits) ? row.return_visits : null)) },
        ]}
      />
      <PaceCallout data={data} />
    </>
  );
}

type EmailMetric = "sent" | "opens" | "clicks";
const EMAIL_METRICS: { id: EmailMetric; label: string }[] = [
  { id: "sent", label: "Sent" },
  { id: "opens", label: "Daily opens sum" },
  { id: "clicks", label: "Daily clicks sum" },
];

function EmailChart({ data }: { data: ClientEngagement }) {
  const [campaign, setCampaign] = useState<EmailCampaign>("all");
  const [metric, setMetric] = useState<EmailMetric>("sent");
  const rows = data.monthly_2026 ?? [];
  const labels = rows.map((row) => monthLabel(row));
  const values = rows.map((row) => {
    const v = emailMonth(row, campaign)?.[metric];
    return isNum(v) ? v : null;
  });
  const campaignLabel = EMAIL_CAMPAIGNS.find((item) => item.id === campaign)?.label ?? "All Email";
  const metricLabel = EMAIL_METRICS.find((item) => item.id === metric)?.label ?? "Sent";
  const color = metric === "sent" ? NAVY : metric === "opens" ? GOLD : GREEN;
  return (
    <>
      <h3 className="serif yp-h3">Monthly Email Engagement (2026 Jan–Dec 26)</h3>
      <p className="yp-cap">Each series is shown on its own scale so clicks stay readable next to sent volume. Daily opens and clicks are monthly sums of daily uniques, not range-deduplicated card totals. Seller Alert sent jumped 15.0× in December (426 → 6,410). All-email sent ramped on May 27.</p>
      <CampaignSwitch value={campaign} onChange={setCampaign} />
      <div className="seg yp-seg" role="tablist" aria-label="Email metric">
        {EMAIL_METRICS.map((item) => (
          <button
            key={item.id}
            type="button"
            role="tab"
            aria-selected={item.id === metric}
            className={item.id === metric ? "on" : ""}
            onClick={() => setMetric(item.id)}
          >
            {item.label}
          </button>
        ))}
      </div>
      <ComboChart
        title={`${campaignLabel}: ${metricLabel}`}
        caption="Dec* is partial through Dec 26. Toggle campaign and metric."
        labels={labels}
        format={countText}
        note={campaign === "seller" ? "Seller Alert sent rose from 426 in November to 6,410 in December." : campaign === "all" && metric === "sent" ? "May sent jumped after the May 27 email ramp." : undefined}
        series={[{ name: metricLabel, color, kind: "bar", values }]}
      />
    </>
  );
}

function EngagedChart({ data }: { data: ClientEngagement }) {
  const y2026 = data.monthly_2026 ?? [];
  const y2025 = data.monthly_2025 ?? [];
  const labels = y2026.map((row) => monthLabel(row));
  return (
    <ComboChart
      title="Monthly Engaged Leads (2026 vs. 2025 YoY, daily sum)"
      caption="Each month is the sum of daily unique engaged leads. Dec* 2026 is partial through Dec 26. 2025 stays well below 2026 after Stars engagement tracking expanded."
      labels={labels}
      format={countText}
      note="Monthly engaged figures are daily-unique sums. Range cards use range-deduplicated uniques, so they will not match these monthly sums."
      series={[
        { name: "2026 daily sum", color: NAVY, kind: "bar", values: y2026.map((row) => (isNum(row.engaged_daily_sum) ? row.engaged_daily_sum : null)) },
        { name: "2025 daily sum", color: GOLD, kind: "line", values: y2025.map((row) => (isNum(row.engaged_daily_sum) ? row.engaged_daily_sum : null)) },
      ]}
    />
  );
}

function cellCount(v: unknown): string {
  return countText(v, "—");
}

function cellPct(v: unknown): string {
  return pctText(v, "—");
}

function cellMoney(v: unknown): string {
  return moneyText(v, "—");
}

function emailCells(card: RangeCard | null | undefined, campaign: "all" | "buyer" | "seller" | "bonded") {
  const email = card?.email?.[campaign];
  return [cellCount(email?.sent), cellCount(email?.unique_opens), cellPct(email?.open_rate_pct), cellCount(email?.unique_clicks), cellPct(email?.click_rate_pct)];
}

function RangeTable({ data }: { data: ClientEngagement }) {
  const cards = RANGE_KEYS.map((key) => data.card_totals?.[key] ?? null);
  const rows: { label: string; values: string[] }[] = [
    { label: "Engaged leads (unique)", values: cards.map((card) => cellCount(card?.engaged_leads)) },
    { label: "Home search return visits", values: cards.map((card) => cellCount(card?.return_visits)) },
    { label: "Remarketing site returns", values: cards.map((card) => cellCount(card?.remarketing?.site_returns)) },
    { label: "Remarketing new registered", values: cards.map((card) => cellCount(card?.remarketing?.new_registered)) },
    { label: "Remarketing re-registrations", values: cards.map((card) => cellCount(card?.remarketing?.re_registrations)) },
    { label: "Remarketing spend", values: cards.map((card) => cellMoney(card?.remarketing?.spend)) },
    { label: "AI texting sent", values: cards.map((card) => cellCount(card?.ai_texting?.sent)) },
    { label: "AI texting leads", values: cards.map((card) => cellCount(card?.ai_texting?.leads)) },
    { label: "AI texting responded", values: cards.map((card) => cellCount(card?.ai_texting?.responded)) },
    { label: "AI texting rate", values: cards.map((card) => cellPct(card?.ai_texting?.rate_pct)) },
    { label: "Email all · sent", values: cards.map((card) => emailCells(card, "all")[0]) },
    { label: "Email all · unique opens", values: cards.map((card) => emailCells(card, "all")[1]) },
    { label: "Email all · open rate", values: cards.map((card) => emailCells(card, "all")[2]) },
    { label: "Email all · unique clicks", values: cards.map((card) => emailCells(card, "all")[3]) },
    { label: "Email all · click rate", values: cards.map((card) => emailCells(card, "all")[4]) },
    { label: "Buyer alerts · sent", values: cards.map((card) => emailCells(card, "buyer")[0]) },
    { label: "Buyer alerts · unique opens", values: cards.map((card) => emailCells(card, "buyer")[1]) },
    { label: "Buyer alerts · open rate", values: cards.map((card) => emailCells(card, "buyer")[2]) },
    { label: "Buyer alerts · unique clicks", values: cards.map((card) => emailCells(card, "buyer")[3]) },
    { label: "Buyer alerts · click rate", values: cards.map((card) => emailCells(card, "buyer")[4]) },
    { label: "Seller alerts · sent", values: cards.map((card) => emailCells(card, "seller")[0]) },
    { label: "Seller alerts · unique opens", values: cards.map((card) => emailCells(card, "seller")[1]) },
    { label: "Seller alerts · open rate", values: cards.map((card) => emailCells(card, "seller")[2]) },
    { label: "Seller alerts · unique clicks", values: cards.map((card) => emailCells(card, "seller")[3]) },
    { label: "Seller alerts · click rate", values: cards.map((card) => emailCells(card, "seller")[4]) },
    { label: "Bonded · sent", values: cards.map((card) => emailCells(card, "bonded")[0]) },
    { label: "Bonded · unique opens", values: cards.map((card) => emailCells(card, "bonded")[1]) },
    { label: "Bonded · open rate", values: cards.map((card) => emailCells(card, "bonded")[2]) },
    { label: "Bonded · unique clicks", values: cards.map((card) => emailCells(card, "bonded")[3]) },
    { label: "Bonded · click rate", values: cards.map((card) => emailCells(card, "bonded")[4]) },
  ];
  return (
    <div className="tablewrap">
      <h3 className="serif yp-h3">Range Comparison</h3>
      <p className="yp-cap">MTD, Last 30 days, Last 6 months, 2026 YTD, and 2025 full year. Card figures are range-deduplicated uniques. Last 30 days has no home-search return-visit card in this pull, so that cell is —.</p>
      <table className="yp-table yp-engage-table">
        <thead>
          <tr>
            <th>Metric</th>
            {RANGE_KEYS.map((key) => <th className="r" key={key}>{RANGE_LABEL[key]}</th>)}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.label}>
              <td>{row.label}</td>
              {row.values.map((value, i) => <td className="r" key={RANGE_KEYS[i]}>{value}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default function YlopoEngagement({ data }: { data?: unknown }) {
  const engagement = resolveClientEngagement(data, bundled);
  const [view, setView] = useState<CompareView>("mtd");
  if (!engagement) return null;
  const source = engagement.source || "stars.ylopo.com/v2/performance";
  return (
    <section className="section">
      <h2 className="serif">Client Engagement Trends</h2>
      <p className="yp-cap">
        Totals only from {source}
        {engagement.as_of ? ` · as of ${stamp(engagement.as_of)}` : ""}
        {engagement.data_through_date ? ` · data through ${engagement.data_through_date}` : ""}.
        Compare MTD, MoM daily pace, YoY, YTD, and Pre-December vs December.
      </p>
      <ViewSwitch value={view} onChange={setView} />
      <HeadlineKpis data={engagement} view={view} />
      <h3 className="serif yp-h3">Graphs</h3>
      <ReturnVisitsChart data={engagement} />
      <EmailChart data={engagement} />
      <EngagedChart data={engagement} />
      <RangeTable data={engagement} />
      <div className="yp-notes">
        <p className="yp-note">Stars email history begins Nov 21, 2025, so Jan–Oct 2025 has no email baseline.</p>
        <p className="yp-note">December 2026 runs through Dec 26 (26 days), so MoM uses daily pace.</p>
        <p className="yp-note">Monthly opens, clicks, and engaged leads are daily-unique sums. Range cards are range-deduplicated uniques.</p>
      </div>
    </section>
  );
}
