// A doorway owns one or more independent controls. A double leaf shares a
// control, as do both pairs of automatic doors at each Davis vestibule.
const reach = 1.52;
const clearance = 0.035;
const swing = Math.PI * 0.494;

function point(d, u, v) {
  return [d.x + u * d.nz + v * d.nx, d.z - u * d.nx + v * d.nz];
}

function prepare(walls, frame) {
  const { d, leaves } = frame;
  if (!leaves.length) return [];
  const sliding = d.kind === "slide";
  const banks = new Map();
  const layer = walls.between(d.y - 0.88, d.y + 1.58);
  if (d.clear) {
    for (const sign of [-1, 1])
      layer.add(
        point(d, (sign * d.clear) / 2, 0),
        point(d, (sign * d.width) / 2, 0),
        0.026,
      );
    if (d.post) {
      const n = d.banks ?? 2;
      for (let i = 1; i < n; i++) {
        const x = (d.clear + d.post) * (i / n - 0.5);
        layer.add(
          point(d, x - d.post / 2, 0),
          point(d, x + d.post / 2, 0),
          0.026,
        );
      }
    }
  }
  for (const [
    leaf,
    side,
    { width, bank: pair, depth, slide: travel = 0 },
  ] of leaves) {
    const index = sliding ? 0 : pair;
    const rest = leaf.position.x;
    const first = sliding ? rest + side * width * 0.5 : rest;
    const last = first - side * width;
    if (!banks.has(index))
      banks.set(index, {
        key:
          [d.x, d.z, d.y].map((n) => Math.round(n * 1000)).join("/") +
          "/" +
          index,
        frame,
        sliding,
        limit: d.swingLimit ?? swing,
        panels: [],
        left: Infinity,
        right: -Infinity,
        extent: 0,
        amount: 0,
        speed: 0,
        hold: 0,
        direction: 0,
      });
    const bank = banks.get(index);
    bank.left = Math.min(bank.left, first, last);
    bank.right = Math.max(bank.right, first, last);
    bank.extent = Math.max(bank.extent, sliding ? travel : width);
    const edge = layer.add(
      point(d, first, depth),
      point(d, last, depth),
      clearance,
      true,
      sliding ? travel : width,
    );
    const panel = { leaf, side, rest, depth, travel, width, edge };
    if (!sliding) edge.contact = (p, r) => backstep(bank, panel, p, r);
    bank.panels.push(panel);
  }
  return banks.values();
}

// Pulling a door toward us requires a step back. Resolving against the
// rotating face normal alone can instead shove us behind the hinge on
// re-entry. Hold our lateral position and clear the rail or its round end.
function backstep(bank, panel, p, radius) {
  if (bank.speed <= 0 || bank.amount * bank.limit >= Math.PI / 2) return false;
  const {
    frame: { d },
    direction,
  } = bank;
  const { edge, side, width } = panel;
  const dx = p.x - edge.x,
    dz = p.z - edge.z;
  const u = -side * (dx * d.nz - dz * d.nx);
  const v = direction * (dx * d.nx + dz * d.nz);
  const a = bank.amount * bank.limit,
    c = Math.cos(a),
    s = Math.sin(a);
  if (u <= 0 || v <= 0 || v * c < Math.min(u, width * c) * s) return false;
  const tip = u - width * c;
  const stop =
    tip < -radius * s
      ? (u * s + radius) / c
      : width * s + Math.sqrt(Math.max(0, radius * radius - tip * tip));
  p.x += d.nx * direction * (stop - v);
  p.z += d.nz * direction * (stop - v);
  return true;
}

function pose(bank) {
  const {
    frame: { d },
    amount,
    direction,
    sliding,
  } = bank;
  for (const { leaf, side, rest, depth, travel, width, edge } of bank.panels) {
    if (sliding) {
      leaf.position.x = rest + side * amount * travel;
      const u = leaf.position.x + side * width * 0.5;
      edge.x = d.x + u * d.nz + depth * d.nx;
      edge.z = d.z - u * d.nx + depth * d.nz;
    } else {
      const angle = side * direction * amount * bank.limit;
      leaf.rotation.y = angle;
      // Rotate about the actual jamb. The free end of a closed leaf is
      // at -side * width in local X, with +Z pointing out of the building.
      const u = -side * width * Math.cos(angle);
      const v = side * width * Math.sin(angle);
      edge.dx = u * d.nz + v * d.nx;
      edge.dz = -u * d.nx + v * d.nz;
    }
  }
}

