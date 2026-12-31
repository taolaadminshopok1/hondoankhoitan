# HỒN ĐOẠN KHÓI TÀN (*Severed Soul: Fading Incense*)

> **Kinh dị tâm lý & dân gian Việt Nam góc nhìn thứ nhất (1990s–2000s)**  
> *Interactive 3D Production Bible, Playable Ancestral House Vertical Slice & Godot 4.x Asset Foundry*

![Key Art — Gian giữa bàn thờ tổ tiên Hồn Đoạn Khói Tàn](public/concepts/key_art_altar.jpg)

---

## Tầm Nhìn Dự Án

**HỒN ĐOẠN KHÓI TÀN** không sử dụng jumpscare rẻ tiền. Nỗi sợ được xây dựng từ ánh đèn tuýp 1.2m rè 60Hz, mùi khói nhang trầm cuộn ngược lúc **03:17 (Giờ Dần)**, sự biến dạng tinh vi của căn nhà gỗ ba gian hai chái cổ tại thôn An Trạch và ký ức đứt đoạn của gia tộc họ Trần đêm bão năm **1997**.

### Điểm Nổi Bật Kỹ Thuật (AAA Indie-to-AAA Pipeline)
- **Kế thừa kỷ luật Studio từ [`Donchitos/Claude-Code-Game-Studios`](https://github.com/Donchitos/Claude-Code-Game-Studios):** Phân vai 3 tầng tại [`.studio/STUDIO_PIPELINE.md`](.studio/STUDIO_PIPELINE.md) và 7 cổng kiểm duyệt tại [`.studio/QUALITY_GATES.md`](.studio/QUALITY_GATES.md).
- **Ngôi Nhà Cổ 3D (`AncestralHouseScene`):** Đầy đủ **5 khu vực** (Hiên Trước & Sân Mưa, Gian Giữa Bàn Thờ, Chái Trái Buồng Ngủ, Chái Phải Hành Lang Gương, Bếp Củi & Giếng Trời Mở), **3 trạng thái ánh sáng/sanity**, **10 Lore Hotspots**, **Đi bộ FPS WASD có va chạm**, **Đèn pin (F)**, **Mở Mái 3/4** và xuất thẳng ra `.GLB`.
- **Kho 14 Vật Phẩm `.GLB` (`ItemFoundryScene`):** Dựng hình thủ tục đa lớp (Lathe, Extrude, Tube, Canvas2D PBR) đúng tỷ lệ mét `1 unit = 1m` chuẩn **Godot 4.x**. Xem 360° chế độ `PBR Thực Tế / Clay / Wireframe` và tải về `.GLB` riêng lẻ.
- **VFX Lab — 6 GLSL Shaders (`VfxLabScene`):** Thử nghiệm thời gian thực *Khói nhang cuộn ngược*, *Tan rã Vong Khói Tàn*, *Kính cửa sổ mưa trượt*, *Lửa đèn dầu lập lòe*, *Tivi CRT nhiễu sóng đỏ 1997* và *Sanity Vignette nhịp tim* kèm code tương đương **Godot 4 `.gdshader`**.
- **Âm Thanh Thủ Tục 100% Web Audio API (`HorrorAudioEngine.ts`):** Mưa mái ngói âm dương, đèn tuýp rè 60Hz, gỗ lim kẽo kẹt, drone trầm đàn bầu và nhịp tim đồng bộ trạng thái Sanity (`0 / 64 / 92 BPM`) — không cần file `.mp3` rời.

---

## Live Demo (GitHub Pages)

Repository đi kèm GitHub Actions workflow tại [`.github/workflows/deploy-pages.yml`](.github/workflows/deploy-pages.yml). Sau khi bật **Settings → Pages → Source: GitHub Actions**, bản 3D Web Studio sẽ tự động triển khai tại:

`https://taolaadminshopok1.github.io/hondoankhoitan/`

---

## Concept Art & Kiến Trúc

| Hiên Trước Đêm Mưa (1997) | Thực Thể Vong Khói Tàn |
| :---: | :---: |
| ![Veranda Rain](public/concepts/veranda_rain_1997.jpg) | ![Vong Khoi Tan](public/concepts/character_spirit_ash.jpg) |

| Minh Khang | Bà Tư | Bé An |
| :---: | :---: | :---: |
| ![Minh Khang](public/concepts/character_minh_khang.jpg) | ![Ba Tu](public/concepts/character_ba_tu.jpg) | ![Be An](public/concepts/character_be_an.jpg) |

### Mặt Bằng Kỹ Thuật 5 Khu Vực (14.0m × 10.0m, Y-Up)
![Architectural Floorplan Blueprint](public/concepts/ancestral_house_blueprint.svg)

---

## Cấu Trúc Kho Lưu Trữ

```text
hon-doan-khoi-tan/
├── .github/workflows/deploy-pages.yml         # Auto build & deploy GitHub Pages
├── .studio/
│   ├── STUDIO_PIPELINE.md                     # Quy trình đa tác tử 3 tầng
│   └── QUALITY_GATES.md                       # 7 cổng kiểm duyệt FPS/PBR/Shader/GLB
├── docs/
│   ├── 01-game-bible/                         # WORLD_LORE, MAIN_STORY_3_ACTS, CHARACTERS_PROFILE, ART_AND_AUDIO_DIRECTION
│   ├── 02-architecture/                       # ANCESTRAL_HOUSE_BLUEPRINT, SANITY_LIGHTING_STATES
│   ├── 03-assets-catalog/                     # ITEMS_3D_DATABASE.json (14 vật phẩm, snake_case)
│   └── 04-vfx-shaders/                        # HORROR_VFX_AND_GODOT4_PORT.md (6 GLSL + .gdshader)
├── public/concepts/                           # Key Art, Chân dung nhân vật & SVG Blueprint
└── studio-app/                                # Vite + React + TypeScript + R3F Web Studio
```

---

## Chạy Cục Bộ (Local Development)

```bash
cd studio-app
npm install
npm run dev
```

Kiểm tra chất lượng & build bản production:

```bash
npx tsc --noEmit
npm run build
```

---

## Hướng Dẫn Import `.GLB` & Shader Vào Godot 4.x

1. Trong tab **Kho 14 Vật Phẩm .GLB** hoặc **Ngôi Nhà 3D**, bấm **Export `.GLB`**.
2. Kéo thả file `.glb` vào thư mục `res://assets/models/` của project **Godot 4.x (Forward+)**.
3. Chọn file `.glb` → mở tab **Import**:
   - Đảm bảo **Meshes → Root Scale = 1.0** (đã chuẩn hóa `1 unit = 1m`, `Y-up`).
   - Với `ancestral_house_hdkt.glb`, dùng **Generate Physics / Collision** hoặc dựng `StaticBody3D` theo tọa độ AABB trong [`HouseArchitecture.ts`](studio-app/src/engine/geometry/HouseArchitecture.ts).
   - Thay các mesh có đuôi `_godot_placeholder` (`smoke_plume`, `flame_anchor`, `entity_vong_khoi_tan`, `window_rain_glass_*`) bằng `.gdshader` tương ứng trong [`docs/04-vfx-shaders/HORROR_VFX_AND_GODOT4_PORT.md`](docs/04-vfx-shaders/HORROR_VFX_AND_GODOT4_PORT.md).
4. Xem hướng dẫn riêng cho từng vật phẩm trong [`docs/03-assets-catalog/ITEMS_3D_DATABASE.json`](docs/03-assets-catalog/ITEMS_3D_DATABASE.json) (trường `godot_import_notes`).
