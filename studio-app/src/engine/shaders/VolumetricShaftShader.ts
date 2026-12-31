/**
 * VolumetricShaftShader.ts
 * Soft Fresnel-attenuated volumetric light shaft shader for doorway sun/moonbeams,
 * skylight well rain glow, and altar oil lamp cones. Zero hard plane edges.
 */
import * as THREE from 'three';

const VERTEX_SHADER = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vNormalWorld;
  varying vec3 vViewDir;

  void main() {
    vUv = uv;
    vec4 worldPos = modelMatrix * vec4(position, 1.0);
    vNormalWorld = normalize(mat3(modelMatrix) * normal);
    vViewDir = normalize(cameraPosition - worldPos.xyz);
    gl_Position = projectionMatrix * viewMatrix * worldPos;
  }
`;

const FRAGMENT_SHADER = /* glsl */ `
  uniform float uTime;
  uniform float uOpacity;
  uniform vec3 uColor;
  varying vec2 vUv;
  varying vec3 vNormalWorld;
  varying vec3 vViewDir;

  float hash21(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(hash21(i), hash21(i + vec2(1.0, 0.0)), u.x),
      mix(hash21(i + vec2(0.0, 1.0)), hash21(i + vec2(1.0, 1.0)), u.x),
      u.y
    );
  }

  void main() {
    // Soft Fresnel fade hides cone silhouette edges completely
    float ndotv = abs(dot(normalize(vNormalWorld), normalize(vViewDir)));
    float fresnel = pow(ndotv, 1.65);

    // Fade top & bottom smoothly
    float verticalFade = smoothstep(0.0, 0.22, vUv.y) * smoothstep(1.0, 0.14, vUv.y);
    // Subtle drifting dust/mist striations
    float mist = 0.72 + 0.28 * noise(vec2(vUv.x * 5.0, vUv.y * 2.5 - uTime * 0.12));

    float alpha = clamp(fresnel * verticalFade * mist * uOpacity, 0.0, 0.65);
    gl_FragColor = vec4(uColor, alpha);
  }
`;

export function createVolumetricShaftMaterial(color = '#6F92B2', opacity = 0.14): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    name: 'shader_volumetric_shaft',
    uniforms: {
      uTime: { value: 0 },
      uOpacity: { value: opacity },
      uColor: { value: new THREE.Color(color) },
    },
    vertexShader: VERTEX_SHADER,
    fragmentShader: FRAGMENT_SHADER,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
  });
}
