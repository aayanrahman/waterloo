import { mobileGraphics } from "./render-budget.js";

export const creekTime = { value: 0 };
// World x, z and reach; zero reach leaves other water undisturbed.
export const fountainAt = { value: new Float32Array(6) };

// A streamed building may arrive after bounce() has wrapped the creek.
// Reuse the ripple effect alone so lighting is applied once per material.
export function waterSurface(source) {
  const surface = source.clone();
  surface.onBeforeCompile = ripples;
  return surface;
}

export function ripples(shader) {
  shader.uniforms.creekTime = creekTime;
  shader.uniforms.fountainAt = fountainAt;
  shader.fragmentShader =
    (mobileGraphics ? "#define WATER_MOBILE\n" : "") +
    `uniform float creekTime;
    uniform vec3 fountainAt[2];
    vec2 fountainRing(vec2 point,vec3 centre) {
      if(centre.z<=0.)return vec2(0.);
      vec2 delta=point-centre.xy;
      float radius=length(delta);
      float halo=1.-smoothstep(centre.z*.3,centre.z,radius);
      float fade=1.-smoothstep(.08,.35,fwidth(radius));
      return delta/max(radius,.1)*sin(radius*7.-creekTime*3.)*.045*halo*fade;
    }
    ` +
    shader.fragmentShader
      .replace(
        "#include <normal_fragment_maps>",
        `
    float waterDistance=length(vViewPosition);
    float waterFade=1.-smoothstep(80.,280.,waterDistance);
    #ifdef USE_NORMALMAP_TANGENTSPACE
      vec2 wind=vec2(-.009,.017)*creekTime;
      float footprint=max(length(dFdx(vNormalMapUv)),length(dFdy(vNormalMapUv)));
      vec2 swell=texture2D(normalMap,vNormalMapUv.yx*.36-wind*.57).yx-.5;
      vec2 slope=.34*swell*(1.-smoothstep(.08,.3,footprint));
      #ifndef WATER_MOBILE
        vec2 chop=texture2D(normalMap,vNormalMapUv+wind).xy-.5;
        vec2 fine=texture2D(normalMap,vNormalMapUv*2.17-wind.yx*.73).xy-.5;
        slope+=.28*chop*(1.-smoothstep(25.,120.,waterDistance))
          *(1.-smoothstep(.03,.12,footprint));
        slope+=.12*fine*(1.-smoothstep(12.,55.,waterDistance))
          *(1.-smoothstep(.015,.06,footprint));
      #endif
      normal=normalize(tbn*vec3(slope*normalScale*waterFade,1.));
    #else
      #include <normal_fragment_maps>
    #endif
    vec3 waterPoint=cameraPosition-(vec4(vViewPosition,0.)*viewMatrix).xyz;
    vec2 rings=fountainRing(waterPoint.xz,fountainAt[0])
      +fountainRing(waterPoint.xz,fountainAt[1]);
    normal=normalize(normal+mat3(viewMatrix)*vec3(rings.x,0.,rings.y)*waterFade);
    vec3 waterView=isOrthographic?vec3(0.,0.,1.):normalize(vViewPosition);
    float waterFacing=clamp(dot(normal,waterView),0.,1.);
    float waterFresnel=.02+.98*pow(1.-waterFacing,5.);
    diffuseColor.rgb*=mix(vec3(1.),vec3(.8,1.3,.75),.35*waterFacing*waterFacing);
    diffuseColor.rgb*=1.-.35*waterFresnel;
  `,
      )
      .replace(
        "#include <lights_fragment_maps>",
        `#include <lights_fragment_maps>
    #if defined(USE_ENVMAP) && defined(RE_IndirectSpecular)
      radiance*=mix(.72,1.6,waterFresnel);
      radiance+=vec3(.08,.14,.2)*(.25+.75*waterFresnel)*envMapIntensity;
    #endif
  `,
      );
}
