import * as T from "three";
import { boardwalkReeds } from "./park-beds.js";
import {
  parkGrade,
  parkLevel,
  parkBridges,
  boardwalks,
  boardwalkWidth,
  parkTerrain,
} from "./park-grade.js";
import { mobileGraphics } from "./render-budget.js";

// Flat coloured faces keep the stem, seed head and blades (or pole and
// sail) in the same draw.
function model(build) {
  const positions = [],
    colours = [];
  const tint = new T.Color();
  function face(colour, a, b, c, d) {
    tint.set(colour);
    for (const p of d ? [a, b, c, a, c, d] : [a, b, c]) {
      positions.push(...p);
      colours.push(tint.r, tint.g, tint.b);
    }
  }
  function post(colour, y, top, radius, sides, base = y) {
    for (let i = 0; i < sides; i++) {
      const a = (i * 2 * Math.PI) / sides,
        b = ((i + 1) * 2 * Math.PI) / sides;
      const l = polar(a, radius, y),
        r = polar(b, radius, y);
      face(colour, l, polar(a, radius, top), polar(b, radius, top), r);
      if (y > 0) face(colour, [0, base, 0], l, r);
      face(colour, [0, top, 0], polar(b, radius, top), polar(a, radius, top));
    }
  }
  build(face, post);
  const g = new T.BufferGeometry();
  g.setAttribute("position", new T.Float32BufferAttribute(positions, 3));
  g.setAttribute("color", new T.Float32BufferAttribute(colours, 3));
  g.computeVertexNormals();
  return g;
}

function polar(angle, radius, y) {
  return [radius * Math.cos(angle), y, radius * Math.sin(angle)];
}

function reed(face) {
  // Wide, arching outer blades and a taller, greener centre.
  for (let i = 0; i < 17; i++) {
    const a = i * 2.4,
      r = 0.13 + i * 0.025,
      h = 1.39 - r * 1.4 - (i % 3) * 0.09;
    const l = polar(a - 0.23, r * 0.6, h * 0.8);
    const b = polar(a + 0.23, r * 0.6, h * 0.8);
    face(i % 2 ? 0x657735 : 0x475c29, [0, 0, 0], l, b);
    face(i % 3 ? 0x91a24e : 0xb19e53, l, polar(a, r, h), b);
  }
}

function cattail(face, post) {
  reed(face);
  post(0x7e8139, 0.04, 1.57, 0.014, 3, 0);
  post(0x62371e, 1.23, 1.51, 0.04, 5, 1.21);
}

// Cheap instanced bulrush: thin stem, hot-dog capsule seed head, and two narrow blades.
function bulrush(face, post) {
  post(0x6b7c35, 0, 1.62, 0.016, 4);
  // Capsule-like brown seed head with tapered bottom and top.
  post(0x5a3018, 1.18, 1.48, 0.048, 6, 1.13);
  for (let i = 0; i < 6; i++) {
    const a = (i * Math.PI) / 3,
      b = ((i + 1) * Math.PI) / 3;
    face(0x4c2814, [0, 1.12, 0], polar(a, 0.048, 1.18), polar(b, 0.048, 1.18));
    face(0x6c3c22, [0, 1.54, 0], polar(b, 0.048, 1.48), polar(a, 0.048, 1.48));
  }
  for (let i = 0; i < 3; i++) {
    const a = i * 2.1 + 0.4;
    const mid = polar(a, 0.09, 0.75);
    const tip = polar(a, 0.16, 1.22);
    face(i % 2 ? 0x556c2c : 0x6f8239, [0, 0, 0], polar(a - 0.18, 0.05, 0.55), mid);
    face(0x7c9041, polar(a - 0.18, 0.05, 0.55), tip, mid);
  }
}

