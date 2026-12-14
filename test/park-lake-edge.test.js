import { test } from "node:test";
import assert from "node:assert/strict";
import { Matrix4, Triangle, Vector3 } from "three";
import { offlineWorld } from "../scripts/offline-world.mjs";
import { parkGrade, parkLevel, parkTerrain } from "../src/park-grade.js";

test("Silver Lake rocks bed into the dry shoreline and other props meet the ground", async () => {
  const { world } = await offlineWorld();
  const { points, faces } = parkTerrain();
  // Project the survey onto X,Z so distance is to the water footprint.
  const plan = points.map(([x, z]) => new Vector3(x, 0, z));
  function triangles(kind) {
    const row = faces[kind];
    const list = [];
    for (let i = 0; i < row.length; i += 3)
      list.push(new Triangle(plan[row[i]], plan[row[i + 1]], plan[row[i + 2]]));
    return list;
  }
  const paths = ["path", "trail", "walk", "gravel"].flatMap(triangles);
  const water = triangles("water"),
    sand = triangles("sand"),
    cobble = triangles("cobble");
  const m = new Matrix4(),
    p = new Vector3(),
    q = new Vector3();
  function distanceTo(surface) {
    let d = Infinity;
    for (const t of surface)
      d = Math.min(d, t.closestPointToPoint(p, q).distanceToSquared(p));
    return Math.sqrt(d);
  }
  const rockTypes = ["limestone slab", "armour stone", "rounded boulder"];
  let count = 0;
  for (const [name, min, max] of [
    ["reeds", 150, 340],
    ["cattails", 80, 180],
    ...rockTypes.map((name) => [name, 8, 90]),
    ["beach umbrellas", 6, 10],
    ["beach towels", 1, 5],
  ]) {
    const mesh = world.group.getObjectByName("Silver Lake " + name);
    assert.ok(
      mesh?.isInstancedMesh && mesh.count >= min && mesh.count <= max,
      name,
    );
    count += mesh.count;
    const vertices = mesh.geometry.attributes.position;
    for (let i = 0; i < mesh.count; i++) {
      mesh.getMatrixAt(i, m);
      const { x, y, z } = p.setFromMatrixPosition(m);
      const where = [name, x, z].join(" ");
      const rock = rockTypes.includes(name);
      if (!rock) assert.ok(Math.abs(y - parkGrade(x, z)) < 0.0001, where);
      assert.equal(parkLevel(x, z), parkGrade(x, z), where);
      p.y = 0;
      const beach = name.startsWith("beach");
      if (beach) assert.ok(distanceTo(sand) < 1e-6, where);
      if (rock) assert.ok(distanceTo(cobble) < 1e-6, where);
      // Check the full spread, including leaf tips and canopy edges.
      let radius = 0,
        bottom = Infinity,
        top = -Infinity,
        bottomGrade,
        lowestGrade = Infinity,
        exposed = -Infinity;
      for (let j = 0; j < vertices.count; j++) {
        q.fromBufferAttribute(vertices, j).applyMatrix4(m);
        radius = Math.max(radius, Math.hypot(q.x - x, q.z - z));
        const grade = parkGrade(q.x, q.z);
        assert.equal(parkLevel(q.x, q.z), grade, where);
        if (rock) {
          if (q.y < bottom) {
            bottom = q.y;
            bottomGrade = grade;
          }
          lowestGrade = Math.min(lowestGrade, grade);
          top = Math.max(top, q.y);
          exposed = Math.max(exposed, q.y - grade);
        } else if (vertices.getY(j) === 0)
          assert.ok(Math.abs(q.y - grade) < 0.0001, where);
      }
      if (rock) {
        const height = top - bottom;
        assert.ok(exposed > 0, where);
        assert.ok(lowestGrade - bottom >= 0.25 * height, where);
        assert.ok(bottomGrade - bottom <= 0.45 * height, where);
        assert.ok(distanceTo(sand) > radius, where);
      }
      const distance = distanceTo(water);
      assert.ok(
        distance > radius && distance < (rock ? 2 : beach ? 8 : 1.6),
        where,
      );
      assert.ok(distanceTo(paths) > radius, where);
    }
  }
  assert.ok(count < 650);

  // Verify the new bulrushes (shallow water + wet banks) and shoreline shrubs (grass banks).
  const bulrushes = world.group.getObjectByName("Silver Lake bulrushes");
  assert.ok(bulrushes?.isInstancedMesh && bulrushes.count >= 100 && bulrushes.count <= 420, "bulrushes count");
  for (let i = 0; i < bulrushes.count; i++) {
    bulrushes.getMatrixAt(i, m);
    const { x, y, z } = p.setFromMatrixPosition(m);
    assert.ok(Math.abs(y - parkGrade(x, z)) < 0.0001, `bulrush grade ${x} ${z}`);
    assert.equal(parkLevel(x, z), parkGrade(x, z), `bulrush deck ${x} ${z}`);
    p.y = 0;
    assert.ok(distanceTo(paths) > 0.25, `bulrush path ${x} ${z}`);
    assert.ok(distanceTo(sand) > 0.25, `bulrush sand ${x} ${z}`);
  }

  const shrubs = world.group.getObjectByName("Silver Lake shrubs");
  assert.ok(shrubs?.isInstancedMesh && shrubs.count >= 15 && shrubs.count <= 90, "shrubs count");
  for (let i = 0; i < shrubs.count; i++) {
    shrubs.getMatrixAt(i, m);
    const { x, y, z } = p.setFromMatrixPosition(m);
    assert.ok(Math.abs(y - parkGrade(x, z)) < 0.0001, `shrub grade ${x} ${z}`);
    assert.equal(parkLevel(x, z), parkGrade(x, z), `shrub deck ${x} ${z}`);
    p.y = 0;
    assert.ok(distanceTo(water) > 0.8, `shrub water ${x} ${z}`);
    assert.ok(distanceTo(paths) > 0.8, `shrub path ${x} ${z}`);
    assert.ok(distanceTo(sand) > 0.8, `shrub sand ${x} ${z}`);
  }
});
