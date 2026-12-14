import inventory from "./park-tree-inventory.json" with { type: "json" };

// These are rendering palettes, not additional surveyed trees. Species not
// represented by a dedicated crown use an explicitly approximate relative.
// source indexes the existing maple, birch, spruce and willow GLBs.
export const parkTreeCellSize = 140;

// Multipliers in linear RGB on the summer textures, before instance variation.
// Warmth and coolness are baked into the existing crown vertex colours.
// prettier-ignore
export const parkTreeSpecies = {
  "sugar-maple": { genus: "maple", source: 0, width: 1, height: 0.94, taper: 0.24, lobes: 0.1, warmth: 0.18, tint: [0.91, 1.02, 0.9] },
  "red-maple": { genus: "maple", source: 0, width: 0.91, height: 0.96, taper: 0.32, lobes: 0.12, warmth: 0.1, tint: [0.86, 0.86, 0.84] },
  "norway-maple": { genus: "maple", source: 0, width: 1, height: 0.85, taper: 0.2, lobes: 0.08, warmth: 0.09, tint: [0.81, 0.88, 0.87] },
  "silver-maple": { genus: "maple", source: 0, width: 0.97, height: 1.02, taper: 0.27, lobes: 0.16, warmth: 0.12, tint: [0.92, 1.04, 1.02] },
  "red-oak": { genus: "oak", source: 0, width: 1, height: 0.81, taper: 0.17, lobes: 0.17, tint: [0.83, 0.94, 0.87] },
  "bur-oak": { genus: "oak", source: 0, width: 1, height: 0.72, taper: 0.12, lobes: 0.21, tint: [0.94, 0.96, 0.82] },
  "honey-locust": { genus: "honey-locust", source: 1, width: 1, height: 0.87, taper: 0.04, lobes: 0.15, tint: [1.04, 1.06, 0.84] },
  linden: { genus: "basswood", source: 0, width: 0.85, height: 0.98, taper: 0.44, lobes: 0.08, warmth: 0.21, tint: [0.96, 1.04, 0.86] },
  willow: { genus: "mixed", source: 3, width: 0.93, height: 0.94, lobes: 0.07, tint: [1.07, 1.05, 0.86] },
  "white-spruce": { genus: "spruce", source: 2, width: 0.76, height: 0.91, lobes: 0.05, coolness: 0.43, tint: [0.81, 0.97, 1.07] },
  "norway-spruce": { genus: "spruce", source: 2, width: 0.89, height: 1, lobes: 0.04, tint: [0.8, 0.87, 0.91] },
  "white-pine": { genus: "pine", source: 2, width: 1, height: 0.96, lobes: 0.16, lift: 9.6, boughDepth: 0.52, coolness: 0.26, tint: [0.83, 0.97, 1.03] },
  "austrian-pine": { genus: "pine", source: 2, width: 0.96, height: 0.8, lobes: 0.12, lift: 7.6, boughDepth: 0.65, tint: [0.81, 0.86, 0.86] },
  birch: { genus: "birch", source: 1, width: 0.89, height: 1, taper: 0.1, lobes: 0.07, tint: [0.96, 1.05, 0.95] },
  elm: { genus: "elm", source: 0, width: 1, height: 1.02, taper: 0.08, vase: true, lobes: 0.09, tint: [0.86, 0.98, 0.92] },
  cedar: { genus: "cedar", source: 2, width: 0.24, column: true, height: 0.82, lobes: 0.06, tint: [0.88, 0.92, 0.81] },
  "london-plane": { genus: "london-plane", source: 0, width: 1, height: 0.88, taper: 0.14, lobes: 0.12, tint: [0.99, 1.06, 0.97] },
  crabapple: { genus: "crabapple", source: 0, width: 0.52, height: 0.43, taper: 0.27, lobes: 0.09, tint: [0.92, 0.91, 0.83] },
  ginkgo: { genus: "ginkgo", source: 0, width: 0.58, height: 1.04, taper: 0.2, lobes: 0.05, tint: [1.06, 1.07, 0.82] },
  ash: { genus: "ash", source: 0, width: 0.88, height: 1.01, taper: 0.15, lobes: 0.18, tint: [0.91, 1.01, 0.96] },
  "mixed-broadleaf": { genus: "mixed", source: 0, width: 0.9, height: 0.92, taper: 0.22, lobes: 0.13, tint: [0.92, 0.99, 0.92] },
  "mixed-conifer": { genus: "mixed", source: 2, width: 0.72, height: 0.93, lobes: 0.08, tint: [0.85, 0.94, 0.99] },
};

