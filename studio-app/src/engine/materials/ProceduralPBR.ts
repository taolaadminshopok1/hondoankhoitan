/**
 * ProceduralPBR.ts (v2.0)
 * High-resolution (512px–1024px) multi-channel Canvas2D PBR textures:
 * Diffuse (map) + Bump (bumpMap) + Roughness (roughnessMap) + Baked Crevice AO (aoMap)
 * for 1990s Vietnamese folk-horror architecture, hero altar, and characters.
 * Includes full GPU dispose() lifecycle management.
 */
import * as THREE from 'three';

export interface PBRMaterialBundle {
  goLim: THREE.MeshStandardMaterial;
  goLimDark: THREE.MeshStandardMaterial;
  goGuHero: THREE.MeshStandardMaterial;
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
  vaiManRach: THREE.MeshStandardMaterial;
  daReu: THREE.MeshStandardMaterial;
}

const allocatedTextures: THREE.Texture[] = [];

function trackTex<T extends THREE.Texture>(tex: T): T {
  allocatedTextures.push(tex);
  return tex;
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

function makeCanvas(size: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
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
  return trackTex(tex);
}

/** Multi-channel wood texture: 1024px hero or 512px structural lim/gụ wood with cracks & satin sheen. */
function buildWoodTextures(seed: number, darkTone: boolean, size = 512, mahogany = false) {
  const [cMap, ctx] = makeCanvas(size);
  const [cRough, rCtx] = makeCanvas(size);
  const [cBump, bCtx] = makeCanvas(size);
  const rand = mulberry32(seed);

  ctx.fillStyle = mahogany ? '#2D1411' : darkTone ? '#241610' : '#40271B';
  ctx.fillRect(0, 0, size, size);
  rCtx.fillStyle = mahogany ? '#8E8E8E' : '#C8C8C8';
  rCtx.fillRect(0, 0, size, size);
  bCtx.fillStyle = '#808080';
  bCtx.fillRect(0, 0, size, size);

  const planks = mahogany ? 2 : 4;
  const pw = size / planks;
  for (let p = 0; p < planks; p++) {
    const shade = (rand() - 0.5) * 16;
    const baseR = (mahogany ? 52 : darkTone ? 42 : 70) + shade;
    const baseG = (mahogany ? 22 : darkTone ? 25 : 44) + shade * 0.65;
    const baseB = (mahogany ? 18 : darkTone ? 18 : 30) + shade * 0.45;
    ctx.fillStyle = `rgb(${baseR},${baseG},${baseB})`;
    ctx.fillRect(p * pw, 0, pw, size);

    // Fibrous grain lines + roughness polish bands
    const grainCount = Math.floor(size * 0.24);
    for (let i = 0; i < grainCount; i++) {
      const x = p * pw + rand() * pw;
      const alpha = 0.08 + rand() * 0.16;
      ctx.strokeStyle = rand() > 0.35 ? `rgba(14,8,5,${alpha})` : `rgba(128,84,56,${alpha * 0.55})`;
      ctx.lineWidth = 0.8 + rand() * 1.8;
      ctx.beginPath();
      ctx.moveTo(x, 0);
      for (let y = 0; y <= size; y += 32) {
        const wobble = Math.sin(y * 0.025 + i * 0.7) * (1.8 + rand() * 2.2);
        ctx.lineTo(x + wobble, y);
      }
      ctx.stroke();

      rCtx.strokeStyle = rand() > 0.5 ? 'rgba(95,95,95,0.22)' : 'rgba(220,220,220,0.2)';
      rCtx.lineWidth = 1.6;
      rCtx.beginPath();
      rCtx.moveTo(x, 0);
      rCtx.lineTo(x + (rand() - 0.5) * 4, size);
      rCtx.stroke();

      bCtx.strokeStyle = rand() > 0.45 ? 'rgba(38,38,38,0.25)' : 'rgba(175,175,175,0.18)';
      bCtx.lineWidth = 1.2;
      bCtx.beginPath();
      bCtx.moveTo(x, 0);
      bCtx.lineTo(x + (rand() - 0.5) * 4, size);
      bCtx.stroke();
    }

    // Fine age splits & knots
    const knotX = p * pw + (0.2 + rand() * 0.6) * pw;
    const knotY = rand() * size;
    const kg = ctx.createRadialGradient(knotX, knotY, 2, knotX, knotY, 18 + rand() * 14);
    kg.addColorStop(0, 'rgba(12,6,4,0.72)');
    kg.addColorStop(1, 'rgba(12,6,4,0)');
    ctx.fillStyle = kg;
    ctx.fillRect(knotX - 32, knotY - 32, 64, 64);

    // Plank seam AO + deep bump
    ctx.fillStyle = 'rgba(8,5,3,0.88)';
    ctx.fillRect(p * pw, 0, size >= 512 ? 3 : 2, size);
    rCtx.fillStyle = '#EAEAEA';
    rCtx.fillRect(p * pw, 0, 3, size);
    bCtx.fillStyle = '#121212';
    bCtx.fillRect(p * pw, 0, 4, size);
  }

  return {
    map: wrapTex(cMap, 2, 2, true),
    roughnessMap: wrapTex(cRough, 2, 2, false),
    bumpMap: wrapTex(cBump, 2, 2, false),
  };
}

/** 1024px damp terracotta tiles with glossy puddle reflections & mossy mortar AO. */
function buildTerracottaTileTextures(size = 512) {
  const [cMap, ctx] = makeCanvas(size);
  const [cRough, rCtx] = makeCanvas(size);
  const [cBump, bCtx] = makeCanvas(size);
  const rand = mulberry32(4099);

  // Dark mossy mortar bed
  ctx.fillStyle = '#1A1612';
  ctx.fillRect(0, 0, size, size);
  rCtx.fillStyle = '#F0F0F0';
  rCtx.fillRect(0, 0, size, size);
  bCtx.fillStyle = '#181818';
  bCtx.fillRect(0, 0, size, size);

  const tiles = 4;
  const step = size / tiles;
  const gap = Math.round(size * 0.016);
  for (let row = 0; row < tiles; row++) {
    for (let col = 0; col < tiles; col++) {
      const tx = col * step + gap;
      const ty = row * step + gap;
      const tw = step - gap * 2;
      const damp = rand();
      const r = Math.floor(88 + rand() * 34 - damp * 22);
      const g = Math.floor(44 + rand() * 20 - damp * 12);
      const b = Math.floor(31 + rand() * 14 - damp * 7);
      ctx.fillStyle = `rgb(${r},${g},${b})`;
      ctx.fillRect(tx, ty, tw, tw);

      // Subtle inner tile bevel highlight & crevice AO edge
      const bevel = ctx.createLinearGradient(tx, ty, tx + tw, ty + tw);
      bevel.addColorStop(0, 'rgba(255,210,180,0.06)');
      bevel.addColorStop(1, 'rgba(10,6,4,0.22)');
      ctx.fillStyle = bevel;
      ctx.fillRect(tx, ty, tw, tw);

      // Moss & grime patches near edges
      for (let m = 0; m < 3; m++) {
        const mx = tx + rand() * tw;
        const my = ty + rand() * tw;
        const mr = tw * (0.2 + rand() * 0.45);
        const mg = ctx.createRadialGradient(mx, my, 2, mx, my, mr);
        mg.addColorStop(0, `rgba(20,24,16,${0.14 + damp * 0.28})`);
        mg.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = mg;
        ctx.fillRect(tx, ty, tw, tw);
      }

      // Base clay roughness
      const roughVal = Math.floor(68 + (1 - damp) * 118);
      rCtx.fillStyle = `rgb(${roughVal},${roughVal},${roughVal})`;
      rCtx.fillRect(tx, ty, tw, tw);

      // Crisp specular rainwater puddle patches (roughness down to ~0.08)
      if (rand() > 0.35) {
        const px = tx + rand() * tw * 0.72;
        const py = ty + rand() * tw * 0.72;
        const pr = tw * (0.24 + rand() * 0.28);
        const pg = rCtx.createRadialGradient(px, py, 2, px, py, pr);
        pg.addColorStop(0, 'rgba(22,22,22,0.92)');
        pg.addColorStop(0.65, 'rgba(42,42,42,0.6)');
        pg.addColorStop(1, 'rgba(140,140,140,0)');
        rCtx.fillStyle = pg;
        rCtx.fillRect(tx, ty, tw, tw);

        // Darken wet tile albedo subtly
        const wg = ctx.createRadialGradient(px, py, 2, px, py, pr);
        wg.addColorStop(0, 'rgba(12,10,12,0.34)');
        wg.addColorStop(1, 'rgba(12,10,12,0)');
        ctx.fillStyle = wg;
        ctx.fillRect(tx, ty, tw, tw);
      }

      bCtx.fillStyle = '#C4C4C4';
      bCtx.fillRect(tx, ty, tw, tw);
      bCtx.strokeStyle = '#6A6A6A';
      bCtx.lineWidth = 2;
      bCtx.strokeRect(tx + 1, ty + 1, tw - 2, tw - 2);
    }
  }

  return {
    map: wrapTex(cMap, 5, 4, true),
    roughnessMap: wrapTex(cRough, 5, 4, false),
    bumpMap: wrapTex(cBump, 5, 4, false),
  };
}

/** 512px aged peeling lime plaster with damp mold creeping up from floor & crow-foot cracks. */
function buildLimeWallTextures(size = 512) {
  const [cMap, ctx] = makeCanvas(size);
  const [cBump, bCtx] = makeCanvas(size);
  const [cRough, rCtx] = makeCanvas(size);
  const rand = mulberry32(9911);

  const grad = ctx.createLinearGradient(0, 0, 0, size);
  grad.addColorStop(0, '#7F7562');
  grad.addColorStop(0.55, '#8A806A');
  grad.addColorStop(0.82, '#554E3E');
  grad.addColorStop(1, '#2D2B22');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  bCtx.fillStyle = '#8A8A8A';
  bCtx.fillRect(0, 0, size, size);
  rCtx.fillStyle = '#E4E4E4';
  rCtx.fillRect(0, 0, size, size);

  // Peeling patches & moss
  for (let i = 0; i < 180; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const rad = 10 + rand() * 48;
    const bottomMold = y > size * 0.58;
    const g = ctx.createRadialGradient(x, y, 2, x, y, rad);
    g.addColorStop(
      0,
      bottomMold
        ? `rgba(22,28,18,${0.18 + rand() * 0.34})`
        : `rgba(54,44,32,${0.09 + rand() * 0.16})`
    );
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.fillRect(x - rad, y - rad, rad * 2, rad * 2);

    bCtx.fillStyle = rand() > 0.5 ? 'rgba(55,55,55,0.2)' : 'rgba(195,195,195,0.18)';
    bCtx.beginPath();
    bCtx.arc(x, y, rad * 0.32, 0, Math.PI * 2);
    bCtx.fill();

    if (bottomMold) {
      rCtx.fillStyle = 'rgba(130,130,130,0.25)';
      rCtx.beginPath();
      rCtx.arc(x, y, rad * 0.5, 0, Math.PI * 2);
      rCtx.fill();
    }
  }

  // Crow-foot branching hairline cracks
  for (let c = 0; c < 10; c++) {
    let cx = rand() * size;
    let cy = rand() * size * 0.65;
    ctx.strokeStyle = 'rgba(22,18,14,0.55)';
    bCtx.strokeStyle = 'rgba(16,16,16,0.75)';
    ctx.beginPath();
    bCtx.beginPath();
    ctx.moveTo(cx, cy);
    bCtx.moveTo(cx, cy);
    for (let s = 0; s < 8; s++) {
      cx += (rand() - 0.5) * 44;
      cy += 12 + rand() * 32;
      ctx.lineTo(cx, cy);
      bCtx.lineTo(cx, cy);
    }
    ctx.lineWidth = 1.0 + rand() * 1.1;
    bCtx.lineWidth = 1.8;
    ctx.stroke();
    bCtx.stroke();
  }

  return {
    map: wrapTex(cMap, 2, 1, true),
    bumpMap: wrapTex(cBump, 2, 1, false),
    roughnessMap: wrapTex(cRough, 2, 1, false),
  };
}

/** 512px aged tarnished bronze with green verdigris patina & brushed highlights. */
function buildBronzeTextures(size = 512) {
  const [cMap, ctx] = makeCanvas(size);
  const [cRough, rCtx] = makeCanvas(size);
  const [cBump, bCtx] = makeCanvas(size);
  const rand = mulberry32(2026);

  ctx.fillStyle = '#5D4826';
  ctx.fillRect(0, 0, size, size);
  rCtx.fillStyle = '#6A6A6A';
  rCtx.fillRect(0, 0, size, size);
  bCtx.fillStyle = '#808080';
  bCtx.fillRect(0, 0, size, size);

  for (let i = 0; i < 360; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const r = 6 + rand() * 28;
    const patina = rand() > 0.68;
    ctx.fillStyle = patina
      ? `rgba(52,86,70,${0.18 + rand() * 0.28})`
      : `rgba(128,98,48,${0.14 + rand() * 0.24})`;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();

    rCtx.fillStyle = patina ? 'rgba(205,205,205,0.48)' : 'rgba(58,58,58,0.28)';
    rCtx.beginPath();
    rCtx.arc(x, y, r, 0, Math.PI * 2);
    rCtx.fill();

    bCtx.fillStyle = patina ? 'rgba(155,155,155,0.25)' : 'rgba(95,95,95,0.2)';
    bCtx.beginPath();
    bCtx.arc(x, y, r * 0.7, 0, Math.PI * 2);
    bCtx.fill();
  }

  return {
    map: wrapTex(cMap, 1, 1, true),
    roughnessMap: wrapTex(cRough, 1, 1, false),
    bumpMap: wrapTex(cBump, 1, 1, false),
  };
}

function buildRoofTileTextures(size = 512) {
  const [cMap, ctx] = makeCanvas(size);
  const [cBump, bCtx] = makeCanvas(size);
  const [cRough, rCtx] = makeCanvas(size);
  const rand = mulberry32(7731);

  ctx.fillStyle = '#241B18';
  ctx.fillRect(0, 0, size, size);
  bCtx.fillStyle = '#242424';
  bCtx.fillRect(0, 0, size, size);
  rCtx.fillStyle = '#828282';
  rCtx.fillRect(0, 0, size, size);

  const cols = 8;
  const rows = 8;
  const cw = size / cols;
  const rh = size / rows;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const shade = rand() * 20;
      const moss = rand() > 0.72;
      ctx.fillStyle = moss
        ? `rgb(${44 + shade * 0.5},${48 + shade * 0.7},${32 + shade * 0.4})`
        : `rgb(${58 + shade},${40 + shade * 0.7},${34 + shade * 0.6})`;
      ctx.fillRect(c * cw + 2, r * rh + 2, cw - 4, rh - 4);
      const grad = bCtx.createLinearGradient(c * cw, 0, (c + 1) * cw, 0);
      grad.addColorStop(0, '#222222');
      grad.addColorStop(0.5, '#E2E2E2');
      grad.addColorStop(1, '#222222');
      bCtx.fillStyle = grad;
      bCtx.fillRect(c * cw, r * rh, cw, rh - 2);
      const rg = Math.floor(64 + rand() * 90);
      rCtx.fillStyle = `rgb(${rg},${rg},${rg})`;
      rCtx.fillRect(c * cw + 2, r * rh + 2, cw - 4, rh - 4);
    }
  }

  return {
    map: wrapTex(cMap, 6, 4, true),
    bumpMap: wrapTex(cBump, 6, 4, false),
    roughnessMap: wrapTex(cRough, 6, 4, false),
  };
}

