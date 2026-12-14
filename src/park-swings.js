import * as T from "three";
import { creekTime } from "./water-surface.js";

// Victorian.glb, in campus metres. Both seats turn about the same oak beam.
// Each bay gives the distance along the beam, peak angle and phase in degrees.
const start = new T.Vector3(943.128, -5.156, 955.051);
const end = new T.Vector3(948.733, -5.156, 956.797);
const axis = end.clone().sub(start).normalize();
const pivot = start.clone().lerp(end, 0.5);
const chainLength = 1.856; // Beam centre to the seat centre at y = -7.012.
const bays = [
  { along: 1.638, degrees: 10, phase: 28 },
  { along: 4.233, degrees: 7, phase: 159 },
];

export function swingSpeed(metres) {
  return Math.sqrt(9.81 / metres);
}

export function swingBay(x, y, z) {
  const dx = x - start.x,
    dz = z - start.z;
  // The chain tops sit 35 mm below the beam centre. Its ends and the
  // splayed legs are clear of both hanging volumes, even on the shadow mesh.
  if (
    y > start.y - 0.02 ||
    y < start.y - chainLength - 0.05 ||
    Math.abs(dx * axis.z - dz * axis.x) > 0.2
  )
    return;
  const along = dx * axis.x + dz * axis.z;
  for (const bay of bays) if (Math.abs(along - bay.along) < 0.4) return bay;
}

const motion = `
uniform float creekTime, swingSpeed;
uniform vec3 swingPivot, swingAxis;
attribute vec2 swing;

vec2 swingRotation(vec3 eye) {
  if (swing.x == 0.) return vec2(1., 0.);
  vec3 bar = (modelMatrix * vec4(swingPivot, 1.)).xyz;
  float fade = 1. - smoothstep(70., 120., distance(eye, bar));
  if (fade == 0.) return vec2(1., 0.);
  float phase = radians(swing.y);
  float wind = .82 + .18 * sin(.31 * creekTime + phase);
  float angle = radians(swing.x) * fade * wind
    * sin(swingSpeed * creekTime + phase);
  return vec2(cos(angle), sin(angle));
}

vec3 swingTurn(vec3 v, vec2 cs) {
  return v * cs.x + cross(swingAxis, v) * cs.y
    + swingAxis * dot(swingAxis, v) * (1. - cs.x);
}
`;

export function animateSwings(o, shadowOnly = false) {
  const g = o.geometry,
    pos = g.attributes.position,
    p = new T.Vector3();
  let tags;
  for (let i = 0; i < pos.count; i++) {
    p.fromBufferAttribute(pos, i).applyMatrix4(o.matrixWorld);
    const bay = swingBay(p.x, p.y, p.z);
    if (!bay) continue;
    tags ??= new T.BufferAttribute(new Uint8Array(pos.count * 2), 2);
    tags.setXY(i, bay.degrees, bay.phase);
  }
  if (!tags) return;
  g.setAttribute("swing", tags);

  // The GLB, streamed shadow caster and fallback skyline each have their
  // own uniform scale and origin. Keep the rotation in their vertex space.
  const inverse = o.matrixWorld.clone().invert();
  const localPivot = pivot.clone().applyMatrix4(inverse);
  const localAxis = axis.clone().transformDirection(inverse);
  const travel = 0.35 * inverse.getMaxScaleOnAxis(); // 1.9 m at 10 degrees
  if (!g.boundingBox) g.computeBoundingBox();
  if (!g.boundingSphere) g.computeBoundingSphere();
  g.boundingBox.expandByScalar(travel);
  g.boundingSphere.radius += travel;

  const eye = { value: null };
  function sway(shader) {
    shader.uniforms.creekTime = creekTime;
    shader.uniforms.swingSpeed = { value: swingSpeed(chainLength) };
    shader.uniforms.swingPivot = { value: localPivot };
    shader.uniforms.swingAxis = { value: localAxis };
    const shadow = this.isMeshDepthMaterial || this.isMeshDistanceMaterial;
    if (shadow) shader.uniforms.swingEye = eye;
    shader.vertexShader =
      (shadow ? "uniform vec3 swingEye;\n" : "") +
      motion +
      shader.vertexShader
        .replace(
          "void main() {",
          `void main() {
          vec2 cs = swingRotation(${shadow ? "swingEye" : "cameraPosition"});`,
        )
        .replace(
          "#include <beginnormal_vertex>",
          `#include <beginnormal_vertex>
          if (cs.y != 0.) objectNormal = swingTurn(objectNormal, cs);`,
        )
        .replace(
          "#include <begin_vertex>",
          `#include <begin_vertex>
          if (cs.y != 0.)
            transformed = swingPivot + swingTurn(transformed - swingPivot, cs);`,
        );
  }
  if (!shadowOnly) {
    o.material = o.material.clone();
    o.material.onBeforeCompile = sway;
  }
  // Camera-only detail has a separate caster.
  if (o.layers.isEnabled(2)) return;
  o.customDepthMaterial = new T.MeshDepthMaterial();
  o.customDistanceMaterial = new T.MeshDistanceMaterial();
  o.customDepthMaterial.onBeforeCompile = sway;
  o.customDistanceMaterial.onBeforeCompile = sway;
  // The depth pass sees the light's camera. Bind the game's persistent
  // camera position once so its distance fade matches the colour pass.
  o.onBeforeShadow = function (renderer, object, camera) {
    eye.value = camera.position;
    delete this.onBeforeShadow;
  };
}
