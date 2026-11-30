import test from "node:test";
import assert from "node:assert/strict";
import { dbscan, haversineKm } from "./dbscan.js";
import { priorityBreakdown, priorityLevel } from "./priority.js";
import { suggestAssignments } from "./allocation.js";

test("haversine: 1 degree of latitude is about 111.2 km", () => {
  const d = haversineKm({ lat: 0, lng: 0 }, { lat: 1, lng: 0 });
  assert.ok(Math.abs(d - 111.2) < 0.5);
});

test("dbscan finds two clusters and keeps the isolated point as noise", () => {
  const near = (lat, lng, n) => Array.from({ length: n }, (_, i) => ({ lat: lat + i * 0.001, lng }));
  const pts = [...near(31.0, 75.0, 4), ...near(31.2, 75.2, 3), { lat: 32.5, lng: 76.5 }];
  const labels = dbscan(pts, { epsKm: 1, minPts: 3 });
  assert.deepEqual(new Set(labels.slice(0, 4)), new Set([labels[0]]));
  assert.notEqual(labels[0], labels[4]);
  assert.equal(labels[7], -1);
});

test("dbscan distance is geographic: same degree gap is shorter near the poles", () => {
  const eq = [{ lat: 0, lng: 0 }, { lat: 0, lng: 0.04 }, { lat: 0, lng: 0.08 }];
  const pole = [{ lat: 80, lng: 0 }, { lat: 80, lng: 0.04 }, { lat: 80, lng: 0.08 }];
  assert.deepEqual(dbscan(eq, { epsKm: 3, minPts: 3 }), [-1, -1, -1]);
  assert.deepEqual(dbscan(pole, { epsKm: 3, minPts: 3 }), [0, 0, 0]);
});

test("priority score and levels", () => {
  const now = new Date();
  const { score } = priorityBreakdown(
    { immediateDanger: true, medicalNeeded: true, specialNeeds: true, peopleAffected: 10, createdAt: new Date(now - 12 * 3.6e6) }, now);
  assert.equal(score, 100);
  assert.equal(priorityLevel(100), "CRITICAL");
  assert.equal(priorityLevel(10), "LOW");
});

test("allocation never double-books and respects team type", () => {
  const reqs = [
    { id: "r1", priorityScore: 90, emergencyType: "TRAPPED", peopleAffected: 3, latitude: 0, longitude: 0 },
    { id: "r2", priorityScore: 60, emergencyType: "TRAPPED", peopleAffected: 3, latitude: 0, longitude: 0.01 },
    { id: "r3", priorityScore: 50, emergencyType: "MEDICAL", peopleAffected: 1, latitude: 0, longitude: 0.02 },
  ];
  const teams = [
    { id: "boat", teamType: "BOAT", capacity: 5, available: true, latitude: 0, longitude: 0 },
    { id: "amb", teamType: "AMBULANCE", capacity: 2, available: true, latitude: 0, longitude: 0.02 },
  ];
  const s = suggestAssignments(reqs, teams);
  assert.deepEqual(s.map((x) => [x.requestId, x.teamId]), [["r1", "boat"], ["r3", "amb"]]);
});