// Low, rounded shrub mass in layered greens for a dense GTA-style bank edge.
function shrubMass(face) {
  const greens = [0x2c4a20, 0x3a5d29, 0x486e32, 0x587d3a];
  const lobes = [
    [0, 0, 0, 0.85, 0.72],
    [0.36, 0, 0.18, 0.58, 0.54],
    [-0.34, 0, -0.14, 0.62, 0.58],
    [0.08, 0, -0.34, 0.52, 0.48],
  ];
  const sides = 7;
  for (let l = 0; l < lobes.length; l++) {
    const [ox, , oz, rx, h] = lobes[l];
    const ring = (r, y) =>
      Array.from({ length: sides }, (_, i) => {
        const a = (i * 2 * Math.PI) / sides + l * 0.45;
        const wob = 1 + 0.12 * Math.sin(i * 2.3 + l);
        return [ox + Math.cos(a) * r * wob, y, oz + Math.sin(a) * r * wob];
      });
    const base = ring(rx * 0.88, -0.14);
    const mid = ring(rx, h * 0.48);
    const top = ring(rx * 0.58, h * 0.88);
    const crown = [ox, h, oz];
    for (let i = 0; i < sides; i++) {
      const j = (i + 1) % sides;
      face(greens[0], base[i], mid[i], mid[j], base[j]);
      face(greens[(i + l) % 2 ? 1 : 2], mid[i], top[i], top[j], mid[j]);
      face(greens[(i + l) % 3 ? 2 : 3], top[i], crown, top[j]);
    }
  }
}

// Measured in metres at unit scale. The thin bedding plane follows the
// chipped rim of the limestone. Rounded fieldstones have a narrower crown.
const rockForms = [
  {
    name: "limestone slab",
    rim: [
      [-0.5, -0.13],
      [-0.32, -0.27],
      [0.26, -0.29],
      [0.5, -0.12],
      [0.43, 0.2],
      [0.04, 0.33],
      [-0.39, 0.23],
    ],
    height: 0.31,
    waist: 0.63,
    crown: 0.89,
    colours: [0x928973, 0xb9af96, 0xa99e88, 0xd0c7ac],
    seam: true,
  },
  {
    name: "armour stone",
    rim: [
      [-0.48, -0.21],
      [-0.29, -0.37],
      [0.37, -0.32],
      [0.5, -0.14],
      [0.44, 0.28],
      [0.26, 0.36],
      [-0.42, 0.27],
    ],
    height: 0.61,
    waist: 0.68,
    crown: 0.81,
    colours: [0x827b70, 0xa79e8b, 0x9d9588, 0xbab29e],
    seam: true,
  },
  {
    name: "rounded boulder",
    rim: [
      [-0.5, -0.06],
      [-0.38, -0.29],
      [-0.08, -0.4],
      [0.24, -0.34],
      [0.46, -0.17],
      [0.5, 0.08],
      [0.32, 0.32],
      [0.02, 0.4],
      [-0.34, 0.27],
    ],
    height: 0.72,
    waist: 0.46,
    crown: 0.63,
    colours: [0x82796e, 0x9c9386, 0xaca396, 0xbab1a1],
  },
];

function rockGeometry({ rim, height, waist, crown, colours, seam }) {
  return model((face) => {
    const ring = (width, rise, shift = 0) =>
      rim.map(([x, z], i) => [
        x * width + shift,
        height *
          (rise + (rise === 0 ? 0 : 0.085 * Math.sin(i * 2.5) - 0.14 * x)),
        z * width,
      ]);
    const foot = ring(0.91, 0),
      shoulder = ring(1, waist);
    const lip = ring(0.98, waist + 0.045),
      top = ring(crown, seam ? 0.94 : 0.82, -0.045);
    const peak = [-0.1, height, 0.035];
    for (let i = 0; i < rim.length; i++) {
      const j = (i + 1) % rim.length;
      face(colours[0], foot[i], shoulder[i], shoulder[j], foot[j]);
      if (seam) face(colours[1], shoulder[i], lip[i], lip[j], shoulder[j]);
      const base = seam ? lip : shoulder;
      face(colours[2], base[i], top[i], base[j]);
      face(i % 3 ? colours[2] : colours[1], top[i], top[j], base[j]);
      face(colours[3], top[i], peak, top[j]);
    }
  });
}

function parasol(face, post) {
  post(0xe0d6bd, 0, 2.49, 0.034, 8);
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4,
      b = a + Math.PI / 4;
    const cloth = i % 2 ? 0x508e9b : 0xeee3c9;
    const l = polar(a, 1.05, 2.06),
      r = polar(b, 1.05, 2.06);
    const middle = polar((a + b) / 2, 0.97, 1.99);
    face(cloth, [0, 2.45, 0], polar(b, 0.6, 2.3), polar(a, 0.6, 2.3));
    face(cloth, polar(a, 0.6, 2.3), polar(b, 0.6, 2.3), r, l);
    face(cloth, l, r, middle);
  }
}