function buildDoPaperTexture(size = 512) {
  const [cMap, ctx] = makeCanvas(size);
  const rand = mulberry32(1997);
  ctx.fillStyle = '#C9B37E';
  ctx.fillRect(0, 0, size, size);
  for (let i = 0; i < 640; i++) {
    ctx.strokeStyle = `rgba(92,70,40,${0.08 + rand() * 0.14})`;
    ctx.lineWidth = 0.8 + rand() * 1.4;
    const x = rand() * size;
    const y = rand() * size;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + (rand() - 0.5) * 44, y + (rand() - 0.5) * 32);
    ctx.stroke();
  }
  return wrapTex(cMap, 1, 1, true);
}

function buildSedgeMatTexture(size = 512) {
  const [cMap, ctx] = makeCanvas(size);
  const rand = mulberry32(5120);
  ctx.fillStyle = '#927B52';
  ctx.fillRect(0, 0, size, size);
  for (let y = 0; y < size; y += 6) {
    ctx.fillStyle = y % 12 === 0 ? 'rgba(65,50,28,0.34)' : 'rgba(182,158,104,0.22)';
    ctx.fillRect(0, y, size, 3);
  }
  for (let x = 0; x < size; x += 22) {
    ctx.fillStyle = `rgba(55,44,28,${0.18 + rand() * 0.18})`;
    ctx.fillRect(x, 0, 2, size);
  }
  return wrapTex(cMap, 2, 2, true);
}

