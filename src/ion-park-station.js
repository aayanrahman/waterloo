import {
  parkPoint as at,
  parkSin,
  parkCos,
  parkCrossHeight,
} from "./ion-park.js";
import { parkGrade } from "./park-grade.js";

// These placements refer to the matching sections of ION-Park.blend. Keep
// the wide opening in the anchor and the staggered reader faces accessible.
function furniture(b, routeDiagram) {
  const angle = -Math.atan2(parkCos, parkSin);
  for (const side of [-1, 1]) {
    const yaw = angle + (side > 0 ? Math.PI : 0);
    function panel(s, y, depth, w, h, draw, px = 512) {
      const [x, z] = at(s, side * depth);
      b.panel(x, y, z, w, h, yaw, draw, px);
    }
    panel(
      13.65,
      4.68,
      0.326,
      4.32,
      0.959,
      (g, w, h) => {
        g.textAlign = "center";
        g.shadowBlur = 4;
        g.shadowColor = "#151616";
        g.shadowOffsetY = 5;
        g.fillStyle = "white";
        g.font = "bold 59px Arial";
        g.fillText("Laurier –", w / 2, 61, w * 0.5);
        g.fillText("Waterloo Park", w / 2, 128, w * 0.617);
        g.font = "bold italic 63px Arial";
        g.fillStyle = "#0070bf";
        g.strokeStyle = "#89b5e3";
        g.lineWidth = 3;
        for (const [name, x] of [
          ["ion", 78],
          ["GRT", w - 78],
        ]) {
          g.strokeText(name, x, 71, 114);
          g.fillText(name, x, 71, 114);
        }
      },
      768,
    );
    panel(28.708, 1.56, 0.097, 1.318, 1.853, routeDiagram(side, 4), 768);
    panel(45.872, 1.68, 0.116, 1.729, 1.564, (g, w, h) => {
      g.fillStyle = "#eef1eb";
      g.fillRect(0, 0, w, h);
      g.fillStyle = "#005986";
      g.fillRect(0, 0, w, 98);
      g.fillStyle = "white";
      g.font = "bold 49px Arial";
      g.fillText("Waterloo Park", 36, 67);
      g.fillStyle = "#006e69";
      g.font = "bold 30px Arial";
      g.fillText("Laurel Trail", 37, 169);
      g.fillText("Seagram Drive", 37, 269);
      g.fillText("Waterloo Park", 37, 370);
      g.fillStyle = "#233139";
      g.font = "23px Arial";
      g.fillText("University of Waterloo", 38, 203);
      g.fillText("Wilfrid Laurier University", 38, 303);
      g.fillText("Uptown Waterloo", 38, 404);
      g.font = "54px Arial";
      const north = side > 0 ? "←" : "→";
      g.fillText(north, w - 98, 188);
      g.fillText(north, w - 98, 288);
      g.fillText(side > 0 ? "→" : "←", w - 98, 388);
    });
    for (const [s, y, r, w, h, text] of [
      [
        10.221,
        3.072,
        0.097,
        2.32,
        0.308,
        side < 0
          ? "To Fairway, Kitchener   ›››"
          : "To Conestoga, Waterloo   ›››",
      ],
      [13.65, 3.246, 0.722, 2.76, 0.171, "Laurier – Waterloo Park"],
      [18.69, 3.246, 0.722, 2.76, 0.171, "Laurier – Waterloo Park"],
      [
        22.06,
        2.969,
        0.115,
        2.296,
        0.328,
        side < 0 ? "301   Fairway" : "301   Conestoga",
      ],
      [
        29.52,
        2.969,
        0.115,
        2.296,
        0.328,
        side < 0 ? "301   Fairway" : "301   Conestoga",
      ],
      [28.708, 2.71, 0.103, 1.84, 0.215, "ⓘ   Information"],
    ]) {
      const [x, z] = at(s, side * r);
      b.sign(
        x,
        y,
        z,
        w,
        h,
        yaw,
        text,
        "#121a20",
        y === 2.969 ? "#ffbc5a" : "#f2f3f4",
      );
    }
  }
  for (const dir of [-1, 1]) {
    const [x, z] = at(dir < 0 ? 6.569 : 69.702);
    b.sign(
      x,
      3.105,
      z,
      2.617,
      0.327,
      Math.atan2(dir * parkSin, dir * parkCos),
      dir < 0
        ? "↙ To Conestoga     To Fairway ↘"
        : "↙ To Fairway     To Conestoga ↘",
    );
  }
  // prettier-ignore
  for (const [lo,hi,r,low] of [
    [5.41,5.41,0.146,true],
    [9.01,9.01,0.119],
    [11.47,15.83,0.333],
    [16.17,16.17,0.119],
    [17.662,19.04,0.339,true],
    [19.597,23.647,0.483],
    [26.25,26.25,0.328],
    [27.084,27.954,0.402],
    [27.955,29.462,0.123],
    [29.462,30.33,0.404],
    [31.29,31.29,0.119],
    [36.33,36.33,0.119],
    [36.59,39.31,0.404],
    [43.6,43.6,0.069],
    [44.929,46.815,0.127],
    [52.358,52.358,0.069],
    [53.732,55.478,0.481,true],
    [57.54,58.95,0.337,true],
    [60.837,60.837,0.069],
    [64.94,65.42,0.312,true],
    [70.81,70.81,0.146,true],
  ]) b.walls.add(at(lo),at(hi),r,!low);
  b.walls.add(at(12.572, -0.564), at(14.67, -0.564), 0.225, false);
  for (const s of [19.597, 23.647])
    b.walls.add(at(s, -1.036), at(s, 1.036), 0.031);
}

