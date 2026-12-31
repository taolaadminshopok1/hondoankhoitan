# HỒN ĐOẠN KHÓI TÀN (*Severed Soul: Fading Incense*) — v2.0

> **Kinh dị tâm lý & dân gian Việt Nam góc nhìn thứ nhất (1990s–2000s)**  
> *AAA Interactive 3D Production Bible, Playable Horror Chapter, Real-Time 3D Intro Trailer & Godot 4.x Asset Foundry*

![Key Art — Gian giữa bàn thờ tổ tiên Hồn Đoạn Khói Tàn](public/concepts/key_art_altar.jpg)

---

## Mới Trong Phiên Bản v2.0 (International AAA Upgrade)

1. **Màn Trailer Giới Thiệu 3D Thời Gian Thực (`IntroTrailerScene.tsx`):**
   - 5 cú máy đạo diễn tự động (18–22 giây): *Mưa sân gạch & tia chớp* → *Dolly hành lang đèn tuýp 60Hz* → *Cận cảnh Bàn Thờ Tổ Tiên & lịch 14/07/1999* → *Blackout thoáng hiện Vong Khói Tàn* → *Title Reveal & Main Menu 3 lựa chọn*.
   - Có nút **Bỏ qua [ESC]**, **Trailer** (xem lại từ topbar) và phụ đề tiếng Việt đồng bộ hiệu ứng âm thanh Web Audio (mưa, sấm, chuông đồng, sub-drop).
2. **Vật Liệu PBR 512–1024px & Hero Bàn Thờ Tổ Tiên (`ProceduralPBR.ts`, `HouseArchitecture.ts`):**
   - Nâng cấp toàn bộ vật liệu thủ tục Canvas2D (`Diffuse + Bump + Roughness + AO Crevices`) kèm hàm `disposePBRCache()` chống rò rỉ bộ nhớ GPU.
   - Bàn thờ gỗ gụ chạm trổ đa tầng: *Hoành phi & Câu đối*, *lư hương tam túc*, *cặp chân nến đồng*, *lọ hoa sen khô*, *đĩa ngũ quả*, *3 chén trà sứ*, *đèn dầu thủy tinh* & *di ảnh rách*.
   - Chi tiết sống động thập niên 90: *lốc lịch 14/07/1999*, *quạt sắt cổ cánh quay chậm*, *đồng hồ quả lắc dừng 03:00*, *gương nứt*, *mùng rách* và *cửa phòng kho quấn xích đồng khóa móc*.
   - Ánh sáng chuẩn điện ảnh: `PCFSoftShadowMap` (`shadow-bias` / `normalBias` sạch sọc bóng), `VolumetricShaftShader` (tia sáng xuyên cửa & giếng trời) và `ACESFilmicToneMapping`.
3. **Character Engine & FPS Viewmodel (`CharacterModels.ts`):**
   - **Minh Khang (FPS Viewmodel & Full Body):** Tay cầm **Đèn Dầu Thủy Tinh** (trái) & **Đèn Pin Vỏ Sắt** (phải) với *Walk Bobbing*, *Breathing Sway*, *Mouse Lag*.
   - **Vong Khói Tàn (2.28m):** Áo dài rách nhiều tà phấp phới, đầu nghiêng `35°`, vết nứt than đỏ phát sáng và chuyển động giật khung khi bị chiếu đèn pin.
   - **Bà Tư & Bé An:** Tạo hình đặc trưng (*áo bà ba bó nhang* & *đèn lồng giấy rách phát sáng ấm*) với shader tan biến.
   - Chế độ **Kho 3D & NV** hỗ trợ xoay 360°, `PBR / Clay / Wireframe` và **Export `.GLB`** cho cả **14 vật phẩm + 4 nhân vật**.
4. **Hệ Thống Nhiệm Vụ, Hội Thoại & Kho Đồ Chơi Được (`QuestManager.ts`, `DialogueSystem.tsx`):**
   - **5 Nhiệm Vụ liên hoàn (`NV 01` → `NV 05`)**: nhặt Đèn Dầu, tìm Bật Lửa Đồng thắp nhang, phát Máy Cassette 1999, đọc Lốc Lịch 14/07/1999 lấy Chìa Khóa Chỉ Đỏ, mở Cửa Khóa Xích và chọn **1 trong 2 Kết Cục** (*Đốt Bùa Trấn Trạch* vs *Gọi Tên Bé An Siêu Thoát*).
   - Hộp thoại điện ảnh typewriter kèm chân dung, âm thì thầm Web Audio và **lựa chọn nhánh `[1]` / `[2]`**.
   - Thanh **Kho đồ nhanh 5 ô (`1–5`)**, tâm ngắm động biến thành vòng đỏ khi vào tầm tương tác **`[E]`**, Pointer Lock tự nhả khi mở hội thoại.
