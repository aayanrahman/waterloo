import { carolineBays, carolineHedges } from "./caroline-street.js";
import { officeParking } from "./columbia-offices.js";
import { bataviaBays } from "./columbia-batavia.js";
import { crossingBays } from "./columbia-crossing.js";
import { albertBays } from "./columbia-albert.js";
import { hubBays } from "./columbia-hub.js";
import { homeBays } from "./columbia-homes.js";
import { unitedShrubs } from "./united-grounds.js";
import { columbiaBays, columbiaShrubs } from "./columbia-courts.js";
import { kingBays as stationBays, spurShrubs } from "./ion-uptown-street.js";
import { townBays as northVillageBays, townShrubs as northShrubs } from "./clvn-grounds.js";
import { townBays as southVillageBays, townShrubs as southShrubs } from "./clvs-grounds.js";
import { lakeBays, lakeShrubs } from "./clv-grounds.js";
import { renisonBays, renisonShrubs } from "./ren-grounds.js";
import { stjBays, stjCycles, stjShrubs } from "./stj-bays.js";
import { optBays } from "./opt-parking.js";
import { cifBays } from "./cif-parking.js";
import { clinicCycles, clinicShrubs } from "./hs-site.js";
import { clippedHazelIndices } from "./lod-triangles.js";
import { ec5Planting } from "./ec5-court.js";
import { foodCourtBays } from "./campus-court-lot";
import { plazaBays, plazaShrubs } from "./plaza-lot.js";
import { lesterCars, cornerCars, hickoryCars } from "./lester-parallel.js";
import { residenceShrubs } from "./residence-planting.js";
import { marketFoliage } from "./market-floor.js";
import { marketBays } from "./market-parking.js";
import { lesterBays } from "./lester-parking.js";
import { phillipBays, societyBays } from "./phillip-bays.js";
import { environmentBikes, environmentShrubs } from "./environment-planting.js";
import { courtBikePoses, courtShrubs } from "./rock-court-dressing.js";
import { laneCycles, museumLaneGrade } from "./museum-lane-grade.js";
import { physicsBikePoses } from "./physics-court.js";
import { physicsGrade } from "./physics-grade.js";
import { driveBrush } from "./seagram-west.js";
import { southPlanting } from "./south-trees.js";
import { campusLotBays, fieldHouseBays, seagramBays } from "./seagram-parking.js";
import { bankBays, churchBays, kingBays, kingBikes, kingShrubs, williamBays } from "./king-street.js";
import { bauerBays } from "./bauer-parking.js";
import { civicBays, erbBays, knoxBays, uptownBays } from "./uptown-parking.js";
import { courtCycles, towerShrubs } from "./uwp-planting.js";
import { courtBays, uwpBays } from "./uwp-parking.js";
import { receivingBays, receivingCycles, southBays } from "./south-parking.js";
import { northBays } from "./north-bays.js";
import { terminalBays } from "./terminal-parking.js";
import { lotBCars } from "./lot-b.js";
import { bodyPaint, carFinish } from "./car-model.js";
import { setBikeModel } from "./bike-model.js";
import { axlePlane, parkOnSlope } from "./parking-grade.js";
import { parkCourt } from "./court-parking";
import { resurrectionPlanting } from "./resurrection-planting.js";
import { lionsBays, oldPostBays, resurrectionBays } from "./resurrection-parking.js";
import { parkWest } from "./west-parking";
import { north } from "./plaza-floor";
import { parkNorth, northLot } from "./north-lot";
import { eastGrade, plazaDatum, engineeringDatum } from "./east-grade.js";
import { station, rotation, levels } from "./engineering-floor.js";
import { engineeringHeight } from "./engineering.js";
import { chemistryGrade } from "./chemistry-grade";
import { distanceBatches } from "./detail";
import { courtTransport } from "./quantum-court";
import { rampFrame, heightAt } from "./science-court-floor.js";
import { courtPoint } from "./pac.js";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import * as T from "three";
import { Build, PI, rand, textures as tx } from "./build";
// Fit source meshes from their actual transformed bounds. Retain authored normals and UVs.
// Vehicle sources have separate primitives for details such as individual
// wheel rims. Bake those transforms once and submit one draw per material.
const sources = new WeakMap();
const horizontal = new T.Matrix4();
function mergeParts(root) {
  if (sources.has(root)) return sources.get(root);
  const groups = new Map();
  root.traverse((o) => {
    if (!o.isMesh) return;
    if (!groups.has(o.material)) groups.set(o.material, []);
    const part = o.geometry.clone();
    // Quantized source coordinates saturate outside [-1,1] when transformed.
    for (const key of ["position", "normal"]) {
      const a = part.attributes[key];
      if (!a || a.array instanceof Float32Array) continue;
      const values = new Float32Array(a.count * 3);
      for (let j = 0; j < a.count; j++)
        values.set([a.getX(j), a.getY(j), a.getZ(j)], j * 3);
      part.setAttribute(key, new T.BufferAttribute(values, 3));
    }
    part.applyMatrix4(o.matrixWorld);
    groups.get(o.material).push(part);
  });
  const parts = Array.from(groups, ([material, list]) => ({
    material,
    geometry: list.length === 1 ? list[0] : mergeGeometries(list),
  }));
  sources.set(root, parts);
  return parts;
}
// A clipped parking hedge is only waist high. Reuse whole sprays from
// the hazel atlas, with a broader silhouette and no interior stem mesh.
// Sample complete pairs of triangles to retain their UVs and tint.
export function clippedHazel(model) {
  const leaves = mergeParts(model.scene).find(({ material }) =>
    material.name?.includes("hazel_leaves"),
  );
  if (!leaves?.geometry.index) return model;
  const { geometry, material } = leaves;
  const { position } = geometry.attributes;
  const indices = clippedHazelIndices(geometry.index);
  const small = new T.BufferGeometry();
  for (const key of ["normal", "uv", "color", "position"]) {
    const attr = geometry.attributes[key];
    if (!attr) continue;
    const dest = new T.BufferAttribute(
      new Float32Array(indices.length * attr.itemSize),
      attr.itemSize,
    );
    indices.forEach((j, i) => {
      for (let k = 0; k < attr.itemSize; k++)
        dest.setComponent(i, k, attr.getComponent(j, k));
    });
    small.setAttribute(key, dest);
  }
  const p = small.attributes.position;
  const v = new T.Vector3(),
    centre = new T.Vector3();
  for (let i = 0; i < indices.length; i += 6) {
    centre.fromBufferAttribute(position, indices[i]);
    centre.lerp(v.fromBufferAttribute(position, indices[i + 2]), 0.5);
    for (let j = i; j < i + 6; j++) {
      v.fromBufferAttribute(p, j).lerp(centre, -1.34);
      p.setXYZ(j, v.x, v.y, v.z);
    }
  }
  return { scene: new T.Mesh(small, material) };
}

