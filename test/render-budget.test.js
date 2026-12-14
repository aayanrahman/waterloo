import { test } from "node:test";
import assert from "node:assert/strict";
import { CanvasTexture, Vector3 } from "three";
import { readdirSync, existsSync } from "node:fs";
import { sep } from "node:path";
import {
  inDetailRange,
  panelCache,
  materialPath,
  bitmapSize,
} from "../src/render-budget.js";

test("Range-limited furniture can share a footprint across closed storeys", () => {
  const hall = { center: new Vector3(2, 1.5, 1), range: 23 };
  const floor = { ...hall, eyeMin: 0, eyeMax: 3.76 };
  for (const y of [0, 1.36, 2.26, 3.76])
    assert.ok(inDetailRange(floor, new Vector3(0, y, 0)));
  for (const y of [-2.604, 5.37]) {
    const eye = new Vector3(0, y, 0);
    assert.equal(inDetailRange(floor, eye), false);
    assert.ok(inDetailRange(hall, eye));
  }
  assert.equal(inDetailRange(floor, new Vector3(25, 1.5, 1)), false);
});

test("Every material has a separate phone texture with the same logical path", () => {
  // The map overview and DC poster load directly at a shared resolution.
  const shared = new Set(["city/overview.webp", "art/dc-poster.webp"]);
  const files = readdirSync("public", { recursive: true })
    .map((path) => path.split(sep).join("/"))
    .filter(
      (f) => f.endsWith(".webp") && !f.startsWith("mobile/") && !shared.has(f),
    );
  assert(files.length > 0);
  for (const file of files) {
    const name = file.slice(0, -5);
    assert.equal(materialPath(name, false), "/" + file);
    assert.equal(materialPath(name, true), "/mobile/" + file);
    assert(existsSync("public" + materialPath(name, true)), name);
  }
});
test("Small displays keep their pixel grid while tall and wide signs fit phone budgets", () => {
  assert.deepEqual(bitmapSize(128, 48, true, true), [128, 48]);
  for (const [w, h] of [
    [1024, 512],
    [512, 2000],
    [256, 1024],
    [1800, 240],
    [4096, 1024],
    [152, 122],
  ]) {
    assert.deepEqual(bitmapSize(w, h, false, true), [w, h]);
    const [x, y] = bitmapSize(w, h, true, true);
    assert(Math.max(x, y) <= 512);
    assert(x * y <= 64512);
    assert(Math.abs(x / w - y / h) < 0.006);
  }
});
test("Panel cache retains visible signs and releases 2D and WebGL stores in use order", () => {
  const cache = panelCache(250, 2);
  const a = new CanvasTexture(null),
    b = new CanvasTexture(null),
    c = new CanvasTexture(null);
  let built = 0,
    freed = 0;
  const image = () => {
    built++;
    return { width: 10, height: 10 };
  };
  b.addEventListener("dispose", () => freed++);
  cache.use(a, image);
  cache.use(a, image);
  cache.use(b, image);
  const first = b.image;
  cache.finish();
  cache.use(a, image);
  cache.use(c, image);
  cache.finish();
  assert.equal(freed, 1);
  assert.equal(b.image, null);
  assert.deepEqual(first, { width: 0, height: 0 });
  assert.equal(cache.pixels, 200);
  assert.equal(built, 3);
  cache.use(a, image);
  cache.use(b, image);
  cache.use(c, image);
  cache.finish();
  assert.equal(cache.pixels, 300);
  assert.equal(built, 4);
  assert.notEqual(b.image, first);
  c.dispose();
  assert.equal(cache.pixels, 200);
  cache.finish();
  cache.finish();
  cache.finish();
  assert.equal(freed, 2);
  assert.equal(cache.pixels, 0);
});
test("An orbit admits the closest signs first and discards stale requests", () => {
  const cache = panelCache(320, 3, { perFrame: 2, area: 100 });
  const painted = [],
    uploads = [];
  const signs = [5, 2, 3, 8, 1].map((i) => {
    const map = new CanvasTexture(null);
    cache.register(
      map,
      () => {
        painted.push(i);
        return { width: 5, height: 10 };
      },
      50,
    );
    return map;
  });
  const request = (i, d) =>
    cache.request(signs[i], { elements: [...Array(12), d, 0, 0] });
  cache.begin({ x: 0, y: 0, z: 0 });
  for (let i = 0; i < 5; i++)
    assert.equal(request(i, [5, 2, 3, 8, 1][i]), false);
  assert.deepEqual(painted, []);
  cache.finish((map) => uploads.push(map));
  assert.deepEqual(painted, [1, 2]);
  assert.deepEqual(uploads, [signs[4], signs[1]]);
  assert.ok(request(4, 1));
  assert.equal(request(3, 7), false);
  assert.equal(request(3, 6), false);
  cache.finish();
  assert.deepEqual(painted, [1, 2, 8]);
  assert.equal(cache.pixels, 150);
  assert.equal(signs[0].image, null);
});
test("A single oversize sign can make progress without admitting any others", () => {
  const cache = panelCache(1000, 3, { perFrame: 2, area: 64 });
  const m = new CanvasTexture(null),
    n = new CanvasTexture(null);
  cache.begin({ x: 0, y: 0, z: 0 });
  for (const map of [m, n]) {
    cache.register(map, () => ({ width: 20, height: 10 }), 200);
    cache.request(map, { elements: new Float32Array(16) });
  }
  cache.finish();
  assert.ok(m.image);
  assert.equal(n.image, null);
});
test("Viewport orientation preserves the pixel ceiling and panel aspect ratios", async () => {
  const { surfaceScale, panelSize } = await import("../src/render-budget.js");
  for (const [w, h, r, phone] of [
    [930, 430, 3, true],
    [1440, 900, 2, false],
    [3840, 2160, 1, false],
    [1000, 830, 2, true],
  ]) {
    const factor = surfaceScale(w, h, r, phone);
    assert.equal(factor, surfaceScale(h, w, r, phone));
    assert.ok(factor <= r);
    assert.ok(w * h * factor * factor <= (phone ? 950001 : 2457601));
  }
  const [w, h] = panelSize(2048, 4096, false);
  assert.ok(w * h < 525000 && w * 2 === h);
});