function fence(b, mesh, start, end, r) {
  const a = at(start, r),
    z = at(end, r);
  b.wall(a, z, 0.089, 1.241, mesh);
  b.line(a, z, 1.353, 0.041, 0.039, 0x272c2e);
  const n = Math.ceil((end - start) / 3.02);
  for (let i = 0; i <= n; i++) {
    const [x, y] = at(start + ((end - start) * i) / n, r);
    b.pole(x, 0.693, y, 0.064, 1.396, 0x272c2e);
  }
  b.walls.add(a, z, 0.053, false).top = 1.382;
}

export function parkTrees(trees) {
  // Individual crowns along the east fork, the west field and Seagram.
  // prettier-ignore
  for (const [s,r,k,scale,angle] of [
    [-39.02,-13.16,0,0.93,2.51], [-37.63,-15.69,1,0.78,3.77],
    [-29.41,21.91,2,1.05,1.915], [-24.36,24.24,0,0.79,6.01],
    [-48.48,17.93,0,0.823,3.02], [-55.41,24.53,1,0.991,2.87],
    [19.66,20.13,0,0.619,3.314], [34.71,26.08,1,0.983,2.397],
    [42.2,22.61,2,1.056,0.734], [44.23,18.86,1,0.779,3.89],
    [56.84,22.16,0,0.912,2.075], [57.89,35.18,2,1.033,0.772],
    [69.83,33.57,0,0.941,1.4], [75.17,37.48,1,0.87,2.799],
    [90.51,11.62,1,0.712,3.266], [100.48,10.83,0,0.97,5.392],
    [113.9,11.96,1,0.721,0.443], [126.54,12.46,0,0.833,2.23],
    [141.56,10.31,1,0.714,3.911],
    [75.87,31.16,0,0.902,4.63],[88.83,30.58,2,0.736,5.23],
    [99.07,48.88,1,0.943,1.617],[88.83,88.21,0,1.09,1.342],
    [-40.92,-20.53,0,0.972,4.31],[-57.28,-25.3,2,0.868,5.091],
    [-50.88,-22.07,0,0.953,1.733],[-85.12,-23.42,2,0.887,4.22],
    [-93.46,-17.89,0,1.077,5.552],
  ]) trees.push([...at(s,r), k,scale,angle]);
}

