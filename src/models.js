import { columbiaFinish } from "./columbia-finishes.js";
import { finishHouses } from "./house-finish.js";
import { finishResurrection } from "./resurrection-finish.js";
import { lesterPanel } from "./lester-panels.js";
import { grebelFinish } from "./grebel-finish.js";
import { stjFinish } from "./stj-finish.js";
import { finishCif } from "./cif-finish.js";
import { finishOpt } from "./opt-finish.js";
import { finishBrh } from "./brh-finish.js";
import { clinicFinish } from "./hs-finish.js";
import { facilitiesFinish } from "./facilities-finish.js";
import { finishUWPlace } from "./uwp-finish.js";
import { unitedFinish } from "./united-finish.js";
import { kingFinish } from "./mkv-finish.js";
import { villageFinish } from "./village-finish.js";
import { iconMaterial } from "./icon-material.js";
import { wcriLetters } from "./wcri-letters.js";
import { wcriMaterial } from "./wcri-material.js";
import { visionNames, visionGlass } from "./vision-glass.js";
import { asset } from "./asset.js";
import { phillipFilm, phillipJoinery } from "./phillip-glass.js";
import { phillipFinish } from "./phillip-finishes.js";
import { finishPlaza } from "./plaza-finishes";
import { graphiteFloor } from "./woodbridge-finish";
import { gatheringFinish } from "./gathering-finish";
import { workshopVinyl } from "./workshop-vinyl";
import { finishHagey } from "./hagey-finish.js";
import { finishMath } from "./mc-envelope.js";
import { finishE2 } from "./e2-finish.js";
import { finishKing } from "./king-finish.js";
import { finishCaroline } from "./caroline-finish.js";
import { finishIon } from "./ion-uptown-finish.js";
import { bauerSkate, finishPark } from "./park-finish.js";
import { animateSwings } from "./park-swings.js";
import { finishUptown } from "./uptown-finish.js";
import { finishPerimeter } from "./perimeter-finish.js";
import { finishSouthRing } from "./south-finish.js";
import { finishTatham } from "./tatham.js";
import { finishSouthHall } from "./sch-finish.js";
import { waterSurface } from "./water-surface.js";
import { finishEngineering } from "./engineering-finish.js";
import { printedGlass } from "./engineering-glass";
import { snackDisplay } from "./snack-display";
import { apartmentFinish } from "./apartment-finish.js";
import { glazing } from "./glazing";
import { prepareSkyline, skylineColours } from "./skyline";
import { fixedBounds } from "./static-bounds";
import { visiblePages } from "./visible-pages.js";
import { siteSheathing } from "./m4-site.js";
import { acousticTile } from "./acoustic";
import * as T from "three";
import { collegePanel } from "./college-panel.js";
import { finishLakeVillage } from "./clv-finish.js";
import { finishRenison } from "./ren-finish.js";
import { textures } from "./build";

import { models, baseOf } from "./model-list.js";
export { models } from "./model-list.js";

// A single truncated tactile dome repeats on both edge colours.
// The island's UVs span ten studs per 584 mm, including on the ramps.
let stud;
function warningStud() {
  if (stud) return stud;
  const n = 32;
  const pixels = new Uint8Array(n * n * 4);
  for (let j = 0; j < n; j++)
    for (let i = 0; i < n; i++) {
      const x = (i + 0.5) / n - 0.5,
        y = (j + 0.5) / n - 0.5;
      const radius = Math.hypot(x, y);
      const incline = radius > 0.108 && radius < 0.201 ? 0.887 : 0;
      const normal = new T.Vector3(
        (x / radius) * incline,
        (y / radius) * incline,
        1,
      ).normalize();
      const k = (j * n + i) * 4;
      pixels[k] = Math.round(127.5 + 127.5 * normal.x);
      pixels[k + 1] = Math.round(127.5 + 127.5 * normal.y);
      pixels[k + 2] = Math.round(127.5 + 127.5 * normal.z);
      pixels[k + 3] = 255;
    }
  stud = new T.DataTexture(pixels, n, n);
  stud.wrapS = stud.wrapT = T.RepeatWrapping;
  stud.generateMipmaps = true;
  stud.minFilter = T.LinearMipmapLinearFilter;
  stud.magFilter = T.LinearFilter;
  stud.repeat.set(10, 10);
  stud.anisotropy = 4;
  stud.needsUpdate = true;
  return stud;
}

// Section through the folded cladding above the Physics–E2 passage.
// One 74 mm course. Keep the highlights in the normal map so the ribs
// can resolve to a flat finish in the distance without a line shimmer.
function physicsSiding() {
  const profile = [0, 0, 0, 0, 0, 0.12, 0.6, 0.76, 0.18, -0.35, -0.63, -0.21, 0, 0, 0, 0];
  const bits = new Uint8Array(4 * profile.length);
  for (const [i, slope] of profile.entries()) {
    const normal = new T.Vector3(0, slope, 1).normalize();
    bits.set([128, Math.round(127.5 * (1 + normal.y)), Math.round(127.5 * (1 + normal.z)), 255], 4 * i);
  }
  const normalMap = new T.DataTexture(bits, 1, profile.length);
  normalMap.wrapS = normalMap.wrapT = T.RepeatWrapping;
  normalMap.minFilter = T.LinearMipmapLinearFilter;
  normalMap.magFilter = T.LinearFilter;
  normalMap.generateMipmaps = true;
  normalMap.repeat.set(1, 20);
  normalMap.needsUpdate = true;
  return new T.MeshStandardMaterial({
    normalMap,
    color: 0x827870,
    roughness: 0.473,
    metalness: 0.365,
  });
}

