import assert from "node:assert/strict";
import test from "node:test";
import { buildLayout, clearance, inside, readMap, siteIndex, terrainFaces } from "../scripts/park-tree-layout.mjs";
import survey from "../scripts/park-tree-survey.json" with { type: "json" };
import land from "../src/park-land.json" with { type: "json" };
import layout from "../src/park-tree-layout.json" with { type: "json" };
import { parkTreeRows as trees } from "../src/park-trees.js";

const map = readMap();
const planting = [...trees, ...layout.shrubs];
const paths = [...map.laurel, ...map.main, ...map.paths];
const distance = ([x, z], [u, v]) => Math.hypot(x - u, z - v);
const near = (p, lines, radius) => lines.some(line => clearance(p, line) < radius);

test("the checked-in plan regenerates deterministically from the original survey", () => {
  assert.equal(survey.length, 976);
  assert.ok(trees.length >= survey.length && trees.length <= 1150);
  assert.ok(layout.shrubs.length <= 375 * 3);
  assert.equal(layout.shrubs.length % 3, 0);
  assert.deepEqual(buildLayout(), layout);
  assert.deepEqual(buildLayout(), layout);
});

test("crowns have room and each shrub clump stays together, clear of trunks", () => {
  for (const [i, tree] of trees.entries()) {
    assert.ok(tree.every(Number.isFinite) && tree[3] > 0);
    assert.ok(trees.slice(i + 1).every(p => distance(tree, p) >= 8), String(tree));
    assert.ok(layout.shrubs.every(p => distance(tree, p) >= 3));
  }
  for (let i = 0; i < layout.shrubs.length; i += 3) {
    const [a, b, c] = layout.shrubs.slice(i, i + 3);
    assert.ok(Math.max(distance(a, b), distance(a, c)) <= 2.72);
    assert.ok(Math.min(distance(a, b), distance(a, c), distance(b, c)) >= 1.35);
  }
});

test("all stems clear the OSM centrelines by 4 m and avoid protected polygons", () => {
  assert.ok(map.laurel.length && map.main.length && map.paths.length);
  for (const p of planting) assert.ok(!near(p, paths, 4), `path at ${p}`);
  for (const kind of ["water", "playground", "pitch", "building", "parking", "wetland"]) {
    assert.ok(map[kind].length);
    for (const loop of map[kind]) {
      assert.deepEqual(loop[0], loop.at(-1));
      for (const p of planting) assert.ok(!inside(p, loop), `${kind} at ${p}`);
    }
  }
});

test("new planting is on rendered grass and buffered from other terrain", () => {
  const { grass, ...materials } = terrainFaces();
  // Seagram and stadium frontage are on the adjoining campus survey.
  for (const p of layout.frontage) assert.ok(survey.some(q => distance(p, q) === 0));
  for (const p of planting) {
    if (layout.frontage.includes(p)) continue;
    assert.ok(inside(p, map.park[0]) && grass.some(face => inside(p, face)), String(p));
  }
  // Check every triangle independently of the generator's spatial index.
  for (const [kind, faces] of Object.entries(materials)) {
    const buffer = kind === "water" ? 5 : kind === "marsh" ? 1 : 2.7;
    for (const face of faces) {
      const [[a, b], [u, v], [s, t]] = face;
      const left = Math.min(a, u, s) - buffer, right = Math.max(a, u, s) + buffer;
      const top = Math.min(b, v, t) - buffer, bottom = Math.max(b, v, t) + buffer;
      for (const p of planting) {
        if (p[0] < left || p[0] > right || p[1] < top || p[1] > bottom) continue;
        assert.ok(!inside(p, face) && clearance(p, face) >= buffer, `${kind} at ${p}`);
      }
    }
  }
});

test("trail rows, creek woods and shade frame open gathering spaces", () => {
  assert.ok(layout.rows.length >= 250);
  assert.ok(layout.rows.every(p => near(p, [...map.main, ...map.laurel], 11.2)));
  assert.ok(layout.rows.filter(p => near(p, map.laurel, 11.2)).length >= 50);
  assert.ok(layout.groves.filter(p => map.woods.some(loop => inside(p, loop))).length > 300);
  assert.ok(layout.shade.filter(p => near(p, map.water, 40)).length >= 50);
  assert.ok(layout.shade.filter(p => near(p, map.playground, 30)).length >= 20);
  for (const [x, z, radius] of [
    [222, 730, 30], [239, 797, 18], [274, 832, 15], [852, 777, 20],
    [1024, 918, 16], [755, 901, 11], [890.81, 970.43, 25], [802, 979, 15],
  ]) assert.ok(planting.every(p => distance(p, [x, z]) >= radius), `lawn at ${x}, ${z}`);
});

test("low brush follows paths and woodland edges and breaks up large lawn gaps", () => {
  const clumps = layout.shrubs.filter((_, i) => i % 3 === 0);
  assert.ok(clumps.filter(p => near(p, map.laurel, 11)).length >= 12);
  assert.ok(clumps.filter(p => near(p, map.woods, 10)).length >= 100);

  // Probe lawn interiors, excluding narrow verges and protected event spaces.
  const { legal } = siteIndex(map, land);
  for (let x = -120; x <= 1120; x += 5) {
    for (let z = 550; z <= 1310; z += 5) {
      if (!legal([x, z]) || !legal([x + 5, z]) || !legal([x - 5, z]) ||
          !legal([x, z + 5]) || !legal([x, z - 5])) continue;
      assert.ok(planting.some(([u, v]) => (x - u) ** 2 + (z - v) ** 2 <= 18 ** 2),
        `empty lawn at ${x}, ${z}`);
    }
  }
});
