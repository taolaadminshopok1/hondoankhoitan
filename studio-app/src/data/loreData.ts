export interface CharacterDossier {
  id: string;
  name: string;
  role: string;
  eraNote: string;
  portraitFile: string;
  canonLevel: string;
  summary: string;
  quote: string;
  linkedItems: string[];
}

export const CHARACTERS: CharacterDossier[] = [
  {
    id: 'minh_khang',
    name: 'Minh Khang',
    role: 'Nhân Vật Chính · Góc Nhìn Thứ Nhất',
    eraNote: '26 tuổi (2002) / 21 tuổi (1997)',
    portraitFile: 'concepts/character_minh_khang.jpg',
    canonLevel: 'Established',
    summary:
      'Kỹ sư trắc địa trở về căn nhà gỗ năm gian sau bức thư nặc danh. Kìm nén cảm xúc bằng lý trí lạnh lùng, từ chối đối diện việc mình từng chốt cửa chạy trốn đêm bão năm 1997.',
    quote: '“Mùi ẩm này vẫn y hệt hồi năm 97... nhưng mình nhớ cái nhà đâu có hẹp như thế.”',
    linkedItems: ['Đèn Pin Vỏ Sắt Cũ', 'Chìa Khóa Đồng Gỉ'],
  },
  {
    id: 'ba_tu',
    name: 'Bà Tư (Trần Thị Lệ Tư)',
    role: 'Người Giữ Hương Hỏa Gia Tộc',
    eraNote: '74 tuổi · Mất năm 1998',
    portraitFile: 'concepts/character_ba_tu.jpg',
    canonLevel: 'Established',
    summary:
      'Trong đêm mất điện tháng Bảy âm lịch 1997, Bà Tư tuyệt vọng lập Bùa Trấn Hồn bằng tro bài vị sai cách để giữ cháu gái khỏi tử thần — vô tình khóa toàn bộ căn nhà vào vòng lặp Khói Tàn.',
    quote: '“Đừng thắp thêm hương nữa con ạ. Khói nó không lên trời được đâu...”',
    linkedItems: ['Di Ảnh Bà Tư Bị Rách', 'Bùa Trấn Hồn Giấy Dó', 'Sổ Gia Phả Cháy Xém'],
  },
  {
    id: 'be_an',
    name: 'Bé An (Trần Minh An)',
    role: 'Trái Tim Bi Kịch · Nạn Nhân Năm 1997',
    eraNote: '7 tuổi · Đêm 14/7 Đinh Sửu',
    portraitFile: 'concepts/character_be_an.jpg',
    canonLevel: 'Established',
    summary:
      'Không mang hình thái quỷ dữ hù dọa. Bé An xuất hiện trong sự im lặng buốt giá dưới ánh giếng trời, tay ôm con búp bê vải thiếu một cúc mắt, chỉ hỏi những câu ngây thơ khiến ký ức Khang sụp đổ.',
    quote: '“Anh Hai cầm đèn pin soi vô góc bếp giùm em đi. Trong này khói cay mắt quá.”',
    linkedItems: ['Búp Bê Vải Của Bé An', 'Bát Cơm Cúng Cắm Đũa Đứng'],
  },
  {
    id: 'vong_khoi_tan',
    name: 'Vong Khói Tàn',
    role: 'Thực Thể Tâm Lý · Ký Ức Cắt Lìa',
    eraNote: 'Hiện thân lúc 03:17 (Giờ Dần)',
    portraitFile: 'concepts/character_spirit_ash.jpg',
    canonLevel: 'Established',
    summary:
      'Cao 2.25m, khoác áo tang ẩm mục và không có gương mặt. Bề mặt cơ thể liên tục nứt rạn thành tro đen có viền cháy đỏ crimson. Không tấn công kiểu jumpscare — nó chỉ lặng lẽ đứng gần hơn mỗi khi người chơi quay lưng.',
    quote: '[Chỉ phát ra tiếng hơi thở ẩm lẫn tiếng than nhang cháy âm ỉ]',
    linkedItems: ['Bát Hương Đồng Cổ', 'Gương Đồng Bát Quái Nứt'],
  },
];

export interface StoryActSummary {
  act: string;
  title: string;
  stateName: string;
  summary: string;
  keyBeat: string;
}

export const STORY_ACTS: StoryActSummary[] = [
  {
    act: 'HỒI I',
    title: 'Chập Tối Mưa Rơi',
    stateName: 'Năm 2002 · Xanh Lạnh Đèn Tuýp',
    summary:
      'Minh Khang trở về thôn An Trạch với chiếc chìa khóa đồng gỉ. Mở cửa bức bàn, tìm đèn pin và đối diện chiếc đồng hồ quả lắc bỗng điểm đúng 03:17.',
    keyBeat: 'Khi cắm lại 3 nén nhang, đèn tuýp tắt phụt — làn khói đầu tiên uốn cong bò ngược vào buồng ngủ.',
  },
  {
    act: 'HỒI II',
    title: 'Nửa Đêm Đèn Dầu',
    stateName: 'Năm 1997 · Cam Ấm Áp Bức',
    summary:
      'Ngôi nhà âm thầm dịch chuyển sau mỗi lần quay lưng. Khang thu thập băng cassette "Khóc Đêm 1997", búp bê vải và phát hiện tivi CRT tự nhiễu sóng đỏ.',
    keyBeat: 'Tro tàn trong Sổ Gia Phả ở bếp củi hé lộ dòng mực: "Cửa chốt từ bên ngoài."',
  },
  {
    act: 'HỒI III',
    title: 'Giờ Dần Cõi Âm',
    stateName: '03:17 · Đỏ Crimson Tro Tàn',
    summary:
      'Vong Khói Tàn hiển hiện sau án gian thờ. Không có vũ khí để chống trả — Minh Khang phải đưa ra lựa chọn đạo đức quyết định 1 trong 3 kết cục.',
    keyBeat: 'Dán bùa che giấu (Tàn Nhang), ngồi xuống ăn cơm giả tạo (Vòng Lặp) hay dập tắt nén nhang đen (Siêu Thoát).',
  },
];

