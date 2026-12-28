// Coaching breakdown for the #/zillow Team Leaderboard.
// Thresholds below are the ones named in the product criteria and the Tableau Insight glossary.
// ~4.6%+ is the observed Bly Team High range, not an official Zillow PCVR cutoff.
import { useState } from "react";

const ok = (v: any): v is number => typeof v === "number" && isFinite(v);
const num = (v: any) => (ok(v) ? Math.round(v).toLocaleString("en-US") : "—");
const pct = (v: any) => (ok(v) ? `${Math.round(v * 10) / 10}%` : "—");
const score = (v: any) => (ok(v) ? String(Math.round(v * 10) / 10) : "—");

/** Official Tableau Insight glossary floor. At or below this, insight text is "CVR below Minimum". */
export const PCVR_MINIMUM = 3.4;
/** Insight band labeled "CVR at risk". */
export const PCVR_AT_RISK_LOW = 3.5;
export const PCVR_AT_RISK_HIGH = 3.6;
/** Observed Bly Team High range on this leaderboard. Not an official Zillow threshold. */
export const PCVR_OBSERVED_TEAM_HIGH = 4.6;
/** PCVR the Fair / ZHL-capped path treats as already high-level. */
export const PCVR_HIGH_LEVEL = 4.5;
export const OVERLOAD_CONNECTIONS = 45;
export const ZHL_MIN_MET_WITHS = 5;

export type Rating = "High" | "Fair" | "Low";
export type CoachKind = "high" | "fair-zhl" | "fair-pcvr" | "fair-both" | "low" | "unrated";

const FUNNEL_RATES: { key: string; label: string }[] = [
  { key: "pickup_rate", label: "Pickup" },
  { key: "alm_appt_rate", label: "Asked for appt on call" },
  { key: "appointment_rate", label: "Appointment" },
  { key: "met_with_rate", label: "Met with" },
  { key: "show_rate", label: "Show" },
  { key: "offer_rate", label: "Offer" },
  { key: "raw_cvr", label: "Raw CVR" },
];

const FUNNEL_COUNTS: { key: string; label: string }[] = [
  { key: "buyer_connections", label: "Connections" },
  { key: "appointments", label: "Appointments" },
  { key: "meetings", label: "Meetings" },
  { key: "showings", label: "Showings" },
  { key: "offers", label: "Offers" },
  { key: "buyer_pending_closed", label: "Pending + closed" },
];

export function asRating(v: any): Rating | null {
  if (v === "High" || v === "Fair" || v === "Low") return v;
  return null;
}

export function numOrNull(v: any): number | null {
  return ok(v) ? v : null;
}

export function coachPanelId(agent: string): string {
  return "zl-coach-" + String(agent || "agent").replace(/[^a-zA-Z0-9]+/g, "-").replace(/^-|-$/g, "");
}

/** Which coaching story this row gets, from the live Overall / PCVR / ZHL fields. */
export function coachKind(a: any): CoachKind {
  const overall = asRating(a?.overall_performance);
  if (!overall) return "unrated";
  switch (overall) {
    case "High":
      return "high";
    case "Low":
      return "low";
    case "Fair": {
      const pcvr = numOrNull(a?.predicted_cvr);
      const zhl = asRating(a?.zhl_preapproval_target_rating);
      const highLevel = pcvr != null && pcvr >= PCVR_HIGH_LEVEL;
      const zhlCaps = zhl === "Fair" || zhl === "Low";
      const shortOfObserved = pcvr == null || pcvr < PCVR_OBSERVED_TEAM_HIGH;
      if (highLevel && zhl === "Fair") return "fair-zhl";
      if (highLevel && zhl === "Low") return "fair-zhl";
      if (zhlCaps && shortOfObserved) return "fair-both";
      return "fair-pcvr";
    }
    default: {
      const _n: never = overall;
      return _n;
    }
  }
}

export function coachTitle(kind: CoachKind, zhl: Rating | null): string {
  switch (kind) {
    case "high":
      return "Why this score is High";
    case "fair-zhl":
      return zhl === "Low" ? "Why this score is Fair — ZHL rating is Low" : "Why this score is Fair — ZHL-capped";
    case "fair-pcvr":
      return "Why this score is Fair — PCVR-limited";
    case "fair-both":
      return "Why this score is Fair — PCVR and ZHL";
    case "low":
      return "Why this score is Low";
    case "unrated":
      return "Why this score is unrated";
    default: {
      const _n: never = kind;
      return _n;
    }
  }
}

