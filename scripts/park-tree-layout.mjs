// Offline planting plan. Pass a local osm.xml to refresh the projected snapshot.
// OSM © OpenStreetMap contributors (ODbL). The original survey combines City
// of Waterloo inventory positions and CanElevation peaks. See docs/waterloo-park.md.
import { readFileSync, writeFileSync } from "node:fs";
import { pathToFileURL } from "node:url";
import land from "../src/park-land.json" with { type: "json" };
import { boardwalks, boardwalkWidth } from "../src/park-grade.js";
import { classifyParkTrails } from "../src/park-trails.js";
import { parkWalls } from "../src/park-walls.js";
import survey from "./park-tree-survey.json" with { type: "json" };

const snapshot = new URL("./park-tree-osm.json", import.meta.url);
const output = new URL("../src/park-tree-layout.json", import.meta.url);
const round = (v) => Math.round(v * 100) / 100;
const distance = ([x, z], [u, v]) => Math.hypot(x - u, z - v);
const length = (line) => line.reduce((s, p, i) => i ? s + distance(p, line[i - 1]) : s, 0);

function bounds(points) {
  const xs = points.map(([x]) => x), zs = points.map(([, z]) => z);
  return [Math.min(...xs), Math.min(...zs), Math.max(...xs), Math.max(...zs)];
}

// Only ways with a planting role are kept. No user or edit history in the snapshot.
function projectOSM(xml) {
  const nodes = new Map(), map = {};
  for (const [, id, lat, lon] of xml.matchAll(/<node id="(\d+)"[^>]*lat="([^"]+)" lon="([^"]+)"/g)) {
    const e = (+lon + 80.544) * 80930, n = (+lat - 43.471) * 111120;
    nodes.set(id, [round((2 * e + n) / Math.sqrt(5)), round((e - 2 * n) / Math.sqrt(5))]);
  }
  // The west creek woodlot is the outer ring of a relation with a wetland hole.
  const wood = new Set();
  for (const [relation] of xml.matchAll(/<relation [^>]*>[\s\S]*?<\/relation>/g))
    if (relation.includes('k="natural" v="wood"'))
      for (const [, id] of relation.matchAll(/<member type="way" ref="(\d+)" role="outer"/g)) wood.add(id);

  for (const [, id, body] of xml.matchAll(/<way id="(\d+)"[^>]*>([\s\S]*?)<\/way>/g)) {
    const t = Object.fromEntries(Array.from(body.matchAll(/<tag k="([^"]+)" v="([^"]+)"/g), m => m.slice(1)));
    const line = Array.from(body.matchAll(/<nd ref="(\d+)"/g), m => nodes.get(m[1]));
    const [x, z, u, v] = bounds(line);
    // Discard outlying blocks. Include the original stadium frontage north
    // of the park as well as the sloping south boundary along the railway.
    if (x > 1128 || u < -130 || z > 1325 || v < 380 || (v < 540 && u < 590) ||
        z > Math.max(1008, 0.93 * u + 457)) continue;
    let kind;
    if (t.leisure === "park" && t.name === "Waterloo Park") kind = "park";
    else if (t.natural === "wood" || t.landuse === "forest" || wood.has(id)) kind = "woods";
    else if (["water", "wetland", "sand"].includes(t.natural)) kind = t.natural;
    else if (["pitch", "playground", "garden"].includes(t.leisure)) kind = t.leisure;
    else if (t.building) kind = "building";
    else if (t.amenity === "parking") kind = "parking";
    else if (["rail", "light_rail"].includes(t.railway)) kind = "rail";
    else if (t.waterway === "stream") kind = "creek";
    else if (["footway", "cycleway", "path", "steps", "pedestrian"].includes(t.highway)) {
      if (t.name?.startsWith("Laurel Trail") || t.name === "Central Promenade Trail") kind = "laurel";
      else if (length(line) > 65 && t.footway !== "sidewalk" && t.surface !== "wood" &&
        (t.bicycle || t.highway !== "footway" || length(line) > 200)) kind = "main";
      else kind = "paths";
    } else if (t.highway) kind = t.highway === "service" ? "drive" : "road";
    if (kind) (map[kind] ??= []).push(line);
  }
  if (!map.park || !map.laurel || !map.water || !map.playground) throw Error("Incomplete Waterloo Park OSM extract");
  return map;
}

