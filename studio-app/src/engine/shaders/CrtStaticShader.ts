/**
 * Shader: CrtStaticShader
 * Role: VFX / GLSL Shader Engineer — Hồn Đoạn Khói Tàn
 * Pipeline: Three.js WebGL2 / Godot 4 Forward+ (spatial_prop_crt_static.gdshader)
 * Budget: Low (Analytical barrel warp, scanline, snow noise, crimson curse bleed)
 */
import * as THREE from 'three';

const VERTEX_SHADER = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const FRAGMENT_SHADER = /* glsl */ `
  uniform float uTime;
  uniform float uCurseLevel;
  uniform vec3 uPhosphorColor;
  uniform vec3 uCrimsonColor;
  varying vec2 vUv;

  float hash21(vec2 p) {
    return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453123);
  }

  void main() {
    // Subtle CRT convex screen distortion
    vec2 centered = vUv * 2.0 - 1.0;
    float r2 = dot(centered, centered);
    vec2 uv = centered * (1.0 + 0.08 * r2) * 0.5 + 0.5;

    float inBounds = step(0.0, uv.x) * step(uv.x, 1.0) * step(0.0, uv.y) * step(uv.y, 1.0);

    // Tracking glitch band sweeping vertically
    float barY = fract(uTime * 0.14);
    float barMask = smoothstep(0.11, 0.0, abs(uv.y - barY));
    float tearOffset = (hash21(vec2(floor(uv.y * 80.0), floor(uTime * 18.0))) - 0.5) * barMask * 0.06;
    vec2 sampleUv = vec2(uv.x + tearOffset, uv.y);

    float grain = hash21(floor(sampleUv * vec2(220.0, 140.0)) + floor(uTime * 28.0));
    float scanline = 0.72 + 0.28 * sin(sampleUv.y * 280.0);

    // Hidden eerie doorway silhouette revealed at high curse level
    float doorX = step(0.36, sampleUv.x) * step(sampleUv.x, 0.64);
    float doorY = step(0.12, sampleUv.y) * step(sampleUv.y, 0.88);
    float doorLatch = step(0.56, sampleUv.x) * step(sampleUv.x, 0.63) * step(0.45, sampleUv.y) * step(sampleUv.y, 0.51);
    float silhouette = doorX * doorY * (1.0 - doorLatch * 0.75) * smoothstep(0.35, 0.95, uCurseLevel);

    vec3 baseCol = mix(uPhosphorColor, uCrimsonColor, uCurseLevel * 0.78);
    float lum = grain * 0.65 + barMask * 0.35;
    vec3 col = baseCol * lum * scanline * 1.45;
    col = mix(col, vec3(0.04, 0.01, 0.01), silhouette * 0.65);

    // Vignette edge inside plastic CRT bezel
    float vig = smoothstep(1.35, 0.25, r2);
    gl_FragColor = vec4(col * vig * inBounds, 1.0);
  }
`;

export function createCrtStaticMaterial(curseLevel = 0.25): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    name: 'shader_crt_static',
    uniforms: {
      uTime: { value: 0 },
      uCurseLevel: { value: curseLevel },
      uPhosphorColor: { value: new THREE.Color('#7CA4A0') },
      uCrimsonColor: { value: new THREE.Color('#DC2626') },
    },
    vertexShader: VERTEX_SHADER,
    fragmentShader: FRAGMENT_SHADER,
  });
}

export const CRT_STATIC_GLSL_SNIPPET = FRAGMENT_SHADER.trim();
