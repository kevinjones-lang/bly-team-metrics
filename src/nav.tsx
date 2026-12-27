import { type ReactNode } from "react";
import Dashboard from "./Dashboard";
import FubAudit from "./FubTabs";
import Recruiting from "./Recruiting";
import Fello from "./Fello";
import Zillow from "./Zillow";
import Ylopo from "./Ylopo";
import Myt from "./Myt";
import History, { TrendReport } from "./History";
import Budget from "./Budget";
import Hub from "./Hub";
import KevinMls from "./KevinMls";
import Listings from "./listings/Listings";
import Referrals from "./referrals/Referrals";
import { useAgent, TeamOnly } from "./agent";
import DbReconciliation2027 from "./DbReconciliation2027";

function RecruitingGate({ data }: { data: any }) { const { agent } = useAgent(); return agent ? <div className="page-body"><h1 className="page-title serif">Recruiting Dynamics</h1><TeamOnly what="Recruiting Dynamics" /></div> : <Recruiting data={data} />; }
function BudgetGate({ data }: { data: any }) { const { agent } = useAgent(); return agent ? <div className="page-body"><h1 className="page-title serif">2027 Budget vs Actual</h1><TeamOnly what="2027 Budget vs Actual" /></div> : <Budget data={data} />; }

function SnapshotMissing({ title }: { title: string }) {
  return (
    <div className="page-body">
      <h1 className="page-title serif">{title}</h1>
      <div className="gatecard">
        <h1 className="serif">No snapshot yet</h1>
        <p className="rule" />
        <p>Metrics did not load. This page waits for the daily snapshot. Referral Hub and the ops hub stay available.</p>
      </div>
    </div>
  );
}

/** Sidebar entries. Add a new component by appending one object; hash route = #/<id>. */
export type NavItem = { id: string; label: string; hint?: string; render: (payload: any, asOf?: string) => ReactNode };
/** Kevin-only (not in NAV, so it is never listed for anyone else): Layout adds it only when the server says is_kevin(). The data itself is behind RLS. */
export const KEVIN_NAV: NavItem = { id: "kevin-mls", label: "Kevin · My MLS History", hint: "Private: your pre-Bly MLS, by brokerage", render: () => <KevinMls /> };
export const NAV: NavItem[] = [
  { id: "hub", label: "Ops Hub", hint: "All sites & apps", render: () => <Hub /> },
  { id: "referrals", label: "Referral Hub", hint: "Out-of-area handoffs", render: () => <Referrals /> },
  { id: "listings", label: "Listings & Closings", hint: "HAR listings and closings", render: () => <Listings /> },
  { id: "team", label: "Team Metrics", hint: "Production, leads, P&L", render: (p) => p ? <Dashboard /> : <SnapshotMissing title="The Bly Team Metrics" /> },
  { id: "budget", label: "Budget vs Actual", hint: "2027 budget & P&L", render: (p) => <BudgetGate data={p?.budget} /> },
  { id: "myt", label: "Multi-Year Trends", hint: "Year × month tables", render: (p) => <Myt data={p?.myt} /> },
  { id: "history", label: "History", hint: "MLS + live, 1997 to today", render: (p) => <History payload={p} /> },
  { id: "history-report", label: "Trend Report", hint: "Multi-year, 1997 to today", render: (p) => <TrendReport payload={p} /> },
  { id: "fub-audit", label: "FUB Audit", hint: "Follow Up Boss health", render: (p) => <FubAudit data={p?.fub_audit} /> },
  { id: "fello", label: "Fello", hint: "Felix AI to closing", render: (p) => <Fello data={p?.fello} /> },
  { id: "zillow", label: "Zillow", hint: "Tableau Preferred mirror", render: (p, asOf) => <Zillow data={p?.zillow} asOf={asOf} /> },
  { id: "ylopo", label: "Ylopo", hint: "Cost and outcome totals", render: (p) => <Ylopo data={p?.ylopo} /> },
  { id: "recruiting", label: "Recruiting Dynamics", hint: "Agent recruiting funnel", render: (p) => <RecruitingGate data={p?.recruiting} /> },
  { id: "db-reconciliation-2027", label: "DB Recon 2027", hint: "Database Reconciliation 2027 cockpit", render: () => <DbReconciliation2027 /> },
];
