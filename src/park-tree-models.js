import * as T from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import {
  parkLeafTint,
  parkTreeSpecies,
  parkTreeVertex,
  placePineBoughs,
} from "./park-tree-species.js";

const catalogues = new WeakMap();

// Build each crown once from already loaded CC0 geometry. Textures remain
// shared. Baking transforms also decodes the source GLBs' quantized positions.
// All cells reuse these geometries, including the existing worker LOD cache.
export function parkTreeModel(kind, models, textures) {
  if (typeof kind !== "string" || !kind.startsWith("park-")) return;
  const spec = parkTreeSpecies[kind.slice(5)];
  if (!spec) return;
  let cache = catalogues.get(models);
  if (!cache) catalogues.set(models, (cache = new Map()));
  if (cache.has(kind)) return cache.get(kind);

  const source = models[spec.source].scene;
  source.updateMatrixWorld(true);
  const parts = new Map();
  source.traverse((o) => {
    if (!o.isMesh || o.material.name.includes("autumn")) return;
    const name = o.material.name;
    const leaves = /leaves|needles/.test(name);
    let original = o.material;
    if (name === "Salix bark") original = textures.bark;
    if (name === "Salix leaves") original = textures.catkins;
    let part = parts.get(original);
    if (!part) {
      const material = original.clone();
      // The light, open birch crown stands in for compound locust foliage;
      // its bark is brown rather than the source birch's white trunk.
      if (kind === "park-honey-locust" && !leaves)
        material.color.multiply(new T.Color(0x70604b));
      part = { material, geometries: [] };
      parts.set(original, part);
    }
    const geometry = new T.BufferGeometry();
    // Standardize attribute types before merging the trunk and its branches.
    for (const key of ["position", "normal", "uv", "color"]) {
      const attr = o.geometry.getAttribute(key);
      if (!attr) continue;
      const values = new Float32Array(attr.count * attr.itemSize);
      for (let i = 0; i < attr.count; i++) {
        values[i * attr.itemSize] = attr.getX(i);
        values[i * attr.itemSize + 1] = attr.getY(i);
        if (attr.itemSize >= 3) values[i * attr.itemSize + 2] = attr.getZ(i);
        if (attr.itemSize === 4) values[i * attr.itemSize + 3] = attr.getW(i);
      }
      geometry.setAttribute(key, new T.BufferAttribute(values, attr.itemSize));
    }
    if (o.geometry.index) geometry.setIndex(o.geometry.index.clone());
    if (!geometry.hasAttribute("normal")) geometry.computeVertexNormals();
    geometry.applyMatrix4(o.matrixWorld);
    const positions = geometry.getAttribute("position");
    const normals = geometry.getAttribute("normal");
    if (leaves && spec.lift) {
      const wind =
        o.geometry.getAttribute("_wind") ?? o.geometry.getAttribute("_WIND");
      if (wind) placePineBoughs(spec, positions, wind, normals);
    }
    const colours =
      leaves && (spec.warmth || spec.coolness) && geometry.getAttribute("color");
    const normal = new T.Vector3(),
      jacobian = new T.Matrix3();
    for (let i = 0; i < positions.count; i++) {
      const x = positions.getX(i),
        y = positions.getY(i),
        z = positions.getZ(i);
      if (colours) {
        const [r, g, b] = parkLeafTint(spec, y);
        colours.setXYZ(
          i,
          colours.getX(i) * r,
          colours.getY(i) * g,
          colours.getZ(i) * b,
        );
      }
      const p = parkTreeVertex(spec, x, y, z);
      // Transform the authored foliage normals instead of replacing their
      // soft canopy shading with flat normals on every leaf card.
      const dx = parkTreeVertex(spec, x + 0.01, y, z);
      const dy = parkTreeVertex(spec, x, y + 0.01, z);
      const dz = parkTreeVertex(spec, x, y, z + 0.01);
      jacobian
        .set(
          dx[0] - p[0], dy[0] - p[0], dz[0] - p[0],
          dx[1] - p[1], dy[1] - p[1], dz[1] - p[1],
          dx[2] - p[2], dy[2] - p[2], dz[2] - p[2],
        )
        .invert()
        .transpose();
      normal.fromBufferAttribute(normals, i).applyNormalMatrix(jacobian);
      normals.setXYZ(i, normal.x, normal.y, normal.z);
      positions.setXYZ(i, ...p);
    }
    part.geometries.push(geometry);
  });
  const scene = new T.Group();
  scene.name = kind;
  for (const { material, geometries } of parts.values()) {
    // Usually two draws per species/cell: bark and leaves. Birch retains its
    // separate fine twig material. No extra leaf shells or crown meshes.
    const merged =
      geometries.length === 1 ? geometries[0] : mergeGeometries(geometries);
    // Parts with mismatched attributes cannot merge; keep them as separate draws.
    const list = merged ? [merged] : geometries;
    if (merged && geometries.length > 1)
      for (const part of geometries) part.dispose();
    for (const geometry of list) {
      geometry.computeBoundingBox();
      geometry.computeBoundingSphere();
      scene.add(new T.Mesh(geometry, material));
    }
  }
  scene.updateMatrixWorld(true);
  cache.set(kind, scene);
  return scene;
}
