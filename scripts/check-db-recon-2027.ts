import assert from "node:assert/strict";
import {
  agentSnapshotStops,
  resolveAgentField,
  resolvePondField,
  stretchTargetCaption,
  stretchTargetCountFor,
  teamSnapshotStops,
} from "../src/dbRecon2027Model.ts";
import { dbRecon2027Fixture } from "../src/dev/dbRecon2027.fixture.ts";

assert.equal(stretchTargetCountFor("good_email", 67002), 53602);
assert.equal(stretchTargetCountFor("full_address", 67002), 42882);
assert.equal(stretchTargetCountFor("ylopo_link", 67002), 42882);
assert.equal(stretchTargetCountFor("effective_seller_alert", 67002), 34306);
assert.equal(stretchTargetCountFor("seller_report_fub", 67002), 34306);
assert.equal(stretchTargetCaption("good_email"), "80%");
assert.equal(stretchTargetCaption("full_address"), "80% of Good Email target · 64% of DB");
assert.equal(stretchTargetCaption("ylopo_link"), "80% of Good Email target · 64% of DB");
assert.equal(stretchTargetCaption("effective_seller_alert"), "80% of Full Address target · 51.2% of DB");

const daily = dbRecon2027Fixture();
const teamStops = teamSnapshotStops(daily.team);
assert.deepEqual(teamStops.map((s) => s.key), [
  "dec07",
  "dec18",
  "dec23",
  "2026-12-24",
  "2026-12-25",
  "2026-12-26",
  "2026-12-27",
  "current",
]);
assert.equal(teamStops.some((s) => s.key === "2026-12-28"), false);

const agentStops = agentSnapshotStops(teamStops, daily.agents);
assert.deepEqual(agentStops.map((s) => s.key), [
  "dec23",
  "2026-12-24",
  "2026-12-25",
  "2026-12-26",
  "2026-12-27",
  "current",
]);

const legacy = dbRecon2027Fixture({ legacy: true });
assert.deepEqual(teamSnapshotStops(legacy.team).map((s) => s.key), ["dec07", "dec18", "dec23", "current"]);
assert.deepEqual(agentSnapshotStops(teamSnapshotStops(legacy.team), legacy.agents).map((s) => s.key), ["dec23", "current"]);

const dec25Agent = resolveAgentField(daily.agents, 7, "2026-12-25", "ylopo_link_have");
assert.equal(dec25Agent.value, null);
assert.equal(dec25Agent.fallback, false);
const dec25Pond = resolvePondField(daily.ponds, 4, "2026-12-25", "ylopo_link_have");
assert.equal(dec25Pond.value, null);
assert.equal(dec25Pond.fallback, false);

const liveAgentTotal = resolveAgentField(daily.agents, 7, "current", "total_contacts");
assert.equal(liveAgentTotal.value, 414);
assert.equal(liveAgentTotal.fallback, true);

console.log("db recon 2027 checks passed");
