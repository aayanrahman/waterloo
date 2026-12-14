import { villageGrade } from "./village-grade.js";
import { villageTile } from "./village-city.js";
import { surveyLimit } from "./university-grade.js";
import * as T from "three";
import { asset } from "./asset.js";
import { canvas, textures } from "./build.js";
import { tileSize, roadWidths } from "./city-plan.js";
import { lakeGrade } from "./clv-grade.js";
import { lakeTile, villagePlanting, villageSheet } from "./clv-city.js";
import { cityExtent } from "./city-extent.js";
import { westmountTile } from "./westmount-city.js";
import { universityTile } from "./university-city.js";
import { townSquareTile } from "./uptown-city.js";
import { inUptown } from "./uptown-floor.js";
import { eastGrade } from "./east-grade.js";
import { columbiaNorth, columbiaEnd } from "./columbia-ties.js";
import { columbiaStart } from "./columbia-west-grade.js";
import { drape } from "./paving.js";
import { offsetLine } from "./ring-paving.js";
import { seagramPlanting } from "./seagram-east.js";
import { kingTile } from "./king-city.js";
import { kingGrade } from "./king-floor.js";
import { streetHeight, uptownTile } from "./ion-uptown-city.js";
import { parkTile } from "./park-city.js";
import { parkArea, parkGrade } from "./park-grade.js";
import { treeBatches } from "./grounds.js";
import { distanceBatches } from "./detail.js";

function tileHeight(x, z) {
  if (x <= -1000 && z <= -400) return lakeGrade(x, z) ?? 0;
  if (z >= 525) {
    const park = parkGrade(x, z);
    if (park !== undefined) return park;
    if (z >= 550) return 0;
  }
  return x > 642 || (x > columbiaStart && z < columbiaEnd)
    ? eastGrade(x, z) ?? 0
    : 0;
}

// Low-detail OpenStreetMap blocks, streets and land cover for the city
// around campus. Tiles load around the player and leave when far away.
const reach = { load: 560, drop: 760 };
const wallTones = [
  0xc9c1b2, 0xb3a690, 0xd2ccc0, 0xa29c92, 0x7a5246, 0x6f5a4d, 0xb0aba0,
  0x8d959a, 0xbcb097, 0x707b82,
];
const tallTones = [0xa3a7a8, 0x8a9296, 0xb7b2a8, 0x7d858a, 0x969083];
const roofTones = [0x3f4144, 0x4d433d, 0x34393d, 0x5a554e, 0x616365];
const flatRoof = [0x7d7f81, 0x8a8884, 0x6f7275];

function layer(base, order, colour) {
  const mat = base.clone();
  if (colour !== undefined) mat.color.set(colour);
  mat.polygonOffset = true;
  mat.polygonOffsetFactor = -order;
  mat.polygonOffsetUnits = -order;
  return mat;
}
let shared;
function materials() {
  if (shared) return shared;
  const water = new T.MeshStandardMaterial({
    color: 0x3f6470,
    roughness: 0.18,
    metalness: 0.1,
  });
  shared = {
    ground: textures.grass,
    areas: [
      layer(textures.grass, 1, 0xe8ffe0),
      layer(textures.grass, 2, 0x7d9a6a),
      layer(textures.grass, 3, 0xd4ffc8),
      layer(textures.road, 4, 0xd8d8d8),
      layer(water, 5),
    ],
    path: layer(textures.path, 6),
    road: layer(textures.road, 7),
    rail: layer(textures.ballast, 6),
    building: new T.MeshStandardMaterial({
      vertexColors: true,
      roughness: 0.92,
      map: facade(),
    }),
  };
  return shared;
}

