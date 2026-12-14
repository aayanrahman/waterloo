import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { MeshoptDecoder } from "three/addons/libs/meshopt_decoder.module.js";
import { models } from "../src/model-list.js";
import { animateSwings, swingBay, swingSpeed } from "../src/park-swings.js";

test("each seat and both chains share a pendulum, clear of the frame", () => {
  const left = swingBay(944.683, -7.012, 955.567);
  const right = swingBay(947.161, -7.012, 956.338);
  assert.equal(swingBay(944.332, -5.193, 955.434), left);
  assert.equal(swingBay(945.049, -5.193, 955.635), left);
  assert.equal(swingBay(946.812, -5.193, 956.205), right);
  assert.equal(swingBay(947.526, -5.193, 956.429), right);
  assert.notEqual(left.phase, right.phase);
  assert.notEqual(left.degrees, right.degrees);
  assert.equal(swingBay(944.683, -5.156, 955.567), undefined); // beam
  assert.equal(swingBay(943.264, -5.18, 955.134), undefined); // leg
  assert.equal(swingBay(947.161, -7.44, 956.338), undefined); // ground
  assert.equal(swingBay(947.161, -7.012, 956.8), undefined); // behind seat
  assert.ok(Math.abs((2 * Math.PI) / swingSpeed(2.2) - 2.976) < 0.001);
});

test("Victorian.glb tags four chains and two seats as whole faces", async () => {
  const bytes = readFileSync("public/art/Victorian.glb");
  const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
  const { scene } = await loader.parseAsync(
    bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.length),
    "",
  );
  const [x, z] = models.Victorian;
  scene.position.set(x, 0, z);
  scene.updateMatrixWorld(true);
  const counts = {};
  scene.traverse((o) => {
    if (!o.isMesh) return;
    const material = o.material;
    animateSwings(o);
    const { swing } = o.geometry.attributes;
    if (!swing) return assert.equal(o.material, material);
    assert.notEqual(o.material, material);
    assert.equal(o.material.name, material.name);
    const ids = o.geometry.index.array;
    for (let i = 0; i < ids.length; i += 3) {
      const angle = swing.getX(ids[i]);
      assert.equal(swing.getX(ids[i + 1]), angle);
      assert.equal(swing.getX(ids[i + 2]), angle);
    }
    let moving = 0;
    for (let i = 0; i < swing.count; i++) if (swing.getX(i)) moving++;
    counts[material.name] = moving;
  });
  assert.deepEqual(counts, {
    "Park • oil black": 96,
    "Park • charcoal rubber": 48,
  });
});
