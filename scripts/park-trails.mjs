// macOS, Node 22. Pass the folder containing the City's park-2024-2000.jpg.
// The SVGs stay in the temporary directory printed below for inspection.
import { execFileSync } from "node:child_process";
import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import land from "../src/park-land.json" with { type: "json" };
import { parkTerrain, boardwalks, boardwalkWidth, parkBridges } from "../src/park-grade.js";

const dir = mkdtempSync(join(tmpdir(), "park-trails-"));
const out = resolve("docs/screenshots/park-trails");
mkdirSync(out, { recursive: true });
const photo = resolve(process.argv[2], "park-2024-2000.jpg");
const { points, faces: after } = parkTerrain();
const before = {};
for (const [kind, row] of Object.entries(land.faces)) {
  const ids = new Uint16Array(row.length);
  for (let i = 0; i < row.length; i++) ids[i] = row[i] + (ids[i - 3] ?? 0);
  before[kind] = ids;
}

// Linearize campus metres -> lat/lon -> EPSG:26917 at (550,935).
// North-up 4096 x 2508 export, NW corner (537326.875,4813119.215),
// 0.268136 m/px. Maximum error at a survey vertex is 0.16 px.
function pixel([x, z]) {
  x -= 550;
  z -= 935;
  return [
    1747.852486 + 3.32473141 * x + 1.685745 * z,
    1799.38921 - 1.68562874 * x + 3.324496 * z,
  ];
}
const xy = points.map(pixel);
const map = {
  grass: "#95b483", field: "#749e74", garden: "#56775d", water: "#548ba9",
  road: "#90978f", street: "#969c94", lot: "#a5aaa0", sand: "#deceb1",
  diamond: "#c79b72", clay: "#c5a07a", marsh: "#738b68", cobble: "#b3b3a2",
  court: "#86a9a7", trail: "#29323b", asphalt: "#626974", gravel: "#dfb36f",
  path: "#fffae6", walk: "#dbddd1", deck: "#88694f",
};
const overlay = {
  grass: "#82d998", water: "#73b6da", road: "#a9acbc",
  trail: "#ff5485", asphalt: "#4dcaff", gravel: "#ffb640",
  path: "#77ffe3", walk: "#e0f5a4", deck: "#ffceaa",
};
const jobs = [];
function render(name, title, bounds, width, aerial, panels) {
  const [left, top, w, h] = bounds;
  const scale = width / w, height = Math.round(h * scale);
  const colours = aerial ? overlay : map;
  const total = width * panels.length;
  const svg = [`<svg xmlns="http://www.w3.org/2000/svg" width="${total}" height="${height + 80}">`];
  const rect = (x, y, w, h, c) =>
    svg.push(`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}"/>`);
  const text = (x, y, size, value, colour = "#ffffff") =>
    svg.push(`<text x="${x}" y="${y}" font-size="${size}" font-family="Helvetica" fill="${colour}">${value}</text>`);
  rect(0, 0, total, 80, "#182b31");
  text(20, 31, 22, title);
  text(total - 268, 29, 13, "CITY OF WATERLOO    /    SPRING 2024", "#b9d4d1");
  const key = { trail: "Trail", asphalt: "Asphalt", path: "Concrete", walk: "Sidewalk", gravel: "Gravel", grass: "Grass", water: "Water", deck: "Deck" };
  Object.entries(key).forEach(([k, label], i) => {
    const x = 20 + i * (total - 24) / 8;
    rect(x, 51, 13, 13, !aerial && k === "trail" && panels.length === 1 && panels[0] === before ? "#bcbfbe" : colours[k]);
    text(x + 20, 63, 14, label, "#e3eeec");
  });
  const project = ([x, y]) => [((x - left) * scale).toFixed(2), ((y - top) * scale).toFixed(2)].join(",");
  const vertices = xy.map(project);
  panels.forEach((faces, i) => {
    const offset = width * i;
    svg.push(`<clipPath id="crop${i}"><rect x="${offset}" y="80" width="${width}" height="${height}"/></clipPath>`);
    svg.push(`<g transform="translate(${offset},80)" clip-path="url(#crop${i})">`);
    if (!aerial) rect(0, 0, width, height, "#edf0e8");
    for (const [kind, c] of Object.entries(colours)) {
      const row = faces[kind];
      if (!row) continue;
      let d = "";
      for (let j = 0; j < row.length; j += 3) {
        const a = row[j], b = row[j + 1], p = row[j + 2];
        d += `M${vertices[a]} ${vertices[b]} ${vertices[p]}Z`;
      }
      const opacity = aerial ? ({ grass: 0.09, water: 0.18, road: 0.18 }[kind] ?? 0.68) : 1;
      const fill = !aerial && kind === "trail" && faces === before ? "#bcbfbe" : c;
      svg.push(`<path d="${d}" fill="${fill}" fill-opacity="${opacity}"/>`);
    }
    const deck = (line, metres) => svg.push(
      `<polyline points="${line.map(pixel).map(project).join(" ")}" stroke="${colours.deck}" stroke-width="${metres * scale / 0.268136}" fill="none"/>`,
    );
    for (const [a, b, metres] of parkBridges) deck([a, b], metres);
    for (const line of boardwalks) deck(line, boardwalkWidth);
    rect(12, 12, 88, 28, "#182b31");
    text(25, 31, 14, faces === before ? "BEFORE" : "AFTER");
    svg.push("</g>");
    if (i) rect(offset - 2, 80, 4, height, "#182b31");
  });
  svg.push("</svg>");
  writeFileSync(join(dir, name + ".svg"), svg.join("\n"));
  jobs.push({ name, bounds, width, height, aerial, count: panels.length });
}
const full = [0, 0, 4096, 2508];
const eby = [1920, 920, 1340, 820];
for (const faces of [before, after]) {
  const label = faces === before ? "before" : "after";
  render("trails-" + label, "Waterloo Park   /   Surface plan", full, 1600, false, [faces]);
  render("overlay-" + label, "Waterloo Park   /   Aerial alignment", full, 1050, true, [faces]);
}
render("trails-before-after-eby", "Eby Farm to the Grist Mill", [1870, 925, 2020, 1030], 1000, false, [before, after]);
render("overlay-zoom-eby", "Eby Farm and East playground", eby, 680, true, [before, after]);
render("overlay-zoom-lake", "Silver Lake promenade", [2290, 1070, 1550, 910], 720, true, [before, after]);