export function readMap() {
  return JSON.parse(readFileSync(snapshot, "utf8"));
}

export function inside([x, z], polygon) {
  let hit = false;
  for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
    const [a, b] = polygon[j], [u, v] = polygon[i];
    if ((b > z) !== (v > z) && x < a + (z - b) * (u - a) / (v - b)) hit = !hit;
  }
  return hit;
}

function segmentDistance([x, z], [a, b], [u, v]) {
  const dx = u - a, dz = v - b;
  const t = Math.min(1, Math.max(0, ((x - a) * dx + (z - b) * dz) / (dx * dx + dz * dz || 1)));
  return Math.hypot(x - a - t * dx, z - b - t * dz);
}

export function clearance(p, line) {
  let d = Infinity;
  for (let i = 1; i < line.length; i++) d = Math.min(d, segmentDistance(p, line[i - 1], line[i]));
  return d;
}

// Buffer the actual material triangles. A centreline alone misses wide
// walks, parking bays, rounded intersections and the realigned promenade.
function unpack(data) {
  const result = [];
  for (let i = 0; i < data.length; i++) result.push(data[i] + (result[i - 3] ?? 0));
  return result;
}

export function terrainFaces(terrain = land) {
  const data = unpack(terrain.points), points = [], indexed = {};
  for (let i = 0; i < data.length; i += 3) points.push([data[i] / 100, data[i + 1] / 100]);
  for (const [kind, indices] of Object.entries(terrain.faces))
    indexed[kind] = unpack(indices);
  // The trail network recolours faces at draw time. Plant against that
  // paint, not the raw survey tags, or stems land on the new asphalt.
  classifyParkTrails(points, indexed);
  const faces = {};
  for (const [kind, ids] of Object.entries(indexed)) {
    faces[kind] = [];
    for (let i = 0; i < ids.length; i += 3)
      faces[kind].push([points[ids[i]], points[ids[i + 1]], points[ids[i + 2]], points[ids[i]]]);
  }
  return faces;
}

// Small spatial buckets keep exact segment and polygon checks cheap.
export function siteIndex(map, terrain) {
  const cells = new Map(), cell = (x) => Math.floor(x / 20);
  function add(points, margin, path = false) {
    const [x, z, u, v] = bounds(points);
    const feature = { points, margin, path };
    for (let i = cell(x - margin); i <= cell(u + margin); i++)
      for (let j = cell(z - margin); j <= cell(v + margin); j++) {
        const key = i + "," + j;
        if (!cells.has(key)) cells.set(key, []);
        cells.get(key).push(feature);
      }
  }
  for (const [kind, faces] of Object.entries(terrainFaces(terrain))) {
    if (kind === "grass") continue;
    const margin = { water: 5, field: 4, diamond: 4, court: 4, sand: 4, marsh: 1 }[kind] ?? 2.7;
    for (const triangle of faces)
      add(triangle, margin, ["path", "walk", "trail", "asphalt", "gravel", "road"].includes(kind));
  }
  // The deck sits over the lake. A grass-tagged stem beside a piling
  // still reads as a bush in the water.
  for (const line of boardwalks)
    for (let i = 1; i < line.length; i++)
      add([line[i - 1], line[i]], boardwalkWidth + 1.4);
  for (const [kind, margin] of Object.entries({
    laurel: 4, main: 4, paths: 4, drive: 5, road: 8, rail: 5, creek: 5,
    water: 5, wetland: 1, sand: 4, pitch: 4, playground: 4, garden: 2, building: 4, parking: 3,
  })) {
    for (const line of map[kind] ?? []) {
      if (distance(line[0], line.at(-1)) === 0) add(line, margin);
      else for (let i = 1; i < line.length; i++) add([line[i - 1], line[i]], margin);
    }
  }
  for (const [, , radius, , chains] of parkWalls)
    for (const chain of chains)
      for (let i = 2; i < chain.length; i += 2)
        add([chain.slice(i - 2, i), chain.slice(i, i + 2)], radius + 2.5);

  function matches(p, pathOnly = false) {
    return cells.get(cell(p[0]) + "," + cell(p[1]))?.some(({ points, margin, path }) =>
      (!pathOnly || path) && ((points.length > 2 && inside(p, points)) || clearance(p, points) < margin));
  }
  const legal = p => inside(p, terrain.core) && inside(p, map.park[0]) && !reserved(p) && !matches(p);
  return { legal, blocked: matches, onWalk: p => matches(p, true) };
}