function towel(face) {
  const band = (x, z) => [x, 0.012, z];
  const ends = [-0.78, -0.68, -0.61, 0.61, 0.68, 0.78];
  for (let i = 1; i < ends.length; i++) {
    const a = ends[i - 1],
      b = ends[i];
    face(
      i % 2 ? 0xc66f49 : 0xffecd0,
      band(a, -0.34),
      band(a, 0.34),
      band(b, 0.34),
      band(b, -0.34),
    );
  }
  const hem = (a, b, x, z) =>
    face(0xa8583b, [a, 0, b], band(a, b), band(x, z), [x, 0, z]);
  for (const x of [-0.78, 0.78]) hem(x, -0.34, x, 0.34);
  for (const z of [-0.34, 0.34]) hem(-0.78, z, 0.78, z);
}

// City 2024 southeast tile. The inlet forks around the narrow tongue of
// land west of the arches. Leave both bridge approaches open.
const inlet = [
  [601, 939],
  [611, 947],
  [603, 965],
  [608, 982],
  [624, 1002],
  [638, 994],
  [649, 991],
  [647, 1012],
  [664, 1021],
  [692, 1031],
  [708, 1041],
  [631, 959],
  [659, 968],
  [676, 978],
  [692, 1005],
  [761, 1002],
  [771, 992],
];

function seeded(seed) {
  return () => (seed = (seed * 16807) % 2147483647) / 2147483647;
}

function bankProps(edges) {
  // Keep the established marsh layout independent of the stone layout.
  const random = seeded(1608460922);
  const reeds = [];
  // Water faces wind positively in X,Z. The dry side is (dz, -dx).
  const shore = [];
  for (const [start, end] of edges) {
    const [x, z, level] = start,
      [u, v] = end;
    if (x < 590 || z < 930) continue;
    const length = Math.hypot(u - x, v - z);
    const dx = (u - x) / length,
      dz = (v - z) / length;
    const at = (s, d) => [x + dx * s + dz * d, z + dz * s - dx * d];
    shore.push({ start, end, x, z, dx, dz, length, level, at });
  }

  // Project the existing marsh beds onto the current bank. Some of the
  // original reed models stand well out in the water after the shore refit.
  for (const [x, z] of [...inlet, ...boardwalkReeds().flat()]) {
    let best = Infinity,
      bank,
      centre;
    for (const edge of shore) {
      const s = T.MathUtils.clamp(
        (x - edge.x) * edge.dx + (z - edge.z) * edge.dz,
        0,
        edge.length,
      );
      const [u, v] = edge.at(s, 0);
      const distance = (x - u) ** 2 + (z - v) ** 2;
      if (distance < best) {
        best = distance;
        bank = edge;
        centre = s;
      }
    }
    const reach = 1.6 + random() * 2.9;
    for (
      let s = Math.max(0.3, centre - reach);
      s < Math.min(bank.length - 0.3, centre + reach);
      s += 0.18 + random() * 0.29
    ) {
      const [a, b] = bank.at(s, 0.63 + random() * 0.92);
      if (parkLevel(a, b) > bank.level + 0.65 || nearDeck(a, b)) continue;
      if (reeds.some(([u, v]) => (u - a) ** 2 + (v - b) ** 2 < 0.23 ** 2))
        continue;
      reeds.push([
        a,
        b,
        random() * Math.PI * 2,
        0.84 + random() * 0.31,
        0.72 + random() * 0.51,
        0.76 + random() * 0.45,
      ]);
    }
  }
  return { reeds, shore };
}

// Allow for the spread of the outermost blades at the edge of a deck.
function nearDeck(x, z) {
  for (const a of [x - 0.65, x + 0.65])
    for (const b of [z - 0.65, z + 0.65])
      if (parkLevel(a, b) !== parkGrade(a, b)) return true;
  return false;
}

// The blue fixed parasols are part of SilverLake.glb. These smaller
// shades occupy the sand pockets between the existing stones and poles.
const umbrellas = [
  [882.43, 1002.97, 0.15],
  [885.35, 1002.48, 0.43],
  [886, 1005.43, 0.91],
  [902.05, 1002.45, 0.61],
  [903.86, 1000.11, 0.23],
  [943.03, 991.26, 0.95],
];
const towels = [
  [883.74, 1002.33, 0.14],
  [886.16, 1003.64, 0.1],
  [901.82, 1000.38, 0.21],
];