const surveyed = new Map(
  inventory.trees.map(([x, z, id, name]) => [
    `${x},${z}`,
    { id, name: inventory.names[name] },
  ]),
);

export function parkInventoryTree(x, z) {
  return surveyed.get(`${x},${z}`);
}

// Accept the City's comma-separated names and ordinary common-name spelling.
export function parkSpeciesFromName(name = "") {
  const words = name.toLowerCase().replace(/[^a-z]+/g, " ").trim();
  const has = (s) => words.split(" ").includes(s);
  if (has("maple")) {
    if (has("norway")) return "norway-maple";
    if (has("silver")) return "silver-maple";
    if (has("red")) return "red-maple";
    return "sugar-maple";
  }
  if (has("oak")) return has("bur") || has("burr") ? "bur-oak" : "red-oak";
  if (has("locust")) return "honey-locust";
  if (has("linden") || has("basswood")) return "linden";
  if (has("willow")) return "willow";
  if (has("birch")) return "birch";
  if (has("pine")) return has("white") ? "white-pine" : "austrian-pine";
  if (has("spruce")) return has("norway") ? "norway-spruce" : "white-spruce";
  if (has("cedar")) return "cedar";
  if (has("elm")) return "elm";
  if (has("plane") || has("sycamore")) return "london-plane";
  if (has("crabapple")) return "crabapple";
  if (has("ginkgo")) return "ginkgo";
  if (has("ash") && !has("mountain")) return "ash";
  if (/fir|hemlock|juniper|tamarack/.test(words)) return "mixed-conifer";
  // Keep the rest visibly mixed, without inflating basswood or locust shares.
  if (words && words !== "unknown") return "mixed-broadleaf";
}

// Position hashing is independent of list order and the campus random stream.
function noise(x, z, salt) {
  let n =
    Math.imul(Math.round(x * 100), 374761393) ^
    Math.imul(Math.round(z * 100), 668265263) ^
    Math.imul(salt, 1442695041);
  n = Math.imul(n ^ (n >>> 13), 1274126177);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
}

// Approximate Silver Lake bank, sampled from the existing park water boundary.
// Used only to choose unsurveyed trees; it does not change shore geometry.
// prettier-ignore
const shore = [
  [700, 1025], [731, 1046], [818, 1083], [928, 1099], [1004, 1180],
  [1041, 1105], [1000, 1030], [962, 998], [953, 995], [946, 998],
  [819, 979], [771, 992], [700, 985],
];
export function parkTreeNearLake(x, z) {
  return shore.some(([a, b], i) => {
    if (!i) return false;
    const [u, v] = shore[i - 1];
    const dx = a - u,
      dz = b - v;
    const t = Math.max(
      0,
      Math.min(1, ((x - u) * dx + (z - v) * dz) / (dx * dx + dz * dz)),
    );
    // The rebuilt promenade has no unconfirmed trunks at the water's edge.
    // Use the two retained mature trees in the adjacent east lakeside lawn.
    return Math.hypot(x - u - t * dx, z - v - t * dz) < 55;
  });
}

export function parkSpeciesAt(x, z, legacy) {
  const known = parkSpeciesFromName(parkInventoryTree(x, z)?.name);
  if (known) return known;
  if (legacy === 3) return "willow";
  if (legacy !== 2 && parkTreeNearLake(x, z)) return "willow";
}

// User-verified City inventory: 1,570 standing trees. Targets describe the
// COMPLETE rendered population, not just the 310 unmatched positions.
export const parkGenusShares = {
  maple: 37.2, spruce: 8.3, oak: 6.9, elm: 6.7, pine: 4.3, cedar: 3.9,
  "london-plane": 3.2, birch: 3, crabapple: 2.7, "honey-locust": 2.5,
  ginkgo: 2, ash: 1.9, basswood: 1.8, mixed: 15.6,
};

const paletteWeights = {
  // The other 77 maple records use the sugar-maple visual proxy.
  maple: { "sugar-maple": 316, "red-maple": 112, "norway-maple": 81, "silver-maple": 75 },
  oak: { "red-oak": 89, "bur-oak": 19 },
  spruce: { "white-spruce": 0.6, "norway-spruce": 0.4 },
  pine: { "white-pine": 0.5, "austrian-pine": 0.5 },
  basswood: { linden: 1 },
  mixed: { "mixed-broadleaf": 1 },
};

function pickWeighted(entries, random) {
  const total = entries.reduce((sum, [, weight]) => sum + weight, 0);
  let draw = random * total;
  for (const [key, weight] of entries) {
    draw -= weight;
    if (draw < 0) return key;
  }
  return entries.at(-1)[0];
}

