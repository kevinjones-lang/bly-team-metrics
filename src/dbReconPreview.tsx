// Dev-only preview of #/db-reconciliation-2027 with a local snapshot fixture. Not a production entry.
import { createRoot } from "react-dom/client";
import DbReconciliation2027 from "./DbReconciliation2027";
import { dbRecon2027Fixture } from "./dev/dbRecon2027.fixture";
import "./styles.css";

const params = new URLSearchParams(window.location.search);
const fixture = dbRecon2027Fixture({
  legacy: params.get("legacy") === "1",
  isStaff: params.get("staff") !== "0",
  includeSkySlopeAudit: params.get("audit") !== "0",
  includeHarBuyers: params.get("har") !== "0",
});

function Unavailable() {
  return <p style={{ fontFamily: "Georgia, serif", padding: 24 }}>Database Reconciliation 2027 preview is for local development only.</p>;
}

const root = document.getElementById("root");
if (!root) throw new Error("missing root");

if (!import.meta.env.DEV) {
  createRoot(root).render(<Unavailable />);
} else {
  createRoot(root).render(
    <main>
      <DbReconciliation2027 fixture={fixture} />
    </main>,
  );
}
