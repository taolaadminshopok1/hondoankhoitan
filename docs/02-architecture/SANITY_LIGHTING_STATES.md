# SANITY_LIGHTING_STATES — 3 Trạng Thái Ánh Sáng & Tâm Lý Không Gian

Hệ thống ánh sáng của **HỒN ĐOẠN KHÓI TÀN** thay đổi trực tiếp khí quyển, sương mù, shader và lớp âm thanh Web Audio theo 3 trạng thái:

| Thông số kỹ thuật | `dusk_rain` — Chập Tối Mưa Rơi | `midnight_lamp` — Nửa Đêm Đèn Dầu | `ghost_hour` — Giờ Dần Cõi Âm (`03:17`) |
| :--- | :--- | :--- | :--- |
| **Giai đoạn Hồi** | Hồi I (Năm 2002) | Hồi II (Đứt đoạn 1997) | Hồi III (Đối diện bàn thờ) |
| **Màu nền & Fog** | `#0F141A` (mật độ `0.048`) | `#0B0909` (mật độ `0.068`) | `#070406` (mật độ `0.088`) |
| **Ánh trăng / Trời ngoài** | `#6B8BA8` (intensity `1.35`) | `#3C516C` (intensity `0.55`) | `#4B1C24` (intensity `0.42`) |
| **Đèn tuýp 1.2m Gian Giữa** | Sáng xanh lạnh, rè nhẹ `#A7C7BE` (`1.6`) | Sụt áp, nhấp nháy yếu (`0.45`) | Tắt hẳn (`0.0`) |
| **Đèn dầu & Bát hương** | Ấm vừa (`1.8`, `#D97706`) | Chủ đạo căn phòng (`3.2`, `#EA7E14`) | Đỏ thẫm bất thường (`3.6`, `#DC2626`) |
| **Khói nhang (`IncenseSmokeShader`)** | Trắng tro bay thẳng lên | Dày đặc, uốn lượn ngang mặt bàn thờ | Nhuộm đỏ viền, **cuộn ngược xuống sàn** |
| **Tàn nhang bay ngược** | Tắt / Rất thưa | Nhẹ (`0.35`) | Mạnh (`1.0` — anti-gravity embers) |
| **Thực thể Vong Khói Tàn** | Ẩn (`dissolve = 1.0`) | Thoáng bóng sau án gian (`0.68`) | Hiển hiện rõ (`0.18` — viền cháy đỏ) |
| **Tivi CRT Nhiễu sóng** | Tắt xám nhạt | Sọc nhiễu trắng đen nhẹ | Nhiễu đỏ crimson + scanline mạnh |
| **Audio: Nhịp tim BPM** | `0` (im lặng) | `64 BPM` (trầm nhẹ) | `92 BPM` (căng, dồn) |
| **Sanity Vignette / Grain** | Thấp (`0.25`) | Trung bình (`0.52`) | Cao (`0.84` + đỏ rìa màn hình) |

## Quy tắc chuyển đổi mượt (Smooth Transitions)
- Mọi giá trị màu, intensity và mật độ sương đều được nội suy bằng `THREE.MathUtils.lerp` / `THREE.Color.lerp` theo delta time (`speed ~ 2.2`), tránh giật khung hình khi người chơi chuyển đổi trạng thái trong giao diện hoặc tiến triển kịch bản.
- Không bao giờ để bóng tối rơi vào mức "mù 100%" (vẫn duy trì ánh sáng viền xanh lạnh từ `giếng trời` và `hemisphereLight` nền thấp để giữ hình khối kiến trúc AAA).
