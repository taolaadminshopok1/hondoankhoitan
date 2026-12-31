import rawCatalog from '../../../docs/03-assets-catalog/ITEMS_3D_DATABASE.json';

export type LightingStateId = 'dusk_rain' | 'midnight_lamp' | 'ghost_hour';

export type ItemCategory = 'ritual' | 'lighting' | 'memory' | 'key_item' | 'evidence' | 'prop';

export type ZoneId =
  | 'zone_veranda'
  | 'zone_altar'
  | 'zone_bedroom'
  | 'zone_mirror_hall'
  | 'zone_kitchen_skylight';

export interface Item3DEntry {
  id: string;
  nameVi: string;
  nameEn: string;
  category: ItemCategory;
  zoneId: ZoneId;
  eraYear: number;
  canonLevel: string;
  dimensionsM: { width: number; height: number; depth: number };
  pbrSpecs: {
    primaryMaterial: string;
    metalness: number;
    roughness: number;
    secondaryMaterial: string;
    emissiveHex: string;
  };
  loreSummary: string;
  storyClue: string;
  godotImportNotes: string;
}

// Wire-format DTO mapping boundary per studio data-files convention:
// JSON stays snake_case as cross-engine contract, TS code consumes camelCase.
export const ITEMS_CATALOG: Item3DEntry[] = rawCatalog.items.map((item) => ({
  id: item.id,
  nameVi: item.name_vi,
  nameEn: item.name_en,
  category: item.category as ItemCategory,
  zoneId: item.zone_id as ZoneId,
  eraYear: item.era_year,
  canonLevel: item.canon_level,
  dimensionsM: {
    width: item.dimensions_m.width,
    height: item.dimensions_m.height,
    depth: item.dimensions_m.depth,
  },
  pbrSpecs: {
    primaryMaterial: item.pbr_specs.primary_material,
    metalness: item.pbr_specs.metalness,
    roughness: item.pbr_specs.roughness,
    secondaryMaterial: item.pbr_specs.secondary_material,
    emissiveHex: item.pbr_specs.emissive_hex,
  },
  loreSummary: item.lore_summary,
  storyClue: item.story_clue,
  godotImportNotes: item.godot_import_notes,
}));

export const ITEM_CATEGORY_LABELS: Record<ItemCategory, string> = {
  ritual: 'Nghi Lễ & Tâm Linh',
  lighting: 'Nguồn Sáng',
  memory: 'Ký Ức Gia Đình',
  key_item: 'Chìa Khóa Cốt Truyện',
  evidence: 'Chứng Cứ 1997',
  prop: 'Đạo Cụ Kiến Trúc',
};

export const ZONE_LABELS: Record<ZoneId, string> = {
  zone_veranda: 'Hiên Trước & Sân Mưa',
  zone_altar: 'Gian Giữa — Bàn Thờ',
  zone_bedroom: 'Chái Trái — Buồng Ngủ',
  zone_mirror_hall: 'Chái Phải — Hành Lang Gương',
  zone_kitchen_skylight: 'Bếp Củi & Giếng Trời',
};

export interface LightingStateConfig {
  id: LightingStateId;
  labelVi: string;
  subtitle: string;
  actLabel: string;
  bgHex: string;
  fogHex: string;
  fogDensity: number;
  ambientHex: string;
  ambientIntensity: number;
  moonHex: string;
  moonIntensity: number;
  tubeHex: string;
  tubeIntensity: number;
  oilLampHex: string;
  oilLampIntensity: number;
  smokeReverse: number;
  spiritDissolve: number;
  crtCurse: number;
  emberLift: number;
  heartbeatBpm: number;
  vignetteStrength: number;
  crimsonEdge: number;
  rainDensity: number;
  whisperText: string;
}