class Sheet {
  position = [];
  uv = [];
  index = [];
  constructor(scale = 1) {
    this.scale = scale;
  }
  point(x, y, z) {
    this.position.push(x, y, z);
    this.uv.push(x / this.scale, z / this.scale);
    return this.position.length / 3 - 1;
  }
  polygon(ring, y) {
    const flat = ring.map(([x, z]) => new T.Vector2(x, z));
    const tris = T.ShapeUtils.triangulateShape(flat, []);
    const base = this.position.length / 3;
    for (const [x, z] of ring) this.point(x, y, z);
    for (const [a, b, c] of tris) this.index.push(base + a, base + c, base + b);
  }
  ribbon(line, half, y) {
    for (let i = 0; i < line.length - 1; i++) {
      const [x0, z0] = line[i],
        [x1, z1] = line[i + 1];
      const d = Math.hypot(x1 - x0, z1 - z0);
      if (d < 0.01) continue;
      const nx = ((z1 - z0) / d) * half,
        nz = (-(x1 - x0) / d) * half;
      const a = this.point(x0 + nx, y, z0 + nz),
        b = this.point(x1 + nx, y, z1 + nz),
        c = this.point(x1 - nx, y, z1 - nz),
        e = this.point(x0 - nx, y, z0 - nz);
      this.index.push(a, c, b, a, e, c);
    }
    for (const [x, z] of line.slice(1, -1)) {
      const centre = this.point(x, y, z),
        rim = [];
      for (let k = 0; k < 8; k++)
        rim.push(
          this.point(
            x + Math.cos((k * Math.PI) / 4) * half,
            y,
            z + Math.sin((k * Math.PI) / 4) * half,
          ),
        );
      for (let k = 0; k < 8; k++)
        this.index.push(centre, rim[(k + 1) % 8], rim[k]);
    }
  }
  mesh(material) {
    if (!this.index.length) return null;
    const g = new T.BufferGeometry();
    g.setAttribute("position", new T.Float32BufferAttribute(this.position, 3));
    g.setAttribute("uv", new T.Float32BufferAttribute(this.uv, 2));
    g.setIndex(this.index);
    g.computeVertexNormals();
    const m = new T.Mesh(g, material);
    m.receiveShadow = true;
    m.matrixAutoUpdate = false;
    return m;
  }
}

// Match the same triangles as the terrain on the slope behind Lester.
// The two original city tiles also contain flat streets beyond this block.
class UniversitySheet extends Sheet {
  face(points, material, uv, index) {
    const base = this.position.length / 3;
    for (const [x,y,z] of points) this.point(x,y,z);
    for (const i of index) this.index.push(i + base);
  }
  floor(points, height) {
    super.polygon(points,height);
  }
  polygon(outline, height) {
    if (touchesSlope(outline)) drape(this, outline, height);
    else super.polygon(outline,height);
  }
  ribbon(line, half, y) {
    if (!touchesSlope(line)) return super.ribbon(line,half,y);
    const points = line.filter(([x,z],i) => !i ||
      x !== line[i-1][0] || z !== line[i-1][1]);
    if (points.length < 2) return;
    const left = offsetLine(points, half), right = offsetLine(points,-half);
    for (let i=1; i<points.length; i++)
      this.polygon([left[i-1],left[i],right[i],right[i-1]],y);
  }
}
function touchesSlope(points) {
  return points.some(
    ([x, z]) =>
      x < surveyLimit(z) + 8 &&
      z > columbiaNorth &&
      z < 358 &&
      (x > 642 || (x > columbiaStart && z < columbiaEnd)),
  );
}

const hash = (n) => {
  n = Math.imul(n ^ (n >>> 16), 0x45d9f3b);
  n = Math.imul(n ^ (n >>> 16), 0x45d9f3b);
  return (n ^ (n >>> 16)) >>> 0;
};
const unpack = (list, [ox, oz]) => {
  const out = [];
  for (let i = 0; i < list.length; i += 2)
    out.push([ox + list[i] / 10, oz + list[i + 1] / 10]);
  return out;
};

// One facade cell is 3.6 m wide and one storey tall. The wall shows the
// vertex colour; the window is a fixed dark pane.
const bay = 3.6,
  storey = 3.1;