export interface EndingSummary {
  code: string;
  titleVi: string;
  titleEn: string;
  tone: string;
  condition: string;
  outcome: string;
}

export const ENDINGS: EndingSummary[] = [
  {
    code: 'ENDING A',
    titleVi: 'Tàn Nhang',
    titleEn: 'Fading Ash',
    tone: 'Xấu · Tự Dối',
    condition: 'Dán Bùa Trấn Hồn đè lên Di Ảnh Rách trước khi mở hết sự thật ở bếp củi.',
    outcome: 'Minh Khang rời nhà trong bình yên giả tạo, nhưng gấu áo phủ tro xám và đồng hồ vẫn kẹt ở 03:17.',
  },
  {
    code: 'ENDING B',
    titleVi: 'Vòng Lặp',
    titleEn: 'Endless Vigil',
    tone: 'Trung Tính · Mắc Kẹt',
    condition: 'Nghe hết băng cassette 1997 nhưng từ chối nhận trách nhiệm và chạy trốn khỏi Bàn Thờ.',
    outcome: 'Điện sáng trưng, nhà ấm lại như năm 1997. Trước mặt Khang là bát cơm cúng có đôi đũa cắm thẳng đứng.',
  },
  {
    code: 'ENDING C',
    titleVi: 'Siêu Thoát',
    titleEn: 'Severed Peace',
    tone: 'Kết Cục Thật',
    condition: 'Khám phá đủ 10 Lore Hotspots, ghép Di Ảnh Bà Tư và tự tay dập tắt nén nhang đen.',
    outcome: 'Khói đỏ hóa trắng bay thẳng lên Giếng Trời. Mưa tạnh lần đầu tiên sau năm năm.',
  },
];

export const STUDIO_ROLES = [
  { tier: 'Tier 1 · Director', role: 'Creative Director', scope: 'Khóa tông kinh dị tâm lý 1990s (không jumpscare rẻ tiền), Art & Audio Script.' },
  { tier: 'Tier 2 · Lead', role: 'Narrative Designer', scope: 'World Rules, True Answers ẩn, Kịch bản 3 Hồi, 3 Kết cục, 10 Lore Hotspots.' },
  { tier: 'Tier 2 · Lead', role: 'Architectural Environment Artist', scope: 'Mặt bằng nhà gỗ ba gian hai chái 14m × 10m (Y-up mét), 3 Sanity Lighting States.' },
  { tier: 'Tier 3 · Specialist', role: '3D Prop Foundry Artist', scope: '14 vật phẩm đa lớp (Lathe, Extrude, Bevel), PBR Canvas2D & Exporter .GLB Godot 4.' },
  { tier: 'Tier 3 · Specialist', role: 'VFX / GLSL Shader Engineer', scope: '6 GLSL Shaders branchless, GPU Particle Systems & Hướng dẫn port .gdshader.' },
  { tier: 'Tier 3 · Specialist', role: 'QA / Build Engineer', scope: 'Strict TypeScript, Schema JSON snake_case, Vite Pages CI/CD, Browser Verification.' },
];

export const CAMERA_PRESETS = [
  { id: 'establishing', label: 'Toàn Cảnh Hiên Mưa', pos: [0.2, 2.35, 6.2] as [number, number, number], target: [0.0, 1.35, 0.2] as [number, number, number] },
  { id: 'altar', label: 'Gian Giữa · Bàn Thờ', pos: [0.85, 1.68, 1.55] as [number, number, number], target: [0.0, 1.48, -1.25] as [number, number, number] },
  { id: 'bedroom', label: 'Chái Trái · Buồng Ngủ', pos: [-3.15, 1.65, 1.4] as [number, number, number], target: [-5.1, 0.85, -0.45] as [number, number, number] },
  { id: 'mirror_hall', label: 'Chái Phải · Hành Lang Gương', pos: [3.2, 1.62, 1.0] as [number, number, number], target: [5.15, 1.12, -0.6] as [number, number, number] },
  { id: 'kitchen', label: 'Bếp Củi & Giếng Trời', pos: [-0.8, 1.82, -1.95] as [number, number, number], target: [0.3, 0.85, -3.5] as [number, number, number] },
  { id: 'cutaway', label: 'Góc Nhìn Mặt Bằng (3/4)', pos: [9.5, 9.8, 9.6] as [number, number, number], target: [0.0, 0.6, -0.4] as [number, number, number] },
];