5. **Hệ Thống 5 Kịch Bản Hù Điện Ảnh (`HauntDirector.ts`) & Post-Processing Nâng Cấp:**
   - 5 Haunt Events không jumpscare rẻ tiền (*Ảo Ảnh Trong Gương*, *Đèn Tuýp Nhấp Nháy*, *Sập Cửa & Tắt Nến*, *Thì Thầm Sau Gáy Stereo*, *Cao Trào Giờ Dần*), gắn trực tiếp vào cốt truyện và có nút **test riêng trong VFX Lab**.
   - Shader `IncenseSmokeShader` v2.0 (FBM 2 lớp + Fresnel mờ viền), `RainGlassShader` v2.0 (khúc xạ ánh vàng/đỏ), `VolumetricShaftShader` mới, `InstancedMesh` mưa/tro/tàn nhang, kèm hậu kỳ `Bloom + ChromaticAberration + Noise + Vignette` biến đổi theo chỉ số **Tâm Trí (Sanity 0–100%)**.

---

## Live Demo (GitHub Pages)

Repository đi kèm GitHub Actions workflow tại [`.github/workflows/deploy-pages.yml`](.github/workflows/deploy-pages.yml). Sau khi bật **Settings → Pages → Source: GitHub Actions**, bản Web Studio sẽ tự động xuất bản tại:

`https://taolaadminshopok1.github.io/hondoankhoitan/`

---

## Concept Art & Kiến Trúc

| Hiên Trước Đêm Mưa (1999) | Thực Thể Vong Khói Tàn |
| :---: | :---: |
| ![Veranda Rain](public/concepts/veranda_rain_1997.jpg) | ![Vong Khoi Tan](public/concepts/character_spirit_ash.jpg) |

| Minh Khang | Bà Tư | Bé An |
| :---: | :---: | :---: |
| ![Minh Khang](public/concepts/character_minh_khang.jpg) | ![Ba Tu](public/concepts/character_ba_tu.jpg) | ![Be An](public/concepts/character_be_an.jpg) |

![Architectural Floorplan Blueprint](public/concepts/ancestral_house_blueprint.svg)

---

## Cấu Trúc Kho Lưu Trữ

```text
hon-doan-khoi-tan/
├── .github/workflows/deploy-pages.yml         # Auto build & deploy GitHub Pages
├── .studio/                                   # STUDIO_PIPELINE.md & QUALITY_GATES.md
├── docs/                                      # Game Bible, Blueprint, 14-item JSON & Godot 4 Shader Port
├── public/concepts/                           # Key Art, Chân dung nhân vật & SVG Blueprint
└── studio-app/                                # Vite + React + TypeScript + R3F Web Studio (v2.0)
    └── src/
        ├── engine/
        │   ├── audio/HorrorAudioEngine.ts     # Web Audio Procedural v2.0 (Bell, Sub-drop, Stereo Whisper, Foley)
        │   ├── materials/ProceduralPBR.ts     # 512–1024px Diffuse/Bump/Roughness/AO + disposePBRCache()
        │   ├── geometry/
        │   │   ├── HouseArchitecture.ts       # Hero Altar, 1999 details, chained door, Volumetric Shafts
        │   │   ├── HorrorItemsBuilder.ts      # 14 vật phẩm PBR chuẩn mét
        │   │   └── CharacterModels.ts         # Minh Khang (FPS Viewmodel & Full), Vong Khói Tàn, Bà Tư, Bé An
        │   ├── gameplay/
        │   │   ├── QuestManager.ts            # 5 nhiệm vụ, interactables [E], inventory & dialogue scripts
        │   │   └── HauntDirector.ts           # 5 kịch bản hù điện ảnh
        │   ├── shaders/                       # 7 GLSL shaders (kèm VolumetricShaftShader) + Godot 4 port
        │   ├── vfx/HorrorVfxSystem.tsx        # GPU InstancedMesh mưa, tro, tàn nhang đỏ ngược
        │   └── exporter/GlbExporter.ts        # Export .GLB chuẩn Godot 4.x
        ├── scenes/
        │   ├── IntroTrailerScene.tsx          # Trailer 5 cú máy thời gian thực + Main Menu
        │   ├── AncestralHouseScene.tsx        # Play Mode (FPS/Quest/Haunts/Dialogue) & Studio Orbit Mode
        │   ├── ItemFoundryScene.tsx           # 14 Vật Phẩm + 4 Nhân Vật 3D + Export .GLB
        │   └── VfxLabScene.tsx                # 6 Shaders + Test 5 Haunt Events + Code Godot 4
        └── ui/
            ├── DialogueSystem.tsx             # Typewriter Dialogue + Quick Inventory Bar (1–5)
            └── Icons.tsx                      # 100% Custom Inline SVG (0 emoji)
```

---

## Chạy Cục Bộ & Kiểm Định

```bash
cd studio-app
npm install
npm run dev
# Hoặc kiểm tra production build:
npx tsc --noEmit && npm run build
```
