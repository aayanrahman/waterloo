import { Vector2 } from "three";
import { Build } from "./build.js";
import { finishPark } from "./park-finish.js";
import { parkGrade, parkTerrain } from "./park-grade.js";

// City spring aerial, clockwise from the NW corner. The two points on
// the long east edge leave the foot of Victorian.glb's ramp clear.
const north = [952.19, 964.83],
  south = [951.73, 966.37];
const bed = [
  [938.09, 950.24],
  [950.35, 953.9],
  [953.21, 961.44],
  [950.37, 970.88],
  [932.85, 962.12],
];
const approach = [north, [956.82, 966.08], [956.28, 968.25], south];

// Keep the pieces outside each convex cut too. The old sand patch extends
// across the lawn almost to the western walk.
function cut(polygon, outline, outside) {
  let [x, z] = outline.at(-1);
  for (const [u, v] of outline) {
    const side = ([a, b]) => (u - x) * (b - z) - (v - z) * (a - x);
    const left = [],
      right = [];
    let a = polygon.at(-1),
      d = side(a);
    for (const p of polygon) {
      const h = side(p);
      if (d * h < 0) {
        const f = d / (d - h);
        const split = a.map((value, i) => value + f * (p[i] - value));
        left.push(split);
        right.push(split);
      }
      if (h >= 0) left.push(p);
      if (h <= 0) right.push(p);
      a = p;
      d = h;
    }
    if (right.length >= 3) outside?.(right);
    if (left.length < 3) return [];
    polygon = left;
    x = u;
    z = v;
  }
  return polygon;
}

function surface(b, t) {
  // Use the park's gravel scan at a finer grain, without its grey tint.
  const sand = t.ballast.clone();
  sand.name = "sand";
  sand.color.setRGB(4.45, 3.04, 1.86);
  sand.normalScale.setScalar(0.16);
  sand.userData.scale = 0.95;
  const path = t.path.clone();
  path.name = "approach";
  path.color.setRGB(1.37, 1.31, 1.19);

  // Interpolate all three coordinates on each parkGrade triangle. Two
  // faces at the NE corner give different heights along a shared edge.
  // The underlying park skin sits 18 mm lower.
  function lay(ring, material) {
    if (ring.length < 3) return;
    const indices = [];
    for (let i = 2; i < ring.length; i++) indices.push(0, i, i - 1);
    b.face(
      ring.map(([x, z, y]) => [x, y, z]),
      material,
      ring,
      indices,
    );
  }
  const { points, faces } = parkTerrain();
  const nearby = ([x, z]) => x > 926 && x < 958 && z > 950 && z < 973;
  const lawn = (ring) => lay(ring, t.grass);
  // Trail classification can retag the ramp as path or asphalt.
  for (const kind of ["sand", "grass", "trail", "path", "asphalt", "walk"]) {
    const row = faces[kind];
    const outside = (ring) =>
      lay(cut(ring, approach, kind === "sand" ? lawn : undefined), path);
    for (let i = 0; i < row.length; i += 3) {
      const a = points[row[i]],
        c = points[row[i + 1]],
        d = points[row[i + 2]];
      if (nearby(a) || nearby(c) || nearby(d))
        lay(cut([a, c, d], bed, outside), sand);
    }
  }

  // The old sand's lake-facing edge sits up to 5 cm above the adjoining
  // lawn. Turn the new turf down here to close the gap seen from the walk.
  const edge = [
    [928.05, 963.06],
    [939.94, 967.55],
    [951.82, 972.04],
  ];
  const lip = edge.map(([x, z]) => [x, z, parkGrade(x, z)]);
  const tuck = lip.map(([x, z, y]) => [x - 0.04, z + 0.1, y - 0.07]);
  for (let i = 1; i < lip.length; i++)
    lawn([lip[i - 1], lip[i], tuck[i], tuck[i - 1]]);
}

