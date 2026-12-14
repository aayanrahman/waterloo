import * as T from "three";
import { glazing } from "./glazing.js";
import { canvas } from "./build.js";
import { parkGrade } from "./park-grade.js";
import { waterSurface, creekTime, fountainAt } from "./water-surface.js";

// Existing scanned materials use metre repeats. The GLBs contain no
// duplicate texture images, only metres divided by the capture width.
const palette = {
  "worn road": ["road", 1.12, 1.103, 1.126, 0.186],
  "broom finish": ["path", 1.137, 1.089, 1.031, 0.236],
  "traffic kerb": ["pebbled", 2.352, 2.267, 2.156, 0.237],
  boulevard: ["grass", 0.719, 0.97, 0.819, 0.273],
  "rink block": ["stone", 1.584, 1.417, 1.338, 0.219],
  "rink white": ["pebbled", 3.237, 3.341, 3.579, 0.091],
  felt: ["road", 0.822, 0.816, 0.81, 0.117],
  "stadium turf": ["grass", 0.182, 1.064, 1.228, 0.105],
  endzone: ["pebbled", 0.67, 0.156, 1.19, 0.077],
  "smooth parge": ["pebbled", 2.28, 2.41, 2.65, 0.168],
  "arena apron": ["road", 0.884, 0.871, 0.911, 0.213],
  blacktop: ["road", 0.797, 0.802, 0.816, 0.146],
  "copper brown": ["brick", 0.934, 0.722, 0.71, 0.236],
  "charcoal rubber": ["pebbled", 0.46, 0.489, 0.559, 0.197],
  "moss rubber": ["pebbled", 0.427, 1.113, 0.809, 0.196],
  "sunflower rubber": ["pebbled", 2.918, 1.874, 0.53, 0.166],
  corn: ["wood", 1.418, 1.22, 0.681, 0.202],
  "artificial grass": ["grass", 0.54, 1.36, 0.87, 0.27],
  "wet apron": ["path", 1.48, 1.56, 1.59, 0.141],
  "buff edging": ["stone", 1.486, 0.972, 0.692, 0.308],
  "shade cloth": ["road", 0.61, 0.59, 0.528, 0.13],
  hardscape: ["road", 0.86, 0.893, 0.95, 0.19],
  "ball dirt": ["ballast", 3.24, 2.17, 1.68, 0.14],
  "muted green": ["pebbled", 0.754, 1.917, 1.386, 0.14],
  "blue hardcourt": ["pebbled", 0.427, 1.157, 2.299, 0.16],
  "batting mat": ["grass", 1.007, 0.817, 0.724, 0.213],
  "teak shingle": ["shingle", 0.64, 0.457, 0.489, 0.291],
  "tensile white": ["pebbled", 3.231, 3.809, 3.814, 0.065],
  windscreen: ["pebbled", 0.144, 2.047, 1.73, 0.099],
  "ivory block": ["stone", 1.853, 1.786, 1.421, 0.211],
  "butter brick": ["stone", 2.06, 1.935, 1.414, 0.139],
  "auburn oak": ["wood", 0.811, 0.572, 0.408, 0.418],
  "weathered boards": ["wood", 0.29, 0.54, 1.07, 0.54],
  "loft boards": ["wood", 0.44, 0.87, 1.9, 0.54],
  "enamel green": ["shingle", 0.128, 1.034, 0.917, 0.322],
  "smoke shingle": ["shingle", 0.398, 0.728, 0.872, 0.31],
  membrane: ["stone", 0.71, 0.7, 0.67, 0.32],
  "fine cast": ["stone", 1.69, 1.62, 1.47, 0.43],
  aggregate: ["pebbled", 2.69, 2.59, 2.34, 0.26],
  "cut stone": ["stone", 1.1, 1.05, 1.01, 0.64],
  limestone: ["streambed", 1.94, 1.79, 1.62, 0.44],
  erratics: ["streambed", 1.51, 1.41, 1.33, 0.36],
  granite: ["slateTile", 0.49, 0.52, 0.55, 0.26],
  cedar: ["wood", 1.01, 0.65, 0.44, 0.44],
  "silvered fir": ["wood", 0.94, 1.03, 1.17, 0.33],
  "mill oak": ["wood", 0.34, 0.29, 0.27, 0.72],
  "weathered steel": ["stone", 0.58, 0.254, 0.143, 0.118],
  "grey bark": ["bark", 0.67, 0.58, 0.48, 0.71],
  shake: ["shingle", 0.72, 0.52, 0.43, 0.48],
  pavers: ["pavers", 1.06, 1.01, 0.99, 0.4],
};
// Perforations and narrow pickets are cutouts. They cost two triangles
// between supports, including the view back through the guard from shore.
const screens = new Map();
function screen(label) {
  if (screens.has(label)) return screens.get(label);
  const pickets = label === "balusters";
  const map = canvas(128, 128, (g, n) => {
    g.strokeStyle = "#fff";
    g.lineWidth = pickets ? 4.7 : label === "net black" ? 2.4 : 1.46;
    g.beginPath();
    if (pickets)
      for (let k = 0; k < 8; k++) {
        g.moveTo(k * 16 + 8, 0);
        g.lineTo(k * 16 + 8, n);
      }
    else
      for (let k = -8; k <= 8; k++) {
        g.moveTo(0, 16 * k);
        g.lineTo(n, n + 16 * k);
        g.moveTo(0, n + 16 * k);
        g.lineTo(n, 16 * k);
      }
    g.stroke();
  });
  map.wrapS = map.wrapT = T.RepeatWrapping;
  map.repeat.set(
    label === "backstop mesh" ? 1.72 : 1,
    label === "backstop mesh" ? 1.72 : 1,
  );
  map.anisotropy = 4;
  // Stadium and park meshes stream separately and reuse these cutouts.
  map.userData.sharedCampus = true;
  screens.set(label, map);
  return map;
}
// fine cast and hardscape are shared with other parks. Bauer's skate
// deck gets its own broom-concrete clone so those parks stay tan.
export function bauerSkate(o, name, t) {
  if (name !== "Park • hardscape" && name !== "Park • fine cast") return;
  const m = (o.material = t.path.clone());
  m.name = "Bauer skate concrete";
  m.color.setRGB(1.45, 1.48, 1.52);
  m.roughness = 0.86;
  m.metalness = 0;
  if (m.normalMap) m.normalScale.setScalar(0.2);
}