function buildTornCurtainTexture(size = 512) {
  const [cMap, ctx] = makeCanvas(size);
  const rand = mulberry32(8842);
  ctx.clearRect(0, 0, size, size);
  ctx.fillStyle = 'rgba(185,180,170,0.45)';
  ctx.fillRect(0, 0, size, size);
  // Subtle mesh weave
  ctx.strokeStyle = 'rgba(215,210,198,0.3)';
  for (let i = 0; i < size; i += 8) {
    ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i, size); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, i); ctx.lineTo(size, i); ctx.stroke();
  }
  // Ragged tears at bottom hem
  ctx.globalCompositeOperation = 'destination-out';
  for (let t = 0; t < 18; t++) {
    ctx.beginPath();
    const tx = rand() * size;
    ctx.moveTo(tx - 16, size);
    ctx.lineTo(tx + (rand() - 0.5) * 14, size - 40 - rand() * 140);
    ctx.lineTo(tx + 16, size);
    ctx.closePath();
    ctx.fill();
  }
  ctx.globalCompositeOperation = 'source-over';
  return wrapTex(cMap, 1, 1, true);
}

let cachedBundle: PBRMaterialBundle | null = null;

export function getPBRMaterials(): PBRMaterialBundle {
  if (cachedBundle) return cachedBundle;

  const wood = buildWoodTextures(101, false, 512, false);
  const woodDark = buildWoodTextures(202, true, 512, false);
  const woodHero = buildWoodTextures(303, true, 1024, true);
  const tile = buildTerracottaTileTextures(1024);
  const wall = buildLimeWallTextures(512);
  const bronze = buildBronzeTextures(512);
  const roof = buildRoofTileTextures(512);
  const doPaper = buildDoPaperTexture(512);
  const matTex = buildSedgeMatTexture(512);
  const tornNet = buildTornCurtainTexture(512);

  cachedBundle = {
    goLim: new THREE.MeshStandardMaterial({
      name: 'mat_go_lim',
      map: wood.map,
      roughnessMap: wood.roughnessMap,
      bumpMap: wood.bumpMap,
      bumpScale: 0.02,
      roughness: 0.80,
      metalness: 0.03,
    }),
    goLimDark: new THREE.MeshStandardMaterial({
      name: 'mat_go_lim_dark',
      map: woodDark.map,
      roughnessMap: woodDark.roughnessMap,
      bumpMap: woodDark.bumpMap,
      bumpScale: 0.024,
      roughness: 0.72,
      metalness: 0.05,
    }),
    goGuHero: new THREE.MeshStandardMaterial({
      name: 'mat_go_gu_hero',
      map: woodHero.map,
      roughnessMap: woodHero.roughnessMap,
      bumpMap: woodHero.bumpMap,
      bumpScale: 0.028,
      roughness: 0.52,
      metalness: 0.08,
    }),
    sonThepVang: new THREE.MeshStandardMaterial({
      name: 'mat_son_thep_vang',
      color: new THREE.Color('#5A1414'),
      roughnessMap: woodHero.roughnessMap,
      bumpMap: woodHero.bumpMap,
      bumpScale: 0.016,
      roughness: 0.48,
      metalness: 0.16,
    }),
    vangCu: new THREE.MeshStandardMaterial({
      name: 'mat_vang_cu',
      color: new THREE.Color('#AF893A'),
      roughness: 0.34,
      metalness: 0.86,
    }),
    gachTau: new THREE.MeshStandardMaterial({
      name: 'mat_gach_tau',
      map: tile.map,
      roughnessMap: tile.roughnessMap,
      bumpMap: tile.bumpMap,
      bumpScale: 0.028,
      roughness: 0.68,
      metalness: 0.06,
    }),
    tuongVoi: new THREE.MeshStandardMaterial({
      name: 'mat_tuong_voi',
      map: wall.map,
      roughnessMap: wall.roughnessMap,
      bumpMap: wall.bumpMap,
      bumpScale: 0.026,
      roughness: 0.94,
      metalness: 0.0,
    }),
    dongGi: new THREE.MeshStandardMaterial({
      name: 'mat_dong_gi',
      map: bronze.map,
      roughnessMap: bronze.roughnessMap,
      bumpMap: bronze.bumpMap,
      bumpScale: 0.018,
      roughness: 0.42,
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
      roughnessMap: roof.roughnessMap,
      bumpMap: roof.bumpMap,
      bumpScale: 0.06,
      roughness: 0.72,
      metalness: 0.05,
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
      bumpMap: bronze.bumpMap,
      bumpScale: 0.024,
      roughness: 0.62,
      metalness: 0.76,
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
      roughness: 0.25,
      metalness: 0.05,
    }),
    vaiTho: new THREE.MeshStandardMaterial({
      name: 'mat_vai_tho_bac',
      color: new THREE.Color('#6F6358'),
      roughness: 0.96,
      metalness: 0.0,
      side: THREE.DoubleSide,
    }),
    vaiManRach: new THREE.MeshStandardMaterial({
      name: 'mat_vai_man_rach',
      map: tornNet,
      transparent: true,
      alphaTest: 0.06,
      roughness: 0.96,
      metalness: 0.0,
      side: THREE.DoubleSide,
    }),
    daReu: new THREE.MeshStandardMaterial({
      name: 'mat_da_reu',
      color: new THREE.Color('#3F433B'),
      bumpMap: wall.bumpMap,
      bumpScale: 0.036,
      roughness: 0.88,
      metalness: 0.0,
    }),
  };

  return cachedBundle;
}

