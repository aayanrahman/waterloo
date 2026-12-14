import { driveTrees, driveWest } from "./seagram-west.js";
import * as T from "three";
import { parkTrees } from "./park-trees.js";
import { planWalls } from "./plan-walk.js";
import { parkWalls } from "./park-walls.js";
import { bauerDetails, silverFountains } from "./park-finish.js";
import { parkTrails } from "./park-trail-network.js";
import { eastPlayground } from "./park-east-playground.js";
import { parkBarnshell } from "./park-barnshell.js";
import { silverLakeEdge } from "./park-lake-edge.js";
import {
  boardwalks,
  boardwalkWidth,
  faceGrade,
  inWaterlooPark,
  parkArea,
  parkBridges,
  parkGrade,
  parkLevel,
  parkTerrain,
} from "./park-grade.js";

// All adjoining surfaces share the same vertices. The survey has only
// the top skin, including the outfields, road cuts and the creek bed.
// Tinting the shared scans keeps the draw list short in each 210 m cell.
const surfaces = {
  grass: ["grass", 1, 1, 1],
  garden: ["humus", 1.23, 1, 0.82],
  field: ["grass", 0.72, 0.92, 0.88],
  court: ["pebbled", 1.085, 1.953, 1.923],
  street: ["road", 0.86, 0.86, 0.87],
  road: ["road", 1, 1, 1],
  lot: ["road", 1.23, 1.2, 1.13],
  trail: ["road", 0.65, 0.67, 0.69],
  asphalt: ["road", 1.09, 1.1, 1.11],
  path: ["path", 1.37, 1.31, 1.19],
  walk: ["path", 1, 1, 1],
  gravel: ["ballast", 3.45, 2.62, 1.78],
  diamond: ["ballast", 3.24, 2.17, 1.68],
  clay: ["ballast", 2.59, 1.93, 1.42],
  sand: ["ballast", 4.45, 3.71, 2.86],
  cobble: ["streambed", 1.62, 1.61, 1.47],
  marsh: ["humus", 1.1, 1.13, 0.81],
  water: ["water", 0.72, 1.35, 2.42],
};

function grassWear(points, faces) {
  const edge = new Uint8Array(points.length);
  const busy = new Uint8Array(points.length);
  for (const kind of ["path", "trail", "asphalt", "walk", "gravel", "sand"])
    for (const id of faces[kind]) edge[id] = 255;
  for (const id of faces.sand) busy[id] = 255;

  // Bench and picnic-table collision capsules, including the Eby play areas.
  const seats = [];
  for (const [, , radius, , chains] of parkWalls) {
    if (radius !== 0.222 && radius !== 0.495) continue;
    for (const [x, z, u, v] of chains) seats.push([(x + u) / 2, (z + v) / 2]);
  }
  for (let id = 0; id < points.length; id++) {
    const [x, z] = points[id];
    for (const [u, v] of seats) {
      const d2 = (x - u) ** 2 + (z - v) ** 2;
      if (d2 < 16) busy[id] = Math.max(busy[id], 255 - 12 * d2);
    }
  }
  return { edge, busy };
}

function parkGrass(lawn) {
  return (shader) => {
    lawn(shader);
    shader.vertexShader = shader.vertexShader.replace(
      "void main() {",
      `attribute vec4 grassMask;
       varying vec4 vGrassMask;
       void main() {
         vGrassMask = grassMask;`,
    );
    shader.fragmentShader = shader.fragmentShader
      .replace("void main() {", "varying vec4 vGrassMask;\nvoid main() {")
      .replace(
        "#include <color_fragment>",
        `#include <color_fragment>
         // Rotate the broad patches off the grid of the existing lawn tint.
         float broad = lawnNoise(mat2(.021, .015, -.015, .021) * lawn);
         float fleck = lawnNoise(lawn * .83);
         float dry = .58 * broad + .32 * lawnPatch + .10 * fleck;
         vec3 tint = mix(vec3(.55, .84, 1.48), vec3(1.24, 1.02, 1.06),
                         smoothstep(.29, .79, dry));
         // A full mowing cycle covers two 3.5 m passes on the sports fields.
         tint *= 1. + .032 * vGrassMask.b * sin(lawn.x * .898);

         // Keep the falloff steep on long survey triangles. Sand and seating
         // get broader scuffs, with gaps even along a continuous path edge.
         float traffic = max(smoothstep(.72, 1., vGrassMask.r), vGrassMask.g);
         float worn = .32 * traffic * smoothstep(.14, .82, fleck);
         float brown = .2 * smoothstep(.73, .89, dry);
         vec3 base = diffuseColor.rgb;
         vec3 earth = dot(base, vec3(.3, .6, .1)) * vec3(1.04, .72, .42);
         vec3 grass = mix(base * tint, earth, max(worn, brown));
         diffuseColor.rgb = mix(base, grass, vGrassMask.a);`,
      );
  };
}

