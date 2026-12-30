// SPDX-License-Identifier: Apache-2.0
// The situation answer as a map: drawn at once, on real geography, suggested names never shown as fact.
import test from "node:test";
import assert from "node:assert/strict";
import { situationMap } from "../public/situation-map.js";

const need = (kind, label, names = []) => ({ kind, label, said: [{ what: label.toLowerCase() }], names });
const result = {
  place: { lat: -38.15, lon: 144.36, country: "Australia" },
  needs: [need("fuel", "Fuel", [{ name: "Ampol", org: "ampol", open: true, record: [] }, { name: "Hidden Co", org: "hidden", open: false, record: [] }]), need("connection", "Phone and internet", [{ name: "Telstra", org: "telstra", open: true, record: [{ standing: "confirmed" }] }])],
  serves: [need("customers", "Customers")],
};

test("you, every strand and the named organisations are on the map with links both ways", () => {
  const g = situationMap(result);
  assert.equal(g.situation, true);
  assert.equal(g.mine, undefined, "real geography, not the schematic");
  const names = g.nodes.map((n) => n.name);
  for (const name of ["You", "Fuel", "Phone and internet", "Customers", "Ampol", "Telstra"]) assert.ok(names.includes(name), name);
  assert.ok(!names.includes("Hidden Co"), "a name suggested by one service alone stays off the map");
  assert.equal(new Set(g.nodes.map((n) => n.id)).size, g.nodes.length);
  for (const l of g.links) for (const end of [l.from, l.to]) assert.ok(g.nodes.some((n) => n.id === end), end);
  assert.ok(g.links.some((l) => l.to === "you"), "what you rely on reaches you");
  assert.ok(g.links.some((l) => l.from === "you"), "who relies on you is reached from you");
});

test("suggested is unknown, on record is reported, nothing is invented", () => {
  const g = situationMap(result);
  assert.equal(g.nodes.find((n) => n.name === "Ampol").status, "unknown");
  assert.equal(g.nodes.find((n) => n.name === "Telstra").status, "reported");
  assert.equal(situationMap(null), null);
  assert.equal(situationMap({ needs: [], serves: [] }), null);
});
