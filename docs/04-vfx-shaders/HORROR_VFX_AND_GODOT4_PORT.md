# HORROR_VFX_AND_GODOT4_PORT — Giải Phẫu 6 GLSL Shaders & Hướng Dẫn Chuyển Đổi Godot 4.x

> Tất cả shader tuân thủ chuẩn `shader-code.md` của Studio: **không đọc texture trong vòng lặp**, **không rẽ nhánh động trong fragment shader**, sử dụng `smoothstep()` / `mix()`, named uniforms và ghi rõ ngân sách hiệu năng.

## 1. Bảng tổng hợp 6 Shader cốt lõi

| # | Tên Shader (Three.js) | File Godot 4 tương đương | Pipeline đích | Ngân sách GPU (1080p) |
| :--- | :--- | :--- | :--- | :--- |
| 01 | `IncenseSmokeShader.ts` | `spatial_vfx_incense_smoke.gdshader` | Forward+ / WebGL2 | Low (3-octave FBM, transparent additive/alpha) |
| 02 | `SpiritDissolveShader.ts` | `spatial_char_spirit_dissolve.gdshader` | Forward+ / WebGL2 | Medium (3D Value Noise + Fresnel rim) |
| 03 | `RainGlassShader.ts` | `spatial_env_rain_glass.gdshader` | Forward+ / WebGL2 | Low-Med (Procedural droplet grid, 0 extra textures) |
| 04 | `FlameFlickerShader.ts` | `spatial_vfx_flame_flicker.gdshader` | Forward+ / WebGL2 | Ultra-Low (Vertex wave + analytical gradient) |
| 05 | `CrtStaticShader.ts` | `spatial_prop_crt_static.gdshader` | Forward+ / WebGL2 | Low (Scanline + phosphor shift + red glitch pulse) |
| 06 | `SanityVignetteShader.ts` | `canvas_post_sanity_vignette.gdshader` | Post / CanvasItem | Low (Fullscreen quad, grain + breathing vignette) |

## 2. Chuyển đổi quy ước Three.js GLSL -> Godot 4 Shading Language

| Three.js GLSL | Godot 4.x `.gdshader` | Ghi chú |
| :--- | :--- | :--- |
| `uniform float uTime;` | `TIME` (built-in) | Không cần truyền từ CPU mỗi frame trong Godot |
| `varying vec2 vUv;` | `UV` (built-in) | Tự động có sẵn trong `fragment()` |
| `uniform vec3 uColor;` | `uniform vec3 color : source_color;` | Luôn thêm `: source_color` để đúng sRGB/Linear |
| `gl_FragColor = vec4(col, a);` | `ALBEDO = col; ALPHA = a;` (hoặc `EMISSION`) | Trong `spatial` shader, dùng `unshaded` nếu là lửa/khói |
| `THREE.AdditiveBlending` | `render_mode blend_add, depth_draw_never;` | Đảm bảo không ghi depth cho khói/lửa/hạt |
| `modelMatrix * vec4(...)` | `MODEL_MATRIX * vec4(...)` | Có sẵn trong `vertex()` |

## 3. Code mẫu tương đương Godot 4 (Trích xuất chính)

### 3.1 `spatial_vfx_incense_smoke.gdshader`
```glsl
shader_type spatial;
render_mode blend_mix, depth_draw_never, cull_disabled, unshaded;

uniform vec3 smoke_color : source_color = vec3(0.84, 0.80, 0.74);
uniform vec3 ember_tint : source_color = vec3(0.86, 0.15, 0.15);
uniform float flow_speed : hint_range(0.1, 3.0) = 0.75;
uniform float reverse_gravity : hint_range(-1.0, 1.0) = 0.0; // 1.0 = Giờ Dần cuộn ngược
uniform float curl_strength : hint_range(0.0, 1.5) = 0.45;

float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
}

float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(
        mix(hash(i + vec2(0.0, 0.0)), hash(i + vec2(1.0, 0.0)), u.x),
        mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
        u.y
    );
}

float fbm(vec2 p) {
    float v = 0.0;
    float a = 0.5;
    for (int i = 0; i < 4; i++) {
        v += a * noise(p);
        p *= 2.03;
        a *= 0.5;
    }
    return v;
}

void vertex() {
    float dir = mix(1.0, -1.0, step(0.5, reverse_gravity));
    float sway = sin(TIME * 1.4 + VERTEX.y * 3.8) * curl_strength * UV.y;
    VERTEX.x += sway * 0.28;
    VERTEX.z += cos(TIME * 1.1 + VERTEX.y * 2.9) * curl_strength * 0.14 * dir;
}

void fragment() {
    float dir = mix(-1.0, 1.0, reverse_gravity);
    vec2 p = vec2(UV.x * 3.0, UV.y * 2.2 + TIME * flow_speed * dir);
    float n = fbm(p);
    float wisp = smoothstep(0.28, 0.78, n);
    float radial = 1.0 - abs(UV.x - 0.5) * 2.15;
    float vertical = smoothstep(0.0, 0.16, UV.y) * smoothstep(1.0, 0.18, UV.y);
    float alpha = clamp(wisp * radial * vertical * 0.72, 0.0, 1.0);
    ALBEDO = mix(smoke_color, ember_tint, reverse_gravity * smoothstep(0.35, 0.85, n) * 0.55);
    ALPHA = alpha;
}
```

