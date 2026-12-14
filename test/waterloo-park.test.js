import { test } from "node:test";
import assert from "node:assert/strict";
import { Raycaster, ShaderLib, Vector3 } from "three";
import { offlineWorld } from "../scripts/offline-world.mjs";
import { parkBridges, boardwalks, faceGrade, parkGrade, parkTerrain } from "../src/park-grade.js";
import { parkTrails } from "../src/park-trail-network.js";
import { lakeCrossings } from "../src/park-rail.js";
import { groundY } from "../src/motion.js";
import { arrival, byId } from "../src/places.js";

test("Bauer paint and post sprays stay on the splash pad apron", async () => {
  const { world } = await offlineWorld({ withBuildings: ["Bauer"] });
  let apron;
  world.group.getObjectByName("Bauer").traverse((mesh) => {
    if (mesh.userData.surface === "Park • wet apron") apron = mesh;
  });
  const ray = new Raycaster(new Vector3(), new Vector3(0, -1, 0));
  ray.layers.enableAll();
  const paint = world.group.getObjectByName("Bauer splash pad paint");
  const vertices = paint.geometry.attributes.position;
  for (let i = 0; i < vertices.count; i++) {
    ray.ray.origin.fromBufferAttribute(vertices, i);
    const hit = ray.intersectObject(apron)[0];
    assert.ok(hit && hit.distance > 0 && hit.distance < 0.01);
  }
  const jets = world.group.getObjectByName("Bauer splash pad");
  const { position, flight, drop } = jets.geometry.attributes;
  const posts = new Set();
  for (let i = 0; i < position.count; i++) {
    if (!drop.getX(i)) continue;
    const x = position.getX(i),
      z = position.getZ(i);
    posts.add(x + "/" + z);
    const angle = flight.getZ(i),
      reach = flight.getW(i);
    const y = parkGrade(
      x + reach * Math.cos(angle),
      z + reach * Math.sin(angle),
    );
    assert.ok(Math.abs(position.getY(i) - drop.getX(i) - y) < 0.001);
  }
  assert.equal(posts.size, 4);
  const decks = [];
  world.group.getObjectByName("Bauer").traverse((mesh) => {
    const surface = mesh.userData.surface;
    if (surface === "Park • hardscape" || surface === "Park • fine cast")
      decks.push(mesh.material);
  });
  assert.ok(decks.length > 0);
  for (const material of decks) {
    assert.equal(material.name, "Bauer skate concrete");
    const { r, g, b } = material.color;
    assert.ok(r > 1.3 && g > 1.3 && b > 1.3);
    assert.ok(Math.abs(r - b) < 0.12);
  }
});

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

test("Waterloo Park grass wears at shared path edges and leaves open lawn clear", async () => {
  const { world, textures } = await offlineWorld();
  const { points, faces } = parkTerrain();
  const key = (x, z) => Math.round(x * 100) + "," + Math.round(z * 100);
  const edges = new Set();
  for (const kind of ["path", "trail", "asphalt", "walk", "gravel", "sand"])
    for (const id of faces[kind]) edges.add(key(...points[id]));

  let worn = 0,
    clear = 0,
    seats = 0,
    field = 0;
  world.group.traverse((mesh) => {
    if (!mesh.isMesh) return;
    const { position, grassMask } = mesh.geometry.attributes;
    if (mesh.name !== "Waterloo Park · grass") {
      assert.equal(grassMask, undefined);
      return;
    }
    assert.equal(grassMask.count, position.count);
    for (let i = 0; i < position.count; i++) {
      if (!grassMask.getW(i)) continue;
      const atEdge = edges.has(key(position.getX(i), position.getZ(i)));
      assert.equal(grassMask.getX(i), Number(atEdge));
      if (atEdge) worn++;
      else if (grassMask.getY(i)) seats++;
      else clear++;
      if (grassMask.getZ(i)) field++;
    }
  });
  assert.ok(worn && clear && seats && field);

  const park = world.group.getObjectByName("Waterloo Park · grass").material;
  const shader = { ...ShaderLib.standard };
  park.onBeforeCompile(shader);
  assert.match(shader.fragmentShader, /float lawnPatch/);
  assert.match(shader.fragmentShader, /vGrassMask/);
  assert.notEqual(
    park.customProgramCacheKey(),
    textures.grass.customProgramCacheKey(),
  );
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
