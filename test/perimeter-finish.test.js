import assert from "node:assert/strict";
import test from "node:test";
import { MeshStandardMaterial, ShaderLib } from "three";
import { offlineWorld } from "../scripts/offline-world.mjs";
import { perimeterShell } from "../src/perimeter-finish.js";
import { ripples } from "../src/water-surface.js";

test("Perimeter keeps its black bays, gold screens and separate pond finish", async () => {
  const { world, textures } = await offlineWorld({
    withBuildings: ["Perimeter"],
  });
  const finishes = new Map();
  world.group.getObjectByName("Perimeter").traverse((o) => {
    if (o.isMesh) finishes.set(o.userData.surface, o.material);
  });
  const matte = new MeshStandardMaterial({
    vertexColors: true,
    flatShading: true,
  });
  const shell = perimeterShell(matte, textures);
  assert.equal(matte.envMap, null);
  assert.equal(shell.vertexColors, true);
  assert.equal(shell.envMap, textures.glass.envMap);
  const shader = { ...ShaderLib.standard };
  shell.onBeforeCompile(shader);
  assert.match(shader.fragmentShader, /roughnessFactor = mix/);
  for (const slot of [
    "graphite",
    "anthracite",
    "thermal blue",
    "thermal cool",
    "thermal clear",
  ]) {
    const m = finishes.get("Park • " + slot);
    assert.ok(m.color.b < 0.06 && m.metalness > 0.75 && m.roughness < 0.3);
    assert.equal(m.envMap, shell.envMap);
    assert.equal(m.onBeforeCompile, shell.onBeforeCompile);
  }
  for (const slot of ["gold frit", "champagne frit"]) {
    const m = finishes.get("Park • " + slot);
    assert.ok(m.color.r > 3 * m.color.b);
    assert.notEqual(m.onBeforeCompile, shell.onBeforeCompile);
  }
  const pond = finishes.get("Park • rills");
  assert.notEqual(pond, textures.water);
  assert.equal(pond.onBeforeCompile, ripples);
  assert.equal(pond.normalMap, textures.water.normalMap);
  assert.ok(pond.roughness < textures.water.roughness);
  assert.ok(pond.normalScale.x < textures.water.normalScale.x);
});
