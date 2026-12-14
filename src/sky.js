import * as T from "three";
import { sunDirection } from "./daylight.js";

const sun = new T.Vector3(...sunDirection).normalize();
const atmosphere = `
const vec3 SUN_DIR=vec3(${sun.x.toFixed(5)},${sun.y.toFixed(5)},${sun.z.toFixed(5)});
vec3 atmosphere(vec3 d){
 float h=max(d.y,0.);
 float mu=max(dot(d,SUN_DIR),0.);
 vec3 zenith=vec3(.045,.17,.52);
 vec3 horizon=vec3(.57,.735,.94);
 vec3 c=mix(horizon,zenith,5.*h/(1.+4.*h));
 c+=vec3(1.,.8,.465)*(pow(mu,6.)*.34+pow(mu,48.)*.75);
 return mix(c,vec3(.24,.25,.22),smoothstep(0.,.2,-d.y));
}
`;
const skyShader = `
varying vec3 dir;
uniform float disc,muted;
${atmosphere}
float hash(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float noise(vec2 p){
 vec2 i=floor(p),f=fract(p);
 f=f*f*(3.-2.*f);
 return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);
}
float fbm(vec2 p){
 float v=0.,a=.5;
 for(int i=0;i<6;i++){v+=a*noise(p);p=mat2(1.6,1.2,-1.2,1.6)*p;a*=.5;}
 return v;
}
float cover(vec2 p){
 float base=fbm(p*.6+vec2(3.1,7.7));
 return smoothstep(.6,.82,fbm(p)*.62+base*.58);
}
void main(){
 vec3 d=normalize(dir);
 vec3 c=atmosphere(d);
 float mu=dot(d,SUN_DIR);
 if(d.y>0.){
  vec2 p=d.xz/(d.y+.09)*1.35;
  float cloud=cover(p)*smoothstep(.015,.2,d.y);
  float lit=cover(p+SUN_DIR.xz*.09);
  float bright=exp(-max(lit-cloud*.4,0.)*2.2);
  vec3 tone=mix(vec3(.46,.52,.62),vec3(1.5,1.42,1.3),bright);
  tone+=vec3(1.,.78,.55)*pow(max(mu,0.),12.)*.9*(1.-cloud);
  c=mix(c,tone,cloud*.92);
 }
 c+=disc*vec3(1.,.86,.66)*(smoothstep(.99955,.9998,mu)*42.+pow(max(mu,0.),900.)*3.);
 gl_FragColor=vec4(mix(c,vec3(dot(c,vec3(.2126,.7152,.0722))),muted),1.);
}`;

export function installAtmosphere() {
  const C = T.ShaderChunk;
  C.fog_pars_vertex = `
#ifdef USE_FOG
 varying vec3 vFogWorld;
#endif
`;
  C.fog_vertex = `
#ifdef USE_FOG
 vFogWorld=(vec4(mvPosition.xyz,0.)*viewMatrix).xyz;
#endif
`;
  C.fog_pars_fragment = `
#ifdef USE_FOG
 uniform vec3 fogColor;
 varying vec3 vFogWorld;
 uniform float fogDensity;
 ${atmosphere}
#endif
`;
  // Three normally fogs after output conversion. Mix in linear light
  // before the direct mobile grade or the desktop HDR pass.
  C.fog_fragment = "";
  C.tonemapping_fragment = `
#ifdef USE_FOG
 float fogDistance=length(vFogWorld);
 // Ground haze still starts at 70 m. A high camera, including the
 // jetpack ceiling, pushes that start out so the lake and far shore stay.
 float hazeStart=mix(70.,280.,smoothstep(8.,48.,cameraPosition.y));
 if(fogDensity>0. && fogDistance>hazeStart){
  // Sample the air halfway to the surface. Hide the cut at every height.
  float height=cameraPosition.y+.5*vFogWorld.y;
  float haze=(fogDistance-hazeStart)*fogDensity;
  float fogFactor=haze*haze*clamp(1.-height*.02,.5,1.15);
  fogFactor=mix(fogFactor,1.,smoothstep(315.,416.,fogDistance));
  // Look along the horizon so distant ground fades to bright haze, not soil.
  vec3 fogDir=vFogWorld/fogDistance;
  vec3 fogSky=atmosphere(normalize(vec3(fogDir.x,max(fogDir.y,0.)*.35,fogDir.z)));
  gl_FragColor.rgb=mix(gl_FragColor.rgb,fogColor*fogSky,fogFactor);
 }
#endif
${C.tonemapping_fragment}`;
  C.lights_fragment_begin = C.lights_fragment_begin.replace(
    `directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowIntensity, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;`,
    `#if NUM_DIR_LIGHT_SHADOWS == 2 && UNROLLED_LOOP_INDEX == 0
		if ( directLight.visible && receiveShadow ) {
			vec2 nearEdge = min( vDirectionalShadowCoord[ 0 ].xy, 1.0 - vDirectionalShadowCoord[ 0 ].xy );
			float nearWeight = smoothstep( 0.0, 0.07, min( nearEdge.x, nearEdge.y ) );
			float nearShadow = nearWeight > 0.0 ? getShadow( directionalShadowMap[ 0 ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowIntensity, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ 0 ] ) : 1.0;
			float farShadow = nearWeight < 1.0 ? getShadow( directionalShadowMap[ 1 ], directionalLightShadows[ 1 ].shadowMapSize, directionalLightShadows[ 1 ].shadowIntensity, directionalLightShadows[ 1 ].shadowBias, directionalLightShadows[ 1 ].shadowRadius, vDirectionalShadowCoord[ 1 ] ) : 1.0;
			directLight.color *= mix( farShadow, nearShadow, nearWeight );
		}
		#else
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowIntensity, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
		#endif`,
  );
}

export function skyMaps(renderer, mobile) {
  const hdr = renderer.extensions.has("EXT_color_buffer_float");
  const material = new T.ShaderMaterial({
    uniforms: { disc: { value: 1 }, muted: { value: 0 } },
    vertexShader: `varying vec3 dir;
void main(){dir=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader: skyShader,
    side: T.BackSide,
    depthWrite: false,
    toneMapped: false,
  });
  const scene = new T.Scene();
  scene.add(new T.Mesh(new T.BoxGeometry(10, 10, 10), material));
  const target = new T.WebGLCubeRenderTarget(mobile ? 384 : 768, {
    type: hdr ? T.HalfFloatType : T.UnsignedByteType,
    generateMipmaps: true,
    minFilter: T.LinearMipmapLinearFilter,
  });
  new T.CubeCamera(0.1, 100, target).update(renderer, scene);
  material.uniforms.disc.value = 0;
  material.uniforms.muted.value = 0.45;
  const pmrem = new T.PMREMGenerator(renderer);
  const environment = pmrem.fromScene(scene, 0, 0.1, 100, { size: 128 });
  pmrem.dispose();
  material.dispose();
  scene.children[0].geometry.dispose();
  return { background: target.texture, environment: environment.texture };
}
