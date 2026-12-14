import assert from "node:assert/strict";
import test from "node:test";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { parkTrees, parkTreeRows } from "../src/park-trees.js";
import {
  assignParkSpecies,
  parkGenusShares,
  parkInventoryTree,
  parkLeafTint,
  parkSpeciesAt,
  parkSpeciesFromName,
  parkTreeCellSize,
  parkTreeNearLake,
  parkTreeSpecies,
  parkTreeVariation,
  parkTreeVertex,
  placePineBoughs,
} from "../src/park-tree-species.js";
import inventory from "../src/park-tree-inventory.json" with { type: "json" };

function layout() {
  const data = { trees: [] };
  parkTrees(data);
  return data.trees;
}

test("the original 976 positions, order and survey scales are unchanged", () => {
  const trees = layout();
  assert.equal(trees.length, 976);
  const digest = createHash("sha256")
    .update(JSON.stringify(trees.map(([x, z, , size]) => [x, z, size])))
    .digest("hex");
  assert.equal(digest, "d04acf346826ddd11fbc82bda08dc08548dec3be199d9ca9555014f112a6a567");
  const existing = [1, 2, 0];
  const data = { trees: [existing] };
  parkTrees(data);
  assert.equal(data.trees[0], existing);
  assert.equal(data.trees.length, 977);
});

test("all palettes are represented and the final mix follows the verified inventory shares", () => {
  const counts = Object.fromEntries(Object.keys(parkGenusShares).map((s) => [s, 0]));
  const palettes = new Set();
  let conifers = 0;
  for (const [, , kind] of layout()) {
    assert.ok(kind.startsWith("park-"));
    const spec = parkTreeSpecies[kind.slice(5)];
    assert.ok(spec);
    palettes.add(kind);
    counts[spec.genus]++;
    if (spec.source === 2) conifers++;
  }
  assert.equal(palettes.size, Object.keys(parkTreeSpecies).length);
  for (const [genus, target] of Object.entries(parkGenusShares)) {
    const actual = counts[genus] * 100 / parkTreeRows.length;
    assert.ok(Math.abs(actual - target) <= 2, `${genus}: ${actual}% vs ${target}%`);
  }
  assert.ok(conifers / parkTreeRows.length >= 0.15);
  assert.ok(conifers / parkTreeRows.length <= 0.21);
});

test("deficit allocation is independent of input order and keeps known identities", () => {
  const before = JSON.stringify(parkTreeRows);
  const plan = assignParkSpecies(parkTreeRows);
  assert.deepEqual(assignParkSpecies([...parkTreeRows].reverse()).reverse(), plan);
  const shuffled = [...parkTreeRows].sort((a, b) => a[1] - b[1] || a[0] - b[0]);
  const assigned = new Map(assignParkSpecies(shuffled).map((s, i) => [shuffled[i].slice(0, 2).join(","), s]));
  const groves = parkTreeRows.filter(([, , legacy]) => legacy === 2);
  for (const [i, row] of parkTreeRows.entries()) {
    const [x, z] = row;
    assert.equal(assigned.get(`${x},${z}`), plan[i]);
    const fixed = parkSpeciesAt(...row);
    if (fixed) assert.equal(plan[i], fixed);
    else if (parkTreeSpecies[plan[i]].source === 2) {
      assert.ok(groves.some(([u, v]) => Math.hypot(x - u, z - v) <= 55));
    }
  }
  assert.equal(JSON.stringify(parkTreeRows), before);
});