export const LIGHTING_STATES: Record<LightingStateId, LightingStateConfig> = {
  dusk_rain: {
    id: 'dusk_rain',
    labelVi: 'Chập Tối Mưa Rơi',
    subtitle: '18:45 · Năm 2002',
    actLabel: 'Hồi I',
    bgHex: '#0C1117',
    fogHex: '#0F151D',
    fogDensity: 0.044,
    ambientHex: '#334252',
    ambientIntensity: 0.58,
    moonHex: '#6F92B2',
    moonIntensity: 1.55,
    tubeHex: '#9FD1C5',
    tubeIntensity: 2.4,
    oilLampHex: '#E0821B',
    oilLampIntensity: 1.85,
    smokeReverse: 0.0,
    spiritDissolve: 0.96,
    crtCurse: 0.15,
    emberLift: 0.18,
    heartbeatBpm: 0,
    vignetteStrength: 0.34,
    crimsonEdge: 0.0,
    rainDensity: 0.85,
    whisperText: 'Cơn mưa chiều tạnh chậm. Đèn tuýp 1.2m vẫn rè 60Hz giữa gian giữa.',
  },
  midnight_lamp: {
    id: 'midnight_lamp',
    labelVi: 'Nửa Đêm Đèn Dầu',
    subtitle: '23:55 · Ký Ức 1997',
    actLabel: 'Hồi II',
    bgHex: '#090708',
    fogHex: '#0D0909',
    fogDensity: 0.062,
    ambientHex: '#251D1B',
    ambientIntensity: 0.34,
    moonHex: '#435C7A',
    moonIntensity: 0.72,
    tubeHex: '#6D9992',
    tubeIntensity: 0.42,
    oilLampHex: '#EA7A12',
    oilLampIntensity: 3.45,
    smokeReverse: 0.42,
    spiritDissolve: 0.58,
    crtCurse: 0.58,
    emberLift: 0.55,
    heartbeatBpm: 64,
    vignetteStrength: 0.58,
    crimsonEdge: 0.22,
    rainDensity: 1.0,
    whisperText: 'Điện lưới sụt áp. Ngọn đèn dầu kéo dài bóng cột gỗ lim thành hình người cúi đầu.',
  },
  ghost_hour: {
    id: 'ghost_hour',
    labelVi: 'Giờ Dần Cõi Âm',
    subtitle: '03:17 · Biên Giới Âm Dương',
    actLabel: 'Hồi III',
    bgHex: '#060304',
    fogHex: '#090406',
    fogDensity: 0.078,
    ambientHex: '#1F1114',
    ambientIntensity: 0.24,
    moonHex: '#692935',
    moonIntensity: 0.65,
    tubeHex: '#52605E',
    tubeIntensity: 0.0,
    oilLampHex: '#DC2626',
    oilLampIntensity: 3.85,
    smokeReverse: 1.0,
    spiritDissolve: 0.16,
    crtCurse: 1.0,
    emberLift: 1.0,
    heartbeatBpm: 92,
    vignetteStrength: 0.82,
    crimsonEdge: 0.62,
    rainDensity: 0.65,
    whisperText: '03:17. Khói nhang cuộn ngược xuống mặt gạch tàu. Vong Khói Tàn đã rời khỏi bóng tối.',
  },
};

export interface LoreHotspot {
  id: string;
  indexLabel: string;
  title: string;
  zoneId: ZoneId;
  position: [number, number, number];
  linkedItemId?: string;
  excerpt: string;
  hiddenNote: string;
  dialogueQuote: string;
}

