/**
 * IncenseSmokeShader.ts (v2.0)
 * Multi-layered soft FBM volumetric curling smoke with Fresnel edge fading so planes never show hard seams.
 * Supports reverse-gravity cursed Giờ Dần mode where smoke curls downward tinted crimson.
 */
import * as THREE from 'three';

const VERTEX_SHADER = /* glsl */ `
  uniform float uTime;
  uniform float uReverseGravity;
  uniform float uCurlStrength;
  varying vec2 vUv;
  varying float vHeight;
  varying vec3 vNormalWorld;
  varying vec3 vViewDir;

  void main() {
    vUv = uv;
    vHeight = uv.y;
    vec3 pos = position;

    float swayAmp = uCurlStrength * pow(uv.y, 1.12);
    float dirSign = mix(1.0, -1.0, smoothstep(0.35, 0.85, uReverseGravity));
    pos.x += sin(uTime * 1.38 + uv.y * 5.4) * 0.17 * swayAmp * dirSign;
    pos.x += cos(uTime * 2.05 + uv.y * 3.1) * 0.065 * swayAmp;
    pos.z += cos(uTime * 1.18 + uv.y * 4.8) * 0.12 * swayAmp;

    // Bend smoke back down toward damp floor under the Khói Tàn curse
    pos.y -= uReverseGravity * uv.y * uv.y * 0.36;
    pos.x += uReverseGravity * sin(uv.y * 3.14159) * 0.24;

    vec4 worldPos = modelMatrix * vec4(pos, 1.0);
    vNormalWorld = normalize(mat3(modelMatrix) * normal);
    vViewDir = normalize(cameraPosition - worldPos.xyz);

    gl_Position = projectionMatrix * viewMatrix * worldPos;
  }
`;

const FRAGMENT_SHADER = /* glsl */ `
  uniform float uTime;
  uniform float uFlowSpeed;
  uniform float uReverseGravity;
  uniform float uOpacity;
  uniform vec3 uSmokeColor;
  uniform vec3 uEmberTint;
  varying vec2 vUv;
  varying float vHeight;
  varying vec3 vNormalWorld;
  varying vec3 vViewDir;

  float hash21(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }

  float valueNoise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    float a = hash21(i);
    float b = hash21(i + vec2(1.0, 0.0));
    float c = hash21(i + vec2(0.0, 1.0));
    float d = hash21(i + vec2(1.0, 1.0));
    return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
  }

  float fbm(vec2 p) {
    float val = 0.0;
    float amp = 0.5;
    val += amp * valueNoise(p); p *= 2.03; amp *= 0.5;
    val += amp * valueNoise(p); p *= 2.04; amp *= 0.5;
    val += amp * valueNoise(p); p *= 2.02; amp *= 0.5;
    val += amp * valueNoise(p);
    return val;
  }

  void main() {
    // Fresnel viewing-angle fade prevents exposed flat card silhouettes when orbiting
    float facing = pow(abs(dot(normalize(vNormalWorld), normalize(vViewDir))), 1.15);

    float flowDir = mix(-1.0, 1.0, uReverseGravity);
    vec2 warpedA = vec2(vUv.x * 3.0 - 1.5, vUv.y * 2.2 + uTime * uFlowSpeed * flowDir);
    float curlA = fbm(warpedA + vec2(0.0, uTime * 0.16));
    vec2 pA = warpedA + vec2((curlA - 0.5) * 1.25, (curlA - 0.5) * 0.42);
    float layerA = fbm(pA);

    vec2 warpedB = vec2(vUv.x * 4.4 - 2.2, vUv.y * 3.1 + uTime * uFlowSpeed * 1.32 * flowDir);
    float layerB = fbm(warpedB + vec2(0.65, -curlA * 0.85));

    float density = layerA * 0.64 + layerB * 0.36;
    float wisp = smoothstep(0.26, 0.82, density);
    float radial = 1.0 - smoothstep(0.04, 0.46, abs(vUv.x - 0.5) + (curlA - 0.5) * 0.11);
    float fadeBottom = smoothstep(0.0, 0.16, vHeight);
    float fadeTop = smoothstep(1.0, 0.18, vHeight);

    float alpha = clamp(wisp * radial * fadeBottom * fadeTop * mix(0.25, 1.0, facing) * uOpacity, 0.0, 0.88);
    float crimsonMix = uReverseGravity * smoothstep(0.30, 0.82, density) * 0.68;
    crimsonMix += smoothstep(0.24, 0.0, vHeight) * 0.36;
    vec3 col = mix(uSmokeColor, uEmberTint, clamp(crimsonMix, 0.0, 0.88));

    gl_FragColor = vec4(col, alpha);
  }
`;

export function createIncenseSmokeMaterial(overrides?: Partial<{
  flowSpeed: number;
  reverseGravity: number;
  curlStrength: number;
  opacity: number;
}>): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    name: 'shader_incense_smoke',
    uniforms: {
      uTime: { value: 0 },
      uFlowSpeed: { value: overrides?.flowSpeed ?? 0.62 },
      uReverseGravity: { value: overrides?.reverseGravity ?? 0.0 },
      uCurlStrength: { value: overrides?.curlStrength ?? 0.78 },
      uOpacity: { value: overrides?.opacity ?? 0.78 },
      uSmokeColor: { value: new THREE.Color('#DDD6C8') },
      uEmberTint: { value: new THREE.Color('#DC2626') },
    },
    vertexShader: VERTEX_SHADER,
    fragmentShader: FRAGMENT_SHADER,
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    blending: THREE.NormalBlending,
  });
}

export const INCENSE_SMOKE_GLSL_SNIPPET = FRAGMENT_SHADER.trim();
