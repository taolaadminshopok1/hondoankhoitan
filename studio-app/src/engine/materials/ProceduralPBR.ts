/**
 * ProceduralPBR.ts
 * Generates deterministic Canvas2D PBR textures (albedo map, roughnessMap, bumpMap)
 * for 1990s Vietnamese folk-horror architecture and props.
 * Zero external image dependencies — cached singleton for strict GPU memory discipline.
 */
import * as THREE from 'three';

export interface PBRMaterialBundle {
  goLim: THREE.MeshStandardMaterial;
  goLimDark: THREE.MeshStandardMaterial;
  sonThepVang: THREE.MeshStandardMaterial;
  vangCu: THREE.MeshStandardMaterial;
  gachTau: THREE.MeshStandardMaterial;
  tuongVoi: THREE.MeshStandardMaterial;
  dongGi: THREE.MeshStandardMaterial;
  giayDo: THREE.MeshStandardMaterial;
  ngoiAmDuong: THREE.MeshStandardMaterial;
  xiMangAm: THREE.MeshStandardMaterial;
  satRi: THREE.MeshStandardMaterial;
  chieuCoi: THREE.MeshStandardMaterial;
  suCu: THREE.MeshStandardMaterial;
  vaiTho: THREE.MeshStandardMaterial;
  daReu: THREE.MeshStandardMaterial;
}

function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function makeCanvas(size = 256): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  return [canvas, ctx];
}

