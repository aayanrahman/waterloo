import { cifLocation, cifCeiling, cifCameraFloor, inCif } from "./cif-floor.js";
import { uwpCourtRoom } from "./uwp-court-floor.js";
import { optLocation, optCeiling, optCameraFloor } from "./opt-floor.js";
import { brhLocation, brhCeiling } from "./brh-floor.js";
import { ec1Location } from "./ec1-floor.js";
import { ec2Location } from "./ec2-floor.js";
import { millarLocation } from "./cmh-floor.js";
import { towerLocation } from "./uwp-floor.js";
import { installPoster } from "./dc-poster.js";
import { serviceLocation } from "./campus-services-plan.js";
import { villageLocation } from "./village-floor.js";
import { echLocation } from "./ech-floor.js";
import { playClaw } from "./claw-machine.js";
import { wcriLocation } from "./wcri-floor.js";
import { ev1Name, ev1Ceiling } from "./ev1-floor.js";
import { ev2Name, ev2Ceiling } from "./ev2-floor.js";
import { ev3Location } from "./environment-three-floor.js";
import { counterService } from "./davis-service.js";
import { readerAt, tapCard, advanceTap } from "./ion-fare.js";
import { lotBLocation } from "./lot-b.js";
import { m3Name, m3Ceiling } from "./math-three-floor.js";
import { pasName, pasCeiling } from "./pas-floor.js";
import { modernName, modernCeiling } from "./modern-floor.js";
import { garage } from "./garage.js";
import { needlesName, needlesCeiling } from "./needles-floor.js";
import { roadTraffic } from "./traffic.js";
import { actorLibrary, loadRig } from "./actor-library.js";
import { loadMoves } from "./moves.js";
import { savedProfile, saveProfile } from "./appearance.js";
import { accountSaver, loadAccount, signInUrl } from "./account.js";
import { moveLength } from "./pose.js";
import { startScreen } from "./start.js";
import { chatBox } from "./chat.js";
import { hitches } from "./telemetry.js";
import { censor } from "./moderation.js";
import {
  inDetailRange,
  mobileGraphics,
  surfaceScale,
  updateVisibleBranches,
} from "./render-budget.js";
import { inVestibule } from "./west-plaza-floor.js";
import { asset } from "./asset.js";
import { city } from "./city.js";
import { kingName } from "./king-floor.js";
import { parkName } from "./park-grade.js";
import { uptownName } from "./uptown-floor.js";
import { onCampus } from "./city-plan.js";
import { shopAt } from "./plaza-floor.js";
import { engineeringCeiling, engineeringLocation, engineeringOutside } from "./engineering";
import { ercLocation } from "./erc-floor.js";
import { nrbLocation } from "./nrb-floor.js";
import { gradLocation } from "./grad-floor.js";
import { lectureLocation } from "./lecture-floor.js";
import { hageyLocation } from "./hagey-floor.js";
import { cphLocation } from "./cph-floor.js";
import { dweLocation } from "./dwe-floor.js";
import { tcLocation } from "./tatham-floor.js";
import { schLocation } from "./sch-floor.js";
import { furnitureDetail } from "./detail";
import { trackOcclusion } from "./occlusion";
import { installCampusLifts } from "./campus-lifts.js";
import { installLibrary } from "./library";
import {
  libraryLocation,
  closestFloor,
  levels as libraryLevels,
  inWell,
} from "./library-floor";
import { installStudent } from "./student-centre";
import { studentLocation } from "./student-floor.js";
import { recreation } from "./pac-service";
import { arenaHeight, courtLevel } from "./pac-court-floor.js";
import { retailRoom } from "./university-retail.js";
import { universityLocation } from "./avenue-location.js";
import { gatheringName } from "./campus-seat.js";
import { seatNear, takeSeat, leaveSeat, advanceSeat } from "./campus-seat.js";
import { installPAC } from "./pac-hall";
import { pacLocation, pacCeiling } from "./pac-entry.js";
import { plantBanks } from "./creek-planting";
import { creekTime } from "./build";
import { installBreak } from "./rock-court.js";
import { bounce } from "./bounce";
import { qLocation } from "./quantum-floor";
import { scienceLocation } from "./science-floor";
import { fedLocation } from "./federation-floor";
import { healthLocation } from "./health-floor";
import { multiplayer } from "./multiplayer";
import { installDoors } from "./doors";
import { earthHeadroom, earthLocation } from "./earth-floor";
import { physicsLocation } from "./physics-floor";
import { chemistryLabel, inTunnel, wellAt } from "./chemistry-floor";
import { libraryCamera } from "./davis-view.js";
import { southLocation } from "./h-grade.js";
import { installSeagram } from "./seagram.js";
import { installHGates } from "./h-gates.js";
import { inDavis, davisLocation } from "./davis-floor";
import { installMath } from "./math";
import { upperLabel } from "./math-link";
import { inMath, mcDoors, mathLabel } from "./mc-floor";
import { loadModels } from "./models";
import { loadCampus } from "./mobile-campus";
import { sunDirection, shadowGrid } from "./daylight.js";
import { installAtmosphere, skyMaps } from "./sky.js";
import { campusPlan } from "./footprints";
import { dress } from "./set-dressing";
import "./style.css";
import { film, installGrade } from "./film";
import { groundY } from "./motion";
import {
  closeIn,
  lockOn,
  shoveNearest,
  startGesture,
  tickGesture,
  touchNearest,
} from "./gestures.js";
import { bindStick, cameraRate } from "./touch";
import * as T from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { KTX2Loader } from "three/addons/loaders/KTX2Loader.js";
import { MeshoptDecoder } from "three/addons/libs/meshopt_decoder.module.js";
import { prepare, PI, signs, textures } from "./build";
import { outdoors, forest } from "./grounds";
import { human, crowd } from "./people";
import { parkedBikes } from "./bike-model.js";
import { Player, delta, clamp, damp } from "./motion";
import {
  places,
  entries,
  byId,
  distance,
  scooters,
  arrival,
  counterAction,
  counterArrival,
  firstArrival,
} from "./places";
import { geese } from "./geese";
import { maps } from "./map";
import { room } from "./inside";

const touchUI = matchMedia("(any-pointer: coarse), (max-width: 730px)");
const $ = (id) => document.getElementById(id);
const p = new Player(),
  panel = $("panel"),
  canvas = $("game");
let network,
  mathHall,
  libraryHall,
  elevators,
  coffee,
  studentHall,
  athletics,
  recreationStaff,
  doors,
  renderer,
  uploads,
  precompile,
  renderFrame,
  wash,
  scene,
  camera,
  world,
  active,
  data,
  map,
  interior = null,
  hemi,
  sun,
  farSun,
  sky,
  pose,
  walkers,
  traffic,
  flock;
let yaw,
  pitch = 0.022,
  zoom = 5.55,
  cameraDistance = zoom,
  px = 1,
  action = null,
  shownAction,
  money = 25,
  myName = "",
  signedIn = null,
  studioCast,
  respawning = false;
const accountLoad = loadAccount();
const store = accountSaver((saved) => {
  if (saved.money < money - 0.001) {
    money = saved.money;
    $("cash").textContent = "$" + money.toFixed(2);
  }
});
function remember(now = false) {
  if (signedIn) store({ name: myName, look: p.appearance, money }, now);
}
function cash() {
  $("cash").textContent = "$" + money.toFixed(2);
  remember();
}
const keys = new Set(),
  stick = { x: 0, y: 0 },
  look = { x: 0, y: 0 },
  cache = new Map();
let touchRun = false,
  touchCrouch = false,
  touchBrake = false,
  touchLift = false,
  clearPads = () => {},
  orbit = null,
  lastDrag = 0,
  audio,
  muted = true,
  timer,
  talk,
  hitch,
  lastStep = 0;
function notify(msg) {
  msg = msg.replaceAll(" · ", " ");
  clearTimeout(timer);
  $("toast").textContent = msg;
  $("toast").style.opacity = 1;
  timer = setTimeout(() => ($("toast").style.opacity = 0), 2450);
}
function tone(f, d, g = 0.035, wave = "sine") {
  if (!audio || muted) return;
  const o = audio.createOscillator(),
    v = audio.createGain(),
    t = audio.currentTime;
  o.type = wave;
  o.frequency.value = f;
  v.gain.setValueAtTime(g, t);
  v.gain.exponentialRampToValueAtTime(0.0001, t + d);
  o.connect(v);
  v.connect(audio.destination);
  o.start();
  o.stop(t + d);
}
function sound() {
  audio ??= new AudioContext();
  audio.resume();
  muted = !muted;
  $("waves").setAttribute(
    "d",
    muted ? "m16 9 6 6m0-6-6 6" : "M15 8q4 4 0 8M18 5q7 7 0 14",
  );
  tone(588, 0.24);
}
function movingLift() {
  return elevators?.moving();
}

