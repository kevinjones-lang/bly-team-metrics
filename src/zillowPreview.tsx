// Dev-only preview of #/zillow with a synthetic leaderboard fixture. Not a production entry, and not live snapshot data.
import { createRoot } from "react-dom/client";
import Layout from "./Layout";
import "./styles.css";
import sample from "./dev/zillow.leaderboard.sample.json";

const current = window.location.hash.replace(/^#\/?/, "").split(/[/?]/)[0];
if (!current) window.location.hash = "#/zillow";

function Unavailable() {
  return <p style={{ fontFamily: "Georgia, serif", padding: 24 }}>Zillow preview is for local development only.</p>;
}

const root = document.getElementById("root");
if (!root) throw new Error("missing root");

if (!import.meta.env.DEV) {
  createRoot(root).render(<Unavailable />);
} else {
  createRoot(root).render(
    <Layout payload={{ zillow: sample }} asOf="2026-12-28" metricsPending={false} />,
  );
}