function wrapTex(
  canvas: HTMLCanvasElement,
  repeatX = 1,
  repeatY = 1,
  isColor = true
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.anisotropy = 4;
  tex.colorSpace = isColor ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function buildWoodTextures(seed: number, darkTone: boolean) {
  const size = 256;
  const [cMap, ctx] = makeCanvas(size);
  const [cBump, bCtx] = makeCanvas(size);
  const rand = mulberry32(seed);

  ctx.fillStyle = darkTone ? '#241711' : '#3E261B';
  ctx.fillRect(0, 0, size, size);
  bCtx.fillStyle = '#7A7A7A';
  bCtx.fillRect(0, 0, size, size);

  // Wood planks
  const planks = 4;
  const pw = size / planks;
  for (let p = 0; p < planks; p++) {
    const shade = (rand() - 0.5) * 16;
    const baseR = (darkTone ? 38 : 66) + shade;
    const baseG = (darkTone ? 23 : 40) + shade * 0.65;
    const baseB = (darkTone ? 16 : 28) + shade * 0.45;
    ctx.fillStyle = `rgb(${baseR},${baseG},${baseB})`;
    ctx.fillRect(p * pw, 0, pw, size);

    // Fibrous lim wood grain
    for (let i = 0; i < 65; i++) {
      const x = p * pw + rand() * pw;
      const alpha = 0.08 + rand() * 0.16;
      ctx.strokeStyle = rand() > 0.4 ? `rgba(18,10,6,${alpha})` : `rgba(110,74,52,${alpha * 0.6})`;
      ctx.lineWidth = 0.8 + rand() * 1.4;
      ctx.beginPath();
      ctx.moveTo(x, 0);
      for (let y = 0; y <= size; y += 32) {
        const wobble = Math.sin(y * 0.04 + i) * (1.2 + rand() * 1.6);
        ctx.lineTo(x + wobble, y);
      }
      ctx.stroke();

      bCtx.strokeStyle = rand() > 0.5 ? `rgba(40,40,40,0.22)` : `rgba(170,170,170,0.16)`;
      bCtx.lineWidth = 1;
      bCtx.beginPath();
      bCtx.moveTo(x, 0);
      bCtx.lineTo(x + (rand() - 0.5) * 3, size);
      bCtx.stroke();
    }

    // Plank seam
    ctx.fillStyle = 'rgba(10,6,4,0.82)';
    ctx.fillRect(p * pw, 0, 2, size);
    bCtx.fillStyle = '#181818';
    bCtx.fillRect(p * pw, 0, 2.5, size);
  }

  return {
    map: wrapTex(cMap, 2, 2, true),
    bumpMap: wrapTex(cBump, 2, 2, false),
  };
}

function buildTerracottaTileTextures() {
  const size = 256;
  const [cMap, ctx] = makeCanvas(size);
  const [cRough, rCtx] = makeCanvas(size);
  const [cBump, bCtx] = makeCanvas(size);
  const rand = mulberry32(4099);

  // Dark damp mortar bed
  ctx.fillStyle = '#1D1815';
  ctx.fillRect(0, 0, size, size);
  rCtx.fillStyle = '#E0E0E0';
  rCtx.fillRect(0, 0, size, size);
  bCtx.fillStyle = '#202020';
  bCtx.fillRect(0, 0, size, size);

  const tiles = 4;
  const step = size / tiles;
  const gap = 4;
  for (let row = 0; row < tiles; row++) {
    for (let col = 0; col < tiles; col++) {
      const tx = col * step + gap;
      const ty = row * step + gap;
      const tw = step - gap * 2;
      const damp = rand();
      const r = Math.floor(82 + rand() * 34 - damp * 18);
      const g = Math.floor(42 + rand() * 20 - damp * 10);
      const b = Math.floor(30 + rand() * 14 - damp * 6);
      ctx.fillStyle = `rgb(${r},${g},${b})`;
      ctx.fillRect(tx, ty, tw, tw);

      // Subtle grime/moss patches along edges
      const moss = ctx.createRadialGradient(
        tx + rand() * tw,
        ty + rand() * tw,
        4,
        tx + tw * 0.5,
        ty + tw * 0.5,
        tw * 0.8
      );
      moss.addColorStop(0, `rgba(22,26,18,${0.18 + damp * 0.25})`);
      moss.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = moss;
      ctx.fillRect(tx, ty, tw, tw);

      // Wet sheen variation in roughnessMap
      const roughVal = Math.floor(70 + (1 - damp) * 125);
      rCtx.fillStyle = `rgb(${roughVal},${roughVal},${roughVal})`;
      rCtx.fillRect(tx, ty, tw, tw);

      bCtx.fillStyle = '#B8B8B8';
      bCtx.fillRect(tx, ty, tw, tw);

      // Specular puddle spots
      if (rand() > 0.45) {
        const px = tx + rand() * tw * 0.7;
        const py = ty + rand() * tw * 0.7;
        const pr = 8 + rand() * 16;
        const pg = rCtx.createRadialGradient(px, py, 2, px, py, pr);
        pg.addColorStop(0, 'rgba(38,38,38,0.85)');
        pg.addColorStop(1, 'rgba(130,130,130,0)');
        rCtx.fillStyle = pg;
        rCtx.fillRect(tx, ty, tw, tw);
      }
    }
  }

  return {
    map: wrapTex(cMap, 5, 4, true),
    roughnessMap: wrapTex(cRough, 5, 4, false),
    bumpMap: wrapTex(cBump, 5, 4, false),
  };
}

function buildLimeWallTextures() {
  const size = 256;
  const [cMap, ctx] = makeCanvas(size);
  const [cBump, bCtx] = makeCanvas(size);
  const rand = mulberry32(9911);

  const grad = ctx.createLinearGradient(0, 0, 0, size);
  grad.addColorStop(0, '#8A806C');
  grad.addColorStop(0.68, '#7A715F');
  grad.addColorStop(1, '#3D372E'); // damp floor mold rising
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  bCtx.fillStyle = '#888888';
  bCtx.fillRect(0, 0, size, size);

  // Water stains & peeling mold blotches
  for (let i = 0; i < 120; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const rad = 6 + rand() * 28;
    const isBottomMold = y > size * 0.62;
    const g = ctx.createRadialGradient(x, y, 1, x, y, rad);
    g.addColorStop(
      0,
      isBottomMold
        ? `rgba(26,28,22,${0.18 + rand() * 0.34})`
        : `rgba(52,44,33,${0.08 + rand() * 0.16})`
    );
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.fillRect(x - rad, y - rad, rad * 2, rad * 2);

    bCtx.fillStyle = rand() > 0.5 ? 'rgba(60,60,60,0.2)' : 'rgba(190,190,190,0.16)';
    bCtx.beginPath();
    bCtx.arc(x, y, rad * 0.35, 0, Math.PI * 2);
    bCtx.fill();
  }

  // Hairline plaster cracks
  ctx.strokeStyle = 'rgba(28,24,20,0.5)';
  bCtx.strokeStyle = 'rgba(20,20,20,0.7)';
  for (let c = 0; c < 6; c++) {
    let cx = rand() * size;
    let cy = rand() * size * 0.6;
    ctx.beginPath();
    bCtx.beginPath();
    ctx.moveTo(cx, cy);
    bCtx.moveTo(cx, cy);
    for (let s = 0; s < 6; s++) {
      cx += (rand() - 0.5) * 28;
      cy += 10 + rand() * 18;
      ctx.lineTo(cx, cy);
      bCtx.lineTo(cx, cy);
    }
    ctx.lineWidth = 0.8 + rand() * 0.8;
    ctx.stroke();
    bCtx.stroke();
  }

  return {
    map: wrapTex(cMap, 2, 1, true),
    bumpMap: wrapTex(cBump, 2, 1, false),
  };
}

function buildBronzeTextures() {
  const size = 256;
  const [cMap, ctx] = makeCanvas(size);
  const [cRough, rCtx] = makeCanvas(size);
  const rand = mulberry32(2026);

  ctx.fillStyle = '#5F4C2B';
  ctx.fillRect(0, 0, size, size);
  rCtx.fillStyle = '#6A6A6A';
  rCtx.fillRect(0, 0, size, size);

  for (let i = 0; i < 240; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const r = 4 + rand() * 18;
    const patina = rand() > 0.72;
    ctx.fillStyle = patina
      ? `rgba(60,88,74,${0.18 + rand() * 0.25})`
      : `rgba(116,90,46,${0.14 + rand() * 0.22})`;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();

    rCtx.fillStyle = patina ? 'rgba(190,190,190,0.45)' : 'rgba(65,65,65,0.28)';
    rCtx.beginPath();
    rCtx.arc(x, y, r, 0, Math.PI * 2);
    rCtx.fill();
  }

  return {
    map: wrapTex(cMap, 1, 1, true),
    roughnessMap: wrapTex(cRough, 1, 1, false),
  };
}

function buildRoofTileTextures() {
  const size = 256;
  const [cMap, ctx] = makeCanvas(size);
  const [cBump, bCtx] = makeCanvas(size);
  const rand = mulberry32(7731);

  ctx.fillStyle = '#2B211E';
  ctx.fillRect(0, 0, size, size);
  bCtx.fillStyle = '#303030';
  bCtx.fillRect(0, 0, size, size);

  const cols = 8;
  const rows = 8;
  const cw = size / cols;
  const rh = size / rows;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const shade = rand() * 18;
      ctx.fillStyle = `rgb(${56 + shade},${39 + shade * 0.7},${34 + shade * 0.6})`;
      ctx.fillRect(c * cw + 1, r * rh + 1, cw - 2, rh - 2);
      const grad = bCtx.createLinearGradient(c * cw, 0, (c + 1) * cw, 0);
      grad.addColorStop(0, '#303030');
      grad.addColorStop(0.5, '#DCDCDC');
      grad.addColorStop(1, '#303030');
      bCtx.fillStyle = grad;
      bCtx.fillRect(c * cw, r * rh, cw, rh - 2);
    }
  }

  return {
    map: wrapTex(cMap, 6, 4, true),
    bumpMap: wrapTex(cBump, 6, 4, false),
  };
}

