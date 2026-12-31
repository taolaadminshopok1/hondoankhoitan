/**
 * Shader: SpiritDissolveShader
 * Role: VFX / GLSL Shader Engineer — Hồn Đoạn Khói Tàn
 * Pipeline: Three.js WebGL2 / Godot 4 Forward+ (spatial_char_spirit_dissolve.gdshader)
 * Budget: Medium (3D Value Noise + Fresnel spectral rim + crimson ash burn edge)
 */
import * as THREE from 'three';

const VERTEX_SHADER = /* glsl */ `
  uniform float uTime;
  uniform float uDissolve;
  varying vec3 vWorldPos;
  varying vec3 vWorldNormal;
  varying vec2 vUv;

  void main() {
    vUv = uv;
    vec3 pos = position;
    // Subtle spectral breathing & robe ripple
    float ripple = sin(uTime * 1.9 + position.y * 4.5 + position.x * 2.5) * 0.018;
    pos.x += ripple * (0.4 + uv.y * 0.6);
    pos.z += cos(uTime * 1.3 + position.y * 3.8) * 0.015;
    pos.y += sin(uTime * 0.9) * 0.025 * (1.0 - uDissolve * 0.4);

    vec4 world = modelMatrix * vec4(pos, 1.0);
    vWorldPos = world.xyz;
    vWorldNormal = normalize(mat3(modelMatrix) * normal);
    gl_Position = projectionMatrix * viewMatrix * world;
  }
`;

const FRAGMENT_SHADER = /* glsl */ `
  uniform float uTime;
  uniform float uDissolve;
  uniform float uEdgeWidth;
  uniform vec3 uBaseAshColor;
  uniform vec3 uBurnEdgeColor;
  uniform vec3 uRimColor;
  varying vec3 vWorldPos;
  varying vec3 vWorldNormal;
  varying vec2 vUv;

  float hash31(vec3 p) {
    return fract(sin(dot(p, vec3(127.1, 311.7, 74.7))) * 43758.5453123);
  }

  float noise3(vec3 p) {
    vec3 i = floor(p);
    vec3 f = fract(p);
    vec3 u = f * f * (3.0 - 2.0 * f);
    float n000 = hash31(i + vec3(0.0, 0.0, 0.0));
    float n100 = hash31(i + vec3(1.0, 0.0, 0.0));
    float n010 = hash31(i + vec3(0.0, 1.0, 0.0));
    float n110 = hash31(i + vec3(1.0, 1.0, 0.0));
    float n001 = hash31(i + vec3(0.0, 0.0, 1.0));
    float n101 = hash31(i + vec3(1.0, 0.0, 1.0));
    float n011 = hash31(i + vec3(0.0, 1.0, 1.0));
    float n111 = hash31(i + vec3(1.0, 1.0, 1.0));
    float nx00 = mix(n000, n100, u.x);
    float nx10 = mix(n010, n110, u.x);
    float nx01 = mix(n001, n101, u.x);
    float nx11 = mix(n011, n111, u.x);
    return mix(mix(nx00, nx10, u.y), mix(nx01, nx11, u.y), u.z);
  }

  void main() {
    float n1 = noise3(vWorldPos * 4.5 + vec3(0.0, -uTime * 0.45, 0.0));
    float n2 = noise3(vWorldPos * 10.5 + vec3(0.0, -uTime * 0.9, 1.7));
    float noiseVal = n1 * 0.65 + n2 * 0.35;

    float verticalBias = smoothstep(0.0, 1.0, vUv.y) * 0.25;
    float field = noiseVal * 0.82 + verticalBias;

    if (field < uDissolve) {
      discard;
    }

    float edgeMask = 1.0 - smoothstep(uDissolve, uDissolve + uEdgeWidth, field);
    vec3 viewDir = normalize(cameraPosition - vWorldPos);
    float fresnel = pow(1.0 - clamp(abs(dot(normalize(vWorldNormal), viewDir)), 0.0, 1.0), 2.5);

    vec3 cracks = uBurnEdgeColor * smoothstep(0.68, 0.86, n2) * (1.0 - uDissolve * 0.5) * 0.85;
    vec3 color = uBaseAshColor * (0.55 + 0.45 * vUv.y)
      + uBurnEdgeColor * edgeMask * 3.1
      + uRimColor * fresnel * 0.95
      + cracks;

    float alpha = clamp(smoothstep(uDissolve, uDissolve + 0.04, field), 0.0, 1.0);
    gl_FragColor = vec4(color, alpha * 0.95);
  }
`;

export function createSpiritDissolveMaterial(dissolve = 0.28): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    name: 'shader_spirit_dissolve',
    uniforms: {
      uTime: { value: 0 },
      uDissolve: { value: dissolve },
      uEdgeWidth: { value: 0.095 },
      uBaseAshColor: { value: new THREE.Color('#181417') },
      uBurnEdgeColor: { value: new THREE.Color('#EF2323') },
      uRimColor: { value: new THREE.Color('#5A6E82') },
    },
    vertexShader: VERTEX_SHADER,
    fragmentShader: FRAGMENT_SHADER,
    transparent: true,
    side: THREE.DoubleSide,
  });
}

export const SPIRIT_DISSOLVE_GLSL_SNIPPET = FRAGMENT_SHADER.trim();