// Opposite corners of a flat foot must average to the centre height.
function bankNormal(x, y, z, r) {
  const nw = parkGrade(x - r, z - r),
    ne = parkGrade(x + r, z - r);
  const sw = parkGrade(x - r, z + r),
    se = parkGrade(x + r, z + r);
  if (Math.abs(nw + se - 2 * y) > 1e-5 || Math.abs(ne + sw - 2 * y) > 1e-5)
    return;
  return new T.Vector3(nw - ne, 2 * r, nw - sw).normalize();
}

export function silverLakeEdge(group, edges) {
  const { reeds, shore } = bankProps(edges);
  const material = new T.MeshStandardMaterial({
    vertexColors: true,
    roughness: 0.93,
    side: T.DoubleSide,
  });
  const up = new T.Vector3(0, 1, 0);
  function batch(name, build, poses, footRadius = 0) {
    const mesh = new T.InstancedMesh(model(build), material, poses.length);
    mesh.name = "Silver Lake " + name;
    mesh.userData.fixedLayout = true;
    mesh.castShadow = mesh.receiveShadow = true;
    // Match the rendered skin in drawTerrain. The instance origins stay
    // on the survey datum used by parkGrade.
    mesh.position.y = -0.018;
    mesh.count = 0;
    for (const [x, z, yaw, size = 1, height = size, tone = 1] of poses) {
      const y = parkGrade(x, z);
      const m = new T.Matrix4().makeRotationY(yaw);
      if (footRadius) {
        const n = bankNormal(x, y, z, footRadius * size);
        if (!n) continue;
        const slope = new T.Quaternion().setFromUnitVectors(up, n);
        m.premultiply(new T.Matrix4().makeRotationFromQuaternion(slope));
      }
      m.scale(new T.Vector3(size, height, size)).setPosition(x, y, z);
      const i = mesh.count++;
      mesh.setMatrixAt(i, m);
      mesh.setColorAt(i, new T.Color().setScalar(tone));
    }
    group.add(mesh);
  }
  const thin = (list) =>
    mobileGraphics ? list.filter((_, i) => i % 2 === 0) : list;
  batch("reeds", reed, thin(reeds.filter((_, i) => i % 3 !== 0)));
  batch("cattails", cattail, thin(reeds.filter((_, i) => i % 3 === 0)));
  batch("bulrushes", bulrush, thin(coveBulrushes(shore)));
  batch("shrubs", shrubMass, thin(shorelineShrubs(shore)));
  shorelineRocks(group, material, shore);
  batch("beach umbrellas", parasol, umbrellas, 0.04);
  batch("beach towels", towel, towels, 0.34);
}

function surfaceChecker(allowedKinds, forbiddenKinds, minX = 580, minZ = 920) {
  const { points, faces } = parkTerrain();
  const plan = points.map(([x, z]) => new T.Vector3(x, 0, z));
  const allowed = [],
    forbidden = [];
  for (const kind of [...allowedKinds, ...forbiddenKinds]) {
    const indices = faces[kind];
    if (!indices) continue;
    const isAllowed = allowedKinds.includes(kind);
    for (let i = 0; i < indices.length; i += 3) {
      const a = plan[indices[i]],
        b = plan[indices[i + 1]],
        c = plan[indices[i + 2]];
      if (Math.max(a.x, b.x, c.x) < minX || Math.max(a.z, b.z, c.z) < minZ)
        continue;
      const triangle = new T.Triangle(a, b, c);
      const bounds = new T.Box3().setFromPoints([a, b, c]).expandByScalar(2.4);
      (isAllowed ? allowed : forbidden).push({ triangle, bounds });
    }
  }
  const deck = (a, b, width) => [
    new T.Line3(new T.Vector3(a[0], 0, a[1]), new T.Vector3(b[0], 0, b[1])),
    width / 2,
  ];
  const decks = [
    ...parkBridges.map(([a, b, w]) => deck(a, b, w)),
    ...boardwalks.flatMap((line) =>
      line.slice(1).map((b, i) => deck(line[i], b, boardwalkWidth)),
    ),
  ];
  const p = new T.Vector3(),
    q = new T.Vector3();
  return (x, z, radius) => {
    p.set(x, 0, z);
    return (
      (!allowed.length ||
        allowed.some(
          ({ triangle, bounds }) =>
            bounds.containsPoint(p) && triangle.containsPoint(p),
        )) &&
      !forbidden.some(
        ({ triangle, bounds }) =>
          bounds.containsPoint(p) &&
          triangle.closestPointToPoint(p, q).distanceToSquared(p) <
            radius * radius,
      ) &&
      decks.every(
        ([line, w]) =>
          line.closestPointToPoint(p, true, q).distanceTo(p) > w + radius,
      )
    );
  };
}