// These walk-in buildings share a ceiling limit. Keep the room label and
// both camera adjustments on the same set of floor plans.
function planLocation({ x, z, y }) {
  return (
    ec1Location(x, z, y) ||
    ec2Location(x, z, y) ||
    millarLocation(x, z, y) ||
    towerLocation(x, z, y) ||
    uwpCourtRoom(x, z, y) ||
    villageLocation(x, z, y) ||
    echLocation(x, z, y) ||
    ercLocation(x, z, y) ||
    nrbLocation(x, z, y) ||
    gradLocation(x, z, y) ||
    lectureLocation(x, z, y) ||
    hageyLocation(x, z, y) ||
    dweLocation(x, z, y) ||
    tcLocation(x, z, y) ||
    schLocation(x, z, y)
  );
}
function setLighting(inside) {
  scene.background = inside ? new T.Color(0xc2cace) : sky.background;
  scene.fog.density = inside ? 0 : 0.00265;
  hemi.color.set(inside ? 0xb6d2ff : 0xadcfff);
  hemi.groundColor.set(inside ? 0x8a7a66 : 0xafa187);
  hemi.intensity = inside ? 2.5 : 0.38;
  sun.color.set(inside ? 0xffd49d : 0xffdfb4);
  sun.intensity = inside ? 1.45 : 5.15;
  scene.environmentIntensity = inside ? 0.45 : 0.6;
  renderer.toneMappingExposure = inside ? 1.6 : 1.42;
}
function setScene(inside) {
  if (p.ion) {
    world.track.leave(p);
    canvas.style.opacity = "";
  }
  traffic?.leave(p);
  if (p.car) {
    network.flush?.();
    world.fleet.leave(p, true);
  }
  movingLift()?.cancel();
  clearPads();
  if (active !== world) active.group.visible = false;
  interior = inside;
  p.indoor = !!inside;
  if (inside) wearJetpack(false);
  if (inside && !cache.has(inside.id)) {
    if (cache.size >= (mobileGraphics ? 2 : 5)) {
      const oldest = cache.keys().next().value;
      const { group } = cache.get(oldest);
      cache.delete(oldest);
      scene.remove(group);
      group.traverse((o) => {
        if (!o.isMesh) return;
        if (o.isInstancedMesh) o.dispose();
        if (
          !o.isInstancedMesh ||
          !["BoxGeometry", "CylinderGeometry", "PlaneGeometry"].includes(
            o.geometry.type,
          )
        )
          o.geometry.dispose();
        if (
          o.material.map?.isCanvasTexture &&
          !o.isInstancedMesh &&
          o.geometry.type === "PlaneGeometry"
        ) {
          o.material.map.dispose();
          o.material.dispose();
        }
      });
    }
    const r = room(inside, data);
    cache.set(inside.id, r);
    scene.add(r.group);
  }
  active = inside ? cache.get(inside.id) : world;
  if (inside)
    active.group.traverse((o) => {
      if (o.isMesh && o.geometry?.type === "BoxGeometry") o.castShadow = false;
    });
  world.group.visible = !inside;
  if (world.city) world.city.root.visible = !inside;
  active.group.visible = true;
  setLighting(inside);
  cameraDistance = inside ? 2.3 : zoom;
}
function travel(place, exit = false) {
  $("toast").style.opacity = 0;
  if (p.board) {
    p.board.x = p.x;
    p.board.z = p.z;
    p.board.angle = p.angle;
    p.board.y = p.y;
  }
  setScene(null);
  if (place.counter !== undefined) {
    enter(place.host, place.counter);
    return;
  }
  const view = arrival(place, exit);
  yaw = view.yaw;
  pitch = view.pitch;
  p.place(view.x, view.z, yaw + PI);
  world.walls.resolve(p, 0.33);
  ui = -100;
  proximity();
  hud();
  tone(382, 0.2);
}
function enter(place, counter) {
  setScene(place.walkIn ? null : place);
  ui = -100;
  yaw = place.walkIn ? (place.walkAngle ?? place.angle) : 0;
  pitch = ["DC", "PSE", "E5", "E6"].includes(place.id) ? -0.12 : 0.075;
  const zone = counterAction(active.actions, place, counter);
  if (zone) {
    const view = counterArrival(zone);
    yaw = view.yaw;
    pitch = 0.036;
    p.place(view.x, view.z, yaw + PI, view.y);
  } else if (place.walkIn)
    p.place(...place.walkIn, yaw + PI, place.walkHeight ?? 0);
  else p.place(...active.start, yaw + PI);
  proximity();
  hud();
  $("toast").style.opacity = 0;
  tone(262, 0.21);
}
function close() {
  panel.close();
  keys.clear();
}
function open(title = "") {
  title = title.replaceAll(" · ", " ");
  keys.clear();
  clearPads();
  orbit = null;
  panel.className = "";
  panel.innerHTML =
    '<button id="close" aria-label="Close">×</button>' +
    (title ? "<h2>" + title + "</h2>" : "");
  $("close").onclick = close;
  panel.showModal();
  network?.send(performance.now());
}
function button(label, fn, gold = false) {
  const el = document.createElement("button");
  el.innerHTML = label;
  el.onclick = fn;
  if (gold) el.className = "gold";
  panel.append(el);
}
function showMap() {
  open();
  map.open(panel, interior);
}
function pause() {
  open("Paused");
  button("Resume", close, true);
  button("Controls", () => {
    close();
    help(p.car ? "car" : p.board ? "board" : "walk", true);
  });
  button(touchUI.matches ? "Campus map" : "Campus map <b>M</b>", showMap);
  if (touchUI.matches && document.fullscreenEnabled)
    button(
      document.fullscreenElement ? "Exit fullscreen" : "Fullscreen",
      async () => {
        close();
        try {
          if (document.fullscreenElement) await document.exitFullscreen();
          else await document.documentElement.requestFullscreen();
        } catch {
          notify("Fullscreen is not available");
        }
      },
    );
  if (interior)
    button("Return outside", () => {
      travel(interior, true);
      close();
    });
  network.menu(button);
  button("Edit character", editCharacter);
  if (signedIn) {
    const who = document.createElement("p");
    who.className = "account";
    who.textContent = "Signed in as " + signedIn;
    panel.append(who);
    button("Sign out", () => {
      remember(true);
      location.href = "/.auth/logout";
    });
  } else
    button("Sign in with Google", () => {
      sessionStorage.setItem("guestMoney", String(money));
      location.href = signInUrl();
    });
  button("Back to Davis Centre", () => {
    travel(byId.DC);
    close();
  });
  panel.insertAdjacentHTML(
    "beforeend",
    '<p>Made by <a href="https://hanzpo.com" target="_blank" rel="noopener" style="color:inherit">Hanz Po</a></p>',
  );
}
function buy() {
  open("Lazeez Shawarma");
  panel.insertAdjacentHTML(
    "beforeend",
    "<p>University Plaza &nbsp; / &nbsp; $" +
      money.toFixed(2) +
      " in your wallet</p>",
  );
  for (const [item, cost] of [
    ["On the Rocks", 12.5],
    ["On the Sticks", 13],
    ["Chicken wrap", 9.5],
  ]) {
    button(item + " <b>$" + cost.toFixed(2) + "</b>", () => {
      if (money < cost) {
        close();
        notify("Not enough money. Study in a building to earn $5.");
        return;
      }
      open("Hot sauce?");
      for (const lines of [0, 2, 4, 8, 12])
        button(lines ? lines + " lines" : "No hot sauce", () => {
          money -= cost;
          cash();
          p.boost = 90;
          close();
          tone(830, 0.25);
          notify(
            item +
              (lines ? " with " + lines + " lines of hot sauce" : "") +
              ". You run faster for 90 seconds.",
          );
        });
    });
  }
}
function order(store) {
  if (store.kind === "arcade") {
    playClaw(panel, open, tone);
    button("Leave", close);
    return;
  }
  if (store.kind === "desk") {
    open(store.name);
    button("Check in", () => {
      close();
      notify("Checked in at reception");
      tone(612, 0.25);
    });
    button("Leave", close);
    return;
  }
  open(store.name);
  panel.insertAdjacentHTML(
    "beforeend",
    "<p>$" +
      money.toFixed(2) +
      " in your wallet</p>",
  );
  for (const { title, cost, bread } of store.menu)
    button(title + " <b>$" + cost.toFixed(2) + "</b>", () => {
      close();
      if (money < cost) {
        notify("Not enough money. Study in a building to earn $5.");
        return;
      }
      money -= cost;
      cash();
      if (store.kind !== "retail") p.boost = 60;
      if (bread) p.bread = (p.bread || 0) + bread;
      notify(
        bread
          ? "Bought bread for the geese"
          : store.kind === "retail"
            ? "Bought " + title
            : title + ". You run faster for 60 seconds.",
      );
      tone(820, 0.24);
    });
  button("Leave", close);
}
function editCharacter() {
  close();
  choosing = startScreen(
    { name: myName, look: p.appearance },
    { renderer, cast: studioCast, avatar, pose },
    (name, look) => {
      choosing = null;
      choose(name, look);
      remember(true);
    },
    { editing: true },
  );
}
function choose(name, look) {
  saveProfile(name, look);
  p.appearance = look;
  if (name !== myName && myName) network.rename(name);
  myName = name;
}
function respawn() {
  const { down, state, time, health } = p;
  setScene(null);
  const spawn = firstArrival();
  yaw = spawn.yaw;
  pitch = 0.022;
  p.place(spawn.x, spawn.z, yaw + PI);
  world.walls.resolve(p, 0.33);
  Object.assign(p, { down, state, time, health });
  ui = -100;
  proximity();
  hud();
}
function interact() {
  if (!panel.open && action) {
    action.fn();
    proximity();
  }
}
const studied = new Map();
function offer(name, fn) {
  action = { name, fn };
}
function study(id, name) {
  if (performance.now() - (studied.get(id) ?? -Infinity) < 60000) {
    notify("Take a break and come back in a minute");
    return;
  }
  studied.set(id, performance.now());
  money += 5;
  cash();
  tone(627, 0.3);
  notify("You studied and earned $5");
}
// Like GTA, asking to get out while moving brakes first and then gets out.
let stopping = null,
  bikeStands;
