/**
 * Shader: FlameFlickerShader
 * Role: VFX / GLSL Shader Engineer — Hồn Đoạn Khói Tàn
 * Pipeline: Three.js WebGL2 / Godot 4 Forward+ (spatial_vfx_flame_flicker.gdshader)
 * Budget: Ultra-Low (analytical teardrop shape, vertex draft sway, additive glow)
 */
import * as THREE from 'three';

const VERTEX_SHADER = /* glsl */ `
  uniform float uTime;
  uniform float uDraftStrength;
  varying vec2 vUv;

  void main() {
    vUv = uv;
    vec3 pos = position;
    float tipWeight = pow(uv.y, 1.45);
    float swayX = sin(uTime * 7.4 + uv.y * 5.0) * 0.65 + cos(uTime * 13.1) * 0.35;
    float swayZ = cos(uTime * 6.2 + uv.y * 4.2) * 0.55;
    pos.x += swayX * uDraftStrength * 0.045 * tipWeight;
    pos.z += swayZ * uDraftStrength * 0.03 * tipWeight;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
  }
`;

const FRAGMENT_SHADER = /* glsl */ `
  uniform float uTime;
  uniform float uIntensity;
  uniform vec3 uCoreColor;
  uniform vec3 uMidColor;
  uniform vec3 uTipColor;
  varying vec2 vUv;

  void main() {
    float y = vUv.y;
    float pinch = sin(clamp(y, 0.0, 1.0) * 3.1415926);
    float width = pow(pinch, 0.72) * (1.0 - y * 0.45) * 0.48;
    float dx = abs(vUv.x - 0.5);
    float body = 1.0 - smoothstep(width * 0.35, max(width, 0.01), dx);
    float core = 1.0 - smoothstep(0.0, max(width * 0.42, 0.01), dx) * (1.0 - smoothstep(0.0, 0.38, y));

    float flicker = 0.86 + 0.14 * sin(uTime * 17.3) * cos(uTime * 9.7);
    vec3 col = mix(uMidColor, uTipColor, smoothstep(0.32, 0.92, y));
    col = mix(uCoreColor, col, smoothstep(0.08, 0.42, y));
    col *= (1.45 + core * 1.15) * flicker * uIntensity;

    float alpha = clamp(body * smoothstep(0.0, 0.12, y) * smoothstep(1.0, 0.72, y), 0.0, 1.0);
    gl_FragColor = vec4(col, alpha);
  }
`;

export function createFlameFlickerMaterial(draftStrength = 0.35): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    name: 'shader_flame_flicker',
    uniforms: {
      uTime: { value: 0 },
      uDraftStrength: { value: draftStrength },
      uIntensity: { value: 1.45 },
      uCoreColor: { value: new THREE.Color('#5AA2FF') },
      uMidColor: { value: new THREE.Color('#FDE68A') },
      uTipColor: { value: new THREE.Color('#EA580C') },
    },
    vertexShader: VERTEX_SHADER,
    fragmentShader: FRAGMENT_SHADER,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
  });
}

export const FLAME_FLICKER_GLSL_SNIPPET = FRAGMENT_SHADER.trim();
