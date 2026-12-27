import { useAgent } from "./agent";

type Tile = {
  id: string;
  label: string;
  hint: string;
  group: string;
  /** Internal hash route without #, e.g. "team" */
  route?: string;
  /** External https URL — confirmed only */
  href?: string;
  /** Path under public/; default hub-thumbs/<id>.webp */
  thumb?: string;
  note?: string;
};

/** Ops hub tiles: confirmed URLs / in-app routes only. Referral Hub is one applet, not the whole page. */
export const HUB_TILES: Tile[] = [
  { id: "referrals", label: "Referral Hub", hint: "Out-of-area client handoffs", group: "Apps", route: "referrals" },
  { id: "listings", label: "Listings & Closings", hint: "HAR listings, leases, and closings", group: "Apps", route: "listings" },
  { id: "team", label: "Team Metrics", hint: "Production, leads, P&L", group: "Metrics", route: "team" },
  { id: "budget", label: "Budget vs Actual", hint: "2027 budget vs P&L actuals", group: "Metrics", route: "budget" },
  { id: "myt", label: "Multi-Year Trends", hint: "Year × month tables", group: "Metrics", route: "myt" },
  { id: "history", label: "History", hint: "MLS + live production, 1997 to today", group: "Metrics", route: "history" },
  { id: "history-report", label: "Trend Report", hint: "Multi-year trends, 1997 to today", group: "Metrics", route: "history-report" },
  { id: "fub-audit", label: "FUB Audit", hint: "Follow Up Boss health", group: "Metrics", route: "fub-audit" },
  { id: "fello", label: "Fello", hint: "Felix AI to closing", group: "Metrics", route: "fello" },
  { id: "zillow", label: "Zillow Preferred", hint: "Tableau mirror · ratings & coaching", group: "Metrics", route: "zillow" },
  { id: "ylopo", label: "Ylopo", hint: "Cost, leads & closings", group: "Metrics", route: "ylopo" },
  { id: "ylopo-stars-performance", label: "Ylopo Stars Performance", hint: "Live Ylopo Stars metrics", group: "Metrics", href: "https://stars.ylopo.com/v2/performance", thumb: "hub-thumbs/ylopo.webp" },
  { id: "db-reconciliation-2027", label: "Bly Team Database Reconciliation 2027", hint: "FUB-to-Ylopo health · Dec 7 vs Dec 23 · per-agent", group: "Metrics", route: "db-reconciliation-2027", thumb: "db-recon/hub-tile-db-recon-2027.webp" },
  { id: "recruiting", label: "Recruiting Dynamics", hint: "Live recruiting funnel", group: "Metrics", route: "recruiting" },
  { id: "fub", label: "Follow Up Boss", hint: "agentbly1 CRM", group: "CRM & leads", href: "https://agentbly1.followupboss.com" },
  { id: "fub-zillow-rpt", label: "FUB Zillow Reporting", hint: "Kahla login", group: "CRM & leads", href: "https://agentbly1.followupboss.com/2/reporting/zillow-reporting" },
  { id: "kahla-sheet", label: "Kahla Preferred sheet", hint: "Zillow Preferred workbook", group: "CRM & leads", href: "https://docs.google.com/spreadsheets/d/11VPtEWP_482Yt6OVWAZkGxkxXcE7nmI4sP_qKMz6t1s" },
  { id: "rec-master", label: "Recruiting Master Tracker", hint: "Google Sheet", group: "Recruiting", href: "https://docs.google.com/spreadsheets/d/18XXe2ap4b6DqUGgRW8GrT8GUceT7dt2k4VgyglQZpPo/edit" },
  { id: "calculators", label: "Calculators", hint: "Commission split & business plan", group: "Tools", href: "https://kevinjones-lang.github.io/bly-team-calculators/" },
  { id: "mortgage-calc", label: "Mortgage Calculator", hint: "Team mortgage calculator", group: "Tools", href: "https://kevinjones-lang.github.io/bly-mortgage-calculator/" },
  { id: "tv-listings", label: "Bly TV Listings", hint: "Listing TV / media board", group: "Tools", href: "https://kevinjones-lang.github.io/bly-tv-listings/" },
  { id: "agent-training", label: "Agent Training", hint: "New agent training", group: "Tools", href: "https://bly-agent-training.vercel.app/#/agent" },
  { id: "video-library", label: "Video Library", hint: "Video classes (Slack sign-in)", group: "Tools", href: "https://bly-video-library.kevin-jones-cd2.workers.dev" },
  { id: "design-library", label: "Design Library", hint: "Browse and manage Claude Design decks, documents and templates.", group: "Tools", href: "https://cursor.com/canvas/store-86a9552f-2cf0-4834-9d19-43b4d1550eb8/60fd40fb-32fa-4b54-80c0-37a29f383bb8", note: "Kevin only" },
  { id: "calendar-2027", label: "Calendar Planner", hint: "2027 training calendar", group: "Tools", href: "https://bly-calendar-planner.vercel.app" },
  { id: "workbook-library", label: "Workbook Library", hint: "Interactive class workbooks (separate sign-in)", group: "Tools", href: "https://bly-workbook-library.vercel.app" },
];

const GROUPS = ["Apps", "Metrics", "CRM & leads", "Recruiting", "Tools"];

export default function Hub() {
  const { href } = useAgent();
  return (
    <div className="page-body hub">
      <h1 className="page-title serif">Operations hub</h1>
      <p className="summary">One stop for Bly Team ops sites and dashboards. Open a tile to jump in.</p>
      {GROUPS.map((g) => {
        const tiles = HUB_TILES.filter((t) => t.group === g);
        if (!tiles.length) return null;
        return (
          <section key={g} className="section hub-section">
            <h2 className="serif">{g}</h2>
            <div className="hub-grid">
              {tiles.map((t) => {
                const isExt = Boolean(t.href);
                const link = isExt ? t.href! : href("#/" + t.route);
                return (
                  <a
                    key={t.id}
                    className="hub-tile"
                    href={link}
                    {...(isExt ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                  >
                    <span className="hub-tile-mark" aria-hidden />
                    <img
                      className="hub-tile-thumb"
                      src={import.meta.env.BASE_URL + (t.thumb ?? "hub-thumbs/" + t.id + ".webp")}
                      alt=""
                      loading="lazy"
                    />
                    <span className="hub-tile-label serif">{t.label}</span>
                    <span className="hub-tile-hint">{t.hint}</span>
                    {isExt ? <span className="hub-tile-ext">Opens externally</span> : null}
                  </a>
                );
              })}
            </div>
          </section>
        );
      })}
    </div>
  );
}
