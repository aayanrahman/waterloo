import { driveTrees, driveWest } from "./seagram-west.js";
import * as T from "three";
import { parkTrees } from "./park-trees.js";
import { planWalls } from "./plan-walk.js";
import { parkWalls } from "./park-walls.js";
import { silverFountains } from "./park-finish.js";
import { silverLakeEdge } from "./park-lake-edge.js";
import {
  boardwalks,
  boardwalkWidth,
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
  trail: ["road", 1.46, 1.49, 1.53],
  path: ["path", 1.37, 1.31, 1.19],
  walk: ["path", 1, 1, 1],
  gravel: ["ballast", 2.33, 2.02, 1.66],
  diamond: ["ballast", 3.24, 2.17, 1.68],
  clay: ["ballast", 2.59, 1.93, 1.42],
  sand: ["ballast", 4.45, 3.71, 2.86],
  cobble: ["streambed", 1.62, 1.61, 1.47],
  marsh: ["humus", 1.1, 1.13, 0.81],
  water: ["water", 0.72, 1.35, 2.42],
};
function drawTerrain(b, t) {
  const { points, faces } = parkTerrain();
  const sheets = new Map(),
    materials = new Map();
  for (const [kind, row] of Object.entries(faces)) {
    const [type, r, g, blue] = surfaces[kind];
    let material = materials.get(type);
    if (!material) {
      const source = t[type];
      material = source.clone();
      material.onBeforeCompile = source.onBeforeCompile;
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
        }
        batch.indices.push(n);
      }
    }
  }
  for (const { p, uv, colour, indices, material } of sheets.values()) {
    const geometry = new T.BufferGeometry();
    geometry.setAttribute("position", new T.Float32BufferAttribute(p, 3));
    geometry.setAttribute("uv", new T.Float32BufferAttribute(uv, 2));
    geometry.setAttribute("color", new T.Float32BufferAttribute(colour, 3));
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
  const edges = waterEdges();
  banks(b.walls, edges);
  planWalls(b.walls, parkWalls);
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
  trail: "#52645d",
  gravel: "#546054",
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
