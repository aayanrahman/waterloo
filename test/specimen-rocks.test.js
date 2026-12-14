import { test } from "node:test";
import assert from "node:assert/strict";
import { Vector3 } from "three";
import { offlineWorld } from "../scripts/offline-world.mjs";

test("No numbered boulder hangs above the ground", async () => {
  const { world } = await offlineWorld({ withBuildings: ["QNC"] });
  const { specimens } = await import("../src/quantum-garden.js");
  const { scienceGrade } = await import("../src/earth-grade.js");
  const points = [];
  world.group.traverse((o) => {
    if (!o.isMesh || o.userData.surface !== "Garden specimens") return;
    const position = o.geometry.getAttribute("position");
    for (let i = 0; i < position.count; i++)
      points.push(
        new Vector3()
          .fromBufferAttribute(position, i)
          .applyMatrix4(o.matrixWorld),
      );
  });
  for (const [i, [x, z, w, d, , a, y = 0]] of specimens.entries()) {
    const c = Math.cos(a),
      s = Math.sin(a);
    let base = Infinity;
    for (const p of points) {
      const u = (p.x - x) * c - (p.z - z) * s,
        v = (p.x - x) * s + (p.z - z) * c;
      if (Math.abs(u) < w * 0.6 && Math.abs(v) < d * 0.6)
        base = Math.min(base, p.y);
    }
    const ground = scienceGrade(x, z) ?? 0;
    assert(
      y - 0.19 <= ground && (!y || Math.abs(y - ground) < 0.001),
      `boulder ${i + 1} collision at ${y} over ${ground}`,
    );
    assert(base - ground < 0.1, `boulder ${i + 1}: ${base} over ${ground}`);
  }
});