// Dense clumps of 10-30 cattails/bulrushes in shallow edge water and on wet banks,
// focused on the quieter north and west coves and mixed with existing marsh edges.
function coveBulrushes(shore) {
  const random = seeded(918273645);
  const clear = surfaceChecker(
    [],
    ["path", "walk", "trail", "gravel", "sand", "road", "street"],
  );
  const poses = [];
  const clumps = [];
  for (const edge of shore) {
    if (edge.length < 2.2) continue;
    const [mx, mz] = edge.at(edge.length * 0.5, 0);
    // Focus on the quieter west inlet and north/northwest coves, keeping the beach open.
    const inQuietCove = mx >= 595 && mx <= 855 && mz >= 932 && mz <= 1068;
    const inEastCove = mx >= 960 && mx <= 1080 && mz >= 985 && mz <= 1120;
    if (!inQuietCove && !inEastCove) continue;
    if (clumps.some(([u, v]) => Math.hypot(u - mx, v - mz) < 11)) continue;
    const target = 12 + Math.floor(random() * 17); // 12 to 28 stems per clump
    const added = [];
    for (let attempt = 0; attempt < target * 4 && added.length < target; attempt++) {
      const s = edge.length * (0.1 + random() * 0.8);
      // Mix shallow edge water (-0.85..-0.12) and wet bank (0.12..1.05).
      const d = random() < 0.52 ? -0.12 - random() * 0.72 : 0.12 + random() * 0.92;
      const [a, b] = edge.at(s, d);
      const grade = parkGrade(a, b);
      if (grade > edge.level + 0.55 || grade < edge.level - 0.85) continue;
      if (parkLevel(a, b) !== grade) continue;
      if (!clear(a, b, 0.35)) continue;
      if (added.some(([u, v]) => (u - a) ** 2 + (v - b) ** 2 < 0.16 ** 2))
        continue;
      added.push([
        a,
        b,
        random() * Math.PI * 2,
        0.82 + random() * 0.36,
        0.8 + random() * 0.48,
        0.78 + random() * 0.36,
      ]);
    }
    if (added.length >= 10) {
      poses.push(...added);
      clumps.push([mx, mz]);
      if (clumps.length >= 14) break;
    }
  }
  return poses;
}

// Low, rounded shrub masses in loose clumps on bare grass banks between path and water,
// leaving sightlines to the water and Perimeter Institute open.
function shorelineShrubs(shore) {
  const random = seeded(44192837);
  const clear = surfaceChecker(
    ["grass"],
    ["water", "path", "walk", "trail", "gravel", "sand", "road", "street"],
  );
  const poses = [];
  const clumps = [];
  for (const edge of shore) {
    if (edge.length < 3.0) continue;
    const [mx, mz] = edge.at(edge.length * 0.5, 0);
    // Keep north beach / fountain promenade sightline open.
    if (mx > 820 && mx < 965 && mz < 1025) continue;
    // Keep south shore sightline to Perimeter Institute open.
    if (mx > 730 && mx < 915 && mz > 1055) continue;
    // Keep bridge approaches open.
    if (
      parkBridges.some(([a, b]) =>
        [a, b].some(([u, v]) => Math.hypot(u - mx, v - mz) < 14),
      )
    )
      continue;
    if (clumps.some(([u, v]) => Math.hypot(u - mx, v - mz) < 18)) continue;
    const count = 3 + Math.floor(random() * 3); // 3-5 shrubs per loose clump
    const added = [];
    for (let i = 0; i < count * 3 && added.length < count; i++) {
      const s = edge.length * (0.15 + random() * 0.7);
      const d = 2.4 + random() * 2.8;
      const [a, b] = edge.at(s, d);
      const size = 0.85 + random() * 0.65;
      const height = 0.72 + random() * 0.55;
      if (parkLevel(a, b) !== parkGrade(a, b)) continue;
      if (!clear(a, b, 1.15 * size)) continue;
      if (
        added.some(
          ([u, v]) => (u - a) ** 2 + (v - b) ** 2 < (0.85 * size) ** 2,
        )
      )
        continue;
      added.push([
        a,
        b,
        random() * Math.PI * 2,
        size,
        height,
        0.78 + random() * 0.34,
      ]);
    }
    if (added.length >= 2) {
      poses.push(...added);
      clumps.push([mx, mz]);
      if (clumps.length >= 16) break;
    }
  }
  return poses;
}

