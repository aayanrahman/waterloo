import { lionsCurbCuts } from "./lions-aprons.js";
import { westmountTrees } from "./westmount-trees.js";
import { westmountFixtures } from "./westmount-fixtures.js";
import { westmountPaint, westmountRoads } from "./westmount.js";
import { resurrectionTrees } from "./resurrection-survey.js";
import { lakeGrade, lakeGround } from "./clv-grade.js";
import { renisonLot, renisonPath } from "./ren-grounds.js";
import { clinicApproach } from "./hs-site.js";
import { stjLot, stjPath } from "./stj-site.js";
import { cifCut, cifGround, cifPath, cifSite } from "./cif-grade.js";
import { unitedWalk } from "./united-grounds.js";
import { optCut, optGround, optPath, optSite } from "./opt-site.js";
import { brhCut, brhGround } from "./brh-site.js";
import { collegeCut, collegeGrade, collegeGround } from "./college-grade.js";
import { servicePath } from "./campus-services-plan.js";
import { outsideVillage, villageCut, villageGrade, villageGround } from "./village-grade.js";
import { phillipTrees } from "./phillip-fittings.js";
import { phillipReplaces } from "./phillip-profile.js";
import { columbiaWest, columbiaWalks } from "./columbia-west.js";
import { columbiaStart, columbiaWestGround } from "./columbia-west-grade.js";
import { columbiaEnd } from "./columbia-ties.js";
import { lesterPath } from "./lester-road.js";
import { societyWalks } from "./society-floor.js";
import { phillipX } from "./phillip-grade.js";
import { cooperative, towerGround, housingEnd } from "./phillip-courts.js";
import { wcriWalks, wcriLots } from "./wcri-floor.js";
import { iconWalks, iconLots } from "./icon-floor.js";
import { residenceWalks, residenceLots } from "./residence-floor.js";
import { ercWalk } from "./erc-walk.js";
import { m3Cut } from "./math-three-plan.js";
import { pineCrown } from "./rock-planting.js";
import { nrbGround, nrbGrade } from "./nrb-grade.js";
import { graduateGround, gradGrade } from "./grad-grade.js";
import { artsGround, artsGrade, joinArts } from "./arts-grade.js";
import { pasGround } from "./pas-ground.js";
import { pasGrade } from "./pas-grade.js";
import { environmentCurbs, environmentGrade, environmentCut } from "./environment-grade.js";
import { modernGround } from "./modern-ground.js";
import { modernGrade, modernCut } from "./modern-grade.js";
import { environmentGround } from "./environment-ground.js";
import { rockCourt } from "./rock-court.js";
import { sitePath } from "./m4-site.js";
import { parkArea, parkGrade, joinSouthPark } from "./park-grade.js";
import { kingStreet } from "./king-street.js";
import { waterlooPark } from "./waterloo-park.js";
import { parkTreeModel } from "./park-tree-models.js";
import { parkTreeCellSize, parkTreeVariation } from "./park-tree-species.js";
import { needlesGround } from "./needles-ground.js";
import { needlesGrade, needlesCut } from "./needles-grade.js";
import { southTrees } from "./south-trees.js";
import { atGateway, southCut, southGrade, southGround } from "./south-grade.js";
import { dweGrade, dweGround, joinWright } from "./dwe-grade.js";
import { couttsGrade, couttsGround } from "./coutts-grade.js";
import { e2Ground, e2Grade, joinEngineering } from "./e2-grade.js";
import { physicsYard } from "./physics-court.js";
import { pollockGrade } from "./cph-grade.js";
import { physicsGround, physicsGrade, physicsFinish, joinPhysics } from "./physics-grade.js";
import { alleyCut } from "./plaza-grade.js";
import { universityLane } from "./plaza-approach";
import { joinLanguages } from "./quad-ring-grade.js";
import { villageBank } from "./west-ring-grade.js";
import { northCut, northGrade, northTerrain } from "./north-grade.js";
import { courtAtHealth, northPath, northLighting, northArc } from "./north-ring.js";
import { terminalLot, terminalLight } from "./terminal-parking.js";
import { onRingRoad } from "./ring-road.js";
import { trailPlanting } from "./laurel-south.js";
import { uwpTrees, uwpCrown } from "./uwp-gardens.js";
import { uwpLot, uwpPath } from "./university-place.js";
import { avenueSigns } from "./avenue-signs.js";
import { avenueFittings } from "./avenue-fittings.js";
import { trailEntrance } from "./ring-trail";
import { engineeringHeight } from "./engineering";
import { pondLevel } from "./station-pond.js";
import { eastCut, eastGrade, stationPond, transects as eastern } from "./east-grade";
import { joinUniversity, universityOutside } from "./university-grade.js";
import { serviceGrade } from "./service-grade";
import { laneCut } from "./service-grade";
import { distanceBatches } from "./detail";
import { fixedBounds } from "./static-bounds";
import { hillCut, westGrade } from "./porter-grade";
import { westPath } from "./seagram-west.js";
import { parkReplaces } from "./ion-park.js";
import { pacGrade, pacGrounds,pacCut,pacPath,pacLot } from "./pac-grounds.js";
import { gatheringGrounds, gatheringPath } from "./gathering.js";
import { northwest } from "./porter-landscape";
import { groundShade } from "./ground-shade.js";
import { drape, drapeOutside, gatewayCurbCuts, gradeFace, outsideResidence } from "./paving";
import { ringGrade } from "./ring-grade.js";
import { ringPaving } from "./ring-paving.js";
import { joinStreets, strip } from "./street-joins.js";
import { scienceGrade, scienceCut } from "./earth-grade";
import { libraryGarden } from "./arts-quad";
import { cuts as studentCuts, union } from "./student-floor";
import { lowerCut } from "./mc-floor";
import { lectureCuts } from "./davis-lecture-floor.js";
import { davisCuts } from "./davis-basement-floor.js";
import { qBasement, qAuditorium } from "./quantum-floor.js";
import { laurel } from "./creek";
import { isPond, isLake, shoreline, isCreekSpan } from "./creek-floor.js";
import { apronCut } from "./science-court-floor.js";
import { healthGrade, healthGrounds, hallmanCut, healthPath } from "./health-grade";
import { basementCut } from "./science-floor.js";
import { train } from "./transit";
import { plazaFloor } from "./set-dressing";
import * as T from "three";
import { Build, PI, textures as tx, rand } from "./build";
import { architecture } from "./architecture";
export function width(type) {
  return (
    {
      secondary: 11,
      primary: 13,
      tertiary: 8,
      residential: 7,
      unclassified: 7,
      service: 5,
      cycleway: 3.5,
      pedestrian: 5,
      platform: 4,
    }[type] || 2.45
  );
}
// The track bed, trail and bus bays bend at different rates. The
// northwest–southeast splits are shared with eastGrade and drape().
function eastBank(b) {
  bankStrip(b,columbiaWestGround,true);
  bankStrip(b,eastern);
  stationPond.draw(b, tx);
  bankStrip(b,towerGround,true);
  bankStrip(b,cooperative,true);
}
function bankStrip(b,eastern,residential=false) {
  for (let j = 1; j < eastern.length; j++) {
    const { z: n, points: a } = eastern[j - 1],
      { z: s, points: c } = eastern[j];
    for (let i = 1; i < a.length; i++) {
      if (!residential && s <= columbiaEnd && a[i-1][0] >= columbiaStart) break;
      if (!residential && s <= housingEnd && a[i-1][0] >= phillipX(n) - .00001) break;
      if (universityOutside((a[i][0]+a[i-1][0])/2, (n+s)/2)) continue;
      if (a[i][0] <= laneCut[1][0] && n >= laneCut[0][1] && s <= laneCut[3][1])
        continue;
      if (!residential && i >= 8 && i <= 10 && n >= -166.27 && s <= -109.47) continue;
      // The market survey subdivides the original alley cell. Keep every
      // bank panel inside its opening out of the two-level service lane.
      if (!residential && n >= alleyCut[0][1] && s <= alleyCut[2][1] &&
          a[i-1][0] >= alleyCut[0][0] && a[i][0] <= alleyCut[2][0]) continue;
      const p = [
        [a[i - 1], n],
        [a[i], n],
        [c[i], s],
        [c[i - 1], s],
      ].map(([[x, y], z]) => [x, y - 0.018, z]);
      const bank = !residential && i > 6 && i <= 11 && s >= -161.08 && s <= -42.18;
      const finish = bank
        ? i === 9 && s < -80
          ? tx.streambed
          : tx.humus
        : tx.grass;
      gradeFace(
        b,
        p,
        finish,
        p.map(([x, , z]) => [x, z]),
        [0, 2, 1, 0, 3, 2],
        true,
      );
    }
  }
}
function road(ribbons, p, t) {
  // Keep both walks to the East Campus 1 plazas. The final sections
  // are now graded with the door thresholds in ec1-approaches.js.
  if (t === "footway" && ((p[0][0] === 521.58 && p[0][1] === -376.92) ||
      (p[0][0] === 528.56 && p[0][1] === -383.81))) p = p.slice(1);
  if (p[0][0] > 755) p = lesterPath(t, p);
  else if (p[0][0] < -120 && p[0][0] > -200) p = clinicApproach(t, p);
  if (p.length < 2) return;
  if (stjPath(t, p)) return;
  if (ercWalk(t, p) || servicePath(t, p)) return;
  // The southern walks, turning loop and both parking courts along
  // The Lions Gate are part of the graded Resurrection model.
  if (unitedWalk(t, p)) return;
  const startX = p[0][0];
  if (
    (t === "service" && [-543.4, -535.78, -524.11, -601.86].includes(startX)) ||
    (t === "footway" && [-599.23, -556.66, -552.69].includes(startX))
  ) return;
  // The three forecourts are part of the townhouse survey, including
  // the trellises and garage thresholds. Keep their street connections.
  if (t === "service") {
    if ([-636.14, -648.05, -526.89].includes(startX)) return;
    if (startX === -502.87) p = p.slice(0, 2);
    if (startX === -685.24) p = [[-687.23, -23.08], ...p.slice(1)];
    if (startX === -653.24) p = [[-659.54, -45.23], ...p.slice(1)];
  }
  if (t === "secondary") {
    if (startX === -661.31) return westmountRoads(ribbons, road);
    if ([-347.74, -448.39, -457.44, -591.95, -361.92].includes(startX)) return;
    // Rejoin the northbound approach just short of University Avenue West.
    if (startX === -152.38) p = [p[0], p[1], [-206.844, 693.975]];
  }
  const universityApproach = t === "secondary" && startX === -152.38;
  const oldPost = t === "residential" && startX === -890;
  const lionsGate = t === "residential" && [-457.44, -543.4, -601.86].includes(startX);
  const court = t === "residential" && [-701.2, -700.21, -819.34, -698.82].includes(startX);
  const w = oldPost ? 8.58 : lionsGate || court ? 8.6 : universityApproach ? 9 : width(t),
    asphalt = w >= 5 && t !== "pedestrian";
  const segments = [];
  // End the south path at the new landing, outside the last stall.
  if (t === "footway" && p[0][0] === 530.1 && p[0][1] === 148.48)
    p = [[536.91, 160.38], p[1]];
  for (let i = 1; i < p.length; i++) {
    if (onRingRoad(t, p, i) || pacPath(t, p, i) || parkReplaces(t, p, i))
      continue;
    if (renisonPath(p, i)) continue;
    if (uwpPath(t, p, i) || westPath(t, p, i)) continue;
    // The lower plaza has a single parking apron, with raised walks and
    // short connections at the hatched ends of the diagonal stalls.
    if (
      (t === "service" &&
        (p[0][0] === 437.08 ||
          p[0][0] === 468.27 ||
          p[0][0] === 471.28 ||
          p[0][0] === 482.75 ||
          p[0][0] === 531.94 ||
          p[0][0] === 488.63 ||
          (p[0][0] === 490.64 && i >= 6))) ||
      (t === "footway" &&
        (p[0][0] === 479.92 || p[0][0] === 452.56 || p[0][0] === 488.98)) ||
      (t === "steps" && p[0][0] === 475.68)
    ) continue;
    // Replace the walks behind 158 University, including both south stairs.
    if ((t==="footway" && p[0][0]===601.39 && i>1) ||
        (t==="footway" && p[0][0]===592.99) ||
        (t==="steps" && (p[0][0]===585.21 || p[0][0]===578.75))) continue;
    if (t === "footway" && gatheringPath(p, i)) continue;
    if (columbiaWalks(t,p,i) || phillipReplaces(t,p,i)) continue;
    if (cifPath(t, p, i) || optPath(t, p)) continue;
    // The gravel lane and footpaths follow the slope behind the museum.
    if ((t === "footway" && p[0][0] === -375.95) ||
        (t === "service" && p[0][0] === -411.51)) continue;
    if (healthPath(t, p, i) || northPath(t, p, i)) continue;
    if (wcriWalks(t, p) || iconWalks(t, p) || societyWalks(t, p)) continue;
    if (residenceWalks(t, p)) continue;
    // Campus Court has one continuous parking court and covered walks.
    if ((t === "service" || t === "footway") &&
        (p[0][0] === 691.84 || p[0][0] === 632.57 || p[0][0] === 673.3 ||
         p[0][0] === 691.79 || p[0][0] === 626.09 || p[0][0] === 695.64 ||
         p[0][0] === 664.81 || p[0][0] === 688.03 || p[0][0] === 618.27 ||
         (p[0][0] === 608.27 && p[0][1] === 88.48) ||
         (p[0][0] === 691.96 && p[i][1] < 161))) continue;
    if (
      (t === "cycleway" || t === "footway") &&
      p[i][0] < -75 &&
      isCreekSpan(p[i - 1], p[i])
    )
      continue;
    // D-lot has its own crowned drive, two sidewalks and a recessed
    // parking entrance. A road strip at zero height would cover its steps.
    const [mx, mz] = [(p[i - 1][0] + p[i][0]) / 2, (p[i - 1][1] + p[i][1]) / 2];
    if ((t === "path" || t === "footway" || t === "service") && parkArea(mx, mz)) continue;
    const drive = t === "service" || t === "footway";
    if (
      t === "service" &&
      mx > 171.64 &&
      mx < 297.09 &&
      mz > -22.6 &&
      mz < -20.87
    )
      continue;
    if (sitePath(t, p, i)) continue;
    // The two service roads share a turning apron. The walk from its
    // inside corner continues up the modelled stair to the green roof.
    if (
      (t === "service" &&
        (p[0][0] === 129.3 || (p[0][0] === 130.16 && i <= 3))) ||
      ((t === "steps" || t === "footway") &&
        mx > 139 &&
        mx < 143 &&
        mz > -20.67 &&
        mz < 39.01)
    )
      continue;
    // Surveyed EIT loading drive, from the Davis junction to the Physics apron.
    if (
      t === "service" &&
      ((p[0][0] === 243.86 && i >= 10) ||
        (p[0][0] === 202.38 && p[0][1] === 22.87))
    )
      continue;
    if (
      t === "footway" &&
      (p[0][0] === 197.87 ||
        p[0][0] === 198.16 ||
        (p[0][0] === 171.54 && p[0][1] === -16.75))
    )
      continue;
    // The court from Physics Walk continues through the EIT underpass.
    // The old links run through the ramp parapet and double the paving.
    if (
      (t === "footway" || t === "steps") &&
      mx > 131 &&
      mx < 147 &&
      mz > 55 &&
      mz < 74
    )
      continue;
    // The E3 service drive has two zebra crossings with level cutouts.
    if (t === "footway" && mx > 316 && mx < 327 && mz > 29 && mz < 33) continue;
    // These paths have individual landings around C2. Skip the map
    // centrelines here so the stairs and retaining walls stay uncovered.
    if (
      mx > 90.777 &&
      mx < 181 &&
      mz > -100 &&
      mz < -40 &&
      (mz < -47 || t === "service")
    )
      continue;
    if (t === "service" && mx > 169.2 && mx < 174 && mz > -41 && mz < -28)
      continue;
    if (t === "service" && mx > 16 && mx < 28 && mz > 119.45 && mz < 217)
      continue;
    if (mx > 12 && mx < 57.89 && mz > 216 && mz < 271) continue;
    if (
      (mx > 26.2 && mx < 94 && mz > 162.5 && mz < 222.36) ||
      (mx > 22 && mx < 36.15 && mz > 173 && mz < 181.45)
    )
      continue;
    if (
      t === "footway" &&
      mx > 27 &&
      mx < 126 &&
      mz >= 222.36 &&
      mz < 257.95 &&
      !(mz > 253 && mx < 54)
    )
      continue;
    if (t === "footway" && mx > 92 && mx < 119 && mz > 192 && mz < 223)
      continue;
    // This old drive spur continued across the retaining wall into the
    // Bike Centre dock. The parking court now ends at its west parapet.
    if (t === "service" && p[i - 1][0] === -129.03 && p[i][0] === -113.86)
      continue;
    // The service drive drops a full storey to the Bike Centre door. Use
    // the retaining walls and sloped sidewalk in student-market here.
    if (mx < -63 && mx > -141 && mz < -49 && mz > -143) {
      const [u, v] = union.local(mx, mz);
      if (
        (u > -51.8 && u < -19.8 && v > -0.9 && v < 38.48) ||
        (u > 10.54 && u < 15.54 && v > 24.98 && v < 30.17)
      )
        continue;
    }
    if (t === "service" && mx < -13.6 && mx > -63 && mz > 49 && mz < 76)
      continue;
    if (
      (t === "footway" || t === "steps") &&
      mx < -16.1 &&
      mx > -54 &&
      mz > 46 &&
      mz < 64.6
    )
      continue;
    if (t === "footway" && mx < -16 && mx > -53 && mz > 64 && mz < 74.91)
      continue;
    const clipped = outsideVillage(p[i - 1], p[i]);
    if (!clipped) continue;
    let [[x, z], [u, v]] = clipped,
      dx = u - x,
      dz = v - z,
      len = Math.hypot(dx, dz);
    if (len < 0.08) continue;
    // E5 forecourt. The north branch has a curved mouth at the cycle
    // pad. The south branch splits around the bank, below and above.
    if (
      (t === "footway" &&
        ((p[0][0] === 362.52 && p[0][1] === -32.34) ||
          (p[0][0] === 348.76 &&
            p[0][1] === -32.13 &&
            (i === 1 || p[1][0] === 357.46)))) ||
      (t === "steps" && p[0][0] === 350.88 && p[0][1] === -32.17)
    )
      continue;
    if (
      Math.abs(mz + 31.66) < 1.3 &&
      mx > 295 &&
      mx < 348.97 &&
      (t === "steps" || t === "footway")
    )
      continue;

    if (t === "footway" && mx > 5.8 && mx < 27 && mz > 143 && mz < 216) {
      if (
        (x === 22.27 && z === 187.84) ||
        (x === 26.32 && z === 187.69) ||
        (x === 26.43 && z === 183.53) ||
        (x === 20.02 && z === 211.89)
      )
        continue;
      if (u > 18.4 && u < 23.2) {
        const edge = z > 190 ? 17.832 : 18.392;
        v = z + ((v - z) * (edge - x)) / (u - x);
        u = edge;
      }
      if (x === 23.82 && z === 150.87) continue;
      dx = u - x;
      dz = v - z;
      len = Math.hypot(dx, dz);
    }
    const [x0, z0] = p[i - 1],
      [x1, z1] = p[i];
    segments[i] = {
      from: [x, z],
      to: [u, v],
      dir: [dx / len, dz / len],
      len,
      exact: x === x0 && z === z0 && u === x1 && v === z1,
      cut:
        drive &&
        Math.min(x, u) < 297 &&
        Math.max(x, u) > 179 &&
        Math.min(z, v) < -6 &&
        Math.max(z, v) > -40
          ? laneCut
          : undefined,
      lines:
        w >= 7 && (!lionsGate || startX === -601.86) &&
        !(t === "unclassified" && mz > 21 && mz < 102 && mx < -49 && mx > -71),
    };
  }
  const corners = [];
  const last = p.length - 1,
    loop = last > 2 && p[0][0] === p[last][0] && p[0][1] === p[last][1];
  for (let k = 1; k <= last; k++) {
    const next = k < last ? k + 1 : loop ? 1 : 0;
    if (segments[k]?.exact && segments[next]?.exact)
      corners[k] = fillet(segments[k], segments[next], w);
  }
  if (loop) corners[0] = corners[last];
  // The two edge vertices have to agree even for a bend too shallow or
  // too short to admit a fillet. A longitudinal overlap leaves two curbs.
  function tangent(seg, other) {
    if (!other || !seg.exact || !other.exact) return;
    const d = seg.dir,
      o = other.dir;
    const scale = 1 + d[0] * o[0] + d[1] * o[1];
    // A tight bend with very short chords would fold the inside edge over
    // itself. In that case trim the overlapping ends at their intersection.
    const shift = w * 0.5 * Math.abs(d[0] * o[1] - o[0] * d[1]);
    if (scale < 0.94 || shift > 0.46 * scale * Math.min(seg.len, other.len))
      return;
    return [(d[0] + o[0]) / scale, (d[1] + o[1]) / scale];
  }
  function piece(s, a, da, c, dc) {
    const part = strip(a, c, da, dc, w, s.lines, asphalt, s.cut);
    if (universityApproach || court || oldPost || lionsGate) part.paint = false;
    ribbons.push(part);
  }
  for (let i = 1; i < p.length; i++) {
    const s = segments[i];
    if (!s) continue;
    const [dx, dz] = s.dir,
      lead = corners[i - 1],
      tail = corners[i];
    const previous =
      segments[i - 1] ?? (loop && i === 1 ? segments[last] : null);
    const next = segments[i + 1] ?? (loop && i === last ? segments[1] : null);
    const before = !lead && tangent(s, previous);
    const after = !tail && tangent(s, next);
    const a = lead
      ? lead.end
      : before || s.lines
        ? s.from
        : [s.from[0] - dx * w * 0.11, s.from[1] - dz * w * 0.11];
    const c = tail
      ? tail.start
      : after || s.lines
        ? s.to
        : [s.to[0] + dx * w * 0.11, s.to[1] + dz * w * 0.11];
    piece(s, a, before || s.dir, c, after || s.dir);
    if (tail)
      for (let j = 1; j < tail.points.length; j++)
        piece(
          s,
          tail.points[j - 1],
          tail.dirs[j - 1],
          tail.points[j],
          tail.dirs[j],
        );
  }
}
function fillet(a, b, w) {
  const [ax, az] = a.dir,
    [bx, bz] = b.dir;
  const turn = Math.atan2(ax * bz - az * bx, ax * bx + az * bz),
    angle = Math.abs(turn);
  if (angle < 0.01 || angle > 2.4) return null;
  const half = Math.tan(angle / 2);
  const d = Math.min(
    Math.max(w >= 5 ? 14 : 4, w * 0.7) * half,
    a.len * 0.45,
    b.len * 0.45,
  );
  if (d / half < w * 0.55) return null;
  const [px, pz] = a.to;
  // Bound the deviation of the outside arc from its chords to 22 mm.
  const spacing = 2 * Math.acos(1 - 0.022 / (d / half + w / 2));
  const n = Math.max(1, Math.ceil(angle / spacing));
  const points = [],
    dirs = [];
  const start = [px - ax * d, pz - az * d],
    end = [px + bx * d, pz + bz * d];
  const r = d / half,
    k = Math.sign(turn);
  const cx = start[0] - az * r * k,
    cz = start[1] + ax * r * k;
  for (let j = 0; j <= n; j++) {
    const q = (turn * j) / n,
      c = Math.cos(q),
      s = Math.sin(q);
    const dir = [ax * c - az * s, ax * s + az * c];
    dirs.push(dir);
    points.push(
      j === 0
        ? start
        : j === n
          ? end
          : [cx + dir[1] * r * k, cz - dir[0] * r * k],
    );
  }
  return { start, end, points, dirs };
}
export function streetPlan(paths) {
  const ribbons = [];
  for (const [t, p] of paths) road(ribbons, p, t);
  return ribbons;
}

