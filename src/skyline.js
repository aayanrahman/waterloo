import { mobileGraphics } from "./render-budget.js";
import * as T from "three";
import { fixedBounds } from "./static-bounds.js";
import { prepareDetail } from "./detail.js";
import { animateSwings } from "./park-swings.js";

import { paint } from "./distance-colours.js";
const sunMaterial = new T.MeshBasicMaterial();
const farMaterial = new T.MeshStandardMaterial({
  vertexColors: true,
  roughness: 0.56,
  flatShading: true,
  side: T.DoubleSide,
});

// The fallback skyline has no texture lookups. Save the original GLB
// midtones before any finish can replace or whiten a shared material.
export function skylineColours(scene) {
  const colours = new Map();
  scene.traverse((o) => {
    if (!o.isMesh) return;
    const m = o.material;
    const tint =
      m.name === "Brick" && scene.name === "MC" ? 0x8f7767 : paint[m.name];
    const colour = tint !== undefined ? new T.Color(tint) : m.color.clone();
    if (tint === undefined && m.emissive)
      colour.add(m.emissive.clone().multiplyScalar(m.emissiveIntensity));
    colours.set(
      o,
      colour.toArray().map((v) => Math.min(255, Math.round(v * 255))),
    );
  });
  return colours;
}

// Layer 0 is used by both views. Layer 1 casts shadows only and layer 2
// goes to the player's camera only. Keep the originals for baked lighting,
// ray intersections and collision tests.
export function prepareSkyline(scene, colours, shadowOnly = false) {
  const solids = [],
    sources = [];
  const origin = new T.Matrix4().makeTranslation(
    -scene.position.x,
    0,
    -scene.position.z,
  );
  const bounds = new T.Box3();
  scene.traverse((o) => {
    if (
      !o.isMesh ||
      o.material.transparent ||
      o.material.alphaTest ||
      o.material.emissiveIntensity > 1.5
    )
      return;
    const g = o.geometry,
      p = g.attributes.position;
    if (p.normalized || !g.index || g.attributes.color) return;
    const mat = new T.Matrix4().multiplyMatrices(origin, o.matrixWorld);
    const scale = new T.Vector3().setFromMatrixScale(mat);
    if (
      Math.max(scale.x, scale.y, scale.z) >
      Math.min(scale.x, scale.y, scale.z) * 1.001
    )
      return;
    sources.push({
      vertices: p.array,
      stride: p.data?.stride ?? 3,
      offset: p.offset ?? 0,
      indices: g.index.array,
      transform: mat.elements,
      color: colours.get(o),
      cast: o.castShadow,
    });
    solids.push(o);
    bounds.expandByObject(o);
  });
  if (!sources.length) return;
  prepareDetail({ sources, phone: mobileGraphics, shadowOnly }).then((data) => {
    if (
      scene.userData.retired ||
      !data?.shade.length ||
      (!shadowOnly && !data.lit.length)
    )
      return;
    const { points, lit, rgb, shade, chunks } = data;
    const pos = new T.BufferAttribute(points, 3);
    function attach(indices, material, box) {
      const g = new T.BufferGeometry();
      g.setAttribute("position", pos);
      g.setIndex(new T.BufferAttribute(indices, 1));
      if (box) {
        g.boundingBox = box;
        g.boundingSphere = box.getBoundingSphere(new T.Sphere());
      }
      const o = new T.Mesh(g, material);
      o.userData.drawOnly = true;
      o.raycast = () => {};
      scene.add(o);
      o.updateMatrixWorld(true);
      if (scene.name === "Victorian") animateSwings(o, material === sunMaterial);
      fixedBounds(o);
      return o;
    }
    function depth(indices, box) {
      const caster = attach(indices, sunMaterial, box);
      caster.castShadow = true;
      caster.layers.set(1);
    }
    if (!chunks.length) depth(shade);
    let start = 0;
    for (let i = 0; i < chunks.length; i += 7) {
      const end = chunks[i];
      const box = new T.Box3();
      box.min.fromArray(chunks, i + 1);
      box.max.fromArray(chunks, i + 4);
      depth(shade.subarray(start, end), box);
      start = end;
    }
    for (const o of solids) o.layers.set(2);
    // A hosted phone building already has a silhouette with glass. The
    // shadow pass needs only the local depth mesh, even after a map jump.
    if (shadowOnly) {
      let suppressed = false;
      scene.userData.detail = (_p, _mobile, hidden = false) => {
        if (suppressed === hidden) return;
        suppressed = hidden;
        for (const o of solids) o.visible = !hidden;
      };
      return;
    }
    const far = attach(lit, farMaterial);
    far.geometry.setAttribute("color", new T.BufferAttribute(rgb, 3, true));
    far.receiveShadow = true;
    far.visible = false;
    let distant = false,
      suppressed = false;
    scene.userData.detail = (p, mobile, hidden = false) => {
      const change = mobile ? 59 : 83;
      const low = bounds.distanceToPoint(p) > change + (distant ? -3 : 3);
      if (low === distant && suppressed === hidden) return;
      distant = low;
      suppressed = hidden;
      far.visible = low && !hidden;
      for (const o of solids) o.visible = !low && !hidden;
    };
  });
}
