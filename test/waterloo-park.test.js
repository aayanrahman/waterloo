import { test } from "node:test";
import assert from "node:assert/strict";
import { offlineWorld } from "../scripts/offline-world.mjs";
import { parkBridges, boardwalks } from "../src/park-grade.js";
import { lakeCrossings } from "../src/park-rail.js";
import { groundY } from "../src/motion.js";
import { arrival, byId } from "../src/places.js";

test("Waterloo Park arrivals, south bank and eight water crossings stay walkable", async () => {
  const { world } = await offlineWorld();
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