function streets(b, paths) {
  const finish = ringPaving(
    b,
    (x, z) =>
      ringGrade(x, z) ??
      collegeGrade(x, z) ??
      northGrade(x, z) ??
      scienceGrade(x, z) ??
      westGrade(x, z) ??
      0,
  );
  joinStreets(streetPlan(paths), {
    curbCuts: [...gatewayCurbCuts, ...lionsCurbCuts],
    surface(p, asphalt, cut) {
      drape(b, p, asphalt ? 0.012 : 0.023, asphalt ? tx.road : tx.path, cut);
    },
    curb: (edge) => environmentCurbs(edge, finish),
    paint: (edge) => finish.stripe(edge, 0.09, finish.yellow, 0.021),
  });
  westmountPaint(finish);
}

function bench(b, x, z) {
  const y =
    collegeGrade(x,z) ??
    southGrade(x, z) ??
    physicsGrade(x, z) ??
    dweGrade(x, z) ??
    e2Grade(x, z) ??
    couttsGrade(x, z) ??
    pacGrade(x, z) ??
    healthGrade(x, z) ??
    westGrade(x, z) ??
    scienceGrade(x, z) ??
    serviceGrade(x, z) ??
    eastGrade(x, z) ??
    0;
  // Keep the seats level. On the sloped verges fit the feet and their
  // contact shadows to the same surface as the pathways.
  const bank = [collegeGrade, physicsGrade, westGrade, pollockGrade, pacGrade].find(
    (sample) => sample(x, z) !== undefined,
  );
  if (bank && (bank !== pacGrade || (x < -130 && z > -175)))
    groundShade(
      b,
      x,
      z,
      3.2,
      1.34,
      0.041,
      bank === physicsGrade ? physicsFinish : drape,
    );
  else b.contact(x, z, 3.2, 1.34, y + 0.041);
  for (let i = 0; i < 6; i++)
    b.box(x, y + 0.48, z - 0.24 + 0.094 * i, 1.9, 0.065, 0.078, 0x925333);
  for (let i = 0; i < 4; i++)
    b.box(
      x,
      y + 0.65 + i * 0.09,
      z - 0.26 - i * 0.012,
      1.9,
      0.074,
      0.042,
      0x935337,
    );
  for (const s of [-0.74, 0.74]) {
    const foot = Math.min(
      y,
      bank?.(x + s, z - 0.22) ?? y,
      bank?.(x + s, z + 0.22) ?? y,
    );
    const height = y + 0.46 - foot;
    b.box(x + s, foot + height / 2, z, 0.085, height, 0.44, 0x303233);
    b.box(x + s, y + 0.67, z - 0.27, 0.07, 0.6, 0.055, 0x303233, 0, -0.12);
  }
  b.walls.rect(x, z, 1.9, 0.58, false);
}

