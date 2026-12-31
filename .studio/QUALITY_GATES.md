# QUALITY_GATES — Tiêu chuẩn kiểm duyệt sản xuất AAA

Tất cả các hạng mục bàn giao của **HỒN ĐOẠN KHÓI TÀN** phải vượt qua 7 cổng kiểm duyệt dưới đây trước khi phát hành lên GitHub Pages hoặc chuyển sang Godot 4.

## Gate 1: Integrity & Schema (Dữ liệu & Canon)
- [ ] `docs/03-assets-catalog/ITEMS_3D_DATABASE.json` pass `JSON.parse`, đủ **14 vật phẩm**, khóa `snake_case`, không có mục mồ côi.
- [ ] Toàn bộ 14 `id` khớp chính xác 1:1 giữa `ITEMS_3D_DATABASE.json` và `HorrorItemsBuilder.ts`.
- [ ] Toàn bộ 10 Lore Hotspots gắn đúng tọa độ `[x, y, z]` nằm trong ranh giới mặt bằng ngôi nhà `14m × 10m`.
- [ ] Mọi đường dẫn hình ảnh trong `README.md` và `studio-app` trỏ đến tệp tồn tại thực tế trong `public/concepts/` — cấm tuyệt đối ảnh vỡ (broken image).

## Gate 2: TypeScript & Bundle Health
- [ ] `npx tsc --noEmit` đạt `0 errors`, `0 warnings` trên strict mode (`strict: true`, `noUnusedLocals`).
- [ ] `npm run build` hoàn tất sạch với `base` path cấu hình động (`VITE_BASE_PATH`), chạy đúng cả ở `/` lẫn subpath `/hondoankhoitan/`.
- [ ] Không có CDN tải tài nguyên âm thanh rời (`.mp3`/`.wav`) hay texture rời dễ lỗi 404 — 100% âm thanh sinh bằng Web Audio API (`HorrorAudioEngine.ts`) và PBR texture sinh bằng Canvas2D (`ProceduralPBR.ts`).

## Gate 3: 3D Performance Budgets (WebGL2 1080p Target)
| Hạng mục | Ngân sách mục tiêu | Ghi chú |
| :--- | :--- | :--- |
| Frame rate (GPU rời / iGPU hiện đại) | ≥ 60 FPS (Desktop) / ≥ 30 FPS (iGPU) | Tắt post-processing nặng khi chọn chế độ thấp nếu cần |
| Draw calls — Cảnh Ngôi Nhà | ≤ 220 draw calls | Gộp vật liệu PBR dùng chung cache từ `ProceduralPBR.ts` |
| Tam giác — Mỗi vật phẩm `.GLB` | 350 – 6.500 triangles | Đủ chi tiết Silhouette khi xoay cận cảnh 360° |
| Tam giác — Toàn bộ Ngôi Nhà | ≤ 90.000 triangles | Ưu tiên ánh sáng, texture normal/roughness thay vì poly vô nghĩa |
| Shadow map | 1024×1024 / 2048×2048 PCFSoft | Chỉ cast shadow trên đèn chính (key directional / lantern / flashlight) |
| Bộ nhớ Texture Canvas2D | ≤ 64 MB | Dùng cache singleton + `dispose()` khi unmount scene |

## Gate 4: PBR & Metric Scale Standards
- [ ] Hệ đơn vị khóa cứng: `1 Three.js Unit = 1.0 Meter`, trục `Y-up`, mặt sàn gian giữa ở `y = 0.0`.
- [ ] Chuẩn PBR Metallic-Roughness: gỗ lim (`roughness 0.72–0.90`, `metalness 0.0`), gạch tàu ẩm (`roughness 0.25–0.78`), đồng gỉ (`metalness 0.78–0.92`, `roughness 0.35–0.65`), tường vôi (`roughness 0.88–0.98`, `metalness 0.0`).
- [ ] Không dùng vật liệu nhựa bóng vô lý trên gỗ, tường vôi hay giấy dó.

## Gate 5: GLSL Shader Standards
- [ ] Cả **6 shaders** đều có bản tương đương `.gdshader` (Godot 4.x Spatial / CanvasItem) ghi trong `docs/04-vfx-shaders/HORROR_VFX_AND_GODOT4_PORT.md` và hiển thị ngay trong `VfxLabScene`.
- [ ] Không có dynamic loop chứa texture fetch, không có magic numbers thiếu chú thích, dùng `smoothstep()` / `mix()`.
- [ ] Không lỗi compile WebGL shader (`Shader Error` = 0 trong console trình duyệt).

## Gate 6: Export `.GLB` Godot 4 Readiness
- [ ] Xuất từng vật phẩm (14/14) và toàn bộ Ngôi Nhà ra `.GLB` nhị phân hợp lệ (`magic === 0x46546C67` "glTF").
- [ ] Mọi mesh được đặt tên theo ID ngữ nghĩa (`bat_huong_co`, `house_zone_altar`, ...).
- [ ] `ShaderMaterial` tùy biến được chuyển đổi tự động sang `MeshStandardMaterial` khi xuất để tránh lỗi importer của Godot 4.

## Gate 7: Aesthetic, UI & Anti-Slop Gate
- [ ] Tông màu khóa cứng: Obsidian `#09090B`, Crimson `#DC2626`, Aged Bone `#E7E2D8`, Oil Amber `#D97706`.
- [ ] **0 emoji** trong toàn bộ mã nguồn UI, HTML, tài liệu điều hướng trong ứng dụng. 100% icon là custom inline SVG.
- [ ] Kiểm thử giao diện thực tế bằng headless Chromium (kiểm tra Console errors = 0, canvas WebGL render thật, không chồng lấp text, các tab chuyển đổi mượt mà).
