import { useState } from "react";
import {
  breakdownNum,
  fmtCount,
  isAddressProportionRow,
  isSellerRepOnlyBuyerRow,
  pctOf,
  skySlopeAuditNotes,
  skyslopeAuditModel,
  type BreakdownRow,
} from "./dbRecon2027Model";

type AuditTab = "match" | "buyers";

function AuditKpi(props: { label: string; value: string; hint?: string }) {
  return (
    <div className="spot county-kpi skyslope-kpi">
      <span className="ck-placard">{props.label}</span>
      <b className="ck-num">{props.value}</b>
      {props.hint ? <span className="ck-placard">{props.hint}</span> : null}
    </div>
  );
}

function AuditStatusRows(props: {
  rows: BreakdownRow[];
  base: number | null;
  ariaLabel: string;
  tones?: readonly string[];
}) {
  if (!props.rows.length) return null;
  const showTrack = props.base != null;
  return (
    <div className="skyslope-status" aria-label={props.ariaLabel}>
      {props.rows.map((row, index) => {
        const value = breakdownNum(row, "value");
        const fill = Math.max(0, Math.min(100, pctOf(value, props.base) ?? 0));
        const notes = skySlopeAuditNotes(row.notes);
        const tone = props.tones?.[index % props.tones.length];
        return (
          <div key={row.id} className="skyslope-status-row">
            <div className="skyslope-status-head">
              <span>
                {tone ? <i className={`skyslope-swatch ${tone}`} aria-hidden="true" /> : null}
                {row.label}
              </span>
              <span className="ck-num">{fmtCount(value)}</span>
            </div>
            {showTrack ? (
              <div className="track" role="presentation">
                <div className={`fill${tone ? ` ${tone}` : ""}`} style={{ width: `${fill}%` }} />
              </div>
            ) : null}
            {notes ? <p className="recon-note">{notes}</p> : null}
          </div>
        );
      })}
    </div>
  );
}

function RoleMissingTable(props: { rows: BreakdownRow[] }) {
  if (!props.rows.length) return null;
  return (
    <>
      <div className="ck-placard">Missing from FUB by status and role</div>
      <div className="recon-ref">
      <div className="recon-tablewrap recon-refwrap skyslope-role-table">
        <table className="recon-reftable">
          <thead>
            <tr>
              <th>Status & Role</th>
              <th className="num">Missing Rows</th>
              <th>Notes / Email Split</th>
            </tr>
          </thead>
          <tbody>
            {props.rows.map((row) => (
              <tr key={row.id}>
                <td>{row.label}</td>
                <td className="num">{fmtCount(breakdownNum(row, "value"))}</td>
                <td className="recon-note">{skySlopeAuditNotes(row.notes) ?? "—"}</td>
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
            <p className="recon-note">{skySlopeAuditNotes(row.notes) ?? "—"}</p>
          </article>
        ))}
      </div>
      </div>
    </>
  );
}

function ClosedBuyerPanels(props: { rows: BreakdownRow[] }) {
  if (!props.rows.length) return null;
  const sellerRep = props.rows.filter(isSellerRepOnlyBuyerRow);
  const bly = props.rows.filter((row) => !isSellerRepOnlyBuyerRow(row));
  const groups = [
    { id: "bly", title: "Bly Closed Buyers", rows: bly },
    { id: "seller-rep", title: "Seller Rep Only", rows: sellerRep },
  ].filter((group) => group.rows.length);
  return (
    <div className="skyslope-buyer-grid">
      {groups.map((group) => {
        const values = group.rows.map((row) => breakdownNum(row, "value"));
        const total = values.every((value) => value == null) ? null : values.reduce<number>((sum, value) => sum + (value ?? 0), 0);
        return (
          <div key={group.id} className="skyslope-buyer-card">
            <div className="ck-placard">{group.title}</div>
            <b className="ck-num">{fmtCount(total)}</b>
            <AuditStatusRows rows={group.rows} base={total} ariaLabel={group.title} />
          </div>
        );
      })}
    </div>
  );
}

function AddressAudit(props: { rows: BreakdownRow[]; matchedBly: number | null }) {
  if (!props.rows.length) return null;
  const proportionRows = props.rows.filter(isAddressProportionRow);
  const mailingRows = props.rows.filter((row) => !isAddressProportionRow(row));
  const proportionValues = proportionRows.map((row) => breakdownNum(row, "value"));
  const summed = proportionValues.every((value) => value == null)
    ? null
    : proportionValues.reduce<number>((sum, value) => sum + (value ?? 0), 0);
  const base = props.matchedBly ?? summed;
  const tones = ["teal", "gold", "coral", "blue"] as const;
  return (
    <div className="skyslope-address">
      <div className="ck-placard">
        Address audit · {fmtCount(props.matchedBly)} matched Bly Closed Buyers
      </div>
      {proportionRows.length ? (
        <div
          className="skyslope-stack"
          role="img"
          aria-label={`Address match mix for ${fmtCount(base)} matched Bly Closed Buyers`}
        >
          {proportionRows.map((row, index) => {
            const value = breakdownNum(row, "value");
            const width = base && value != null ? Math.max(0, (value / base) * 100) : 0;
            return (
              <i
                key={row.id}
                className={`skyslope-stack-seg ${tones[index % tones.length]}`}
                style={{ width: `${width}%` }}
                title={`${row.label}: ${fmtCount(value)}`}
              />
            );
          })}
        </div>
      ) : null}
      <AuditStatusRows rows={proportionRows} base={base || null} ariaLabel="Closed buyer address audit" tones={tones} />
      {mailingRows.length ? <AuditStatusRows rows={mailingRows} base={null} ariaLabel="SkySlope mailing address" /> : null}
    </div>
  );
}