test("inventory spelling and case select the intended species or documented proxy", () => {
  for (const [name, expected] of [
    ["Maple, sugar", "sugar-maple"], ["Norway maple", "norway-maple"],
    ["Maple, silver", "silver-maple"], ["Oak, red", "red-oak"],
    ["Oak, burr", "bur-oak"], ["Bur oak", "bur-oak"],
    ["Locust, honey", "honey-locust"], ["Linden, little leaf", "linden"],
    ["Basswood", "linden"], ["Willow, var", "willow"],
    ["Spruce, White", "white-spruce"], ["Spruce, Norway", "norway-spruce"],
    ["Pine, White", "white-pine"], ["Pine, austrian", "austrian-pine"],
    ["Birch, var", "birch"], ["Maple, freeman", "sugar-maple"],
    ["Pine, Scots", "austrian-pine"], ["Elm, var", "elm"],
    ["Maple, red", "red-maple"], ["Maple, red columnar", "red-maple"],
    ["Cedar", "cedar"], ["Plane, london", "london-plane"],
    ["Crabapple var", "crabapple"], ["Ginkgo", "ginkgo"],
    ["Ash, white", "ash"], ["Ash, green", "ash"],
    ["Mountain ash, var", "mixed-broadleaf"], ["Kentucky Coffeetree", "mixed-broadleaf"],
    ["Beech, american", "mixed-broadleaf"], ["Tamarack", "mixed-conifer"],
  ]) assert.equal(parkSpeciesFromName(name), expected, name);
  assert.equal(parkSpeciesFromName("unknown"), undefined);
  assert.equal(parkSpeciesFromName(), undefined);
});

test("the conservative snapshot maps unique records to retained tree positions", () => {
  const trees = layout();
  const positions = new Set(trees.map(([x, z]) => `${x},${z}`));
  assert.equal(inventory.trees.length, 666);
  assert.equal(inventory.toleranceMetres, 0.1);
  const ids = new Set();
  for (const [x, z, id, name] of inventory.trees) {
    assert.ok(positions.has(`${x},${z}`));
    assert.ok(!ids.has(id));
    ids.add(id);
    assert.deepEqual(parkInventoryTree(x, z), { id, name: inventory.names[name] });
    const known = parkSpeciesFromName(inventory.names[name]);
    if (known) {
      // Location and the old generic model cannot overwrite a known taxon.
      for (const legacy of [0, 1, 2, 3]) assert.equal(parkSpeciesAt(x, z, legacy), known);
    }
  }
});

test("unconfirmed conifers stay in groves and lake-side willows use existing trunks", () => {
  for (const [x, z] of [[968.3, 949.5], [971.6, 948.1]]) {
    assert.equal(parkInventoryTree(x, z), undefined);
    assert.ok(parkTreeNearLake(x, z));
    assert.equal(parkSpeciesAt(x, z, 0), "willow");
  }
  const plan = assignParkSpecies(parkTreeRows);
  const fallbackWillows = parkTreeRows.filter(([x, z], i) =>
    plan[i] === "willow" && !parkInventoryTree(x, z));
  assert.equal(fallbackWillows.length, 2);
  assert.ok(fallbackWillows.every(([x, z]) => parkTreeNearLake(x, z)));
});

test("variation is stable across reloads and list order, bounded and park-only", () => {
  assert.deepEqual(layout(), layout());
  for (const kind of [undefined, 0, 1, 2, 3, "city", "park-unknown"])
    assert.equal(parkTreeVariation(kind, 1, 2), undefined);
  const forward = new Map(layout().map(([x, z, kind]) => [`${x},${z}`, parkTreeVariation(kind, x, z)]));
  const angles = new Set(), colours = new Set();
  for (const [x, z, kind, , angle] of layout().reverse()) {
    const v = parkTreeVariation(kind, x, z);
    assert.deepEqual(v, forward.get(`${x},${z}`));
    assert.equal(v.angle, angle);
    assert.ok(angle >= 0 && angle < 2 * Math.PI);
    assert.ok(v.scale[0] >= 0.91 && v.scale[0] <= 1);
    assert.ok(v.scale[2] >= 0.91 && v.scale[2] <= 1);
    assert.ok(v.scale[1] >= 0.96 && v.scale[1] <= 1.04);
    assert.notEqual(v.scale[0], v.scale[2]);
    assert.ok(v.tint.every((n) => n >= 0.7 && n < 1.2));
    angles.add(angle);
    colours.add(v.tint.join(","));
  }
  assert.equal(angles.size, 976);
  assert.equal(colours.size, 976);
});