// Use the actual surface triangles and deck widths to allow for each
// tilted rock's full footprint on the narrow cobble strips.
function rockClearance() {
  const { points, faces } = parkTerrain();
  const plan = points.map(([x, z]) => new T.Vector3(x, 0, z));
  const forbidden = [],
    cobble = [];
  for (const kind of [
    "water",
    "path",
    "walk",
    "trail",
    "gravel",
    "sand",
    "cobble",
  ]) {
    const indices = faces[kind];
    for (let i = 0; i < indices.length; i += 3) {
      const a = plan[indices[i]],
        b = plan[indices[i + 1]],
        c = plan[indices[i + 2]];
      if (Math.max(a.x, b.x, c.x) < 710 || Math.max(a.z, b.z, c.z) < 965)
        continue;
      const triangle = new T.Triangle(a, b, c);
      const bounds = new T.Box3().setFromPoints([a, b, c]).expandByScalar(1.4);
      (kind === "cobble" ? cobble : forbidden).push({ triangle, bounds });
    }
  }
  const deck = (a, b, width) => [
    new T.Line3(new T.Vector3(a[0], 0, a[1]), new T.Vector3(b[0], 0, b[1])),
    width / 2,
  ];
  const decks = [
    ...parkBridges.map(([a, b, w]) => deck(a, b, w)),
    ...boardwalks.flatMap((line) =>
      line.slice(1).map((b, i) => deck(line[i], b, boardwalkWidth)),
    ),
  ];
  const p = new T.Vector3(),
    q = new T.Vector3();
  return (x, z, radius) => {
    p.set(x, 0, z);
    return (
      cobble.some(
        ({ triangle, bounds }) =>
          bounds.containsPoint(p) && triangle.containsPoint(p),
      ) &&
      !forbidden.some(
        ({ triangle, bounds }) =>
          bounds.containsPoint(p) &&
          triangle.closestPointToPoint(p, q).distanceToSquared(p) <
            radius * radius,
      ) &&
      decks.every(
        ([line, w]) =>
          line.closestPointToPoint(p, true, q).distanceTo(p) > w + radius,
      )
    );
  };
}

// Pitch the stones with the bank, then settle the lowest vertex against
// the lowest terrain under the footprint. Check both depths on sharp folds.
function settleRock(samples, x, z, size, yaw, random, clear) {
  const r = size / 3;
  const slope = new T.Vector3(
    parkGrade(x - r, z) - parkGrade(x + r, z),
    2 * r,
    parkGrade(x, z - r) - parkGrade(x, z + r),
  ).normalize();
  const rotation = new T.Quaternion()
    .setFromUnitVectors(new T.Vector3(0, 1, 0), slope)
    .multiply(
      new T.Quaternion().setFromEuler(
        new T.Euler(
          (random() - 0.5) * 0.28,
          yaw,
          (random() - 0.5) * 0.32,
          "YXZ",
        ),
      ),
    );
  const matrix = new T.Matrix4().compose(
    new T.Vector3(x, 0, z),
    rotation,
    new T.Vector3(size, size, size),
  );
  const v = new T.Vector3();
  let bottom = Infinity,
    top = -Infinity,
    lowGrade = Infinity,
    highestAboveGrade = -Infinity,
    bottomGrade,
    radius = 0;
  for (const point of samples) {
    v.copy(point).applyMatrix4(matrix);
    const grade = parkGrade(v.x, v.z);
    if (v.y < bottom) {
      bottom = v.y;
      bottomGrade = grade;
    }
    lowGrade = Math.min(lowGrade, grade);
    highestAboveGrade = Math.max(highestAboveGrade, v.y - grade);
    top = Math.max(top, v.y);
    radius = Math.max(radius, Math.hypot(v.x - x, v.z - z));
  }
  if (!clear(x, z, radius + 0.015)) return;
  const height = top - bottom;
  // A thin slab on a steep face must still show a crown above the bank.
  const minBottom = Math.max(
      bottomGrade - 0.445 * height,
      bottom - highestAboveGrade + 0.06,
    ),
    maxBottom = lowGrade - 0.255 * height;
  if (minBottom > maxBottom) return;
  matrix.elements[13] =
    T.MathUtils.lerp(minBottom, maxBottom, random()) - bottom;
  return matrix;
}