function buildDoPaperTexture() {
  const size = 256;
  const [cMap, ctx] = makeCanvas(size);
  const rand = mulberry32(1997);
  ctx.fillStyle = '#C9B37E';
  ctx.fillRect(0, 0, size, size);
  for (let i = 0; i < 320; i++) {
    ctx.strokeStyle = `rgba(92,70,40,${0.08 + rand() * 0.14})`;
    ctx.lineWidth = 0.6 + rand() * 1.1;
    const x = rand() * size;
    const y = rand() * size;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + (rand() - 0.5) * 28, y + (rand() - 0.5) * 20);
    ctx.stroke();
  }
  return wrapTex(cMap, 1, 1, true);
}

function buildSedgeMatTexture() {
  const size = 256;
  const [cMap, ctx] = makeCanvas(size);
  const rand = mulberry32(5120);
  ctx.fillStyle = '#8F7A52';
  ctx.fillRect(0, 0, size, size);
  for (let y = 0; y < size; y += 4) {
    ctx.fillStyle = y % 8 === 0 ? 'rgba(65,52,32,0.34)' : 'rgba(175,152,102,0.22)';
    ctx.fillRect(0, y, size, 2);
  }
  for (let x = 0; x < size; x += 12) {
    ctx.fillStyle = `rgba(55,44,28,${0.18 + rand() * 0.18})`;
    ctx.fillRect(x, 0, 1.5, size);
  }
  return wrapTex(cMap, 2, 2, true);
}