export function paGap(eligible: number | null, target: number | null): number | null {
  if (target == null || eligible == null) return null;
  const gap = target - eligible;
  if (gap <= 0) return 0;
  return Number.isInteger(gap) ? gap : Math.ceil(gap - 1e-9);
}

function zhlLabel(a: any): string {
  const rating = asRating(a?.zhl_preapproval_target_rating);
  if (rating) return rating;
  const met = numOrNull(a?.eligible_met_withs_l90d);
  if (met == null || met < ZHL_MIN_MET_WITHS) return "N/A (<5 eligible met-withs)";
  return `N/A (${num(met)} eligible met-withs; rating is blank)`;
}

function paSentence(a: any): string {
  const rating = asRating(a?.zhl_preapproval_target_rating);
  if (!rating) {
    const met = numOrNull(a?.eligible_met_withs_l90d);
    if (met == null || met < ZHL_MIN_MET_WITHS) {
      return "ZHL Pre-Approval Rating is N/A (<5 eligible met-withs), so ZHL does not cap Overall.";
    }
    return `ZHL Pre-Approval Rating is blank even though eligible met-withs are ${num(met)}. No ZHL cap is applied from a blank rating.`;
  }
  const eligible = numOrNull(a?.eligible_preapprovals_l90d);
  const target = numOrNull(a?.zhl_preapproval_target);
  const gap = paGap(eligible, target);
  const ratio = `${eligible == null ? "—" : num(eligible)} / ${target == null ? "—" : num(target)}`;
  if (gap == null) {
    return `ZHL Pre-Approval Rating is ${rating}. Eligible pre-approvals vs target: ${ratio}. The exact gap is not in this snapshot because a count is blank.`;
  }
  if (gap === 0) {
    return `ZHL Pre-Approval Rating is ${rating}. Eligible pre-approvals are at or above the target (${ratio}).`;
  }
  return `ZHL Pre-Approval Rating is ${rating}. Eligible pre-approvals are ${ratio}, so +${gap} pre-approval${gap === 1 ? "" : "s"} ${gap === 1 ? "is" : "are"} needed to reach the target. Non-Zillow leads count toward eligible pre-approvals.`;
}

function countPhrase(v: any, one: string, many: string): string {
  if (!ok(v)) return `— ${many}`;
  const n = Math.round(v);
  return `${n.toLocaleString("en-US")} ${n === 1 ? one : many}`;
}

function pipelineSentence(a: any): string {
  const z = a?.zhl_l3m;
  if (!z || typeof z !== "object") return "ZHL L3M pipeline is not on this row.";
  return `ZHL L3M pipeline already in motion: ${countPhrase(z.zhl_total_transfers, "transfer", "transfers")}, ${countPhrase(z.connected_with_lo, "connected with an LO", "connected with an LO")}, ${countPhrase(z.credit_pulls, "credit pull", "credit pulls")}.`;
}

function pcvrSentence(a: any): string {
  const pcvr = numOrNull(a?.predicted_cvr);
  if (pcvr == null) return "Predicted CVR is blank on this row, so it cannot be compared with the 3.4% official minimum or the ~4.6% observed Bly Team High range.";
  const bits = [`Predicted CVR is ${pct(pcvr)}.`];
  if (pcvr <= PCVR_MINIMUM) bits.push(`That is at or below the official Tableau Insight minimum of ${PCVR_MINIMUM}% (CVR below Minimum).`);
  else if (pcvr >= PCVR_AT_RISK_LOW && pcvr <= PCVR_AT_RISK_HIGH) bits.push(`That sits in the ${PCVR_AT_RISK_LOW}%–${PCVR_AT_RISK_HIGH}% band Tableau labels CVR at risk, above the ${PCVR_MINIMUM}% minimum.`);
  else bits.push(`That is above the official Tableau Insight minimum of ${PCVR_MINIMUM}%.`);
  if (pcvr >= PCVR_OBSERVED_TEAM_HIGH) bits.push(`It meets the observed Bly Team High range (~${PCVR_OBSERVED_TEAM_HIGH}%+). That range is what this team has seen on High rows. Zillow does not publish one universal High PCVR number.`);
  else bits.push(`It is short of the observed Bly Team High range (~${PCVR_OBSERVED_TEAM_HIGH}%+). That range is observed on this team, not an official Zillow threshold.`);
  return bits.join(" ");
}