function facade() {
  const map = canvas(128, 128, (g, w, h) => {
    g.fillStyle = "#ffffff";
    g.fillRect(0, 0, w, h);
    g.fillStyle = "#d8d8d8";
    g.fillRect(w * 0.26, h * 0.2, w * 0.48, h * 0.5);
    g.fillStyle = "#3b4651";
    g.fillRect(w * 0.29, h * 0.23, w * 0.42, h * 0.44);
    g.fillStyle = "#566370";
    g.fillRect(w * 0.29, h * 0.23, w * 0.42, h * 0.1);
  });
  map.wrapS = map.wrapT = T.RepeatWrapping;
  return map;
}

function blocks(list, origin, seed) {
  const position = [],
    colour = [],
    uv = [],
    edges = [];
  const c = new T.Color();
  const corner = (x, y, z, tone, u = 0.03, v = 0.97) => {
    position.push(x, y, z);
    c.setHex(tone);
    colour.push(c.r, c.g, c.b);
    uv.push(u, v);
  };
  // Emit a triangle whose normal points along the given direction.
  const tri = (a, b, e, tone, dir, uvs) => {
    const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2];
    const vx = e[0] - a[0], vy = e[1] - a[1], vz = e[2] - a[2];
    const nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
    const flip = nx * dir[0] + ny * dir[1] + nz * dir[2] < 0;
    const order = flip ? [a, e, b] : [a, b, e];
    const map = uvs && (flip ? [uvs[0], uvs[2], uvs[1]] : uvs);
    order.forEach((p, i) => corner(...p, tone, ...(map ? map[i] : [])));
  };
  list.forEach(([h, ...flat], n) => {
    const ring = unpack(flat, origin);
    const r = hash(seed * 7919 + n);
    const tall = h > 9;
    const wall = tall
      ? tallTones[r % tallTones.length]
      : wallTones[r % wallTones.length];
    const sides = ring.map((p, i) => [p, ring[(i + 1) % ring.length]]);
    const lengths = sides.map(([p, q]) => Math.hypot(q[0] - p[0], q[1] - p[1]));
    const gable =
      ring.length === 4 && h <= 9.5 && lengths[0] * lengths[1] < 420;
    const long = gable && lengths[0] >= lengths[1] ? 0 : 1;
    const rise = gable ? Math.min(3.2, 0.3 * lengths[(long + 1) % 4]) : 0;

    const cx = ring.reduce((a, p) => a + p[0], 0) / ring.length,
      cz = ring.reduce((a, p) => a + p[1], 0) / ring.length;
    const eave = tileHeight(cx, cz) + Math.max(2.6, h - rise);
    const foot = -0.2 + Math.min(0, ...ring.map(([x, z]) => tileHeight(x, z)));
    const windows = h > 4;
    sides.forEach(([[x0, z0], [x1, z1]], i) => {
      const w = lengths[i];
      const out = [z1 - z0, 0, x0 - x1];
      const u1 = windows ? Math.max(1, Math.round(w / bay)) : 0.06,
        v0 = windows ? foot / storey : 0.94,
        v1 = windows ? eave / storey : 0.96;
      const A = [x0, foot, z0], B = [x1, foot, z1], C = [x1, eave, z1], D = [x0, eave, z0];
      tri(A, B, C, wall, out, [[0, v0], [u1, v0], [u1, v1]]);
      tri(A, C, D, wall, out, [[0, v0], [u1, v1], [0, v1]]);
      edges.push([x0, z0, x1, z1, 0.04, foot]);
    });
    if (gable) {
      const roof = roofTones[(r >>> 8) % roofTones.length];
      const at = (i) => ring[(i + 4) % 4];
      const mid = (i) => [(at(i)[0] + at(i + 1)[0]) / 2, (at(i)[1] + at(i + 1)[1]) / 2];
      const r0 = mid(long + 3), r1 = mid(long + 1);
      const R0 = [r0[0], eave + rise, r0[1]], R1 = [r1[0], eave + rise, r1[1]];
      const P = (i) => [at(i)[0], eave, at(i)[1]];
      const up = (p) => [p[0] - cx, 3, p[2] - cz];
      const s0 = [P(long), P(long + 1)], s1 = [P(long + 2), P(long + 3)];
      tri(s0[0], s0[1], R1, roof, up(mid2(s0)));
      tri(s0[0], R1, R0, roof, up(mid2(s0)));
      tri(s1[0], s1[1], R0, roof, up(mid2(s1)));
      tri(s1[0], R0, R1, roof, up(mid2(s1)));
      tri(P(long + 1), P(long + 2), R1, wall, [r1[0] - cx, 0, r1[1] - cz]);
      tri(P(long + 3), P(long), R0, wall, [r0[0] - cx, 0, r0[1] - cz]);
      return;
    }
    const roof = tall || ring.length > 8
      ? flatRoof[(r >>> 8) % flatRoof.length]
      : roofTones[(r >>> 8) % roofTones.length];
    const tris = T.ShapeUtils.triangulateShape(
      ring.map(([x, z]) => new T.Vector2(x, z)),
      [],
    );
    for (const [p, q, e] of tris)
      tri(...[ring[p], ring[q], ring[e]].map(([x, z]) => [x, eave, z]), roof, [0, 1, 0]);
  });
  if (!position.length) return { mesh: null, edges };
  const g = new T.BufferGeometry();
  g.setAttribute("position", new T.Float32BufferAttribute(position, 3));
  g.setAttribute("color", new T.Float32BufferAttribute(colour, 3));
  g.setAttribute("uv", new T.Float32BufferAttribute(uv, 2));
  g.computeVertexNormals();
  const mesh = new T.Mesh(g, materials().building);
  mesh.castShadow = mesh.receiveShadow = true;
  mesh.matrixAutoUpdate = false;
  return { mesh, edges };
}
const mid2 = ([a, b]) => [(a[0] + b[0]) / 2, a[1], (a[2] + b[2]) / 2];

