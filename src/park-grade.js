import { seagramName, seagramHeight } from "./seagram-east.js";
import { parkTable } from "./park-rail.js";
import { classifyParkTrails } from "./park-trails.js";
import { barnshellLevel } from "./park-barnshell.js";
import land from "./park-land.json" with { type: "json" };
import { southParkStations } from "./south-grade.js";

// X, Z in centimetres and height in millimetres. Vertices run in 24 m
// squares. Each integer is a difference from the same column on the
// preceding row. Indices restart at zero for each surface. See the notes
// on editing the survey in docs/waterloo-park.md.
function unpack(rows, ArrayType) {
  const values = new ArrayType(rows.length);
  for (let i = 0; i < rows.length; i++)
    values[i] = rows[i] + (i < 3 ? 0 : values[i - 3]);
  return values;
}
export const parkBoundary = land.boundary;
export function joinSouthPark(cut) {
  // Keep a single hole in the campus lawn. Earcut cannot reliably
  // triangulate two holes sharing a 405 metre edge behind Lot A.
  const [x, z] = parkBoundary[1];
  const seam = cut.findIndex(([a, b]) => a === x && b === z) + 1;
  return [
    ...cut.slice(0, seam),
    ...parkBoundary.slice(2),
    parkBoundary[0],
    ...cut.slice(seam),
  ];
}

function contains(loop, x, z) {
  let inside = false;
  for (let i = 0, j = loop.length - 1; i < loop.length; j = i++) {
    const [a, b] = loop[i],
      [u, v] = loop[j];
    if (b > z !== v > z && x < a + ((z - b) * (u - a)) / (v - b))
      inside = !inside;
  }
  return inside;
}
export function parkArea(x, z) {
  return (
    z >= 550 &&
    x >= -127 &&
    x <= 1181 &&
    z <= 1350 &&
    contains(parkBoundary, x, z)
  );
}
export function inWaterlooPark(x, z) {
  return (
    z >= 550 && x >= -118 && x <= 1119 && z <= 1311 && contains(land.core, x, z)
  );
}
export function parkName(x, z) {
  const seagram = seagramName(x, z);
  if (seagram) return seagram;
  if (x > 875 && x < 1051 && z > 487 && z < 644)
    return "University Stadium · Knight-Newbrough Field";
  if (
    (x > 841 && x < 875 && z > 532 && z < 650) ||
    (x > 841 && x < 965 && z >= 650 && z < 701)
  )
    return "Waterloo Tennis Club";
  if (!inWaterlooPark(x, z)) return;
  if (x > 926 && x < 1064 && z > 725 && z < 864)
    return "Waterloo Park · Cricket";
  if (x > 723 && x < 768 && z > 833 && z < 887)
    return "Waterloo Park · Eby Farm Playground";
  if (x > 742 && x < 773 && z > 888 && z < 918)
    return "Waterloo Park · Picnic Orchard";
  if (x > 982 && z > 1130 && z < 1192) return "Waterloo Park · Grist Mill";
  if (x > 810 && z > 1091 && z < 1195) return "Perimeter Institute";
  if (x > 949 && x < 961 && z > 972 && z < 985)
    return "Waterloo Park · East Gazebo";
  if (x > 870 && x < 901 && z > 827 && z < 854)
    return "Waterloo Park · Eby Farmhouse";
  if (x > 825 && x < 839 && z > 891 && z < 905)
    return "Waterloo Park · Log Schoolhouse";
  if (x > 834 && x < 874 && z > 742 && z < 805)
    return "Waterloo Park · Cookhouses";
  if (x > 237 && x < 318 && z > 775 && z < 861)
    return "Waterloo Park · Hilltop";
  if (x > 600 && z > 945 && z < 1188) return "Waterloo Park · Silver Lake";
  if (x > 936 && x < 993 && z > 895 && z < 949)
    return "Waterloo Park · Victorian Gardens";
  if (x > 443 && x < 467 && z > 902 && z < 953)
    return "Waterloo Park · Harvest Tables";
  if (x > 526 && x < 575 && z > 907 && z < 990)
    return "Waterloo Park · Bauer Lot";
  if (x > 467 && x < 516 && z > 892 && z < 922)
    return "Waterloo Park · Splash pad";
  if (x > 476 && x < 516 && z >= 922 && z < 967)
    return "Waterloo Park · Skatepark";
  if (x > 521 && x < 565 && z > 882 && z < 905)
    return "Waterloo Park · Basketball";
  if (x > 47 && x < 138 && z > 680 && z < 800)
    return "Waterloo Park · West Field";
  if (x > 155 && x < 172 && z > 868 && z < 886)
    return "Waterloo Park · West Gazebo";
  if (x > 416 && x < 496 && z > 807 && z < 885 && z > 0.51 * x + 576)
    return "Waterloo Park · Diamond 1";
  if (x > 459 && x < 543 && z > 746 && z < 825)
    return "Waterloo Park · Diamond 2";
  if (x > 669 && x < 765 && z > 617 && z < 699 && z > 0.61 * x + 181)
    return "Waterloo Park · Diamond 3";
  if (x > 732 && x < 816 && z > 573 && z < 654)
    return "Waterloo Park · Diamond 4";
  if (x > 466 && x < 760 && z < 960 && x > 0.24 * z + 421 && x < 0.24 * z + 505)
    return "Waterloo Park · Laurel Trail";
  return x > 0.24 * z + 471 ? "Waterloo Park East" : "Waterloo Park West";
}

