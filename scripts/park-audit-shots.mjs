// Fixed cameras for the Waterloo Park visual audit.
// Re-run after a merge, with the dev server already up:
//   npm run dev
//   node scripts/park-audit-shots.mjs
// Writes docs/park-audit/<id>.png. The aerial eases fog and draws the
// whole park mesh so the path layout is readable; every other shot uses
// the game fog, exposure and draw distance, with the avatar hidden.

import { mkdir, readFile, writeFile } from "node:fs/promises";
import { chromium } from "playwright";
import { startGame } from "./start-game.mjs";

const url = process.env.URL || "http://127.0.0.1:5173/";
const outDir = "docs/park-audit";

// stand: player x,z so the detailed model streams in.
// eye / at: world metres. eyeY "stand" sits 1.62 m above the surveyed grade.
const desktop = [
  {
    id: "01-aerial-overview",
    // Oblique from the south. Stays a normal +Y up camera; the game's
    // reversed depth buffer will not accept a nadir shot with a rewritten far plane.
    stand: [760, 900],
    eye: [900, 95, 1280],
    at: [800, -6, 980],
    fov: 56,
    aerial: true,
  },
  {
    id: "02-silver-lake-fountains",
    // On the pale hardscape north of the jets, looking across the basin to the lake.
    stand: [888, 948],
    eye: [888, "stand", 948],
    at: [892, -6.4, 1008],
    fov: 46,
    models: ["SilverLake"],
  },
  {
    id: "03-laurel-trail-spine",
    stand: [620, 780],
    eye: [540, 40, 700],
    at: [760, -6, 990],
    fov: 52,
    aerial: true,
  },
  {
    id: "04-eby-barn-barnshell",
    stand: [770, 890],
    eye: [770, "stand", 890],
    at: [730, -4, 845],
    fov: 38,
    models: ["EbyFarm"],
  },
  {
    id: "05-eby-playground",
    stand: [800, 910],
    eye: [800, "stand", 910],
    at: [748, 1, 862],
    fov: 40,
    models: ["EbyFarm"],
  },
  {
    id: "06-east-playground",
    stand: [900, 1000],
    eye: [900, "stand", 1000],
    at: [948, 1, 962],
    fov: 40,
    models: ["Victorian"],
  },
  {
    id: "07-splash-pad-skatepark",
    stand: [540, 900],
    eye: [540, "stand", 900],
    at: [498, -8, 930],
    fov: 50,
    models: ["Bauer"],
  },
  {
    id: "08-log-schoolhouse",
    stand: [860, 930],
    eye: [860, "stand", 930],
    at: [832, -1, 900],
    fov: 34,
    models: ["EastPicnic"],
  },
  {
    id: "09-grist-mill",
    stand: [970, 1155],
    eye: [970, "stand", 1155],
    at: [1045, -4, 1178],
    fov: 40,
    models: ["GristMill"],
  },
  {
    id: "10-bridges",
    stand: [830, 1070],
    eye: [830, "stand", 1070],
    at: [745, -8, 1025],
    fov: 46,
    models: ["ParkSpans"],
  },
  {
    id: "11-ion-laurier-waterloo-park",
    stand: [640, 590],
    eye: [640, "stand", 590],
    at: [585, 2, 545],
    fov: 40,
    models: ["ION-Park"],
  },
  {
    id: "12-west-lawns-trees",
    stand: [240, 780],
    eye: [280, "stand", 760],
    at: [120, 1, 790],
    fov: 55,
    models: ["WestFields", "Hilltop"],
  },
];

const mobile = [
  {
    id: "13-mobile-laurel-trail",
    stand: [730, 860],
    eye: [730, "stand", 860],
    at: [780, -4, 980],
    fov: 63,
  },
  {
    id: "14-mobile-splash-pad",
    stand: [520, 905],
    eye: [520, "stand", 905],
    at: [496, -8, 912],
    fov: 63,
    models: ["Bauer"],
  },
];

async function installCamera(page) {
  await page.evaluate(() => {
    const g = window.debugGame;
    const cam = g.camera;
    const base = {
      far: cam.far,
      near: cam.near,
      fov: cam.fov,
      density: g.scene.fog?.density ?? 0.0021,
    };
    const orig = g.renderer.render.bind(g.renderer);
    const inPark = (x, z) => x > -160 && x < 1220 && z > 520 && z < 1380;
    function showPark() {
      for (const o of g.world.group.children) {
        const c = o.userData.center;
        if (c && inPark(c.x, c.z)) o.visible = true;
        if (
          o.isMesh &&
          o.name.startsWith("Waterloo Park") &&
          o.geometry?.boundingBox
        ) {
          const bb = o.geometry.boundingBox;
          const x = (bb.min.x + bb.max.x) / 2;
          const z = (bb.min.z + bb.max.z) / 2;
          if (inPark(x, z)) o.visible = true;
        }
      }
    }
    g.renderer.render = (scene, camera) => {
      const shot = window.__audit;
      if (shot && camera === cam && scene === g.scene) {
        const y =
          shot.eye[1] === "stand" ? g.p.y + 1.62 : shot.eye[1];
        cam.up.set(...(shot.up || [0, 1, 0]));
        cam.position.set(shot.eye[0], y, shot.eye[2]);
        cam.lookAt(shot.at[0], shot.at[1], shot.at[2]);
        cam.fov = shot.fov;
        cam.near = base.near;
        cam.far = shot.aerial ? 520 : base.far;
        if (g.scene.fog) g.scene.fog.density = shot.aerial ? 0.00055 : base.density;
        cam.updateProjectionMatrix();
        if (shot.aerial) showPark();
        if (g.pose?.avatar) g.pose.avatar.visible = false;
        window.__camDebug = [cam.position.x, cam.position.y, cam.position.z, cam.far];
      }
      return orig(scene, camera);
    };
    document.getElementById("hud").style.visibility = "hidden";
  });
}