export function placeCopies(
  world,
  model,
  poses,
  length,
  axis = "z",
  heightScale = 1,
) {
  const root = model.scene;
  root.updateMatrixWorld(true);
  const bounds = new T.Box3().setFromObject(root, true);
  const size = bounds.getSize(new T.Vector3()),
    center = bounds.getCenter(new T.Vector3());
  const fit = length / Math.max(size.z, size.x);
  const align = (axis === "z") === size.z > size.x ? 0 : PI / 2;
  const batch = new T.Group();
  const matrices = poses.map(([x, z, angle, scale = 1, , y = 0.033, slope]) =>
    new T.Matrix4()
      .makeRotationY(align + angle)
      .premultiply(slope ?? horizontal)
      .scale(
        new T.Vector3().set(
          fit * scale,
          fit * scale * heightScale,
          fit * scale,
        ),
      )
      .setPosition(x, y, z)
      .multiply(
        new T.Matrix4().makeTranslation(-center.x, -bounds.min.y, -center.z),
      ),
  );
  const parts = mergeParts(root);
  const car = parts.some((o) => /^paint(_body)?$/.test(o.material.name));
  // The distance meshes retain the same paint, glazing and tire maps.
  // Their wheel arches and window edges are fitted together offline.
  const far = car && model.scenes?.[1];
  const lod = new Map();
  if (far) {
    far.updateMatrixWorld(true);
    for (const { material, geometry } of mergeParts(far))
      lod.set(material.name, geometry);
  }
  for (const o of parts) {
    const painted = bodyPaint(o.material.name);
    const mat =
      car || painted || o.material.transmission
        ? carFinish(o.material)
        : o.material.clone();
    if (!car && /gap|trim|mirror|lamp|light/.test(mat.name)) {
      mat.polygonOffset = true;
      mat.polygonOffsetUnits = -1;
    }
    const mesh = new T.InstancedMesh(o.geometry, mat, poses.length);
    if (lod.has(mat.name)) mesh.userData.parkedLOD = lod.get(mat.name);
    matrices.forEach((m, i) => {
      mesh.setMatrixAt(i, m);
      if (painted) mesh.setColorAt(i, new T.Color(poses[i][4]));
    });
    mesh.castShadow = mesh.receiveShadow = true;
    batch.add(mesh);
  }
  batch.userData.center = new T.Box3()
    .setFromObject(batch)
    .getCenter(new T.Vector3());
  batch.userData.range = length > 3 ? 135 : 82;
  world.group.add(batch);
  const bike = batch.children.some((mesh) =>
    mesh.material.name.includes("bicycle"),
  );
  distanceBatches(world, batch, bike ? "bike" : car ? "car" : "shrub");
  return batch;
}
function vehicles(world, model, poses, length) {
  const batch = placeCopies(world, model, poses, length);
  world.fleet.register(model, poses, length, batch);
}
export function dress(world, models) {
  courtTransport(world, models, placeCopies, vehicles);
  const colors = [
    0x294150, 0xc7cfce, 0x762526, 0x232a31, 0x697378, 0xddd9cc, 0x233b53,
  ];
  const bikes = [];
  for (let i = 0; i < 10; i++)
    bikes.push([
      243.2 + i * 1.15,
      -113.05 + rand() * 0.5,
      rand() * 0.38 - 0.22 + (i % 2 ? PI : 0),
      0.93 + rand() * 0.11,
      colors[i % 7],
    ]);
  for (let i = 0; i < 4; i++)
    bikes.push([
      244 + i * 1.34,
      -102.84,
      PI + rand() * 0.3,
      0.96,
      colors[(i + 3) % 7],
    ]);
  const westBikes = [
    [70.92, 232.61, 1.961],
    [70.32, 233.73, -1.136],
    [70.18, 234.9, -1.105],
    [69.71, 236.26, 1.808],
    [69.13, 237.48, 1.92],
    [73.55, 234.13, -1.348],
    [73.11, 235.43, 1.741],
    [72.611, 237.49, -1.269],
    [72.126, 239.08, 1.871],
    [71.09, 242.08, 2.202],
    [70.683, 243.24, -1.251],
    [69.14, 248.02, 2.156],
    [68.418, 250.38, 1.971],
    [175.34, -118.261, 0.03],
    [176.53, -118.51, 0.16],
    [177.65, -118.08, 3.26],
    [29.22, -300.312, 0.131],
    [30.126, -300.556, 3.263],
    [30.91, -300.227, 0.053],
    [31.96, -300.31, -0.146],
    [74.338, -322.727, 1.42],
    [74.528, -321.87, 1.76],
    [74.537, -320.51, -1.351],
    [74.819, -319.691, 1.67],
    [74.834, -318.651, 1.46],
    [-30.613, -361.409, 0.09],
    [-29.063, -361.724, 3.251],
    [-27.576, -361.352, 0.207],
    [180.21, -117.475, 0.3],
    [181.13, -117.441, 0.11],
    [182.02, -117.189, 0.29],
    [183.64, -116.911, 3.38],
    [186.22, -116.245, -2.79],
    [188.15, -115.836, 0.043],
    [189.37, -115.48, 0.15],
    [181.33, -103.171, -0.57],
    [184.57, -103.48, 3.26],
    [185.78, -103.38, 3.02],
    [187.157, -103.323, 3.261],
    [245.438, -115.514, 3.094],
    [246.431, -115.71, 0.113],
    [248.191, -116.136, 2.797],
    [250.54, -116.868, -0.132],
    [251.511, -116.866, 0.068],
    [252.57, -116.993, 0.112],
    [254.39, -117.244, -0.099],
    [255.27, -117.305, 0.097],
    [256.48, -117.362, -0.095],
    [257.45, -117.701, -0.32],
    [258.566, -117.847, 3.12],
    [260.102, -118.277, 0.1],
    [260.997, -118.277, 2.971],
    [261.633, -120.761, 1.47],
    [261.623, -121.634, -1.73],
    [250.888, -102.836, 0.29],
    [251.744, -102.937, 0.169],
    [253.058, -102.696, 3.144],
    [235.967, -158.171, 0.235],
    [236.755, -158.133, -0.009],
    [237.511, -158.316, 3.183],
    [238.482, -158.525, 0.122],
  ];
  for (const [i, [x, z, rot]] of westBikes.entries())
    bikes.push([x, z, rot, 0.98, colors[i % colors.length]]);
  // Visibility is evaluated at each batch centre. A single centre for
  // both ends of campus would cull the bikes next to the player.
  for (const [u, v, a, paint] of [
    [-11.159, -1.496, 0.417, 0x96361f],
    [-9.085, -1.672, 3.54, 0x3a444b],
    [-8.106, -1.511, -0.173, 0x8496a2],
    [-6.916, -1.687, 0.112, 0x2a3d4d],
    [-4.977, -1.493, 3.383, 0xc9c8c3],
    [-2.789, -1.55, 0.192, 0x565c62],
  ]) {
    bikes.push([
      ...rampFrame.point(u, v),
      rampFrame.angle + a,
      0.982,
      paint,
      0.051,
    ]);
  }
  // Individual cycles on the C2 drive and behind the grass bank.
  for (const [x, z, a, c] of [
    [164.254, -54.187, 1.857, 0x222525],
    [164.049, -53.533, 1.665, 0x483740],
    [111.986, -47.439, -0.468, 0x142f33],
    [112.934, -47.466, -0.154, 0x742c22],
    [114.891, -47.452, -0.313, 0x4b647b],
    [112.987, -39.198, 3.027, 0x15181d],
    [114.685, -39.266, 2.857, 0x546478],
    [115.365, -39.183, 3.083, 0x474844],
    [101.362, -47.277, 0.26, 0x34475e],
    [102.738, -47.43, -0.252, 0x591c23],
  ])
    bikes.push([x, z, a, 0.972, c, chemistryGrade(x, z) + 0.034]);
  // E5. Cycles in the two banks visible from the rail crossing.
  for (const [x, z, a, c] of [
    [341.12, -37.846, -0.116, 0x20242b],
    [342.19, -37.818, 3.281, 0x789199],
    [344.11, -37.824, 0.053, 0x43545a],
    [345.25, -37.886, 3.193, 0x23494a],
    [346.21, -37.93, 3.048, 0x202326],
    [351.98, -27.021, 3.012, 0x687277],
    [353.08, -26.874, 0.069, 0x85321b],
    [354.97, -26.91, 3.219, 0x343439],
  ])
    bikes.push([x, z, a, 0.937, c, engineeringHeight(x, z) + 0.056]);
  for (const [x, z, dir, size, paint] of laneCycles)
    bikes.push([x, z, dir, size, paint, museumLaneGrade(x, z) + 0.033]);
  bikes.push(...receivingCycles());
  bikes.push(...courtCycles());
  // Single cycle leaning against the middle hoop in the E3 loading court.
  bikes.push([318.498, 57.191, PI * 0.521, 0.991, 0x262b2d, 1.131]);
  // The small rack between the four spaces beside E7 and the service gate.
  for (const [x, z, dir, c] of [
    [451.34, 3.617, 0.129, 0x303134],
    [452.844, 3.668, 3.172, 0x853e29],
    [456.404, 3.48, 3.107, 0x2b506a],
    [458.626, 3.515, 0.17, 0x4c514d],
  ]) {
    bikes.push([x, z, dir, 0.969, c, engineeringDatum + 0.041]);
  }
  for(const [x,z,a,scale,paint,y,normal] of [...physicsBikePoses(), ...courtBikePoses(), ...environmentBikes()]){
    const slope=new T.Matrix4().makeRotationFromQuaternion(
      new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),normal)
    );
    bikes.push([x,z,a,scale,paint,y,slope]);
  }
  for (const plot of environmentShrubs()) {
    const bed = placeCopies(world, models[3], plot, 2.72, "x", 0.824);
    bed.userData.range = 96;
  }
  placeCopies(world, models[3], residenceShrubs, 1.49, "z", 1.21);
  const grove = placeCopies(world, models[3], courtShrubs(), 2.72, "x", 0.82);
  grove.userData.range = 92;
  const garden=placeCopies(world,models[3],[
    [112.51,138.217,-1.04,.981],
    [112.71,139.623,.93,1.13],
    [114.472,142.09,1.472,.789],
    [116.052,143.439,1.287,.926],
    [117.911,143.16,-.614,.619],
    [118.822,141.064,-.742,.969],
    [119.09,139.209,.198,.829],
    [120.974,138.331,-.021,.77],
    [124.012,139.113,.017,1.249],
    [126.586,139.827,.916,1.102],
    [132.228,140.277,-.182,1.218],
    [134.267,140.131,-.884,1.083],
    [135.638,139.654,.041,.736],
    [136.309,138.845,-.471,.84]
  ].map(([x,z,a,w])=>[x,z,a,w,null,physicsGrade(x,z)-.114]),2.712,"x",.75);
  garden.userData.range=92;
  bikes.push(...kingBikes());
  bikes.push(...stjCycles());
  bikes.push(...clinicCycles());
  const racks = new Map();
  for (const pose of bikes) {
    const key = Math.round(pose[0] / 85) + "," + Math.round(pose[1] / 85);
    if (!racks.has(key)) racks.set(key, []);
    racks.get(key).push(pose);
  }
  setBikeModel(models[0], 1.75);
  world.bikes = [];
  for (const rack of racks.values()) {
    const batch = placeCopies(world, models[0], rack, 1.75);
    rack.forEach(([x, z, angle, , paint, y = 0.033], index) =>
      world.bikes.push({ x, z, angle, y, paint, kind: "bike", batch, index }),
    );
  }

  // Cars in the Sedra bay are visible from the E5 touch table and west
  // path. Keep them in their own cell so the plaza cars can disappear.
  placeCopies(
    world,
    models[1],
    [[...station(95, 404), rotation, 0.972, 0x272827, levels[0] + 0.008]],
    4.59,
  );
  placeCopies(
    world,
    models[2],
    [
      [
        ...station(179, 433),
        rotation + 0.027,
        0.946,
        0xeeeeec,
        levels[0] + 0.008,
      ],
    ],
    4.59,
  );
  const parking = [[], []],
    shadows = new Build();
  for (const [u, v, a] of [
    [95, 404, rotation],
    [179, 433, rotation + 0.027],
  ]) {
    const [x, z] = station(u, v);
    shadows.contact(x, z, 3.551, 6.038, levels[0] + 0.019, a);
  }
  parkNorth(parking);
  parkWest(parking);
  parkCourt(parking);
  // Ring Road short-stay bays. Keep the two accessible spaces and the
  // bus hatch clear. Append to the last batch to preserve existing IDs.
  parkOnSlope(parking, 1, 275.313, -155.448, 0.094, 0xc5cccd);
  parkOnSlope(parking, 1, 276.529, -142.928, 0.113, 0x394459);
  parkOnSlope(parking, 1, 277.85, -130.261, 0.109, 0x4c5050);
  placeCopies(
    world,
    models[3],
    [
      [46.448, 4.759, 0.34, 1.174],
      [45.119, 3.115, 1.83, 0.893],
      [48.114, 3.227, 2.507, 1.171],
      [45.488, 5.348, 0.1, 1.018],
      [49.513, -1.891, 1.435, 0.908],
      [49.201, -2.863, 0.811, 1.069],
      [49.381, -4.489, 1.614, 0.886],
      [49.112, -5.787, 0.48, 1.254],
      [49.401, -6.955, 2.39, 1.072],
      [49.214, -8.154, 1.61, 0.996],
      [49.33, -9.213, 2.48, 1.112],
      [49.115, -10.443, 1.74, 1.095],
    ].map(([x, z, a, k]) => [
      ...north.point(x, z),
      a,
      k,
      null,
      plazaDatum + 0.065,
    ]),
    1.753,
  );
  // Lot B. The west row faces E6 and the south row backs onto the fence.
  const lot = [[], []];
  for (const [m, x, z, a, paint] of lotBCars) {
    const { slope, height } = axlePlane(x, z, a);
    lot[m].push([x, z, a, 0.984, paint, height + 0.026, slope]);
  }
  for (let i = 0; i < 2; i++)
    vehicles(world, models[i + 1], lot[i], 4.59 + 0.163 * i);
  placeCopies(
    world,
    models[3],
    [
      [464.028, -23.015, 1.336, 0.921],
      [464.361, -21.226, 0.744, 1.155],
      [464.761, -20.172, 2.06, 0.737],
      [464.026, -15.724, 2.711, 0.694],
      [464.765, -14.169, 3.12, 0.866],
      [465.259, -12.881, 0.436, 0.912],
      [464.79, -2.362, 0.862, 0.816],
      [465.411, -1.279, 1.81, 0.854],
      [465.394, 0.038, 2.97, 0.786],
      [465.105, 5.697, 0.842, 1.116],
      [465.492, 7.284, 1.821, 0.801],
      [465.591, 8.642, 0.219, 1.038],
      [465.761, 10.031, 2.652, 1.091],
      [465.691, 11.468, 0.866, 0.941],
      [465.871, 12.695, 1.047, 0.839],
      [449.95, -2.874, 0.718, 0.791],
      [452.352, -2.414, 1.313, 0.826],
      [454.38, -2.729, 2.84, 0.945],
      [458.883, -3.447, 2.089, 0.813],
      [499.604, 17.147, 0.651, 0.899],
      [500.941, 17.381, 0.315, 0.963],
      [504.454, 17.802, 1.763, 1.129],
    ].map(([x, z, a, s]) => [x, z, a, s, null, engineeringDatum - 0.013]),
    1.977,
  );
  world.group.add(shadows.finish());
  parking.forEach((p, i) => vehicles(world, models[1 + i], p, 4.62 + i * 0.14));
  // Register new lots after both established vehicle batches. Existing
  // multiplayer bay IDs are positions in the registration sequence.
  terminalBays().forEach((p, i) =>
    vehicles(world, models[1 + i], p, 4.62 + i * 0.14),
  );
  const serviceBays = [
    [207.11, -2.48, 0.017, 0xe5e6e0],
    [207.213, 7.239, PI - 0.031, 0xbfc7cb],
  ].map(([x, z, a, paint]) => {
    const { slope, height } = axlePlane(x, z, a, museumLaneGrade);
    return [x, z, a, 0.986, paint, height + 0.033, slope];
  });
  vehicles(world, models[2], serviceBays, 4.76);
  northBays().forEach((p, i) =>
    vehicles(world, models[1 + i], p, 4.62 + i * 0.14),
  );
  southBays().forEach((p, i) =>
    vehicles(world, models[1 + i], p, 4.62 + i * 0.14),
  );
  uwpBays().forEach((p, i) =>
    vehicles(world, models[1 + i], p, 4.62 + i * 0.14),
  );
  phillipBays().forEach((p, i) =>
    vehicles(world, models[1 + i], p, 4.62 + i * 0.14),
  );
  bauerBays().forEach((p, i) =>
    vehicles(world, models[1 + i], p, 4.62 + i * 0.14),
  );
  lesterBays().forEach((p, i) =>
    vehicles(world, models[1 + i], p, 4.62 + i * 0.14),
  );
  receivingBays().forEach((p, i) =>
    vehicles(world, models[1 + i], p, 4.62 + i * 0.14),
  );
  marketBays().forEach((p, i) =>
    vehicles(world, models[1 + i], p, 4.62 + i * 0.14),
  );
  for (const lot of [
    seagramBays(), fieldHouseBays(), campusLotBays(), lesterCars(), cornerCars(), foodCourtBays(), plazaBays(),
    courtBays(), columbiaBays(), kingBays(),
    resurrectionBays(), officeParking(), hickoryCars(), stationBays(),
    uptownBays(), homeBays(), renisonBays(), bankBays(),
    erbBays(), stjBays(), cifBays(), hubBays(),
    oldPostBays(), lakeBays(), societyBays(), albertBays(),
    williamBays(), carolineBays(), southVillageBays(), civicBays(),
    crossingBays(), lionsBays(), bataviaBays(), optBays(), churchBays(),
    knoxBays(), northVillageBays(),
  ]) {
    lot.forEach((p, i) =>
      vehicles(world, models[1 + i], p, 4.62 + i * 0.14),
    );
  }
  world.fleet.finish();
  placeCopies(world, models[3], renisonShrubs, 1.425);
  placeCopies(world, models[3], lakeShrubs, 1.299);
  placeCopies(world, models[3], southShrubs, 1.299);
  placeCopies(world, models[3], northShrubs, 1.299);
  southPlanting(world, models[3], placeCopies);
  driveBrush(world, models[3], placeCopies);
  placeCopies(world, models[3], marketFoliage(), 1.487);
  const hazel = clippedHazel(models[3]);
  placeCopies(world, hazel, [...spurShrubs(), ...carolineHedges()], 2.24, "z", 1.43);
  resurrectionPlanting(world, hazel, placeCopies);
  placeCopies(world, hazel, unitedShrubs(), 1.86).userData.range = 86;
  placeCopies(world, hazel, kingShrubs(), 1.78).userData.range = 92;
  placeCopies(world, hazel, [...plazaShrubs(), ...columbiaShrubs()], 1.61);
  placeCopies(world, hazel, stjShrubs(), 1.417);
  placeCopies(world, hazel, clinicShrubs(), 1.319);
  placeCopies(world, hazel, ec5Planting(), 1.45);
  towerShrubs(world, hazel, placeCopies);

  // Low clipped hedge against the stones. Its roots follow the slope
  // under the bike terrace, so the two ends sit at different heights.
  const hedge = [
    [-12.04, 1.461],
    [-11.08, 1.545],
    [-10.259, 1.64],
    [-9.542, 1.561],
    [-8.72, 1.63],
    [-7.949, 1.776],
    [-7.06, 1.531],
    [-6.34, 1.572],
    [-5.54, 1.616],
    [-4.67, 1.532],
    [-3.844, 1.545],
    [-3.098, 1.437],
  ].map(([u, v], i) => [
    ...rampFrame.point(u, v),
    1.67 * i,
    0.82 + (i % 3) * 0.06,
    null,
    heightAt(u, v) - 0.061,
  ]);
  placeCopies(world, models[3], hedge, 1.832);
  // Short hedge below the narrow lights on the 2134 return.
  const shopHedge = [
    [327.787, 80.625, 0.22, 0.953],
    [328.529, 80.639, 2.687, 1.054],
    [329.218, 80.546, 0.789, 1.107],
    [329.972, 80.602, 1.309, 1.035],
    [330.692, 80.568, 0.147, 1.026],
    [331.257, 80.601, 2.545, 0.962],
  ];
  placeCopies(
    world,
    models[3],
    shopHedge.map(([x, z, a, s]) => [x, z, a, s, null, eastGrade(x, z) - 0.036]),
    1.598,
    "z",
    1.211,
  );
  // The low north stair planter is raised above the diagonal walk.
  const stairBeds = [
    [351.629, -37.869, 0.724, 0.632],
    [352.48, -37.428, 0.84, 0.632],
    [353.103, -38.058, 0.793, 0.632],
    [353.968, -37.825, 0.963, 0.632],
    [354.471, -37.462, 0.725, 0.632],
    [356.619, -44.429, 0.796, 0.197],
    [362.47, -50.36, 0.744, 0.197],
  ];
  placeCopies(
    world,
    models[3],
    stairBeds.map(([x, z, k, h], i) => [
      x,
      z,
      i * 2.06,
      k,
      null,
      engineeringDatum + h,
    ]),
    1.51,
  );
  const westBank = [
    [356.8, -23.1, 1.18],
    [357.34, -21.7, 0.962],
    [357.62, -20.3, 0.88],
    [358.92, -19.47, 0.842],
    [359.274, -20.53, 0.936],
    [358.17, -22.149, 0.814],
    [358.65, -17.45, 0.931],
    [359.24, -16.29, 0.874],
    [359.68, -14.98, 0.895],
    [359.03, -14.23, 0.784],
    [358.91, -13, 0.971],
    [359.65, -11.945, 0.808],
    [359.86, -10.521, 0.738],
    [359.435, -10.012, 0.822],
    [360.05, -8.709, 0.752],
    [357.55, -15.254, 0.87],
    [357.74, -14.15, 0.764],
    [357.667, -12.958, 0.782],
    [356.96, -20.47, 0.771],
    [357.28, -19.18, 0.849],
    [357.53, -18.07, 0.689],
    [360.35, -5.28, 0.722],
    [360.22, -3.996, 0.699],
    [360.14, -2.74, 0.657],
    [360.5, 0.186, 0.708],
    [360.33, 1.229, 0.721],
    [360.58, 2.519, 0.815],
  ];
  placeCopies(
    world,
    models[3],
    westBank.map(([x, z, k], i) => [
      x,
      z,
      i * 2.786,
      k,
      null,
      engineeringHeight(x, z) - 0.145,
    ]),
    1.51,
  );
  const canopy = [
    [-35.42, 40.275],
    [-34.55, 40.726],
    [-33.397, 40.633],
    [-31.562, 40.117],
    [-30.685, 40.353],
    [-30.06, 41.721],
    [-33.086, 39.534],
    [-31.843, 38.927],
    [-26.186, 52.804],
    [-24.845, 53.426],
    [-23.228, 54.172],
    [-22.052, 54.498],
    [0.637, 76.983],
    [1.85, 77.685],
    [3.394, 78.611],
    [5.552, 80.442],
    [6.465, 81.38],
    [7.69, 82.189],
    [9.21, 83.266],
    [9.739, 84.786],
    [11.483, 85.678],
    [12.338, 86.442],
    [13.596, 86.935],
    [14.231, 88.168],
    [15.442, 88.687],
    [16.666, 89.524],
    [17.93, 88.976],
    [18.794, 88.939],
    [19.929, 88.177],
  ];
  placeCopies(
    world,
    models[3],
    canopy.map(([x, z], j) => [x, z, j * 2.673, 0.71 + 0.04 * (j % 4)]),
    1.514,
  );
  const corner = [
    [30.753, 38.571],
    [31.614, 39.281],
    [32.383, 38.365],
    [33.5, 38.67],
    [35, 38.9],
    [36, 38.33],
    [37.45, 39.2],
    [38.78, 38.72],
    [39.41, 37.2],
    [40.13, 35.87],
    [39.51, 34.14],
    [41.54, 33.48],
    [41.21, 35.38],
    [41.51, 38.54],
    [41.28, 40.14],
  ];
  placeCopies(
    world,
    models[3],
    corner.map(([u, v], i) => [
      ...courtPoint(u, v),
      i * 1.42,
      0.92 + (i % 3) * 0.091,
      null,
      -0.317,
    ]),
    1.962,
  );
  for (const [x, z, n, angle] of [
    [-51.3, -359.157, 15, 0.004],
    [-35.11, -359.161, 7, 0.016],
    [-67.891, -283.665, 20, -0.047],
    [-66.814, -282.163, 15, -0.03],
    [-63.057, -280.793, 8, 0.035],
    [-39.039, -269.319, 5, 1.408],
    [14.572, -329.883, 5, 0.083],
    [16.157, -328.53, 4, 0.412],
    [24.219, -333.183, 5, -0.84],
    [18.254, -322.841, 10, -0.838],
    [10.207, -326.037, 7, 0.765],
    [-15.33, -338.826, 11, 0.017],
    [40.895, -302.271, 6, 0.713],
    [43.14, -301.285, 3, 0.87],
    [41.944, -343.968, 7, -0.884],
    [35.743, -348.327, 5, -1.468],
    [52.318, -293.771, 6, 0.034],
    [72.99, -312.414, 4, 0.63],
    [55, 218.62, 8, PI],
    [79.32, 219.34, 8, 0],
    [410, 1, 10, 0.2],
    [-105.764, -94.001, 5, 0.46],
    [-95, -87, 7, 0.739],
    [-75.7, -68.3, 6, 0.739],
    [109, -191, 8, 0],
  ]) {
    const beds = [];
    for (let i = 0; i < n; i++)
      beds.push([
        x + i * Math.cos(angle),
        z + i * Math.sin(angle),
        rand() * 6,
        0.58 + rand() * 0.45,
        null,
        (eastGrade(x + i * Math.cos(angle), z - i * Math.sin(angle)) ?? 0) +
          0.033,
      ]);
    placeCopies(world, models[3], beds, 1.67);
  }
}
export { northLot as plazaFloor };
