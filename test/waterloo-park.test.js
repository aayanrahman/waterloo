import { test } from "node:test";
import assert from "node:assert/strict";
import { offlineWorld } from "../scripts/offline-world.mjs";
import { parkBridges, boardwalks, faceGrade, parkTerrain } from "../src/park-grade.js";
import { parkTrails } from "../src/park-trail-network.js";
import { lakeCrossings } from "../src/park-rail.js";
import { groundY } from "../src/motion.js";
import { arrival, byId } from "../src/places.js";

test("Laurel stays paved past the promenade, garden and playground walks", () => {
  const { faces } = parkTerrain();
  for (const [kind, , line] of parkTrails) {
    if (kind !== "trail") continue;
    for (let i = 1; i < line.length; i++) {
      const [x, z] = line[i - 1], [u, v] = line[i];
      const steps = Math.ceil(Math.hypot(u - x, v - z) * 2);
      for (let j = 0; j < steps; j++) {
        const t = (j + 0.5) / steps;
        const a = x + (u - x) * t, b = z + (v - z) * t;
        if (b > 1184 && b < 1205 && faceGrade(faces.road, a, b) !== undefined)
          continue; // Perimeter driveway
        assert.ok(Number.isFinite(faceGrade(faces.trail, a, b)), [a, b].join());
      }
    }
  }
  assert.ok(Number.isFinite(faceGrade(faces.asphalt, 694.27, 810.71)));
  assert.ok(Number.isFinite(faceGrade(faces.path, 742.23, 860.29)));
  assert.ok(Number.isFinite(faceGrade(faces.path, 889.77, 970.1)));
  assert.ok(Number.isFinite(faceGrade(faces.gravel, 987.61, 939.3)));
});

test("Waterloo Park arrivals, south bank and eight water crossings stay walkable", async () => {
  const { world } = await offlineWorld();
  const paint = world.group.getObjectsByProperty("name", "Waterloo Park · Laurel Trail markings");
  assert.equal(paint.length, 1);
  assert.ok(paint[0].geometry.index.count > 6);
  const check = (x, z) => {
    const y = groundY(x, z);
    assert.ok(
      y < -4 && !world.walls.blocked({ x, y, z }, 0.31),
      [x, y, z].join(", "),
    );
    return y;
  };
  for (const place of [byId.SL, byId.WP]) {
    const { x, z } = arrival(place);
    check(x, z);
  }
  const routes = [...boardwalks, ...parkBridges.map(([a, b]) => [a, b])];
  // Walk from the lakeside path to the rocks between the two boardwalks.
  routes.push([
    [880, 1096],
    [880, 1078],
  ]);
  for (const [x, z, t, , w] of lakeCrossings)
    routes.push(
      [-1, 1].map((k) => [
        x + k * w * 0.54 * Math.cos(t),
        z - k * w * 0.54 * Math.sin(t),
      ]),
    );
  for (const path of routes) {
    for (let i = 1; i < path.length; i++) {
      const [a, b] = path[i - 1],
        [x, z] = path[i];
      const n = Math.ceil(Math.hypot(x - a, z - b) * 2);
      let h = check(a, b);
      for (let j = 1; j <= n; j++) {
        const y = check(a + ((x - a) * j) / n, b + ((z - b) * j) / n);
        assert.ok(Math.abs(y - h) < 0.22);
        h = y;
      }
    }
  }
});
