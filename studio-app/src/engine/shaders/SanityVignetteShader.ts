/**
 * Shader: SanityVignetteShader
 * Role: VFX / GLSL Shader Engineer — Hồn Đoạn Khói Tàn
 * Pipeline: Three.js WebGL2 / Godot 4 CanvasItem (canvas_post_sanity_vignette.gdshader)
 * Budget: Low (Analytical radial vignette, grain, heartbeat crimson edge pulse)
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
  uniform float uSanityLoss;
  uniform float uBpm;
  uniform vec3 uEdgeColor;
  varying vec2 vUv;

  float hash21(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }

  void main() {
    vec2 centered = (vUv - 0.5) * 2.0;
    float dist = length(centered * vec2(1.0, 0.92));

    float hz = max(uBpm, 1.0) / 60.0;
    float beatPhase = fract(uTime * hz);
    float beat = exp(-beatPhase * 12.0) + 0.55 * exp(-pow((beatPhase - 0.18) * 14.0, 2.0));
    float pulse = mix(0.0, beat, clamp(uBpm / 60.0, 0.0, 1.0));

    float vignette = smoothstep(0.32, 1.25 - uSanityLoss * 0.25 - pulse * 0.08, dist);
    float grain = (hash21(floor(vUv * 420.0) + uTime * 24.0) - 0.5) * (0.12 + uSanityLoss * 0.16);
    float veinWave = sin(vUv.y * 28.0 + uTime * 2.2) * sin(vUv.x * 22.0 - uTime * 1.4);
    float bleed = smoothstep(0.55, 1.32, dist) * uSanityLoss * (0.65 + 0.35 * pulse) * (0.8 + 0.2 * veinWave);

    vec3 dark = vec3(0.02, 0.015, 0.02);
    vec3 col = mix(dark, uEdgeColor, clamp(bleed * 0.85, 0.0, 0.9));
    col += grain;

    float alpha = clamp(vignette * (0.38 + uSanityLoss * 0.52) + abs(grain) * 0.35, 0.0, 0.92);
    gl_FragColor = vec4(col, alpha);
  }
`;

export function createSanityVignetteMaterial(sanityLoss = 0.45): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    name: 'shader_sanity_vignette',
    uniforms: {
      uTime: { value: 0 },
      uSanityLoss: { value: sanityLoss },
      uBpm: { value: 72 },
      uEdgeColor: { value: new THREE.Color('#991B1B') },
    },
    vertexShader: VERTEX_SHADER,
    fragmentShader: FRAGMENT_SHADER,
    transparent: true,
    depthWrite: false,
  });
}

export const SANITY_VIGNETTE_GLSL_SNIPPET = FRAGMENT_SHADER.trim();