function getOutOfCar() {
  stopping = null;
  if (p.speed >= 0.45) {
    keys.add("autoBrake");
    stopping = getOutOfCar;
  } else if (!exitDriver()) notify("The door is blocked. Park somewhere open.");
  else {
    network.flush?.();
    clearPads();
    tone(117, 0.12, 0.049, "triangle");
  }
}
function getOffLime() {
  stopping = null;
  if (p.speed < 1.5) p.park();
  else {
    keys.add("autoBrake");
    stopping = getOffLime;
  }
}
function horn() {
  tone(392, 0.32, 0.05, "sawtooth");
  tone(466, 0.32, 0.04, "sawtooth");
}
function exitDriver() {
  network.flush?.();
  return world.fleet.leave(p);
}
function acceptPass(reader) {
  if (reader.item) return coffee.contact(reader);
  if (reader.pac) {
    if (athletics.accept(reader)) {
      tone(962, 0.158, 0.043);
      notify("WatCard accepted");
    }
    return;
  }
  p.ionPass = true;
  world.track.validate(reader);
  tone(1036, 0.28, 0.046);
  notify("U-Pass accepted");
}
function proximity() {
  action = null;
  const ride =
    !interior && (world.track.prompt(p) || traffic?.prompt(p, network.peers));
  const validator = !interior && (athletics.reader(p) || readerAt(p));
  const counter = !interior && coffee?.label();
  let lift;
  if (p.tap) {
    // Complete the reach before offering a second interaction.
  } else if (ride) {
    offer(ride.label, () => ride.use(notify));
  } else if (p.ion || p.bus) {
    // Only cabin actions apply here, even while beside a platform reader.
  } else if (p.seated?.kind === "campus") {
    if (!p.seated.leaving) offer("Stand up", () => leaveSeat(p));
  } else if (seatNear(p)) {
    offer("Sit down", () => takeSeat(p));
  } else if (counter) {
    offer(counter, coffee.interact);
  } else if (validator) {
    offer("Tap WatCard", () =>
      validator.pac ? athletics.tap(p, validator) : tapCard(p, validator),
    );
  } else if (p.car) {
    if (!p.car.entry) offer("Get out", getOutOfCar);
  } else if (movingLift()) {
    // The lift owns the transition until the passenger clears the threshold.
  } else if (!interior && (lift = elevators?.at(p))) {
    // Davis has two stops. Other buildings use the floor chooser.
    if (lift === elevators.cars.davisLift)
      offer("Elevator to " + lift.at(p), () => lift.call(p, tone));
    else offer("Use elevator", () => lift.call(p, open, button, close, tone));
  } else if (p.board) {
    if (p.state !== "mount" && p.state !== "dismount")
      offer("Get off", getOffLime);
  } else if (interior) {
    if (Math.hypot(p.x - active.entrance[0], p.z - active.entrance[1]) < 2.14)
      offer("Go outside", () => travel(interior, true));
    const zone = active.actions.reduce(
      (a, b) => (!a || distance(b, p) < distance(a, p) ? b : a),
      null,
    );
    if (!action && zone && distance(zone, p) < (zone.store ? 2.19 : 3.2))
      offer(zone.name, () => {
        if (zone.store) {
          order(zone.store);
          return;
        }
        study(interior.id, zone.name);
      });
  } else if (p.bread && !p.car && flock?.near(p)) {
    offer("Feed geese (" + p.bread + ")", feed);
  } else if (doors.nearby(p)) {
    offer("Open door", () => {
      const key = doors.use(p);
      if (key) network?.openDoor(key);
    });
  } else {
    const place = entries.reduce(
      (a, b) => (!b.interior || (a && distance(a, p) < distance(b, p)) ? a : b),
      null,
    );
    if (place && distance(place, p) < (place.store ? 2.44 : 3.6))
      offer("Enter " + place.interior, () => enter(place));
    if (!action) {
      let closest = Infinity;
      for (const zone of world.actions) {
        if (zone.coffee) continue;
        if (Math.abs((zone.y ?? 0) - p.y) > 1.9) continue;
        const dist = distance(zone, p);
        if (
          dist >= closest ||
          dist >= (zone.reach ?? (zone.store || zone.building === "LZ" ? 2.19 : 3.2))
        )
          continue;
        if (zone.balance && (dist > 1.85 || !inVestibule(p.x, p.z))) continue;
        if (zone.shop && shopAt(p.x, p.z) !== zone.building) continue;
        if (zone.building === "CPH" && zone.room && cphLocation(p.x, p.z, p.y) !== zone.room) continue;
        if (zone.building === "DWE" && zone.room && dweLocation(p.x, p.z, p.y) !== zone.room) continue;
        if (zone.building === "TC") {
          if (zone.room && tcLocation(p.x, p.z, p.y) !== zone.room) continue;
          if (zone.message && (p.z < zone.z - 0.49 || dist > 1.56)) continue;
        }
        if (zone.building === "SCH" && zone.room && schLocation(p.x,p.z,p.y) !== zone.room) continue;
        closest = dist;
        offer(zone.name, () =>
          zone.message
            ? notify(zone.message)
            : zone.balance
            ? notify("Your WatCard has $" + money.toFixed(2))
            : zone.building === "LZ"
              ? buy()
              : zone.store
                ? order(zone.store)
                : study(zone.building, zone.name),
        );
      }
    }
    const car = !action && world.fleet.nearest(p);
    if (car)
      offer("Drive " + car.label, () => {
        if (network.ready?.() === false)
          return notify("Connecting to the server");
        network.flush?.();
        if (!world.fleet.enter(p, car)) return;
        clearPads();
        lastDrag = -Infinity;
        network.flush?.();
        tone(154, 0.2, 0.032, "triangle");
      });
    const parked = !action && !interior && traffic?.parked(p, active.walls);
    if (parked)
      offer("Steal " + parked.label, () => {
        if (network.ready?.() === false)
          return notify("Connecting to the server");
        network.flush?.();
        traffic.take(parked);
        if (!world.fleet.hijack(p, parked)) {
          parked.gone = false;
          return;
        }
        clearPads();
        lastDrag = -Infinity;
        network.flush?.();
        tone(154, 0.2, 0.032, "triangle");
      });
    const taken = !action && !interior && world.fleet.held(p);
    if (taken)
      offer("Steal " + taken.label, () => {
        network.steal(taken.id);
        if (!world.fleet.snatch(p, taken)) return;
        clearPads();
        lastDrag = -Infinity;
        network.flush?.();
        tone(154, 0.2, 0.032, "triangle");
      });
    let near;
    if (!action && p.speed <= 3) {
      let best = 2.5 ** 2;
      for (const s of [...scooters, ...(world.bikes ?? [])]) {
        const gap = (p.x - s.x) ** 2 + (p.z - s.z) ** 2;
        if (gap >= best || Math.abs((s.y ?? groundY(s.x, s.z)) - p.y) >= 1.2)
          continue;
        near = s;
        best = gap;
      }
    }
    if (near)
      offer(near.kind === "bike" ? "Ride bike" : "Ride Lime", () => {
        p.mount(near);
        if (p.board !== near) return;
        tone(760, 0.22);
        if (near.kind === "bike" && !near.moved) {
          near.moved = true;
          near.batch.userData.setParked?.(near.index, false);
        }
      });
  }
  const label = action?.name?.replaceAll(" · ", " ") || "";
  $("ride-action").hidden = !label;
  $("use").hidden = !!(p.ion || p.bus) && !label;
  if (shownAction !== label) {
    shownAction = label;
    const verb = label.split(" ")[0];
    const use = $("use");
    use.disabled = !!p.tap || (!!p.board && (!label || verb === "Brake"));
    use.textContent = label
      ? {
          Go: "Exit",
          Take: "Rest",
          Elevator: "Lift",
          Meet: "Meet",
          Work: "Study",
          Order: "Order",
          Pick: "Pick up",
          Brake: p.car ? "Stop" : "Ride",
          Get: p.car ? "Exit" : "Off",
        }[verb] || verb
      : p.tap
        ? "Tap"
        : p.board
          ? "Ride"
          : "Wave";
    use.classList.toggle("available", !!label && verb !== "Brake");
    use.setAttribute("aria-label", label || use.textContent);
    $("hud").classList.toggle("braking", verb === "Brake");
    $("hud").classList.toggle("driving", !!p.car);
  }
}
let nextHand = 1,
  choosing,
  avatar;