export function finishPark(o, name, t) {
  const kind = name.slice("Park • ".length);
  const p = palette[kind];
  if (p) {
    const [base, r, g, b, strength] = p;
    const m = (o.material = t[base].clone());
    m.name = name;
    m.color.setRGB(r, g, b);
    if (m.normalMap) m.normalScale.setScalar(strength);
    if (
      ["shade cloth", "tensile white", "windscreen", "moss rubber"].includes(
        kind,
      )
    )
      m.side = T.DoubleSide;
    if (kind === "tensile white") m.emissive.setHex(0x494b4b);
    if (kind === "wet apron") {
      m.envMap = t.windows.envMap;
      m.envMapIntensity = 0.89;
      m.roughness = 0.287;
    }
    if (kind === "granite") m.roughness = 0.29;
    if (kind === "weathered steel") {
      m.metalness = 0.26;
      m.roughness = 0.63;
    }
    if (kind === "shake" || kind === "enamel green") m.side = T.DoubleSide;
  } else if (
    [
      "balusters",
      "screen",
      "nets",
      "net black",
      "backstop mesh",
      "diamond mesh",
    ].includes(kind)
  ) {
    const m = o.material;
    m.map = screen(kind);
    m.side = T.DoubleSide;
    m.alphaTest = 0.39;
  } else if (["rills", "spillway"].includes(kind)) {
    const m = (o.material = waterSurface(t.water));
    m.name = name;
    m.color.set(kind === "rills" ? 0x34515e : 0xabc7cb);
    m.envMapIntensity = kind === "rills" ? 1.185 : 0.63;
  } else if (
    ["twilight glass", "amber glass", "gold frit", "champagne frit"].includes(
      kind,
    ) ||
    kind.startsWith("thermal ")
  ) {
    o.material.envMap = t.windows.envMap;
    o.material.envMapIntensity = 1.57;
    if (kind.startsWith("thermal ")) glazing(o.material);
  } else if (
    [
      "foliage",
      "wine",
      "reed",
      "shrubs",
      "playground tube",
      "butterfly black",
      "monarch orange",
      "monarch red",
      "soft white",
    ].includes(kind)
  ) {
    o.material.side = T.DoubleSide;
  }
}

// Heights above the survey include the stainless nozzle plates in Bauer.glb.
const padJets = [
  // x, z, rise, spread, droplets
  [490.79, 903.56, 0.56, 0.24, 26],
  [498.3, 910.63, 0.394, 0.34, 19],
  [501.92, 905.87, 1.137, 0.332, 37],
  [503.42, 913.9, 0.91, 0.22, 32],
  [493.7, 911.73, 0.47, 0.29, 22],
  [506.47, 912.63, 0.68, 0.203, 32],
  [505.11, 901.93, 0.54, 0.24, 26],
];

