import assert from "node:assert/strict";
import { test } from "node:test";
import { Raycaster, Vector3 } from "three";
import { offlineWorld } from "../scripts/offline-world.mjs";
import { parkGrade, parkLevel } from "../src/park-grade.js";
import { walkBothWays } from "./walk.js";

const { world } = await offlineWorld({ withBuildings: ["Victorian"] });
const part = (name) => world.group.getObjectByName("East playground · " + name);
const sand = part("sand");
const ray = new Raycaster(new Vector3(), new Vector3(0, -1, 0));
function under(mesh, x, z) {
  ray.ray.origin.set(x, 0, z);
  return ray.intersectObject(mesh, false)[0]?.point.y;
}

// The 800 px City export spans 42 m. Linear latitude interpolation
// differs from Mercator by less than a millimetre here.
function survey(i, j) {
  const lon = -80.5285228 + (0.0005189 * i) / 800;
  const lat = 43.4673016 - (0.000378 * j) / 800;
  const e = (lon + 80.544) * 80930,
    n = (lat - 43.471) * 111120;
  return [(2 * e + n) / Math.sqrt(5), (e - 2 * n) / Math.sqrt(5)];
}

test("the five surveyed corners enclose a continuous bed at park grade", () => {
  const corners = [
    [218, 370],
    [458, 328],
    [571, 432],
    [603, 617],
    [230, 617],
  ];
  const { position } = sand.geometry.attributes;
  for (const pixel of corners) {
    const [x, z] = survey(...pixel);
    let gap = Infinity;
    for (let i = 0; i < position.count; i++)
      gap = Math.min(
        gap,
        Math.hypot(position.getX(i) - x, position.getZ(i) - z),
      );
    assert.ok(gap < 0.01);
    const height = under(part("kerb"), x, z) - parkGrade(x, z);
    assert.ok(height > 0.14 && height < 0.18);
  }
  // Swing pads, roof, three slide exits, west deck and ramp turn, plus
  // two checks on the sloping east side.
  // prettier-ignore
  const inside = [
    [336, 410], [429, 395], [406, 477], [280, 438], [269, 544], [456, 457],
    [313, 514], [485, 534], [500, 405], [588, 605],
  ];
  for (const pixel of inside) {
    const [x, z] = survey(...pixel);
    assert.ok(
      Math.abs(under(sand, x, z) - parkGrade(x, z)) < 0.001,
      pixel.join(),
    );
  }
  for (const pixel of [
    [160, 515],
    [560, 380],
    [613, 480],
  ]) {
    const [x, z] = survey(...pixel);
    assert.equal(under(sand, x, z), undefined);
  }
  const [x, z] = survey(160, 515);
  assert.ok(Math.abs(under(part("lawn"), x, z) - parkGrade(x, z)) < 0.001);
  assert.ok(
    !world.walls.blocked({ x: 941, y: parkGrade(941, 962), z: 962 }, 0.31),
  );
});

test("the swings, roof and slides in Victorian.glb stand over sand", () => {
  const model = world.group.getObjectByName("Victorian");
  model.updateMatrixWorld(true);
  const parts = new Map();
  model.traverse((o) => {
    if (o.isMesh) parts.set(o.userData.surface, o);
  });
  for (const name of ["charcoal rubber", "waterside blue", "ruby"]) {
    const mesh = parts.get("Park • " + name);
    assert.ok(mesh, name);
    const p = mesh.geometry.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const { x, z } = new Vector3()
        .fromBufferAttribute(p, i)
        .applyMatrix4(mesh.matrixWorld);
      assert.ok(Number.isFinite(under(sand, x, z)), name);
    }
  }
  // The oak material also occurs elsewhere in Victorian.glb. Check the
  // beam endpoints and the four splayed feet in campus coordinates.
  // prettier-ignore
  const frame = [
    [943.128, 955.051], [948.733, 956.797],
    [943.656, 954.029], [942.982, 956.192],
    [948.88, 955.656], [948.206, 957.82],
  ];
  for (const [x, z] of frame) assert.ok(Number.isFinite(under(sand, x, z)));
});

test("the east path connects through the kerb to both play decks", () => {
  for (const [x, z] of [
    [953.3, 965.98],
    [955, 966.6],
    [956.43, 967.15],
  ]) {
    assert.ok(
      Math.abs(under(part("approach"), x, z) - parkGrade(x, z)) < 0.001,
    );
  }
  assert.equal(under(part("kerb"), 951.96, 965.6), undefined);
  const route = [
    [957.4, 967.2],
    [952.35, 965.699],
    [946.88, 964.331],
    [944.197, 961.31],
    [944.17, 960.743, -6.445],
    [939.62, 959.575, -6.488],
  ];
  walkBothWays(world.walls, route, parkLevel(...route[0]));
  for (const [x, z] of [
    [943.656, 959.846],
    [940.45, 956.52],
    [939.45, 960.19],
  ])
    assert.ok(world.walls.blocked({ x, y: parkGrade(x, z), z }, 0.31));
});