test("summer tints warm the upper broadleaves and cool the paler conifers", () => {
  const s = parkTreeSpecies;
  for (const spec of Object.values(s)) {
    assert.deepEqual(parkLeafTint(spec, 5), [1, 1, 1]);
    if (spec.genus === "maple" || spec.genus === "basswood") {
      const [r, g, b] = parkLeafTint(spec, 17);
      assert.ok(r > g && g > 1 && b < 1);
      assert.ok(parkLeafTint(spec, 14)[0] < r);
    }
  }
  for (const key of ["red-maple", "norway-maple"])
    assert.ok(s[key].tint[1] < s["sugar-maple"].tint[1]);
  const warmth = (spec) => spec.tint[0] / spec.tint[1];
  assert.ok(warmth(s["red-maple"]) > warmth(s["sugar-maple"]));
  for (const key of ["white-spruce", "white-pine"]) {
    const [r, g, b] = parkLeafTint(s[key], 19);
    assert.ok(r < g && b > g);
  }
  assert.ok(s.willow.tint[0] > s.willow.tint[2]);
  assert.deepEqual(parkLeafTint(s["norway-spruce"], 19), [1, 1, 1]);
});

test("crown deformation keeps the stem clear and limbs in radial order", () => {
  const shapes = new Set();
  for (const spec of Object.values(parkTreeSpecies)) {
    assert.deepEqual(parkTreeVertex(spec, 0.2, 0, -0.1), [0.2, 0, -0.1]);
    shapes.add(JSON.stringify(parkTreeVertex(spec, 3, 12, 2)));
    for (let y = 0; y <= 21; y += 0.5) {
      let previous = 0;
      for (const r of [0.5, 1, 2, 3, 5]) {
        const v = parkTreeVertex(spec, 0.6 * r, y, -0.8 * r);
        const radius = Math.hypot(v[0], v[2]);
        assert.ok(v.every(Number.isFinite));
        assert.ok(radius > previous && radius <= r + 1e-6);
        if (r === 0.5) assert.equal(radius, r);
        assert.ok(v[1] >= 0 && v[1] <= 22);
        previous = radius;
      }
    }
  }
  assert.equal(shapes.size, Object.keys(parkTreeSpecies).length);
});

test("rounded crowns, flaring elms, tapered spruce, narrow cedars and drooping willows", () => {
  const s = parkTreeSpecies;
  const width = (spec, y, r = 4) => parkTreeVertex(spec, r, y, 0)[0];
  for (const spec of Object.values(s)) {
    if (spec.genus !== "maple" && spec.genus !== "oak") continue;
    assert.ok(width(spec, 10) > width(spec, 4));
    assert.ok(width(spec, 10) > width(spec, 17));
    assert.notEqual(width(spec, 10), parkTreeVertex(spec, 0, 10, 4)[2]);
    assert.ok(parkTreeVertex(spec, 5, 3.65, 0)[1] >= 3.65);
  }
  assert.ok(width(s.elm, 4) < width(s.elm, 8));
  assert.ok(width(s.elm, 8) < width(s.elm, 14));
  // The source spruce narrows from roughly 4 to 2 metres over this span.
  assert.ok(width(s.cedar, 4) < 1.5);
  assert.ok(Math.abs(width(s.cedar, 4) - width(s.cedar, 14, 2)) < 0.5);
  assert.ok(width(s["white-spruce"], 4) > 1.8 * width(s["white-spruce"], 14, 2));
  assert.ok(parkTreeVertex(s.willow, 6, 8, 0)[1] < parkTreeVertex(s.willow, 1, 8, 0)[1]);
  assert.deepEqual(parkTreeVertex(s.willow, 2, 0, 0), [2, 0, 0]);
  const small = parkTreeVertex(s.crabapple, 3, 14, 0);
  const maple = parkTreeVertex(s["sugar-maple"], 3, 14, 0);
  assert.ok(small[0] < maple[0] * 0.7);
  assert.ok(small[1] < maple[1] * 0.6);
});

