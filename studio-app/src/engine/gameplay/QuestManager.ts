/**
 * QuestManager.ts
 * Playable 5-step story quest chain, interactables [E], inventory items (max 5 slots),
 * dialogue queues (Minh Khang monologue, Bà Tư & Bé An 1999 echoes, branching ending choices).
 */
export interface DialogueLine {
  speaker: string;
  portrait?: string;
  text: string;
  voiceNote?: string;
}

export interface DialogueChoice {
  label: string;
  endingId: 'burn_talisman' | 'call_be_an';
}

export interface InventoryItem {
  id: 'oil_lamp' | 'brass_lighter' | 'cassette_1999' | 'red_string_key' | 'talisman_seal';
  name: string;
  desc: string;
}

export interface QuestStepInfo {
  step: number; // 1..5
  code: string;
  title: string;
  objective: string;
}

export const QUEST_STEPS: QuestStepInfo[] = [
  {
    step: 1,
    code: 'NV 01',
    title: 'Đêm Trở Về',
    objective: 'Nhặt Đèn Dầu Thủy Tinh trên ghế gỗ hàng hiên [E] và bước vào Gian Giữa.',
  },
  {
    step: 2,
    code: 'NV 02',
    title: 'Nén Nhang Lạnh',
    objective: 'Vào Bếp Củi sau nhà nhặt Bật Lửa Đồng [E], sau đó thắp 3 nén nhang tại Bàn Thờ.',
  },
  {
    step: 3,
    code: 'NV 03',
    title: 'Cuộn Băng 1999',
    objective: 'Vào Buồng Ngủ (Chái Trái), nhặt & phát Máy Cassette 1999 [E] để nghe sự thật.',
  },
  {
    step: 4,
    code: 'NV 04',
    title: 'Chìa Khóa Chỉ Đỏ',
    objective: 'Đọc Lốc Lịch 14/07/1999 hoặc Gương Bát Quái rồi lấy Chùm Chìa Khóa Chỉ Đỏ [E].',
  },
  {
    step: 5,
    code: 'NV 05',
    title: 'Căn Phòng Khóa Xích',
    objective: 'Mở cửa xích đồng ở Hành Lang Gương [E] lúc Giờ Dần và quyết định số phận căn nhà.',
  },
];

export interface InteractableDef {
  id: string;
  label: string;
  position: [number, number, number];
  minStep: number;
  radius: number;
}

export const INTERACTABLES: InteractableDef[] = [
  { id: 'veranda_lamp', label: '[E] Nhặt Đèn Dầu Thủy Tinh', position: [2.95, 0.72, 2.85], minStep: 1, radius: 1.9 },
  { id: 'front_door', label: '[E] Đẩy / Khép Cửa Bức Bàn', position: [0.0, 1.35, 2.05], minStep: 1, radius: 2.2 },
  { id: 'brass_lighter', label: '[E] Nhặt Bật Lửa Đồng Cổ', position: [-4.52, 0.92, -3.32], minStep: 1, radius: 1.9 },
  { id: 'ancestral_altar', label: '[E] Thắp Nhang Bàn Thờ Tổ Tiên', position: [0.0, 1.38, -1.05], minStep: 1, radius: 2.1 },
  { id: 'cassette_1999', label: '[E] Phát Cuộn Băng 14/07/1999', position: [-3.45, 0.92, 1.35], minStep: 1, radius: 1.9 },
  { id: 'calendar_1999', label: '[E] Xem Lốc Lịch 14/07/1999', position: [-2.35, 1.60, -0.78], minStep: 1, radius: 1.9 },
  { id: 'bedroom_mirror', label: '[E] Soi Gương Nứt', position: [-6.15, 1.45, 0.58], minStep: 1, radius: 2.0 },
  { id: 'red_string_key', label: '[E] Lấy Chìa Khóa Buộc Chỉ Đỏ', position: [5.22, 0.98, -1.22], minStep: 1, radius: 1.9 },
  { id: 'secret_chained_door', label: '[E] Mở Cửa Khóa Xích Đồng', position: [3.6, 1.25, -1.6], minStep: 1, radius: 2.1 },
];

export const INTRO_MONOLOGUE: DialogueLine[] = [
  {
    speaker: 'Minh Khang',
    portrait: 'concepts/character_minh_khang.jpg',
    text: 'Tháng Bảy năm 2002... Căn nhà gỗ này vẫn nồng mùi khói nhang cũ và đất ẩm.',
  },
  {
    speaker: 'Minh Khang',
    portrait: 'concepts/character_minh_khang.jpg',
    text: 'Bức thư chỉ có một chiếc lá bùa rách. Mình phải lấy cây Đèn Dầu ở hàng hiên trước khi trời tối hẳn.',
  },
];

export const CASSETTE_DIALOGUE: DialogueLine[] = [
  {
    speaker: 'Băng Ghi Âm · 14/07/1999',
    portrait: 'concepts/character_ba_tu.jpg',
    text: 'Khang ơi... nước mưa tràn vào bếp củi rồi. Con mở giùm bà cái chốt sắt ngoài cửa đi con...',
  },
  {
    speaker: 'Tiếng Bé An (Rão Băng)',
    portrait: 'concepts/character_be_an.jpg',
    text: 'Anh Hai cầm đèn pin soi vô góc bếp giùm em đi. Trong này khói cay mắt quá...',
  },
  {
    speaker: 'Minh Khang',
    portrait: 'concepts/character_minh_khang.jpg',
    text: 'Không... Đêm đó mình đã chạy ra bến xe trước khi trời sáng... Lốc lịch 1999 treo ở Gian Giữa có ghi lại!',
  },
];

export const CLIMAX_DIALOGUE: DialogueLine[] = [
  {
    speaker: 'Vong Khói Tàn',
    portrait: 'concepts/character_spirit_ash.jpg',
    text: 'Ba năm rồi... mày vẫn cầm cái chìa khóa chốt cửa mà không dám gọi tên nó sao?',
  },
  {
    speaker: 'Bé An (Vọng Từ Giếng Trời)',
    portrait: 'concepts/character_be_an.jpg',
    text: 'Anh Hai ơi... nếu anh gọi tên em, khói sẽ bay thẳng lên trời thôi.',
  },
];