// Gathering spaces and structures that share the grass material. Ellipses
// leave irregular edges for planting around the open centres.
const clearings = [
  [222, 730, 33, 39], [239, 797, 29, 20], // bandshell and central lawn
  [274, 832, 31, 17], [165, 877, 15, 12], // Hilltop and west gazebo
  [852, 777, 22, 38], [805, 858, 19, 14], [755, 901, 18, 12], // picnic lawns
  [898, 970, 69, 31], [802, 979, 35, 17], // fountain, sand and terrace
  [1024, 918, 27, 16], // festival lawn east of the gardens
];
function reserved([x, z]) {
  return clearings.some(([a, b, w, h]) => ((x - a) / w) ** 2 + ((z - b) / h) ** 2 <= 1) ||
    (x > 724 && x < 770 && z > 832 && z < 889) || // Eby play decks
    (x > 415 && x < 524 && z > 888 && z < 973) || // harvest tables, splash pad and skate plaza
    (x > 362 && x < 409 && z > 827 && z < 902) || // service yard
    (x > 928 && x < 968 && z > 949 && z < 986) || // east playground ramp
    (x > 830 && x < 961 && z > 1106 && z < 1195); // Perimeter Institute
}

// Walk the polyline continuously, carrying the unused stride across bends.
function sample(line, random, visit) {
  let next = 6 + 6 * random();
  for (let i = 1; i < line.length; i++) {
    const [x, z] = line[i - 1], [u, v] = line[i];
    const d = distance(line[i - 1], line[i]);
    const dx = (u - x) / d, dz = (v - z) / d;
    for (; next < d; next += 10.5 + 3 * random())
      visit(x + dx * next, z + dz * next, -dz, dx);
    next -= d;
  }
}