export function overloadNote(a: any): string | null {
  const insight = typeof a?.insights === "string" ? a.insights.trim() : "";
  const cxn = numOrNull(a?.total_buyer_l90d);
  const insightFlag = /overload/i.test(insight);
  const over = cxn != null && cxn > OVERLOAD_CONNECTIONS;
  if (!insightFlag && !over) return null;
  if (insightFlag && over) {
    return `Overload: the live insight is “${insight}”. L90D buyer connections are ${num(cxn)}, above the ${OVERLOAD_CONNECTIONS}-connection line.`;
  }
  if (insightFlag) {
    return `Overload: the live insight is “${insight}” (more than ${OVERLOAD_CONNECTIONS} connections in L90D).${cxn != null ? ` This row shows ${num(cxn)} buyer connections.` : " Buyer-connection count is blank."}`;
  }
  return `L90D buyer connections are ${num(cxn)}, above the ${OVERLOAD_CONNECTIONS}-connection overload line. The insight on this row is ${insight ? `“${insight}”` : "blank"}.`;
}

type Drop = { from: string; to: string; fromN: number; toN: number; dropPct: number };

export function steepestDrop(buyer: any): Drop | null {
  if (!buyer || typeof buyer !== "object") return null;
  let best: Drop | null = null;
  for (let i = 1; i < FUNNEL_COUNTS.length; i++) {
    const prev = FUNNEL_COUNTS[i - 1];
    const next = FUNNEL_COUNTS[i];
    const fromN = numOrNull(buyer[prev.key]);
    const toN = numOrNull(buyer[next.key]);
    if (fromN == null || toN == null || fromN <= 0 || toN > fromN) continue;
    const dropPct = (100 * (fromN - toN)) / fromN;
    if (!best || dropPct > best.dropPct) best = { from: prev.label, to: next.label, fromN, toN, dropPct };
  }
  return best;
}

const COUNT_ONE: Record<string, string> = {
  Connections: "connection",
  Appointments: "appointment",
  Meetings: "meeting",
  Showings: "showing",
  Offers: "offer",
  "Pending + closed": "pending + closed",
};

export function funnelChain(buyer: any): string | null {
  if (!buyer || typeof buyer !== "object") return null;
  const parts = FUNNEL_COUNTS.map((s) => {
    const v = numOrNull(buyer[s.key]);
    if (v == null) return null;
    const word = v === 1 ? (COUNT_ONE[s.label] || s.label.toLowerCase()) : s.label.toLowerCase();
    return `${num(v)} ${word}`;
  }).filter(Boolean);
  return parts.length ? parts.join(" → ") : null;
}

export function weakestRateKeys(buyer: any): string[] {
  if (!buyer || typeof buyer !== "object") return [];
  const vals = FUNNEL_RATES
    .map((s) => ({ key: s.key, v: numOrNull(buyer[s.key]) }))
    .filter((x): x is { key: string; v: number } => x.v != null);
  if (!vals.length) return [];
  const min = Math.min(...vals.map((x) => x.v));
  return vals.filter((x) => x.v === min).map((x) => x.key);
}

function insightSentence(a: any): string | null {
  const insight = typeof a?.insights === "string" ? a.insights.trim() : "";
  if (!insight) return null;
  if (/overload/i.test(insight)) return null;
  return `Live insight: “${insight}”.`;
}

