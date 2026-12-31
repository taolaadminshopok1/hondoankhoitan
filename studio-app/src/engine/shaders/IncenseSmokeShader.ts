/**
 * Shader: IncenseSmokeShader
 * Role: VFX / GLSL Shader Engineer — Hồn Đoạn Khói Tàn
 * Pipeline: Three.js WebGL2 / Godot 4 Forward+ (spatial_vfx_incense_smoke.gdshader)
 * Budget: Low (4-octave procedural FBM, 0 texture reads, branchless)
 */
import * as THREE from 'three';

const VERTEX_SHADER = /* glsl */ `
  uniform float uTime;
  uniform float uReverseGravity;
  uniform float uCurlStrength;
  varying vec2 vUv;
  varying float vHeight;

  void main() {
    vUv = uv;
    vHeight = uv.y;
    vec3 pos = position;

    // Direction flips from rising (+1) to cursed sinking/curling (-1) in Giờ Dần
    float swayAmp = uCurlStrength * pow(uv.y, 1.15);
    float dirSign = mix(1.0, -1.0, smoothstep(0.35, 0.85, uReverseGravity));
    pos.x += sin(uTime * 1.45 + uv.y * 5.2) * 0.16 * swayAmp * dirSign;
    pos.x += cos(uTime * 2.15 + uv.y * 3.4) * 0.06 * swayAmp;
    pos.z += cos(uTime * 1.25 + uv.y * 4.6) * 0.11 * swayAmp;

    // Subtle downward slump when the Khói Tàn curse bends incense back to floor
    pos.y -= uReverseGravity * uv.y * uv.y * 0.34;
    pos.x += uReverseGravity * sin(uv.y * 3.14159) * 0.22;

    gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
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
    val += amp * valueNoise(p); p *= 2.04; amp *= 0.5;
    val += amp * valueNoise(p); p *= 2.02; amp *= 0.5;
    val += amp * valueNoise(p); p *= 2.03; amp *= 0.5;
    val += amp * valueNoise(p);
    return val;
  }

  void main() {
    float flowDir = mix(-1.0, 1.0, uReverseGravity);
    vec2 warped = vec2(vUv.x * 3.2 - 1.6, vUv.y * 2.4 + uTime * uFlowSpeed * flowDir);
    float curl = fbm(warped + vec2(0.0, uTime * 0.18));
    vec2 p = warped + vec2((curl - 0.5) * 1.15, (curl - 0.5) * 0.35);
    float density = fbm(p);

    float wisp = smoothstep(0.24, 0.78, density);
    float radial = 1.0 - smoothstep(0.05, 0.48, abs(vUv.x - 0.5) + (curl - 0.5) * 0.12);
    float fadeBottom = smoothstep(0.0, 0.14, vHeight);
    float fadeTop = smoothstep(1.0, 0.16, vHeight);

    float alpha = clamp(wisp * radial * fadeBottom * fadeTop * uOpacity, 0.0, 0.88);
    float crimsonMix = uReverseGravity * smoothstep(0.32, 0.85, density) * 0.65;
    crimsonMix += smoothstep(0.26, 0.0, vHeight) * 0.32;
    vec3 col = mix(uSmokeColor, uEmberTint, clamp(crimsonMix, 0.0, 0.85));

    gl_FragColor = vec4(col, alpha);
  }
`;

export interface IncenseSmokeUniforms {
  uTime: { value: number };
  uFlowSpeed: { value: number };
  uReverseGravity: { value: number };
  uCurlStrength: { value: number };
  uOpacity: { value: number };
  uSmokeColor: { value: THREE.Color };
  uEmberTint: { value: THREE.Color };
}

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
      uCurlStrength: { value: overrides?.curlStrength ?? 0.72 },
      uOpacity: { value: overrides?.opacity ?? 0.72 },
      uSmokeColor: { value: new THREE.Color('#D9D2C5') },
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
