// Refresh only the species join, never the thinned tree layout. Run from the
// repository root. Uniquely matched existing trees within 10 cm are retained;
// nearby or ambiguous records must not overwrite an unsurveyed canopy peak.
import { writeFile } from "node:fs/promises";
import { parkTrees } from "../src/park-trees.js";

const source = "https://services.arcgis.com/ZpeBVw5o1kjit7LT/ArcGIS/rest/services/Street_Tree_Inventory/FeatureServer/0";
const features = [];
for (;;) {
  const query = new URLSearchParams({
    f: "json",
    where: "STATUS = 'Existing'",
    outFields: "OBJECTID,COM_NAME",
    geometry: "-80.55,43.46,-80.525,43.475",
    geometryType: "esriGeometryEnvelope",
    inSR: "4326",
    outSR: "4326",
    spatialRel: "esriSpatialRelIntersects",
    resultRecordCount: "1000",
    resultOffset: String(features.length),
    orderByFields: "OBJECTID",
  });
  const response = await fetch(`${source}/query?${query}`, {
    signal: AbortSignal.timeout(30000),
  });
  if (!response.ok) throw Error(`Tree inventory HTTP ${response.status}`);
  const page = await response.json();
  if (page.error) throw Error(JSON.stringify(page.error));
  features.push(...page.features);
  if (!page.exceededTransferLimit) break;
  if (!page.features.length) throw Error("Empty inventory page");
}
const projected = features.map(({ geometry, attributes }) => {
  const e = (geometry.x + 80.544) * 80930;
  const n = (geometry.y - 43.471) * 111120;
  return { x: (2 * e + n) / Math.sqrt(5), z: (e - 2 * n) / Math.sqrt(5), ...attributes };
});
const layout = { trees: [] };
parkTrees(layout);
const names = [], trees = [];
for (const [x, z] of layout.trees) {
  const near = projected.filter((r) => Math.hypot(x - r.x, z - r.z) <= 0.1);
  if (near.length !== 1) continue;
  const record = near[0];
  let name = names.indexOf(record.COM_NAME);
  if (name < 0) {
    name = names.length;
    names.push(record.COM_NAME);
  }
  trees.push([x, z, record.OBJECTID, name]);
}
if (!trees.length) throw Error("No matching inventory records; keeping snapshot");
const snapshot = {
  source,
  retrieved: new Date().toISOString().slice(0, 10),
  status: "Existing",
  toleranceMetres: 0.1,
  columns: ["x", "z", "OBJECTID", "nameIndex"],
  names,
  trees,
};
// Keep one compact record per line so a refreshed join is easy to review.
const header = JSON.stringify({ ...snapshot, trees: undefined }, null, 2).slice(0, -2);
const records = trees.map((row) => `    [${row.join(", ")}]`).join(",\n");
await writeFile("src/park-tree-inventory.json", `${header},\n  "trees": [\n${records}\n  ]\n}\n`);
console.log(`Matched ${trees.length}/${layout.trees.length} retained park trees`);
