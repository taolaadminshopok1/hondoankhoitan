/**
 * HauntDirector.ts
 * Orchestrates 5 international-standard subtle psychological horror events:
 * 1. mirror_apparition (0.55s behind-shoulder silhouette + gasp)
 * 2. corridor_flicker (3 tube stutters, entity advances 2m closer per flash)
 * 3. altar_blackout (candles snuff, front door slams, ash burst, red incense only)
 * 4. spatial_whisper (stereo L->R whisper, FOV kick, crimson pulse)
 * 5. gio_dan_shift (full crimson Giờ Dần transformation, Chromatic Aberration spike)
 */
import { horrorAudio } from '../audio/HorrorAudioEngine';

export type HauntEventId =
  | 'mirror_apparition'
  | 'corridor_flicker'
  | 'altar_blackout'
  | 'spatial_whisper'
  | 'gio_dan_shift';

export interface HauntRuntimeState {
  activeEvent: HauntEventId | null;
  cameraShake: number;
  fovKick: number;
  blackoutFactor: number; // 0 normal, 1 all lamps/candles off
  ashBurst: number; // 0..1 burst intensity
  chromaticOffset: number; // 0..0.008
  tubeForceOff: boolean;
  spiritOverridePos: [number, number, number] | null;
  spiritOverrideDissolve: number | null;
}

export const INITIAL_HAUNT_STATE: HauntRuntimeState = {
  activeEvent: null,
  cameraShake: 0,
  fovKick: 0,
  blackoutFactor: 0,
  ashBurst: 0,
  chromaticOffset: 0.0005,
  tubeForceOff: false,
  spiritOverridePos: null,
  spiritOverrideDissolve: null,
};

export interface HauntMeta {
  id: HauntEventId;
  code: string;
  nameVi: string;
  desc: string;
  durationSec: number;
}

export const HAUNT_CATALOG: HauntMeta[] = [
  {
    id: 'mirror_apparition',
    code: 'HNT-01',
    nameVi: 'Ảo Ảnh Trong Gương',
    desc: 'Bóng Vong Khói Tàn thoáng hiện sau lưng 0.55 giây kèm tiếng thở giật.',
    durationSec: 1.4,
  },
  {
    id: 'corridor_flicker',
    code: 'HNT-02',
    nameVi: 'Đèn Tuýp Nhấp Nháy',
    desc: '3 nhịp tắt/sáng liên tiếp — thực thể dịch lại gần 2m mỗi nhịp rồi biến mất.',
    durationSec: 2.8,
  },
  {
    id: 'altar_blackout',
    code: 'HNT-03',
    nameVi: 'Sập Cửa & Tắt Nến',
    desc: 'Toàn bộ đèn dầu & nến tắt phụt, cửa đóng sầm, chỉ còn 3 đầu nhang đỏ rực.',
    durationSec: 3.4,
  },
  {
    id: 'spatial_whisper',
    code: 'HNT-04',
    nameVi: 'Thì Thầm Sau Gáy',
    desc: 'Âm thanh stereo lia từ tai trái sang phải, FOV co giật và tim đập dồn.',
    durationSec: 2.6,
  },
  {
    id: 'gio_dan_shift',
    code: 'HNT-05',
    nameVi: 'Cao Trào Giờ Dần',
    desc: 'Toàn cảnh nhuộm đỏ thẫm, tro bay ngược trọng lực, Chromatic Aberration tăng cao.',
    durationSec: 4.0,
  },
];

export class HauntDirector {
  private activeId: HauntEventId | null = null;
  private elapsed = 0;
  private duration = 0;

  public trigger(id: HauntEventId): void {
    this.activeId = id;
    this.elapsed = 0;
    const meta = HAUNT_CATALOG.find((h) => h.id === id);
    this.duration = meta?.durationSec ?? 2.5;

    if (id === 'mirror_apparition') {
      horrorAudio.playSubDrop();
      horrorAudio.playSpatialWhisper();
    } else if (id === 'corridor_flicker') {
      horrorAudio.playFlashlightClick();
      horrorAudio.playSubDrop();
    } else if (id === 'altar_blackout') {
      horrorAudio.playDoorSlam();
    } else if (id === 'spatial_whisper') {
      horrorAudio.playSpatialWhisper();
    } else if (id === 'gio_dan_shift') {
      horrorAudio.playBronzeBell();
      horrorAudio.playSubDrop();
    }
  }

  public getActiveId(): HauntEventId | null {
    return this.activeId;
  }

  public update(dt: number): HauntRuntimeState {
    if (!this.activeId) return { ...INITIAL_HAUNT_STATE };
    this.elapsed += dt;
    const t = this.elapsed;

    if (t >= this.duration) {
      this.activeId = null;
      return { ...INITIAL_HAUNT_STATE };
    }

    const prog = t / this.duration;
    const st: HauntRuntimeState = { ...INITIAL_HAUNT_STATE, activeEvent: this.activeId };

    if (this.activeId === 'mirror_apparition') {
      const flash = t < 0.55;
      st.spiritOverridePos = flash ? [-5.2, 0.08, 0.58] : null;
      st.spiritOverrideDissolve = flash ? 0.14 : 0.98;
      st.chromaticOffset = flash ? 0.0045 : 0.001;
      st.fovKick = flash ? -5.0 : 0;
      st.cameraShake = Math.max(0, 0.03 * (1 - prog));
    } else if (this.activeId === 'corridor_flicker') {
      // 3 distinct stutters bringing entity 2m closer each flash
      const step = Math.floor(t / 0.85);
      const local = (t % 0.85) / 0.85;
      st.tubeForceOff = local < 0.42;
      const zPos = step === 0 ? -1.4 : step === 1 ? 0.45 : 2.15;
      st.spiritOverridePos = step < 3 ? [0.0, 0.08, zPos] : null;
      st.spiritOverrideDissolve = local >= 0.42 ? 0.16 : 0.95;
      st.chromaticOffset = local >= 0.42 ? 0.004 : 0.0012;
      st.cameraShake = local >= 0.42 ? 0.025 : 0.0;
    } else if (this.activeId === 'altar_blackout') {
      st.blackoutFactor = t < 2.6 ? 1.0 : Math.max(0, 1 - (t - 2.6) / 0.8);
      st.cameraShake = Math.max(0, 0.065 * Math.exp(-t * 2.2));
      st.ashBurst = Math.max(0, 1 - prog);
      st.fovKick = -4.5 * Math.exp(-t * 1.8);
      st.chromaticOffset = 0.0038 * (1 - prog);
    } else if (this.activeId === 'spatial_whisper') {
      st.fovKick = Math.sin(prog * Math.PI) * -6.5;
      st.cameraShake = Math.sin(prog * Math.PI) * 0.018;
      st.chromaticOffset = 0.0015 + Math.sin(prog * Math.PI) * 0.0055;
    } else if (this.activeId === 'gio_dan_shift') {
      st.ashBurst = 0.85;
      st.chromaticOffset = 0.0048;
      st.cameraShake = 0.016;
      st.spiritOverridePos = [0.0, 0.08, -0.55];
      st.spiritOverrideDissolve = 0.12;
    }

    return st;
  }
}
