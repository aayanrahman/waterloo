// Usage: node scripts/park-tree-diagram.mjs [directory containing aerial.png]
import { readFileSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import before from "./park-tree-survey.json" with { type: "json" };
import layout from "../src/park-tree-layout.json" with { type: "json" };
import { parkTreeRows as after } from "../src/park-trees.js";

const dir = resolve(process.argv[2] ?? "../waterloo-vegetation-shots/placement");
const aerial = readFileSync(join(dir, "aerial.png")).toString("base64");
const red = "#ff5356", green = "#4dff92", gold = "#ffdc64";
const count = n => n.toLocaleString("en-CA");

// Inverse of the game survey rotation, then linear interpolation in the
// City's 3000 × 1985 EPSG:4326 image. Both panels use the same window.
function pixel([x, z]) {
  const e = (2 * x + z) / Math.sqrt(5), n = (x - 2 * z) / Math.sqrt(5);
  return [e / 80930 / 0.0204 * 3000, (0.002 - n / 111120) / 0.0135 * 1985];
}

function dot(x, y, r, color) {
  return `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r}" fill="${color}" stroke="#101f24" stroke-width="${r * 0.32}"/>`;
}

function label(x, y, text, size, weight = 400, color = "#f5faf8", anchor = "start") {
  return `<text x="${x}" y="${y}" font-size="${size}" font-weight="${weight}" fill="${color}" text-anchor="${anchor}">${text}</text>`;
}

function panel(trees, left, width) {
  const current = trees === after, color = current ? green : red;
  const scale = width / 2400, top = 124;
  const mark = (p, r, fill) => {
    const [x, y] = pixel(p);
    return dot(left + (x - 350) * scale, top + (y - 60) * scale, r * scale, fill);
  };
  const title = (current ? "After" : "Before") + "  ·  " + count(trees.length) + " trees";
  const clumps = layout.shrubs.filter((_, i) => i % 3 === 0);
  return [
    dot(left + 11, 91, 9, color), label(left + 32, 100, title, 27, 600),
    current ? dot(left + width - 221, 91, 7, gold) +
      label(left + width - 204, 99, clumps.length + " shrub clumps", 22) : "",
    `<clipPath id="map${left}"><rect x="${left}" y="${top}" width="${width}" height="${1440 * scale}"/></clipPath>`,
    `<g clip-path="url(#map${left})">`,
    `<use xlink:href="#aerial" transform="translate(${left - 350 * scale} ${top - 60 * scale}) scale(${scale})"/>`,
    `<rect x="${left}" y="${top}" width="${width}" height="${1440 * scale}" fill="#0a1c24" opacity="0.26"/>`,
    ...trees.map(p => mark(p, 5.5, color)),
    ...(current ? clumps.map(p => mark(p, 4.6, gold)) : []),
    "</g>",
  ].join("\n");
}

for (const [file, panels] of [["tree-placement-before-after", [before, after]], ["before", [before]], ["after", [after]]]) {
  const width = panels.length === 1 ? 2340 : 1160;
  const height = 124 + width * 0.6 + 62;
  const breakdown = `${layout.rows.length} along paths    ·    ${layout.groves.length} in groves    ·    ${layout.shade.length} for shade    ·    ${layout.frontage.length} at Seagram and the stadium`;
  const svg = [
    `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="2400" height="${height}" viewBox="0 0 2400 ${height}" font-family="Helvetica Neue, Helvetica, sans-serif">`,
    `<defs><image id="aerial" width="3000" height="1985" xlink:href="data:image/png;base64,${aerial}"/></defs>`,
    `<rect width="2400" height="${height}" fill="#102329"/>`,
    label(30, 50, "Waterloo Park   /   Tree placement", 36, 700),
    panels.includes(after) ? label(2370, 48, breakdown, 22, 400, "#bde3da", "end") : "",
    ...panels.map((trees, i) => panel(trees, 30 + i * (width + 20), width)),
    label(30, height - 23, "2024 spring aerial and inventory © City of Waterloo · Open Data Licence     /     Map data © OpenStreetMap contributors · ODbL     /     CanElevation © Natural Resources Canada · Open Government Licence – Canada", 20, 400, "#c7d7d5"),
    "</svg>",
  ].join("\n");
  writeFileSync(join(dir, file + ".svg"), svg);
}
