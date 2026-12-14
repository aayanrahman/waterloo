// The packed distance mesh keeps vertex colours but loses material names.
// Project both levels of detail from the same corner so the bays stay put.
function lakeFront(shader) {
  shader.fragmentShader = shader.fragmentShader.replace(
    "#include <normal_fragment_begin>",
    `#include <normal_fragment_begin>
    vec3 piWorld = cameraPosition - (vec4(vViewPosition, 0.) * viewMatrix).xyz;
    vec2 piOffset = piWorld.xz - vec2(833., 1133.54);
    float bay = dot(piOffset, vec2(.899488, .436946));
    float shore = dot(piOffset, vec2(.436946, -.899488));
    float height = piWorld.y;
    vec2 metres = vec2(bay, height);
    vec2 pixel = max(fwidth(metres), vec2(.001));

    // The three projecting office floors end at the titanium return.
    if (bay > -.13 && bay < 52.22 && shore > 28.4 && shore < 30. &&
        height > -4. && height < 8.29) {
      vec2 panel = vec2(3.62, 2.0475);
      vec2 cell = (metres + vec2(.12, 3.99)) / panel;
      cell.x += fract(floor(cell.y) * .618);
      vec2 id = fract(floor(cell) * vec2(.1031, .11369));
      id += dot(id, id.yx + 19.19);
      float seed = fract(id.x * id.y);
      vec2 inset = (.5 - abs(fract(cell) - .5)) * panel;
      vec2 slit = smoothstep(vec2(.31, .81) - .5 * pixel, vec2(.31, .81) + .5 * pixel, inset);
      // Roughly two in five bays are black glass; the rest are anodised panels.
      float glass = step(.58, seed) * slit.x * slit.y;
      // Dark but mirror-like: a cool F0 so the lake-side sky reads in the glass.
      vec3 panelTone = vec3(.075, .085, .1) * (.7 + .75 * seed);
      vec3 glassTone = vec3(.17, .21, .25);
      diffuseColor.rgb = mix(panelTone, glassTone, glass);
      vec2 joint = (1. - smoothstep(vec2(0.), .025 + pixel, inset)) * min(vec2(1.), .05 / pixel);
      diffuseColor.rgb *= 1. - .6 * max(joint.x, joint.y);
      metalnessFactor = mix(.9, .97, glass);
      roughnessFactor = mix(.34 - .14 * seed, .05, glass);

      // Pick out the existing narrow fascia above the recessed ground floor.
      if (height < -3.83) diffuseColor.rgb = vec3(.29, .32, .34);
    } else if (bay < 52.22 && shore > 25. && shore < 31. &&
               height <= -4. && height > -8.16) {
      // Recessed black glass behind the six piers.
      float pier = step(25.8, shore);
      diffuseColor.rgb = mix(vec3(.023, .032, .04), vec3(.049, .054, .06), pier);
      metalnessFactor = mix(.72, .15, pier);
      roughnessFactor = mix(.18, .54, pier);
    }
    #ifdef USE_COLOR
    // The distant pond has no ripple UVs. Keep its two water levels glossy.
    if (shore > 23.8 && abs(height + 8.05) < .02 && abs(dot(normal, viewMatrix[1].xyz)) > .99) {
      diffuseColor.rgb = vec3(.007, .019, .024);
      metalnessFactor = .06;
      roughnessFactor = .075;
    }
    #endif
    `,
  );
}

export function perimeterShell(matte, textures) {
  const shell = matte.clone();
  shell.envMap = textures.glass.envMap;
  shell.envMapIntensity = 2.1;
  shell.onBeforeCompile = lakeFront;
  return shell;
}

export function finishPerimeter(m, name, textures) {
  if (name === "Park • rills") {
    // finishPark already made a private waterSurface with the shared clock.
    m.color.set(0x14252b);
    m.normalScale.setScalar(0.12);
    m.roughness = 0.075;
    m.envMapIntensity = 1.32;
  } else if (name === "Park • fine cast") {
    // The piers share this finish with the plaza coping.
    m.onBeforeCompile = lakeFront;
  } else if (
    name === "Park • graphite" ||
    name === "Park • anthracite" ||
    name.startsWith("Park • thermal ")
  ) {
    const glass = name.startsWith("Park • thermal ");
    m.color.set(glass ? 0x28343d : 0x2a3038);
    m.metalness = glass ? 0.79 : 0.86;
    m.roughness = glass ? 0.14 : 0.24;
    m.envMap = textures.glass.envMap;
    m.envMapIntensity = 2.1;
    m.onBeforeCompile = lakeFront;
  }
}