/** Plain-English reasons for the live Overall rating. */
export function whyLines(a: any): string[] {
  const kind = coachKind(a);
  const zhl = asRating(a?.zhl_preapproval_target_rating);
  const lines: string[] = [];
  switch (kind) {
    case "high": {
      lines.push(pcvrSentence(a));
      lines.push(paSentence(a));
      const met = numOrNull(a?.eligible_met_withs_l90d);
      if (!zhl && (met == null || met < ZHL_MIN_MET_WITHS)) {
        lines.push("With fewer than 5 eligible met-withs, a blank ZHL rating does not hold Overall below High.");
      }
      break;
    }
    case "fair-zhl": {
      const pcvr = numOrNull(a?.predicted_cvr);
      lines.push(
        pcvr == null
          ? "Predicted CVR is blank, so the high-level PCVR check cannot be confirmed from this row."
          : `Predicted CVR is ${pct(pcvr)}, which is high-level for this coaching view (${PCVR_HIGH_LEVEL}% or above).`,
      );
      if (pcvr != null && pcvr < PCVR_OBSERVED_TEAM_HIGH) {
        lines.push(`It is still short of the observed Bly Team High range (~${PCVR_OBSERVED_TEAM_HIGH}%+), which is not an official Zillow threshold.`);
      } else if (pcvr != null) {
        lines.push(`It also meets the observed Bly Team High range (~${PCVR_OBSERVED_TEAM_HIGH}%+). Zillow does not publish one universal High PCVR number.`);
      }
      lines.push(
        zhl === "Low"
          ? "ZHL Pre-Approval Rating is Low, and a missed ZHL target caps Overall at Fair."
          : "ZHL Pre-Approval Rating is Fair, and a missed ZHL target caps Overall at Fair.",
      );
      lines.push(paSentence(a));
      lines.push(pipelineSentence(a));
      break;
    }
    case "fair-pcvr":
    case "fair-both": {
      lines.push(pcvrSentence(a));
      lines.push(paSentence(a));
      if (kind === "fair-both") lines.push(pipelineSentence(a));
      break;
    }
    case "low": {
      lines.push(pcvrSentence(a));
      const chain = funnelChain(a?.buyer_l3m);
      const drop = steepestDrop(a?.buyer_l3m);
      if (!chain) lines.push("Buyer L3M funnel counts (appointments, meetings, showings, offers, pending + closed) are not on this row.");
      else {
        lines.push(`Buyer L3M funnel: ${chain}.`);
        if (drop) lines.push(`Steepest drop-off: ${drop.from} ${num(drop.fromN)} → ${drop.to} ${num(drop.toN)} (${Math.round(drop.dropPct)}% fewer).`);
      }
      lines.push(paSentence(a));
      break;
    }
    case "unrated": {
      lines.push("Overall Performance is blank on this row, so there is no High / Fair / Low rating to explain.");
      lines.push(pcvrSentence(a));
      lines.push(paSentence(a));
      break;
    }
    default: {
      const _n: never = kind;
      return _n;
    }
  }
  const insight = insightSentence(a);
  if (insight) lines.push(insight);
  const over = overloadNote(a);
  if (over) lines.push(over);
  return lines;
}

export function CriteriaLegend() {
  const [open, setOpen] = useState(true);
  return (
    <div className="zl-legend" data-coach-legend={open ? "open" : "closed"}>
      <button
        type="button"
        className="zl-legend-toggle"
        aria-expanded={open}
        aria-controls="zl-hfl-legend"
        onClick={() => setOpen((v) => !v)}
      >
        <span className="zl-caret-mark" aria-hidden="true">{open ? "▾" : "▸"}</span>
        How High / Fair / Low works
      </button>
      {open ? (
        <div id="zl-hfl-legend" className="zl-legend-body">
          <p>
            <b>Overall Performance</b> (<span className="zl-pill High">High</span> / <span className="zl-pill Fair">Fair</span> / <span className="zl-pill Low">Low</span>)
            {" "}combines <b>Buy-Side Predicted CVR</b> and <b>ZHL Pre-Approval Rating</b>. Both use a rolling 90-day window. PCVR also weights 180-day history and zip-code benchmarks.
          </p>
          <p>
            <b>ZHL Pre-Approval Rating</b> caps Overall at <b>Fair</b> when the target is missed.
            High target = <b>10%</b> of eligible met-with connections. Fair = <b>5%</b>.
            Fewer than 5 eligible met-withs leaves <code>zhl_preapproval_target_rating</code> blank (<b>N/A</b>, no ZHL cap).
            Eligible pre-approvals include non-Zillow leads.
          </p>
          <p>
            <b>Predicted CVR.</b> The official Tableau Insight glossary floor is <b>3.4%</b>
            {" "}(<b>CVR below Minimum</b> → Low). <b>3.5%–3.6%</b> is <b>CVR at risk</b>.
            Zillow does not publish one universal High PCVR number; it varies by zip code.
            {" "}<b>~4.6%+</b> is the <b>observed Bly Team High range</b>, not an official Zillow threshold.
          </p>
          <p>
            <b>Overload.</b> More than <b>45</b> connections in L90D → “Agent may be overloaded”.
          </p>
        </div>
      ) : null}
    </div>
  );
}

function Mark({ k, v, weak, note }: { k: string; v: string; weak?: boolean; note?: string }) {
  return (
    <div className={`zl-coach-mark${weak ? " weak" : ""}`}>
      <div className="k">{k}{weak ? " · coach here" : ""}</div>
      <div className="v serif">{v}</div>
      {note ? <div className="n">{note}</div> : null}
    </div>
  );
}

