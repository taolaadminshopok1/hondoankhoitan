import React, { useCallback, useEffect, useState } from 'react';
import { CHARACTERS, ENDINGS, STORY_ACTS, STUDIO_ROLES } from './data/loreData';
import { ITEMS_CATALOG, LIGHTING_STATES, type LightingStateId } from './data/studioData';
import { SHADER_CATALOG } from './engine/shaders/shaderCatalog';
import { horrorAudio } from './engine/audio/HorrorAudioEngine';
import { AncestralHouseScene } from './scenes/AncestralHouseScene';
import { ItemFoundryScene } from './scenes/ItemFoundryScene';
import { VfxLabScene } from './scenes/VfxLabScene';
import {
  BookIcon,
  BrandMarkIcon,
  CodeIcon,
  CubeIcon,
  FlameIcon,
  HouseIcon,
  VolumeOffIcon,
  VolumeOnIcon,
} from './ui/Icons';

type StudioTab = 'bible' | 'house' | 'foundry' | 'vfx' | 'godot';

const assetUrl = (path: string) => `${import.meta.env.BASE_URL}${path}`;

export const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<StudioTab>('bible');
  const [lightingState, setLightingState] = useState<LightingStateId>('midnight_lamp');
  const [selectedItemId, setSelectedItemId] = useState<string>(ITEMS_CATALOG[0].id);
  const [audioOn, setAudioOn] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const notify = useCallback((msg: string) => {
    setToast(msg);
  }, []);

  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => setToast(null), 3200);
    return () => window.clearTimeout(t);
  }, [toast]);

  useEffect(() => {
    if (audioOn) {
      horrorAudio.applyState(lightingState);
    }
  }, [lightingState, audioOn]);

  useEffect(() => () => horrorAudio.dispose(), []);

  const toggleAudio = () => {
    if (audioOn) {
      horrorAudio.stop();
      setAudioOn(false);
      notify('Đã tắt âm thanh môi trường Web Audio.');
    } else {
      horrorAudio.start(lightingState);
      setAudioOn(true);
      notify('Đang phát Web Audio: mưa mái ngói, đèn tuýp 60Hz, gỗ lim & nhịp tim.');
    }
  };

  const handleInspectItem = (id: string) => {
    setSelectedItemId(id);
    setActiveTab('foundry');
  };

  return (
    <div className="studio-shell">
      {/* Persistent Obsidian Top Navigation Bar */}
      <header className="topbar">
        <div className="brand-group">
          <BrandMarkIcon size={26} />
          <div>
            <div className="brand-title">HỒN ĐOẠN KHÓI TÀN</div>
            <div className="brand-sub">Severed Soul · 3D Production Bible</div>
          </div>
        </div>

        <nav className="nav-tabs" aria-label="Studio navigation">
          <button
            type="button"
            id="tab-bible"
            className={`nav-tab ${activeTab === 'bible' ? 'active' : ''}`}
            onClick={() => setActiveTab('bible')}
          >
            <BookIcon size={14} /> Lore &amp; Bible
          </button>
          <button
            type="button"
            id="tab-house"
            className={`nav-tab ${activeTab === 'house' ? 'active' : ''}`}
            onClick={() => setActiveTab('house')}
          >
            <HouseIcon size={14} /> Ngôi Nhà 3D
          </button>
          <button
            type="button"
            id="tab-foundry"
            className={`nav-tab ${activeTab === 'foundry' ? 'active' : ''}`}
            onClick={() => setActiveTab('foundry')}
          >
            <CubeIcon size={14} /> Kho 14 Vật Phẩm .GLB
          </button>
          <button
            type="button"
            id="tab-vfx"
            className={`nav-tab ${activeTab === 'vfx' ? 'active' : ''}`}
            onClick={() => setActiveTab('vfx')}
          >
            <FlameIcon size={14} /> VFX Lab (6 Shaders)
          </button>
          <button
            type="button"
            id="tab-godot"
            className={`nav-tab ${activeTab === 'godot' ? 'active' : ''}`}
            onClick={() => setActiveTab('godot')}
          >
            <CodeIcon size={14} /> Godot 4 &amp; Pipeline
          </button>
        </nav>

        <div className="topbar-actions">
          <button type="button" className={`btn-ghost ${audioOn ? 'active' : ''}`} onClick={toggleAudio}>
            {audioOn ? <VolumeOnIcon size={15} /> : <VolumeOffIcon size={15} />}
            <span>{audioOn ? 'Âm Thanh Bật' : 'Âm Thanh Tắt'}</span>
          </button>
        </div>
      </header>

      {/* Main Content Stage */}
      <main className="workspace-body">
        {activeTab === 'bible' && (
          <div className="scroll-view">
            {/* Hero Banner */}
            <section className="hero-banner">
              <img
                src={assetUrl('concepts/key_art_altar.jpg')}
                alt="Gian giữa bàn thờ tổ tiên Hồn Đoạn Khói Tàn"
                className="hero-bg"
              />
              <div className="hero-scrim" />
              <div className="hero-content">
                <div className="eyebrow">Locked IP · An Trạch, Việt Nam (1994–2002) · Psychological Folk Horror</div>
                <h1 className="hero-h1">HỒN ĐOẠN KHÓI TÀN</h1>
                <div className="hero-en">Severed Soul: Fading Incense — Interactive 3D Production Bible</div>
                <p className="hero-desc">
                  Không dùng jumpscare rẻ tiền. Nỗi sợ được dệt từ ánh đèn tuýp 60Hz sụt áp, mùi khói nhang trầm cuộn ngược
                  lúc 03:17, kiến trúc nhà gỗ ba gian hai chái cổ và ký ức đứt đoạn của gia tộc họ Trần đêm mưa bão năm 1997.
                </p>
                <div className="hero-cta-row">
                  <button type="button" className="btn-primary" onClick={() => setActiveTab('house')}>
                    <HouseIcon size={15} /> Bước Vào Ngôi Nhà 3D
                  </button>
                  <button type="button" className="btn-ghost" onClick={() => setActiveTab('foundry')}>
                    <CubeIcon size={15} /> Mở Kho 14 Vật Phẩm .GLB
                  </button>
                  <button type="button" className="btn-ghost" onClick={() => setActiveTab('vfx')}>
                    <FlameIcon size={15} /> Thử 6 GLSL Shaders
                  </button>
                </div>
              </div>
            </section>

            {/* Environment & Architectural Blueprint */}
            <section className="content-wrap">
              <div className="section-header">
                <h2 className="section-title">Mặt Bằng Kiến Trúc &amp; Không Khí</h2>
                <span className="section-kicker">5 Khu Vực · 10 Lore Hotspots · 14m × 10m</span>
              </div>
              <div className="concept-split">
                <div className="blueprint-frame">
                  <img
                    src={assetUrl('concepts/ancestral_house_blueprint.svg')}
                    alt="Bản vẽ kỹ thuật mặt bằng nhà gỗ ba gian hai chái"
                  />
                </div>
                <div className="doc-card" style={{ padding: 0, overflow: 'hidden' }}>
                  <img
                    src={assetUrl('concepts/veranda_rain_1997.jpg')}
                    alt="Hiên trước sân gạch tàu ướt mưa đêm 1997"
                    style={{ width: '100%', height: 225, objectFit: 'cover', display: 'block' }}
                  />
                  <div style={{ padding: 18, display: 'flex', flexDirection: 'column', gap: 8 }}>
                    <span className="doc-card-label">Hiên Trước &amp; Sân Mưa · 1997</span>
                    <h3>Tỷ Lệ Thực 1 Unit = 1.0 Mét (Godot 4 Y-Up)</h3>
                    <p>
                      Toàn bộ 5 khu vực (Hiên Trước, Gian Giữa Bàn Thờ, Chái Trái Buồng Ngủ, Chái Phải Hành Lang Gương và Bếp Củi
                      Giếng Trời) được dựng hoàn toàn bằng vật liệu PBR thủ tục Canvas2D và xuất thẳng ra binary .GLB.
                    </p>
                  </div>
                </div>
              </div>
            </section>

            {/* Character Profiles */}
            <section className="content-wrap">
              <div className="section-header">
                <h2 className="section-title">Hồ Sơ Nhân Vật &amp; Thực Thể</h2>
                <span className="section-kicker">Canon Level: Established</span>
              </div>
              <div className="characters-grid">
                {CHARACTERS.map((ch) => (
                  <article key={ch.id} className="char-card">
                    <div className="char-portrait-wrap">
                      <img src={assetUrl(ch.portraitFile)} alt={ch.name} className="char-portrait" />
                    </div>
                    <div className="char-body">
                      <div className="char-role">{ch.role}</div>
                      <h3 className="char-name">{ch.name}</h3>
                      <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.64rem', color: 'var(--text-dim)' }}>
                        {ch.eraNote}
                      </div>
                      <p className="char-text">{ch.summary}</p>
                      <div className="char-quote">{ch.quote}</div>
                    </div>
                  </article>
                ))}
              </div>
            </section>

            {/* 3-Act Narrative & 3 Endings */}
            <section className="content-wrap">
              <div className="section-header">
                <h2 className="section-title">Cốt Truyện 3 Hồi &amp; 3 Kết Cục</h2>
                <span className="section-kicker">Ký Ức Đứt Đoạn · Không Chiến Đấu</span>
              </div>
              <div className="three-col-grid" style={{ marginBottom: 20 }}>
                {STORY_ACTS.map((act) => (
                  <article key={act.act} className="doc-card">
                    <span className="doc-card-label">
                      {act.act} · {act.stateName}
                    </span>
                    <h3>{act.title}</h3>
                    <p>{act.summary}</p>
                    <p style={{ color: '#e5a3a3', fontSize: '0.79rem', borderTop: '1px solid var(--border-subtle)', paddingTop: 10 }}>
                      {act.keyBeat}
                    </p>
                  </article>
                ))}
              </div>

              <div className="three-col-grid">
                {ENDINGS.map((end) => (
                  <article key={end.code} className="doc-card" style={{ borderColor: end.code === 'ENDING C' ? 'rgba(220,38,38,0.45)' : 'var(--border-subtle)' }}>
                    <span className="doc-card-label">
                      {end.code} · {end.tone}
                    </span>
                    <h3>
                      {end.titleVi} <span style={{ color: 'var(--text-muted)', fontStyle: 'italic', fontSize: '1.05rem' }}>({end.titleEn})</span>
                    </h3>
                    <p><strong>Điều kiện:</strong> {end.condition}</p>
                    <p>{end.outcome}</p>
                  </article>
                ))}
              </div>
            </section>
          </div>
        )}

        {activeTab === 'house' && (
          <AncestralHouseScene
            lightingState={lightingState}
            onChangeLighting={setLightingState}
            onInspectItem={handleInspectItem}
            onNotify={notify}
          />
        )}

        {activeTab === 'foundry' && (
          <ItemFoundryScene initialItemId={selectedItemId} onNotify={notify} />
        )}

        {activeTab === 'vfx' && <VfxLabScene onNotify={notify} />}

        {activeTab === 'godot' && (
          <div className="scroll-view">
            <div className="content-wrap">
              <div className="section-header">
                <h2 className="section-title">Quy Trình Studio &amp; Chuyển Đổi Godot 4.x</h2>
                <span className="section-kicker">Kế Thừa Từ Claude-Code-Game-Studios</span>
              </div>

              <div className="doc-card" style={{ marginBottom: 24 }}>
                <span className="doc-card-label">Cấu Trúc Phân Vai 3 Tầng (.studio/STUDIO_PIPELINE.md)</span>
                <table className="studio-table">
                  <thead>
                    <tr>
                      <th>Tầng</th>
                      <th>Vai Trò Studio</th>
                      <th>Trách Nhiệm &amp; Tiêu Chuẩn Gate</th>
                    </tr>
                  </thead>
                  <tbody>
                    {STUDIO_ROLES.map((r) => (
                      <tr key={r.role}>
                        <td style={{ fontFamily: 'var(--font-mono)', fontSize: '0.72rem', color: '#f87171', whiteSpace: 'nowrap' }}>{r.tier}</td>
                        <td style={{ fontWeight: 600, whiteSpace: 'nowrap' }}>{r.role}</td>
                        <td style={{ color: '#c9c3b8' }}>{r.scope}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="three-col-grid" style={{ marginBottom: 24 }}>
                {(['dusk_rain', 'midnight_lamp', 'ghost_hour'] as LightingStateId[]).map((sid) => {
                  const st = LIGHTING_STATES[sid];
                  return (
                    <article key={sid} className="doc-card">
                      <span className="doc-card-label">{st.actLabel} · {st.subtitle}</span>
                      <h3>{st.labelVi}</h3>
                      <div className="spec-row"><span className="spec-key">Fog Exp2</span><span className="spec-val">{st.fogHex} · {st.fogDensity}</span></div>
                      <div className="spec-row"><span className="spec-key">Đèn Tuýp / Đèn Dầu</span><span className="spec-val">{st.tubeIntensity} / {st.oilLampIntensity}</span></div>
                      <div className="spec-row"><span className="spec-key">Vong Khói Dissolve</span><span className="spec-val">{st.spiritDissolve}</span></div>
                      <div className="spec-row"><span className="spec-key">Audio BPM</span><span className="spec-val">{st.heartbeatBpm} BPM</span></div>
                    </article>
                  );
                })}
              </div>

              <div className="doc-card">
                <span className="doc-card-label">Bảng Chuyển Đổi 6 GLSL Shaders Sang Godot 4.x</span>
                <table className="studio-table">
                  <thead>
                    <tr>
                      <th>Mã</th>
                      <th>Hiệu Ứng</th>
                      <th>Godot 4 File</th>
                      <th>Ngân Sách GPU</th>
                    </tr>
                  </thead>
                  <tbody>
                    {SHADER_CATALOG.map((sh) => (
                      <tr key={sh.id}>
                        <td style={{ fontFamily: 'var(--font-mono)', color: '#f87171' }}>{sh.code}</td>
                        <td style={{ fontWeight: 500 }}>{sh.nameVi}</td>
                        <td style={{ fontFamily: 'var(--font-mono)', fontSize: '0.72rem' }}>{sh.godotFile}</td>
                        <td style={{ color: 'var(--text-muted)' }}>{sh.budget}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}
      </main>

      {toast && <div className="toast">{toast}</div>}
    </div>
  );
};