function wave() {
  if (p.ion || p.bus || p.seated || p.board || p.down) return;
  p.waving = 3.5;
  if (interior) return;
  let best = null,
    score = 7;
  for (const n of world.group.pedestrians) {
    const dx = n.x - p.x,
      dz = n.z - p.z,
      d = Math.hypot(dx, dz);
    const facing = (dx * Math.sin(p.angle) + dz * Math.cos(p.angle)) / (d || 1);
    if (d < score && facing > 0.3 && Math.abs(n.y - p.y) < 1) {
      best = n;
      score = d;
    }
  }
  best?.greet();
}
function jump() {
  if (p.ion || p.bus || p.tap || movingLift()) return;
  if (p.jump()) tone(200, 0.08, 0.03, "triangle");
}
function wearJetpack(on = !p.jet) {
  if (on === p.jet) return;
  if (
    on &&
    (interior || p.car || p.board || p.seated || p.ion || p.bus || p.tap || p.down || movingLift())
  )
    return;
  if (!on && p.air) return;
  p.jet = on;
  p.thrust = false;
  $("jet").setAttribute("aria-pressed", String(on));
  $("jump").textContent = on ? "Fly" : "Jump";
  if (on) help("jet");
}
let pressing = 0,
  shoveWait = 0;
function separate(dt) {
  shoveWait = Math.max(0, shoveWait - dt);
  let leaning = false;
  const push = (o, r) => {
    if (Math.abs(o.y - p.y) > 0.9) return 0;
    const dx = p.x - o.x,
      dz = p.z - o.z,
      d = Math.hypot(dx, dz);
    if (d >= r || d < 1e-4) return 0;
    p.x = o.x + (dx / d) * r;
    p.z = o.z + (dz / d) * r;
    return Math.sign(dx * Math.cos(o.angle) - dz * Math.sin(o.angle)) || 1;
  };
  let touched = false;
  if (!interior)
    for (const n of world.group.pedestrians) {
      if (n.range > 2 || n.down || !n.object?.visible) continue;
      const side = push(n, 0.52);
      if (side) {
        const ahead =
          Math.cos(delta(p.angle, Math.atan2(n.x - p.x, n.z - p.z))) > 0.55;
        if (
          ahead &&
          p.speed > 3 &&
          !shoveWait &&
          !p.action &&
          !p.air &&
          startGesture(p, "barge", side)
        ) {
          shoveWait = 1;
          n.stumble(side, p, 2.6, false);
          network?.gesture(5 * side);
          tone(150, 0.09, 0.04, "triangle");
        } else if (ahead && p.speed > 0.15) leaning = true;
      }
      touched ||= !!side;
    }
  pressing = leaning ? pressing + dt : 0;
  if (
    pressing > 0.08 &&
    !shoveWait &&
    !p.action &&
    !p.air &&
    startGesture(p, "shove", 1)
  ) {
    pressing = 0;
    shoveWait = 1.4;
    network?.gesture(4);
  }
  const zone = interior?.id || "world";
  for (const peer of network.peers.values())
    if (peer.zone === zone && peer.pose?.root.visible && peer.state !== "down")
      touched = !!push(peer, 0.55) || touched;
  if (touched) active.walls.resolve(p, 0.31);
}
function struck(knocked) {
  tone(knocked ? 70 : 120, knocked ? 0.35 : 0.12, 0.06, "triangle");
  if (knocked) notify("Knocked down");
  if (!interior) walkers?.alarm(p.x, p.z, 10);
}
function hitByVehicle(from, speed, side) {
  if (interior || p.ion || p.bus || p.seated || p.board || p.car || p.tap || p.down)
    return;
  if (startGesture(p, "react", side)) network?.gesture(2 * side);
  p.knock(from.x, from.z, 1.6 + speed * 0.45);
  struck(p.hurt(speed > 4.5 ? 100 : 10 + speed * 8));
}
function hitByPedestrian(side, from) {
  if (interior || p.ion || p.bus || p.seated || p.board || p.car || p.tap || p.down) return;
  if (startGesture(p, "react", side)) network?.gesture(2 * side);
  p.knock(from.x, from.z, 1.7);
  struck(p.hurt(15));
}
let shownHealth = -1;
function health() {
  const value = Math.ceil(p.health);
  if (value === shownHealth) return;
  shownHealth = value;
  $("health").style.setProperty("--hp", value / 100);
  $("health").classList.toggle("low", value < 30);
}
function feed() {
  if (p.action || p.air || !p.bread || !startGesture(p, "toss", 1)) return;
  p.bread--;
  flock.toss(p);
  network?.gesture(3);
}
function punch() {
  if (
    panel.open ||
    p.ion ||
    p.bus ||
    p.tap ||
    movingLift() ||
    !startGesture(p, "punch", nextHand)
  )
    return;
  const zone = interior?.id || "world";
  const target = lockOn(p, [
    ...(interior
      ? []
      : world.group.pedestrians.filter((n) => n.object?.visible)),
    ...[...network.peers.values()].filter(
      (o) => o.zone === zone && o.pose?.root.visible,
    ),
  ]);
  if (target) closeIn(p, target);
  network?.gesture(nextHand);
  nextHand *= -1;
}
function controls() {
  $("sound").onclick = sound;
  $("pause").onclick = pause;
  $("mini").onclick = showMap;
  $("talk").onclick = () => talk.open();
  $("strike").onpointerdown = (e) => {
    e.preventDefault();
    punch();
  };
  $("jump").onpointerdown = (e) => {
    e.preventDefault();
    touchLift = true;
    jump();
  };
  $("jump").onpointerup =
    $("jump").onpointercancel =
    $("jump").onpointerleave =
      () => (touchLift = false);
  $("jet").onpointerdown = (e) => {
    e.preventDefault();
    wearJetpack();
  };
  panel.oncancel = (e) => {
    e.preventDefault();
    close();
  };
  addEventListener("keydown", (e) => {
    if (e.repeat || choosing) return;
    if (panel.open) {
      if (e.code === "KeyM" && e.target.tagName !== "INPUT") close();
      return;
    }
    // Use the typed character for / so it also works on the number pad
    // and keyboard layouts where the physical Slash key is something else.
    const slash = e.key === "/" && !e.metaKey && !e.ctrlKey && !e.altKey;
    if (slash || e.code === "KeyT" || e.code === "Enter") {
      e.preventDefault();
      talk.open();
      return;
    }
    keys.add(e.code);
    switch (e.code) {
      case "KeyF":
        interact();
        break;
      case "KeyE":
        if (p.car && !p.car.entry) horn();
        break;
      case "KeyM":
        showMap();
        break;
      case "Escape":
        e.preventDefault();
        pause();
        break;
      case "KeyV":
        sound();
        break;
      case "KeyR":
        punch();
        break;
      case "KeyG":
        wave();
        break;
      case "KeyJ":
        wearJetpack();
        break;
      case "Space":
        e.preventDefault();
        if (!p.board && !p.car && !p.seated) jump();
        break;
    }
  });
  addEventListener("keyup", (e) => keys.delete(e.code));
  addEventListener("blur", () => {
    keys.clear();
    clearPads();
    orbit = null;
  });
  let dragX = 0,
    dragY = 0;
  canvas.onpointerdown = (e) => {
    if (orbit !== null) return;
    orbit = e.pointerId;
    dragX = e.clientX;
    dragY = e.clientY;
    canvas.setPointerCapture(orbit);
  };
  canvas.onlostpointercapture = () => (orbit = null);
  let pressX = 0,
    pressY = 0,
    pressAt = 0;
  canvas.addEventListener("pointerdown", (e) => {
    pressX = e.clientX;
    pressY = e.clientY;
    pressAt = performance.now();
  });
  canvas.addEventListener("pointerup", (e) => {
    if (
      e.pointerType === "mouse" &&
      e.button === 0 &&
      performance.now() - pressAt < 280 &&
      Math.hypot(e.clientX - pressX, e.clientY - pressY) < 6
    )
      punch();
  });
  canvas.onpointermove = (e) => {
    if (orbit !== e.pointerId) return;
    yaw -= (e.clientX - dragX) * 0.005;
    pitch = clamp(pitch + (e.clientY - dragY) * 0.004, -0.58, 0.98);
    dragX = e.clientX;
    dragY = e.clientY;
    lastDrag = performance.now();
  };
  canvas.onwheel = (e) => {
    zoom = clamp(zoom + e.deltaY * 0.006, 2.3, 8);
  };
  const resetMove = bindStick($("stick"), stick),
    resetLook = bindStick($("look"), look);
  const run = $("run"),
    use = $("use"),
    crouch = $("crouch");
  let crouchId = null;
  function standUp(e) {
    if (e && e.pointerId !== crouchId) return;
    crouchId = null;
    touchCrouch = false;
    crouch.classList.remove("pressed");
  }
  crouch.onpointerdown = (e) => {
    e.preventDefault();
    if (crouchId !== null) return;
    crouchId = e.pointerId;
    crouch.setPointerCapture(e.pointerId);
    touchCrouch = true;
    crouch.classList.add("pressed");
  };
  crouch.onpointerup =
    crouch.onpointercancel =
    crouch.onlostpointercapture =
      standUp;
  let brakeId = null;
  function liftBrake(e) {
    if (e && e.pointerId !== brakeId) return;
    brakeId = null;
    touchBrake = false;
    run.classList.remove("pressed");
  }
  clearPads = () => {
    resetMove();
    resetLook();
    liftBrake();
    standUp();
    touchRun = false;
    touchLift = false;
    run.setAttribute("aria-pressed", "false");
    orbit = null;
  };
  run.onpointerdown = (e) => {
    if (p.board || p.car) {
      if (brakeId !== null) return;
      brakeId = e.pointerId;
      run.setPointerCapture(e.pointerId);
      touchBrake = true;
      run.classList.add("pressed");
    } else {
      touchRun = !touchRun;
      run.setAttribute("aria-pressed", String(touchRun));
    }
  };
  run.onpointerup = run.onpointercancel = run.onlostpointercapture = liftBrake;
  use.onpointerdown = (e) => {
    e.preventDefault();
    if (action) {
      touchRun = false;
      run.setAttribute("aria-pressed", "false");
      interact();
    } else wave();
  };
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      keys.clear();
      clearPads();
    }
  });
  window.addEventListener("orientationchange", clearPads);
  window.addEventListener("contextmenu", (e) => {
    if (touchUI.matches) e.preventDefault();
  });
}
function resize() {
  if (!innerWidth || !innerHeight) return;
  px = surfaceScale(innerWidth, innerHeight, devicePixelRatio, mobileGraphics);
  const width = Math.floor(innerWidth * px),
    height = Math.floor(innerHeight * px);
  if (canvas.width !== width || canvas.height !== height)
    renderer.setDrawingBufferSize(innerWidth, innerHeight, px);
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
}
const sunOffset = new T.Vector3(...sunDirection);
const lightX = new T.Vector3(sunOffset.z, 0, -sunOffset.x).normalize();
const lightY = sunOffset.clone().cross(lightX).normalize();
let shiftX = 0,
  shiftZ = 0;