// Order-independent allocation: lock survey matches first, then fill remaining
// genus deficits. Hash 55 m patches to keep adjacent fallback crowns related.
// Legacy conifer grove neighbours are allocated before the broadleaf lawns.
export function assignParkSpecies(rows) {
  const target = Object.fromEntries(Object.entries(parkGenusShares)
    .map(([genus, percent]) => [genus, rows.length * percent / 100]));
  const counts = Object.fromEntries(Object.keys(target).map((g) => [g, 0]));
  const palettes = Object.fromEntries(Object.keys(parkTreeSpecies).map((s) => [s, 0]));
  const chosen = new Map();
  const key = ([x, z]) => `${x},${z}`;
  function put(row, species) {
    chosen.set(key(row), species);
    counts[parkTreeSpecies[species].genus]++;
    palettes[species]++;
  }
  const pending = [];
  for (const row of rows) {
    const fixed = parkSpeciesAt(...row);
    if (fixed) put(row, fixed);
    else pending.push(row);
  }
  const patch = ([x, z], salt) => noise(Math.floor(x / 55), Math.floor(z / 55), salt);
  const tie = (a, b) => noise(a[0], a[1], 23) - noise(b[0], b[1], 23) || a[0] - b[0] || a[1] - b[1];
  const deficit = (g) => Math.max(0, Math.round(target[g]) - counts[g]);
  function assign(row, genera) {
    const weights = genera.map((g) => [g, deficit(g)]).filter(([, w]) => w > 0);
    // Rounded target totals can differ by a tree. The mixed palette absorbs it.
    const genus = weights.length ? pickWeighted(weights, patch(row, 17)) : "mixed";
    const species = Object.entries(paletteWeights[genus] ?? { [genus]: 1 });
    const sum = species.reduce((n, [, w]) => n + w, 0);
    const remaining = species.map(([s, w]) => [s, Math.max(0, target[genus] * w / sum - palettes[s])])
      .filter(([, w]) => w > 0);
    put(row, pickWeighted(remaining.length ? remaining : species, patch(row, 19)));
  }
  const groves = rows.filter(([, , legacy]) => legacy === 2);
  const distance = ([x, z]) => groves.reduce((d, [u, v]) => Math.min(d, Math.hypot(x - u, z - v)), Infinity);
  const ranked = pending.map((row) => ({ row, distance: distance(row) }));
  ranked.sort((a, b) => Math.floor(a.distance / 25) - Math.floor(b.distance / 25) ||
    patch(a.row, 7) - patch(b.row, 7) || tie(a.row, b.row));
  const conifers = ["spruce", "pine", "cedar"];
  for (const { row, distance } of ranked) {
    if (!conifers.some((g) => deficit(g))) break;
    // Preserve open lawns: only expand species choices beside an existing
    // conifer grove, never place new trunks or scatter conifers park-wide.
    if (distance <= 55) assign(row, conifers);
  }
  const broadleaf = Object.keys(target).filter((g) => !conifers.includes(g));
  pending.sort((a, b) => patch(a, 11) - patch(b, 11) || tie(a, b));
  for (const row of pending) if (!chosen.has(key(row))) assign(row, broadleaf);
  return rows.map((row) => chosen.get(key(row)));
}

export function parkTreeVariation(kind, x, z) {
  if (typeof kind !== "string" || !kind.startsWith("park-")) return;
  const spec = parkTreeSpecies[kind.slice(5)];
  if (!spec) return;
  const warmth = noise(x, z, 2) - 0.5;
  const light = 0.94 + 0.12 * noise(x, z, 3);
  return {
    angle: noise(x, z, 1) * Math.PI * 2,
    // Width stays within the selected source crown; height changes ±4%.
    scale: [
      0.91 + 0.09 * noise(x, z, 5),
      0.96 + 0.08 * noise(x, z, 6),
      0.91 + 0.09 * noise(x, z, 8),
    ],
    tint: spec.tint.map(
      (v, i) => v * light * (1 + warmth * [0.12, 0.015, -0.11][i]),
    ),
  };
}

function smoothstep(low, high, value) {
  const t = Math.max(0, Math.min(1, (value - low) / (high - low)));
  return t * t * (3 - 2 * t);
}

// The spruce texture starts yellow-green, so cool the white spruce and pine
// tips. Maples and lindens pick up a warmer green only in the upper crown.
export function parkLeafTint(spec, y) {
  if (spec.coolness) {
    const blue = spec.coolness * smoothstep(6, 19, y);
    return [1 - 0.32 * blue, 1, 1 + blue];
  }
  const sun = (spec.warmth ?? 0) * smoothstep(11, 17.5, y);
  return [1 + sun, 1 + 0.25 * sun, 1 - 0.45 * sun];
}