export function parkScenery(b, t, mesh, routeDiagram) {
  furniture(b, routeDiagram);
  // prettier-ignore
  for (const [start,end,r] of [
    [-93.6,-24.59,6.925],[-92.3,-25.86,-6.81],
    [2.55,78.119,6.971],[1.23,77.928,-6.753],
    [87.12,121.44,-6.683],[87.03,118.14,7.037]
  ]) fence(b,mesh,start,end,r);
  parkPaving(b, t);
}

// Work in the island coordinates. The road crosses at a skew, with a
// shallow S bend beside the southwest curb. The rail slots remain straight.
function parkPaving(b, t) {
  const weathered = (hex) => {
    const m = t.painted.clone();
    m.color.set(hex);
    m.roughness = 0.866;
    m.metalness = 0;
    return m;
  };
  const yellow = weathered(0xe9bd53),
    rubber = weathered(0x33302e);
  const slab = (points, material, y = 0.028) =>
    b.floor(
      points.map(([s, r]) => at(s, r)),
      y,
      material,
    );
  function quad(r0, s0, e0, r1, s1, e1, mat, dy = 0) {
    const pts = [
      [r0, s0],
      [r0, e0],
      [r1, e1],
      [r1, s1],
    ].map(([r, s]) => {
      const [x, z] = at(s, r);
      return [x, parkCrossHeight(r) + dy, z];
    });
    b.face(
      pts,
      mat,
      pts.map(([x, , z]) => [x, z]),
      [0, 1, 2, 0, 2, 3],
    );
  }
  // SeagramBend and SeagramLot meet these slabs at the two abutments.
  const limits = [-9.4, -5.85, 5.85, 9.4];
  const grooves = [];
  for (const track of [-3.81, 3.81])
    for (const k of track < 0
      ? [-1.107, -0.717, 0.327, 0.717]
      : [-0.717, 0.717]) {
      grooves.push(track + k);
      limits.push(track + k - 0.091, track + k + 0.091);
    }
  limits.sort((a, c) => a - c);
  const centre = (r) => -11.38 + 0.19 * r;
  const north = (r) => -22.4 + 0.139 * r;
  for (let i = 1; i < limits.length; i++) {
    const a = limits[i - 1],
      c = limits[i];
    if (grooves.some((g) => a < g && c > g)) continue;
    const mat =
      Math.abs((a + c) * 0.5) > 2.335 && Math.abs((a + c) * 0.5) < 5.86
        ? rubber
        : t.stone;
    quad(
      a,
      north(a) - 1.212,
      centre(a) - 5.617,
      c,
      north(c) - 1.212,
      centre(c) - 5.617,
      mat,
    );
    quad(
      a,
      centre(a) - 5.617,
      centre(a) + 5.617,
      c,
      centre(c) - 5.617,
      centre(c) + 5.617,
      mat,
    );
    quad(a, centre(a) + 5.617, 0, c, centre(c) + 5.617, 0, mat);
    quad(a, 79.06, 85.4, c, 79.06, 85.4, mat);
  }
  // The trail to University joins the corner of the Lot A walk. One
  // polygon carries the Y junction through to the crossing's north walk.
  // prettier-ignore
  slab([[-102.5,-11.5],[-36.15,-12.012],[-33.21,-12.13],[-38.94,-17.47],
    [-50.92,-26.97],[-49.31,-28.94],[-37.68,-19.62],[-28.93,-12.85],
    [-26.43,-12.16],[-22.67,-12.353],[-22.43,-8.564],[-29.03,-8.615],[-36.04,-8.51],
    [-102.5,-8.012]],t.path,0.032);
  b.line(
    at(-28.482, -10.255),
    at(-100.314, -9.831),
    0.043,
    0.092,
    0.004,
    0xe0b752,
  );
  // Laurel Trail continues along the west fence and turns away from the
  // line after the south crossing. The two slab ends are the last
  // points at grade zero. Their downhill halves on the same alignments
  // are in the park terrain with the rest of Laurel Trail.
  // prettier-ignore
  slab([[-3.82,-12.12],[-1.52,-13.33],[2.91,-13.504],[16.3,-12.43],[41,-11.5],
    [63.3,-11.246],[79.43,-11.347],[86.3,-12.026],[94.83,-14.28],[114.04,-21.28],[129.43,-20.92],[128.53,-17.48],[115.04,-18.09],[95.72,-11.103],[87.02,-8.67],[85.4,-8.17],[85.4,-6.92],
    [79.06,-6.92],[79.06,-7.94],[62.38,-7.856],[41.3,-8.022],[15.44,-9.061],[2.33,-9.82],[0.52,-9.061],[-.5,-7.015]],t.path,0.032);
  // prettier-ignore
  slab([[1.44,15.33],[8.74,15.027],[27.22,14.82],[46.38,12.207],[65.44,12.047],
    [78.1,10.787],[79.06,8.46],[85.4,8.46],[85.4,12.645],[79.2,14.569],
    [67.71,15.97],[47.109,16.038],[27.19,18.41],[11.87,19.3],[6.64,20.91],
    [9.82,27.84],[21.77,41.43],[19.41,41.86],[6.407,29.49],[2.997,21.84]],t.path,0.032);
  // prettier-ignore
  slab([[82.51,10.804],[85.08,16.31],[91.33,24.64],[99.66,28.83],[108.14,31.68],[114.28,26.21],[130.78,14.81],[132.97,18.04],
    [116.49,29.27],[110.162,35.72],[106.07,36.01],[97.09,31.66],[89.1,27.781],[82.22,18.51],[78.29,13.715]],t.path,0.04);
  // prettier-ignore
  slab([[64.63,13.79],[65.5,20.91],[66.604,26.19],[67.63,31.41],[64.65,32.38],[63.18,26.83],[61.78,20.97],[60.92,13.386]],t.path,0.041);
  // prettier-ignore
  slab([[1.582,15.7],[0,12.72],[0,9.4],[-0.9,9.4],[0.45,16.36]],t.path,0.04);
  // The fork and diagonal spur meet the surveyed SeagramLot apron.
  // Two facing goal frames beside the trail. Their back stays are pitched
  // towards the ends of the playing field.
  for (const [s, r, dir] of [
    [-0.31, -52.16, -1],
    [92.83, -49.831, 1],
  ]) {
    const frame = (u, h, v) => {
      const [x, z] = at(s + u * dir, r + v);
      return [x, (parkGrade(x, z) ?? 0) + h, z];
    };
    for (const v of [-3.66, 3.66]) {
      b.tube(frame(0, -0.03, v), frame(0, 2.44, v), 0.091, 0xeae7dc);
      b.tube(frame(0, 2.44, v), frame(1.23, 1.865, v), 0.047, 0xd9dcdb);
      b.tube(frame(1.23, 1.865, v), frame(1.79, -0.03, v), 0.044, 0xd9dcdb);
    }
    b.tube(frame(0, 2.44, -3.66), frame(0, 2.44, 3.66), 0.09, 0xeae7dc);
  }
  // prettier-ignore
  const stripe=[[1.11,-11.88],[16.03,-10.813],[41.09,-9.82],[62.44,-9.62],[79.44,-9.657],[86.42,-10.312],[94.93,-12.622],[114.24,-19.711],[128.86,-19.154]];
  // prettier-ignore
  slab([...stripe.map(([s,r])=>[s,r-.045]), ...stripe.slice().reverse().map(([s,r])=>[s,r+.045])],yellow,.044);
}
