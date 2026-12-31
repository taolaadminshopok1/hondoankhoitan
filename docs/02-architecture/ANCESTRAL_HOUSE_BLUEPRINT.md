# ANCESTRAL_HOUSE_BLUEPRINT — Mặt Bằng Ngôi Nhà Gỗ 5 Khu Vực

> **Hệ tọa độ:** `Y-up`, `1 unit = 1.0 mét` (khớp tuyệt đối Godot 4.x).  
> **Kích thước bao:** Rộng `14.0m` (`X: -7.0 .. +7.0`) × Sâu `10.0m` (`Z: -5.0 .. +5.0`, tính cả sân trước tới `+6.2m`).  
> **Bản vẽ kỹ thuật SVG:** [`public/concepts/ancestral_house_blueprint.svg`](../../public/concepts/ancestral_house_blueprint.svg)

## 1. Phân chia 5 khu vực kiến trúc

| Khu vực | Tọa độ `(X, Z)` | Cao độ trần | Vật liệu chủ đạo | Chức năng kể chuyện |
| :--- | :--- | :--- | :--- | :--- |
| **1. Hiên Trước & Sân Mưa** | `X: [-6.6, +6.6]`, `Z: [+2.0, +5.8]` | `2.35–2.85m` | Gạch tàu ướt, gỗ lim, ngói âm dương, kính mưa | Ngưỡng chuyển giao từ thế giới hiện tại (2002) vào lời nguyền (1997). |
| **2. Gian Giữa — Bàn Thờ Tổ Tiên** | `X: [-2.6, +2.6]`, `Z: [-1.8, +2.0]` | `3.65m` | Gỗ lim sơn son thếp vàng, tường vôi ố, đồng gỉ | Trung tâm nghi lễ; nơi đặt Bát Hương, Di Ảnh rách, đèn tuýp 1.2m và Vong Khói Tàn. |
| **3. Chái Trái — Buồng Ngủ Bà Tư & Bé An** | `X: [-6.6, -2.6]`, `Z: [-1.8, +2.0]` | `2.90m` | Gỗ lim cũ, chiếu cói, vải mùng xám, giấy vở ẩm | Không gian bi kịch dịu nhẹ nhất nhưng ám ảnh nhất — nơi Bé An từng nằm sốt. |
| **4. Chái Phải — Hành Lang Gương & Kho** | `X: [+2.6, +6.6]`, `Z: [-1.8, +2.0]` | `2.90m` | Tủ gỗ mục, gương đồng nứt, nhựa CRT, sắt gỉ | Chứa bằng chứng thời 1990s: băng cassette, tivi nhiễu đỏ, sổ gia phả, rương khóa. |
| **5. Bếp Củi & Giếng Trời Sau Nhà** | `X: [-6.6, +6.6]`, `Z: [-5.0, -1.8]` | `2.75m` (mở trời giữa) | Gạch cháy sém, đá xanh rêu, xi măng ẩm, sành | Nơi xảy ra vụ sập bếp củi đêm 14/7/1997; điểm hội tụ ánh trăng & mưa rơi thẳng đứng. |

## 2. Sơ đồ 10 Lore Hotspots gắn trong không gian 3D

| ID | Tọa độ `[x, y, z]` | Khu vực | Vật thể neo | Manh mối ký ức |
| :--- | :--- | :--- | :--- | :--- |
| `hs_01_cua_buc_ban` | `[0.0, 1.35, 2.25]` | Hiên Trước | Cửa bức bàn hé mở | Tờ giấy dó gấp đôi gài ở chốt cửa gỗ — mùi trầm ẩm hắt ra từ khe tối. |
| `hs_02_bat_huong` | `[0.0, 1.35, -1.12]` | Gian Giữa | Bát Hương Đồng Cổ | Ba nén nhang cháy dở nhưng đầu tàn đỏ không bao giờ rụng xuống. |
| `hs_03_di_anh` | `[0.0, 2.02, -1.58]` | Gian Giữa | Di Ảnh Bà Tư Bị Rách | Đôi mắt bị rạch xước bằng mảnh sành; mặt sau có nét chữ run của năm 1998. |
| `hs_04_dong_ho` | `[2.40, 1.82, 0.30]` | Gian Giữa | Đồng Hồ Quả Lắc | Kim giờ và kim phút gỉ dính cứng ở mốc `03:17`, nhưng quả lắc vẫn kêu khẽ. |
| `hs_05_bup_be` | `[-4.45, 0.72, 0.15]` | Chái Trái | Búp Bê Vải Bé An | Một bên mắt cúc rơi mất; sợi chỉ đỏ buộc cổ tay búp bê còn mới bất thường. |
| `hs_06_tu_ao` | `[-5.75, 1.25, 1.20]` | Chái Trái | Tủ Áo Gỗ 2 Cánh | Bên trong treo chiếc áo bà ba vá vai, mùi dầu gió lẫn mùi tro than lạnh. |
| `hs_07_cassette` | `[3.60, 0.96, -1.25]` | Chái Phải | Băng Cassette 1997 | Nhãn giấy viết tay bằng bút bi xanh: *"Khóc Đêm — 14/7 Đinh Sửu"*. |
| `hs_08_tivi_crt` | `[4.45, 0.90, 1.35]` | Chái Phải | Tivi CRT & Rương Sắt | Màn hình nhiễu hạt đỏ nhấp nháy bóng dáng một cánh cửa đóng chốt bên ngoài. |
| `hs_09_bep_cui` | `[-5.10, 0.85, -3.55]` | Bếp Củi | Bếp Gạch Cháy Sém | Vết khói đen bám ngược lên xà gỗ; chốt sắt gãy rơi gần miệng lò. |
| `hs_10_bat_com` | `[4.45, 0.82, -3.45]` | Giếng Trời / Bếp | Bát Cơm Cúng | Đôi đũa tre cắm thẳng đứng giữa bát cơm lạnh — hướng về phía người vừa bước vào. |

## 3. Lưu ý chuyển đổi sang Godot 4.x
- Khi xuất toàn bộ ngôi nhà từ `AncestralHouseScene` ra file `ancestral_house_hdkt.glb`, tất cả đối tượng nhóm theo tên: `zone_veranda`, `zone_altar`, `zone_bedroom`, `zone_mirror_hall`, `zone_kitchen_skylight`.
- Trong Godot 4 Import Dialog, bật **Root Type = Node3D**, gắn `-colonly` hoặc tạo `StaticBody3D` từ Collision Shapes AABB chuẩn đã khai báo trong `HouseArchitecture.ts`.