const chartTones = ["#22342d", "#1d3028", "#2a3d33", "#3a4644", "#366778"];
function chart(data, origin, px) {
  const c = document.createElement("canvas");
  c.width = c.height = px;
  const g = c.getContext("2d");
  const k = px / tileSize;
  g.scale(k, k);
  g.translate(-origin[0], -origin[1]);
  const trace = (flat) => {
    g.beginPath();
    for (const [x, z] of unpack(flat, origin)) g.lineTo(x, z);
  };
  for (const [kind, ...flat] of data.a) {
    trace(flat);
    g.fillStyle = chartTones[kind];
    g.fill();
  }
  g.lineCap = g.lineJoin = "round";
  for (const [cls, ...flat] of [...data.r].sort((a, b) => b[0] - a[0])) {
    if (cls === 9) continue;
    trace(flat);
    g.lineWidth = Math.max(roadWidths[cls] * 0.81, 2 / k);
    g.strokeStyle = cls >= 6 ? "#3f4d49" : "#65716d";
    g.stroke();
  }
  g.fillStyle = "#5c6866";
  for (const [, ...flat] of data.b) {
    trace(flat);
    g.fill();
  }
  return c;
}

// Street trees along the verges and in woods and parks, kept off roads
// and out of buildings by a coarse occupancy grid of the tile.
const cell = 3,
  span = Math.ceil(tileSize / cell) + 2;