function drawTerrain(b, t) {
  const { points, faces } = parkTerrain();
  const { edge, busy } = grassWear(points, faces);
  const sheets = new Map(),
    materials = new Map();
  for (const [kind, row] of Object.entries(faces)) {
    const [type, r, g, blue] = surfaces[kind];
    let material = materials.get(type);
    if (!material) {
      const source = t[type];
      material = source.clone();
      material.onBeforeCompile =
        type === "grass"
          ? parkGrass(source.onBeforeCompile)
          : source.onBeforeCompile;
      material.vertexColors = true;
      material.name = "Waterloo Park · " + type;
      materials.set(type, material);
    }
    for (let i = 0; i < row.length; i += 3) {
      const [x, z] = points[row[i]];
      const key = type + "/" + Math.floor(x / 210) + "/" + Math.floor(z / 210);
      let batch = sheets.get(key);
      if (!batch) {
        batch = {
          p: [],
          uv: [],
          colour: [],
          grassMask: type === "grass" ? [] : null,
          indices: [],
          seen: new Map(),
          material,
        };
        sheets.set(key, batch);
      }
      for (let j = 2; j >= 0; j--) {
        const id = row[i + j],
          label = kind + id;
        let n = batch.seen.get(label);
        if (n === undefined) {
          n = batch.p.length / 3;
          batch.seen.set(label, n);
          const [u, v, y] = points[id];
          batch.p.push(u, y - 0.018, v);
          const scale = t[type].userData.scale;
          batch.uv.push(u / scale, v / scale);
          batch.colour.push(r, g, blue);
          // The survey extends beyond the park to the campus street margins.
          if (batch.grassMask)
            batch.grassMask.push(
              edge[id],
              busy[id],
              kind === "field" ? 255 : 0,
              inWaterlooPark(u, v) ? 255 : 0,
            );
        }
        batch.indices.push(n);
      }
    }
  }
  for (const { p, uv, colour, grassMask, indices, material } of sheets.values()) {
    const geometry = new T.BufferGeometry();
    geometry.setAttribute("position", new T.Float32BufferAttribute(p, 3));
    geometry.setAttribute("uv", new T.Float32BufferAttribute(uv, 2));
    geometry.setAttribute("color", new T.Float32BufferAttribute(colour, 3));
    if (grassMask)
      geometry.setAttribute(
        "grassMask",
        new T.Uint8BufferAttribute(grassMask, 4, true),
      );
    geometry.setIndex(indices);
    geometry.computeVertexNormals();
    geometry.computeBoundingBox();
    const mesh = new T.Mesh(geometry, material);
    mesh.name = material.name;
    mesh.receiveShadow = true;
    mesh.matrixAutoUpdate = false;
    b.group.add(mesh);
  }
}