async function capture(page, shot) {
  const report = await page.evaluate(async (shot) => {
    const g = window.debugGame;
    const yaw = Math.atan2(shot.at[0] - shot.stand[0], shot.at[2] - shot.stand[1]);
    g.setYaw(yaw);
    g.p.place(shot.stand[0], shot.stand[1], yaw);
    window.__audit = shot;
    const need = shot.models || [];
    const deadline = performance.now() + (need.length ? 22000 : 2500);
    let ready = false;
    while (performance.now() < deadline) {
      ready = need.every((code) => {
        const root = g.scene.getObjectByName(code);
        if (!root?.visible) return false;
        return [...root.children].some(
          (c) => c.userData?.range === 300 && c.visible,
        );
      });
      if (ready || !need.length) break;
      await new Promise((r) => setTimeout(r, 200));
    }
    await new Promise((r) => setTimeout(r, shot.aerial ? 1200 : 700));
    const label =
      document.querySelector("#location")?.dataset.current ||
      document.querySelector("#location")?.textContent ||
      "";
    return {
      ready,
      label,
      y: g.p.y,
      cam: window.__camDebug,
      missing: need.filter((code) => {
        const root = g.scene.getObjectByName(code);
        return ![...(root?.children || [])].some(
          (c) => c.userData?.range === 300 && c.visible,
        );
      }),
    };
  }, shot);
  const file = `${outDir}/${shot.id}.png`;
  // The canvas never stops redrawing, so an element screenshot waits forever
  // for layout stability. Capture the viewport instead.
  await page.screenshot({ path: file, animations: "disabled", timeout: 20000 });
  console.log(
    shot.id,
    report.ready ? "detailed" : "distant",
    report.label,
    report.missing?.join(",") || "",
    "feet",
    report.y?.toFixed?.(2),
    "cam",
    report.cam?.map((n) => n.toFixed(0)).join(","),
  );
  return { ...shot, ...report, file };
}

async function runSet(browser, shots, viewport, mobile) {
  const page = await browser.newPage({
    viewport,
    deviceScaleFactor: mobile ? 2 : 1,
    hasTouch: mobile,
    isMobile: mobile,
  });
  page.on("pageerror", (e) => console.error("pageerror", e.message));
  await page.goto(url, { waitUntil: "domcontentloaded", timeout: 120000 });
  await startGame(page);
  await page.waitForFunction(() => window.debugGame, null, { timeout: 20000 });
  await page.waitForTimeout(800);
  await installCamera(page);
  const reports = [];
  for (const shot of shots) reports.push(await capture(page, shot));
  await page.close();
  return reports;
}

const browser = await chromium.launch({
  channel: process.env.CHROME_CHANNEL || "chrome",
  args: ["--enable-webgl", "--ignore-gpu-blocklist"],
});
try {
  await mkdir(outDir, { recursive: true });
  const only = process.env.SHOT?.split(",").filter(Boolean);
  const pick = (rows) => (only ? rows.filter((s) => only.some((id) => s.id.startsWith(id))) : rows);
  const desk = pick(desktop);
  const mob = pick(mobile);
  const reports = [
    ...(desk.length
      ? await runSet(browser, desk, { width: 1440, height: 900 }, false)
      : []),
    ...(mob.length
      ? await runSet(browser, mob, { width: 390, height: 844 }, true)
      : []),
  ];
  const rows = reports.map(({ id, file, label, ready, missing, stand, eye, at, fov }) => ({
    id, file, label, ready, missing, stand, eye, at, fov,
  }));
  let prev = [];
  try {
    prev = JSON.parse(await readFile(`${outDir}/manifest.json`, "utf8"));
  } catch {}
  const byId = new Map(prev.map((row) => [row.id, row]));
  for (const row of rows) byId.set(row.id, row);
  await writeFile(
    `${outDir}/manifest.json`,
    JSON.stringify([...byId.values()], null, 2),
  );
  console.log("wrote", reports.length, "shots");
} finally {
  await browser.close();
}