function view(dt, now) {
  // While walking up to a car door or climbing in, follow the person, not
  // the car. Swing behind the car once they are mostly seated.
  const boarding = p.car?.entry && p.seatFrame && p.seatBlend < 0.6;
  const driving = !!p.car && !boarding;
  const rate = 1 - Math.exp(-6 * dt);
  shiftX += ((boarding ? p.seatFrame.elements[12] - p.x : 0) - shiftX) * rate;
  shiftZ += ((boarding ? p.seatFrame.elements[14] - p.z : 0) - shiftZ) * rate;
  const fx = p.x + shiftX,
    fz = p.z + shiftZ;
  if ((p.board || driving) && now - lastDrag > 1250 && orbit === null) {
    yaw += delta(yaw, p.angle + PI) * (1 - Math.exp(-(driving ? 5.8 : 4) * dt));
    if (driving) pitch = damp(pitch, 0.302, 4.5, dt);
  }
  if (
    (p.seated?.kind === "campus" ||
      p.seated?.kind === "ion" ||
      p.seated?.kind === "bus") &&
    !p.seated.leaving &&
    p.seated.t < 1 &&
    orbit === null
  ) {
    yaw += delta(yaw, p.seated.target.angle + PI) * (1 - Math.exp(-5.55 * dt));
    pitch = damp(pitch, 0.165, 6, dt);
  }
  const trip = movingLift()?.camera;
  if (trip) {
    yaw += delta(yaw, trip.heading + PI) * (1 - Math.exp(-12 * dt));
    pitch = damp(pitch, 0.012, 12, dt);
  }
  const sin = Math.sin(yaw),
    cos = Math.cos(yaw),
    cp = Math.cos(pitch);
  const plan = !interior && planLocation(p);
  let d = driving
    ? Math.max(6.9, zoom + 2.2)
    : interior ||
        shopAt(p.x, p.z) ||
        retailRoom(p.x, p.z, p.y) ||
        libraryLocation(p.x, p.z, p.y) ||
        pacLocation(p.x, p.z, p.y) ||
        inCif(p.x, p.z) ||
        optLocation(p.x, p.z, p.y) ||
        brhLocation(p.x, p.z, p.y) ||
        studentLocation(p.x, p.z, p.y) ||
        upperLabel(p.x, p.z, p.y) ||
        inMath(p.x, p.z) ||
        physicsLocation(p.x, p.z, p.y) ||
        earthLocation(p.x, p.z, p.y) ||
        chemistryLabel(p.x, p.z, p.y) ||
        environmentLocation(p.x, p.z, p.y) ||
        plan ||
        engineeringLocation(p.x, p.z, p.y) ||
        inDavis(p.x, p.z, p.y) ||
        healthLocation(p.x, p.z, p.y) ||
        qLocation(p.x, p.z, p.y) ||
        scienceLocation(p.x, p.z, p.y) ||
        fedLocation(p.x, p.z)
      ? Math.min(2.85, zoom)
      : zoom + (p.board ? 1 : 0);
  for (let t = 0.22; t < d; t += 0.16)
    if (
      active.walls.resolve(
        {
          x: fx + sin * cp * t,
          // Wall height intervals use the occupant's floor. A raised
          // follow camera must stay on the same side of the facade.
          y: p.y,
          overCars: driving,
          z: fz + cos * cp * t,
        },
        0.18,
        true,
      )
    ) {
      d = Math.max(0.21, t - 0.15);
      break;
    }
  cameraDistance = Math.min(d, damp(cameraDistance, d, 7, dt));
  let r = cameraDistance;
  if (trip) r *= 1 - trip.inside;
  const ty =
    p.y -
    (p.seated?.target ? p.seatBlend * 0.441 : 0) +
    (driving
      ? 1.23
      : 1.23 +
        p.ride * 0.15 -
        (p.crouch ?? 0) * 0.42 +
        Math.max(-pitch, 0) * r);
  pose.avatar.visible = r > 0.69;
  camera.position.set(
    fx + sin * cp * r,
    Math.max(
      (interior ? 0 : groundY(fx + sin * cp * r, fz + cos * cp * r, p.y)) +
        0.35,
      ty +
        (driving
          ? Math.max(1.29 + Math.max(0, 5.94 - r) * 1.045, Math.sin(pitch) * r)
          : Math.sin(pitch) * r),
    ),
    fz + cos * cp * r,
  );
  if (
    !interior &&
    (shopAt(p.x, p.z) || shopAt(camera.position.x, camera.position.z) ||
      retailRoom(p.x, p.z, p.y))
  )
    camera.position.y = Math.min(camera.position.y, p.y + 2.161);
  if (plan)
    camera.position.y = Math.min(camera.position.y, p.y + 2.387);
  if (!interior && engineeringLocation(p.x, p.z, p.y)) {
    const cam = camera.position;
    cam.y = Math.min(
      cam.y,
      p.y + 2.414,
      engineeringCeiling(cam.x, cam.z, p.y) ?? Infinity,
    );
  }
  if (!interior) {
    const cam = camera.position;
    if (p.x >= -124 && p.x <= 13 && p.z >= 283 && p.z <= 361) {
      const lid = ev1Ceiling(cam.x, cam.z, p.y) ?? ev2Ceiling(cam.x, cam.z, p.y);
      if (ev3Location(p.x, p.z, p.y)) cam.y = Math.min(cam.y, p.y + 2.52);
      else if (lid !== undefined && lid > p.y + 1.2) cam.y = Math.min(cam.y, lid - 0.12);
    }
    const pasLid = pasCeiling(cam.x, cam.z, p.y);
    if (pasLid !== undefined && pasLid > p.y + 1.2)
      cam.y = Math.min(cam.y, pasLid - 0.12);
    const m3Lid = m3Ceiling(cam.x, cam.z, p.y);
    if (m3Lid !== undefined && m3Lid > p.y + 1.2)
      cam.y = Math.min(cam.y, m3Lid - 0.12);
    const mlLid = modernCeiling(cam.x, cam.z, p.y);
    if (mlLid !== undefined && mlLid > p.y + 1.2)
      cam.y = Math.min(cam.y, mlLid - 0.12);
    const nhLid = needlesCeiling(cam.x, cam.z, p.y);
    if (nhLid !== undefined && nhLid > p.y + 1.2)
      cam.y = Math.min(cam.y, nhLid - 0.12);
    const stands = arenaHeight(cam.x, cam.z, p.y);
    if (stands > courtLevel + 0.03 && p.y >= courtLevel - 0.21)
      cam.y = Math.max(cam.y, stands + 1.198);
    const field = cifCameraFloor(cam, p) ?? optCameraFloor(cam.x, cam.z);
    if (field !== undefined) cam.y = Math.max(cam.y, field);
    const roof =
      pacCeiling(cam.x, cam.z, p.y) ??
      cifCeiling(cam.x, cam.z) ??
      optCeiling(cam.x, cam.z, p.y) ??
      brhCeiling(cam.x, cam.z, p.y);
    if (roof !== undefined)
      camera.position.y = Math.min(camera.position.y, roof);
    const clearance = earthHeadroom(p.x, p.z, p.y);
    if (clearance !== undefined)
      camera.position.y = Math.min(camera.position.y, p.y + clearance);
  }
  if (!interior && chemistryLabel(p.x, p.z, p.y)) {
    const cam = camera.position;
    if (inTunnel(p.x, p.z, p.y)) {
      // A following camera on the lower end of this flight can be
      // underneath the tunnel roof before the player steps down.
      const deck = groundY(cam.x, cam.z, Math.min(-4.5, p.y));
      const rise = deck - p.y;
      // Follow the slope. A horizontal view from the top landing
      // loses the player behind the upper risers as they descend.
      const follow =
        ty + Math.sin(pitch) * r + rise * (rise > 0 ? 0.876 : 0.385);
      cam.y = clamp(follow, deck + 0.657, deck + 2.039);
    } else cam.y = Math.min(cam.y, p.y + (wellAt(p.x, p.z) ? 2.122 : 2.441));
  }
  if (!interior && inDavis(p.x, p.z, p.y)) {
    const cam = camera.position;
    // Stay underneath low suspended fittings, including the low edge of
    // the ramp where the camera may be a step behind the player.
    cam.y = Math.min(
      cam.y,
      p.x < 183.116 && p.z > -84.453 && p.z < -82.056
        ? 7.212
        : p.y + (p.z > -36 ? 2.35 : 2.856),
    );
  }
  if (!interior && !trip && inDavis(p.x, p.z, p.y)) {
    const cam = camera.position;
    libraryCamera(p, cam, ty + Math.sin(pitch) * r);
    if ((cam.x - p.x) ** 2 + (cam.z - p.z) ** 2 < 0.47)
      pose.avatar.visible = false;
  }
  if (!interior && libraryLocation(p.x, p.z, p.y)) {
    const n = closestFloor(p.y);
    const limit =
      inWell(p.x, p.z) >= 0
        ? p.y + 2.337
        : n === 3
          ? 8.774
          : (libraryLevels[n + 1] ?? 34.56) - 0.547;
    camera.position.y = trip
      ? p.y + 1.42 + 0.132 * trip.inside
      : Math.min(camera.position.y, limit);
  }
  if (trip) camera.position.y = p.y + 1.42 + 0.132 * trip.inside;
  if (trip && trip.inside > 0.01) {
    const g = trip.inside;
    camera.lookAt(p.x - g * sin, ty + 0.623 * g, p.z - g * cos);
  } else camera.lookAt(fx, ty, fz);
  if (p.ion) {
    pose.avatar.visible = world.track.camera(p, camera, yaw, pitch);
    const fade = world.track.fade(p);
    if (fade || canvas.style.opacity)
      canvas.style.opacity = fade ? String(1 - fade) : "";
  } else if (p.bus) pose.avatar.visible = traffic.camera(p, camera, yaw, pitch);
  camera.fov = damp(
    camera.fov,
    (innerWidth < 680 ? 63 : 54) +
      Math.min(p.speed * 0.8, 6) +
      (trip?.inside ?? 0) * 18,
    5,
    dt,
  );
  camera.updateProjectionMatrix();
  // Snap in the light's own XY plane so stationary edges keep the same shadow texels.
  const step = (2 * sun.shadow.camera.right) / sun.shadow.mapSize.x;
  const aim = sun.target.position.set(p.x, p.y, p.z);
  const along = aim.dot(lightX),
    up = aim.dot(lightY);
  aim.addScaledVector(lightX, Math.round(along / step) * step - along);
  aim.addScaledVector(lightY, Math.round(up / step) * step - up);
  sun.position.copy(aim).add(sunOffset);
  if (!farSun) return;
  const far = farSun.target.position;
  if (Math.hypot(far.x - p.x, far.z - p.z) > 36) {
    const pitch = (2 * farSun.shadow.camera.right) / farSun.shadow.mapSize.x;
    far.set(p.x, p.y, p.z);
    const along = far.dot(lightX),
      up = far.dot(lightY);
    far.addScaledVector(lightX, Math.round(along / pitch) * pitch - along);
    far.addScaledVector(lightY, Math.round(up / pitch) * pitch - up);
    farSun.position.copy(far).addScaledVector(sunOffset, 5);
    farSun.shadow.needsUpdate = true;
  }
}
let place = "",
  placeTimer;