function shorelineRocks(group, material, shore) {
  const random = seeded(72139),
    clear = rockClearance();
  const incoming = new Map(shore.map((edge) => [edge.end, edge]));
  const candidates = [];
  for (const edge of shore) {
    const { x, z, length, dx, dz } = edge;
    if (length < 2.5 || x < 716 || (x > 830 && x < 954 && z < 1020)) continue;
    const prev = incoming.get(edge.start);
    const bend = prev
      ? Math.acos(T.MathUtils.clamp(prev.dx * dx + prev.dz * dz, -1, 1))
      : 0;
    const bridge = parkBridges.some(([a, b]) =>
      [a, b].some(([u, v]) => Math.hypot(u - x, v - z) < 24),
    );
    const promenade = x > 780 && x < 979 && z < 1014;
    const priority = Math.min(1, bend / 0.65) + (bridge || promenade ? 1 : 0);
    candidates.push({ edge, priority, score: priority + random() * 0.85 });
  }

  const forms = rockForms.map((form) => {
    const geometry = rockGeometry(form);
    const vertices = geometry.attributes.position;
    // Adjacent flat-shaded faces share corners. Sample the grade once per corner.
    const corners = new Map();
    for (let i = 0; i < vertices.count; i++) {
      const point = new T.Vector3().fromBufferAttribute(vertices, i);
      corners.set(point.toArray().join(), point);
    }
    return {
      name: form.name,
      geometry,
      samples: [...corners.values()],
      poses: [],
    };
  });
  const clusters = [];
  for (const { edge, priority } of candidates.sort(
    (a, b) => b.score - a.score,
  )) {
    const station = Math.min(edge.length * 0.5, 3.2);
    const [x, z] = edge.at(station, 0);
    if (
      clusters.some(
        ([u, v]) => Math.hypot(u - x, v - z) < (priority > 0.7 ? 7 : 18),
      )
    )
      continue;
    const count = Math.min(6, 2 + Math.floor(random() * 3 + priority * 1.4));
    const members = [];
    for (let i = 0; i < count; i++) {
      const form = forms[(clusters.length + i) % forms.length];
      const along =
        station +
        (i % 2 ? -1 : 1) * Math.ceil(i / 2) * (0.88 + random() * 0.22);
      if (along < 0 || along > edge.length) continue;
      for (let attempt = 0; attempt < 3; attempt++) {
        const size = i === 0 ? 1.28 + random() * 0.52 : 0.5 + random() * 1.03;
        const [u, v] = edge.at(along, 0.48 + random() * 0.77);
        const matrix = settleRock(
          form.samples,
          u,
          v,
          size,
          Math.atan2(-edge.dz, edge.dx) + (random() - 0.5) * 3.8,
          random,
          clear,
        );
        if (!matrix) continue;
        members.push({ form, matrix, tone: 0.74 + random() * 0.32 });
        break;
      }
    }
    if (members.length < 2) continue;
    if (!mobileGraphics || clusters.length % 2 === 0)
      for (const member of members) member.form.poses.push(member);
    clusters.push([x, z]);
    if (clusters.length === 32) break;
  }
  for (const { name, geometry, poses } of forms) {
    const mesh = new T.InstancedMesh(geometry, material, poses.length);
    mesh.name = "Silver Lake " + name;
    mesh.userData.fixedLayout = true;
    mesh.castShadow = mesh.receiveShadow = true;
    mesh.position.y = -0.018;
    poses.forEach(({ matrix, tone }, i) => {
      mesh.setMatrixAt(i, matrix);
      mesh.setColorAt(i, new T.Color().setScalar(tone));
    });
    group.add(mesh);
  }
}