### 3.2 `spatial_char_spirit_dissolve.gdshader`
```glsl
shader_type spatial;
render_mode cull_disabled, depth_draw_opaque;

uniform float dissolve_amount : hint_range(0.0, 1.0) = 0.35;
uniform float edge_width : hint_range(0.01, 0.25) = 0.085;
uniform vec3 base_ash_color : source_color = vec3(0.07, 0.06, 0.07);
uniform vec3 burn_edge_color : source_color = vec3(0.92, 0.12, 0.10);

float hash3(vec3 p) {
    return fract(sin(dot(p, vec3(127.1, 311.7, 74.7))) * 43758.5453);
}

void fragment() {
    float grain = hash3(floor(NODE_POSITION_WORLD * 12.0 + VERTEX * 18.0));
    float wave = sin(UV.y * 14.0 - TIME * 1.6) * 0.12 + UV.y * 0.55;
    float mask = mix(grain, wave, 0.55);
    float fresnel = pow(1.0 - clamp(dot(NORMAL, VIEW), 0.0, 1.0), 2.8);
    if (mask < dissolve_amount) {
        discard;
    }
    float edge = 1.0 - smoothstep(dissolve_amount, dissolve_amount + edge_width, mask);
    ALBEDO = base_ash_color;
    EMISSION = burn_edge_color * (edge * 3.8 + fresnel * 0.75);
    ROUGHNESS = 0.92;
}
```

### 3.3 `spatial_env_rain_glass.gdshader`
```glsl
shader_type spatial;
render_mode blend_mix, depth_draw_never;

uniform float rain_intensity : hint_range(0.0, 1.0) = 0.8;
uniform vec3 tint_color : source_color = vec3(0.24, 0.32, 0.40);
uniform vec3 reflection_amber : source_color = vec3(0.85, 0.45, 0.12);

void fragment() {
    vec2 uv = UV * vec2(8.0, 3.0);
    vec2 cell = floor(uv);
    vec2 local = fract(uv) - 0.5;
    float seed = fract(sin(dot(cell, vec2(12.9898, 78.233))) * 43758.5453);
    float drop_y = fract(seed + TIME * (0.28 + seed * 0.42) * rain_intensity) - 0.5;
    float streak = smoothstep(0.055, 0.01, abs(local.x)) * smoothstep(0.45, 0.0, abs(local.y - drop_y));
    ALBEDO = mix(tint_color, reflection_amber, streak * 0.55);
    ALPHA = mix(0.24, 0.62, streak);
    ROUGHNESS = mix(0.18, 0.04, streak);
}
```

### 3.4 `spatial_vfx_flame_flicker.gdshader`
```glsl
shader_type spatial;
render_mode blend_add, depth_draw_never, cull_disabled, unshaded;

uniform float draft_strength : hint_range(0.0, 1.0) = 0.35;
uniform vec3 core_color : source_color = vec3(0.25, 0.52, 1.0);
uniform vec3 tip_color : source_color = vec3(0.95, 0.42, 0.08);

void vertex() {
    float sway = sin(TIME * 7.2 + VERTEX.y * 8.0) + 0.5 * cos(TIME * 11.4);
    VERTEX.x += sway * draft_strength * 0.06 * UV.y;
}

void fragment() {
    float dist = abs(UV.x - 0.5) * 2.0;
    float shape = (1.0 - dist) * smoothstep(0.0, 0.25, UV.y) * smoothstep(1.0, 0.25, UV.y);
    float flicker = 0.85 + 0.15 * sin(TIME * 18.0);
    ALBEDO = mix(core_color, tip_color, smoothstep(0.08, 0.72, UV.y)) * flicker * 2.2;
    ALPHA = clamp(shape * 1.4, 0.0, 1.0);
}
```

### 3.5 `spatial_prop_crt_static.gdshader`
Chuyển từ `CrtStaticShader.ts`: sử dụng `scanline = 0.5 + 0.5 * sin(UV.y * 340.0)`, kết hợp noise dọc theo `TIME * 24.0` và trộn sắc đỏ `vec3(0.86, 0.15, 0.15)` tỷ lệ với mức độ Giờ Dần (`curse_level`).

### 3.6 `canvas_post_sanity_vignette.gdshader`
Gắn vào `ColorRect` phủ màn hình trong `CanvasLayer` của Godot 4. Dùng `SCREEN_TEXTURE` (`hint_screen_texture`) để cộng film grain, thở vignette theo nhịp tim (`bpm / 60.0 * TAU`) và kéo màu về xanh lạnh + viền đỏ khi Sanity suy giảm.