const placeSeen = new Map();
function announce(text) {
  text = text.replaceAll(" · ", " ");
  const now = performance.now();
  if (text !== place) {
    place = text;
    // Location and announcement have different lifetimes. A return
    // trip can reach the same room before the toast cooldown expires.
    $("location").dataset.current = text;
    if (now - (placeSeen.get(text) ?? -Infinity) > 30000) {
      $("location").textContent = text;
      $("location").classList.add("show");
      clearTimeout(placeTimer);
      placeTimer = setTimeout(
        () => $("location").classList.remove("show"),
        4000,
      );
    }
  }
  placeSeen.set(text, now);
}
const controlList = {
  walk: [
    ["W A S D", "Move"],
    ["Shift", "Run"],
    ["Space", "Jump"],
    ["C", "Crouch"],
    ["F", "Use, enter, exit"],
    ["R Click", "Punch"],
    ["G", "Wave"],
    ["J", "Jetpack"],
    ["/", "Chat"],
    ["M", "Map"],
    ["Esc", "Pause"],
  ],
  car: [
    ["W", "Drive"],
    ["S", "Reverse"],
    ["A D", "Steer"],
    ["Space", "Brake"],
    ["E", "Horn"],
    ["F", "Get out"],
  ],
  jet: [
    ["Space", "Fly up"],
    ["W A S D", "Steer"],
    ["J", "Take off jetpack"],
  ],
  board: [
    ["W", "Ride"],
    ["A D", "Steer"],
    ["S", "Brake"],
    ["F", "Get off"],
  ],
};
function help(kind, again) {
  if (touchUI.matches && kind !== "walk") return;
  const seen = JSON.parse(localStorage.getItem("seenControls") || "[]");
  const box = $("help");
  if ((!again && seen.includes(kind)) || box.dataset.kind === kind) return;
  box.dataset.kind = kind;
  box.innerHTML =
    (touchUI.matches
      ? "<p>Move with your left thumb and look around with your right. Tap the gold button to use things.</p>"
      : "<dl>" +
        controlList[kind]
          .map(
            ([keys, label]) =>
              "<dt>" +
              keys
                .split(" ")
                .map((k) => "<kbd>" + k + "</kbd>")
                .join("") +
              "</dt><dd>" +
              label +
              "</dd>",
          )
          .join("") +
        "</dl>") + "<button>Got it</button>";
  box.hidden = false;
  box.querySelector("button").onclick = () => {
    box.hidden = true;
    delete box.dataset.kind;
    if (!seen.includes(kind))
      localStorage.setItem("seenControls", JSON.stringify([...seen, kind]));
  };
}
function hud() {
  map.tick(yaw, interior, active);
  const near = places.reduce((a, b) =>
    distance(p, a) < distance(p, b) ? a : b,
  );
  const text =
    interior?.interior ||
    world.track.label(p) ||
    traffic?.label(p) ||
    byId[shopAt(p.x, p.z)]?.name ||
    wcriLocation(p.x, p.z) ||
    (movingLift() && "Elevator to " + movingLift().destination) ||
    libraryLocation(p.x, p.z, p.y) ||
    pacLocation(p.x, p.z, p.y) ||
    cifLocation(p.x, p.z) ||
    optLocation(p.x, p.z, p.y) ||
    brhLocation(p.x, p.z, p.y) ||
    studentLocation(p.x, p.z, p.y) ||
    upperLabel(p.x, p.z, p.y) ||
    physicsLocation(p.x, p.z, p.y) ||
    earthLocation(p.x, p.z, p.y) ||
    chemistryLabel(p.x, p.z, p.y) ||
    mathLabel(p.x, p.z, p.y) ||
    qLocation(p.x, p.z, p.y) ||
    scienceLocation(p.x, p.z, p.y) ||
    davisLocation(p.x, p.z, p.y) ||
    healthLocation(p.x, p.z, p.y) ||
    fedLocation(p.x, p.z) ||
    engineeringLocation(p.x, p.z, p.y) ||
    environmentLocation(p.x, p.z, p.y) ||
    planLocation(p) ||
    serviceLocation(p.x, p.z) ||
    southLocation(p.x,p.z) ||
    kingName(p.x, p.z, p.y) ||
    uptownName(p.x, p.z) ||
    parkName(p.x, p.z) ||
    engineeringOutside(p.x, p.z) ||
    lotBLocation(p.x, p.z) ||
    gatheringName(p.x, p.z) ||
    retailRoom(p.x, p.z, p.y) ||
    universityLocation(p.x, p.z) ||
    (mcDoors.some((d) => distance(d, p) < 8) && byId.MC.name) ||
    ((near.store || near.id === "LZ") &&
      distance(p, near) > 3.52 &&
      "University Shops Plaza") ||
    (distance(near, p) < 72
      ? near.name
      : onCampus(p.x, p.z)
        ? "University of Waterloo"
        : "Waterloo");
  announce(text);
  if (p.car) help("car");
  else if (p.board) help("board");
  const speed =
    (p.car?.reverse ? "R  " : "") + Math.round(p.speed * 3.6) + " km/h";
  $("jump").hidden = !!(p.board || p.car || p.seated || p.ion || p.bus);
  $("crouch").hidden = !!(p.board || p.car || p.seated || p.ion || p.bus);
  $("strike").hidden = !!(
    p.ion ||
    p.bus ||
    p.board ||
    p.seated ||
    movingLift()
  );
  $("run").textContent = p.board || p.car ? "Brake" : "Run";
  $("run").hidden = !!(interior || p.ion || p.bus);
  $("speed").hidden = !(p.board || p.car);
  if (p.board || p.car) $("speed").textContent = speed;
}
let last = 0,
  acc = 0,
  frames = 0,
  measure = 0,
  ui = 0;