export function outdoors(data) {
  const b = new Build(75);
  b.faceSize = 246;
  const shore = shoreline(data.water.find(isLake), data.water.find(isPond));
  data.water = data.water.filter((p) => !isPond(p) && !isLake(p));
  b.actions = [];
  b.layout = [];
  const lawn = outsideResidence(b);
  lawn.floor(
    [
      [-1400, -1400],
      [1400, -1400],
      [1400, 1400],
      [-1400, 1400],
      [-1400, -400],
      [-1000, -400],
      [-1000, -1000],
      [-1400, -1000],
    ],
    -0.018,
    tx.grass,
    [
      ...studentCuts,
      pacCut,
      needlesCut,
      lowerCut,
      ...davisCuts,
      ...lectureCuts,
      joinArts(joinWright(joinUniversity(joinPhysics(joinEngineering(scienceCut(eastCut)))), joinSouthPark(southCut)), joinLanguages(environmentCut, modernCut), hillCut),
      m3Cut,
      basementCut,
      hallmanCut,
      collegeCut,
      cifCut,
      optCut,
      brhCut,
      villageBank.cut,
      villageCut,
      northCut,
      apronCut,
      shore,
      qBasement,
      qAuditorium,
    ],
  );
  collegeGround(lawn, tx.grass);
  villageGround(b, tx);
  cifGround(lawn, tx.grass, data);
  lakeGround(lawn, tx.grass);
  optGround(lawn, tx.grass, data);
  brhGround(lawn, tx.grass, data);
  eastBank(lawn);
  southGround(lawn, tx);
  nrbGround(b, tx, data);
  artsGround(b, tx, data);
  dweGround(b, tx);
  waterlooPark(b, tx, data);
  kingStreet(b.walls, data);
  pasGround(b, data);
  modernGround(b, data);
  needlesGround(b, data);
  environmentGround(b, data);
  e2Ground(b, tx, data);
  physicsGround(b, tx);
  physicsYard(b, data);
  couttsGround(b, tx, data);
  graduateGround(b, tx, data);
  universityLane(b, data);
  rockCourt(b, data);
  for (const p of data.water) {
    b.floor(p, p[0][0] === 324.64 ? pondLevel : 0.002, tx.water);
    b.walls.poly(p);
  }
  laurel(b, data, shore);
  northwest(b);
  pacGrounds(b, tx, data);
  gatheringGrounds(b, data, groundShade);
  healthGrounds(b, tx);
  northTerrain(b, tx);
  northArc(b, data);
  columbiaWest(b);
  for (const p of data.lots) {
    if (p[0][0] === -530.38 || p[0][0] === -576.91) continue;
    if ([-273.34, -401.66, -385.46].includes(p[0][0])) {
      drapeOutside(lawn, p, 0.006, tx.road, villageCut);
      continue;
    }
    if (p[0][0] === -546.62 || p[0][0] === -594.96) continue;
    if (p[0][0] === 521.81 && p[0][1] === -484.65) continue;
    if (renisonLot(p)) continue;
    if (optSite(...p[0])) continue;
    if (p[0][0] === -118.01 || p[0][0] === -18.09) continue;
    if (p[0][0] === 359.29 || p[0][0] === 339.45 || p[0][0] === 149.02) continue;
    if (stjLot(p)) continue;
    if (wcriLots(p) || iconLots(p) || residenceLots(p)) continue;
    if (p[0][0] === -47.58 && p[0][1] === 30.63) {
      drapeOutside(lawn, p, 0.006, tx.road, apronCut);
      continue;
    }
    // Only the northern service court still uses the mapped footprint.
    if (p[0][0] === 468.35 && p[0][1] === 154.99) {
      drape(
        lawn,
        [
          ...p.slice(12, 26),
          [590.25, 54],
          [590.25, 66.6],
          [573.49, 66.62],
          [573.17, 73.02],
          [565.08, 71.8],
          [564.66, 77.2],
          [482.43, 75.34],
          [477.15, 73.16],
        ],
        0.006,
        tx.road,
      );
      continue;
    }
    if (p[0][0] === 623.39 || p[0][0] === 623.41) continue;
    if (!uwpLot(p) && p[0][0] !== 22.32 && !terminalLot(p) && !pacLot(p) && !courtAtHealth(p)) drape(lawn, p, 0.006, tx.road);
  }
  streets(lawn, data.paths);
  drape(
    b,
    [
      [383.67, 39.64],
      [480.041, 39.64],
      [479.09, 97.248],
      [479.21, 146.25],
      [476.36, 146.25],
      [469.8, 152.39],
      [465.41, 153.76],
      [464.74, 154.23],
      [464.74, 158.78],
      [455.77, 158.78],
      [455.77, 156.967],
      [443.342, 156.967],
      [397.53, 80.89],
      [383.85, 81.23],
    ],
    0.028,
    tx.road,
  );
  plazaFloor(b);
  for (let x of [244, 254, 266]) {
    b.box(x, 0.039, -110.7, 0.47, 0.01, 0.47, 0x505455);
    for (let i = 0; i < 8; i++)
      b.box(x - 0.185 + 0.051 * i, 0.045, -110.7, 0.024, 0.005, 0.41, 0x1e2828);
  }
  libraryGarden(data);
  trailPlanting(data);
  phillipTrees(data);
  uwpTrees(data);
  avenueSigns(b);
  for (const [x, z] of data.benches) {
    // The three indoor M3 benches are fitted at the atrium datum.
    if (x > 82 && x < 118 && z > -222 && z < -209) continue;
    if (parkArea(x, z)) continue;
    if (atGateway(x,z) || nrbGrade(x,z)!==undefined) continue;
    // The Rock Garden seats follow the diagonal paths and pergola.
    if (x > 46 && x < 82 && z > -50 && z < 0) continue;
    if (x === 134.76 && z === 63.89) continue; // Physics Walk alcove at EIT
    bench(b, x, z);
  }
  const hydro = westmountFixtures(b, data.lights);
  for (const lamp of data.lights) {
    if (hydro.has(lamp)) continue;
    const [x, z] = lamp;
    if (cifSite(x, z) || optSite(x, z)) continue;
    // East-side lamps are on the surveyed utility line along Phillip.
    if (z >= -389 && z <= 148 && Math.abs(x-613-.033*z) < 1.21) continue;
    if (x === 598.98 && z === -423.8) continue;
    if (nrbGrade(x,z)!==undefined || atGateway(x, z) || terminalLight(x, z) || northLighting(x, z)) continue;
    // Ring Road's crook lamps sit behind the galvanized panels.
    if (
      (x === 295.01 && z === -104.05) ||
      (x === 300.97 && z === -79.76) ||
      (x === 289.75 && z === -146.74) ||
      (x === 287.75 && z === -164.91) ||
      (x === 291.65 && z === -127.56) ||
      (x === 322.85 && z === 10.05) ||
      (x === 314.86 && z === -15.23)
    )
      continue;
    if (x === 334.15 && z === 47.06) continue; // Hooked arm at the E3 loading crossing
    if (
      (x === 509.47 && z === 139.62) ||
      (x === 430.5 && z === 80.45) ||
      (x === 457.45 && z === 95.45) ||
      (x === 454.53 && z === 138.13)
    )
      continue;
    const grade = collegeGrade(x,z) ?? gradGrade(x,z) ?? artsGrade(x,z) ?? southGrade(x,z) ?? physicsGrade(x, z) ?? dweGrade(x, z) ?? e2Grade(x, z) ?? pacGrade(x, z) ?? healthGrade(x, z) ?? scienceGrade(x, z) ?? eastGrade(x, z) ?? 0;
    b.pole(x, grade + 2.52, z, 0.12, 5, 0x303535);
    b.pole(x, grade + 5.1, z, 0.53, 0.23, 0xfdf5d4);
    b.pole(x, grade + 5.24, z, 0.71, 0.085, 0x273033);
    b.walls.add([x, z], [x, z], 0.085);
  }
  for (let i = 0; i < 9; i++) {
    const x = 243 + i * 1.31;
    for (const s of [-1, 1])
      b.pole(x, 0.43, -113.5 + s * 0.39, 0.053, 0.86, 0x757e7d);
    b.box(x, 0.84, -113.5, 0.055, 0.059, 0.81, 0x757e7d);
  }
  for (let x = 244; x < 255; x += 1.5) b.contact(x, -113.41, 2.9, 2.66);
  for (let x = 244; x < 249; x += 1.5) b.contact(x, -102.86, 2.2, 2.7);
  for (let x = 254; x < 257; x++) b.contact(x, -99, 2.8, 2.44);
  for (let [x, z] of [
    // Keep the trees along the west and south edges of the work yard.
    [97.31, -123.94],
    [100.92, -117.99],
    [105.41, -111.68],
    [95.62, -109.72],
    [226.24, -166.72],
    [218.39, -166.75],
    [209.15, -166.63],
    [201.26, -166.67],
    [111.78, -115.49],
    [48.382, -45.931, 0, 0.706, 0.73],
    // The two Ring Road trees sit in the verge beyond the SLC windows.
    [-100.172, -88.281],
    [-87.925, -75.931],
    // Beside the patio steps, on the narrow verge between rail and path.
    [-25.51, -90.04],
    [-121.44, -164.7],
    [-129.07, -169.33],
  ]) {
    data.trees.push([x, z]);
    if (x === -25.51 && z === -90.04)
      b.contact(x, z, 1.53, 4.22, 0.006);
    else if (scienceGrade(x, z) !== undefined || eastGrade(x, z) !== undefined)
      groundShade(b, x, z, 5.8, 5.35);
    else b.contact(x, z, 5.8, 5.35);
  }
  data.trees.push(...resurrectionTrees, ...westmountTrees);
  southTrees(data);
  trailEntrance(b, data);
  architecture(b, data);
  const track = train(b, data);
  const group = b.finish();
  // Static geometry is batched in campus coordinates. Keep distant silhouettes
  // while omitting small trim, furniture and sign text as they recede into fog.
  const cells = group.children.filter((o) => o.isMesh);
  group.updateMatrixWorld(true);
  for (const mesh of cells) fixedBounds(mesh);
  function visibility(position, mobile) {
    for (const mesh of cells) {
      if (mesh.isInstancedMesh) {
        const r =
          mesh.geometry.type === "CylinderGeometry" ? 96 : mobile ? 121 : 173;
        mesh.visible = mesh.boundingBox.distanceToPoint(position) < r;
      } else if (mesh.geometry.type === "PlaneGeometry") {
        mesh.visible = mesh.position.distanceToSquared(position) < 95 ** 2;
      } else {
        mesh.visible =
          mesh.geometry.boundingBox.distanceToPoint(position) <
          (mobile ? 245 : 340);
      }
    }
  }
  return {
    group,
    walls: b.walls,
    track,
    avenueSignals: avenueFittings,
    visibility,
    actions: b.actions,
    layout: b.layout,
  };
}
export function forest(world, data, models) {
  const groups = new Map();
  const trees = data.trees;
  for (const [x, z, species, size, angle, soil, spread] of trees) {
    if (x === 9.95 && z === -148.89) continue;
    const variation = parkTreeVariation(species, x, z);
    const cell = variation ? parkTreeCellSize : 70;
    const k =
      Math.floor(x / cell) +
      "," +
      Math.floor(z / cell) +
      "," +
      (species ?? Math.floor(rand() * 3));
    if (!groups.has(k)) groups.set(k, []);
    const m = new T.Matrix4()
      .makeRotationY(angle ?? rand() * PI * 2)
      .scale(
        new T.Vector3(...(variation?.scale ?? [1, 1, 1])).multiplyScalar(
          size ?? 0.59 + rand() * 0.42,
        ),
      )
      .setPosition(
        x,
        x > 345 && x < 367 && z > -28 && z < 17
          ? engineeringHeight(x, z)
          : (soil ?? lakeGrade(x, z) ?? villageGrade(x, z) ?? collegeGrade(x, z) ?? parkGrade(x, z) ??
              gradGrade(x, z) ??
              artsGrade(x, z) ??
              environmentGrade(x, z) ??
              southGrade(x,z) ??
              pasGrade(x, z) ??
              modernGrade(x, z) ??
              needlesGrade(x, z) ??
              physicsGrade(x, z) ??
              dweGrade(x, z) ?? e2Grade(x, z) ??
              couttsGrade(x, z) ??
              pacGrade(x, z) ??
              northGrade(x, z) ??
              healthGrade(x, z) ??
              westGrade(x, z) ??
              scienceGrade(x, z) ??
              serviceGrade(x, z) ??
              eastGrade(x, z) ??
              0),
        z,
      );
    if (spread) m.scale(new T.Vector3(spread, 1, spread));
    m.parkTint = variation?.tint;
    groups.get(k).push(m);
    const base = m.elements[13];
    world.walls
      .between(base - 0.42, base + 4.092)
      .add(
        [x, z],
        [x, z],
        species === 3 || species === "park-willow" ? 0.562 : 0.18,
      );
  }
  for (const batch of treeBatches(groups, models)) {
    world.group.add(batch);
    distanceBatches(world, batch, "tree");
  }
}