export const LORE_HOTSPOTS: LoreHotspot[] = [
  {
    id: 'hs_01_cua_buc_ban',
    indexLabel: '01',
    title: 'Cửa Bức Bàn Hé Mở',
    zoneId: 'zone_veranda',
    position: [0.0, 1.42, 2.24],
    linkedItemId: 'chia_khoa_dong_gi',
    excerpt: 'Hai cánh cửa gỗ lim khép hờ vừa đủ một vệt ánh vàng từ bàn thờ hắt ra nền gạch tàu ướt.',
    hiddenNote: 'Chốt gỗ trong bị cào xước nhiều vết song song từ năm 1997.',
    dialogueQuote: '"Chẳng có ai ở đây suốt năm năm rồi... sao chốt cửa lại mở sẵn?"',
  },
  {
    id: 'hs_02_bat_huong',
    indexLabel: '02',
    title: 'Bát Hương Đồng Cổ',
    zoneId: 'zone_altar',
    position: [0.0, 1.42, -1.08],
    linkedItemId: 'bat_huong_co',
    excerpt: 'Ba nén nhang đen cắm lệch về bên trái. Đầu tàn đỏ cháy sáng nhưng không rụng tro.',
    hiddenNote: 'Nghi lễ trấn hồn sai cách khiến khói bị giam trong năm gian nhà gỗ.',
    dialogueQuote: '"Đừng thắp thêm hương nữa con ạ. Khói nó không lên trời được đâu..."',
  },
  {
    id: 'hs_03_di_anh',
    indexLabel: '03',
    title: 'Di Ảnh Bà Tư Bị Rách',
    zoneId: 'zone_altar',
    position: [0.0, 2.08, -1.52],
    linkedItemId: 'di_anh_rach',
    excerpt: 'Mặt kính khung ảnh đóng bụi dày nhưng vết rạch ngay đôi mắt còn hằn rõ sáp nến khô.',
    hiddenNote: 'Bà Tư tự rạch ảnh năm 1998 vì không thể đối diện ánh mắt của chính mình.',
    dialogueQuote: '"Mắt người trong ảnh... bị cào từ mặt sau tờ giấy dó."',
  },
  {
    id: 'hs_04_dong_ho',
    indexLabel: '04',
    title: 'Đồng Hồ Quả Lắc 03:17',
    zoneId: 'zone_altar',
    position: [2.25, 1.82, 0.3],
    linkedItemId: 'dong_ho_qua_lac',
    excerpt: 'Kim giờ và kim phút gỉ dính cứng tại 03:17 — đúng khoảnh khắc mái bếp sập đêm bão.',
    hiddenNote: 'Nếu ở lại đủ lâu trong Giờ Dần, nhịp quả lắc đồng bộ với nhịp tim Minh Khang.',
    dialogueQuote: '"Đồng hồ chết từ lâu rồi, vậy thứ gì vừa tích tắc sau lưng mình?"',
  },
  {
    id: 'hs_05_bup_be',
    indexLabel: '05',
    title: 'Búp Bê Vải Của Bé An',
    zoneId: 'zone_bedroom',
    position: [-4.45, 0.92, 0.15],
    linkedItemId: 'bup_be_vai_be_an',
    excerpt: 'Nằm ngay ngắn trên mép giường chiếu cói. Một bên mắt cúc rơi mất, cổ tay quấn chỉ đỏ.',
    hiddenNote: 'Vạt áo vải dính tro đen lấy từ bếp củi sau nhà.',
    dialogueQuote: '"Anh Hai cầm đèn pin soi vô góc bếp giùm em đi. Khói cay mắt quá."',
  },
  {
    id: 'hs_06_tu_ao',
    indexLabel: '06',
    title: 'Tủ Áo Gỗ 2 Cánh Hé',
    zoneId: 'zone_bedroom',
    position: [-5.65, 1.38, 1.15],
    linkedItemId: 'bua_giay_do',
    excerpt: 'Cánh tủ bên trái mở rộng đúng một bàn tay. Mùi dầu gió lẫn mùi giấy dó cháy lan ra ngoài.',
    hiddenNote: 'Một mảnh bùa trấn bị xé dở giắt sâu trong túi áo bà ba nâu.',
    dialogueQuote: '"Cái tủ này không khóa, nhưng sao mở ra lại lạnh buốt sống lưng."',
  },
  {
    id: 'hs_07_cassette',
    indexLabel: '07',
    title: 'Băng Cassette 1997',
    zoneId: 'zone_mirror_hall',
    position: [3.65, 1.05, -1.25],
    linkedItemId: 'cassette_khoc_dem',
    excerpt: 'Đặt trên kệ gỗ sát Hành Lang Gương. Hai trục cuốn rối dây băng màu nâu sẫm.',
    hiddenNote: 'Chứa bản ghi cuối cùng trước khi điện thoại bàn tắt ngấm đêm 14/7.',
    dialogueQuote: '"Khang ơi, nước mưa tràn vô bếp rồi... Con mở giùm bà cái chốt cửa đi con..."',
  },
  {
    id: 'hs_08_tivi_crt',
    indexLabel: '08',
    title: 'Tivi CRT Nhiễu Đỏ',
    zoneId: 'zone_mirror_hall',
    position: [4.45, 0.96, 1.15],
    linkedItemId: 'guong_dong_bat_quai',
    excerpt: 'Không hề cắm vào ổ điện, nhưng màn hình lồi 21 inch vẫn rít sóng cao tần.',
    hiddenNote: 'Ở Giờ Dần, bóng nhiễu phác ra dáng một bàn tay gài then cửa từ phía ngoài.',
    dialogueQuote: '"Phích cắm còn nằm dưới đất... vậy ai đang bật tivi?"',
  },
  {
    id: 'hs_09_bep_cui',
    indexLabel: '09',
    title: 'Bếp Gạch Cháy Sém',
    zoneId: 'zone_kitchen_skylight',
    position: [-4.95, 0.95, -3.55],
    linkedItemId: 'so_gia_pha_chay_xem',
    excerpt: 'Nồi đất nứt đôi trên tro lạnh. Xà gỗ phía trên bám vết muội đen chạy ngược lên mái.',
    hiddenNote: 'Sự thật của năm 1997: không có ác quỷ nào chốt cửa — chỉ có sự bỏ chạy trong sợ hãi.',
    dialogueQuote: '"Không phải lỗi của mình... Mình đã chạy ra bến xe trước khi trời sáng..."',
  },
  {
    id: 'hs_10_bat_com',
    indexLabel: '10',
    title: 'Bát Cơm Cúng Đũa Đứng',
    zoneId: 'zone_kitchen_skylight',
    position: [4.45, 0.94, -3.45],
    linkedItemId: 'bat_com_cung_cung',
    excerpt: 'Bát sứ hoa xanh đặt giữa bàn gỗ lạnh. Đôi đũa tre cắm thẳng đứng hướng thẳng vào người đứng xem.',
    hiddenNote: 'Vật phẩm neo của Kết cục B (Vòng Lặp) nếu người chơi từ chối đối diện tội lỗi.',
    dialogueQuote: '"Anh Hai ơi, sao bát cơm trên bàn lại cắm đôi đũa đứng vậy?"',
  },
];