function trees(data, origin, seed, limit) {
  const busy = new Uint8Array(span * span);
  const at = (x, z) => {
    const i = Math.floor((x - origin[0]) / cell) + 1,
      j = Math.floor((z - origin[1]) / cell) + 1;
    return i < 0 || j < 0 || i >= span || j >= span ? -1 : i + j * span;
  };
  const mark = (x, z, r) => {
    for (let dx = -r; dx <= r; dx += cell)
      for (let dz = -r; dz <= r; dz += cell) {
        const k = at(x + dx, z + dz);
        if (k >= 0) busy[k] = 1;
      }
  };
  const lines = data.r.map(([cls, ...flat]) => [cls, unpack(flat, origin)]);
  for (const [cls, line] of lines)
    for (let i = 0; i < line.length - 1; i++) {
      const [x0, z0] = line[i],
        [x1, z1] = line[i + 1];
      const n = Math.ceil(Math.hypot(x1 - x0, z1 - z0) / 2);
      for (let k = 0; k <= n; k++)
        mark(x0 + ((x1 - x0) * k) / n, z0 + ((z1 - z0) * k) / n, roadWidths[cls] / 2 + 1.5);
    }
  for (const [, ...flat] of data.b) {
    const ring = unpack(flat, origin);
    const xs = ring.map((p) => p[0]),
      zs = ring.map((p) => p[1]);
    for (let x = Math.min(...xs) - 1.5; x <= Math.max(...xs) + 1.5; x += cell)
      for (let z = Math.min(...zs) - 1.5; z <= Math.max(...zs) + 1.5; z += cell) {
        const k = at(x, z);
        if (k >= 0) busy[k] = 1;
      }
  }
  let state = seed || 1;
  const random = () => ((state = Math.imul(state ^ (state >>> 15), 0x2c1b3c6d) + 0x6d2b79f5) >>> 0) / 4294967296;
  const spots = [];
  const plant = (x, z, size, wood = false) => {
    const k = at(x, z);
    if (k < 0 || busy[k] || spots.length >= limit) return;
    if (x >= 453 && x < 1024 && z > -559 && z < columbiaEnd) return;
    // The avenue has individual tree pits along the measured curbs.
    if (x > 642 && x < 1022 && z > 147 && z < 212) return;
    if (x > 675 && x < 785 && z >= 212 && z < 294) return;
    if (x >= 785 && x < 916 && z >= 212 && z < 278) return;
    if (streetHeight(x, z) !== undefined) return;
    if (inUptown(x, z)) return;
    if (parkArea(x, z) || seagramPlanting(x, z) || villagePlanting(x, z)) return;
    if (villageGrade(x, z) !== undefined) return;
    if (kingGrade(x, z) !== undefined) return;
    busy[k] = 1;
    spots.push([x, z, size, wood]);
  };
  for (const [cls, line] of lines) {
    if (cls < 2 || cls > 5) continue;
    for (let i = 0; i < line.length - 1; i++) {
      const [x0, z0] = line[i],
        [x1, z1] = line[i + 1];
      const d = Math.hypot(x1 - x0, z1 - z0);
      const nx = (z1 - z0) / d,
        nz = -(x1 - x0) / d;
      const off = roadWidths[cls] / 2 + 3.4;
      for (let t = random() * 6; t < d; t += 9 + random() * 7)
        for (const side of [1, -1]) {
          if (random() < 0.3) continue;
          const x = x0 + ((x1 - x0) * t) / d + nx * side * off,
            z = z0 + ((z1 - z0) * t) / d + nz * side * off;
          plant(x, z, 0.8 + random() * 0.5);
        }
    }
  }
  for (const [kind, ...flat] of data.a) {
    if (kind > 1) continue;
    const ring = unpack(flat, origin);
    const xs = ring.map((p) => p[0]),
      zs = ring.map((p) => p[1]);
    const [ax, az, bx, bz] = [Math.min(...xs), Math.min(...zs), Math.max(...xs), Math.max(...zs)];
    const count = ((bx - ax) * (bz - az)) / (kind === 1 ? 45 : 700);
    for (let n = 0; n < count; n++) {
      const x = ax + random() * (bx - ax),
        z = az + random() * (bz - az);
      let inside = false;
      for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
        const [xi, zi] = ring[i],
          [xj, zj] = ring[j];
        if (zi > z !== zj > z && x < ((xj - xi) * (z - zi)) / (zj - zi) + xi) inside = !inside;
      }
      if (inside) plant(x, z, 0.9 + random() * 0.6, true);
    }
  }
  // Street trees are maples and birches. Woods and parks add spruce.
  const groups = new Map();
  const up = new T.Vector3(0, 1, 0),
    q = new T.Quaternion(),
    v = new T.Vector3();
  for (const [x, z, size, wood] of spots) {
    const pick = random();
    const species = pick < (wood ? 0.4 : 0.6) ? 0 : pick < (wood ? 0.6 : 1) ? 1 : 2;
    const key = Math.floor(x / 100) + "," + Math.floor(z / 100) + "," + species;
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(
      new T.Matrix4().compose(
        v.set(x, tileHeight(x, z), z),
        q.setFromAxisAngle(up, random() * Math.PI * 2),
        new T.Vector3().setScalar(size * 0.72),
      ),
    );
  }
  return { groups, spots };
}