// One instanced group per cell and species, keyed "x,z,species".
export function treeBatches(groups, models) {
  const batches = [];
  for (const [k, list] of groups) {
    const kind = k.split(",")[2];
    const model = parkTreeModel(kind, models, tx) ?? models[+kind].scene;
    model.updateMatrixWorld(true);
    const batch = new T.Group();
    batch.name = "Trees";
    model.traverse((o) => {
      if (!o.isMesh || o.material.name.includes("autumn")) return;
      if (o.material.name === "Salix bark") o.material = tx.bark;
      if (o.material.name === "Salix leaves") o.material = tx.catkins;
      // Thin only foliage obstructing the camera. Keep distant trees and their shadows intact.
      if (
        o.material.isMeshStandardMaterial &&
        /leaves|needles|twig/.test(o.material.name)
      ) {
        o.material.onBeforeCompile = (shader) => {
          shader.fragmentShader = shader.fragmentShader
            .replace(
              "#include <alphatest_fragment>",
              `
            #include <alphatest_fragment>
            float foreground=1.0-smoothstep(5.45,7.4,vViewPosition.z);
            float middle=1.0-smoothstep(1.0,2.6,length(vViewPosition.xy));
            float threshold=fract(52.982 * fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
            if (threshold < foreground*middle) discard;
          `,
            )
            .replace(
              "#include <opaque_fragment>",
              `#if NUM_DIR_LIGHTS > 0
            float backlit=pow(clamp(dot(normalize(-vViewPosition),directionalLights[0].direction),0.,1.),4.);
            outgoingLight+=diffuseColor.rgb*directionalLights[0].color*(.05+.3*backlit);
            #endif
            #include <opaque_fragment>`,
            );
        };
      }
      const mesh = new T.InstancedMesh(o.geometry, o.material, list.length);
      list.forEach((m, i) => {
        mesh.setMatrixAt(i, m.clone().multiply(uwpCrown(m, o) ?? pineCrown(m, o)));
        if (m.parkTint && /leaves|needles/.test(o.material.name))
          mesh.setColorAt(i, new T.Color().setRGB(...m.parkTint));
      });
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      mesh.computeBoundingSphere();
      mesh.userData.tree = true;
      batch.add(mesh);
    });
    batches.push(batch);
  }
  return batches;
}