export function CoachingBreakdown({ agent }: { agent: any }) {
  const kind = coachKind(agent);
  const zhl = asRating(agent?.zhl_preapproval_target_rating);
  const buyer = agent?.buyer_l3m && typeof agent.buyer_l3m === "object" ? agent.buyer_l3m : null;
  const zpipe = agent?.zhl_l3m && typeof agent.zhl_l3m === "object" ? agent.zhl_l3m : null;
  const weak = new Set(weakestRateKeys(buyer));
  const drop = steepestDrop(buyer);
  const eligible = numOrNull(agent?.eligible_preapprovals_l90d);
  const target = numOrNull(agent?.zhl_preapproval_target);
  const gap = paGap(eligible, target);
  const ratingBlank = !zhl;
  const met = numOrNull(agent?.eligible_met_withs_l90d);
  let paMarker = `${eligible == null ? "—" : num(eligible)} / ${target == null ? "—" : num(target)}`;
  let paNote = "";
  if (ratingBlank && (met == null || met < ZHL_MIN_MET_WITHS)) {
    paMarker = "N/A";
    paNote = "<5 met-withs";
  } else if (gap == null) {
    paNote = "Gap unavailable — a count is blank";
  } else if (gap === 0) {
    paNote = "At or above target";
  } else {
    paNote = `+${gap} needed`;
  }
  const weakLabels = FUNNEL_RATES.filter((s) => weak.has(s.key)).map((s) => s.label);

  return (
    <div className="zl-coach" id={coachPanelId(agent?.agent || "")} data-coach-kind={kind} data-agent={agent?.agent || ""}>
      <div className="zl-coach-head">
        <b className="serif">Coaching Breakdown</b>
        <span className="zl-muted">{agent?.agent || "—"}</span>
      </div>
      <section className="zl-coach-sec">
        <h4>{coachTitle(kind, zhl)}</h4>
        {kind === "fair-zhl" ? (
          <p className="zl-coach-fast">Fastest path to High: hit the ZHL Pre-Approval target. Non-Zillow leads count too.</p>
        ) : null}
        <ul>
          {whyLines(agent).map((line, i) => <li key={i}>{line}</li>)}
        </ul>
      </section>
      <section className="zl-coach-sec">
        <h4>Markers to hit for High ASAP</h4>
        <div className="zl-coach-sub">ZHL Pre-Approvals</div>
        <div className="zl-coach-marks">
          <Mark k="Eligible / target" v={paMarker} note={paNote} weak={gap != null && gap > 0} />
          <Mark k="ZHL rating" v={zhlLabel(agent)} />
          <Mark k="Eligible met-withs" v={num(agent?.eligible_met_withs_l90d)} />
          <Mark k="Transfers" v={zpipe ? num(zpipe.zhl_total_transfers) : "—"} note={zpipe ? "L3M" : "Pipeline not on this row"} />
          <Mark k="Connected with LO" v={zpipe ? num(zpipe.connected_with_lo) : "—"} />
          <Mark k="Credit pulls" v={zpipe ? num(zpipe.credit_pulls) : "—"} />
        </div>
        <div className="zl-coach-sub">Conversion / funnel (buyer L3M)</div>
        {!buyer ? (
          <p className="zl-cap">Buyer L3M funnel rates and counts are not on this row.</p>
        ) : (
          <>
            <p className="zl-cap">
              {weakLabels.length
                ? `Weakest conversion step${weakLabels.length === 1 ? "" : "s"} on this row: ${weakLabels.join(", ")}. Highlighted from the live rates, not from a Zillow cutoff.`
                : "No funnel rates on this row to compare."}
              {drop ? ` Steepest count drop-off: ${drop.from} → ${drop.to}.` : ""}
            </p>
            <div className="zl-coach-marks">
              {FUNNEL_RATES.map((s) => (
                <Mark key={s.key} k={s.label} v={pct(buyer[s.key])} weak={weak.has(s.key)} />
              ))}
              <Mark k="CSAT" v={score(buyer.current_csat)} note="Score, not a conversion rate" />
              <Mark
                k="Closed / pending"
                v={`${num(agent?.total_closed_trx_l90d)} / ${num(agent?.pending_trx_l90d)}`}
                note="L90D"
              />
            </div>
            <div className="zl-coach-funnel" aria-label="Buyer L3M funnel counts">
              {FUNNEL_COUNTS.map((s) => (
                <span key={s.key} className={drop && drop.to === s.label ? "weak" : undefined}>
                  <b>{num(buyer[s.key])}</b> {s.label}
                </span>
              ))}
            </div>
          </>
        )}
      </section>
    </div>
  );
}
