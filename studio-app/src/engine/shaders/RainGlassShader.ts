/**
 * RainGlassShader.ts (v2.0)
 * Multi-layer rain droplets with simulated refraction streaks illuminated by
 * exterior amber oil glow & crimson curse highlights.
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
  uniform float uRedBleed;
  uniform vec3 uGlassTint;
  uniform vec3 uReflectionAmber;
  uniform vec3 uReflectionCrimson;
  varying vec2 vUv;

  float hash21(vec2 p) {
    p = fract(p * vec2(123.34, 456.21));
    p += dot(p, p + 45.32);
    return fract(p.x * p.y);
  }

  vec2 rainLayer(vec2 uv, float t) {
    vec2 aspect = vec2(7.0, 2.2);
    vec2 st = uv * aspect;
    st.y += t * 0.28;
    vec2 gv = fract(st) - 0.5;
    vec2 id = floor(st);
    float seed = hash21(id);
    float localT = t * 0.68 + seed * 6.2831;
    float y = -sin(localT + sin(localT + sin(localT) * 0.45)) * 0.42;
    float x = (seed - 0.5) * 0.72 + sin(st.y * 9.0 + seed * 12.0) * 0.04;
    vec2 dropPos = vec2(x, y);
    float d = length((gv - dropPos) * vec2(1.0, 0.34));
    float drop = smoothstep(0.088, 0.014, d);

    float trailDist = abs(gv.x - x);
    float above = smoothstep(dropPos.y - 0.02, dropPos.y + 0.03, gv.y);
    float trailFade = smoothstep(0.5, dropPos.y, gv.y);
    float trail = smoothstep(0.036, 0.004, trailDist) * above * trailFade * 0.62;
    float refractOffset = (gv.x - x) * (drop + trail) * 2.5;
    return vec2(drop + trail, refractOffset);
  }

  void main() {
    float t = uTime * (0.55 + uRainIntensity * 0.78);
    vec2 r1 = rainLayer(vUv, t);
    vec2 r2 = rainLayer(vUv * 1.48 + vec2(0.37, 0.19), t * 1.28);
    float streaks = clamp((r1.x + r2.x * 0.72) * uRainIntensity, 0.0, 1.0);
    float refr = r1.y + r2.y * 0.6;

    // Condensation & edge grime
    float frost = smoothstep(0.0, 0.44, abs(vUv.x - 0.5)) * 0.24 + smoothstep(0.28, 0.0, vUv.y) * 0.32;
    float diagLight = smoothstep(0.85, 0.08, abs((vUv.x + refr + vUv.y) - 0.92)) * 0.2;

    vec3 extLight = mix(uReflectionAmber, uReflectionCrimson, uRedBleed);
    vec3 col = mix(uGlassTint, extLight, streaks * 0.72 + diagLight * 0.45);
    col += vec3(0.45, 0.60, 0.74) * (diagLight + max(0.0, refr) * 0.4);
    float alpha = clamp(0.28 + streaks * 0.54 + frost * 0.36, 0.22, 0.90);
    gl_FragColor = vec4(col, alpha);
  }
`;

export function createRainGlassMaterial(intensity = 0.85): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    name: 'shader_rain_glass',
    uniforms: {
      uTime: { value: 0 },
      uRainIntensity: { value: intensity },
      uRedBleed: { value: 0.15 },
      uGlassTint: { value: new THREE.Color('#243344') },
      uReflectionAmber: { value: new THREE.Color('#E0821B') },
      uReflectionCrimson: { value: new THREE.Color('#DC2626') },
    },
    vertexShader: VERTEX_SHADER,
    fragmentShader: FRAGMENT_SHADER,
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
}

export const RAIN_GLASS_GLSL_SNIPPET = FRAGMENT_SHADER.trim();
