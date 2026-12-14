import assert from "node:assert/strict";
import test from "node:test";
import * as T from "three";
import { parkTreeModel } from "../src/park-tree-models.js";
import { parkTreeSpecies } from "../src/park-tree-species.js";

function fixture() {
  const geometry = new T.BufferGeometry();
  geometry.setAttribute("position", new T.Int16BufferAttribute(
    [0, 0, 0, 32767, 0, 0, 0, 32767, 0], 3, true,
  ));
  geometry.setAttribute("uv", new T.Float32BufferAttribute([0, 0, 1, 0, 0, 1], 2));
  geometry.setAttribute("color", new T.Uint8BufferAttribute(
    [255, 128, 64, 255, 255, 128, 64, 255, 255, 128, 64, 255], 4, true,
  ));
  geometry.setIndex([0, 1, 2]);
  const bark = new T.MeshStandardMaterial({ name: "maple_bark_lod2" });
  const leaves = new T.MeshStandardMaterial({ name: "maple_leaves_lod2", alphaTest: 0.4 });
  const autumn = new T.MeshStandardMaterial({ name: "maple_autumn_leaves_lod2" });
  const scene = new T.Group();
  for (const [i, material] of [bark, bark, leaves, autumn].entries()) {
    const mesh = new T.Mesh(geometry, material);
    mesh.position.set(0, i * 3, 0);
    mesh.scale.setScalar(2);
    scene.add(mesh);
  }
  return [{ scene }];
}

test("park models decode quantized vertices, merge bark and preserve source assets", () => {
  const models = fixture();
  const source = models[0].scene;
  const before = source.children[0].geometry.attributes.position.array.slice();
  const model = parkTreeModel("park-sugar-maple", models, {});
  assert.equal(model, parkTreeModel("park-sugar-maple", models, {}));
  for (const kind of [0, 1, 2, 3, "0", "1", "2", "3", undefined])
    assert.equal(parkTreeModel(kind, models, {}), undefined);
  assert.equal(model.children.length, 2);
  assert.equal(model.children[0].geometry.index.count, 6);
  assert.equal(model.children[1].geometry.index.count, 3);
  assert.equal(source.children.length, 4);
  assert.deepEqual(source.children[0].geometry.attributes.position.array, before);
  for (const mesh of model.children) {
    assert.ok(!source.children.some((o) => o.geometry === mesh.geometry));
    assert.ok(!source.children.some((o) => o.material === mesh.material));
    assert.ok(mesh.geometry.attributes.position.array instanceof Float32Array);
    assert.ok(mesh.geometry.attributes.normal.array.every(Number.isFinite));
    assert.equal(mesh.geometry.attributes.color.itemSize, 4);
    assert.equal(mesh.geometry.attributes.color.getX(0), 1);
    assert.ok(Math.abs(mesh.geometry.attributes.color.getY(0) - 128 / 255) < 1e-7);
    assert.equal(mesh.geometry.attributes.color.getW(0), 1);
    assert.ok(mesh.geometry.boundingSphere.radius > 0);
    assert.ok(mesh.geometry.boundingBox.max.y <= 8);
    assert.ok(mesh.geometry.attributes.position.array.every((n) => Math.abs(n) < 10));
  }
  const oak = parkTreeModel("park-bur-oak", models, {});
  assert.notEqual(oak, model);
  assert.ok(oak.children[1].geometry.boundingBox.max.y < model.children[1].geometry.boundingBox.max.y);
});

test("crown colour preserves baked shading, cutout alpha and shared bark", () => {
  const models = fixture();
  const [bark, , leaves] = models[0].scene.children;
  bark.position.y = leaves.position.y = 16;
  const source = leaves.geometry.getAttribute("color");
  source.setXYZW(0, 0.5, 0.4, 0.3, 0.75);
  const [wood, crown] = parkTreeModel("park-sugar-maple", models, {}).children;
  const colour = crown.geometry.getAttribute("color");
  assert.ok(colour.getX(0) > source.getX(0) && colour.getX(0) < 0.6);
  assert.ok(colour.getY(0) > source.getY(0));
  assert.ok(colour.getZ(0) < source.getZ(0));
  assert.equal(colour.getW(0), Math.fround(source.getW(0)));
  assert.equal(wood.geometry.getAttribute("color").getX(0), Math.fround(source.getX(0)));
  assert.equal(crown.material.alphaTest, leaves.material.alphaTest);
});

test("every park string resolves to a cached model using the existing four sources", () => {
  const models = Array.from({ length: 4 }, () => fixture()[0]);
  for (const species of Object.keys(parkTreeSpecies)) {
    const kind = "park-" + species;
    const model = parkTreeModel(kind, models, {});
    assert.ok(model.isGroup, kind);
    assert.equal(parkTreeModel(kind, models, {}), model);
    for (const mesh of model.children) {
      assert.ok(mesh.geometry.attributes.position.array.every(Number.isFinite), kind);
      assert.ok(mesh.geometry.attributes.normal.array.every(Number.isFinite), kind);
      assert.ok(Number.isFinite(mesh.geometry.boundingSphere.radius), kind);
    }
  }
});