test("pine tiers move whole boughs to the stem and leave the leader in place", () => {
  // Interleaved strips sharing a phase must get exactly the same transform.
  const source = [[3, 0.1, 0], [0.3, 0.4, 0], [0.3, 0.4, 0], [0.4, 20.1, 0]];
  const wind = { getY: (i) => [0, 0.99, 0, 0.6][i] };
  for (const key of ["white-pine", "austrian-pine"]) {
    const spec = parkTreeSpecies[key];
    const points = source.map((p) => [...p]);
    const positions = {
      count: points.length,
      getX: (i) => points[i][0],
      getY: (i) => points[i][1],
      getZ: (i) => points[i][2],
      setXYZ: (i, ...p) => (points[i] = p),
    };
    const normalY = points.map(() => 0.5);
    placePineBoughs(spec, positions, wind, {
      getY: (i) => normalY[i],
      setY: (i, y) => (normalY[i] = y),
    });
    assert.ok(Math.abs(points[0][0] - points[2][0] - 2.7) < 1e-6);
    assert.ok(Math.abs(points[2][1] - points[0][1] - 0.3 * spec.boughDepth) < 1e-6);
    assert.equal(points[0][2], points[2][2]);
    assert.equal(normalY[0], 0.5 / spec.boughDepth);
    assert.equal(normalY[3], 0.5);
    assert.deepEqual(points[3], source[3]);
    const [, high, low, tip] = points.map((p) => parkTreeVertex(spec, ...p));
    assert.ok(low[1] >= spec.lift && high[1] > low[1] + 5);
    assert.ok(high[1] < tip[1] && tip[1] - high[1] < 2);
    for (const [x, , z] of [low, high]) assert.ok(Math.hypot(x, z) < 0.1);
  }
});

function glbBudget(path) {
  const bytes = readFileSync(path);
  const json = JSON.parse(bytes.subarray(20, 20 + bytes.readUInt32LE(12)));
  const materials = new Set();
  let triangles = 0, parts = 0;
  for (const mesh of json.meshes) for (const p of mesh.primitives) {
    if (json.materials[p.material].name.includes("autumn")) continue;
    if (json.materials[p.material].name.includes("needles")) {
      const phase = json.accessors[p.attributes._WIND];
      assert.equal(phase.count, json.accessors[p.attributes.POSITION].count);
    }
    triangles += json.accessors[p.indices].count / 3;
    materials.add(p.material);
    parts++;
  }
  return { triangles, parts, mergedParts: materials.size };
}

test("source triangles and species-cell draw parts fit the original park budget", () => {
  // Dependency-free upper bounds; runtime/mobile timings still need WebGL.
  const assets = ["sugar-maple", "silver-birch", "norway-spruce", "art/Willow"]
    .map((name) => glbBudget(`public/${name}.glb`));
  const oldTriangles = [678, 157, 140, 1].reduce((n, count, i) => n + count * assets[i].triangles, 0);
  const cells = new Map();
  let triangles = 0;
  for (const [x, z, kind] of layout()) {
    const asset = assets[parkTreeSpecies[kind.slice(5)].source];
    triangles += asset.triangles;
    cells.set(`${Math.floor(x / parkTreeCellSize)},${Math.floor(z / parkTreeCellSize)},${kind}`, asset);
  }
  assert.ok(triangles <= oldTriangles, `${triangles} > ${oldTriangles}`);
  const parts = [...cells.values()].reduce((n, asset) => n + asset.mergedParts, 0);
  assert.ok(parts <= 594, `${parts} > original 594 draw parts`);
});