// Space the dashes by distance along each approach. Test both shoulders
// against the actual trail triangles so paint stops at pinches and decks.
function trailPaint(group) {
  const { trail } = parkTerrain().faces;
  const positions = [], indices = [];
  for (const [kind, , line] of parkTrails) {
    if (kind !== "trail") continue;
    let next = 2.4;
    for (let i = 1; i < line.length; i++) {
      const [x, z] = line[i - 1], [u, v] = line[i];
      const length = Math.hypot(u - x, v - z);
      const dx = (u - x) / length, dz = (v - z) / length;
      for (; next < length; next += 4.8) {
        const sample = (along, side) => {
          const a = x + (next + along) * dx - side * dz;
          const b = z + (next + along) * dz + side * dx;
          const y = faceGrade(trail, a, b);
          if (y !== undefined) return [a, y - 0.006, b];
        };
        if (!sample(0, -1.25) || !sample(0, 1.25)) continue;
        const corners = [
          sample(-0.8, -0.045), sample(-0.8, 0.045),
          sample(0.8, -0.045), sample(0.8, 0.045),
        ];
        if (corners.some((p) => !p)) continue;
        const n = positions.length / 3;
        for (const p of corners) positions.push(...p);
        indices.push(n, n + 1, n + 2, n + 2, n + 1, n + 3);
      }
      next -= length;
    }
  }
  const geometry = new T.BufferGeometry();
  geometry.setAttribute("position", new T.Float32BufferAttribute(positions, 3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  const paint = new T.MeshLambertMaterial({
    color: 0xe2bd65,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
  });
  const mesh = new T.Mesh(geometry, paint);
  mesh.name = "Waterloo Park · Laurel Trail markings";
  mesh.matrixAutoUpdate = false;
  mesh.receiveShadow = true;
  group.add(mesh);
}

// Only exposed edges are banks. The deck takes precedence at crossings,
// so a wall cannot cut through the middle of a footbridge.
function waterEdges() {
  const {
    points,
    faces: { water },
  } = parkTerrain();
  const boundary = new Map();
  for (let i = 0; i < water.length; i += 3)
    for (let k = 0; k < 3; k++) {
      const a = water[i + k],
        c = water[i + ((k + 1) % 3)];
      const key = Math.min(a, c) * points.length + Math.max(a, c);
      if (!boundary.delete(key)) boundary.set(key, [a, c]);
    }
  return Array.from(boundary.values(), ([i, j]) => [points[i], points[j]]);
}

function banks(walls, edges) {
  for (const [[x, z], [u, v]] of edges) {
    const n = Math.ceil(Math.hypot(u - x, v - z) / 0.42);
    const at = (k) => [x + ((u - x) * k) / n, z + ((v - z) * k) / n];
    let start = 0;
    for (let k = 0; k < n; k++) {
      const [a, c] = at(k + 0.5);
      if (parkLevel(a, c) > parkGrade(a, c) + 0.39) {
        if (start < k) walls.add(at(start), at(k), 0.1, false).top = Infinity;
        start = k + 1;
      }
    }
    if (start < n) walls.add(at(start), at(n), 0.1, false).top = Infinity;
  }
}

export function waterlooPark(b, t, data) {
  data.trees = data.trees.filter(([x, z]) => !parkArea(x, z) && !driveWest(x,z));
  data.lights = data.lights.filter(([x, z]) => !parkArea(x, z) && !driveWest(x,z));
  parkTrees(data);
  driveTrees(data);
  drawTerrain(b, t);
  trailPaint(b.group);
  const edges = waterEdges();
  banks(b.walls, edges);
  planWalls(b.walls, parkWalls);
  eastPlayground(b, t);
  bauerDetails(b, t);
  parkBarnshell(b, t);
  silverFountains(b.group);
  silverLakeEdge(b.group, edges);
}

const tones = {
  water: "#366778",
  street: "#65716d",
  road: "#65716d",
  lot: "#414b48",
  path: "#667570",
  walk: "#485752",
  trail: "#343c41",
  asphalt: "#52615f",
  gravel: "#897659",
  sand: "#776d55",
  field: "#2b4838",
  diamond: "#735942",
  court: "#51616b",
  clay: "#5d534a",
};
export function parkChart(mobile, tracks) {
  const x = -128,
    z = 548,
    w = 1310,
    h = 804;
  const chart = document.createElement("canvas");
  const scale = mobile ? 0.64 : 1.33;
  chart.width = Math.round(w * scale);
  chart.height = Math.round(h * scale);
  const g = chart.getContext("2d");
  g.scale(chart.width / w, chart.height / h);
  g.translate(-x, -z);
  const { points, faces } = parkTerrain();
  const path = (points, color, width) => {
    g.beginPath();
    for (const [x, z] of points) g.lineTo(x, z);
    if (width) {
      g.lineWidth = width;
      g.strokeStyle = color;
      g.stroke();
    } else {
      g.fillStyle = color;
      g.fill();
    }
  };
  for (const [kind, color] of Object.entries(tones)) {
    const row = faces[kind];
    g.beginPath();
    for (let i = 0; i < row.length; i += 3) {
      const [a, b] = points[row[i]],
        [u, v] = points[row[i + 1]],
        [p, q] = points[row[i + 2]];
      g.moveTo(a, b);
      g.lineTo(u, v);
      g.lineTo(p, q);
      g.closePath();
    }
    g.fillStyle = color;
    g.fill();
  }
  for (const [a, b, w] of parkBridges) path([a, b], "#978b73", w);
  for (const walk of boardwalks) path(walk, "#978b73", boardwalkWidth);
  for (const track of tracks) {
    const line = [];
    for (let d = track.park + 84; d < track.junction; d += 4) {
      const { x, z } = track.sample(d);
      line.push([x, z]);
    }
    const end = track.sample(track.junction);
    line.push([end.x, end.z]);
    path(line, "#75c6df", 2);
  }
  return (g) => g.drawImage(chart, x, z, w, h);
}