const VillageSheet = villageSheet(Sheet);
function build(key, raw, limit, models) {
  let data = universityTile(key, raw);
  data = westmountTile(key, data);
  data = lakeTile(key, data);
  data = villageTile(key, data);
  data = kingTile(key, data);
  data = uptownTile(key, data);
  data = townSquareTile(key, data);
  const Surface = /^-[34]_-[23]$/.test(key)
    ? VillageSheet
    : /^[12]_(0|-1|-2)$/.test(key)
      ? UniversitySheet
      : Sheet;
  const origin = key.split("_").map((n) => +n * tileSize);
  const seed = hash(origin[0] * 31 + origin[1]);
  const mats = materials();
  const group = new T.Group();
  group.name = "City " + key;
  const areas = mats.areas.map((m) => new Surface(m.userData.scale ?? 2.5));
  for (const [kind, ...flat] of data.a) areas[kind].polygon(unpack(flat, origin), 0.004 + kind * 0.002);
  areas.forEach((sheet, i) => {
    const m = sheet.mesh(mats.areas[i]);
    if (m) group.add(m);
  });
  const road = new Surface(textures.road.userData.scale),
    path = new Surface(textures.path.userData.scale),
    rail = new Surface(textures.ballast.userData.scale);
  for (const [cls, ...flat] of data.r) {
    const line = unpack(flat, origin);
    const sheet = cls === 9 ? rail : cls >= 6 ? path : road;
    sheet.ribbon(line, roadWidths[cls] / 2, cls >= 6 ? 0.016 : 0.022);
  }
  for (const [sheet, mat] of [
    [rail, mats.rail],
    [path, mats.path],
    [road, mats.road],
  ]) {
    const m = sheet.mesh(mat);
    if (m) group.add(m);
  }
  const { mesh, edges } = blocks(data.b, origin, seed);
  if (mesh) group.add(mesh);
  const grove = trees(data, origin, seed, models ? limit : 0);
  const host = { details: [] };
  for (const batch of models ? treeBatches(grove.groups, models) : []) {
    group.add(batch);
    distanceBatches(host, batch, "tree");
  }
  for (const [x, z, size] of grove.spots) edges.push([x, z, x, z, 0.16 * size]);
  return { group, edges, details: host.details };
}

// The grass beyond the campus ground, which ends at 1400 m.
function outskirts() {
  const [x0, z0, x1, z1] = cityExtent.map((v, i) => v + (i < 2 ? -900 : 900));
  const shape = new T.Shape([
    new T.Vector2(x0, z0),
    new T.Vector2(x1, z0),
    new T.Vector2(x1, z1),
    new T.Vector2(x0, z1),
  ]);
  shape.holes.push(
    new T.Path([
      new T.Vector2(-1400, -1400),
      new T.Vector2(-1400, -1000),
      new T.Vector2(-1600, -1000),
      new T.Vector2(-1600, -400),
      new T.Vector2(-1400, -400),
      new T.Vector2(-1400, 1400),
      new T.Vector2(1400, 1400),
      new T.Vector2(1400, -1400),
    ]),
  );
  const g = new T.ShapeGeometry(shape);
  g.rotateX(Math.PI / 2);
  const p = g.attributes.position,
    uv = g.attributes.uv,
    scale = textures.grass.userData.scale;
  for (let i = 0; i < p.count; i++) {
    p.setY(i, -0.018);
    uv.setXY(i, p.getX(i) / scale, p.getZ(i) / scale);
  }
  g.computeVertexNormals();
  if (g.attributes.normal.getY(0) < 0) g.index.array.reverse();
  g.computeVertexNormals();
  const m = new T.Mesh(g, textures.grass);
  m.receiveShadow = true;
  m.name = "City outskirts";
  return m;
}