// Half the length of a rider's or driver's vehicle. A vehicle needs the
// doorway clear for its whole body, and sooner the faster it approaches.
function vehicle(p) {
  if (!p) return 0;
  if (p.board) return 0.9;
  if (p.seated === "driver" && p.car) return p.car.length / 2;
  return 0;
}

function occupied(bank, p) {
  const d = bank.frame.d;
  const reach = p ? vehicle(p) : 0;
  if (
    !p ||
    (p.seated && !reach) ||
    p.indoor ||
    Math.abs((p.y ?? 0) - d.y) > 0.88
  )
    return false;
  const dx = p.x - d.x,
    dz = p.z - d.z;
  const u = dx * d.nz - dz * d.nx;
  const v = dx * d.nx + dz * d.nz;
  if (!bank.sliding) {
    const depth = v * bank.direction;
    const wing = bank.limit > Math.PI / 2 ? bank.extent : 0;
    return (
      u > bank.left - wing - 0.26 &&
      u < bank.right + wing + 0.26 &&
      depth > -0.61 - reach &&
      depth < bank.extent + 0.38 + reach
    );
  }
  // Beam between the doors and a short presence zone outside each pair.
  // Extend that zone only along an approaching pedestrian's trajectory.
  const inside = v < -d.vestibule;
  const distance = Math.max(0, (inside ? -d.vestibule - v : v) - reach);
  const vx = p.vx || 0,
    vz = p.vz || 0;
  const toward = (vx * d.nx + vz * d.nz) * (inside ? 1 : -1);
  const lead = reach ? toward * 3.6 + 0.33 : toward * 0.98 + 0.33;
  if (distance > Math.min(reach ? 75 : 5.65, Math.max(reach ? 6 : 2.05, lead)))
    return false;
  const across =
    distance <= 2.05 ? u : u + (vx * d.nz - vz * d.nx) * (distance / toward);
  return (
    across > bank.left - 0.28 && across < bank.right + 0.28 && (reach ? 2 : 1)
  );
}

// A 180° leaf returns against a fixed sidelight. Pause the second half
// before pinning someone there. On the latch side backstep still applies.
function againstReturn(bank, p) {
  const { d } = bank.frame;
  const a = bank.amount * bank.limit;
  const c = Math.cos(a),
    s = Math.sin(a);
  for (const { edge, side, width } of bank.panels) {
    const dx = p.x - edge.x,
      dz = p.z - edge.z;
    const u = -side * (dx * d.nz - dz * d.nx);
    const v = bank.direction * (dx * d.nx + dz * d.nz);
    if (u >= 0 || v < 0) continue;
    const along = u * c + v * s,
      ahead = v * c - u * s;
    if (ahead < 0 || along < 0) continue;
    const tip = Math.max(0, along - width);
    if (ahead * ahead + tip * tip < 0.41 ** 2) return true;
  }
  return false;
}

// Limit acceleration, coast at a controlled speed and brake into each stop.
// A reversal while closing carries the current velocity across the change.
function advance(bank, open, dt) {
  const { sliding, amount, extent } = bank;
  const assisted = bank.frame.d.assist;
  const remaining = open ? 1 - amount : amount;
  if (!remaining && !bank.speed) return false;
  // A longer arc keeps the same angular speed and acceleration.
  const scale = swing / bank.limit;
  const quick = open && bank.rush ? (sliding ? 3 : assisted ? 4 : 2) : 1;
  const rate = sliding
    ? ((open ? 0.51 : 0.39) * quick) / extent
    : open
      ? (assisted ? 0.51 : 1.66) * scale * quick
      : scale * (0.14 + 0.18 * Math.min(1, amount / (0.17 * scale)));
  const accel = sliding
    ? (2.3 * quick) / extent
    : scale * (assisted ? 1.4 : open ? 6.8 : 1.2) * quick;
  const target =
    Math.min(rate, Math.sqrt(2 * accel * remaining)) * (open ? 1 : -1);
  const old = bank.speed;
  bank.speed += Math.max(-accel * dt, Math.min(accel * dt, target - old));
  bank.amount = Math.max(
    0,
    Math.min(1, amount + (old + bank.speed) * dt * 0.5),
  );
  if (bank.amount === 0 || bank.amount === 1) bank.speed = 0;
  return bank.amount !== amount;
}

