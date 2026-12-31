/**
 * Shader: RainGlassShader
 * Role: VFX / GLSL Shader Engineer — Hồn Đoạn Khói Tàn
 * Pipeline: Three.js WebGL2 / Godot 4 Forward+ (spatial_env_rain_glass.gdshader)
 * Budget: Low-Medium (Procedural rain streaks & condensation, 0 extra textures)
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
  uniform float uRainIntensity;
  uniform vec3 uGlassTint;
  uniform vec3 uReflectionAmber;
  varying vec2 vUv;

  float hash21(vec2 p) {
    p = fract(p * vec2(123.34, 456.21));
    p += dot(p, p + 45.32);
    return fract(p.x * p.y);
  }

  float rainLayer(vec2 uv, float t) {
    vec2 aspect = vec2(6.0, 2.0);
    vec2 st = uv * aspect;
    st.y += t * 0.25;
    vec2 gv = fract(st) - 0.5;
    vec2 id = floor(st);
    float seed = hash21(id);
    float localT = t * 0.65 + seed * 6.2831;
    float y = -sin(localT + sin(localT + sin(localT) * 0.45)) * 0.42;
    float x = (seed - 0.5) * 0.72 + sin(st.y * 8.0 + seed * 12.0) * 0.04;
    vec2 dropPos = vec2(x, y);
    float d = length((gv - dropPos) * vec2(1.0, 0.34));
    float drop = smoothstep(0.085, 0.015, d);

    float trailDist = abs(gv.x - x);
    float above = smoothstep(dropPos.y - 0.02, dropPos.y + 0.03, gv.y);
    float trailFade = smoothstep(0.5, dropPos.y, gv.y);
    float trail = smoothstep(0.035, 0.004, trailDist) * above * trailFade * 0.55;
    return drop + trail;
  }

  void main() {
    float t = uTime * (0.55 + uRainIntensity * 0.75);
    float l1 = rainLayer(vUv, t);
    float l2 = rainLayer(vUv * 1.45 + vec2(0.37, 0.19), t * 1.25);
    float streaks = clamp((l1 + l2 * 0.72) * uRainIntensity, 0.0, 1.0);

    float frost = smoothstep(0.0, 0.4, abs(vUv.x - 0.5)) * 0.2 + smoothstep(0.25, 0.0, vUv.y) * 0.28;
    float diagLight = smoothstep(0.85, 0.1, abs((vUv.x + vUv.y) - 0.95)) * 0.14;

    vec3 col = mix(uGlassTint, uReflectionAmber, streaks * 0.65 + diagLight * 0.5);
    col += vec3(0.42, 0.56, 0.68) * diagLight;
    float alpha = clamp(0.26 + streaks * 0.52 + frost * 0.4, 0.22, 0.88);
    gl_FragColor = vec4(col, alpha);
  }
`;

export function createRainGlassMaterial(intensity = 0.85): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    name: 'shader_rain_glass',
    uniforms: {
      uTime: { value: 0 },
      uRainIntensity: { value: intensity },
      uGlassTint: { value: new THREE.Color('#273545') },
      uReflectionAmber: { value: new THREE.Color('#D97706') },
    },
    vertexShader: VERTEX_SHADER,
    fragmentShader: FRAGMENT_SHADER,
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
}

export const RAIN_GLASS_GLSL_SNIPPET = FRAGMENT_SHADER.trim();