function edging(b, t) {
  const kerb = t.pebbled.clone();
  kerb.name = "kerb";
  kerb.color.setRGB(3.16, 3.05, 2.82);
  kerb.normalScale.setScalar(0.26);
  const line = [south, ...bed.slice(3), ...bed.slice(0, 3), north].map(
    ([x, z]) => new Vector2(x, z),
  );
  // Mitre both faces of the 20 cm kerb at each corner.
  const normals = line.slice(1).map((p, i) => {
    const { x, y } = p.clone().sub(line[i]).normalize();
    return new Vector2(y, -x);
  });
  const offsets = line.map((_, i) => {
    const a = normals[i - 1] ?? normals[i],
      c = normals[i] ?? a;
    return a
      .clone()
      .add(c)
      .multiplyScalar(0.1 / (1 + a.dot(c)));
  });
  const upright = (p, offset, sign) => {
    const { x, y: z } = p.clone().addScaledVector(offset, sign);
    const y = parkGrade(x, z);
    return [
      [x, y - 0.05, z],
      [x, y + 0.155, z],
    ];
  };
  function side([a, top], [c, end]) {
    const w = Math.hypot(a[0] - c[0], a[2] - c[2]);
    b.face([a, c, end, top], kerb, [
      [0, 0],
      [w, 0],
      [w, 0.205],
      [0, 0.205],
    ]);
  }
  let inner, outer;
  for (let i = 1; i < line.length; i++) {
    const count = Math.ceil(line[i].distanceTo(line[i - 1]) / 0.8);
    for (let j = i === 1 ? 0 : 1; j <= count; j++) {
      const p = line[i - 1].clone().lerp(line[i], j / count);
      const offset = offsets[i - 1].clone().lerp(offsets[i], j / count);
      const a = upright(p, offset, -1),
        c = upright(p, offset, 1);
      if (inner) {
        side(inner, a);
        side(c, outer);
        const top = [inner[1], a[1], c[1], outer[1]];
        b.face(
          top,
          kerb,
          top.map(([x, , z]) => [x, z]),
        );
      } else side(c, a);
      inner = a;
      outer = c;
    }
  }
  side(inner, outer);
}

// Victorian.glb supplies the roof, chutes, bridge, decks and the two
// ramp flights. Close the open joint at their turn and ease the 13 cm
// step at the foot down to the concrete over the end of eastPlayWalk.
function landings(b, fir, walls) {
  const a = [946.42, 964.75],
    c = [946.74, 964.94];
  b.floor([a, c, [946.99, 964.1]], -7.09, fir);
  b.wall(c, a, -7.256, 0.166, fir);
  b.line(a, c, -6.42, 0.07, 0.07, 0x2c3035);

  const end = [
    [952.2, -7.29, 966.3],
    [952.5, -7.29, 965.095],
  ];
  const toe = end.map(([x, , z]) => {
    const u = x + 0.58,
      v = z + 0.145;
    return [u, parkGrade(u, v) + 0.005, v];
  });
  b.face([end[0], toe[0], toe[1], end[1]], fir, [
    [0, 0],
    [0, 0.6],
    [1.24, 0.6],
    [1.24, 0],
  ]);
  for (const i of [0, 1]) {
    const [x, , z] = end[i];
    b.face(
      [end[i], toe[i], [x, -7.45, z]],
      fir,
      [
        [0, 0.16],
        [0.6, 0],
        [0, 0],
      ],
      [0, 1, 2],
    );
  }

  // Match the copper-green pickets on the short bridge. The existing
  // collision lines follow both handrails, but stop at the west deck.
  function pickets([x, z], [u, v], y, drop, bays) {
    for (let i = 1; i < 4 * bays; i++) {
      if (i % 4 === 0) continue; // red uprights
      const f = i / (4 * bays);
      b.box(
        x + f * (u - x),
        y - f * drop,
        z + f * (v - z),
        0.034,
        0.68,
        0.034,
        0x437269,
      );
    }
  }
  pickets([943.742, 961.714], a, -6.16, 0.595, 4);
  pickets([944.652, 960.906], [947.335, 963.927], -6.16, 0.595, 4);
  pickets(c, [952.202, 966.29], -6.755, 0.199, 4);
  pickets([947.028, 963.74], [952.498, 965.108], -6.755, 0.199, 4);

  const left = [938.828, 960.045],
    right = [940.081, 960.367];
  b.line(left, right, -5.8, 0.07, 0.07, 0x2c3035);
  pickets(left, right, -6.14, 0, 1);
  walls.between(-8.28, -5.89).add(left, right, 0.041, false);
}

export function eastPlayground({ group, walls }, t) {
  const b = new Build(Infinity);
  surface(b, t);
  edging(b, t);
  landings(b, t.wood, walls);
  for (const mesh of [...b.finish().children]) {
    let kind = mesh.material.name;
    if (mesh.isInstancedMesh) kind = "rails";
    if (mesh.material === t.grass) kind = "lawn";
    if (mesh.material === t.wood) {
      finishPark(mesh, "Park • silvered fir", t);
      kind = "landings";
    }
    if (kind === "sand" || kind === "approach") mesh.castShadow = false;
    mesh.name = "East playground · " + kind;
    mesh.matrixAutoUpdate = false;
    group.add(mesh);
  }
}