// Source foliage bounds in metres, after applying the GLB node transforms.
const crowns = [
  [3.65, 17.67],
  [3.21, 17.02],
  [0.04, 20.12],
  [0.07, 13.15],
];

// Centres of the upper trunk rings in the spruce GLB (y, x, z). Its shaft
// bends slightly, so raising branches along the Y axis alone leaves gaps.
const shaft = [
  [6.59, -0.007, -0.037],
  [9.78, -0.051, -0.011],
  [13.36, 0.066, -0.054],
  [17.36, 0.003, 0.064],
  [19.75, 0.097, -0.003],
];

// The spruce has a bare shaft. Each bough, including its woody parts, is
// drawn on needle cards with the same _WIND.y phase. Move and flatten the
// cards together around the point closest to the stem.
export function placePineBoughs(spec, positions, wind, normals) {
  const roots = new Map();
  const tip = shaft.at(-1)[0];
  const base = spec.lift / spec.height;
  for (let i = 0; i < positions.count; i++) {
    const phase = wind.getY(i);
    const x = positions.getX(i);
    const z = positions.getZ(i);
    const distance = x * x + z * z;
    if (!roots.has(phase) || distance < roots.get(phase).distance)
      roots.set(phase, { x, y: positions.getY(i), z, distance });
  }
  for (const [phase, root] of roots) {
    if (root.y >= tip) continue; // Leave the crossed leader cards in place.
    // Favour upper tiers while keeping a few long, isolated lower limbs.
    const t = root.y / tip;
    const tier = 1 - (1 - t) * (1 - 0.89 * phase ** 0.68);
    const y = base + (tip - 0.35 - base) * tier;
    const i = shaft.findIndex(([h]) => h >= y);
    const [h, x, z] = shaft[i - 1];
    const [next, u, v] = shaft[i];
    const f = (y - h) / (next - h);
    root.dx = x + (u - x) * f - root.x;
    root.height = y;
    root.dz = z + (v - z) * f - root.z;
  }
  for (let i = 0; i < positions.count; i++) {
    const root = roots.get(wind.getY(i));
    if (root.height === undefined) continue;
    positions.setXYZ(
      i,
      positions.getX(i) + root.dx,
      root.height + (positions.getY(i) - root.y) * spec.boughDepth,
      positions.getZ(i) + root.dz,
    );
    // Inverse scale before the shared normal transform and normalization.
    normals.setY(i, normals.getY(i) / spec.boughDepth);
  }
}

// Bark, twigs and leaves follow the same continuous field. Keep the central
// stem and the willow's flared roots clear when drawing in the outer limbs.
export function parkTreeVertex(spec, x, y, z) {
  const [bottom, top] = crowns[spec.source];
  const t = Math.max(0, Math.min(1, (y - bottom) / (top - bottom)));
  const r = Math.sqrt(x * x + z * z);
  const core = spec.source === 3 ? Math.max(0.51, 2.32 - y) : 0.51;
  const arm = Math.max(0, r - core);
  const a = Math.atan2(z, x);
  const notch =
    0.5 + 0.32 * Math.sin(3 * a + 3 * t) + 0.18 * Math.sin(5 * a - 2 * t);
  let width = spec.width;
  let height = y + Math.max(0, y - 2.8) * (spec.height - 1);

  if (spec.lift) {
    // Turn the ends of the raised boughs up into the flattened crown.
    height = y * spec.height + arm * (0.29 - 0.14 * notch);
  } else if (spec.column) {
    // Offset the native spruce taper until the last few metres of the spire.
    width += (1 - width) * smoothstep(0.15, 0.92, t) ** 1.5;
  } else if (spec.source === 3) {
    // Turn the hanging curtains inward at the tips, clear of the ground.
    width *= 0.85 + 0.15 * smoothstep(0, 0.6, t);
    height -= 0.18 * arm * smoothstep(0, 0.55, t);
  } else if (spec.source !== 2) {
    // Gather the low limbs, opening elms much higher than the rounded crowns.
    width *= spec.vase
      ? 0.27 + 0.73 * smoothstep(0, 0.73, t)
      : 0.76 + 0.24 * smoothstep(0, 0.37, t);
    width *= 1 - spec.taper * smoothstep(0.56, 1, t);
    height += 0.16 * arm * spec.height * (1 - 2 * t);
  }
  const reach = width * (1 - spec.lobes * notch);
  const radius = 1 - (1 - reach) * arm / Math.max(r, core);
  return [x * radius, height, z * radius];
}