let cachedBundle: PBRMaterialBundle | null = null;

export function getPBRMaterials(): PBRMaterialBundle {
  if (cachedBundle) return cachedBundle;

  const wood = buildWoodTextures(101, false);
  const woodDark = buildWoodTextures(202, true);
  const tile = buildTerracottaTileTextures();
  const wall = buildLimeWallTextures();
  const bronze = buildBronzeTextures();
  const roof = buildRoofTileTextures();
  const doPaper = buildDoPaperTexture();
  const matTex = buildSedgeMatTexture();

  cachedBundle = {
    goLim: new THREE.MeshStandardMaterial({
      name: 'mat_go_lim',
      map: wood.map,
      bumpMap: wood.bumpMap,
      bumpScale: 0.018,
      roughness: 0.82,
      metalness: 0.02,
    }),
    goLimDark: new THREE.MeshStandardMaterial({
      name: 'mat_go_lim_dark',
      map: woodDark.map,
      bumpMap: woodDark.bumpMap,
      bumpScale: 0.022,
      roughness: 0.76,
      metalness: 0.04,
    }),
    sonThepVang: new THREE.MeshStandardMaterial({
      name: 'mat_son_thep_vang',
      color: new THREE.Color('#5A1414'),
      bumpMap: wood.bumpMap,
      bumpScale: 0.012,
      roughness: 0.56,
      metalness: 0.12,
    }),
    vangCu: new THREE.MeshStandardMaterial({
      name: 'mat_vang_cu',
      color: new THREE.Color('#A6833A'),
      roughness: 0.38,
      metalness: 0.84,
    }),
    gachTau: new THREE.MeshStandardMaterial({
      name: 'mat_gach_tau',
      map: tile.map,
      roughnessMap: tile.roughnessMap,
      bumpMap: tile.bumpMap,
      bumpScale: 0.025,
      roughness: 0.72,
      metalness: 0.04,
    }),
    tuongVoi: new THREE.MeshStandardMaterial({
      name: 'mat_tuong_voi',
      map: wall.map,
      bumpMap: wall.bumpMap,
      bumpScale: 0.024,
      roughness: 0.94,
      metalness: 0.0,
    }),
    dongGi: new THREE.MeshStandardMaterial({
      name: 'mat_dong_gi',
      map: bronze.map,
      roughnessMap: bronze.roughnessMap,
      roughness: 0.44,
      metalness: 0.88,
    }),
    giayDo: new THREE.MeshStandardMaterial({
      name: 'mat_giay_do',
      map: doPaper,
      roughness: 0.95,
      metalness: 0.0,
      side: THREE.DoubleSide,
    }),
    ngoiAmDuong: new THREE.MeshStandardMaterial({
      name: 'mat_ngoi_am_duong',
      map: roof.map,
      bumpMap: roof.bumpMap,
      bumpScale: 0.055,
      roughness: 0.78,
      metalness: 0.04,
      side: THREE.DoubleSide,
    }),
    xiMangAm: new THREE.MeshStandardMaterial({
      name: 'mat_xi_mang_am',
      color: new THREE.Color('#343433'),
      bumpMap: wall.bumpMap,
      bumpScale: 0.02,
      roughness: 0.86,
      metalness: 0.02,
    }),
    satRi: new THREE.MeshStandardMaterial({
      name: 'mat_sat_ri',
      color: new THREE.Color('#3A312E'),
      bumpMap: bronze.roughnessMap,
      bumpScale: 0.022,
      roughness: 0.64,
      metalness: 0.72,
    }),
    chieuCoi: new THREE.MeshStandardMaterial({
      name: 'mat_chieu_coi',
      map: matTex,
      roughness: 0.92,
      metalness: 0.0,
    }),
    suCu: new THREE.MeshStandardMaterial({
      name: 'mat_su_cu_men_ran',
      color: new THREE.Color('#D5D0C6'),
      roughness: 0.28,
      metalness: 0.05,
    }),
    vaiTho: new THREE.MeshStandardMaterial({
      name: 'mat_vai_tho_bac',
      color: new THREE.Color('#6F6358'),
      roughness: 0.96,
      metalness: 0.0,
      side: THREE.DoubleSide,
    }),
    daReu: new THREE.MeshStandardMaterial({
      name: 'mat_da_reu',
      color: new THREE.Color('#3F433B'),
      bumpMap: wall.bumpMap,
      bumpScale: 0.032,
      roughness: 0.88,
      metalness: 0.0,
    }),
  };

  return cachedBundle;
}