export function driveDoors(walls, frames, batches) {
  const manual = new Map();
  const active = new Set();
  const dirty = new Set();
  for (const frame of frames)
    for (const bank of prepare(walls, frame)) {
      if (bank.sliding) active.add(bank);
      else manual.set(bank.key, bank);
    }

  function nearby(p, key) {
    if (p.indoor || p.board || p.seated) return;
    let best,
      score = Infinity;
    // A keyed request is from another player. Use their precise door and
    // tolerate only the millimetre rounding of network positions.
    const slack = key ? 0.002 : 0;
    for (const bank of key ? [manual.get(key)] : manual.values()) {
      if (!bank || bank.hold > 0) continue;
      const { d } = bank.frame;
      const dx = p.x - d.x,
        dz = p.z - d.z;
      if (
        Math.abs(dx) > d.width + reach ||
        Math.abs(dz) > d.width + reach ||
        Math.abs((p.y ?? 0) - d.y) > 0.88 + slack
      )
        continue;
      const u = dx * d.nz - dz * d.nx;
      if (u < bank.left - 0.12 - slack || u > bank.right + 0.12 + slack)
        continue;
      const v = dx * d.nx + dz * d.nz;
      const offset = u - (bank.left + bank.right) / 2;
      const dist = v * v + 0.34 * offset * offset;
      if (dist > (reach + slack) ** 2 || dist >= score) continue;
      score = dist;
      best = bank;
    }
    return best;
  }
  function use(p, key) {
    const bank = nearby(p, key);
    if (!bank) return;
    if (!bank.amount) {
      const { d } = bank.frame;
      const v = (p.x - d.x) * d.nx + (p.z - d.z) * d.nz;
      bank.direction = d.swing ?? (v > 0 ? -1 : 1);
    }
    bank.hold = bank.frame.d.assist ? 4.25 : 2.15;
    active.add(bank);
    return bank.key;
  }
  // Swing a manual door open ahead of a moving rider or driver whose path
  // crosses the doorway, early enough for the vehicle's speed.
  function approach(p) {
    const reach = vehicle(p);
    if (!reach || p.indoor) return;
    const vx = p.vx || 0,
      vz = p.vz || 0,
      speed = Math.hypot(vx, vz);
    if (speed < 0.3) return;
    const range = reach + 1.2 + speed * 1.4;
    for (const bank of manual.values()) {
      if (bank.hold > 0) continue;
      const { d } = bank.frame;
      const dx = p.x - d.x,
        dz = p.z - d.z;
      if (
        Math.abs(dx) > range + d.width ||
        Math.abs(dz) > range + d.width ||
        Math.abs((p.y ?? 0) - d.y) > 0.88
      )
        continue;
      const v = dx * d.nx + dz * d.nz,
        toward = vx * d.nx + vz * d.nz;
      if (v * toward > 0 || Math.abs(toward) < 0.1) continue;
      const t = -v / toward;
      if (t * speed > range) continue;
      const u = dx * d.nz - dz * d.nx + (vx * d.nz - vz * d.nx) * t;
      if (u < bank.left - 0.3 || u > bank.right + 0.3) continue;
      if (!bank.amount) bank.direction = d.swing ?? (v > 0 ? -1 : 1);
      bank.hold = d.assist ? 4.25 : 2.15;
      bank.rush = true;
      active.add(bank);
    }
  }
  function step(p, dt, peers) {
    approach(p);
    if (peers)
      for (const peer of peers.values())
        if (peer.zone === "world" && peer.board) approach(peer);
    for (const bank of active) {
      let present = occupied(bank, p);
      const returns = bank.limit > Math.PI / 2;
      let blocked = returns && present && againstReturn(bank, p);
      if ((!present || returns) && peers?.size)
        for (const peer of peers.values()) {
          if (peer.zone === "world" && occupied(bank, peer)) {
            present = true;
            if (!returns) break;
            blocked ||= againstReturn(bank, peer);
          }
        }
      bank.hold = Math.max(
        0,
        bank.hold - dt,
        present ? (bank.sliding ? 1.55 : 0.83) : 0,
      );
      bank.rush = present === 2 || (bank.rush && bank.hold > 0);
      if (blocked) {
        bank.speed = 0;
        continue;
      }
      if (advance(bank, bank.hold > 0, dt)) {
        pose(bank);
        dirty.add(bank.frame);
      }
      if (!bank.sliding && !bank.amount && !bank.hold) active.delete(bank);
    }
  }
  function flush(p) {
    for (const frame of dirty) batches.update(frame);
    dirty.clear();
    batches.flush(p);
  }
  return { nearby, use, step, flush };
}