function tieRow(x) {
  let i = 1;
  while (southParkStations[i][0] < x) i++;
  const [a, b] = southParkStations[i - 1],
    [u, v] = southParkStations[i];
  return b + ((v - b) * (x - a)) / (u - a);
}

const cell = 16;
const key = (x, z) => 128 * Math.floor(x / cell) + Math.floor(z / cell);
let terrain;
export function parkTerrain() {
  if (terrain) return terrain;
  const vertices = unpack(land.points, Int32Array);
  const points = new Array(vertices.length / 3);
  for (let i = 0; i < vertices.length; i += 3) {
    const x = vertices[i] / 100,
      z = vertices[i + 1] / 100;
    points[i / 3] = [
      x,
      z,
      z === 635 && x >= -9.37 && x <= 396 ? tieRow(x) : vertices[i + 2] / 1000,
    ];
  }
  const cells = new Map(),
    faces = {};
  for (const [kind, indices] of Object.entries(land.faces)) {
    const row = unpack(indices, Uint16Array);
    faces[kind] = row;
    for (let j = 0; j < row.length; j += 3) {
      const i = row[j],
        k = row[j + 1],
        m = row[j + 2];
      const [a, b] = points[i],
        [x, z] = points[k],
        [u, v] = points[m];
      const left = Math.floor(Math.min(a, x, u) / cell),
        right = Math.floor(Math.max(a, x, u) / cell);
      const top = Math.floor(Math.min(b, z, v) / cell),
        bottom = Math.floor(Math.max(b, z, v) / cell);
      for (let s = left; s <= right; s++)
        for (let t = top; t <= bottom; t++) {
          const id = s * 128 + t;
          let list = cells.get(id);
          if (!list) cells.set(id, (list = []));
          list.push(i, k, m);
        }
    }
  }
  classifyParkTrails(points, faces);
  return (terrain = { points, cells, faces });
}
// One triangulation for all pavement, water and fields. Use the exact
// same planes for walkers, wheels, posts and the streamed city margins.
export function parkGrade(x, z) {
  if (z < 550 || x < -127 || x > 1181 || z > 1350) return;
  return faceGrade(parkTerrain().cells.get(key(x, z)), x, z);
}

// Restrict the same plane test to a material for paint and survey checks.
export function faceGrade(row, x, z) {
  if (!row) return;
  const { points } = parkTerrain();
  for (let j = 0; j < row.length; j += 3) {
    const [a, b, h] = points[row[j]],
      [u, v, y] = points[row[j + 1]],
      [s, t, w] = points[row[j + 2]];
    const d = (u - a) * (t - b) - (v - b) * (s - a);
    const p = (x - a) * (t - b) - (z - b) * (s - a);
    if (p < -1e-7 || p > d + 1e-7) continue;
    const q = (u - a) * (z - b) - (x - a) * (v - b);
    if (q >= -1e-7 && p + q <= d + 1e-7)
      return h + ((y - h) * p + (w - h) * q) / d;
  }
}

export const parkBridges = [
  // [abutments, clear outside width, deck level]
  [[260.3, 670.16], [262.91, 690.56], 2.47, -6.035],
  [[400.94, 706.89], [416.23, 696.32], 2.34, -7.907],
  [[589.84, 922.33], [615.27, 926.44], 2.46, -8.244],
  [[735.47, 1009.42], [748.63, 1043.95], 4.53, -7.915],
  [[741.78, 1007.01], [754.94, 1041.54], 4.31, -7.915],
  [[997.29, 1170.93], [1033.98, 1172.13], 3.43, -8.101],
];
// prettier-ignore
export const boardwalks = [
 [[761.21,1058.05],[769.25,1052.46],[782.06,1046.46],[795.23,1047.03],[807.6,1049.72],[813.12,1056.42],[818.12,1057.72],[832.51,1054.26],[837.6,1055.63],[849.92,1061.53],[858.79,1070.18],[862.79,1086.55]],
 [[919.32,1099.65],[928.21,1095.61],[934.46,1096.04],[943.41,1098.7],[950.07,1101.86],[953.06,1107.57],[953.51,1113.02],[957.34,1117.53],[966.32,1121.52],[974.06,1130.36],[978.96,1141.21],[975.25,1152.78]]
];
export const boardwalkY = -8.136,
  boardwalkWidth = 2.19;
