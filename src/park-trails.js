import { parkTrails, retiredStrips } from "./park-trail-network.js";

const pavement = ["trail", "asphalt", "path", "walk", "gravel"];
const size = 24;
const cell = (x, z) => Math.floor(x / size) * 128 + Math.floor(z / size);
const tolerance = 7;

// Bin the corridors once, including the small registration allowance for
// paths under tree cover. A single point is a plaza with the given diameter.
function indexTrails() {
  const index = new Map();
  function add([kind, width, line], retired) {
    for (let i = 1; i < Math.max(2, line.length); i++) {
      const [x, z] = line[i - 1], [u, v] = line[i] ?? line[0];
      const dx = u - x, dz = v - z, radius = width / 2;
      const segment = {
        retired, kind, x, z, dx, dz, radius,
        length2: dx * dx + dz * dz || 1,
      };
      const pad = radius + tolerance;
      const right = Math.max(x, u) + pad + size;
      const bottom = Math.max(z, v) + pad + size;
      for (let a = Math.min(x, u) - pad; a < right; a += size)
        for (let b = Math.min(z, v) - pad; b < bottom; b += size) {
          const key = cell(a, b);
          if (!index.has(key)) index.set(key, []);
          index.get(key).push(segment);
        }
    }
  }
  for (const line of parkTrails) add(line, false);
  for (const line of retiredStrips) add(line, true);
  return index;
}

function surface(kind, x, z, segments) {
  let nearest, gap = Infinity, remove = false, spine = Infinity;
  for (const s of segments ?? []) {
    const a = x - s.x, b = z - s.z;
    const t = Math.max(0, Math.min(1, (a * s.dx + b * s.dz) / s.length2));
    const offset = Math.hypot(a - s.dx * t, b - s.dz * t) - s.radius;
    if (s.retired) {
      if (s.kind === kind && offset <= 0) remove = true;
    } else {
      if (s.kind === "trail") spine = Math.min(spine, offset);
      if (offset < gap) {
        gap = offset;
        nearest = s.kind;
      }
    }
  }

  // The Victorian Gardens spokes share the sand label with play areas.
  if (kind === "sand")
    return nearest === "gravel" && gap < 1.5 ? "gravel" : kind;

  // Some surveyed faces span both lanes at Diamond 3 and the south
  // landing. Leave the broad Perimeter driveway crossing in road asphalt.
  const shared = (z > 695 && z < 735) || (z > 1046 && z < 1060);
  if (spine < (shared ? 2.45 : 0.38) && (kind !== "road" || z < 1100))
    return "trail";
  if (remove) return "grass";
  if (kind === "trail") {
    if (gap > tolerance) return "grass";
    return nearest === "trail" ? "asphalt" : nearest;
  }
  if (kind === "path" && nearest === "asphalt" && gap < 0.6) return nearest;
  return kind;
}

// Each directed half-edge identifies its face. Missing reverse edges are
// open seams, so we cannot infer enclosure from their neighbours alone.
function mergePatches(points, rows, source) {
  const count = points.length;
  const edges = new Map();
  for (const kind of [...pavement, "grass"]) {
    const row = rows[kind];
    for (let i = 0; i < row.length; i += 3) {
      const value = kind === source ? i : kind;
      for (let j = 0; j < 3; j++)
        edges.set(row[i + j] * count + row[i + ((j + 1) % 3)], value);
    }
  }

  const row = rows[source], visited = new Uint8Array(row.length / 3);
  rows[source] = [];
  for (let i = 0; i < row.length; i += 3) {
    if (visited[i / 3]) continue;
    const patch = [i], border = new Map();
    visited[i / 3] = 1;
    let area = 0, perimeter = 0;
    for (const start of patch) {
      const [x, z] = points[row[start]];
      const [u, v] = points[row[start + 1]];
      const [a, b] = points[row[start + 2]];
      area += ((u - x) * (b - z) - (v - z) * (a - x)) / 2;
      for (let j = 0; j < 3; j++) {
        const p = row[start + j], q = row[start + ((j + 1) % 3)];
        const other = edges.get(q * count + p);
        if (typeof other === "number") {
          if (!visited[other / 3]) {
            visited[other / 3] = 1;
            patch.push(other);
          }
        } else {
          const length = Math.hypot(
            points[p][0] - points[q][0], points[p][1] - points[q][1],
          );
          perimeter += length;
          border.set(other, (border.get(other) || 0) + length);
        }
      }
    }

    let kind = source;
    if (source === "trail") {
      // Tiny disconnected corners of the adjoining pedestrian lane.
      if (area < 3) kind = "asphalt";
    } else if (area < 12 && !border.has(undefined)) {
      for (const [k, length] of border)
        if (length > (border.get(kind) || 0)) kind = k;
    } else if (
      border.has("trail") && border.has("asphalt") &&
      area < 120 && 2 * area < 1.65 * perimeter
    ) {
      // The long median can have seams along both sides. Its effective
      // width is twice its area divided by its perimeter.
      kind = "asphalt";
    }
    for (const j of patch) rows[kind].push(row[j], row[j + 1], row[j + 2]);
  }
}

export function classifyParkTrails(points, faces) {
  const index = indexTrails();
  const kinds = [...pavement, "road", "sand", "grass"];
  const rows = Object.fromEntries(kinds.map((k) => [k, []]));
  for (const kind of kinds) {
    const row = faces[kind];
    if (!row) continue;
    for (let j = 0; j < row.length; j += 3) {
      const i = row[j], k = row[j + 1], m = row[j + 2];
      const x = (points[i][0] + points[k][0] + points[m][0]) / 3;
      const z = (points[i][1] + points[k][1] + points[m][1]) / 3;
      const target = kind === "grass" || kind === "walk"
        ? kind
        : surface(kind, x, z, index.get(cell(x, z)));
      rows[target].push(i, k, m);
    }
  }
  mergePatches(points, rows, "grass");
  mergePatches(points, rows, "trail");
  for (const kind of kinds) faces[kind] = new Uint16Array(rows[kind]);
}
