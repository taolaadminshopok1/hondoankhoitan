# ART_AND_AUDIO_DIRECTION — Chỉ Đạo Mỹ Thuật & Âm Thanh AAA

## 1. Bảng màu khóa cứng (Color Script)

| Tên màu | Hex | Ứng dụng trong 3D & UI |
| :--- | :--- | :--- |
| **Obsidian Void** | `#09090B` | Nền UI, vùng bóng chết (crushed shadows), màn đêm Giờ Dần |
| **Lim Wood Aged** | `#2C1D15` | Cột nhà gỗ lim, xà ngang, cánh cửa bức bàn, giường cổ |
| **Damp Terracotta** | `#5A3224` | Sân gạch tàu ướt mưa, ngói âm dương, chum sành |
| **Yellowed Lime Wall** | `#8D8472` | Tường vôi cũ thập niên 90, mảng ố mốc chân tường |
| **Oil Lamp Amber** | `#D97706` | Ánh lửa đèn dầu, nến thờ, phản quang trên bề mặt đồng gỉ |
| **Fluorescent Sick Teal** | `#9BB8B0` | Ánh sáng đèn tuýp 1.2m lạnh lẽo thập niên 90 đang sụt áp |
| **Incense Crimson** | `#DC2626` | Điểm nhấn UI, đầu tàn nhang đỏ, viền tan rã *Vong Khói Tàn*, dấu niêm phong bùa |
| **Aged Bone / Dó Paper** | `#E7E2D8` | Chữ chính UI, giấy dó, sương khói nhang |

## 2. Tỷ lệ kiến trúc Việt Nam thập niên 1990–2000 (Metric Scale 1 unit = 1m)
- **Hệ nhà:** Nhà gỗ **ba gian hai chái** cải tạo nhẹ thời 1990s (gỗ lim kết hợp tường xây vôi vữa, dây điện nổi đi kẹp sứ trắng, đèn tuýp 1.2m, tivi CRT, đài cassette).
- **Mặt bằng tổng thể:** `14.0m` (rộng trục X: `-7.0m .. +7.0m`) × `10.0m` (sâu trục Z: `-5.0m .. +5.0m`).
- **Chiều cao trần:**
  - Hiên trước (Veranda overhang): `2.85m` thấp dần ra `2.35m` để tạo cảm giác nặng, áp bức.
  - Gian giữa (Central Hall): `3.65m` lên đến đòn tay/xà nóc, mái dốc hắt bóng sâu.
  - Hành lang chái & bếp củi: `2.9m` hẹp hơn để nén góc nhìn FPS.
- **Tỷ lệ cửa:** Cửa bức bàn cao `2.15m`, rộng thông thủy `1.65m`; cửa nối sang hai chái rộng `1.05m`, ngưỡng cửa gỗ cao `0.12m`.
- **Chi tiết 1990s "Neo Thực Tế":** Đồng hồ treo tường dừng `03:17`, điện thoại quay số bám bụi, đèn tuýp rè, công tắc điện nhựa trắng ngả vàng, hộp tivi màn hình lồi Sony 21 inch.

## 3. Quy tắc ánh sáng điện ảnh (Lighting Philosophy)
1. **Không bao giờ dùng Ambient phẳng sáng trưng.** Độ tối là chất liệu tạo khối.
2. **Tương phản nóng – lạnh (Warm vs. Cold Dichotomy):**
   - Bên ngoài cửa kính và qua *Giếng Trời*: ánh trăng xanh lạnh (`#3E5570` / `#5D7A99`) ẩm ướt.
   - Bên trong bàn thờ và buồng ngủ: lửa đèn dầu vàng cam gắt ấm (`#D97706`) chập chờn theo sóng Perlin.
3. **Đèn pin (Flashlight Cone):** Chùm ánh sáng halogen ngả vàng trắng hẹp (`angle ~0.46 rad`, `penumbra 0.65`), chiếu rõ hạt bụi lơ lửng (`bui_den_pin`) nhưng bỏ lại rìa tối sâu.
4. **Hậu kỳ (Post-Processing):** Bloom cực tiết chế (chỉ ăn vào đầu nhang đỏ, lửa đèn dầu, vết nứt CRT), Tone Mapping `ACESFilmicToneMapping`, Film Grain mịn + Vignette thở theo nhịp tim.

## 4. Thiết kế âm thanh thủ tục (Web Audio API — Zero External MP3)
`studio-app/src/engine/audio/HorrorAudioEngine.ts` tổng hợp toàn bộ không gian âm thanh bằng Web Audio API:

| Lớp âm thanh | Kỹ thuật tổng hợp | Vai trò tâm lý |
| :--- | :--- | :--- |
| **Mưa mái ngói âm dương** | Pink noise qua bộ lọc Bandpass kép (`650Hz` + `2400Hz`) + các xung giọt nước ngẫu nhiên (sine decay). | Bao bọc căn nhà bằng cảm giác cô lập ngoài thế giới. |
| **Đèn tuýp 60Hz rè** | Oscillator `60Hz` (sawtooth rất nhỏ) + harmonic `120Hz`/`180Hz` biến điệu biên độ ngẫu nhiên theo đợt sụt áp. | Khắc họa đúng không khí nông thôn Việt Nam thập niên 90. |
| **Gỗ lim kẽo kẹt** | Noise burst qua filter resonance quét tần số (`180Hz -> 420Hz`), kích hoạt thưa (8–22s/lần). | Gây cảm giác ngôi nhà đang thở và có trọng lượng bước chân vô hình. |
| **Nhịp tim (Heartbeat)** | Cặp xung sine trầm (`52Hz` + `44Hz`, double-thump *lub-dub*), BPM tăng từ `0` (Chập Tối) -> `64` (Nửa Đêm) -> `92` (Giờ Dần). | Tạo nỗi sợ sinh lý không cần tiếng hét đột ngột. |
| **Nền trầm Đàn Bầu / Trầm Mục** | Drone tần số thấp (`55Hz` + `82.5Hz` quãng năm) rung LFO chậm. | Nền dân gian ma mị, cô đặc ở Hồi III. |
| **Tương tác (SFX)** | Click cơ học đèn pin, tiếng di chuyển gạch tàu trầm, tiếng bật lò xò khi mở Lore Hotspot. | Phản hồi xúc giác tức thì. |