function onDeck(x, z, [a, b], [u, v], r) {
  const dx = u - a,
    dz = v - b;
  const t = Math.max(
    0,
    Math.min(1, ((x - a) * dx + (z - b) * dz) / (dx * dx + dz * dz)),
  );
  return (x - a - t * dx) ** 2 + (z - b - t * dz) ** 2 <= r * r;
}
function stair(v, y, first, spacing, drop, n) {
  for (let i = 0; i < 3; i++) {
    const d = v - first - i * spacing;
    if (d >= 0) y -= (Math.min(n, 1 + Math.floor((d * n) / 1.41)) * drop) / n;
  }
  return y + 0.009;
}
const eastPlayWalk = [
  [952.35, 965.699, 946.88, 964.331, -7.295, -7.096],
  [946.88, 964.331, 944.197, 961.31, -7.096, -6.501],
  [944.197, 961.31, 944.17, 960.743, -6.501, -6.445],
  [944.17, 960.743, 939.62, 959.575, -6.445, -6.488],
];
export function parkLevel(x, z) {
  const stage = barnshellLevel(x, z);
  if (stage !== undefined) return stage;
  const drive = seagramHeight(x, z);
  if (drive !== undefined) return drive;
  if (x > 875 && x < 1052 && z > 535 && z < 643) {
    // Surveyed long axis of Knight-Newbrough Field. Both new
    // grandstands have two 165 mm aisle steps per seating row.
    const dx = x - 956.065,
      dz = z - 588.07,
      u = 0.9999775551 * dx - 0.0066999499 * dz,
      v = 0.0066999499 * dx + 0.9999775551 * dz;
    const d = Math.abs(v) - (v < 0 ? 41.29 : 43.89);
    if (Math.abs(u) <= (v < 0 ? 55.55 : 35.77) && d >= 0 && d < 8.7)
      return 0.2 + 0.165 * Math.max(0, Math.ceil((d - 0.9) / 0.39));
    if (Math.abs(u) < 72.2 && v > -37.77 && v < 38.91) return 0.039;
    if (Math.abs(u) < 78.5 && Math.abs(v) < 42) return 0.013;
  }
  if (z < 550 || x < -127 || x > 1181 || z > 1350) return;
  // The east playground ramp has a landing and a shallow return.
  if (x > 938 && x < 953 && z > 958 && z < 967) {
    for (const [a, b, c, d, left, right] of eastPlayWalk) {
      if (onDeck(x, z, [a, b], [c, d], 0.6)) {
        const dx = c - a,
          dz = d - b;
        const t = ((x - a) * dx + (z - b) * dz) / (dx * dx + dz * dz);
        return left + Math.max(0, Math.min(1, t)) * (right - left);
      }
    }
  }
  if (x > 750 && x < 757 && z > 846 && z < 855) {
    // The six short steps lead to the lower play deck.
    const c = Math.cos(-0.492),
      s = Math.sin(-0.492);
    const u = (x - 752.691) * c - (z - 852.031) * s;
    const v = (x - 752.691) * s + (z - 852.031) * c;
    if (Math.abs(u) <= 1.22 && v >= -1.26 && v < 1.25) return -4.717;
    if (Math.abs(u) <= 0.744 && v < -1.26 && v >= -4.57)
      return -4.84 - 0.199 * Math.floor((-v - 1.26) / 0.553);
  }
  if (x > 890 && x < 897 && z > 833 && z < 847) {
    // The front verandah faces the cricket pitch. Leave one opening
    // between the returning handrails for the four oak steps.
    const c = Math.cos(0.142),
      s = Math.sin(0.142);
    const u = (x - 882.67) * c - (z - 839.43) * s;
    const v = (x - 882.67) * s + (z - 839.43) * c;
    if (u >= 8.9 && u <= 10.807 && v > -2.7 && v < 7.3) return 2.727;
    if (u > 10.807 && u <= 12.205 && Math.abs(v - 2.23) < 0.887)
      return 2.022 + 0.149 * Math.min(4, 1 + Math.floor((12.205 - u) / 0.34));
  }
  if (x > 696 && x < 755 && z > 972 && z < 1074) {
    const table = parkTable(x, z);
    if (table !== undefined) return table;
  }
  if (x >= 882 && x <= 900 && z >= 946 && z < 996) {
    // The survey beneath the cascades is cut down for the stair nosings.
    const a = Math.atan2(4.75, 36.8);
    const u = (x - 889.77) * Math.cos(a) - (z - 970.1) * Math.sin(a);
    const v = (x - 889.77) * Math.sin(a) + (z - 970.1) * Math.cos(a);
    if (Math.abs(u) < 5.48 && v >= 4.6 && v <= 23.94)
      return stair(v, -6.908, 6.78, 5.2, 0.615, 4);
    if (Math.abs(u) < 2.64 && v >= -22.3 && v <= -5.35)
      return stair(v, -6.164, -18.15, 4.78, 0.248, 2);
  }
  if (x >= 257 && x <= 1040 && z > 664 && z < 1176) {
    for (const [a, b, w, y] of parkBridges) {
      if (x < Math.min(a[0], b[0]) - w || x > Math.max(a[0], b[0]) + w)
        continue;
      if (onDeck(x, z, a, b, w / 2)) return y;
    }
    if (x >= 759 && x <= 981 && z >= 1045 && z <= 1154)
      for (const walk of boardwalks)
        for (let i = 1; i < walk.length; i++)
          if (onDeck(x, z, walk[i - 1], walk[i], boardwalkWidth / 2))
            return boardwalkY;
  }
  return parkGrade(x, z);
}