export async function loadModels(
  loader,
  catalog = models,
  { hasDistant = false } = {},
) {
  return Promise.all(
    Object.entries(catalog).map(async ([code, [x, z]]) => {
      const { scene } = await loader.loadAsync(asset("/art/" + code + ".glb"));
      const base = baseOf(code);
      scene.position.set(x, base, z);
      scene.name = code;
      scene.updateMatrixWorld(true);
      const colours = hasDistant ? null : skylineColours(scene);
      scene.traverse((o) => {
        if (!o.isMesh) return;
        const name = o.material.name;
        if (code.startsWith("Columbia")) columbiaFinish(o, name, code);
        if (code === "OldPost" || code === "LionsGate" || code === "LionsCourt")
          finishHouses(o, name, textures);
        if (code === "Resurrection" || name.startsWith("Bough • "))
          finishResurrection(o, name, textures);
        if (code === "CGR") grebelFinish(o, name, textures);
        if (code === "STJ") stjFinish(o, name, textures);
        if (code === "HS") clinicFinish(o, name, textures);
        if (code === "GSC" || code === "CSB" || code === "COM")
          facilitiesFinish(o, name);
        if (code === "Society145" || code.startsWith("ICON-"))
          o.material = iconMaterial(name, o.material, textures);
        if (code === "Elora" || code === "Blair" || code === "Fergus" || code === "Hespeler")
          phillipFinish(o, name);
        if (code.startsWith("WCRI-"))
          o.material = wcriMaterial(name, o.material, textures);
        if (name === "WCRI legends") o.material = wcriLetters().clone();
        if (name === "Phillip joinery") o.material = phillipJoinery().clone();
        if (name === "Phillip film") o.material = phillipFilm().clone();
        if (name.startsWith("Lester ")) lesterPanel(o, name);
        if (hasDistant) o.layers.set(2);
        if (
          [
            "Concrete spandrels",
            "Porter limestone",
            "Bush hammered soffit",
          ].includes(name)
        ) {
          o.material = textures.pebbled.clone();
          o.material.normalScale.setScalar(
            name === "Porter limestone" ? 0.078 : 0.176,
          );
          const tint =
            name === "Porter limestone"
              ? [4.163, 4.541, 5.12]
              : name === "Bush hammered soffit"
                ? [3.052, 3.18, 3.5]
                : [2.682, 2.937, 3.113];
          o.material.color.setRGB(...tint);
          o.material.side = T.FrontSide;
        }
        if (name === "GlasRoc sheathing") o.material.map = siteSheathing();
        if (name === "Glacial splitface block") {
          o.material = textures.quartz.clone();
          o.material.normalScale.setScalar(0.68);
          o.material.onBeforeCompile = (shader) => {
            shader.fragmentShader = shader.fragmentShader.replace(
              "#include <map_fragment>",
              `#include <map_fragment>
             vec2 unit=vMapUv*vec2(3.773,7.546);
             unit.x+=.5*mod(floor(unit.y),2.);
             vec2 edge=abs(fract(unit+.5)-.5);
             float groove=min(edge.x,edge.y*.5);
             float vari=fract(52.982*fract(dot(floor(unit),vec2(.0671,.00583))));
             float seam=smoothstep(.003,.018+min(.02,fwidth(groove)),groove);
             diffuseColor.rgb *= vec3(.99,1.02,1.04)*(.81+.4*vari)*(.54+.46*seam);`,
            );
          };
        }
        if (
          name === "Polished grey terrazzo" ||
          name === "Bridge tile" ||
          name === "Polished cream mosaic"
        ) {
          o.material = textures.terrazzo.clone();
          o.material.color.setRGB(
            ...(name === "Polished cream mosaic"
              ? [1.853, 2.154, 2.4]
              : [1.293, 1.759, 2.365]),
          );
          o.material.roughness = 0.323;
          if (name === "Bridge tile") {
            o.material.color.setRGB(1.712, 1.915, 2.153);
            o.material.roughness = 0.434;
          }
        }
        if (code === "EC4") {
          if (name === "EC4 white cast piers" || name === "EC4 fluted spandrels") {
            o.material = textures.pebbled.clone();
            const white = name === "EC4 white cast piers";
            if (white) o.material.color.setRGB(3.662, 3.478, 3.241);
            else o.material.color.setRGB(1.612, 1.269, 1.042);
            o.material.normalScale.setScalar(white ? 0.151 : 0.281);
          } else if (name === "EC4 bronze insulating") {
            o.material = textures.atrium.clone();
            o.material.color.set(0x41302a);
            o.material.opacity = 0.825;
            o.material.envMapIntensity = 0.942;
          } else if (name === "Carpet tiles") o.material = textures.broadloom;
        }
        if (code === "NRB" && name.startsWith("Residence • ")) {
          const label = name.slice(12);
          const timber = label === "ash" || label === "laminated birch";
          const brick = label === "buff brick";
          if (timber || brick || label.endsWith("precast")) {
            const finish = (timber ? textures.wood : brick ? textures.buff : textures.pebbled).clone();
            finish.color.copy(o.material.color).multiplyScalar(timber ? 4.32 : brick ? 3.05 : 5.28);
            if (brick) finish.color.setRGB(1.116,1.239,1.582);
            if (label === "amber precast") finish.color.setRGB(2.967,2.543,2.323);
            finish.normalScale.setScalar(brick ? .271 : .107);
            o.material = finish;
          }
        }
        if (code === "GH" && (name === "Graduate • cedar" || name === "Graduate • exposed timber" || name === "Graduate • amber wood" || name === "Graduate • stained oak" || name === "Graduate • bar top")) {
          const wood = textures.wood.clone();
          wood.color.copy(o.material.color).multiplyScalar(3.86);
          wood.normalScale.setScalar(0.129);
          o.material = wood;
        }
        if (code === "GH" && (name === "Graduate • sawn stone" || name === "Graduate • white limewash" || name === "Graduate • red shingle")) {
          const lime = name === "Graduate • white limewash";
          const stone = (lime ? textures.pebbled : textures.stone).clone();
          stone.color.copy(o.material.color).multiplyScalar(lime ? 4.62 : 2.1);
          stone.normalScale.setScalar(lime ? 0.092 : 0.142);
          o.material = stone;
        }
        if (name === "Walnut veneer") {
          o.material = textures.wood.clone();
          o.material.color.setRGB(0.793, 0.715, 0.583);
          o.material.normalScale.setScalar(0.104);
        }
        if (
          name === "Tunnel blue" ||
          name === "Enamel spots" ||
          name === "Wayfinding yellow"
        ) {
          // A single running bond continues across the painted circles
          // and light strips, including the angled leg of the tunnel.
          o.material.onBeforeCompile = (shader) => {
            shader.fragmentShader = shader.fragmentShader.replace(
              "#include <color_fragment>",
              `#include <color_fragment>
               vec3 linkPoint=cameraPosition-(vec4(vViewPosition,0.)*viewMatrix).xyz;
               vec2 unit=vec2(linkPoint.x/.4064,(linkPoint.y+6.492)/.2032);
               unit.x+=.5*mod(floor(unit.y),2.);
               vec2 grad=max(fwidth(unit),vec2(.00001));
               vec2 mortar=1.-smoothstep(vec2(.003,.009)-grad*.5,vec2(.011,.024)+grad*.5,abs(fract(unit+.5)-.5));
               mortar*=min(vec2(1.),vec2(.022,.043)/grad);
               float shade=max(mortar.x*.26,mortar.y*.44);
               diffuseColor.rgb*=1.-shade;
               diffuseColor.rgb+=.014*mortar.y*step(.5,fract(unit.y));`,
            );
          };
        }
        if (name === "E3 cream block" || name === "Sandstone block") {
          o.material.onBeforeCompile = (shader) => {
            shader.fragmentShader = shader.fragmentShader.replace(
              "#include <color_fragment>",
              `#include <color_fragment>
              vec3 p=cameraPosition-(vec4(vViewPosition,0.)*viewMatrix).xyz;
              vec2 cell=vec2((p.x+p.z)/.4064,(p.y-.054)/.2032);
              vec2 grad=max(fwidth(cell),vec2(.00001));
              vec2 joint=1.-smoothstep(vec2(.003,.006)-grad*.5,vec2(.011,.022)+grad*.5,abs(fract(cell+.5)-.5));
              joint*=min(vec2(1.),vec2(.018,.036)/grad);
              diffuseColor.rgb*=1.-.288*max(joint.x,joint.y);
              diffuseColor.rgb+=.037*joint.y*step(.5,fract(cell.y));`,
            );
          };
        }
        if (name === "Davis broadloom") o.material = textures.broadloom;
        if (name === "E3 flume surface") {
          const film = waterSurface(textures.water);
          film.name = name;
          film.color.set(0x79a59b);
          film.envMapIntensity = 0.26;
          o.material = film;
        }
        if (
          name === "Batten diffuser" ||
          name === "Overpass lens" ||
          name === "Porcelain cylinder"
        ) {
          o.material.emissive.set(0xfff4dc);
          o.material.emissiveIntensity = 1.97;
        }
        if (name === "Honed column" || name === "Pebble infill") {
          o.material = textures.pebbled.clone();
          o.material.normalScale.setScalar(
            name === "Honed column" ? 0.074 : 0.453,
          );
          o.material.color.setRGB(
            ...(name === "Honed column"
              ? [3.42, 3.84, 4.382]
              : [2.281, 2.511, 2.838]),
          );
        }
        if (
          name === "Honed column" &&
          (code === "PSE" || code === "E5" || code === "E6")
        ) {
          o.material.normalScale.setScalar(0.041);
          o.material.onBeforeCompile = (shader) => {
            shader.fragmentShader = shader.fragmentShader.replace(
              "#include <map_fragment>",
              `
            #include <map_fragment>
            diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.509,.486,.431),.747);`,
            );
          };
        } else if (name === "Honed column" && code !== "C2") {
          o.material.onBeforeCompile = (shader) => {
            shader.fragmentShader = shader.fragmentShader.replace(
              "#include <map_fragment>",
              `#include <map_fragment>
            diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.426,.405,.369),.481);`,
            );
          };
        }
        if (
          code === "C2" &&
          (name === "Honed column" || name === "Pebble infill")
        ) {
          o.material.onBeforeCompile = (shader) => {
            shader.fragmentShader = shader.fragmentShader.replace(
              "#include <map_fragment>",
              `#include <map_fragment>
              diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.713,.687,.629),.672);`,
            );
          };
        }
        if (name === "Exposed hollow core") {
          // Circular voids at the ends of precast planks, visible in
          // Straube's tour. The dark bore is recessed behind a narrow lip.
          o.material.onBeforeCompile = (shader) => {
            shader.fragmentShader = shader.fragmentShader.replace(
              "#include <color_fragment>",
              `#include <color_fragment>
               vec3 dcPoint=cameraPosition-(vec4(vViewPosition,0.)*viewMatrix).xyz;
               vec3 dcNormal=(vec4(normalize(vNormal),0.)*viewMatrix).xyz;
               float horizontal=abs(dcNormal.z)>.5?dcPoint.x:dcPoint.z;
               float y=dcPoint.y-(dcPoint.y<6.?4.048:dcPoint.y<10.?8.208:12.368);
               vec2 local=vec2(fract(horizontal/.349)-.5,y/.349);
               float r=length(local);
               float aa=min(.19,max(fwidth(r),.004));
               float inside=(1.-smoothstep(.341-aa,.341+aa,r))*(1.-abs(dcNormal.y));
               float lining=.124+smoothstep(.128,.35,r)*(.306+.319*local.y);
               diffuseColor.rgb*=mix(1.,lining,inside);
              `,
            );
          };
        }
        if (name === "UWP brown aggregate" || name === "UWP precast panels") {
          const coarse = name === "UWP brown aggregate";
          const tint = o.material.color;
          o.material = textures.pebbled.clone();
          o.material.color.copy(tint).multiplyScalar(coarse ? 5.15 : 6.33);
          o.material.normalScale.setScalar(coarse ? 0.465 : 0.081);
        }
        if (name === "Millar ironspot brick" || name === "Millar buff brick") {
          const buff = name === "Millar buff brick";
          o.material = (buff ? textures.buff : textures.brick).clone();
          o.material.color.setRGB(...(buff ? [1.48, 1.16, 0.991] : [1.06, 0.924, 0.821]));
          o.material.normalScale.setScalar(0.328);
        }
        if (
          name === "Court siding" ||
          name === "Apartment sash" ||
          name === "Residence enamel" ||
          name === "Millar high sash" ||
          name === "Millar dining tiles"
        )
          apartmentFinish(o, name);
        if (code === "UTD") unitedFinish(o, name);
        if (name === "King • joinery") kingFinish(o.material);
        if (
          code === "UWPTowers" ||
          code === "UWPCourts" ||
          code === "UniversityPlace"
        )
          finishUWPlace(o, name, textures);
        if (name === "Village bays") villageFinish(o.material);
        if (name === "Davis corrugated trim") {
          o.material.onBeforeCompile = (shader) => {
            shader.vertexShader =
              "varying float ribHeight;\n" +
              shader.vertexShader.replace(
                "#include <worldpos_vertex>",
                "#include <worldpos_vertex>\nribHeight=(modelMatrix*vec4(transformed,1.)).y;",
              );
            shader.fragmentShader =
              "varying float ribHeight;\n" +
              shader.fragmentShader.replace(
                "#include <color_fragment>",
                `#include <color_fragment>
              float wave = ribHeight*10.9;
              float ridge = sin(wave*6.2831853);
              float fade = 1.0-smoothstep(.14,.49,fwidth(wave));
              diffuseColor.rgb *= .954+.384*ridge*fade;`,
              );
          };
        }
        if (name === "Roof laminate" || name === "Extruded graphite fins")
          o.material.side = T.DoubleSide;
        if (name === "Union brick" || name === "Dark textured union masonry") {
          o.material = textures.brick.clone();
          o.material.normalScale.setScalar(0.42);
          if (name === "Union brick")
            o.material.color.setRGB(1.36, 1.269, 1.04);
          else o.material.color.setRGB(0.425, 0.455, 0.484);
        }
        if (name === "Opal pendant lens") {
          o.material.emissive.set(0xffc57d);
          o.material.emissiveIntensity = 2.4;
        }
        if (name === "Polycarbonate light wells") {
          o.material.emissive.set(0xfff8e6);
          o.material.emissiveIntensity = 0.94;
        }
        if (name === "Waterstruck clay") o.material = textures.clay;
        if (name === "Ironspot clay brick") o.material = textures.ironspot;
        if (name === "Board formed concrete") o.material = textures.stone;
        if (name === "Golden buff face brick") {
          o.material = textures.buff.clone();
          o.material.normalScale.setScalar(0.37);
          o.material.onBeforeCompile = (shader) => {
            shader.fragmentShader = shader.fragmentShader.replace(
              "#include <map_fragment>",
              `#include <map_fragment>
            diffuseColor.rgb=mix(vec3(.498,.268,.123),diffuseColor.rgb,.312);`,
            );
          };
        }
        if (name === "Pale fieldstone") o.material = textures.marble;
        if (name === "Garden specimens") {
          o.material = textures.marble.clone();
          o.material.map = textures.streambed.map;
          o.material.normalScale.setScalar(0.39);
          o.material.vertexColors = true;
          o.material.color.setRGB(2.28, 2.41, 2.73);
        }
        if (name === "Brick") o.material = textures.brick;
        if (code === "ERC" && name === "Brick") {
          o.material = textures.brick.clone();
          o.material.color.setRGB(1.12, 1.39, 1.54);
          o.material.normalScale.setScalar(0.28);
        }
        if (name === "Hagey • clinker") {
          o.material = textures.brick.clone();
          o.material.color.setRGB(0.981, 0.781, 0.717);
          o.material.normalScale.setScalar(0.309);
        }
        if (name === "Hagey • stage maple") {
          o.material = textures.wood.clone();
          o.material.color.setRGB(0.87, 0.61, 0.48);
          o.material.normalScale.setScalar(0.124);
        }
        if (code === "QNC" && name === "Board formed concrete") {
          o.material = textures.stone.clone();
          o.material.normalScale.setScalar(0.296);
          o.material.color.setRGB(1.584, 1.719, 1.91);
        }
        if (name === "Buff masonry") o.material = textures.buff;
        if (name === "EIT service brick") {
          o.material = textures.buff.clone();
          o.material.normalScale.setScalar(.196);
          o.material.onBeforeCompile = (shader) => {
            shader.fragmentShader = shader.fragmentShader.replace(
              "#include <map_fragment>",
              `#include <map_fragment>
              float value = dot(diffuseColor.rgb,vec3(.426,.404,.17));
              diffuseColor.rgb = vec3(.271,.194,.132)+.764*mix(vec3(value),diffuseColor.rgb,.599);`,
            );
          };
        }
        if (name === "Mature cast wall" || name === "Sawn tread") {
          o.material = textures.stone.clone();
          o.material.normalScale.setScalar(.273);
          o.material.color.setRGB(1.436,1.413,1.405);
        }
        if (name === "Oxidised channel steel" || name === "Weathering scale") {
          const paint = o.material.color;
          o.material = textures.pebbled.clone();
          o.material.normalScale.setScalar(.174);
          o.material.metalness=.337;
          o.material.color.copy(paint).multiplyScalar(2.701);
        }
        if (name === "EIT ivory face brick") {
          o.material = textures.buff.clone();
          o.material.normalScale.setScalar(0.19);
          o.material.onBeforeCompile = (shader) => {
            shader.fragmentShader = shader.fragmentShader.replace(
              "#include <map_fragment>",
              `#include <map_fragment>
              vec3 brick = diffuseColor.rgb;
              float shade = dot(brick,vec3(.506,.338,.156));
              diffuseColor.rgb = vec3(.338,.312,.304)+.761*mix(vec3(shade),brick,.139);`,
            );
          };
        } else if (name === "EIT pale precast" || name === "EIT cantilever soffit") {
          o.material = textures.pebbled.clone();
          o.material.normalScale.setScalar(0.053);
          o.material.aoMapIntensity = .195;
          o.material.color.setRGB(.76, .76, .77);
          o.material.onBeforeCompile = (shader) => {
            shader.fragmentShader = shader.fragmentShader.replace(
              "#include <map_fragment>",
              `#include <map_fragment>
              diffuseColor.rgb = vec3(.525,.511,.483) + .347*diffuseColor.rgb;`,
            );
          };
        }
        if (name === "EIT exposed aggregate") {
          o.material = textures.pebbled.clone();
          o.material.color.setRGB(1.392,1.368,1.29);
          o.material.normalScale.setScalar(.367);
        }
        if (name === "Stained ash battens") {
          o.material = textures.wood.clone();
          o.material.color.setRGB(.707,.465,.348);
          o.material.normalScale.setScalar(.145);
        }
        if (name === "EIT vertical louvers") {
          // Vertical blinds in the south-facing offices. Keep the
          // transoms clear. Fade to their mean as the ribs get small.
          o.material.onBeforeCompile = (shader) => {
            shader.fragmentShader = shader.fragmentShader.replace(
              "#include <color_fragment>",
              `#include <color_fragment>
              vec3 point=cameraPosition-(vec4(vViewPosition,0.)*viewMatrix).xyz;
              float blindX = point.x - .082*normalize(cameraPosition-point).x;
              float ribs = blindX / .099;
              float coverage=1.-smoothstep(.17,.67,fwidth(ribs));
              float panel = point.y < 10. ? step(point.y,8.043) : step(point.y,12.298);
              float cut = (blindX<139.711 || blindX>141.216) ? .885 : .38;
              float edge = smoothstep(cut-.07,cut,fract(ribs));
              float fold = mix(.435*cut, (1.-edge)*(.24+.469*fract(ribs)),coverage);
              diffuseColor.rgb = mix(vec3(.056,.101,.147),vec3(.627,.686,.721),panel*fold);`,
            );
          };
        }
        if (code === "PHY") {
          if (name === "Buff masonry") {
            o.material = textures.buff.clone();
            o.material.normalScale.setScalar(0.37);
            o.material.color.setRGB(1.19, 1.05, 0.91);
          } else if (name === "Oiled teak") {
            o.material = textures.wood.clone();
            o.material.color.setRGB(0.974, 0.523, 0.295);
            o.material.normalScale.setScalar(0.13);
          } else if (name === "Dark grey ribbed metal") {
            o.material = physicsSiding();
          } else if (name === "Polished grey terrazzo") {
            o.material.color.setRGB(0.58, 0.63, 0.68);
          }
        }
        if (code === "E3" && name === "Buff masonry") {
          o.material = textures.buff.clone();
          o.material.normalScale.setScalar(0.262);
          o.material.onBeforeCompile = (shader) => {
            shader.fragmentShader = shader.fragmentShader.replace(
              "#include <map_fragment>",
              `#include <map_fragment>
              vec3 buff=diffuseColor.rgb;
              float charcoal=dot(buff,vec3(.36,.479,.161));
              diffuseColor.rgb=mix(buff,vec3(charcoal),.354)*.63+vec3(.218,.155,.098);
            `,
            );
          };
        }
        if (
          name === "West lab insulating glass" ||
          name === "Shop floor laminate"
        ) {
          const top = name === "West lab insulating glass";
          o.material = textures.glass.clone();
          o.material.color.set(top ? 0x64738a : 0x5f686f);
          o.material.roughness = top ? 0.146 : 0.093;
          o.material.envMapIntensity = top ? 1.134 : 1.242;
          o.material.metalness = top ? 0.758 : 0.716;
        }
        if (name === "Workshop vinyl" || name === "E3 linen border") {
          o.material.onBeforeCompile = workshopVinyl;
          o.material.roughness = 0.331;
          o.material.envMapIntensity = 0.219;
        }
        if (name === "Studded stair rubber") {
          // Round moulded studs disappear into a single tone beyond the landing.
          o.material.onBeforeCompile = (shader) => {
            shader.fragmentShader = shader.fragmentShader.replace(
              "#include <color_fragment>",
              `#include <color_fragment>
            vec3 center3=cameraPosition-(vec4(vViewPosition,0.)*viewMatrix).xyz;
            vec2 reset3=vec2(center3.x,center3.z)/0.042;
            vec2 coord3=fract(reset3)-.5;
            float aa3=min(.48,max(fwidth(reset3.x),fwidth(reset3.y)));
            float raised3=1.-smoothstep(.305-.47*aa3,.305+.47*aa3,length(coord3));
            diffuseColor.rgb*=1.+(.24*raised3-.39*raised3*coord3.y)*(1.-smoothstep(.12,.4,aa3));
            `,
            );
          };
        }
        if (code === "C2" && name === "Buff masonry") {
          o.material = textures.buff.clone();
          o.material.normalScale.setScalar(0.322);
          o.material.onBeforeCompile = (shader) => {
            shader.fragmentShader = shader.fragmentShader.replace(
              "#include <map_fragment>",
              `#include <map_fragment>
              float sandstone=dot(diffuseColor.rgb,vec3(.443,.413,.144));
              diffuseColor.rgb=.392*mix(diffuseColor.rgb,vec3(sandstone),.49)+vec3(.236,.144,.075);`,
            );
          };
        }
        if (name === "Ribbon glazing") o.material = textures.windows;
        if (name === "Orientation tie") o.material.side = T.DoubleSide;
        if (name === "Sedum") o.material = textures.grass;
        if (name === "Campus Court cedar") {
          o.material = textures.shingle.clone();
          if (code === "TH") o.material.color.setRGB(0.61, 1.1, 1.63);
          else o.material.color.setRGB(.87, .729, .613);
          o.material.roughness = .886;
        }
        if (name === "Staggered slate") {
          o.material = textures.quartz.clone();
          o.material.onBeforeCompile = (shader) => {
            shader.vertexShader =
              "varying vec3 tilePos;\n" +
              shader.vertexShader.replace(
                "#include <worldpos_vertex>",
                "#include <worldpos_vertex>\n tilePos=(modelMatrix*vec4(transformed,1.)).xyz;",
              );
            shader.fragmentShader =
              "varying vec3 tilePos;\n" +
              shader.fragmentShader.replace(
                "#include <color_fragment>",
                `#include <color_fragment>
            float v=tilePos.y/.303;
            float u=(tilePos.x+tilePos.z)/1.224+mod(floor(v),2.)*.5;
            vec2 f=vec2(u,v);
            vec2 fw=abs(fwidth(f));
            vec2 grout=1.-smoothstep(vec2(.002,.008)-fw*.5,vec2(.005,.013)+fw*.5,abs(fract(f+.5)-.5));
            float grain=fract(sin(dot(floor(f),vec2(67.17,43.78)))*1748.306);
            diffuseColor.rgb*=.714+.514*grain+.415*step(.876,grain);
            diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.158),.71*max(grout.x,grout.y));`,
              );
          };
        }
        if (name.startsWith("Ceramic • ")) printedGlass(o.material);
        if (name === "E3 bridge glass" || name === "Davis bridge laminate") {
          o.material = textures.insideGlass.clone();
          o.material.opacity = code === "DC" ? 0.352 : 0.169;
          o.material.color.set(0x7392a2);
          o.material.roughness = 0.099;
          o.material.envMapIntensity = 0.817;
        }
        if (name === "Polished graphite")
          o.material.onBeforeCompile = graphiteFloor;
        if (
          name === "E6 bridge glass" ||
          name === "Woodbridge insulating glass"
        ) {
          const bridge = name === "E6 bridge glass";
          o.material = textures.atrium.clone();
          o.material.opacity = bridge ? 0.211 : 0.338;
          o.material.color.set(bridge ? 0x97b3c0 : 0x70929f);
          o.material.envMapIntensity = bridge ? 0.63 : 0.873;
          o.material.roughness = 0.142;
          o.material.depthWrite = false;
        }
        if (name === "E7 insulated base") {
          o.material = textures.windows.clone();
          o.material.color.set(0x74929a);
          o.material.metalness = 0.56;
          o.material.envMapIntensity = 0.651;
          glazing(o.material);
        }
        if (name === "Deli wrappers") {
          o.material.map = snackDisplay();
          o.material.map.flipY = false;
          o.material.metalness = 0.084;
          o.material.roughness = 0.283;
        }
        if (name === "Conrad coffers") {
          o.material.emissive.set(0x002caa);
          o.material.emissiveIntensity = 1.345;
        }
        if (name === "Conrad LED") {
          o.material.emissive.set(0x338aff);
          o.material.emissiveIntensity = 3.14;
        }
        if (name === "Engineering skylight") {
          o.material = textures.atrium.clone();
          o.material.opacity = 0.424;
          o.material.emissive.set(0xafcee5);
          o.material.emissiveIntensity = 0.75;
        }
        if (name === "Amber film") {
          o.material = textures.atrium.clone();
          o.material.color.set(0xb7320e);
          o.material.opacity = 0.434;
          o.material.roughness = 0.12;
          o.material.metalness = 0.491;
          o.material.emissive.set(0x751609);
          o.material.envMapIntensity = 0.941;
        }
        if (name === "Amber troffers") {
          o.material.emissive.set(0xff6e03);
          o.material.emissiveIntensity = 2.993;
        }
        if (name === "Amber insulating glass") {
          o.material = textures.glass.clone();
          o.material.color.set(0xf06421);
          o.material.envMapIntensity = 1.641;
          o.material.roughness = 0.094;
          o.material.metalness = 0.536;
          o.material.emissive.set(0x75200a);
        }
        if (
          name === "Clear interior glazing" ||
          name === "Blue stair laminate"
        ) {
          o.material = textures.insideGlass.clone();
          o.material.opacity = name === "Blue stair laminate" ? 0.569 : 0.203;
          if (name === "Blue stair laminate") o.material.color.set(0x285277);
        }
        if (name === "Slate") {
          o.material = textures.stone.clone();
          o.material.color.set(0x696970);
        }
        if (
          name === "Reflective insulating glass" ||
          name === "Blue curtain glass"
        ) {
          o.material = textures.glass.clone();
          o.material.color.set(
            name.startsWith("Reflective") ? 0x617a8e : 0x50677a,
          );
          o.material.envMapIntensity = 1.04;
          o.material.roughness = 0.116;
        }
        if (name === "Steel enamel") {
          o.material.color.set(0xededeb);
          o.material.emissive.set(0x525354);
        }
        if (name === "Cleanroom orange") {
          o.material.emissive.set(0x992409);
          o.material.emissiveIntensity = 0.85;
        }
        if (visionNames.includes(name))
          o.material = visionGlass(textures.atrium, name);
        if (name === "Atrium laminate" || name === "Heated glazing") {
          o.material = textures.atrium.clone();
          if (code === "DC") {
            o.material.color.set(0x568ba0);
            o.material.envMapIntensity = 0.86;
          }
          o.material.opacity = code === "DC" ? 0.514 : 0.27;
          if (code === "E3") {
            o.material.opacity = 0.519;
            o.material.color.set(0x51637a);
            o.material.envMapIntensity = 1.013;
          }
          if (code === "LIB") {
            o.material.envMapIntensity = 0.81;
            o.material.color.set(0x41606b);
            o.material.roughness = 0.155;
            o.material.opacity = 0.42;
          }
          if (code === "C2") {
            o.material.color.set(0x514e47);
            o.material.opacity = 0.576;
            o.material.envMapIntensity = 0.881;
            o.material.metalness = 0.372;
          }
          o.material.depthWrite = false;
        }
        if (
          name === "Acoustic tile" ||
          (code === "STC" && name === "Ceiling panels")
        ) {
          // Lay-in mineral panels on a 24 inch suspension grid. Use the
          // underside only, with pixel coverage at the joint in the distance.
          o.material.onBeforeCompile = acousticTile;
        }
        if (name === "Viridian insulating units") {
          o.material = textures.atrium.clone();
          o.material.color.set(0x428f8f);
          o.material.envMapIntensity = 1.18;
          o.material.roughness = 0.124;
          o.material.opacity = 0.384;
        }
        if (name === "Internal glass") {
          o.material.color.set(0x56636e);
          o.material.emissive.set(0x262521);
          o.material.envMapIntensity = 0.202;
        }
        if (name === "Skylight frit") {
          o.material = textures.daylight;
        }
        if (name === "Platform concrete") {
          o.material = textures.pebbled.clone();
          o.material.color.setRGB(3.406, 3.227, 3.097);
          o.material.normalScale.setScalar(0.231);
        }
        if (name === "Tactile yellow" || name === "Tactile black") {
          o.material.normalMap = warningStud();
          o.material.normalScale.setScalar(0.73);
        }
        if ((code === "ION" || code === "ION-Park") && name === "Heated glazing") {
          o.material.side = T.DoubleSide;
          o.material.opacity = 0.234;
          o.material.envMapIntensity = 0.807;
        }
        if (name === "Gallery light") o.material.emissive.set(0xffedbf);
        if (name === "Coutts • quarry tile" || name === "Coutts • basalt tile") {
          const clay = name === "Coutts • quarry tile";
          o.material = textures.terrazzo.clone();
          o.material.color.setRGB(
            ...(clay ? [2.863, 1.129, 0.688] : [0.541, 0.642, 0.733]),
          );
          o.material.roughness = clay ? 0.269 : 0.491;
        }
        if (name === "Coutts • oak") {
          o.material = textures.wood.clone();
          o.material.color.setRGB(1.026, 0.885, 0.658);
          o.material.normalScale.setScalar(0.157);
        }
        if (name === "Engineering • ash" || name === "Engineering • rail") {
          o.material = textures.wood.clone();
          o.material.normalScale.setScalar(0.147);
          if (name === "Engineering • ash") o.material.color.setRGB(1.81, 1.83, 1.76);
          else o.material.color.setRGB(1.279, 0.697, 0.387);
        }
        if (name === "Engineering • sandstock") {
          o.material = textures.buff.clone();
          o.material.normalScale.setScalar(0.34);
          o.material.color.setRGB(1.46, 1.018, 0.774);
        }
        if (name === "Engineering • monitor") {
          o.material.emissive.set(0x345371);
        }
        if (name === "College • fixed lights") collegePanel(o.material);
        if (code === "CLV" || code === "CLVS" || code === "CLVN")
          finishLakeVillage(o, name, textures);
        if (code === "REN") finishRenison(o, name, textures);
        if (code === "Gathering") gatheringFinish(o, name, textures);
        if (code === "EC5") {
          if (name === "East 5 limestone precast") {
            o.material = textures.pebbled.clone();
            o.material.color.setRGB(2.984, 2.641, 2.251);
            o.material.normalScale.setScalar(0.151);
          } else if (name === "EC5 low-E laminated") {
            o.material = textures.atrium.clone();
            o.material.color.set(0x3a3231);
            o.material.opacity = 0.711;
            o.material.envMapIntensity = 1.058;
          } else if (name === "Carpet tiles") o.material = textures.broadloom;
        }
        if (code === "CPH") {
          if (name === "Engineering • waxed tile") finishE2(o, name, textures);
          if (name === "CPH • face brick") {
            o.material = textures.buff.clone();
            o.material.normalScale.setScalar(0.36);
            o.material.color.setRGB(1.35, 1.19, 1.028);
          } else if (name === "CPH • precast") {
            o.material = textures.pebbled.clone();
            o.material.color.setRGB(1.235, 1.132, 0.97);
          } else if (name === "CPH • lobby quarry tile" || name === "CPH • CnD tile") {
            o.material = textures.terrazzo.clone();
            o.material.color.setRGB(...(name.endsWith("CnD tile")
              ? [2.586, 1.829, 1.054]
              : [1.24, 0.971, 0.774]));
            o.material.roughness = 0.457;
          }
        }
        if (code === "DWE" && name === "Wright vision") {
          o.material = textures.atrium.clone();
          o.material.opacity = 0.447;
          o.material.color.set(0x8799a1);
        }
        if (code === "HH") finishHagey(o, name, textures);
        if (code === "MC") finishMath(o, name, textures);
        if (code === "PSE") finishEngineering(o, name);
        if (code === "E2") finishE2(o, name, textures);
        if (code === "TC") finishTatham(o, name, textures);
        if (code === "SCH") finishSouthHall(o, name, textures);
        const southRoad = code === "SouthRing" || code === "LotH" ||
          code === "PhillipJunction" || code === "LesterJunction" ||
          code === "KingStreet" || code === "Caroline" || code === "CarolineWest" ||
          code === "WaterlooSpur" || code === "AllenApproach";
        if (southRoad) finishSouthRing(o, name, textures);
        if (name.startsWith("King • ")) finishKing(o, code, name, textures);
        if (name.startsWith("Caroline • ")) finishCaroline(o, name, textures);
        if (name.startsWith("Park • ")) finishPark(o, name, textures);
        if (name.startsWith("Mall • ")) finishUptown(o, name, textures);
        if (name.startsWith("CIF • ")) finishCif(o, name, textures);
        if (name.startsWith("OPT • ")) finishOpt(o, name, textures);
        if (name.startsWith("BRH • ")) finishBrh(o, name, textures);
        if (code === "Bauer") bauerSkate(o, name, textures);
        if (
          code === "Victorian" &&
          (name === "Park • oil black" || name === "Park • charcoal rubber")
        )
          animateSwings(o);
        if (code === "Perimeter") finishPerimeter(o.material, name, textures);
        if (
          code === "Plaza" ||
          code === "MarketRow" ||
          code === "SouthShops" ||
          code === "MollyBlooms" ||
          code === "PH" ||
          code === "West" ||
          code === "Court"
        )
          finishPlaza(o, name, textures, code);
        o.castShadow = ![
          ...visionNames,
          "Phillip film",
          "Plaza storefront",
          "Amber film",
          "E3 bridge glass",
          "E6 bridge glass",
          "Woodbridge insulating glass",
          "Davis bridge laminate",
          "Clear interior glazing",
          "Hagey • clear partition",
          "Hagey • Arts curtain",
          "Hagey • CPA glass",
          "OPT • frit",
          "Blue stair laminate",
          "Atrium laminate",
          "Viridian insulating units",
          "King • seed glass",
          "King • shelter glass",
          "King • shelter canopy",
          "Skylight frit",
          "Engineering skylight",
          "Wright vision",
          "Mall • library vision",
          "Mall • library film",
          "Mall • entry lettering",
          "Mall • falling water",
        ].includes(name);
        if (code === "ION-Willis" || code === "ION-Square" || name.startsWith("ION • "))
          finishIon(o, name, textures);
        if (southRoad && (name.startsWith("Gateway • ") || name==="Shelter vision")) o.castShadow=false;
        if ((code === "ION" || code === "ION-Park") && name === "Heated glazing") o.castShadow = false;
        o.receiveShadow = true;
        fixedBounds(o);
        // Static page bounds do not include the travel of the chains.
        if (hasDistant && !o.geometry.attributes.swing) visiblePages(o);
      });
      if (colours) prepareSkyline(scene, colours);
      scene.userData.range = 300;
      scene.userData.center = scene.position;
      return scene;
    }),
  );
}
