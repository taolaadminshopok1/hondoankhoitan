# STUDIO_PIPELINE — Hồn Đoạn Khói Tàn (Severed Soul: Fading Incense)

> Quy trình vận hành nội bộ kế thừa từ mô hình phân vai đa tác tử của [`Donchitos/Claude-Code-Game-Studios`](https://github.com/Donchitos/Claude-Code-Game-Studios), tinh gọn và khóa chuẩn cho dự án IP độc quyền **HỒN ĐOẠN KHÓI TÀN** (`rigor: full` cho Lore/Shader/GLB, `workflow: vertical-slice-3d`).

## 1. Kiến trúc phân vai Studio (3 tầng chuẩn AAA)

| Tầng | Vai trò | Trách nhiệm khóa cứng | Sản phẩm đầu ra (Artifact) |
| :--- | :--- | :--- | :--- |
| **Tier 1 — Director** | **Creative Director** | Giữ tông kinh dị tâm lý & dân gian Việt Nam 1990s–2000s (cấm jumpscare rẻ tiền), duyệt sự nhất quán giữa Lore, Ánh sáng, Kiến trúc và Trải nghiệm Web/Godot. | `docs/01-game-bible/ART_AND_AUDIO_DIRECTION.md`, Quyết định duyệt Gate |
| **Tier 2 — Lead** | **Vietnamese Folk-Horror Narrative Designer** | Thiết kế thế giới quan, quy tắc lời nguyền *Khói Tàn*, cốt truyện 3 Hồi, 3 Kết cục, hồ sơ nhân vật, 10 Lore Hotspots; gắn nhãn mức độ chuẩn mực (`Established` / `Provisional` / `Under Review`). | `WORLD_LORE.md`, `MAIN_STORY_3_ACTS.md`, `CHARACTERS_PROFILE.md` |
| **Tier 2 — Lead** | **Architectural Environment Artist** | Dựng mặt bằng tỷ lệ thực (1 unit = 1m, Y-up tương thích Godot 4) cho 5 khu vực ngôi nhà gỗ ba gian hai chái cổ, collision AABB và 3 trạng thái ánh sáng/sanity. | `ANCESTRAL_HOUSE_BLUEPRINT.md`, `SANITY_LIGHTING_STATES.md`, `HouseArchitecture.ts` |
| **Tier 3 — Specialist** | **3D Prop / Asset Foundry Artist** | Dựng đa lớp 14 vật phẩm 3D chuẩn PBR Metallic-Roughness bằng hình học thủ tục (Lathe, Extrude, Bevel), kết cấu Canvas2D PBR và bộ xuất `.GLB` sạch cho Godot 4. | `ITEMS_3D_DATABASE.json`, `ProceduralPBR.ts`, `HorrorItemsBuilder.ts`, `GlbExporter.ts` |
| **Tier 3 — Specialist** | **VFX / GLSL Shader Engineer** | Viết 6 GLSL shader chuẩn sản xuất (không rẽ nhánh động, không đọc texture trong vòng lặp, dùng `smoothstep`/`mix`), hệ thống GPU particle và tài liệu chuyển đổi sang Godot 4 `.gdshader`. | `HORROR_VFX_AND_GODOT4_PORT.md`, `shaders/*.ts`, `HorrorVfxSystem.tsx` |
| **Tier 3 — Specialist** | **QA / Build Engineer** | Kiểm tra TypeScript strict, Vite build tương thích subpath GitHub Pages, schema JSON `snake_case`, kiểm thử chạy thực tế trên Chromium headless, đo hiệu năng draw calls/tam giác/FPS. | `QUALITY_GATES.md`, `.github/workflows/deploy-pages.yml` |

## 2. Quy trình 6 giai đoạn sản xuất (Pipeline)

```text
[Phase 0: Governance]  --> Nạp kỷ luật từ Claude-Code-Game-Studios -> .studio/*
[Phase 1: Canon Lock]  --> Khóa Lore, Nhân vật, 3 Hồi, 3 Kết cục & Art/Audio Bible
[Phase 2: Blueprint]   --> Khóa mặt bằng 5 khu vực, 3 Sanity States, Schema 14 vật phẩm JSON
[Phase 3: Concept Art] --> Sinh Key Art, chân dung nhân vật & SVG Architectural Blueprint
[Phase 4: 3D Vertical] --> Procedural PBR + 6 GLSL Shaders + House + 14 Props + Audio + GLB Export
[Phase 5: QA & Deploy] --> Typecheck + Build + Headless Browser Visual Check + Pages CI/CD
```

## 3. Quy tắc đường dẫn kế thừa (Path-Scoped Rules)

| Đường dẫn | Quy tắc bắt buộc |
| :--- | :--- |
| `docs/01-game-bible/**` | Mọi mục lore phải ghi rõ Canon Level (`Established` / `Provisional` / `Under Review`). Bí ẩn phải có **Sự Thật Ẩn (True Answer)** ghi rõ dù người chơi không nhất thiết mở hết. Lời thoại mẫu ≤ 120 ký tự. |
| `docs/03-assets-catalog/*.json` | JSON hợp lệ, khóa dùng `snake_case`, mọi số liệu có đơn vị rõ ràng (mét, độ nhám `[0..1]`), không có mục mồ côi (mọi `id` phải được `HorrorItemsBuilder.ts` dựng thật). |
| `studio-app/src/engine/shaders/**` | Header ghi mục đích, tác giả vai trò, ngân sách hiệu năng, pipeline đích (`Three.js WebGL2 / Godot 4 Forward+`). Cấm magic number và dynamic branch trong fragment shader; dùng `step()`, `smoothstep()`, `mix()`. |
| `studio-app/src/ui/**` | UI không sở hữu logic mô phỏng 3D lõi (chỉ phát lệnh/callbacks). 100% icon bằng Inline SVG tự thiết kế — cấm emoji. Hỗ trợ bàn phím + chuột và tương phản rõ ràng trên nền Obsidian `#09090B`. |
| `studio-app/src/engine/exporter/**` | Trước khi xuất `.GLB`, mọi `ShaderMaterial` tùy biến phải được ánh xạ an toàn sang `MeshStandardMaterial` để Godot 4 nạp không lỗi vật liệu. |

## 4. Nguyên tắc kiểm duyệt ("Cổng chưa từng bắt lỗi không phải là cổng")

Mọi cổng kiểm duyệt trong `QUALITY_GATES.md` đều phải chạy trên bản build thật (`tsc --noEmit`, `vite build`, JSON validation, kiểm tra console runtime qua Chromium). Mọi sai sót phát hiện trong vòng QA phải được sửa dứt điểm và kiểm chứng lại trước khi bàn giao.