function PhaseCards(props: { rows: BreakdownRow[] }) {
  if (!props.rows.length) return null;
  return (
    <div className="skyslope-phases">
      <div className="ck-placard">Phases 1–3 already completed</div>
      <div className="skyslope-phase-grid">
        {props.rows.map((row) => {
          const notes = skySlopeAuditNotes(row.notes);
          return (
            <article key={row.id} className="plan-card done">
              <div className="plan-card-top">
                <span className="plan-phase">{row.label}</span>
                <span className="plan-status done">Completed</span>
              </div>
              <b className="ck-num">{fmtCount(breakdownNum(row, "value"))}</b>
              {notes && !/^completed$/i.test(notes) ? <p>{notes}</p> : null}
            </article>
          );
        })}
      </div>
    </div>
  );
}

export function SkySlopeAuditSection(props: { breakdown: BreakdownRow[] }) {
  const audit = skyslopeAuditModel(props.breakdown);
  const [tab, setTab] = useState<AuditTab>("match");
  if (!audit) return null;

  const contactHint = skySlopeAuditNotes(audit.scope.find((row) => /all client contact rows/i.test(row.label))?.notes);
  const closedHint = skySlopeAuditNotes(audit.scope.find((row) => /closed buyers rows/i.test(row.label))?.notes);
  const notInFubHint = audit.notInFubWithValidEmail == null
    ? "Not in FUB"
    : `${fmtCount(audit.notInFubWithValidEmail)} with valid email`;
  const fubBase = audit.contactRows;
  const scopeNotes = audit.scope
    .map((row) => ({ row, notes: skySlopeAuditNotes(row.notes) }))
    .filter((item) => item.notes);

  return (
    <div className="recon-panel skyslope-audit" aria-label="SkySlope Client Contacts & FUB Audit">
      <div className="county-head">
        <h2>SkySlope All-Time Client Contacts & FUB Audit</h2>
        <span className="county-badge">Dec 28, 2026</span>
        <span className="county-cost">Staff aggregate</span>
      </div>
      <p className="county-lead">
        SkySlope All-Time Client Contacts & FUB Audit (Dec 28, 2026). Counts only — no contact names, emails, or sheet links.
      </p>
      <div className="spotlight county-kpis skyslope-kpis">
        <AuditKpi label="All Client Contact Rows" value={fmtCount(audit.contactRows)} hint={contactHint ?? undefined} />
        <AuditKpi label="Matched in FUB" value={fmtCount(audit.matchedInFub)} />
        <AuditKpi label="Not in FUB" value={fmtCount(audit.notInFub)} hint={notInFubHint} />
        <AuditKpi label="Closed Buyers" value={fmtCount(audit.closedBuyerRows)} hint={closedHint ?? undefined} />
      </div>
      {scopeNotes.length ? (
        <ul className="county-break-notes">
          {audit.scope.map((row) => (
            <li key={row.id}>
              <b>{row.label}</b>
              {row.value != null ? ` · ${fmtCount(breakdownNum(row, "value"))}` : ""}
              {skySlopeAuditNotes(row.notes) ? ` — ${skySlopeAuditNotes(row.notes)}` : ""}
            </li>
          ))}
        </ul>
      ) : null}

      <div className="rocker skyslope-tabs" role="tablist" aria-label="SkySlope audit views">
        <button
          type="button"
          role="tab"
          aria-selected={tab === "match"}
          className={tab === "match" ? "on" : ""}
          onClick={() => setTab("match")}
        >
          FUB Match & Missing by Role
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === "buyers"}
          className={tab === "buyers" ? "on" : ""}
          onClick={() => setTab("buyers")}
        >
          Closed Buyers & Address Audit
        </button>
      </div>

      {tab === "match" ? (
        <div className="skyslope-tabpanel" role="tabpanel">
          <div className="ck-placard">FUB match overall</div>
          <AuditStatusRows rows={audit.fubOverall} base={fubBase} ariaLabel="FUB match overall" />
          <RoleMissingTable rows={audit.notInFubByRole} />
        </div>
      ) : (
        <div className="skyslope-tabpanel" role="tabpanel">
          <ClosedBuyerPanels rows={audit.closedBuyers} />
          <AddressAudit rows={audit.closedBuyerAddresses} matchedBly={audit.blyClosedBuyersMatched} />
          <PhaseCards rows={audit.phasesCompleted} />
        </div>
      )}
    </div>
  );
}
