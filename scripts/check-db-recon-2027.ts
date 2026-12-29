import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import {
  agentSnapshotStops,
  parseNotInFubEmailSplit,
  resolveAgentField,
  resolvePondField,
  harBuyersModel,
  harBuyersNotes,
  skySlopeAuditNotes,
  skyslopeAuditModel,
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

assert.equal(skyslopeAuditModel([]), null);
assert.equal(skyslopeAuditModel(dbRecon2027Fixture({ includeSkySlopeAudit: false }).breakdown), null);
assert.equal(harBuyersModel([]), null);
assert.equal(harBuyersModel(dbRecon2027Fixture({ includeHarBuyers: false }).breakdown), null);

const audit = skyslopeAuditModel(daily.breakdown);
assert.ok(audit);
assert.equal(audit.scope.length, 5);
assert.equal(audit.fubOverall.length, 5);
assert.equal(audit.notInFubByRole.length, 16);
assert.equal(audit.closedBuyers.length, 6);
assert.equal(audit.closedBuyerAddresses.length, 5);
assert.equal(audit.phasesCompleted.length, 3);
assert.equal(audit.contactRows, 8075);
assert.equal(audit.matchedInFub, 3469);
assert.equal(audit.notInFub, 3791);
assert.equal(audit.notInFubWithValidEmail, 410);
assert.equal(audit.closedBuyerRows, 2299);
assert.equal(audit.blyClosedBuyersMatched, 1240);
assert.equal(audit.fubOverall.reduce((sum, row) => sum + Number(row.value), 0), 8075);
assert.equal(audit.notInFubByRole.reduce((sum, row) => sum + Number(row.value), 0), 3791);
assert.equal(audit.closedBuyers.reduce((sum, row) => sum + Number(row.value), 0), 2299);
assert.equal(
  audit.closedBuyerAddresses.filter((row) => !/mailing address/i.test(row.label)).reduce((sum, row) => sum + Number(row.value), 0),
  1240,
);
assert.deepEqual(parseNotInFubEmailSplit("62 with valid email · 957 without valid email"), { withEmail: 62, withoutEmail: 957 });
assert.equal(parseNotInFubEmailSplit("no split here"), null);
assert.equal(skySlopeAuditNotes("See https://docs.google.com/spreadsheets/d/abc and 12 with valid email · 3 without valid email"), "See and 12 with valid email · 3 without valid email");
assert.equal(JSON.stringify(daily.breakdown).includes("docs.google.com"), false);
assert.equal(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i.test(JSON.stringify(daily.breakdown)), false);

const har = harBuyersModel(daily.breakdown);
assert.ok(har);
assert.equal(har.scope.length, 5);
assert.equal(har.ownershipStatus.length, 3);
assert.equal(har.fubHandoff.length, 4);
assert.equal(har.missingByCounty.length, 6);
assert.equal(har.verified, 2079);
assert.equal(har.stillOwn, 1210);
assert.equal(har.stillOwnPct, 58.2);
assert.equal(har.fubUpdatesQueued, 1018);
assert.equal(har.missingFromFub, 192);
assert.equal(har.ownershipStatus.reduce((sum, row) => sum + Number(row.value), 0), 1210);
assert.equal(har.missingByCounty.reduce((sum, row) => sum + Number(row.value), 0), 192);
assert.equal(Number(har.scope.find((row) => row.label === "2020–2026 Buyers Still Own")?.value) + Number(har.scope.find((row) => row.label === "Pre-2020 Buyers Still Own")?.value), 1210);
assert.equal(harBuyersNotes("See https://docs.google.com/spreadsheets/d/abc and hold"), "See and hold");

const pageSrc = readFileSync(new URL("../src/DbReconciliation2027.tsx", import.meta.url), "utf8");
assert.match(pageSrc, /SkySlopeAuditSection/);
assert.match(pageSrc, /HarBuyersSection/);
assert.match(pageSrc, /isStaff && mode === "TEAM" \? \(\s*<SkySlopeAuditSection/);
assert.match(pageSrc, /isStaff && mode === "TEAM" \? \(\s*<HarBuyersSection/);
const sectionSrc = readFileSync(new URL("../src/SkySlopeAuditSection.tsx", import.meta.url), "utf8");
assert.match(sectionSrc, /if \(!audit\) return null/);
assert.equal(sectionSrc.includes("docs.google.com"), false);
const harSrc = readFileSync(new URL("../src/HarBuyersSection.tsx", import.meta.url), "utf8");
assert.match(harSrc, /if \(!audit\) return null/);
assert.equal(harSrc.includes("docs.google.com"), false);

console.log("db recon 2027 checks passed");