export function buildLayout(map = readMap(), terrain = land) {
  let seed = 7249;
  const random = () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296);
  const { legal, blocked, onWalk } = siteIndex(map, terrain);
  const rows = [], shade = [], groves = [], frontage = [], shrubs = [], trees = [];
  const near = (p, list, d) => list.some(([x, z]) => (x - p[0]) ** 2 + (z - p[1]) ** 2 < d * d);
  const wood = (p) => map.woods.some(loop => inside(p, loop));
  const byPlay = (p) => map.playground.some(line => clearance(p, line) < 30);
  const byLake = (p) => p[0] > 600 && map.water.some(line => clearance(p, line) < 40);
  function plant(group, tree, spacing = 8) {
    if (trees.length >= 1150 || near(tree, trees, spacing) || !legal(tree)) return false;
    trees.push(tree);
    group.push(tree);
    return true;
  }

  // Seagram and the stadium have their own ground outside park-land. Keep
  // their authored frontage only, still checking OSM and the model walls.
  for (const tree of survey) {
    if (tree[1] < 650 && !inside(tree, terrain.boundary) && !blocked(tree) && !near(tree, trees, 8)) {
      trees.push(tree);
      frontage.push(tree);
    }
  }

  // Stagger the two sides. A skipped station at a junction is a real gap.
  function rowAlong(line, laurel) {
    for (const side of [-1, 1]) {
      sample(line, random, (x, z, nx, nz) => {
        if (!onWalk([x, z]) || (!laurel && (byLake([x, z]) || byPlay([x, z])))) return;
        const offset = 6.7 + (random() - 0.5) * 1.6;
        const size = round(0.72 + random() * 0.34);
        for (const d of [offset, offset + 1.8, offset + 3.6]) {
          const p = [round(x + side * nx * d), round(z + side * nz * d)];
          if (plant(rows, [...p, 0, size], 9)) break;
        }
      });
    }
  }

  for (const line of map.laurel) rowAlong(line, true);
  for (const line of map.main) rowAlong(line, false);

  // Keep the larger crowns first where old inventory and canopy peaks overlap.
  const originals = [...survey].sort((a, b) => b[3] - a[3]);
  for (const tree of originals) {
    if (byLake(tree) || byPlay(tree)) plant(shade, tree);
    else if (wood(tree)) plant(groves, tree);
  }

  function scatter([x, z], radius) {
    const angle = random() * Math.PI * 2, r = radius * Math.sqrt(random());
    return [round(x + r * Math.cos(angle)), round(z + r * Math.sin(angle))];
  }
  function cluster(group, center, radius, count, accepts = () => true) {
    for (let i = 0; i < 30 && count > 0; i++) {
      const p = scatter(center, radius);
      if (accepts(p) && plant(group, [...p, 0, round(0.71 + 0.42 * random())], 9)) count--;
    }
  }
  // Small patches of shade with views between them, away from the waterline.
  for (const line of [...map.water, ...map.playground]) {
    const lake = map.water.includes(line);
    sample(line, random, (x, z) => {
      if (!lake || random() < 0.42) cluster(shade, [x, z], lake ? 30 : 28, 5, lake ? byLake : byPlay);
    });
  }
  for (const tree of originals) {
    if (!wood(tree) && !byLake(tree) && !byPlay(tree)) plant(groves, tree, 9);
  }

  // Break up the long grass expanses. Favour gaps at the edges of the
  // creek woods and east grove, retaining pockets of connected open grass.
  const centers = [];
  for (let i = 0; i < 5000 && trees.length < 1070; i++) {
    const p = [round(random() * 1220 - 110), round(555 + random() * 440)];
    if (!legal(p) || near(p, trees, 11) || near(p, centers, 28)) continue;
    if (!wood(p) && random() > 0.34) continue;
    // A 105 m phone window already full of crowns. Another cluster here
    // pushes that neighbourhood over the mobile triangle budget.
    let nearby = 0;
    for (const [u, v] of trees)
      if ((p[0] - u) ** 2 + (p[1] - v) ** 2 <= 105 * 105) nearby++;
    if (nearby >= 118) continue;
    centers.push(p);
    cluster(groves, p, 19, 4 + Math.floor(5 * random()));
  }

  // Only narrow pockets of real grass remain around the west water play
  // plaza. Tuck shade outside its two approaches, keeping the tables clear.
  for (const p of [[402, 922], [509, 874]]) cluster(shade, p, 13, 3, byPlay);

  // Frame the open lawns first, then work back into shade and woodland.
  // Three overlapping hazels per clump, with the same exclusions as trunks.
  const edges = [[181, 729], [273, 767], [221, 827], [122, 873], [396, 925],
    [514, 876], [728, 794], [896, 758], [940, 897], [1062, 925]];
  function clump(p, spread, separation) {
    for (let i = 0; i < 12; i++) {
      const a = scatter(p, spread), b = scatter(a, 2.7), c = scatter(a, 2.7);
      if (Math.min(distance(a, b), distance(a, c), distance(b, c)) < 1.35) continue;
      if (![a, b, c].every(q => legal(q) && !near(q, trees, 3) && !near(q, shrubs, separation))) continue;
      for (const q of [a, b, c]) shrubs.push([...q, round(random() * 6.28), round(0.78 + 0.47 * random())]);
      return true;
    }
    return false;
  }
  for (const p of [...edges, ...shade.filter((_, i) => i % 10 === 0), ...centers]) {
    if (shrubs.length >= 90) break;
    clump(p, 18, 15);
  }

  // Find the biggest remaining holes on plantable grass. Sample a jittered
  // grid, then rank by distance so a long strip cannot consume the budget.
  const gaps = [];
  const [left, top, right, bottom] = bounds(terrain.core);
  for (let x = left; x < right; x += 6) {
    for (let z = top; z < bottom; z += 6) {
      const p = [round(x + 6 * random()), round(z + 6 * random())];
      if (!legal(p)) continue;
      let radiusSq = Infinity;
      for (const [u, v] of trees)
        radiusSq = Math.min(radiusSq, (p[0] - u) ** 2 + (p[1] - v) ** 2);
      if (radiusSq >= 25) gaps.push({ p, radius: Math.sqrt(radiusSq) });
    }
  }
  gaps.sort((a, b) => b.radius - a.radius);

  // Reserve the remaining canopy budget for small groups with room on
  // every side. The original rows and clearings stay in place.
  const offsets = [[5, 0], [-5, 0], [0, 5], [0, -5]];
  const added = [];
  for (const { p, radius } of gaps) {
    if (added.length >= 4 || radius < 19) break;
    if (near(p, added, 40) || offsets.some(([dx, dz]) => !legal([p[0] + dx, p[1] + dz]))) continue;
    added.push(p);
    cluster(groves, p, 14, 3, q => !near(q, shrubs, 3));
  }

  // Fill the remaining gaps first. Keep part of the brush budget for the
  // path margins, where the rows already provide plenty of canopy.
  const maxShrubs = 375 * 3;
  for (const { p, radius } of gaps) {
    if (radius < 14 || shrubs.length >= 220 * 3) break;
    if (!near(p, trees, 14) && !near(p, shrubs, 14)) clump(p, 3, 11);
  }
  // Stagger low patches between trunks along the main trail, leaving
  // crossings open. Avoid a continuous hedge on either side.
  const trailLimit = Math.min(maxShrubs, shrubs.length + 24 * 3);
  for (const line of map.laurel) {
    sample(line, random, (x, z, nx, nz) => {
      if (shrubs.length >= trailLimit || !onWalk([x, z])) return;
      const d = random() < 0.5 ? -7 : 7;
      clump([x + d * nx, z + d * nz], 3, 9);
    });
  }

  // Broken drifts beside rendered walks and along woodland boundaries.
  for (const { p } of gaps) {
    if (shrubs.length >= maxShrubs) break;
    if (near(p, shrubs, 10)) continue;
    const edge = offsets.some(([dx, dz]) => onWalk([p[0] + dx, p[1] + dz])) ||
      map.woods.some(loop => clearance(p, loop) < 7);
    if (edge && clump(p, 2, 8) && shrubs.length < maxShrubs && random() < 0.55)
      clump(p, 10, 4);
  }
  return { rows, groves, shade, frontage, shrubs };
}

function writeGroups(path, groups) {
  const lines = Object.entries(groups).map(([name, rows]) =>
    '  "' + name + '": [\n' + rows.map(r => "    " + JSON.stringify(r)).join(",\n") + "\n  ]");
  writeFileSync(path, "{\n" + lines.join(",\n") + "\n}\n");
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  if (process.argv[2]) writeGroups(snapshot, projectOSM(readFileSync(process.argv[2], "utf8")));
  const layout = buildLayout();
  writeGroups(output, layout);
  console.log(Object.fromEntries(Object.entries(layout).map(([k, v]) => [k, v.length])));
}