const fixed = 1 / 90;
// Apply the range limits on the first frame, too. Even a single uncapped
// render uploads signs and geometry across the whole campus.
// Range and detail belong to the player. An orbit can move the camera
// sixteen metres without a single step. Cull against the real camera
// separately, and keep the same model and caster through that turn.
const focus = new T.Vector3();
function revealAll(fn) {
  const shown = [],
    dark = [];
  const hidden = (o) => {
    for (let a = o; a; a = a.parent) if (!a.visible) return true;
    return false;
  };
  scene.traverse((o) => {
    if (o.isLight && hidden(o)) dark.push([o, o.visible]);
  });
  scene.traverse((o) => {
    if (!o.visible) {
      o.visible = true;
      shown.push(o);
    }
  });
  for (const [o] of dark) o.visible = false;
  try {
    fn();
  } finally {
    for (const o of shown) o.visible = false;
    for (const [o, visible] of dark) o.visible = visible;
  }
}
function compileAll() {
  let done;
  if (precompile) revealAll(() => (done = precompile(scene)));
  return Promise.resolve(done).catch(() => {});
}
const primer = new T.WebGLRenderTarget(16, 16);
function primeShadows() {
  revealAll(() => {
    const previous = renderer.getRenderTarget(),
      { near, far } = camera;
    camera.near = 0.001;
    camera.far = 0.002;
    camera.updateProjectionMatrix();
    if (farSun) farSun.shadow.needsUpdate = true;
    renderer.setRenderTarget(primer);
    renderer.render(scene, camera);
    renderer.setRenderTarget(previous);
    Object.assign(camera, { near, far }).updateProjectionMatrix();
    if (farSun) farSun.shadow.needsUpdate = true;
  });
}
function refreshVisibility() {
  focus.set(p.x, p.y + 1.36, p.z);
  world.visibility(focus, mobileGraphics);
  for (const group of world.details) group(focus, mobileGraphics);
  for (const o of world.group.children)
    if (o.userData.range && !o.userData.perInstance) {
      o.visible = inDetailRange(o.userData, focus);
    }
}
function frame(now) {
  requestAnimationFrame(frame);
  if (now - last < 11) return;
  const dt = Math.min(0.1, (now - last) * 0.001);
  last = now;
  if (panel.open || document.hidden || choosing) hitch?.pause();
  if (panel.open || document.hidden) return;
  if (choosing) return choosing(dt);
  const gap = hitch.begin(now);
  // A full-resolution selection can finish loading after Play.
  avatar.detail(0, p.appearance);
  if (look.x || look.y) {
    yaw -= cameraRate(look.x) * dt * 2.85;
    pitch = clamp(pitch - cameraRate(look.y) * 1.52 * dt, -0.58, 0.98);
    lastDrag = now;
  }
  acc += dt;
  const down = (a, b) => +(keys.has(a) || keys.has(b));
  if (stopping && !p.car && !p.board) stopping = null;
  if (stopping) stopping();
  if (p.speed < 0.1) keys.delete("autoBrake");
  const input = {
    x: stick.x + down("KeyD", "ArrowRight") - down("KeyA", "ArrowLeft"),
    y: stick.y + down("KeyW", "ArrowUp") - down("KeyS", "ArrowDown"),
    run: touchRun || down("ShiftLeft", "ShiftRight"),
    crouch: touchCrouch || down("KeyC"),
    brake: touchBrake || down("Space", "autoBrake"),
    up: touchLift || down("Space", "Space"),
  };
  // Evaluate the train once before stepping the passenger in its local frame.
  if (!interior) world.track(dt, p, tone, network.clock());
  if (!interior) traffic(dt, p, network.clock(), network.peers);
  if (!interior) world.city.update(p.x, p.z);
  hitch.lap("world");
  while (acc >= fixed) {
    if (!interior) {
      doors.step(p, fixed, network.peers);
      athletics.step(p, fixed);
    }
    const lift = movingLift();
    if (p.ion) world.track.step(p, fixed, input, yaw);
    else if (p.bus) traffic.step(p, fixed);
    else if (lift) lift.advance(p, fixed);
    else if (p.tap) advanceTap(p, fixed, groundY, acceptPass);
    else if (p.seated?.kind === "campus") advanceSeat(p, fixed, input);
    else if (p.car) world.fleet.step(p, input, fixed);
    else {
      const x = p.x, z = p.z;
      p.step(fixed, input, yaw, active.walls, !!interior);
      if (!interior) world.track.cross(p, x, z, notify);
    }
    const kind = p.action;
    if (!p.ion && !p.bus && tickGesture(p, fixed) && !interior) {
      if (
        kind === "punch" &&
        touchNearest(p, world.group.pedestrians, world.walls)
      )
        tone(114, 0.097, 0.048, "triangle");
      else if (
        kind === "shove" &&
        shoveNearest(p, world.group.pedestrians, world.walls, 2.2, true)
      )
        tone(130, 0.1, 0.045, "triangle");
    }
    acc -= fixed;
  }
  hitch.lap("step");
  if (p.ion) world.track.sync(p);
  if (p.bus) yaw += traffic.sync(p);
  if (!p.down) respawning = false;
  else if (!respawning && p.down <= moveLength.get_up) {
    respawning = true;
    respawn();
  }
  if (!p.ion && !p.bus && !p.car && !p.board && !p.seated) separate(dt);
  health();
  if (p.car) world.fleet.sync(p.car);
  world.fleet.restock(p);
  if (
    !p.board &&
    !p.seated &&
    p.speed > 0.2 &&
    Math.floor(p.stride * 2) !== lastStep
  ) {
    lastStep = Math.floor(p.stride * 2);
    tone(90 + Math.random() * 18, 0.096, 0.052, "triangle");
  }
  proximity();
  wash(p, interior, dt);
  hitch.lap("actions");
  network.tick(dt, now);
  hitch.lap("players");
  pose(dt);
  if (world.bikes)
    (bikeStands ??= parkedBikes(scene, world.bikes))(p, camera.position);
  coffee.update(dt);
  view(dt, now);
  hitch.lap("camera");
  if (!interior) {
    creekTime.value = now * 0.001;
    mathHall(p);
    libraryHall.update(p);
    studentHall(p);
    athletics.update(p);
    recreationStaff(p, dt);
    doors.flush(p);
    world.hGates(p, dt, network.peers);
    world.seagram(p, network.clock());
    walkers(dt, p);
    flock(dt, p);
  }
  hitch.lap("campus");
  if (now - ui > 100) {
    ui = now;
    hud();
    if (!interior) refreshVisibility();
  }
  hitch.lap("hud");
  if (!interior) {
    uploads?.begin(p, precompile);
    world.sight(mobileGraphics, focus);
  }
  signs.begin(camera.position);
  hitch.lap("streaming");
  renderFrame(scene);
  hitch.lap("render");
  uploads?.finish();
  signs.finish(renderer.initTexture);
  hitch.lap("uploads");
  hitch.end(gap);
  if (!import.meta.env.DEV) return;
  measure += dt;
  frames++;
  if (measure > 2) {
    const fps = frames / measure;
    window.stats = {
      fps,
      px,
      calls: renderer.info.render.calls,
      tris: renderer.info.render.triangles,
      state: p.state,
      x: p.x,
      y: p.y,
      z: p.z,
    };
    frames = measure = 0;
  }
}
async function init() {
  renderer = new T.WebGLRenderer({
    canvas,
    antialias: mobileGraphics,
    // Keep the depth interval usable across the parking aisles. Three
    // falls back to the conventional projection without EXT_clip_control.
    reversedDepthBuffer: !mobileGraphics,
    powerPreference: "high-performance",
  });
  scene = new T.Scene();
  installAtmosphere();
  installGrade();
  scene.fog = new T.FogExp2(0xffffff);
  camera = new T.PerspectiveCamera(54, 1, 0.16, 420);
  resize();
  addEventListener("resize", resize);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFShadowMap;
  renderer.toneMapping = T.CustomToneMapping;
  hemi = new T.HemisphereLight();
  sun = new T.DirectionalLight();
  camera.layers.enable(2);
  sun.shadow.camera.layers.enable(1);
  sun.castShadow = true;
  const { span, resolution } = shadowGrid(mobileGraphics);
  Object.assign(sun.shadow.camera, {
    left: -span,
    right: span,
    top: span,
    bottom: -span,
    near: 0.5,
    far: mobileGraphics ? 129 : 165,
  });
  sun.shadow.camera.updateProjectionMatrix();
  sun.shadow.mapSize.set(resolution, resolution);
  sun.shadow.normalBias = 0.023;
  sun.shadow.radius = 2.15;
  sun.shadow.bias = -0.00015;
  scene.add(hemi, sun, sun.target);
  if (!mobileGraphics) {
    farSun = new T.DirectionalLight(0xffffff, 0);
    farSun.castShadow = true;
    farSun.shadow.autoUpdate = false;
    farSun.shadow.camera.layers.set(1);
    Object.assign(farSun.shadow.camera, {
      left: -170,
      right: 170,
      top: 170,
      bottom: -170,
      near: 120,
      far: 560,
    });
    farSun.shadow.camera.updateProjectionMatrix();
    farSun.shadow.mapSize.set(2048, 2048);
    farSun.shadow.bias = -0.0004;
    farSun.shadow.normalBias = 0.09;
    farSun.shadow.radius = 1.6;
    farSun.target.position.set(1e5, 0, 0);
    scene.add(farSun, farSun.target);
  }
  sky = skyMaps(renderer, mobileGraphics);
  setLighting(false);
  const ktx = new KTX2Loader().setWorkerLimit(2).detectSupport(renderer);
  const loader = new GLTFLoader()
    .setKTX2Loader(ktx)
    .setMeshoptDecoder(MeshoptDecoder);
  prepare();
  renderFrame = film(renderer, camera, mobileGraphics);
  hitch = hitches(renderer, () => ({
    build: import.meta.url.split("/").pop(),
    zone: interior?.id || "world",
    at: [Math.round(p.x), Math.round(p.z), Math.round(p.y ?? 0)],
    mode: p.car ? "car" : p.board ? "board" : p.ion ? "train" : p.bus ? "bus" : "foot",
    players: network?.peers.size ?? 0,
    shown: [...(network?.peers.values() ?? [])].filter(
      (o) => o.pose?.root.visible,
    ).length,
  }));
  if (renderFrame.prepare)
    precompile = (group) => renderFrame.prepare(group, scene);
  let done = 0;
  const load = (name) =>
    loader.loadAsync(asset("/" + name + ".glb")).then((o) => {
      const progress = Math.min(100, ++done * 14 + 12);
      $("progress").style.setProperty("--p", progress + "%");
      return o;
    });
  const spawn = firstArrival();
  const profile = savedProfile();
  const saved = await accountLoad;
  if (saved.signedIn) {
    signedIn = saved.email;
    const guest = Number(sessionStorage.getItem("guestMoney"));
    sessionStorage.removeItem("guestMoney");
    if (saved.profile) {
      if (saved.profile.name) profile.name = saved.profile.name;
      if (saved.profile.look !== null) {
        profile.look = saved.profile.look;
        profile.fresh = false;
      }
      money = saved.profile.money;
    } else if (Number.isFinite(guest) && guest > 0) money = guest;
    $("cash").textContent = "$" + money.toFixed(2);
  }
  p.appearance = profile.look;
  const [geo, campus, rig, moves, portrait, lime, ...trees] = await Promise.all([
    fetch(asset("/campus.json")).then((r) => r.json()),
    window.DecompressionStream
      ? loadCampus(loader, spawn, mobileGraphics, p)
      : loadModels(loader).then((buildings) => ({ buildings })),
    loadRig(p.appearance, load),
    loadMoves(asset("/anim/moves.json")),
    load("portrait").catch((error) => {
      console.warn("Using basic characters until portraits load", error);
      return null;
    }),
    load("art/lime-v1"),
    ...["sugar-maple", "silver-birch", "norway-spruce", "art/Willow"].map(load),
    document.fonts.ready,
  ]);
  rig.model.animations.push(...Object.values(moves));
  data = campusPlan(geo);
  scene.environment = sky.environment;
  world = outdoors(data);
  installBreak(world, loader);
  const train = world.track.load(loader).catch((error) => {
    console.error("ION vehicle unavailable", error);
  });
  world.fleet = garage(world, textures.contact, mobileGraphics);
  world.city = city(scene, world.walls, { mobile: mobileGraphics, trees });
  (world.details ??= []).push(world.city.detail);
  world.traffic = traffic = roadTraffic(world, {
    mobile: mobileGraphics,
    tone,
    hit: hitByVehicle,
    alarm: (x, z) => walkers?.alarm(x, z, 12),
  });
  mathHall = installMath(
    world,
    () => loader.loadAsync(asset("/art/comfy-chair.glb")),
    (chairs) => wash?.register(chairs),
  );
  libraryHall = installLibrary(world);
  elevators = installCampusLifts(world, libraryHall);
  world.hGates = installHGates(world);
  world.seagram = installSeagram(world);
  studentHall = installStudent(world);
  athletics = installPAC(world);
  doors = installDoors(world);
  installPoster(world, asset("/art/dc-poster.webp"));
  const { buildings } = campus;
  uploads = campus.uploads;
  if (uploads) scene.add(uploads.group);
  world.group.add(...buildings);
  if (campus.cache) (world.details ??= []).push(() => campus.cache.step(p));
  world.sight = trackOcclusion(renderer, camera, buildings);
  active = world;
  scene.add(world.group);
  furnitureDetail(world);
  forest(world, data, trees);
  const furniture = Promise.all(
    ["city-bicycle", "family-sedan-v1", "suv-v1", "hazel-shrub"].map((id) =>
      loader.loadAsync(asset("/art/" + id + ".glb")),
    ),
  );
  furniture
    .then((models) => {
      dress(world, models);
      traffic.models(models[1], models[2]);
    })
    .catch(console.error);
  Promise.all([
    furniture,
    ...[
      "common-reed",
      "sedge-tuft",
      "wildflower-patch",
      "bilberry-bush",
      "limestone-rock-small",
    ].map((id) => loader.loadAsync(asset("/art/" + id + ".glb"))),
  ])
    .then(([models, ...herbs]) => plantBanks(world, [...herbs, models[3]]))
    .catch(console.error);
  flock = geese(world, tone);
  const cast = actorLibrary(
    rig.model,
    rig.id,
    (id) => loader.loadAsync(asset("/" + id + ".glb")),
    mobileGraphics,
    portrait?.scene,
    lime,
  );
  network = multiplayer(
    scene,
    cast,
    p,
    () => interior?.id || "world",
    () => panel.open || document.hidden,
    notify,
    doors.use,
    () => active.walls,
    world.fleet,
    struck,
    (name, text, mine) => talk.add(name, text, mine),
    (name, id) => {
      if (p.car?.id !== id) return;
      world.fleet.leave(p, true);
      clearPads();
      network.flush?.();
      notify(censor(name) + " stole your car");
    },
  );
  talk = chatBox({
    say: network.say,
    notify,
    stop: () => {
      keys.clear();
      clearPads();
    },
  });
  $("party").onclick = pause;
  avatar = cast.make(p.appearance, true);
  studioCast = cast;
  pose = human(scene, avatar, p, scooters, camera);
  wash = bounce(scene);
  cast.bind(wash.register, precompile);
  traffic.loadBuses(loader, cast).catch((error) => {
    console.error("GRT vehicle unavailable", error);
  });
  recreationStaff = recreation(world, loader, cast, wash.register);
  coffee = counterService({
    world,
    loader,
    cast,
    p,
    open,
    panel,
    button,
    close,
    tone,
    notify,
    balance: () => money,
    pay: (cost) => {
      money -= cost;
      cash();
    },
    light: wash.register,
  });
  cast.preload();
  campus.bind?.(wash.register);
  map = maps(
    data,
    p,
    travel,
    close,
    notify,
    network.everyone,
    world.actions,
    campus.cache?.previewPlace,
    world.track.lines,
    world.city,
  );
  setScene(null);
  yaw = spawn.yaw;
  p.place(spawn.x, spawn.z, yaw + PI);
  active.walls.resolve(p, 0.31);
  controls();
  hud();
  pose(0);
  view(0.016, performance.now());
  mathHall(p);
  libraryHall.update(p);
  studentHall(p);
  athletics.update(p);
  doors.flush(p);
  walkers = crowd(
    world.group,
    cast,
    p,
    mobileGraphics,
    world.walls,
    hitByPedestrian,
    {
      camera,
      light: wash.register,
      paths: data.paths,
      buildings: data.buildings,
      trips: world.track.trips,
      clock: () => network.clock() ?? Date.now() / 1000,
      openDoor: (n) => !interior && doors.use(n),
    },
  );
  refreshVisibility();
  world.sight(mobileGraphics, focus);
  await train;
  world.group.updateMatrixWorld = updateVisibleBranches;
  world.city.root.updateMatrixWorld = updateVisibleBranches;
  world.track(0, p, tone);
  signs.begin(camera.position);
  renderFrame(scene);
  uploads?.finish();
  signs.finish(renderer.initTexture);
  $("loading").style.opacity = 0;
  setTimeout(() => $("loading").remove(), 400);
  last = performance.now();
  requestAnimationFrame(frame);
  setTimeout(() => compileAll().then(primeShadows), 300);
  choosing = startScreen(
    profile,
    { renderer, cast, avatar, pose },
    (name, look) => {
      choose(name, look);
      remember(true);
      choosing = () => {};
      Promise.race([
        Promise.resolve(precompile?.(pose.root)).catch(() => {}),
        new Promise((done) => setTimeout(done, 2500)),
      ]).then(() => {
        choosing = null;
        network.join(name);
        talk.hint();
        help("walk");
      });
    },
    { signIn: signedIn ? null : signInUrl },
  );
  if (import.meta.env.DEV)
    window.debugGame = {
      Raycaster: T.Raycaster,
      flock,
      setYaw: (value) => (yaw = value),
      p,
      travel,
      enter,
      byId,
      network,
      doors,
      world,
      scene,
      camera,
      renderer,
      renderFrame,
      student: rig.model,
      pose,
      get active() {
        return active;
      },
      get walkers() {
        return walkers;
      },
    };
}
init().catch((e) => {
  console.error(e);
  $("loading").querySelector("p").textContent =
    "Could not load campus. Check WebGL 2 and refresh.";
});

function environmentLocation(x, z, y) {
  return m3Name(x, z, y) || pasName(x, z, y) || modernName(x, z, y) || needlesName(x, z, y) || ev3Location(x, z, y) || ev1Name(x, z, y) || ev2Name(x, z, y);
}