/** Creates calligraphic Vietnamese banner / scroll texture for the altar room. */
export function makeCalligraphyTexture(
  text: string,
  vertical = false,
  bg = '#4B1212',
  ink = '#C9A255'
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = vertical ? 128 : 512;
  canvas.height = vertical ? 512 : 128;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Subtle gold inner border
  ctx.strokeStyle = ink;
  ctx.lineWidth = 4;
  ctx.strokeRect(10, 10, canvas.width - 20, canvas.height - 20);
  ctx.lineWidth = 1.5;
  ctx.strokeRect(18, 18, canvas.width - 36, canvas.height - 36);

  ctx.fillStyle = ink;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  if (vertical) {
    const words = text.split(' ');
    ctx.font = '600 32px serif';
    const step = (canvas.height - 80) / words.length;
    words.forEach((w, idx) => {
      ctx.fillText(w, canvas.width / 2, 56 + idx * step + step * 0.3);
    });
  } else {
    ctx.font = '700 44px serif';
    ctx.fillText(text, canvas.width / 2, canvas.height / 2 + 2);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/** Creates aged portrait texture (Bà Tư's torn sepia portrait on the altar). */
export function makePortraitCanvasTexture(torn = true): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 320;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createRadialGradient(128, 130, 20, 128, 160, 180);
  grad.addColorStop(0, '#8A7B64');
  grad.addColorStop(1, '#261F18');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 320);

  // Soft silhouette of elderly woman
  ctx.fillStyle = '#2C231D';
  ctx.beginPath();
  ctx.ellipse(128, 285, 92, 95, 0, Math.PI, 0);
  ctx.fill();

  // Bun & hair
  ctx.fillStyle = '#4A433C';
  ctx.beginPath();
  ctx.ellipse(128, 108, 46, 56, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(128, 72, 22, 0, Math.PI * 2);
  ctx.fill();

  // Face
  ctx.fillStyle = '#B7A489';
  ctx.beginPath();
  ctx.ellipse(128, 126, 36, 46, 0, 0, Math.PI * 2);
  ctx.fill();

  // Soft shadows for solemn features
  ctx.fillStyle = 'rgba(42,30,22,0.72)';
  ctx.beginPath();
  ctx.ellipse(113, 120, 6, 4, 0, 0, Math.PI * 2);
  ctx.ellipse(143, 120, 6, 4, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(114, 146, 28, 3);

  // Torn slash across eyes
  if (torn) {
    ctx.strokeStyle = '#0D090A';
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(76, 106);
    ctx.lineTo(132, 124);
    ctx.lineTo(182, 114);
    ctx.stroke();

    ctx.strokeStyle = '#C9B89A';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(76, 109);
    ctx.lineTo(132, 128);
    ctx.lineTo(182, 118);
    ctx.stroke();

    // Faint dried red wax stain
    ctx.fillStyle = 'rgba(135,20,20,0.52)';
    ctx.beginPath();
    ctx.arc(155, 224, 16, 0, Math.PI * 2);
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/** Creates 03:17 antique Roman-numeral clock dial. */
export function makeClockDialTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#D5C7A9';
  ctx.beginPath();
  ctx.arc(128, 128, 124, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = '#2B1F16';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.arc(128, 128, 112, 0, Math.PI * 2);
  ctx.stroke();

  const numerals = ['XII', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'];
  ctx.fillStyle = '#1E1611';
  ctx.font = '700 22px serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  numerals.forEach((n, i) => {
    const ang = (i / 12) * Math.PI * 2 - Math.PI / 2;
    ctx.fillText(n, 128 + Math.cos(ang) * 86, 128 + Math.sin(ang) * 86);
  });

  // Stopped at 03:17
  const hourAng = ((3 + 17 / 60) / 12) * Math.PI * 2 - Math.PI / 2;
  const minAng = (17 / 60) * Math.PI * 2 - Math.PI / 2;
  ctx.strokeStyle = '#111111';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(128, 128);
  ctx.lineTo(128 + Math.cos(hourAng) * 52, 128 + Math.sin(hourAng) * 52);
  ctx.stroke();

  ctx.strokeStyle = '#7F1D1D';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(128, 128);
  ctx.lineTo(128 + Math.cos(minAng) * 78, 128 + Math.sin(minAng) * 78);
  ctx.stroke();

  ctx.fillStyle = '#111111';
  ctx.beginPath();
  ctx.arc(128, 128, 8, 0, Math.PI * 2);
  ctx.fill();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/** Creates talisman calligraphy texture for bua_giay_do. */
export function makeTalismanTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 320;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#C9A85B';
  ctx.fillRect(0, 0, 128, 320);

  ctx.strokeStyle = '#8F1515';
  ctx.lineWidth = 4;
  ctx.strokeRect(8, 8, 112, 304);

  // Brush seal glyphs
  ctx.strokeStyle = '#991B1B';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(64, 34);
  ctx.lineTo(64, 280);
  ctx.moveTo(28, 72);
  ctx.lineTo(100, 72);
  ctx.moveTo(34, 108);
  ctx.quadraticCurveTo(64, 88, 94, 108);
  ctx.moveTo(26, 152);
  ctx.lineTo(102, 146);
  ctx.moveTo(36, 198);
  ctx.lineTo(92, 206);
  ctx.moveTo(42, 240);
  ctx.bezierCurveTo(18, 260, 110, 260, 86, 240);
  ctx.stroke();

  // Wax stamp ring
  ctx.strokeStyle = '#6E0D0D';
  ctx.lineWidth = 3;
  ctx.strokeRect(42, 24, 44, 28);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/** Creates 1997 handwritten cassette tape label. */
export function makeCassetteLabelTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#E0D6BF';
  ctx.fillRect(0, 0, 256, 128);
  ctx.fillStyle = '#7F1D1D';
  ctx.fillRect(0, 0, 256, 26);
  ctx.fillStyle = '#F5F0E6';
  ctx.font = '700 13px monospace';
  ctx.fillText('C-60 · KHÓC ĐÊM', 14, 17);
  ctx.fillStyle = '#1E3A5F';
  ctx.font = 'italic 600 18px serif';
  ctx.fillText('14/7 Đinh Sửu (1997)', 18, 60);
  ctx.fillStyle = '#334155';
  ctx.font = '500 12px monospace';
  ctx.fillText('SIDE A — 03:17 AM', 18, 92);
  ctx.strokeStyle = 'rgba(100,90,75,0.45)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(14, 70);
  ctx.lineTo(242, 70);
  ctx.stroke();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}
