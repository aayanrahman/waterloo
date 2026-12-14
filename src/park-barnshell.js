// EbyFarm.glb wall centre and ridge, in game metres. u runs across the
// gable (+ towards the shed), v along the ridge (+ towards the stage).
const angle = 0.173,
  c = Math.cos(angle),
  s = Math.sin(angle);
const x = 706.47,
  z = 822.15,
  base = -5.92;
function point(u, v) {
  return [x + s * u + c * v, z + c * u - s * v];
}

// OSM 14394007060 (© OpenStreetMap contributors, ODbL) is at
// (u,v) ≈ (-0.9,8.0). Start against the actual gable, not at the pin.
// The survey rises 30 cm towards the grove. One plane clears that rise
// while keeping the whole perimeter walkable without a separate approach.
const pad = base + 0.08;
const slabs = [
  {
    left: -3.27,
    right: 3.27,
    start: 4.9,
    end: 9.1,
    y: base + 0.034,
    slope: 0.065,
  },
  { left: -6.6, right: -5.3, start: -4.7, end: -1.3, y: pad, slope: 0 },
];
function height(slab, v) {
  return slab.y + (v - slab.start) * slab.slope;
}
export function barnshellLevel(a, b) {
  const dx = a - x,
    dz = b - z;
  if (Math.abs(dx) > 10 || Math.abs(dz) > 8) return;
  const u = s * dx + c * dz,
    v = c * dx - s * dz;
  for (const slab of slabs)
    if (u >= slab.left && u <= slab.right && v >= slab.start && v <= slab.end)
      return height(slab, v);
}

export function parkBarnshell(b, t) {
  const concrete = t.pebbled.clone();
  concrete.name = "Eby Farm Barnshell · concrete";
  concrete.color.setRGB(1.57, 1.61, 1.63);
  concrete.normalScale.setScalar(0.22);
  for (const slab of slabs) {
    const { left, right, start, end } = slab;
    const corners = [
      [left, start],
      [right, start],
      [right, end],
      [left, end],
    ];
    const top = corners.map(([u, v]) => {
      const [a, d] = point(u, v);
      return [a, height(slab, v), d];
    });
    b.face(top, concrete, corners);
    for (let i = 0; i < 4; i++) {
      const [a, h, d] = top[i],
        [p, k, q] = top[(i + 1) % 4];
      const length = Math.hypot(p - a, q - d);
      b.face(
        [
          [a, h, d],
          [a, base - 0.04, d],
          [p, base - 0.04, q],
          [p, k, q],
        ],
        concrete,
        [
          [0, h - base],
          [0, -0.04],
          [length, -0.04],
          [length, k - base],
        ],
      );
    }
  }

  // The barn shell, raised roof seams and steel rakes live in the GLB.
  // Batch the battens, hardware and carts with the park's other instances.
  function box(u, v, h, width, length, height, color) {
    const [a, d] = point(u, v);
    b.box(a, base + h, d, length, height, width, color, angle);
  }
  // 24 board widths across the gable, 36 down the long side.
  const spacing = 0.2726;
  for (const side of [-1, 1]) {
    const end = side * 4.91;
    for (let i = -12; i <= 12; i++) {
      const u = i * spacing;
      const rise = 4.28 - Math.abs(u) * 1.16;
      box(u, end, 1.3, 0.042, 0.049, 2.6, i % 3 ? 0x393736 : 0x494541);
      box(
        u,
        side * 4.976,
        2.62 + rise / 2,
        0.038,
        0.032,
        rise,
        i % 4 ? 0x484746 : 0x615e58,
      );
    }
    box(0, side * 4.97, 2.59, 7.43, 0.145, 0.105, 0x362e28);
    for (const u of [-3.22, 3.22])
      box(u, end, 1.26, 0.105, 0.112, 2.54, 0x332d29);
    box(0, end, 0.08, 6.55, 0.06, 0.16, 0x332e29);
    for (let i = -18; i <= 18; i++)
      box(side * 3.278, i * spacing, 1.535, 0.042, 0.046, 3.07, 0x494745);
  }
  // The dark opening in the lawn view is on the long wall.
  box(3.33, -2.6, 1.19, 0.08, 2.84, 2.38, 0x201e1b);
  for (let i = 0; i < 12; i++) {
    const v = -2.6 + (i - 5.5) * 0.224 + (i < 6 ? -0.014 : 0.014);
    box(3.38, v, 1.16, 0.035, 0.214, 2.29, i % 3 ? 0x302c29 : 0x39342f);
  }
  box(3.39, -2.6, 2.41, 0.09, 3.18, 0.084, 0x231f1c);
  for (const v of [-2.75, -2.45])
    box(3.42, v, 1.09, 0.056, 0.046, 0.24, 0x171715);

  // Small name board and light housing on the stage end.
  for (const u of [-3.25, 3.25]) {
    box(u, 5.005, 2.765, 0.155, 0.104, 0.165, 0x292b2c);
    box(u, 5.07, 2.77, 0.122, 0.034, 0.11, 0x9da9ad);
  }
  box(0, 5.03, 2.28, 1.11, 0.1, 0.46, 0x57452d);
  const [a, d] = point(0, 5.09);
  b.sign(
    a,
    base + 2.28,
    d,
    1.04,
    0.39,
    angle + Math.PI / 2,
    "EBY FARM",
    "#252520",
    "#ebcf94",
  );
  box(0, 5.08, 2.69, 0.38, 0.23, 0.11, 0x555652);
  box(0, 5.13, 2.65, 0.33, 0.18, 0.072, 0xcbd2ca);

  // Collection pad beside the NW trail. Leave the performance area clear.
  for (const [v, color] of [
    [-4.23, 0x285f87],
    [-3, 0x307f59],
    [-1.77, 0x388560],
  ]) {
    const u = -6.05 - (v + 3) * 0.13;
    box(u, v, 0.595, 0.66, 0.57, 0.84, color);
    box(u - 0.25, v, 0.134, 0.09, 0.48, 0.108, color);
    box(u, v, 0.958, 0.7, 0.605, 0.052, 0x1e3933);
    box(u, v, 1.025, 0.76, 0.66, 0.09, color);
    box(u + 0.36, v, 1, 0.095, 0.65, 0.085, 0x244036);
    for (const offset of [-0.295, 0.295]) {
      const [p, q] = point(u + 0.25, v + offset);
      b.pole(p, pad + 0.11, q, 0.22, 0.073, 0x222325, angle, 0, Math.PI / 2);
    }
  }
  b.walls
    .between(pad, pad + 1)
    .add(point(-5.89, -4.23), point(-6.21, -1.77), 0.33);
}
