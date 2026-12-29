import { useState } from "react";
import {
  breakdownNum,
  breakdownPct,
  fmtCount,
  fmtPct,
  harBuyersModel,
  harBuyersNotes,
  pctOf,
  type BreakdownRow,
} from "./dbRecon2027Model";

type HarTab = "ownership" | "handoff";

function HarKpi(props: { label: string; value: string; hint?: string }) {
  return (
    <div className="spot county-kpi har-kpi">
      <span className="ck-placard">{props.label}</span>
      <b className="ck-num">{props.value}</b>
      {props.hint ? <span className="ck-placard">{props.hint}</span> : null}
    </div>
  );
}

function HarStatusRows(props: { rows: BreakdownRow[]; base: number | null; ariaLabel: string }) {
  if (!props.rows.length) return null;
  return (
    <div className="har-status" aria-label={props.ariaLabel}>
      {props.rows.map((row) => {
        const value = breakdownNum(row, "value");
        const storedPct = breakdownPct(row);
        const fill = Math.max(0, Math.min(100, storedPct ?? pctOf(value, props.base) ?? 0));
        const notes = harBuyersNotes(row.notes);
        return (
          <div key={row.id} className="har-status-row">
            <div className="har-status-head">
              <span>{row.label}</span>
              <span className="ck-num har-status-value">
                {fmtCount(value)}
                {storedPct != null ? ` · ${fmtPct(storedPct)}` : ""}
              </span>
            </div>
            <div className="track" role="presentation">
              <div className="fill" style={{ width: `${fill}%` }} />
            </div>
            {notes ? <p className="recon-note">{notes}</p> : null}
          </div>
        );
      })}
    </div>
  );
}

function CountyMissingTable(props: { rows: BreakdownRow[] }) {
  if (!props.rows.length) return null;
  return (
    <>
      <div className="ck-placard">Missing from FUB by county</div>
      <div className="recon-ref">
        <div className="recon-tablewrap recon-refwrap har-county-table">
          <table className="recon-reftable">
            <thead>
              <tr>
                <th>County</th>
                <th className="num">Missing Rows</th>
              </tr>
            </thead>
            <tbody>
              {props.rows.map((row) => (
                <tr key={row.id}>
                  <td>{row.label}</td>
                  <td className="num">{fmtCount(breakdownNum(row, "value"))}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="recon-cards recon-refcards">
          {props.rows.map((row) => (
            <article key={row.id} className="recon-card">
              <h3>{row.label}</h3>
              <dl>
                <div className="recon-card-pair">
                  <dt>Missing Rows</dt>
                  <dd className="ck-num">{fmtCount(breakdownNum(row, "value"))}</dd>
                </div>
              </dl>
            </article>
          ))}
        </div>
      </div>
    </>
  );
}

export function HarBuyersSection(props: { breakdown: BreakdownRow[] }) {
  const audit = harBuyersModel(props.breakdown);
  const [tab, setTab] = useState<HarTab>("ownership");
  if (!audit) return null;

  const stillOwnHint = audit.stillOwnPct == null ? undefined : fmtPct(audit.stillOwnPct);
  const queuedRow = audit.fubHandoff.find((row) => /updates queued/i.test(row.label));
  const missingRow = audit.fubHandoff.find((row) => /missing from fub/i.test(row.label));
  const queuedShare = queuedRow ? breakdownPct(queuedRow) : null;
  const missingShare = missingRow ? breakdownPct(missingRow) : null;
  const queuedHint = queuedShare == null ? undefined : `${fmtPct(queuedShare)} of still own`;
  const missingHint = missingShare == null ? "Fresh RPR valuation pass" : `${fmtPct(missingShare)} of still own`;

  return (
    <div className="recon-panel har-buyers" aria-label="All-Time HAR Buyers Verification & FUB Handoff">
      <div className="county-head">
        <h2>All-Time HAR Buyers Verification & FUB Handoff</h2>
        <span className="county-badge">Dec 28, 2026</span>
        <span className="county-cost">Staff aggregate</span>
      </div>
      <p className="county-lead">
        All-Time HAR Buyers Verification & FUB Handoff (Dec 28, 2026). Counts only — no buyer names, addresses, or sheet links.
      </p>
      <div className="spotlight county-kpis har-kpis">
        <HarKpi label="HAR Buyers Verified" value={fmtCount(audit.verified)} />
        <HarKpi label="Still Own Property" value={fmtCount(audit.stillOwn)} hint={stillOwnHint} />
        <HarKpi label="Existing FUB Updates Queued" value={fmtCount(audit.fubUpdatesQueued)} hint={queuedHint} />
        <HarKpi label="Missing from FUB" value={fmtCount(audit.missingFromFub)} hint={missingHint} />
      </div>

      <div className="rocker har-tabs" role="tablist" aria-label="HAR buyers verification views">
        <button
          type="button"
          role="tab"
          aria-selected={tab === "ownership"}
          className={tab === "ownership" ? "on" : ""}
          onClick={() => setTab("ownership")}
        >
          Era & Ownership
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === "handoff"}
          className={tab === "handoff" ? "on" : ""}
          onClick={() => setTab("handoff")}
        >
          FUB Handoff & Missing by County
        </button>
      </div>

      {tab === "ownership" ? (
        <div className="har-tabpanel" role="tabpanel">
          <div className="ck-placard">HAR scope and era</div>
          <HarStatusRows rows={audit.scope} base={audit.verified} ariaLabel="HAR scope and era" />
          <div className="ck-placard">Ownership status</div>
          <HarStatusRows rows={audit.ownershipStatus} base={audit.stillOwn} ariaLabel="Ownership status" />
        </div>
      ) : (
        <div className="har-tabpanel" role="tabpanel">
          <div className="ck-placard">FUB handoff</div>
          <HarStatusRows rows={audit.fubHandoff} base={audit.stillOwn} ariaLabel="FUB handoff" />
          <CountyMissingTable rows={audit.missingByCounty} />
        </div>
      )}
    </div>
  );
}
