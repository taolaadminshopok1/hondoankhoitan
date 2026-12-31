# MAIN_STORY_3_ACTS — Kịch Bản 3 Hồi & 3 Kết Cục

> **Thời lượng Vertical Slice / Full Game dự kiến:** Vertical Slice ~15 phút (Ngôi nhà 5 khu vực) / Full Game ~4–5 giờ.  
> **Cơ chế chủ đạo:** Quan sát chi tiết môi trường, đổi trạng thái ánh sáng/ký ức, ghép nối 14 vật phẩm và phát lại băng cassette 1997.

## Hồi I — Chập Tối Mưa Rơi (Trở Về An Trạch, Năm 2002)
- **Không gian ánh sáng:** `STATE_01_DUSK_RAIN` (Xanh xám mưa chiều, đèn tuýp rè 60Hz chập chờn).
- **Khởi đầu:** Minh Khang nhận một lá thư không đề tên người gửi: chỉ có tờ giấy dó vàng gấp đôi và chiếc *Chìa Khóa Đồng Gỉ* (`chia_khoa_dong_gi`). Anh quay về căn nhà gỗ năm gian bỏ hoang sau 5 năm cắt đứt liên lạc.
- **Mục tiêu người chơi:**
  1. Mở *cửa bức bàn* từ Hiên Trước bước vào Gian Giữa.
  2. Tìm *Đèn Pin Vỏ Sắt Cũ* (`dai_radio_den_pin`) và *Đèn Dầu Thủy Tinh* (`den_dau_thuy_tinh`) để đối phó với lần mất điện đầu tiên.
  3. Quan sát *Đồng Hồ Quả Lắc* (`dong_ho_qua_lac`) vừa tự điểm đúng `03:17` dù đang là 6 giờ tối.
- **Điểm gãy cuối Hồi I:** Khi Khang cắm lại 3 nén nhang vào *Bát Hương Đồng Cổ* (`bat_huong_co`), đèn tuýp tắt phụt. Một sợi khói nhang **không bay lên trần mà uốn cong, bò ngược về phía Buồng Ngủ Bà Tư**.

## Hồi II — Nửa Đêm Đèn Dầu (Ký Ức Đứt Đoạn, Năm 1997)
- **Không gian ánh sáng:** `STATE_02_MIDNIGHT_LAMP` (Cam hổ phách yếu ớt từ đèn dầu, bóng dài vặn xoắn, sương ẩm dâng cao).
- **Cơ chế leo thang:** Mỗi khi Khang nhặt vật phẩm ký ức (*Búp Bê Vải Của Bé An*, *Bát Cơm Cúng Cắm Đũa Đứng*, *Băng Cassette "Khóc Đêm 1997"*), một góc nhà âm thầm dịch chuyển:
  - Chái Trái xuất hiện chiếc *mùng* rung nhẹ như có tiếng thở nhưng bên trong trống không.
  - Chái Phải (Hành Lang Gương) phát ra tiếng *tivi CRT* nhiễu sóng đỏ; chiếc *Gương Đồng Bát Quái* (`guong_dong_bat_quai`) nứt thêm một đường mỗi khi phát hiện lời nói dối trong *Sổ Gia Phả Cháy Xém* (`so_gia_pha_chay_xem`).
- **Chuỗi thoại ngắn (≤ 120 ký tự/dòng):**
  - *Băng cassette (1997):* "Khang ơi, nước mưa tràn vô bếp rồi... Con mở giùm bà cái chốt cửa đi con..."
  - *Minh Khang (lẩm bẩm):* "Không phải lỗi của mình. Lúc đó trời mưa to quá, mình không nghe thấy gì hết..."
  - *Bé An (vọng từ giếng trời):* "Anh Hai ơi, sao bát cơm trên bàn lại cắm đôi đũa đứng vậy?"
- **Điểm gãy cuối Hồi II:** Tại Bếp Củi sau nhà, dưới ánh trăng qua *Giếng Trời*, Khang tìm thấy phần tro của *Sổ Gia Phả* ghi rõ dòng chữ: *"Đêm 14 tháng 7 năm Đinh Sửu — Cửa chốt từ bên ngoài."*

## Hồi III — Giờ Dần Cõi Âm (Đối Diện Bàn Thờ, 03:17)
- **Không gian ánh sáng:** `STATE_03_GHOST_HOUR` (Đen thẫm Obsidian, đỏ crimson từ tàn nhang bay ngược, *Vong Khói Tàn* hiển hiện qua shader tan rã phía sau án gian thờ).
- **Trận đối đầu tâm lý (Không chiến đấu):** Người chơi phải thu thập đủ *Bùa Trấn Hồn Giấy Dó* (`bua_giay_do`), *Di Ảnh Bà Tư Bị Rách* (`di_anh_rach`) và *Băng Cassette* (`cassette_khoc_dem`), rồi đưa ra **lựa chọn đạo đức tại Bàn Thờ Tổ Tiên**:

---

## 3 Kết Cục Chính (Three Endings)

| Kết cục | Tên VN / EN | Điều kiện mở khóa | Nội dung & Dư âm |
| :--- | :--- | :--- | :--- |
| **Ending A** | **Tàn Nhang** (*Fading Ash* — Xấu) | Không tìm đủ sự thật ở Bếp Củi; dùng *Bùa Trấn Hồn* dán đè lên *Di Ảnh Rách*. | Ngôi nhà tạm yên lặng. Minh Khang bước ra hiên trước, đóng cửa lại và tự nhủ mọi chuyện chỉ là ác mộng. Khi máy quay lia xuống mặt đất, gấu áo anh đầy tro xám và chiếc đồng hồ vẫn điểm `03:17`. |
| **Ending B** | **Vòng Lặp** (*Endless Vigil* — Trung tính) | Nghe hết băng cassette nhưng **từ chối nhận trách nhiệm** (cố gỡ ổ khóa, quay lưng chạy khỏi Bàn Thờ). | Điện lưới bỗng bật sáng trưng. Căn nhà trở về dáng vẻ năm 1997 nguyên vẹn, Bà Tư gọi ra ăn cơm. Khang mỉm cười ngồi xuống — trước mặt anh là *Bát Cơm Cúng* có đôi đũa cắm thẳng đứng. |
| **Ending C** | **Siêu Thoát** (*Severed Peace* — Thật) | Khám phá đủ **10 Lore Hotspots**, ghép lại *Di Ảnh Bà Tư*, mở khóa cửa Bếp Củi trong ký ức, và **tự tay dập tắt nén nhang đen** trước Bàn Thờ. | Khói đỏ dừng cuộn ngược và tan dần thành làn sương trắng bay thẳng lên *Giếng Trời*. Bóng dáng Bé An và Bà Tư mờ đi trong ánh hừng đông lạnh. Mưa tạnh. Minh Khang bước ra sân gạch tàu khô ráo lần đầu tiên sau 5 năm. |
