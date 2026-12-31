import { INCENSE_SMOKE_GLSL_SNIPPET } from './IncenseSmokeShader';
import { SPIRIT_DISSOLVE_GLSL_SNIPPET } from './SpiritDissolveShader';
import { RAIN_GLASS_GLSL_SNIPPET } from './RainGlassShader';
import { FLAME_FLICKER_GLSL_SNIPPET } from './FlameFlickerShader';
import { CRT_STATIC_GLSL_SNIPPET } from './CrtStaticShader';
import { SANITY_VIGNETTE_GLSL_SNIPPET } from './SanityVignetteShader';

export type ShaderLabId =
  | 'incense_smoke'
  | 'spirit_dissolve'
  | 'rain_glass'
  | 'flame_flicker'
  | 'crt_static'
  | 'sanity_vignette';

export interface ShaderCatalogEntry {
  id: ShaderLabId;
  code: string;
  nameVi: string;
  godotFile: string;
  budget: string;
  description: string;
  glslCode: string;
  godotCode: string;
}

export const SHADER_CATALOG: ShaderCatalogEntry[] = [
  {
    id: 'incense_smoke',
    code: 'SHD-01',
    nameVi: 'Khói Nhang Cuộn Ngược',
    godotFile: 'spatial_vfx_incense_smoke.gdshader',
    budget: 'Low · 4-Octave FBM',
    description: 'Khói trầm uốn cong theo curl-offset và FBM. Khi kéo thanh Giờ Dần, khói nhuộm đỏ crimson và cuộn ngược xuống sàn nhà.',
    glslCode: INCENSE_SMOKE_GLSL_SNIPPET,
    godotCode: `shader_type spatial;
render_mode blend_mix, depth_draw_never, cull_disabled, unshaded;

uniform vec3 smoke_color : source_color = vec3(0.85, 0.82, 0.77);
uniform vec3 ember_tint : source_color = vec3(0.86, 0.15, 0.15);
uniform float flow_speed : hint_range(0.1, 2.5) = 0.62;
uniform float reverse_gravity : hint_range(0.0, 1.0) = 0.0;

void vertex() {
    float dir = mix(1.0, -1.0, smoothstep(0.35, 0.85, reverse_gravity));
    VERTEX.x += sin(TIME * 1.45 + UV.y * 5.2) * 0.16 * UV.y * dir;
    VERTEX.y -= reverse_gravity * UV.y * UV.y * 0.34;
}

void fragment() {
    // Replace noise() with your project FastNoiseLite helper or NoiseTexture2D
    float flow_dir = mix(-1.0, 1.0, reverse_gravity);
    float fade = smoothstep(0.0, 0.14, UV.y) * smoothstep(1.0, 0.18, UV.y);
    float radial = 1.0 - smoothstep(0.05, 0.48, abs(UV.x - 0.5));
    ALBEDO = mix(smoke_color, ember_tint, reverse_gravity * 0.62);
    ALPHA = clamp(radial * fade * 0.72, 0.0, 0.88);
}`,
  },
  {
    id: 'spirit_dissolve',
    code: 'SHD-02',
    nameVi: 'Tan Rã Vong Khói Tàn',
    godotFile: 'spatial_char_spirit_dissolve.gdshader',
    budget: 'Medium · 3D Value Noise',
    description: 'Thực thể Vong Khói Tàn rã dần thành tro đen có viền cháy đỏ crimson và viền Fresnel xanh tro lạnh lẽo.',
    glslCode: SPIRIT_DISSOLVE_GLSL_SNIPPET,
    godotCode: `shader_type spatial;
render_mode cull_disabled, depth_draw_opaque;

uniform float dissolve_amount : hint_range(0.0, 1.0) = 0.28;
uniform float edge_width : hint_range(0.01, 0.25) = 0.095;
uniform vec3 base_ash : source_color = vec3(0.09, 0.08, 0.09);
uniform vec3 burn_edge : source_color = vec3(0.94, 0.14, 0.14);

void fragment() {
    float n = fract(sin(dot(VERTEX * 12.0 + TIME * 0.4, vec3(127.1, 311.7, 74.7))) * 43758.5);
    float field = n * 0.72 + UV.y * 0.28;
    if (field < dissolve_amount) discard;
    float edge = 1.0 - smoothstep(dissolve_amount, dissolve_amount + edge_width, field);
    float fresnel = pow(1.0 - clamp(dot(NORMAL, VIEW), 0.0, 1.0), 2.5);
    ALBEDO = base_ash;
    EMISSION = burn_edge * (edge * 3.1 + fresnel * 0.55);
    ROUGHNESS = 0.92;
}`,
  },
  {
    id: 'rain_glass',
    code: 'SHD-03',
    nameVi: 'Kính Cửa Sổ Mưa Trượt',
    godotFile: 'spatial_env_rain_glass.gdshader',
    budget: 'Low-Med · 0 Extra Textures',
    description: 'Giọt nước mưa trượt theo hai lớp tốc độ trên kính gỗ cũ, phản chiếu ánh vàng hổ phách từ đèn dầu trong gian giữa.',
    glslCode: RAIN_GLASS_GLSL_SNIPPET,
    godotCode: `shader_type spatial;
render_mode blend_mix, depth_draw_never;

uniform float rain_intensity : hint_range(0.0, 1.0) = 0.85;
uniform vec3 glass_tint : source_color = vec3(0.15, 0.21, 0.27);
uniform vec3 amber_reflect : source_color = vec3(0.85, 0.47, 0.02);

void fragment() {
    vec2 st = UV * vec2(6.0, 2.0);
    vec2 cell = floor(st);
    vec2 gv = fract(st) - 0.5;
    float seed = fract(sin(dot(cell, vec2(12.98, 78.23))) * 43758.54);
    float y = fract(seed + TIME * (0.35 + seed * 0.35) * rain_intensity) - 0.5;
    float streak = smoothstep(0.05, 0.008, abs(gv.x)) * smoothstep(0.45, 0.0, abs(gv.y - y));
    ALBEDO = mix(glass_tint, amber_reflect, streak * 0.65);
    ALPHA = mix(0.28, 0.72, streak);
    ROUGHNESS = mix(0.22, 0.04, streak);
}`,
  },
  {
    id: 'flame_flicker',
    code: 'SHD-04',
    nameVi: 'Ngọn Lửa Đèn Dầu Lập Lòe',
    godotFile: 'spatial_vfx_flame_flicker.gdshader',
    budget: 'Ultra-Low · Additive Analytical',
    description: 'Hàm giọt nước giải tích từ lõi xanh -> thân vàng kem -> chóp cam, rung vertex theo gió lùa qua khe cửa bức bàn.',
    glslCode: FLAME_FLICKER_GLSL_SNIPPET,
    godotCode: `shader_type spatial;
render_mode blend_add, depth_draw_never, cull_disabled, unshaded;

uniform float draft_strength : hint_range(0.0, 1.0) = 0.35;
uniform vec3 core_color : source_color = vec3(0.35, 0.64, 1.0);
uniform vec3 tip_color : source_color = vec3(0.92, 0.35, 0.05);

void vertex() {
    float tip = pow(UV.y, 1.45);
    VERTEX.x += sin(TIME * 7.4 + UV.y * 5.0) * 0.045 * draft_strength * tip;
}

void fragment() {
    float w = pow(sin(clamp(UV.y, 0.0, 1.0) * PI), 0.72) * 0.48;
    float body = 1.0 - smoothstep(w * 0.35, max(w, 0.01), abs(UV.x - 0.5));
    float flicker = 0.86 + 0.14 * sin(TIME * 17.3);
    ALBEDO = mix(core_color, tip_color, smoothstep(0.1, 0.85, UV.y)) * 1.8 * flicker;
    ALPHA = body * smoothstep(0.0, 0.12, UV.y);
}`,
  },
  {
    id: 'crt_static',
    code: 'SHD-05',
    nameVi: 'Tivi CRT Nhiễu Sóng 1997',
    godotFile: 'spatial_prop_crt_static.gdshader',
    budget: 'Low · Scanline & Tear Bar',
    description: 'Màn hình lồi 21 inch méo cầu, dải tracking trượt dọc, ngả đỏ crimson và làm lộ bóng cánh cửa bị chốt ở độ nguyền cao.',
    glslCode: CRT_STATIC_GLSL_SNIPPET,
    godotCode: `shader_type spatial;
uniform float curse_level : hint_range(0.0, 1.0) = 0.5;
uniform vec3 phosphor : source_color = vec3(0.49, 0.64, 0.63);
uniform vec3 crimson : source_color = vec3(0.86, 0.15, 0.15);

void fragment() {
    float scan = 0.72 + 0.28 * sin(UV.y * 280.0);
    float snow = fract(sin(dot(floor(UV * vec2(220.0, 140.0)) + TIME * 24.0, vec2(12.9, 78.2))) * 43758.5);
    vec3 col = mix(phosphor, crimson, curse_level * 0.8) * snow * scan * 1.4;
    ALBEDO = col;
    EMISSION = col;
}`,
  },
  {
    id: 'sanity_vignette',
    code: 'SHD-06',
    nameVi: 'Sanity Vignette & Nhịp Tim',
    godotFile: 'canvas_post_sanity_vignette.gdshader',
    budget: 'Low · CanvasItem Post Layer',
    description: 'Hiệu ứng viền tối thở theo BPM nhịp tim (0 / 64 / 92 BPM), cộng film grain và sắc đỏ chảy rìa khi mất bình tĩnh.',
    glslCode: SANITY_VIGNETTE_GLSL_SNIPPET,
    godotCode: `shader_type canvas_item;
uniform float sanity_loss : hint_range(0.0, 1.0) = 0.5;
uniform float bpm : hint_range(0.0, 140.0) = 72.0;
uniform vec3 edge_color : source_color = vec3(0.6, 0.11, 0.11);

void fragment() {
    vec2 c = (UV - 0.5) * 2.0;
    float d = length(c * vec2(1.0, 0.92));
    float beat = exp(-fract(TIME * max(bpm, 1.0) / 60.0) * 12.0);
    float vig = smoothstep(0.32, 1.25 - sanity_loss * 0.25 - beat * 0.08, d);
    vec3 col = mix(vec3(0.02, 0.015, 0.02), edge_color, sanity_loss * vig);
    COLOR = vec4(col, clamp(vig * (0.4 + sanity_loss * 0.5), 0.0, 0.9));
}`,
  },
];