export function city(scene, walls, { mobile = false, trees: models } = {}) {
  const root = new T.Group();
  root.name = "City";
  scene.add(root);
  root.add(outskirts());
  const tiles = new Map();
  let known = null,
    version = "",
    last = null;
  const ready = fetch(asset("/city/index.json"))
    .then((r) => r.json())
    .then((index) => {
      version = index.v;
      known = new Set(index.tiles);
    })
    .catch(() => (known = new Set()));
  const scale = mobile ? 0.8 : 1;
  // Fetch freely, but build at most one tile a frame so walking into a
  // new district does not stall the game.
  const waiting = [];
  async function load(key) {
    const tile = { key, group: null, edges: [], dropped: false };
    tiles.set(key, tile);
    try {
      const data = await (
        await fetch(`/city/t/${key}.json?v=${version}`)
      ).json();
      if (!tile.dropped) waiting.push([tile, data]);
    } catch {
      tiles.delete(key);
    }
  }
  function settle([tile, raw]) {
    const data = parkTile(tile.key, raw);
    const { group, edges, details } = build(
      tile.key,
      data,
      mobile ? 400 : 1400,
      models,
    );
    tile.group = group;
    tile.details = details;
    tile.origin = tile.key.split("_").map((n) => +n * tileSize);
    tile.chart = chart(data, tile.origin, mobile ? 256 : 512);
    root.add(group);
    tile.edges = edges.map(([x0, z0, x1, z1, r = 0.04, foot = -0.2]) =>
      walls.between(foot, 300).add([x0, z0], [x1, z1], r),
    );
  }
  function drop(tile) {
    tile.dropped = true;
    tiles.delete(tile.key);
    for (const edge of tile.edges) walls.remove(edge);
    if (!tile.group) return;
    tile.group.removeFromParent();
    tile.group.traverse((o) => {
      if (o.isInstancedMesh) o.dispose();
      else o.geometry?.dispose();
    });
  }
  function update(x, z) {
    for (let i = waiting.length - 1; i >= 0; i--)
      if (waiting[i][0].dropped) waiting.splice(i, 1);
    if (waiting.length) {
      const near = (t) => {
        const [i, j] = t.key.split("_").map(Number);
        return Math.hypot((i + 0.5) * tileSize - x, (j + 0.5) * tileSize - z);
      };
      waiting.sort((a, b) => near(b[0]) - near(a[0]));
      settle(waiting.pop());
    }
    if (!known || (last && Math.hypot(x - last[0], z - last[1]) < 40)) return;
    last = [x, z];
    const gap = (i, j) =>
      Math.hypot(
        Math.max(0, i * tileSize - x, x - (i + 1) * tileSize),
        Math.max(0, j * tileSize - z, z - (j + 1) * tileSize),
      );
    const r = Math.ceil((reach.load * scale) / tileSize) + 1,
      ci = Math.floor(x / tileSize),
      cj = Math.floor(z / tileSize);
    for (let i = ci - r; i <= ci + r; i++)
      for (let j = cj - r; j <= cj + r; j++) {
        const key = i + "_" + j;
        if (known.has(key) && !tiles.has(key) && gap(i, j) < reach.load * scale)
          load(key);
      }
    for (const tile of [...tiles.values()]) {
      const [i, j] = tile.key.split("_").map(Number);
      if (gap(i, j) > reach.drop * scale) drop(tile);
    }
  }
  // The map can look across town without creating distant meshes, trees,
  // and collision bodies. Keep the 3D stream centred on the player.
  async function chartAt(key) {
    await ready;
    if (!known.has(key)) return;
    const tile = tiles.get(key);
    if (tile?.chart) return tile.chart;
    const raw = await (await fetch(`/city/t/${key}.json?v=${version}`)).json();
    const origin = key.split("_").map((n) => +n * tileSize);
    return chart(parkTile(key, raw), origin, mobile ? 256 : 512);
  }
  function detail(pos, phone) {
    for (const tile of tiles.values())
      for (const select of tile.details ?? []) select(pos, phone);
  }
  return { root, update, tiles, chartAt, detail };
}