export function bauerDetails(b, t) {
  // The wet apron is 2 mm above grade. Keep the paint below the turf lips.
  const positions = [],
    colors = [],
    indices = [];
  function band(x, z, rx, rz, width, color, turn) {
    const paint = new T.Color(color);
    const spiral = turn !== undefined;
    const steps = spiral ? 28 : 12;
    for (let i = 0; i <= steps; i++) {
      const u = i / steps;
      const angle = Math.PI * (spiral ? turn + 2.32 * u : 2 * u);
      const r = spiral ? 0.27 + 0.73 * u : 1;
      const w = spiral ? 0.02 + width * Math.sin(Math.PI * u) : width;
      const j = positions.length / 3;
      for (const side of [-1, 1]) {
        const a = x + (rx * r + side * w) * Math.cos(angle);
        const c = z + (rz * r + side * w) * Math.sin(angle);
        positions.push(a, parkGrade(a, c) + 0.009, c);
        colors.push(paint.r, paint.g, paint.b);
      }
      if (i) indices.push(j - 2, j, j - 1, j - 1, j, j + 1);
    }
  }
  for (const [x, z] of padJets)
    band(x, z, 0.31, 0.31, 0.08, 0xf3ad36);
  const wave = (i, rx, rz, turn, color) => {
    const [x, z] = padJets[i];
    band(x, z, rx, rz, 0.35, color, turn);
  };
  wave(0, 3.7, 1.95, -0.24, 0x20adaf);
  wave(2, 3.85, 3.12, 0.34, 0x238ab8);
  wave(4, 2.32, 2.38, 0.05, 0x238ab8);
  wave(5, 2.1, 2.42, 0.46, 0x20adaf);
  const geometry = new T.BufferGeometry();
  geometry.setAttribute("position", new T.Float32BufferAttribute(positions, 3));
  geometry.setAttribute("color", new T.Float32BufferAttribute(colors, 3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  const paint = t.painted.clone();
  paint.vertexColors = true;
  paint.roughness = 0.68;
  paint.metalness = 0;
  paint.polygonOffset = true;
  paint.polygonOffsetUnits = -3;
  const mesh = new T.Mesh(geometry, paint);
  mesh.name = "Bauer splash pad paint";
  mesh.receiveShadow = true;
  b.group.add(mesh);

  // Steel angles along the two long edges of each existing grind ledge.
  // Measure each cap end above its own grade across the two lower runs.
  for (const [x, z, h, u, v, k, width] of [
    [493.601, 933.001, 0.492, 496.234, 932.919, 0.352, 0.43],
    [493.571, 934.521, 0.492, 496.204, 934.439, 0.352, 0.43],
    [504.063, 940.625, 0.438, 504.178, 943.732, 0.426, 0.89],
    [489.226, 944.477, 0.431, 487.63, 947.991, 0.433, 1.82],
    [502.25, 951.592, 0.497, 502.37, 955.37, 0.36, 0.85],
  ]) {
    const y = parkGrade(x, z) + h,
      end = parkGrade(u, v) + k;
    const yaw = -Math.atan2(v - z, u - x),
      run = Math.hypot(u - x, v - z);
    for (const d of [-1, 1]) {
      const offset = d * (width / 2 - 0.022);
      b.box(
        (x + u) / 2 + Math.sin(yaw) * offset,
        (y + end) / 2 - 0.018,
        (z + v) / 2 + Math.cos(yaw) * offset,
        Math.hypot(run, end - y),
        0.062,
        0.072,
        0xb7c5c9,
        yaw,
        0,
        Math.atan2(end - y, run),
        t.zinc,
      );
    }
  }
}

// Water rises from individual nozzles. A droplet follows a parabola
// back to the surface. No per-frame CPU updates or extra render passes.
export function silverFountains(group) {
  const sprays = (name) => {
    const p = [],
      v = [],
      drops = [];
    const spray = (x, y, z, h, r, n) => {
      for (let i = 0; i < n; i++) {
        p.push(x, y, z);
        drops.push(0);
        v.push(
          i / n,
          Math.sqrt((8 * h) / 9.81) * (0.83 + 0.17 * Math.sin(i * 3.851)),
          i * 2.3999,
          r,
        );
      }
    };
    // The four post outlets point along +z. Allow for the lower landing
    // surface when computing the time from the crest to the concrete.
    const post = (x, z, height, reach) => {
      const y = parkGrade(x, z) + height;
      for (let i = 0; i < 32; i++) {
        const angle = Math.PI / 2 + 0.047 * Math.sin(i * 2.4);
        const r = reach + 0.12 * Math.cos(i * 3.85);
        const drop =
          y - parkGrade(x + r * Math.cos(angle), z + r * Math.sin(angle));
        const rise = 0.21 + 0.045 * Math.sin(i * 1.7);
        const time =
          Math.sqrt((2 * rise) / 9.81) + Math.sqrt((2 * (rise + drop)) / 9.81);
        p.push(x, y, z);
        v.push(i / 32, time, angle, r);
        drops.push(drop);
      }
    };
    return { spray, post, add: () => drawJets(group, name, p, v, drops) };
  };
  // The splash pad sits 400 m away. Give it its own culling bounds.
  const pad = sprays("Bauer splash pad");
  for (const [x, z, h, r, n] of padJets)
    pad.spray(x, parkGrade(x, z) + 0.048, z, h, r, n);
  pad.post(489.92, 905.66, 0.888, 1.35);
  pad.post(505.7, 903.64, 0.904, 2.28);
  pad.post(505.6, 908.04, 0.912, 2.1);
  pad.post(495.86, 912.04, 0.87, 1.72);
  pad.add();
  const lake = sprays("Silver Lake fountain jets");
  const cx = 889.77,
    cz = 970.1,
    a = Math.atan2(4.75, 36.8);
  fountainAt.value.set([
    cx,
    cz,
    3,
    cx + 36.48 * Math.sin(a),
    cz + 36.48 * Math.cos(a),
    10,
  ]);
  const jet = (u, y, z, h, r, n) => {
    const x = cx + u * Math.cos(a) + z * Math.sin(a);
    const d = cz - u * Math.sin(a) + z * Math.cos(a);
    lake.spray(x, y, d, h, r, n);
  };
  for (let i = 0; i < 7; i++) {
    const t = (i * 2 * Math.PI) / 7;
    jet(0.71 * Math.cos(t), -6.594, 0.71 * Math.sin(t), 0.57, 0.158, 17);
  }
  jet(0, -6.594, 0, 1.02, 0.186, 33);
  for (let i = 0; i < 11; i++) {
    const t = (i * 2 * Math.PI) / 11;
    jet(2.23 * Math.sin(t), -8.43, 36.48 + 2.23 * Math.cos(t), 0.41, 0.145, 15);
  }
  for (const z of [7.04, 12.14, 17.4]) {
    const y = z < 9 ? -7.26 : z < 14 ? -7.88 : -8.49;
    for (let i = -2; i <= 2; i++) jet(i * 0.36, y, z, 0.112, 0.266, 12);
  }
  lake.add();
}
function drawJets(group, name, p, v, drops) {
  const geometry = new T.BufferGeometry();
  geometry.setAttribute("position", new T.Float32BufferAttribute(p, 3));
  geometry.setAttribute("flight", new T.Float32BufferAttribute(v, 4));
  geometry.setAttribute("drop", new T.Float32BufferAttribute(drops, 1));
  geometry.computeBoundingSphere();
  geometry.boundingSphere.radius += 1.3;
  const material = new T.PointsMaterial({
    color: 0xd4e7ec,
    size: 0.081,
    transparent: true,
    opacity: 0.52,
    depthWrite: false,
  });
  material.onBeforeCompile = (shader) => {
    shader.uniforms.creekTime = creekTime;
    shader.vertexShader =
      "uniform float creekTime; attribute vec4 flight; attribute float drop;\n" +
      shader.vertexShader.replace(
        "#include <begin_vertex>",
        `#include <begin_vertex>
     float phase=fract(flight.x+creekTime/flight.y);
     transformed.y+=phase*(4.905*flight.y*flight.y*(1.-phase)-drop);
     transformed.xz+=vec2(cos(flight.z),sin(flight.z))*flight.w*phase;`,
      );
    shader.fragmentShader = shader.fragmentShader.replace(
      "#include <map_particle_fragment>",
      `#include <map_particle_fragment>
     diffuseColor.a*=1.-smoothstep(.073,.49,length(gl_PointCoord-.5));`,
    );
  };
  const jets = new T.Points(geometry, material);
  jets.name = name;
  group.add(jets);
}
