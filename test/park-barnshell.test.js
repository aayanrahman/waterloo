import { test } from "node:test";
import assert from "node:assert/strict";
import { Raycaster, Vector3 } from "three";
import { offlineWorld } from "../scripts/offline-world.mjs";
import { parkGrade, parkLevel } from "../src/park-grade.js";
import { groundY } from "../src/motion.js";

const { world, textures } = await offlineWorld({ withBuildings: ["EbyFarm"] });
world.group.updateMatrixWorld(true);
const farm = world.group.getObjectByName("EbyFarm");
const concrete = world.group.children.filter(
  (o) => o.material?.name === "Eby Farm Barnshell · concrete",
);
const ray = new Raycaster();
ray.layers.enableAll();
const down = new Vector3(0, -1, 0);
function hit(x, z, objects = concrete) {
  ray.set(new Vector3(x, 10, z), down);
  return ray.intersectObjects(objects)[0];
}

// Use the surveyed end wall (park-walls.js) as an independent baseline.
// Across in metres from the midpoint, out in metres towards the grove.
const along = new Vector3(
  711.8669 - 710.7406,
  0,
  824.528 - 818.0827,
).normalize();
const outward = new Vector3(along.z, 0, -along.x);
function at(across, out) {
  return [
    711.30375 + along.x * across + outward.x * out,
    821.30535 + along.z * across + outward.z * out,
  ];
}

test("Eby Farm retains its footprint, plain timber gable and steep red steel roof", () => {
  const [x, z] = at(0.4, 2);
  ray.set(new Vector3(x, -4.6, z), outward.clone().negate());
  const wall = ray.intersectObject(farm)[0];
  assert.ok(Math.abs(wall.distance - 2) < 0.01);
  assert.equal(wall.object.material.map, textures.wood.map);
  const ridge = hit(706.47, 822.15, [farm]);
  const eave = hit(...at(3.68, -4.91), [farm]);
  assert.ok(ridge.point.y - eave.point.y > 4);
  const roof = ridge.object.material;
  assert.ok(roof.color.r > 4 * roof.color.g && roof.metalness > 0.1);
  assert.equal(hit(...at(3.9, -4.91), [farm]), undefined);
});

test("The OSM stage lies on a single uncovered slab against the NE gable, with no ramp", () => {
  const e = (-80.531576 + 80.544) * 80930,
    n = (43.467275 - 43.471) * 111120;
  const x = (2 * e + n) / Math.sqrt(5),
    z = (e - 2 * n) / Math.sqrt(5);
  const pin = hit(x, z, [world.group]);
  assert.ok(concrete.includes(pin.object), "open sky above the OSM node");
  assert.ok(Math.abs(pin.point.y - groundY(x, z)) < 0.002);
  for (const u of [-3.25, -2, 0, 2, 3.25]) {
    for (let i = 0; i <= 42; i++) {
      const v = 0.02 + i * 0.099,
        [a, d] = at(u, v),
        y = groundY(a, d);
      const clearance = y - parkGrade(a, d);
      assert.ok(
        clearance >= 0 && clearance < 0.2,
        `edge height ${clearance} m`,
      );
      assert.ok(Math.abs(hit(a, d).point.y - y) < 0.002);
      if (v > 0.45) {
        assert.equal(world.walls.blocked({ x: a, y, z: d }, 0.31), false);
        if (i % 10 === 0)
          assert.ok(
            concrete.includes(hit(a, d, [world.group]).object),
            "open sky beyond the eaves",
          );
      }
    }
  }
  for (const [u, v] of [
    [0, 4.24],
    [-3.31, 2],
    [3.31, 2],
    [0, 5.5],
  ]) {
    const [a, d] = at(u, v);
    assert.equal(hit(a, d), undefined);
    assert.equal(parkLevel(a, d), parkGrade(a, d));
  }
});

test("The carts occupy the separate low pad on the NW trail side", () => {
  const [x, z] = at(-5.96, -7.91);
  const y = groundY(x, z);
  assert.ok(Math.abs(hit(x, z).point.y - y) < 0.002);
  assert.ok(y - parkGrade(x, z) < 0.1);
  assert.ok(world.walls.blocked({ x, y, z }, 0.31));
  const lid = hit(x, z, [world.group]);
  assert.ok(
    lid.point.y - y > 0.85 && lid.point.y - y < 1.1,
    "cart stands on the pad",
  );
  const [a, d] = at(-5.96, -4);
  assert.equal(hit(a, d), undefined);
  assert.equal(
    world.walls.blocked({ x: a, y: groundY(a, d), z: d }, 0.31),
    false,
  );
});