// AppKit rasterizes the SVGs without a browser, display or extra packages.
writeFileSync(join(dir, "jobs.json"), JSON.stringify(jobs));
writeFileSync(join(dir, "render.swift"), `
import AppKit
struct Job: Decodable {
  let name: String, bounds: [Double], width: Int, height: Int, aerial: Bool, count: Int
}
let args = CommandLine.arguments
let base = NSImage(contentsOfFile: args[1])!
base.size = NSSize(width: 4096, height: 2508)
let data = try Data(contentsOf: URL(fileURLWithPath: "jobs.json"))
for job in try JSONDecoder().decode([Job].self, from: data) {
  let layer = NSImage(contentsOfFile: job.name + ".svg")!
  let bmp = NSBitmapImageRep(bitmapDataPlanes: nil, pixelsWide: job.count * job.width,
    pixelsHigh: job.height + 80, bitsPerSample: 8, samplesPerPixel: 4, hasAlpha: true,
    isPlanar: false, colorSpaceName: .deviceRGB, bytesPerRow: 0, bitsPerPixel: 0)!
  NSGraphicsContext.current = NSGraphicsContext(bitmapImageRep: bmp)
  if job.aerial {
    let b = job.bounds
    let crop = CGRect(x: b[0], y: 2508 - b[1] - b[3], width: b[2], height: b[3])
    for i in 0..<job.count {
      let frame = CGRect(x: i * job.width, y: 0, width: job.width, height: job.height)
      base.draw(in: frame, from: crop, operation: .copy, fraction: 1)
    }
  }
  layer.draw(in: CGRect(origin: .zero, size: layer.size))
  let url = URL(fileURLWithPath: args[2]).appendingPathComponent(job.name + ".png")
  try bmp.representation(using: .png, properties: [:])!.write(to: url)
}
`);
console.log("SVG directory", dir);
execFileSync("swift", ["-module-cache-path", join(tmpdir(), "park-swift"), "render.swift", photo, out], {
  cwd: dir, stdio: "inherit",
});
