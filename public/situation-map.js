// SPDX-License-Identifier: Apache-2.0
// Added in the community continuation, December 2026. See CHANGES.md.
// A person's own situation as a map, drawn as soon as the answer arrives: you where you are, what you rely on
// reaching you, who relies on you, and the organisations the answer named. The map is the main screen's map:
// real geography, every name labelled, nothing hidden behind a press. What the AI services suggested is marked
// unknown, never as fact; an organisation with an incident on record keeps that record's standing.
export function situationMap(result) {
  if (!result) return null;
  const nodes = [{ id: "you", name: "You", kind: "organisation", status: "origin", depth: 0, tags: ["you"], place: result.place || null }];
  const links = [];
  const seen = new Set(["you"]);
  const add = (node, link) => {
    if (!seen.has(node.id)) {
      seen.add(node.id);
      nodes.push(node);
    }
    if (link && !links.some((l) => l.id === link.id)) links.push(link);
  };
  const strand = (need, down) => {
    const id = `situation:${down ? "serves" : "needs"}:${need.kind}`;
    add(
      { id, name: need.label, kind: "sector", status: "documented", depth: 1, tags: [] },
      down
        ? { id: `you>${id}`, from: "you", to: id, kind: "dependency", status: "documented", relation: need.said?.[0]?.what || need.label }
        : { id: `${id}>you`, from: id, to: "you", kind: "dependency", status: "documented", relation: `You rely on ${need.said?.[0]?.what || need.label.toLowerCase()}` },
    );
    // The organisations named for this strand, openly suggested ones only, two at most so the map stays readable.
    for (const n of (need.names || []).filter((x) => x.open ?? (x.by?.length > 1 || x.record?.length)).slice(0, 2)) {
      const orgId = `org:${String(n.org || n.name).toLowerCase()}`;
      const hit = (n.record || []).some((x) => x.standing !== "possible");
      add(
        { id: orgId, name: n.name, kind: "organisation", status: hit ? "reported" : "unknown", depth: 2, tags: [] },
        { id: `${orgId}>${id}`, from: orgId, to: id, kind: "dependency", status: hit ? "reported" : "unknown", relation: hit ? `${n.name} has an incident on record` : `Suggested for ${need.label.toLowerCase()}, not checked` },
      );
    }
  };
  for (const need of result.needs || []) strand(need, false);
  for (const need of result.serves || []) strand(need, true);
  if (nodes.length < 2) return null;
  return { incidentId: "situation", origin: "you", situation: true, seed: { name: "You" }, nodes, links, findings: [] };
}