export function disposePBRCache(): void {
  if (!cachedBundle) return;
  Object.values(cachedBundle).forEach((mat) => mat.dispose());
  allocatedTextures.forEach((tex) => tex.dispose());
  allocatedTextures.length = 0;
  cachedBundle = null;
}

/** Creates calligraphic Vietnamese Hoành Phi / Câu Đối banner texture. */
export function makeCalligraphyTexture(
  text: string,
  vertical = false,
  bg = '#4B1212',
  ink = '#C9A255'
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = vertical ? 256 : 1024;
  canvas.height = vertical ? 1024 : 256;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Faded gold border
  ctx.strokeStyle = ink;
  ctx.lineWidth = 8;
  ctx.strokeRect(18, 18, canvas.width - 36, canvas.height - 36);
  ctx.lineWidth = 3;
  ctx.strokeRect(34, 34, canvas.width - 68, canvas.height - 68);

  // Subtle aging speckles
  const rand = mulberry32(text.length * 91);
  for (let i = 0; i < 180; i++) {
    ctx.fillStyle = `rgba(18,8,6,${rand() * 0.25})`;
    ctx.fillRect(rand() * canvas.width, rand() * canvas.height, 4 + rand() * 14, 4 + rand() * 10);
  }

  ctx.fillStyle = ink;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  if (vertical) {
    const words = text.split(' ');
    ctx.font = '700 58px serif';
    const step = (canvas.height - 150) / words.length;
    words.forEach((w, idx) => {
      ctx.fillText(w, canvas.width / 2, 108 + idx * step + step * 0.35);
    });
  } else {
    ctx.font = '700 92px serif';
    ctx.fillText(text, canvas.width / 2, canvas.height / 2 + 4);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return trackTex(tex);
}

/** Creates monochrome sepia ancestral portrait texture (with torn eyes option). */
export function makePortraitCanvasTexture(torn = true): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 640;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createRadialGradient(256, 260, 40, 256, 320, 360);
  grad.addColorStop(0, '#96876F');
  grad.addColorStop(1, '#1E1812');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 640);

  // Shoulders & traditional collar
  ctx.fillStyle = '#261E19';
  ctx.beginPath();
  ctx.ellipse(256, 560, 184, 190, 0, Math.PI, 0);
  ctx.fill();

  // Hair & bun
  ctx.fillStyle = '#4A433C';
  ctx.beginPath();
  ctx.ellipse(256, 214, 92, 112, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(256, 142, 44, 0, Math.PI * 2);
  ctx.fill();

  // Face
  ctx.fillStyle = '#BFA98B';
  ctx.beginPath();
  ctx.ellipse(256, 252, 72, 92, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = 'rgba(34,24,18,0.78)';
  ctx.beginPath();
  ctx.ellipse(226, 240, 13, 8, 0, 0, Math.PI * 2);
  ctx.ellipse(286, 240, 13, 8, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(228, 294, 56, 5);

  if (torn) {
    ctx.strokeStyle = '#0A0708';
    ctx.lineWidth = 14;
    ctx.beginPath();
    ctx.moveTo(150, 212);
    ctx.lineTo(264, 248);
    ctx.lineTo(364, 228);
    ctx.stroke();

    ctx.strokeStyle = '#D5C3A2';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(150, 218);
    ctx.lineTo(264, 256);
    ctx.lineTo(364, 236);
    ctx.stroke();

    ctx.fillStyle = 'rgba(135,20,20,0.52)';
    ctx.beginPath();
    ctx.arc(312, 450, 32, 0, Math.PI * 2);
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return trackTex(tex);
}

/** Creates 03:00 stopped Roman-numeral antique wall clock dial. */
export function makeClockDialTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#D5C7A9';
  ctx.beginPath();
  ctx.arc(256, 256, 248, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = '#2B1F16';
  ctx.lineWidth = 12;
  ctx.beginPath();
  ctx.arc(256, 256, 224, 0, Math.PI * 2);
  ctx.stroke();

  const numerals = ['XII', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'];
  ctx.fillStyle = '#1E1611';
  ctx.font = '700 44px serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  numerals.forEach((n, i) => {
    const ang = (i / 12) * Math.PI * 2 - Math.PI / 2;
    ctx.fillText(n, 256 + Math.cos(ang) * 172, 256 + Math.sin(ang) * 172);
  });

  // Stopped at exactly 03:00
  const hourAng = 0; // 3 o'clock
  const minAng = -Math.PI / 2; // 12 o'clock
  ctx.strokeStyle = '#111111';
  ctx.lineWidth = 14;
  ctx.beginPath();
  ctx.moveTo(256, 256);
  ctx.lineTo(256 + Math.cos(hourAng) * 108, 256 + Math.sin(hourAng) * 108);
  ctx.stroke();

  ctx.strokeStyle = '#7F1D1D';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(256, 256);
  ctx.lineTo(256 + Math.cos(minAng) * 164, 256 + Math.sin(minAng) * 164);
  ctx.stroke();

  ctx.fillStyle = '#111111';
  ctx.beginPath();
  ctx.arc(256, 256, 16, 0, Math.PI * 2);
  ctx.fill();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return trackTex(tex);
}

/** Creates authentic 1999 Vietnamese tear-off block calendar page (14/07/1999). */
export function makeCalendar1999Texture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 640;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#DED5C0';
  ctx.fillRect(0, 0, 512, 640);

  // Classic red header block
  ctx.fillStyle = '#8F1515';
  ctx.fillRect(0, 0, 512, 136);
  ctx.fillStyle = '#F3ECE0';
  ctx.font = '700 42px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('THÁNG 7 · 1999', 256, 68);
  ctx.font = '500 26px monospace';
  ctx.fillText('KỶ MÃO · THÁNG CÔ HỒN', 256, 110);

  ctx.fillStyle = '#7F1D1D';
  ctx.font = '700 220px serif';
  ctx.fillText('14', 256, 370);

  ctx.fillStyle = '#1F1B18';
  ctx.font = '600 32px serif';
  ctx.fillText('THỨ TƯ · ÂM LỊCH 02/06', 256, 468);
  ctx.fillStyle = '#7F1D1D';
  ctx.font = 'italic 600 28px serif';
  ctx.fillText('“Đêm chốt cửa — 03:00”', 256, 540);

  // Aged stain ring
  ctx.strokeStyle = 'rgba(72,42,20,0.28)';
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.arc(410, 540, 62, 0, Math.PI * 2);
  ctx.stroke();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return trackTex(tex);
}

/** Creates talisman calligraphy texture for bua_giay_do. */
export function makeTalismanTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 640;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#C9A85B';
  ctx.fillRect(0, 0, 256, 640);

  ctx.strokeStyle = '#8F1515';
  ctx.lineWidth = 8;
  ctx.strokeRect(16, 16, 224, 608);

  ctx.strokeStyle = '#991B1B';
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.moveTo(128, 68); ctx.lineTo(128, 560);
  ctx.moveTo(56, 144); ctx.lineTo(200, 144);
  ctx.moveTo(68, 216); ctx.quadraticCurveTo(128, 176, 188, 216);
  ctx.moveTo(52, 304); ctx.lineTo(204, 292);
  ctx.moveTo(72, 396); ctx.lineTo(184, 412);
  ctx.moveTo(84, 480); ctx.bezierCurveTo(36, 520, 220, 520, 172, 480);
  ctx.stroke();

  ctx.strokeStyle = '#6E0D0D';
  ctx.lineWidth = 6;
  ctx.strokeRect(84, 48, 88, 56);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return trackTex(tex);
}

/** Creates 1999 handwritten cassette tape label. */
export function makeCassetteLabelTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#E0D6BF';
  ctx.fillRect(0, 0, 512, 256);
  ctx.fillStyle = '#7F1D1D';
  ctx.fillRect(0, 0, 512, 52);
  ctx.fillStyle = '#F5F0E6';
  ctx.font = '700 26px monospace';
  ctx.fillText('C-60 · KHÓC ĐÊM 1999', 28, 34);
  ctx.fillStyle = '#1E3A5F';
  ctx.font = 'italic 600 34px serif';
  ctx.fillText('14/07/1999 — Băng Gốc', 36, 120);
  ctx.fillStyle = '#334155';
  ctx.font = '500 24px monospace';
  ctx.fillText('SIDE A — 03:00 AM', 36, 184);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return trackTex(tex);
}
