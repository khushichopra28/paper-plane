
import * as THREE from 'three';
import { PaperRig, PAPER_COLORS } from './paper.js';
import { designById, createFlight, launch, stepFlight } from './flight.js';
import { LEVELS, levelById, buildWorld, skyTexture, createRealisticTree } from './levels.js';
import { getEnvMap, getOakSet, getWalnutSet, getParquetSet, getSchoolDeskWoodSet, getPlasterSet, getChalkboardTex, getBookCoverTex, getSunbeamTex, getDustTex } from './textures.js';
import { Sound } from './audio.js';

const PS = 3.1;
const KEY = 'paperplane.study.v3';
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
const ease = (t) => t * t * (3 - 2 * t);
const V3 = THREE.Vector3;

function createRulerMesh() {
  const c = document.createElement('canvas');
  c.width = 512; c.height = 64;
  const g = c.getContext('2d');
  g.fillStyle = '#c2a062'; g.fillRect(0, 0, 512, 64);
  g.strokeStyle = 'rgba(42,32,16,0.68)';
  for (let i = 0; i <= 100; i++) {
    const x = 16 + i * 4.8, major = i % 10 === 0, mid = i % 5 === 0;
    g.lineWidth = major ? 2 : 1;
    g.beginPath(); g.moveTo(x, 0); g.lineTo(x, major ? 24 : (mid ? 16 : 10)); g.stroke();
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  const sideMat = new THREE.MeshStandardMaterial({ color: '#b59457', metalness: 0.85, roughness: 0.3, envMapIntensity: 1.3 });
  const topMat = new THREE.MeshStandardMaterial({ map: t, metalness: 0.82, roughness: 0.28, envMapIntensity: 1.35 });
  // Box faces: +x, -x, +y (top), -y, +z, -z
  const m = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.009, 0.095), [sideMat, sideMat, topMat, sideMat, sideMat, sideMat]);
  m.castShadow = m.receiveShadow = true;
  return m;
}

function createHardcoverNotebook() {
  // Proper 6-face materials: cover texture ONLY on top face, cream paper block on exposed edges!
  const cloth = new THREE.MeshStandardMaterial({ color: '#323638', roughness: 0.88 });
  const cover = new THREE.MeshStandardMaterial({ map: getBookCoverTex('NOTES', '#323638'), roughness: 0.86 });
  const pageEdge = new THREE.MeshStandardMaterial({ color: '#e9e2d4', roughness: 0.94 });
  const g = new THREE.Group();
  const book = new THREE.Mesh(
    new THREE.BoxGeometry(0.56, 0.046, 0.76),
    [pageEdge, cloth, cover, cloth, pageEdge, pageEdge]
  );
  book.position.y = 0.023;
  book.castShadow = book.receiveShadow = true;
  g.add(book);
  return g;
}

function createCeramicMug() {
  const g = new THREE.Group();
  const mat = new THREE.MeshPhysicalMaterial({ color: '#c4bcb0', roughness: 0.34, clearcoat: 0.45, clearcoatRoughness: 0.26 });
  const rimMat = new THREE.MeshStandardMaterial({ color: '#8f8474', roughness: 0.6 });
  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.112, 0.102, 0.24, 28), mat);
  body.position.y = 0.12; body.castShadow = body.receiveShadow = true;
  const lip = new THREE.Mesh(new THREE.TorusGeometry(0.108, 0.008, 8, 28), rimMat);
  lip.rotation.x = Math.PI / 2; lip.position.y = 0.238;
  const coffee = new THREE.Mesh(new THREE.CircleGeometry(0.098, 24), new THREE.MeshStandardMaterial({ color: '#241810', roughness: 0.1 }));
  coffee.rotation.x = -Math.PI / 2; coffee.position.y = 0.228;
  const handle = new THREE.Mesh(new THREE.TorusGeometry(0.066, 0.015, 10, 20, Math.PI * 1.1), mat);
  handle.position.set(0.106, 0.12, 0); handle.rotation.z = -Math.PI * 0.55; handle.castShadow = true;
  g.add(body, lip, coffee, handle);
  return g;
}

function createIdCard() {
  const c = document.createElement('canvas');
  c.width = 800; c.height = 500;
  const g = c.getContext('2d');

  // Subtle warm-ivory PVC card with micro-scratches & soft worn edge sheen
  g.fillStyle = '#f4f0e7'; g.fillRect(0, 0, 800, 500);
  const bgV = g.createLinearGradient(0, 0, 800, 500);
  bgV.addColorStop(0, 'rgba(255,255,255,0.22)');
  bgV.addColorStop(0.5, 'rgba(244,240,231,0)');
  bgV.addColorStop(1, 'rgba(130,118,98,0.1)');
  g.fillStyle = bgV; g.fillRect(0, 0, 800, 500);

  // Faint diagonal guilloche security lines
  g.strokeStyle = 'rgba(34,52,74,0.038)'; g.lineWidth = 1.6;
  for (let x = -500; x < 1200; x += 18) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x + 480, 500); g.stroke(); }

  // School header band
  g.fillStyle = '#1f3145'; g.fillRect(0, 0, 800, 108);
  g.fillStyle = '#b99351'; g.fillRect(0, 108, 800, 7);
  // Shield crest with subtle gold border
  g.fillStyle = '#f4f0e7';
  g.beginPath(); g.moveTo(58, 24); g.lineTo(100, 24); g.lineTo(100, 62); g.quadraticCurveTo(79, 88, 58, 62); g.closePath(); g.fill();
  g.strokeStyle = '#b99351'; g.lineWidth = 3; g.stroke();
  g.fillStyle = '#1f3145'; g.font = 'bold 26px Georgia, serif'; g.textAlign = 'center'; g.fillText('S', 79, 62);
  g.textAlign = 'left';
  g.fillStyle = '#f6f2e9'; g.font = '600 28px Georgia, serif'; g.fillText('ST. XAVIER HIGH SCHOOL', 124, 54);
  g.fillStyle = 'rgba(246,242,233,0.72)'; g.font = '500 14px Inter, sans-serif'; g.fillText('EST. 1968  ·  STUDENT IDENTITY CARD  ·  2026–27', 124, 82);

  // Realistic passport photo box with studio backdrop & tie/blazer
  const px = 46, py = 148, pw = 200, ph = 248;
  const pBg = g.createLinearGradient(px, py, px, py + ph);
  pBg.addColorStop(0, '#c3d0dc'); pBg.addColorStop(1, '#9fb0bf');
  g.fillStyle = pBg; g.fillRect(px, py, pw, ph);
  g.save();
  g.beginPath(); g.rect(px, py, pw, ph); g.clip();
  // Blazer shoulders
  g.fillStyle = '#243447';
  g.beginPath(); g.ellipse(px + 100, py + 258, 92, 72, 0, Math.PI, 0); g.fill();
  // White shirt V + striped school tie
  g.fillStyle = '#f2efe8';
  g.beginPath(); g.moveTo(px + 72, py + 190); g.lineTo(px + 128, py + 190); g.lineTo(px + 100, py + 252); g.closePath(); g.fill();
  g.fillStyle = '#7d2f32';
  g.beginPath(); g.moveTo(px + 94, py + 206); g.lineTo(px + 106, py + 206); g.lineTo(px + 111, py + 252); g.lineTo(px + 89, py + 252); g.closePath(); g.fill();
  g.strokeStyle = 'rgba(220,192,130,0.7)'; g.lineWidth = 2.5;
  g.beginPath(); g.moveTo(px + 92, py + 222); g.lineTo(px + 108, py + 216); g.moveTo(px + 90, py + 236); g.lineTo(px + 110, py + 230); g.stroke();
  // Neck & shaded face
  g.fillStyle = '#b99378'; g.fillRect(px + 84, py + 162, 32, 34);
  const fGrad = g.createRadialGradient(px + 94, py + 116, 12, px + 100, py + 128, 52);
  fGrad.addColorStop(0, '#d8b69b'); fGrad.addColorStop(1, '#b68e72');
  g.fillStyle = fGrad; g.beginPath(); g.ellipse(px + 100, py + 128, 38, 48, 0, 0, Math.PI * 2); g.fill();
  // Hair + subtle eyes/brows/mouth
  g.fillStyle = '#2d241f';
  g.beginPath(); g.ellipse(px + 100, py + 96, 40, 26, 0, Math.PI * 0.92, Math.PI * 2.08); g.fill();
  g.fillRect(px + 62, py + 94, 10, 24); g.fillRect(px + 128, py + 94, 10, 24);
  g.fillStyle = '#2a221d';
  g.beginPath(); g.ellipse(px + 86, py + 128, 3.5, 2.5, 0, 0, Math.PI * 2); g.fill();
  g.beginPath(); g.ellipse(px + 114, py + 128, 3.5, 2.5, 0, 0, Math.PI * 2); g.fill();
  g.strokeStyle = '#3b2e26'; g.lineWidth = 2.2;
  g.beginPath(); g.moveTo(px + 78, py + 120); g.lineTo(px + 94, py + 121); g.moveTo(px + 106, py + 121); g.lineTo(px + 122, py + 120); g.stroke();
  g.strokeStyle = 'rgba(130,78,68,0.65)'; g.lineWidth = 2;
  g.beginPath(); g.arc(px + 100, py + 146, 12, 0.2, Math.PI - 0.2); g.stroke();
  g.restore();
  g.strokeStyle = 'rgba(31,49,69,0.4)'; g.lineWidth = 3; g.strokeRect(px, py, pw, ph);

  // Round faded blue rubber school seal overlapping bottom-right corner of photo!
  g.save();
  g.translate(px + pw - 8, py + ph - 12); g.rotate(-0.22);
  g.strokeStyle = 'rgba(42, 74, 134, 0.48)'; g.fillStyle = 'rgba(42, 74, 134, 0.48)';
  g.lineWidth = 3.2; g.beginPath(); g.arc(0, 0, 40, 0, Math.PI * 2); g.stroke();
  g.lineWidth = 1.6; g.beginPath(); g.arc(0, 0, 31, 0, Math.PI * 2); g.stroke();
  g.font = '600 9px Inter, sans-serif'; g.textAlign = 'center';
  g.fillText('VERIFIED', 0, 4);
  g.fillText('2026', 0, 16);
  g.restore();

  // Structured student identity fields
  g.textAlign = 'left';
  const rows = [
    ['STUDENT NAME', 'Aarav Menon', true],
    ['CLASS & SECTION', 'VIII — B   (House: Oak)', false],
    ['ROLL NUMBER', '24    ·    BLOOD GRP: O+', false],
    ['DATE OF BIRTH', '14 AUG 2012', false],
  ];
  rows.forEach(([lbl, val, big], i) => {
    const y = 166 + i * 54;
    g.fillStyle = '#736d63'; g.font = '600 11px Inter, sans-serif'; g.fillText(lbl, 278, y);
    g.fillStyle = '#1d1b18'; g.font = big ? '600 30px Georgia, serif' : '500 19px Inter, sans-serif';
    g.fillText(val, 278, y + 26);
  });

  // Holographic tiny gold emblem badge top-right
  const holo = g.createLinearGradient(700, 142, 760, 196);
  holo.addColorStop(0, '#c8b47c'); holo.addColorStop(0.5, '#e8e2c8'); holo.addColorStop(1, '#9fb6b8');
  g.fillStyle = holo; g.beginPath(); g.arc(728, 170, 26, 0, Math.PI * 2); g.fill();
  g.strokeStyle = 'rgba(255,255,255,0.6)'; g.lineWidth = 1.5; g.stroke();

  // Barcode + digits + Principal signature
  g.fillStyle = '#1b1a17';
  let bx = 278;
  for (let i = 0; i < 42; i++) {
    const w = (i * 7 + 3) % 3 === 0 ? 4.2 : 2.1;
    if (i % 5 !== 2) g.fillRect(bx, 396, w, 46);
    bx += w + 3.1;
  }
  g.font = '500 12px Inter, sans-serif'; g.fillStyle = '#4e4a44';
  g.fillText('ID-2026-08B-0024', 278, 460);

  g.font = 'italic 26px Georgia, serif'; g.fillStyle = '#223854';
  g.fillText('R. Deshmukh', 586, 428);
  g.strokeStyle = 'rgba(31,49,69,0.34)'; g.lineWidth = 1.5;
  g.beginPath(); g.moveTo(574, 438); g.lineTo(758, 438); g.stroke();
  g.font = '600 10px Inter, sans-serif'; g.fillStyle = '#6f6960';
  g.fillText('PRINCIPAL SIGNATURE', 606, 456);

  // Bottom bar
  g.fillStyle = '#1f3145'; g.fillRect(0, 476, 800, 24);
  g.fillStyle = 'rgba(246,242,233,0.78)'; g.font = '500 10px Inter, sans-serif';
  g.fillText('VALID THRU: 31 MAR 2027   ·   IF FOUND PLEASE RETURN TO SCHOOL OFFICE', 46, 492);

  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;

  const grp = new THREE.Group();
  // Translucent rigid plastic holder sleeve with raised rails & rounded corners look
  const holderMat = new THREE.MeshPhysicalMaterial({
    color: '#eceae4', roughness: 0.16, metalness: 0.04, transparent: true, opacity: 0.44,
    clearcoat: 0.92, clearcoatRoughness: 0.1, envMapIntensity: 1.5,
  });
  const holderBack = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.007, 0.39), holderMat);
  holderBack.position.y = 0.0035; holderBack.castShadow = holderBack.receiveShadow = true; grp.add(holderBack);
  for (const [bx, bz, bw, bd] of [
    [0, -0.186, 0.6, 0.018], [0, 0.186, 0.6, 0.018],
    [-0.291, 0, 0.018, 0.39], [0.291, 0, 0.018, 0.39],
  ]) {
    const rim = new THREE.Mesh(new THREE.BoxGeometry(bw, 0.02, bd), holderMat);
    rim.position.set(bx, 0.01, bz); rim.castShadow = true; grp.add(rim);
  }

  // Printed laminated PVC card recessed neatly inside holder
  const edge = new THREE.MeshStandardMaterial({ color: '#ddd8ce', roughness: 0.42 });
  const top = new THREE.MeshPhysicalMaterial({ map: t, roughness: 0.22, clearcoat: 0.72, clearcoatRoughness: 0.16 });
  const card = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.009, 0.344), [edge, edge, top, edge, edge, edge]);
  card.position.y = 0.01; card.receiveShadow = true; grp.add(card);

  // Molded slot tab + chrome swivel lobster clasp + split D-ring + crimped ferrule
  const metal = new THREE.MeshStandardMaterial({ color: '#c0c4ca', metalness: 0.94, roughness: 0.2, envMapIntensity: 1.6 });
  const tab = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.016, 0.052), holderMat);
  tab.position.set(0, 0.009, -0.214); grp.add(tab);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.024, 0.0048, 8, 20), metal);
  ring.rotation.x = Math.PI / 2; ring.position.set(0, 0.011, -0.236); grp.add(ring);
  const clasp = new THREE.Mesh(new THREE.BoxGeometry(0.028, 0.013, 0.068), metal);
  clasp.position.set(0, 0.011, -0.274); clasp.castShadow = true; grp.add(clasp);
  const crimp = new THREE.Mesh(new THREE.BoxGeometry(0.062, 0.014, 0.024), metal);
  crimp.position.set(0, 0.011, -0.312); grp.add(crimp);

  // Woven herringbone lanyard ribbon texture lying flush on the wood bench
  const lc = document.createElement('canvas'); lc.width = 64; lc.height = 64;
  const lg = lc.getContext('2d');
  lg.fillStyle = '#243548'; lg.fillRect(0, 0, 64, 64);
  lg.fillStyle = '#b99351'; lg.fillRect(0, 0, 6, 64); lg.fillRect(58, 0, 6, 64);
  lg.strokeStyle = 'rgba(255,255,255,0.08)'; lg.lineWidth = 2;
  for (let y = -64; y < 128; y += 8) {
    lg.beginPath(); lg.moveTo(0, y); lg.lineTo(32, y + 12); lg.lineTo(64, y); lg.stroke();
  }
  const lanTex = new THREE.CanvasTexture(lc); lanTex.colorSpace = THREE.SRGBColorSpace;
  lanTex.wrapS = lanTex.wrapT = THREE.RepeatWrapping; lanTex.repeat.set(1, 14);
  const strapMat = new THREE.MeshStandardMaterial({ map: lanTex, bumpMap: lanTex, bumpScale: 0.004, roughness: 0.92, side: THREE.DoubleSide });

  const makeFlatStrap = (pts) => {
    const curve = new THREE.CatmullRomCurve3(pts);
    const segs = 44, w = 0.026;
    const pos = [], uvs = [], idx = [];
    for (let i = 0; i <= segs; i++) {
      const u = i / segs, p = curve.getPoint(u), tan = curve.getTangent(u);
      const nx = -tan.z, nz = tan.x, l = Math.hypot(nx, nz) || 1;
      pos.push(p.x + (nx / l) * w, p.y, p.z + (nz / l) * w);
      pos.push(p.x - (nx / l) * w, p.y, p.z - (nz / l) * w);
      uvs.push(0, u, 1, u);
      if (i < segs) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    geo.setIndex(idx); geo.computeVertexNormals();
    const m = new THREE.Mesh(geo, strapMat); m.castShadow = m.receiveShadow = true; return m;
  };
  grp.add(makeFlatStrap([
    new THREE.Vector3(-0.01, 0.006, -0.32),
    new THREE.Vector3(-0.14, 0.004, -0.46),
    new THREE.Vector3(-0.34, 0.004, -0.54),
    new THREE.Vector3(-0.52, 0.004, -0.38),
    new THREE.Vector3(-0.46, 0.004, -0.14),
  ]));
  grp.add(makeFlatStrap([
    new THREE.Vector3(0.01, 0.006, -0.32),
    new THREE.Vector3(-0.04, 0.004, -0.49),
    new THREE.Vector3(-0.22, 0.004, -0.62),
    new THREE.Vector3(-0.44, 0.004, -0.56),
    new THREE.Vector3(-0.62, 0.004, -0.36),
  ]));
  return grp;
}

function createLunchBag() {
  const g = new THREE.Group();
  // Woven canvas texture with stitching
  const c = document.createElement('canvas'); c.width = 256; c.height = 256;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#5e6b58'; ctx.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y += 4) { ctx.fillStyle = y % 8 ? 'rgba(255,255,255,0.04)' : 'rgba(0,0,0,0.05)'; ctx.fillRect(0, y, 256, 2); }
  for (let x = 0; x < 256; x += 4) { ctx.fillStyle = x % 8 ? 'rgba(255,255,255,0.035)' : 'rgba(0,0,0,0.04)'; ctx.fillRect(x, 0, 2, 256); }
  const canvasTex = new THREE.CanvasTexture(c); canvasTex.colorSpace = THREE.SRGBColorSpace;
  canvasTex.wrapS = canvasTex.wrapT = THREE.RepeatWrapping; canvasTex.repeat.set(2, 2);

  const canvasMat = new THREE.MeshStandardMaterial({ map: canvasTex, bumpMap: canvasTex, bumpScale: 0.008, roughness: 0.94 });
  const leatherMat = new THREE.MeshStandardMaterial({ color: '#6e4c32', roughness: 0.62 });
  const pocketMat = new THREE.MeshStandardMaterial({ color: '#4d5848', map: canvasTex, roughness: 0.94 });
  const brassMat = new THREE.MeshStandardMaterial({ color: '#b89452', metalness: 0.88, roughness: 0.28 });

  // Softly sculpted organic slouching bag body (subdivided box with natural taper & cloth bulges!)
  const bodyGeo = new THREE.BoxGeometry(0.56, 0.48, 0.34, 8, 8, 6);
  const pos = bodyGeo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    let x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
    const hNorm = (y + 0.24) / 0.48; // 0 bottom .. 1 top
    // Taper gently inward near top fold + soft outward bulge at lower belly
    const bulge = 1 + 0.09 * Math.sin(hNorm * Math.PI) * (1 - Math.abs(x) / 0.35);
    const pinch = 1 - 0.16 * Math.pow(hNorm, 2.2);
    x *= 1 - 0.08 * hNorm;
    z *= pinch * bulge;
    // Soft cloth side rounding
    const round = 1 - 0.04 * (Math.abs(x) > 0.22 ? 1 : 0) * (Math.abs(z) > 0.12 ? 1 : 0);
    pos.setXYZ(i, x * round, y, z * round);
  }
  bodyGeo.computeVertexNormals();
  const body = new THREE.Mesh(bodyGeo, canvasMat);
  body.position.y = 0.24; body.castShadow = body.receiveShadow = true; g.add(body);

  // Stitched front slip pocket with seam trim
  const pocket = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.22, 0.032), pocketMat);
  pocket.position.set(0, 0.16, 0.168); pocket.castShadow = pocket.receiveShadow = true; g.add(pocket);
  const zipLine = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.012, 0.036), brassMat);
  zipLine.position.set(0, 0.265, 0.17); g.add(zipLine);
  const zipPull = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.04, 0.014), brassMat);
  zipPull.position.set(0.06, 0.252, 0.194); g.add(zipPull);

  // Folded-over top canvas collar + brown leather clasp strap & brass snap buckle
  const rollGeo = new THREE.BoxGeometry(0.52, 0.11, 0.21, 6, 3, 4);
  const rp = rollGeo.attributes.position;
  for (let i = 0; i < rp.count; i++) {
    const x = rp.getX(i), y = rp.getY(i), z = rp.getZ(i);
    rp.setXYZ(i, x, y + Math.sin(x * 12) * 0.008, z * (1 - 0.1 * Math.abs(y) / 0.055));
  }
  rollGeo.computeVertexNormals();
  const foldTop = new THREE.Mesh(rollGeo, canvasMat);
  foldTop.position.set(0, 0.49, 0.01); foldTop.rotation.x = 0.16; foldTop.castShadow = foldTop.receiveShadow = true; g.add(foldTop);

  // Leather strap wrapping over the rolled top + brass buckle
  const strap = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.24, 0.26), leatherMat);
  strap.position.set(0, 0.43, 0.035); strap.castShadow = true; g.add(strap);
  const buckle = new THREE.Mesh(new THREE.TorusGeometry(0.026, 0.006, 6, 4), brassMat);
  buckle.rotation.z = Math.PI / 4; buckle.position.set(0, 0.36, 0.168); g.add(buckle);

  // Dual soft flat webbing carry handles on front & back
  for (const sz of [-0.085, 0.085]) {
    const hc = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.14, 0.51, sz),
      new THREE.Vector3(-0.08, 0.67, sz * 0.9),
      new THREE.Vector3(0.08, 0.67, sz * 0.9),
      new THREE.Vector3(0.14, 0.51, sz),
    ]);
    const hMesh = new THREE.Mesh(new THREE.TubeGeometry(hc, 20, 0.013, 8, false), leatherMat);
    hMesh.scale.z = 0.5; hMesh.castShadow = true; g.add(hMesh);
  }
  // Tiny stitched kraft name tag tied to handle
  const tag = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.05, 0.006), new THREE.MeshStandardMaterial({ color: '#c8ab80', roughness: 0.9 }));
  tag.position.set(0.14, 0.44, 0.11); tag.rotation.z = -0.35; g.add(tag);
  return g;
}

// High-resolution ruled school exam answer sheet with handwritten ink, equations & red PASS / FAIL grading!
function createAnswerSheet({ passed = false } = {}) {
  const W = 768, H = 1024;
  const c = document.createElement('canvas'); c.width = W; c.height = H;
  const g = c.getContext('2d');

  // Authentic slightly warm ruled loose-leaf paper
  g.fillStyle = '#f5f1e7'; g.fillRect(0, 0, W, H);
  g.strokeStyle = 'rgba(72, 102, 146, 0.32)'; g.lineWidth = 2;
  for (let y = 178; y < H - 30; y += 36) { g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); }
  // Double red left margin
  g.strokeStyle = 'rgba(176, 68, 62, 0.45)'; g.lineWidth = 2.2;
  g.beginPath(); g.moveTo(96, 0); g.lineTo(96, H); g.stroke();
  g.lineWidth = 1;
  g.beginPath(); g.moveTo(103, 0); g.lineTo(103, H); g.stroke();

  // Header block
  g.fillStyle = '#24221f'; g.font = '600 26px Georgia, serif'; g.fillText('UNIT TEST — PHYSICS & MATH', 124, 62);
  g.font = '500 17px Inter, sans-serif'; g.fillStyle = '#4e4a44';
  g.fillText('Name: Aarav Menon     Class: VIII-B     Roll: 24', 124, 104);
  g.strokeStyle = 'rgba(36,34,31,0.35)'; g.lineWidth = 2;
  g.beginPath(); g.moveTo(124, 128); g.lineTo(W - 40, 128); g.stroke();

  // Blue ballpoint handwritten answers
  g.fillStyle = '#28456e';
  g.strokeStyle = '#28456e';
  const lines = passed
    ? [
        'Q1.  Lift force on wing:',
        '      L = 1/2 ρ v² S CL',
        '      = 0.5 × 1.2 × 64 × 0.04',
        '      = 1.54 N  (steady glide)',
        '',
        'Q2.  Solve for x:',
        '      3x - 7 = 2x + 5',
        '      x = 12',
        '',
        'Q3.  Angle of attack trim:',
        '      α = 5.5° (below stall)',
        '      Range ≈ 26.4 m',
        '',
        'Q4.  Glide ratio L/D:',
        '      L/D = 1.54 / 0.34 = 4.53',
      ]
    : [
        'Q1.  Lift force on wing:',
        '      L = m × v × 2  ???',
        '      = 14.8 kg ??',
        '',
        'Q2.  Solve for x:',
        '      3x - 7 = 2x + 5',
        '      x = -2',
        '',
        'Q3.  Angle of attack:',
        '      α = 90° straight up',
        '      (forgot formula!)',
        '',
        'Q4.  Glide ratio L/D:',
        '      — skipped —',
      ];
  g.font = 'italic 26px Georgia, serif';
  lines.forEach((txt, i) => g.fillText(txt, 124, 210 + i * 36));

  // Teacher's red ink grading marks & stamp
  g.strokeStyle = '#b03028'; g.fillStyle = '#b03028';
  if (passed) {
    // Neat red ticks
    g.lineWidth = 4.5;
    for (const ty of [246, 390, 570, 714]) {
      g.beginPath(); g.moveTo(48, ty); g.lineTo(64, ty + 14); g.lineTo(86, ty - 16); g.stroke();
    }
    // Circled green-ink PASS badge
    g.strokeStyle = '#256942'; g.fillStyle = '#256942'; g.lineWidth = 6;
    g.save(); g.translate(548, 224); g.rotate(-0.14);
    g.strokeRect(-118, -48, 236, 96);
    g.font = '700 44px Georgia, serif'; g.textAlign = 'center';
    g.fillText('PASS', 0, -2);
    g.font = '600 26px Inter, sans-serif';
    g.fillText('46 / 50', 0, 32);
    g.restore();
    g.textAlign = 'left'; g.font = 'italic 24px Georgia, serif';
    g.fillText('Neat work!', 438, 760);
  } else {
    // Red crosses & underlined error
    g.lineWidth = 4.5;
    for (const ty of [246, 426, 534]) {
      g.beginPath(); g.moveTo(50, ty - 12); g.lineTo(78, ty + 12); g.moveTo(78, ty - 12); g.lineTo(50, ty + 12); g.stroke();
    }
    g.beginPath(); g.moveTo(190, 442); g.lineTo(310, 442); g.stroke();
    // Big bold red FAIL box
    g.lineWidth = 6;
    g.save(); g.translate(548, 228); g.rotate(0.16);
    g.strokeRect(-118, -48, 236, 96);
    g.font = '700 46px Georgia, serif'; g.textAlign = 'center';
    g.fillText('FAIL', 0, -2);
    g.font = '600 26px Inter, sans-serif';
    g.fillText('14 / 50', 0, 32);
    g.restore();
    g.textAlign = 'left'; g.font = 'italic 24px Georgia, serif';
    g.fillText('See me after class.', 392, 756);
  }

  // Faint center crease shadow on the paper sheet
  const cr = g.createLinearGradient(0, H / 2 - 14, 0, H / 2 + 14);
  cr.addColorStop(0, 'rgba(0,0,0,0)'); cr.addColorStop(0.5, 'rgba(60,48,32,0.08)'); cr.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = cr; g.fillRect(0, H / 2 - 14, W, 28);

  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  const mat = new THREE.MeshStandardMaterial({ map: t, roughness: 0.92, side: THREE.DoubleSide });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(0.58, 0.78), mat);
  m.rotation.x = -Math.PI / 2;
  m.receiveShadow = true; m.castShadow = false;
  return m;
}

function createCrumpledPaper(radius = 0.09, seed = 1, tint = '#f3efe6') {
  // Higher-subdivision organically creased paper ball (looks crumpled, not a low-poly gem!)
  const geo = new THREE.IcosahedronGeometry(radius, 3);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
    const f1 = Math.sin(x * 36 + seed * 2.1) * Math.cos(y * 32 + seed * 1.4);
    const f2 = Math.abs(Math.sin(z * 44 + x * 22 + seed * 3.7));
    const n = 0.68 + 0.34 * f2 + 0.16 * f1;
    pos.setXYZ(i, x * n, y * n * 0.84, z * n);
  }
  geo.computeVertexNormals();
  const mat = new THREE.MeshStandardMaterial({ color: tint, roughness: 0.94, flatShading: true });
  const m = new THREE.Mesh(geo, mat);
  m.castShadow = m.receiveShadow = true;
  return m;
}

function createSlimPen(bodyHex = '#2a3644') {
  const g = new THREE.Group();
  const steel = new THREE.MeshStandardMaterial({ color: '#c4c7cc', metalness: 0.9, roughness: 0.24 });
  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.0095, 0.0095, 0.48, 10), new THREE.MeshStandardMaterial({ color: bodyHex, roughness: 0.35, metalness: 0.25 }));
  body.rotation.z = Math.PI / 2;
  const cone = new THREE.Mesh(new THREE.ConeGeometry(0.0095, 0.06, 10), steel);
  cone.rotation.z = -Math.PI / 2; cone.position.x = 0.27;
  const clip = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.004, 0.006), steel);
  clip.position.set(-0.15, 0.011, 0);
  const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.0102, 0.0102, 0.025, 10), steel);
  cap.rotation.z = Math.PI / 2; cap.position.x = -0.245;
  g.add(body, cone, clip, cap);
  g.traverse((m) => { m.castShadow = m.receiveShadow = true; });
  return g;
}

export class Game {
  constructor(canvas, ui) {
    this.canvas = canvas;
    this.ui = ui;
    this.sound = new Sound();
    this.save = this.load();
    this.state = 'menu';
    this.t = 0;
    this.keys = {};
    this.ptr = { x: 0.5, y: 0.5, down: false, type: 'mouse', ox: 0, oy: 0, cx: 0, cy: 0 };
    this.inp = { roll: 0, pitch: 0 };
    this.aim = { yaw: 0, pitch: 5 };
    this.charge = { on: false, p: 0.72, held: 0 };
    this.orbit = { yaw: 0.62, pitch: 0.44, dist: 2.0, drag: false, lx: 0, ly: 0 };

    this.r = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
    this.r.shadowMap.enabled = true;
    this.r.shadowMap.type = THREE.PCFSoftShadowMap;
    this.r.toneMapping = THREE.ACESFilmicToneMapping;
    this.r.toneMappingExposure = 1.02;
    this.r.outputColorSpace = THREE.SRGBColorSpace;

    this.applySettings();
    this.buildMenuHero();
    this.buildStudio();
    this.bind();
    this.resize();
    this.sound.set(this.save.settings.vol, this.save.settings.muted);
    this.last = performance.now();
    this.r.setAnimationLoop(() => this.frame());
  }

  load() {
    const d = {
      design: 'dart', color: 'cotton', pattern: 'plain', clip: 0,
      settings: { vol: 0.65, muted: false, invert: false, quality: 'high' },
      levels: {}, seen: false,
    };
    try {
      const s = JSON.parse(localStorage.getItem(KEY));
      if (s) return { ...d, ...s, settings: { ...d.settings, ...(s.settings || {}) } };
    } catch (e) {}
    return d;
  }

  persist() { try { localStorage.setItem(KEY, JSON.stringify(this.save)); } catch (e) {} }

  applySettings() {
    const q = this.save.settings.quality;
    this.r.setPixelRatio(q === 'low' ? 1 : Math.min(window.devicePixelRatio || 1, 2));
    this.r.shadowMap.enabled = q !== 'low';
    if (this.hLight) this.hLight.castShadow = q !== 'low';
    if (this.wLight) this.wLight.castShadow = q !== 'low';
  }

  setSetting(k, v) {
    this.save.settings[k] = v; this.persist();
    this.sound.set(this.save.settings.vol, this.save.settings.muted);
    if (k === 'quality') { this.applySettings(); this.resize(); }
  }

  paper() {
    return {
      color: PAPER_COLORS.find((c) => c.id === this.save.color)?.c || '#f3f0e9',
      pattern: this.save.pattern,
    };
  }

  unlocked() {
    return true;
  }

  // ---------- Bright Nostalgic School Desk Front Page ----------
  buildMenuHero() {
    const s = this.mScene = new THREE.Scene();
    s.background = skyTexture('#d7e1ea', '#ede8de', '#e2dbd0');
    s.fog = new THREE.Fog('#eae4d9', 6.5, 18);
    s.environment = getEnvMap(this.r, 'classroom');

    // Warm, bright morning classroom light matching the previous clean white tone
    s.add(new THREE.HemisphereLight(0xf6f8fa, 0xb8a388, 0.85));
    const sun = new THREE.DirectionalLight(0xfff4df, 2.35);
    sun.position.set(-3.2, 4.4, 2.6);
    sun.castShadow = this.save.settings.quality !== 'low';
    sun.shadow.mapSize.set(2048, 2048);
    Object.assign(sun.shadow.camera, { left: -3.2, right: 3.2, top: 3.2, bottom: -3.2, near: 0.5, far: 14 });
    sun.shadow.bias = -0.00035; sun.shadow.normalBias = 0.012;
    s.add(sun);

    const fill = new THREE.DirectionalLight(0xeef3f8, 0.55);
    fill.position.set(3.4, 2.2, 2.4);
    s.add(fill);

    const deskWood = getSchoolDeskWoodSet();
    const oakMat = new THREE.MeshStandardMaterial({
      map: deskWood.map, bumpMap: deskWood.bumpMap, bumpScale: 0.012, roughnessMap: deskWood.roughnessMap,
      roughness: 0.56, envMapIntensity: 1.0,
    });
    const drawerWood = new THREE.MeshStandardMaterial({ map: getWalnutSet([1, 1]).map, roughness: 0.68 });
    const innerWood = new THREE.MeshStandardMaterial({ color: '#9c7e5a', roughness: 0.82 });
    const steelMat = new THREE.MeshStandardMaterial({ color: '#3a3c3e', metalness: 0.72, roughness: 0.36 });
    const brassMat = new THREE.MeshStandardMaterial({ color: '#bd9a5c', metalness: 0.88, roughness: 0.28 });

    // Clean sunlit classroom plaster wall with walnut wainscoting, floor, & subtle chalkboard edge
    const plaster = getPlasterSet('#ede9e1', [3, 1]);
    const backWall = new THREE.Mesh(
      new THREE.BoxGeometry(16, 7, 0.2),
      new THREE.MeshStandardMaterial({ map: plaster.map, bumpMap: plaster.bumpMap, bumpScale: 0.004, roughness: 0.94 })
    );
    backWall.position.set(0, 2.0, -3.4); backWall.receiveShadow = true; s.add(backWall);

    // Real parquet classroom floor beneath the school bench
    const pq = getParquetSet([4, 3]);
    const roomFloor = new THREE.Mesh(
      new THREE.PlaneGeometry(16, 12),
      new THREE.MeshStandardMaterial({ map: pq.map, bumpMap: pq.bumpMap, bumpScale: 0.006, roughnessMap: pq.roughnessMap, roughness: 0.58 })
    );
    roomFloor.rotation.x = -Math.PI / 2; roomFloor.position.set(0, -1.56, 0.2); roomFloor.receiveShadow = true; s.add(roomFloor);

    // Classic walnut chair-rail wainscoting strip on lower classroom wall
    const wainscot = new THREE.Mesh(new THREE.BoxGeometry(16, 1.05, 0.04), drawerWood);
    wainscot.position.set(0, -0.96, -3.28); wainscot.receiveShadow = true; s.add(wainscot);
    const rail = new THREE.Mesh(new THREE.BoxGeometry(16, 0.055, 0.08), drawerWood);
    rail.position.set(0, -0.42, -3.27); s.add(rail);

    // Subtle green slate chalkboard edge in background right for unmistakable classroom memory
    const cbFrame = new THREE.Mesh(new THREE.BoxGeometry(3.8, 1.75, 0.06), drawerWood);
    cbFrame.position.set(2.9, 1.08, -3.26); s.add(cbFrame);
    const cbSlate = new THREE.Mesh(new THREE.BoxGeometry(3.64, 1.58, 0.07), new THREE.MeshStandardMaterial({ map: getChalkboardTex(), roughness: 0.88 }));
    cbSlate.position.set(2.9, 1.08, -3.255); s.add(cbSlate);
    const cbTray = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.045, 0.14), drawerWood);
    cbTray.position.set(2.9, 0.22, -3.22); s.add(cbTray);
    const chalkMat = new THREE.MeshStandardMaterial({ color: '#f2f0e8', roughness: 0.96 });
    for (let i = 0; i < 3; i++) {
      const ch = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.1, 6), chalkMat);
      ch.rotation.z = Math.PI / 2; ch.position.set(2.1 + i * 0.22, 0.255, -3.2); s.add(ch);
    }
    const cbEraser = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.05, 0.08), new THREE.MeshStandardMaterial({ color: '#3b3732', roughness: 0.95 }));
    cbEraser.position.set(3.05, 0.265, -3.2); s.add(cbEraser);

    // Soft bright window sunlight streak crossing wall and bench
    const beam = new THREE.Mesh(
      new THREE.PlaneGeometry(3.4, 6.6),
      new THREE.MeshBasicMaterial({ map: getSunbeamTex(), color: 0xfff5e4, transparent: true, opacity: 0.24, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending })
    );
    beam.position.set(-1.6, 1.5, -1.3); beam.rotation.set(0.12, 0.2, -0.78); s.add(beam);

    // ---------- Authentic Wooden School Bench with Steel Frame, Pencil Groove, Hook & Open Drawer ----------
    const DW = 3.6, DD = 2.0, DT = 0.082;
    const deskTop = new THREE.Mesh(new THREE.BoxGeometry(DW, DT, DD), oakMat);
    deskTop.position.set(0, -DT / 2, -0.15);
    deskTop.castShadow = deskTop.receiveShadow = true;
    s.add(deskTop);

    // Rounded dark steel edge bumper strip along front bench lip (classic school desk detail!)
    const lipTrim = new THREE.Mesh(new THREE.BoxGeometry(DW + 0.012, 0.018, 0.022), steelMat);
    lipTrim.position.set(0, -DT + 0.01, DD / 2 - 0.14); s.add(lipTrim);

    // Carved recessed horizontal pencil groove running near the back edge of the bench
    const grooveMat = new THREE.MeshStandardMaterial({ color: '#5c3c20', roughness: 0.85 });
    const groove = new THREE.Mesh(new THREE.BoxGeometry(DW - 0.45, 0.004, 0.042), grooveMat);
    groove.position.set(0, 0.001, -0.96); groove.receiveShadow = true; s.add(groove);

    // Small steel school-bag hook bolted to the left side edge of the bench
    const hookCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-DW / 2 - 0.01, -0.12, -0.12),
      new THREE.Vector3(-DW / 2 - 0.11, -0.16, -0.12),
      new THREE.Vector3(-DW / 2 - 0.12, -0.26, -0.12),
      new THREE.Vector3(-DW / 2 - 0.06, -0.29, -0.12),
    ]);
    const bagHook = new THREE.Mesh(new THREE.TubeGeometry(hookCurve, 16, 0.014, 8, false), steelMat);
    bagHook.castShadow = true; s.add(bagHook);

    // Desk wooden side aprons & welded tubular steel legs with side crossbars + rubber glides
    const apronL = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.34, DD - 0.25), drawerWood); apronL.position.set(-1.28, -0.24, -0.15); apronL.castShadow = true; s.add(apronL);
    const apronR = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.34, DD - 0.25), drawerWood); apronR.position.set(1.28, -0.24, -0.15); apronR.castShadow = true; s.add(apronR);
    for (const sx of [-1.62, 1.62]) {
      for (const sz of [-0.96, 0.66]) {
        const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, 1.5, 12), steelMat);
        leg.position.set(sx, -0.82, sz); leg.castShadow = true; s.add(leg);
        // Visible brass/steel bracket bolts under bench corners
        const bolt = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.02, 8), brassMat);
        bolt.position.set(sx, -0.095, sz); s.add(bolt);
      }
      // Side steel crossbar joining front & rear legs
      const sideBar = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 1.62, 10), steelMat);
      sideBar.rotation.x = Math.PI / 2; sideBar.position.set(sx, -1.16, -0.15); s.add(sideBar);
    }

    // Center pull-out DRAWER slid HALFWAY OPEN facing the viewer!
    const drW = 1.68, drD = 1.12, drH = 0.26, drZ = 0.88;
    const drGrp = new THREE.Group();
    const dBot = new THREE.Mesh(new THREE.BoxGeometry(drW, 0.025, drD), innerWood); dBot.position.y = -drH; dBot.receiveShadow = true; drGrp.add(dBot);
    const dBack = new THREE.Mesh(new THREE.BoxGeometry(drW, drH, 0.03), innerWood); dBack.position.set(0, -drH / 2, -drD / 2); drGrp.add(dBack);
    const dL = new THREE.Mesh(new THREE.BoxGeometry(0.035, drH, drD), innerWood); dL.position.set(-drW / 2, -drH / 2, 0); drGrp.add(dL);
    const dR = new THREE.Mesh(new THREE.BoxGeometry(0.035, drH, drD), innerWood); dR.position.set(drW / 2, -drH / 2, 0); drGrp.add(dR);
    // Drawer front panel + brass pull handle
    const dFront = new THREE.Mesh(new THREE.BoxGeometry(drW + 0.08, drH + 0.04, 0.04), drawerWood); dFront.position.set(0, -drH / 2 + 0.01, drD / 2); dFront.castShadow = dFront.receiveShadow = true; drGrp.add(dFront);
    const handle = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.026, 0.04), brassMat); handle.position.set(0, -drH / 2 + 0.01, drD / 2 + 0.04); drGrp.add(handle);

    // Crushed / crumpled paper balls tossed inside the open drawer!
    const paperSpecs = [
      [-0.48, -0.15, 0.18, 0.115, '#f4f1ea', 1],
      [-0.18, -0.16, 0.30, 0.105, '#e9e2d2', 2],
      [0.18, -0.14, 0.22, 0.125, '#f6f3ed', 3],
      [0.52, -0.15, 0.32, 0.10, '#d8e2ea', 4],
      [-0.02, -0.15, 0.38, 0.108, '#efe8da', 5],
      [0.34, -0.16, 0.40, 0.095, '#f2eee4', 6],
    ];
    for (const [px, py, pz, pr, col, sd] of paperSpecs) {
      const ball = createCrumpledPaper(pr, sd, col);
      ball.position.set(px, py, pz); ball.rotation.set(sd, sd * 1.7, sd * 0.6);
      drGrp.add(ball);
    }
    // Small classic pink/white rubber eraser tucked in drawer corner
    const eraser = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.055, 0.085), new THREE.MeshStandardMaterial({ color: '#c48f82', roughness: 0.9 }));
    eraser.position.set(-0.62, -0.21, 0.36); eraser.rotation.y = 0.28; drGrp.add(eraser);

    drGrp.position.set(0, -0.08, drZ);
    s.add(drGrp);

    // ---------- On-Desk Nostalgic School Props ----------
    // Left side: Realistic 3D Student ID Card in holder with flat lanyard + sculpted Lunch Bag
    const idCard = createIdCard();
    idCard.position.set(-1.14, 0, 0.32);
    idCard.rotation.y = 0.28;
    s.add(idCard);

    const lunchBag = createLunchBag();
    lunchBag.position.set(-1.26, 0, -0.62);
    lunchBag.rotation.y = 0.34;
    s.add(lunchBag);

    // Two realistic ruled Answer Sheets on desk: one graded FAIL (14/50), one graded PASS (46/50)
    const failSheet = createAnswerSheet({ passed: false });
    failSheet.position.set(-0.54, 0.003, -0.44);
    failSheet.rotation.z = 0.14;
    s.add(failSheet);

    const passSheet = createAnswerSheet({ passed: true });
    passSheet.position.set(0.56, 0.005, -0.48);
    passSheet.rotation.z = -0.11;
    s.add(passSheet);

    // Second paper plane (muted lined ivory Wide Glider) resting naturally on the center desk beside the player's plane!
    const secondPlane = new PaperRig(designById('albatross').fold, { color: '#ebe4d5', pattern: 'lined' });
    secondPlane.setProgress(3);
    secondPlane.group.scale.setScalar(2.15);
    secondPlane.group.position.set(-0.22, 0.068, 0.16);
    secondPlane.group.rotation.set(-0.04, 0.92, 0.32);
    s.add(secondPlane.group);

    // Right side: Scale (ruler), pencils, and pens!
    const ruler = createRulerMesh();
    ruler.position.set(1.04, 0.0045, 0.04);
    ruler.rotation.y = -1.22;
    s.add(ruler);

    const makePencil = (hex, x, z, ry) => {
      const p = new THREE.Group();
      const b = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.011, 0.56, 6), new THREE.MeshStandardMaterial({ color: hex, roughness: 0.55 }));
      b.rotation.z = Math.PI / 2;
      const tip = new THREE.Mesh(new THREE.ConeGeometry(0.011, 0.058, 6), new THREE.MeshStandardMaterial({ color: '#d8bc96', roughness: 0.78 }));
      tip.rotation.z = -Math.PI / 2; tip.position.x = 0.308;
      const lead = new THREE.Mesh(new THREE.ConeGeometry(0.0038, 0.018, 6), new THREE.MeshStandardMaterial({ color: '#2b2a29', roughness: 0.6 }));
      lead.rotation.z = -Math.PI / 2; lead.position.x = 0.332;
      const fer = new THREE.Mesh(new THREE.CylinderGeometry(0.0115, 0.0115, 0.04, 12), brassMat);
      fer.rotation.z = Math.PI / 2; fer.position.x = -0.295;
      p.add(b, tip, lead, fer);
      p.position.set(x, 0.011, z); p.rotation.y = ry;
      p.traverse((m) => { m.castShadow = m.receiveShadow = true; });
      return p;
    };
    s.add(makePencil('#c99d44', 1.24, 0.24, -1.04));
    s.add(makePencil('#3d5245', 1.36, 0.14, -1.16));

    const pen1 = createSlimPen('#2c3c4f'); pen1.position.set(0.92, 0.01, 0.36); pen1.rotation.y = -0.82; s.add(pen1);
    const pen2 = createSlimPen('#7a3e38'); pen2.position.set(1.16, 0.01, 0.44); pen2.rotation.y = -0.68; s.add(pen2);

    // One stray crumpled paper ball resting near back-right corner
    const stray = createCrumpledPaper(0.088, 9, '#f3efe6');
    stray.position.set(1.42, 0.072, -0.74); s.add(stray);

    // Subtle sunlit dust motes
    const dn = 48, dPos = new Float32Array(dn * 3);
    this.menuDustSeed = [];
    for (let i = 0; i < dn; i++) {
      const sd = { x: (Math.random() - 0.5) * 4.4, y: 0.2 + Math.random() * 1.9, z: -1.4 + Math.random() * 2.6, ph: Math.random() * 6.28 };
      this.menuDustSeed.push(sd);
      dPos[i * 3] = sd.x; dPos[i * 3 + 1] = sd.y; dPos[i * 3 + 2] = sd.z;
    }
    const dGeo = new THREE.BufferGeometry(); dGeo.setAttribute('position', new THREE.BufferAttribute(dPos, 3));
    this.menuDust = new THREE.Points(dGeo, new THREE.PointsMaterial({ map: getDustTex(), color: 0xfff5e0, size: 0.032, transparent: true, opacity: 0.45, depthWrite: false }));
    s.add(this.menuDust);

    this.mCam = new THREE.PerspectiveCamera(39, 1, 0.05, 40);
    this.mRig = null;
    this.makeMenuRig();
  }

  makeMenuRig() {
    if (!this.mScene) return;
    if (this.mRig) { this.mScene.remove(this.mRig.group); this.mRig.dispose(); }
    const r = this.mRig = new PaperRig(designById(this.save.design).fold, this.paper());
    r.setClip(this.save.clip);
    r.group.scale.setScalar(2.8);
    r.setProgress(3);
    this.mScene.add(r.group);
  }

  // ---------- Editorial Sunlit Oak Desk (Workbench — untouched) ----------
  buildStudio() {
    const s = this.hScene = new THREE.Scene();
    s.background = skyTexture('#cdd9e4', '#e8e0d2', '#d9cfbe');
    s.fog = new THREE.Fog('#e4dccf', 5.2, 16);
    s.environment = getEnvMap(this.r, 'classroom');

    s.add(new THREE.HemisphereLight(0xf3f5f8, 0x877259, 0.65));

    // Warm morning key light streaming obliquely from window
    const d = this.hLight = new THREE.DirectionalLight(0xfff0d2, 2.6);
    d.position.set(-2.9, 3.0, 1.4);
    d.castShadow = this.save.settings.quality !== 'low';
    d.shadow.mapSize.set(2048, 2048);
    Object.assign(d.shadow.camera, { left: -2.4, right: 2.4, top: 2.4, bottom: -2.4, near: 0.5, far: 12 });
    d.shadow.bias = -0.00035;
    d.shadow.normalBias = 0.01;
    s.add(d);

    const rim = new THREE.DirectionalLight(0xd9e6f5, 0.48);
    rim.position.set(3.4, 1.9, -2.6);
    s.add(rim);

    // Rich oak tabletop with visible warm planks
    const oak = getOakSet([3, 2]);
    const deskMat = new THREE.MeshStandardMaterial({
      map: oak.map, bumpMap: oak.bumpMap, bumpScale: 0.008, roughnessMap: oak.roughnessMap,
      roughness: 0.5, envMapIntensity: 1.0,
    });
    const desk = new THREE.Mesh(new THREE.BoxGeometry(7.2, 0.09, 4.6), deskMat);
    desk.position.set(0.2, -0.045, 0);
    desk.receiveShadow = true; desk.castShadow = true;
    s.add(desk);

    // Clean sunlit classroom wall & steel window bay behind desk (no odd floating tree stick!)
    const plaster = getPlasterSet('#e6e0d4', [2, 1]);
    const wallMat = new THREE.MeshStandardMaterial({ map: plaster.map, bumpMap: plaster.bumpMap, bumpScale: 0.005, roughness: 0.94 });
    const steelMat = new THREE.MeshStandardMaterial({ color: '#2b2c2e', metalness: 0.72, roughness: 0.36 });

    const backWall = new THREE.Mesh(new THREE.BoxGeometry(10, 5.5, 0.24), wallMat);
    backWall.position.set(2.8, 2.0, -2.5); backWall.receiveShadow = true; s.add(backWall);
    const windowPillar = new THREE.Mesh(new THREE.BoxGeometry(0.55, 5.5, 0.34), wallMat);
    windowPillar.position.set(-2.2, 2.0, -2.48); s.add(windowPillar);
    const mullion = new THREE.Mesh(new THREE.BoxGeometry(0.055, 5.5, 0.08), steelMat);
    mullion.position.set(-3.7, 2.0, -2.35); s.add(mullion);
    const hMull = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.055, 0.08), steelMat);
    hMull.position.set(-3.7, 1.35, -2.35); s.add(hMull);

    // Soft distant sunlit tree foliage seen subtly *outside* the window bay
    const extTree = createRealisticTree({ height: 5.5, style: 'oak', seed: 404 });
    extTree.group.position.set(-4.6, -2.4, -5.2);
    s.add(extTree.group);

    // Soft volumetric diagonal window beam
    const beam = new THREE.Mesh(
      new THREE.PlaneGeometry(2.6, 5.4),
      new THREE.MeshBasicMaterial({
        map: getSunbeamTex(), color: 0xfff1d4, transparent: true, opacity: 0.32,
        side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending,
      })
    );
    beam.position.set(-0.9, 1.55, -0.5);
    beam.rotation.set(0.22, 0.25, -0.78);
    s.add(beam);

    // Delicate sunlit dust motes
    const dn = 56, dPos = new Float32Array(dn * 3);
    this.studioDustSeed = [];
    for (let i = 0; i < dn; i++) {
      const sd = { x: (Math.random() - 0.5) * 4.5, y: 0.18 + Math.random() * 1.8, z: (Math.random() - 0.5) * 3.4, ph: Math.random() * 6.28 };
      this.studioDustSeed.push(sd);
      dPos[i * 3] = sd.x; dPos[i * 3 + 1] = sd.y; dPos[i * 3 + 2] = sd.z;
    }
    const dGeo = new THREE.BufferGeometry(); dGeo.setAttribute('position', new THREE.BufferAttribute(dPos, 3));
    this.studioDust = new THREE.Points(dGeo, new THREE.PointsMaterial({ map: getDustTex(), color: 0xfff4dd, size: 0.03, transparent: true, opacity: 0.45, depthWrite: false }));
    s.add(this.studioDust);

    // Cohesive right-side editorial still life (NEVER crosses the left menu typography!)
    const notebook = createHardcoverNotebook();
    notebook.position.set(0.14, 0, -0.98);
    notebook.rotation.y = 0.24;
    s.add(notebook);

    const ruler = createRulerMesh();
    ruler.position.set(0.72, 0.0045, 0.44);
    ruler.rotation.y = -0.24;
    s.add(ruler);

    const pencil = new THREE.Group();
    const pBody = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.011, 0.54, 6), new THREE.MeshStandardMaterial({ color: '#39463e', roughness: 0.52 }));
    pBody.rotation.z = Math.PI / 2;
    const pTip = new THREE.Mesh(new THREE.ConeGeometry(0.011, 0.056, 6), new THREE.MeshStandardMaterial({ color: '#d8bc96', roughness: 0.78 }));
    pTip.rotation.z = -Math.PI / 2; pTip.position.x = 0.295;
    const pLead = new THREE.Mesh(new THREE.ConeGeometry(0.0038, 0.018, 6), new THREE.MeshStandardMaterial({ color: '#2b2a29', roughness: 0.6 }));
    pLead.rotation.z = -Math.PI / 2; pLead.position.x = 0.318;
    const pFer = new THREE.Mesh(new THREE.CylinderGeometry(0.0115, 0.0115, 0.04, 12), new THREE.MeshStandardMaterial({ color: '#c2a062', metalness: 0.9, roughness: 0.26 }));
    pFer.rotation.z = Math.PI / 2; pFer.position.x = -0.285;
    pencil.add(pBody, pTip, pLead, pFer);
    pencil.position.set(0.68, 0.011, 0.26);
    pencil.rotation.y = -0.14;
    pencil.traverse((m) => { m.castShadow = m.receiveShadow = true; });
    s.add(pencil);

    // Stacked spare cotton sheets on far right
    for (let i = 0; i < 4; i++) {
      const sh = new THREE.Mesh(
        new THREE.BoxGeometry(0.56, 0.003, 0.78),
        new THREE.MeshStandardMaterial({ color: i === 3 ? '#f3f0e9' : '#e5dfd3', roughness: 0.92 })
      );
      sh.position.set(1.18 + i * 0.012, 0.0018 + i * 0.0038, -0.22 + i * 0.01);
      sh.rotation.y = -0.12 + i * 0.03;
      sh.castShadow = sh.receiveShadow = true;
      s.add(sh);
    }

    // Matte stoneware coffee mug framed naturally beside notebook
    const mug = createCeramicMug();
    mug.position.set(0.76, 0, -0.82);
    mug.rotation.y = -0.6;
    s.add(mug);

    this.hCam = new THREE.PerspectiveCamera(34, 1, 0.05, 40);
    this.hRig = null;
    this.makeHangarRig();
    this.hRig.setProgress(3);
    this.fp = 3;
  }

  makeHangarRig() {
    if (this.hRig) { this.hScene.remove(this.hRig.group); this.hRig.dispose(); }
    const r = this.hRig = new PaperRig(designById(this.save.design).fold, this.paper());
    r.setClip(this.save.clip);
    r.group.scale.setScalar(2.75);
    this.hScene.add(r.group);
    r.setProgress(this.fp ?? 3);
  }

  playFold(dur = 2.8, silent) {
    this.foldAnim = { t: 0, dur, last: 0 };
    this.hRig.setProgress(0);
    this.fp = 0;
    this.silentFold = silent;
  }

  setDesign(id) { this.save.design = id; this.persist(); this.makeHangarRig(); this.makeMenuRig(); this.playFold(2.2); }
  setColor(id) { this.save.color = id; this.persist(); this.hRig.setPaper(this.paper()); this.mRig?.setPaper(this.paper()); }
  setPattern(id) { this.save.pattern = id; this.persist(); this.hRig.setPaper(this.paper()); this.mRig?.setPaper(this.paper()); }
  setClip(v) { this.save.clip = v; this.persist(); this.hRig.setClip(v); this.mRig?.setClip(v); }

  // ---------- World ----------
  disposeWorld() {
    if (!this.W) return;
    this.W.dispose();
    this.wScene = null; this.W = null;
    this.planeRig?.dispose(); this.planeRig = null;
  }

  startLevel(id) {
    this.disposeWorld();
    this.sound.init();
    const def = this.level = levelById(id);
    const prevBest = this.save.levels[def.id]?.best || 0;
    const W = this.W = buildWorld(def, prevBest);
    const sk = def.sky;

    const s = this.wScene = new THREE.Scene();
    s.background = skyTexture(sk.top, sk.bottom);
    s.fog = new THREE.Fog(sk.fog, sk.fogN, sk.fogF);
    s.environment = getEnvMap(this.r, def.env || 'day');

    s.add(new THREE.HemisphereLight(new THREE.Color(sk.ambTop), new THREE.Color(sk.ambBot), sk.amb));

    const d = this.wLight = new THREE.DirectionalLight(new THREE.Color(sk.sunCol || '#fff2d8'), sk.sunI);
    this.sunDir = new V3(...sk.sun).normalize();
    const sz = ['hall', 'lab', 'library', 'studio', 'conservatory', 'auditorium', 'gym', 'station', 'corridor', 'canteen', 'music'].includes(def.id) ? 18 : 28;
    d.castShadow = this.save.settings.quality !== 'low';
    d.shadow.mapSize.set(2048, 2048);
    Object.assign(d.shadow.camera, { left: -sz, right: sz, top: sz, bottom: -sz, near: 1, far: 185 });
    d.shadow.bias = -0.00045;
    d.shadow.normalBias = 0.025;
    s.add(d, d.target, W.group);

    if (['hall', 'lab', 'library', 'studio', 'gym', 'corridor', 'canteen', 'music'].includes(def.id)) {
      const fill = new THREE.DirectionalLight(0xeef4fa, 0.42);
      fill.position.set(10, 8, -4);
      s.add(fill);
    }

    this.wCam = new THREE.PerspectiveCamera(58, window.innerWidth / window.innerHeight, 0.05, 980);
    s.add(this.wCam);

    this.planeRig = new PaperRig(designById(this.save.design).fold, this.paper());
    this.planeRig.setClip(this.save.clip);
    this.planeRig.setProgress(3);
    this.planeRig.group.scale.setScalar(PS);
    s.add(this.planeRig.group);

    this.trailN = 88; this.trail = [];
    const tg = new THREE.BufferGeometry();
    tg.setAttribute('position', new THREE.BufferAttribute(new Float32Array(this.trailN * 6), 3));
    tg.setAttribute('a', new THREE.BufferAttribute(new Float32Array(this.trailN * 2), 1));
    const idx = [];
    for (let i = 0; i < this.trailN - 1; i++) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
    tg.setIndex(idx); tg.setDrawRange(0, 0);
    this.trailMat = new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, side: THREE.DoubleSide,
      uniforms: { col: { value: new THREE.Color('#f7f5f0') } },
      vertexShader: 'attribute float a; varying float vA; void main(){ vA=a; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }',
      fragmentShader: 'uniform vec3 col; varying float vA; void main(){ gl_FragColor=vec4(col, vA*0.18); }',
    });
    this.trailMesh = new THREE.Mesh(tg, this.trailMat);
    this.trailMesh.frustumCulled = false; s.add(this.trailMesh);

    const dg = new THREE.BufferGeometry();
    dg.setAttribute('position', new THREE.BufferAttribute(new Float32Array(36 * 3), 3));
    this.dots = new THREE.Points(dg, new THREE.PointsMaterial({
      color: 0xffffff, size: ['hall', 'lab', 'library'].includes(def.id) ? 0.085 : 0.19,
      transparent: true, opacity: 0.78, depthWrite: false, fog: false,
    }));
    this.dots.frustumCulled = false; s.add(this.dots);

    const n = 34, sp = new Float32Array(n * 6);
    this.streak = [];
    for (let i = 0; i < n; i++) this.streak.push({ x: (Math.random() - 0.5) * 9, y: (Math.random() - 0.5) * 5, z: -Math.random() * 14 });
    const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.BufferAttribute(sp, 3));
    this.streakMat = new THREE.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0, depthWrite: false, fog: false });
    this.streakMesh = new THREE.LineSegments(sg, this.streakMat);
    this.streakMesh.frustumCulled = false; this.wCam.add(this.streakMesh);

    this.S = createFlight(designById(this.save.design), this.save.clip);
    this.run = { calls: 0, drafts: 0, goal: false, thermalT: 0, time: 0, dist: 0, soft: false, inTarget: false };
    this.defPower = def.defPower ?? 0.72;
    this.aim = { yaw: 0, pitch: def.defPitch ?? 5 };
    this.charge = { on: false, p: this.defPower, held: 0 };
    this.wt = 0; this.camInit = false;
    this.setState('ready');
    this.poseReady();
  }

  poseReady() {
    const st = this.level.start;
    launch(this.S, { x: st.x, y: st.y, z: st.z, yaw: this.aim.yaw, pitch: this.aim.pitch * Math.PI / 180, speed: 0 });
    this.pose();
  }

  pose() {
    const S = this.S;
    const m = new THREE.Matrix4().makeBasis(new V3(-S.rx, -S.ry, -S.rz), new V3(S.ux, S.uy, S.uz), new V3(S.fx, S.fy, S.fz));
    const g = this.planeRig.group;
    g.quaternion.setFromRotationMatrix(m); g.position.set(S.x, S.y, S.z);
  }

  setState(s) { this.state = s; document.body.className = 'mode-' + s; this.ui.state(s, this); }

  chargeStart() {
    if (this.state !== 'ready') return;
    this.sound.init(); this.charge.on = true; this.charge.held = 0; this.charge.p = this.defPower;
  }

  chargeEnd() { if (this.state === 'ready' && this.charge.on) this.throwNow(); }

  throwNow() {
    const p = this.charge.held < 0.16 ? this.defPower : clamp(this.charge.p, 0.5, 1.0);
    const def = this.level, st = def.start;
    this.charge.on = false;
    const S = this.S;
    launch(S, {
      x: st.x, y: st.y, z: st.z,
      yaw: this.aim.yaw, pitch: this.aim.pitch * Math.PI / 180,
      speed: lerp(def.speed[0], def.speed[1], p),
    });
    this.trail = [];
    this.run = { calls: 0, drafts: 0, goal: false, thermalT: 0, time: 0, dist: 0, soft: false, inTarget: false };
    this.W.draftsEntered.clear();
    this.dots.visible = false;
    this.sound.throwSfx();
    this.setState('flight');
  }

  bind() {
    const k = this.keys;
    addEventListener('keydown', (e) => {
      if (e.target.tagName === 'INPUT') return;
      const c = e.code; k[c] = true;
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(c)) e.preventDefault();
      if (c === 'Space' && !e.repeat) {
        if (this.state === 'ready') this.chargeStart();
        else if (this.state === 'result') this.retry();
      }
      if (c === 'KeyP' || c === 'Escape') {
        if (this.state === 'flight') this.pause();
        else if (this.state === 'paused') this.resume();
      }
      if (c === 'KeyR' && ['flight', 'paused', 'ready', 'result'].includes(this.state)) this.startLevel(this.level.id);
    });
    addEventListener('keyup', (e) => { this.keys[e.code] = false; if (e.code === 'Space') this.chargeEnd(); });
    addEventListener('blur', () => { if (this.state === 'flight') this.pause(); });
    addEventListener('resize', () => this.resize());

    const cv = this.canvas;
    cv.addEventListener('pointerdown', (e) => {
      this.sound.init();
      const p = this.ptr; p.down = true; p.type = e.pointerType; p.ox = e.clientX; p.oy = e.clientY;
      this.pointerMove(e);
      if (this.state === 'ready' && e.pointerType === 'mouse') this.chargeStart();
      if (this.state === 'hangar') { this.orbit.drag = true; this.orbit.lx = e.clientX; this.orbit.ly = e.clientY; }
      cv.setPointerCapture?.(e.pointerId);
    });
    cv.addEventListener('pointermove', (e) => this.pointerMove(e));
    const up = (e) => { this.ptr.down = false; this.orbit.drag = false; if (this.state === 'ready' && e.pointerType === 'mouse') this.chargeEnd(); };
    cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
    cv.addEventListener('wheel', (e) => { if (this.state === 'hangar') this.orbit.dist = clamp(this.orbit.dist + e.deltaY * 0.0018, 1.15, 3.2); }, { passive: true });
  }

  pointerMove(e) {
    const p = this.ptr, w = window.innerWidth, h = window.innerHeight;
    p.type = e.pointerType; p.x = e.clientX / w; p.y = e.clientY / h; p.cx = e.clientX; p.cy = e.clientY;
    if (this.orbit.drag) {
      this.orbit.yaw -= (e.clientX - this.orbit.lx) * 0.007;
      this.orbit.pitch = clamp(this.orbit.pitch + (e.clientY - this.orbit.ly) * 0.005, 0.14, 1.38);
      this.orbit.lx = e.clientX; this.orbit.ly = e.clientY;
    }
    if (this.state === 'ready' && (e.pointerType === 'mouse' || p.down)) {
      const pm = this.level.pitchMax;
      this.aim.yaw = clamp((p.x - 0.5) * 1.1, -0.55, 0.55);
      this.aim.pitch = lerp(pm, -2, clamp((p.y - 0.18) / 0.64, 0, 1));
    }
  }

  readInput(dt) {
    const k = this.keys, inv = this.save.settings.invert ? -1 : 1;
    let roll = 0, pitch = 0;
    roll += (k.ArrowRight || k.KeyD ? 1 : 0) - (k.ArrowLeft || k.KeyA ? 1 : 0);
    pitch += ((k.ArrowUp || k.KeyW ? 1 : 0) - (k.ArrowDown || k.KeyS ? 1 : 0)) * inv;
    const p = this.ptr;
    if (p.type === 'mouse') {
      const dx = p.x - 0.5, dy = 0.5 - p.y;
      if (Math.abs(dx) > 0.1) roll += clamp((dx - Math.sign(dx) * 0.1) * 2.1, -1, 1);
      if (Math.abs(dy) > 0.1) pitch += clamp((dy - Math.sign(dy) * 0.1) * 1.8, -1, 1) * inv;
    } else if (p.down) {
      roll += clamp((p.cx - p.ox) / 95, -1, 1);
      pitch += clamp(-(p.cy - p.oy) / 95, -1, 1) * inv;
    }
    roll = clamp(roll, -1, 1); pitch = clamp(pitch, -1, 1);
    const kk = Math.min(1, 8.5 * dt);
    this.inp.roll += (roll - this.inp.roll) * kk; this.inp.pitch += (pitch - this.inp.pitch) * kk;
  }

  pause() { if (this.state === 'flight') this.setState('paused'); }
  resume() { if (this.state === 'paused') { this.last = performance.now(); this.setState('flight'); } }
  go(s) {
    this.sound.init();
    if (s === 'hangar' && this.state !== 'hangar') { this.orbit.dist = 1.95; this.orbit.pitch = 0.46; this.playFold(2.8); }
    this.setState(s);
    if (['menu', 'hangar', 'levels'].includes(s)) this.disposeWorld();
  }

  endFlight(reason) {
    if (this.state !== 'flight') return;
    const S = this.S;
    this.run.soft = reason === 'land' && Math.abs(S.vy) < 4.5;
    this.run.inTarget = reason === 'land' && this.W.inTargetZone(S.x, S.z);
    this.settle = {
      t: 0, reason, vy: 0, y: S.y,
      stop: reason === 'land' || reason === 'splash' ? Math.max(S.y, 0.04) : Math.max(0.05, S.y - 1.8),
    };
    this.setState('settle');
    if (reason === 'land') this.sound.land();
    else if (reason === 'splash') this.sound.splash();
    else this.sound.crash();
    this.sound.wind(0, false); this.sound.thermal(false);
  }

  finish() {
    const def = this.level, r = this.run, reason = this.settle.reason;
    const dist = r.dist, free = !!def.free;
    const m1 = !free && dist >= def.goal;
    const m2 = !free && (r.inTarget || (r.soft && dist >= def.goal * 0.55));
    const m3 = !free && dist >= def.master;
    const marks = free ? 0 : (m1 ? 1 : 0) + (m2 ? 1 : 0) + (m3 ? 1 : 0);

    const prev = this.save.levels[def.id] || { marks: 0, best: 0, time: 0 };
    const newBest = dist > prev.best;
    const out = {
      marks: Math.max(prev.marks, marks),
      best: Math.max(prev.best, dist),
      time: Math.max(prev.time || 0, Math.round(r.time * 10) / 10),
    };
    this.save.levels[def.id] = out; this.persist();

    const idx = LEVELS.indexOf(def);
    const data = {
      def, reason, dist, time: r.time, drafts: r.drafts, soft: r.soft, inTarget: r.inTarget,
      marks, m: [m1, m2, m3], newBest, free, best: out.best,
      hasNext: !free && idx < LEVELS.length - 1 && this.unlocked(idx + 1),
    };
    this.camOrbit = 0; this.setState('result'); this.ui.result(data);
    if (newBest || marks >= 1) this.sound.record();
  }

  retry() { this.startLevel(this.level.id); }
  next() { const i = LEVELS.indexOf(this.level); if (i < LEVELS.length - 1) this.startLevel(LEVELS[i + 1].id); }

  resize() {
    const w = window.innerWidth, h = window.innerHeight;
    this.r.setSize(w, h, false);
    this.canvas.style.width = w + 'px'; this.canvas.style.height = h + 'px';
    this.hCam.aspect = w / h; this.hCam.updateProjectionMatrix();
    if (this.mCam) { this.mCam.aspect = w / h; this.mCam.updateProjectionMatrix(); }
    if (this.wCam) { this.wCam.aspect = w / h; this.wCam.updateProjectionMatrix(); }
  }

  frame() {
    const now = performance.now(), dt = Math.min(0.05, (now - this.last) / 1000);
    this.last = now; this.t += dt;
    const st = this.state;
    if (st === 'menu') { this.updMenuHero(dt); this.r.render(this.mScene, this.mCam); return; }
    if (['hangar', 'levels'].includes(st)) { this.updStudio(dt); this.r.render(this.hScene, this.hCam); return; }
    if (!this.W) return;
    this.wt += dt;
    if (st === 'ready') this.updReady(dt);
    else if (st === 'flight') this.updFlight(dt);
    else if (st === 'settle') this.updSettle(dt);
    else if (st === 'result') this.camOrbit += dt * 0.25;
    if (st !== 'paused') this.W.update(dt, this.wt, this.S.z);
    this.updCamera(dt); this.updLight();
    this.r.render(this.wScene, this.wCam);
  }

  updMenuHero() {
    // Player's live customized paper plane resting naturally right on the center oak desk (NOT floating!)
    const r = this.mRig;
    if (r) {
      r.group.position.set(0.24, 0.078, 0.24);
      r.group.rotation.set(-0.05, -0.48, -0.26);
    }
    if (this.menuDust) {
      const dp = this.menuDust.geometry.attributes.position;
      for (let i = 0; i < this.menuDustSeed.length; i++) {
        const sd = this.menuDustSeed[i];
        dp.setXYZ(i, sd.x + Math.sin(this.t * 0.22 + sd.ph) * 0.08, sd.y + Math.sin(this.t * 0.18 + sd.ph * 1.4) * 0.05, sd.z);
      }
      dp.needsUpdate = true;
    }
    // Gentle static elevated desk view showing BOTH resting planes, PASS & FAIL answer sheets, 3D ID card, sculpted lunch bag & open crumpled-paper drawer
    this.mCam.position.set(Math.sin(this.t * 0.12) * 0.08, 1.72 + Math.cos(this.t * 0.1) * 0.02, 3.42);
    this.mCam.lookAt(0, 0.06, 0.02);
  }

  updStudio(dt) {
    const a = this.foldAnim, r = this.hRig;
    if (a && a.t < a.dur) {
      a.t += dt; const p = ease(clamp(a.t / a.dur, 0, 1)) * 3;
      r.setProgress(p); this.fp = p;
      if (!this.silentFold) for (const m of [0.05, 1.05, 2.05]) if (a.last < m && p >= m) this.sound.fold();
      a.last = p;
    } else if (a && !a.done) { a.done = true; r.setProgress(3); this.fp = 3; }

    const dp = this.studioDust.geometry.attributes.position;
    for (let i = 0; i < this.studioDustSeed.length; i++) {
      const sd = this.studioDustSeed[i];
      dp.setXYZ(i, sd.x + Math.sin(this.t * 0.25 + sd.ph) * 0.08, sd.y + Math.sin(this.t * 0.2 + sd.ph * 1.4) * 0.05, sd.z);
    }
    dp.needsUpdate = true;

    const o = this.orbit, isMenu = this.state === 'menu' || this.state === 'levels', done = (this.fp ?? 3) >= 3;
    if (isMenu) {
      // Natural still-life desk photograph: plane grounded on right side with clean open oak table on left
      const yaw = 0.56 + Math.sin(this.t * 0.14) * 0.08;
      const pitch = 0.34 + Math.sin(this.t * 0.1) * 0.015;
      const dist = 2.45;
      const targetX = -0.22;
      this.hCam.position.set(
        targetX + Math.sin(yaw) * Math.cos(pitch) * dist,
        0.18 + Math.sin(pitch) * dist,
        -0.12 + Math.cos(yaw) * Math.cos(pitch) * dist
      );
      this.hCam.lookAt(targetX, 0.09, -0.18);
      r.group.position.set(0.08, 0.002, 0.06);
      r.group.rotation.y = 0.22;
    } else {
      if (!o.drag) { o.yaw += dt * 0.08; o.pitch += ((done ? 0.42 : 0.92) - o.pitch) * Math.min(1, dt * 1.4); }
      const ty = done ? 0.14 : 0.04;
      this.hCam.position.set(-0.2 + Math.sin(o.yaw) * Math.cos(o.pitch) * o.dist, ty + Math.sin(o.pitch) * o.dist, Math.cos(o.yaw) * Math.cos(o.pitch) * o.dist);
      this.hCam.lookAt(-0.2, ty, 0);
      r.group.position.set(0, done ? 0.085 + Math.sin(this.t * 1.1) * 0.012 : 0.004, 0);
      r.group.rotation.y = 0;
    }
  }

  updReady(dt) {
    const k = this.keys, pm = this.level.pitchMax;
    if (k.ArrowLeft || k.KeyA) this.aim.yaw = clamp(this.aim.yaw - dt * 0.85, -0.55, 0.55);
    if (k.ArrowRight || k.KeyD) this.aim.yaw = clamp(this.aim.yaw + dt * 0.85, -0.55, 0.55);
    if (k.ArrowUp || k.KeyW) this.aim.pitch = clamp(this.aim.pitch + dt * 26, -2, pm);
    if (k.ArrowDown || k.KeyS) this.aim.pitch = clamp(this.aim.pitch - dt * 26, -2, pm);

    if (this.charge.on) {
      this.charge.held += dt;
      if (this.charge.held > 0.16) this.charge.p = 0.5 + 0.5 * (0.5 - 0.5 * Math.cos((this.charge.held - 0.16) * 2.2));
    }
    this.ui.aim(this.charge.on ? this.charge.p : this.defPower, this.charge.on, this.aim.pitch);
    this.poseReady();

    const def = this.level, st = def.start;
    const ghost = createFlight(designById(this.save.design), this.save.clip);
    const pw = this.charge.on ? (this.charge.held < 0.16 ? this.defPower : this.charge.p) : this.defPower;
    launch(ghost, { x: st.x, y: st.y, z: st.z, yaw: this.aim.yaw, pitch: this.aim.pitch * Math.PI / 180, speed: lerp(def.speed[0], def.speed[1], pw) });
    const pos = this.dots.geometry.attributes.position;
    let n = 0;
    for (let i = 0; i < 216 && n < 36; i++) {
      stepFlight(ghost, { roll: 0, pitch: 0 }, this.W.air, 1 / 60);
      if (i % 6 === 5) pos.setXYZ(n++, ghost.x, ghost.y, ghost.z);
      if (this.W.collide(ghost)) break;
    }
    for (; n < 36; n++) pos.setXYZ(n, ghost.x, -50, ghost.z);
    pos.needsUpdate = true; this.dots.visible = true;
  }

  updFlight(dt) {
    const S = this.S, W = this.W, def = this.level, r = this.run;
    this.readInput(dt);
    const h = 1 / 120; let acc = dt; r.time += dt;
    while (acc > 1e-6) {
      const d = Math.min(h, acc); acc -= d;
      stepFlight(S, this.inp, W.air, d);
      const hit = W.collide(S);
      if (hit) { r.dist = Math.hypot(S.x - def.start.x, S.z - def.start.z); this.endFlight(hit); this.pose(); return; }
      if (r.time > 300 && !def.free) { this.endFlight('land'); return; }
    }
    r.dist = Math.hypot(S.x - def.start.x, S.z - def.start.z);
    if (!def.free && !r.goal && r.dist >= def.goal) { r.goal = true; this.sound.goal(); this.ui.toast('Target distance reached', 'goal'); }

    let inTh = false;
    for (const th of W.world.thermals) {
      const dx = S.x - th.x, dz = S.z - th.z;
      if (dx * dx + dz * dz < th.r * th.r && S.y > th.y0 && S.y < th.y1) {
        inTh = true;
        if (!W.draftsEntered.has(th.id)) { W.draftsEntered.add(th.id); r.drafts++; this.sound.draft(); }
      }
    }
    if (inTh) r.thermalT += dt;
    this.sound.thermal(inTh); this.sound.wind(S.speed, true);
    this.pose();

    const tr = this.trail; this.trailAcc = (this.trailAcc || 0) + dt;
    if (this.trailAcc > 0.025) {
      this.trailAcc = 0;
      tr.push([S.x - S.fx * 0.24, S.y - S.fy * 0.24, S.z - S.fz * 0.24, S.rx, S.ry, S.rz]);
      if (tr.length > this.trailN) tr.shift();
    }
    this.drawTrail();
    this.ui.hud({ dist: r.dist, goal: def.goal, alt: Math.max(0, S.y), speed: S.speed * 3.6, time: r.time, thermal: inTh, stall: S.stalled, free: !!def.free });
  }

  drawTrail() {
    const tr = this.trail, g = this.trailMesh.geometry, pos = g.attributes.position, al = g.attributes.a, n = tr.length;
    for (let i = 0; i < n; i++) {
      const p = tr[i], w = 0.026 * (0.3 + 0.7 * i / n);
      pos.setXYZ(i * 2, p[0] + p[3] * w, p[1] + p[4] * w, p[2] + p[5] * w);
      pos.setXYZ(i * 2 + 1, p[0] - p[3] * w, p[1] - p[4] * w, p[2] - p[5] * w);
      al.setX(i * 2, i / n); al.setX(i * 2 + 1, i / n);
    }
    pos.needsUpdate = true; al.needsUpdate = true; g.setDrawRange(0, Math.max(0, (n - 1) * 6));
  }

  updSettle(dt) {
    const s = this.settle, S = this.S;
    s.t += dt; s.vy -= 9.8 * dt; s.y = Math.max(s.stop, s.y + s.vy * dt); S.y = s.y;
    S.theta += (-0.08 - S.theta) * Math.min(1, dt * 4);
    S.phi += ((s.reason === 'land' ? 0 : 0.65) - S.phi) * Math.min(1, dt * 4);
    S.psi += (s.reason === 'land' ? 0 : dt * 2.2);
    this.axesPublic(); this.pose();
    if (s.t > 1.05) this.finish();
  }

  axesPublic() {
    const S = this.S, sp = Math.sin(S.psi), cp = Math.cos(S.psi), st = Math.sin(S.theta), ct = Math.cos(S.theta);
    const fx = sp * ct, fy = st, fz = cp * ct, r0x = -cp, r0z = sp;
    let u0x = -r0z * fy, u0y = r0z * fx - r0x * fz, u0z = r0x * fy;
    const ul = Math.hypot(u0x, u0y, u0z) || 1; u0x /= ul; u0y /= ul; u0z /= ul;
    const cf = Math.cos(S.phi), sf = Math.sin(S.phi);
    S.fx = fx; S.fy = fy; S.fz = fz;
    S.ux = u0x * cf + r0x * sf; S.uy = u0y * cf; S.uz = u0z * cf + r0z * sf;
    S.rx = r0x * cf - u0x * sf; S.ry = -u0y * sf; S.rz = r0z * cf - u0z * sf;
  }

  updCamera(dt) {
    const S = this.S, cam = this.wCam, st = this.state, def = this.level;
    if (st === 'ready') {
      const f = new V3(Math.sin(this.aim.yaw), 0, Math.cos(this.aim.yaw));
      const tp = new V3(S.x, S.y + 0.34, S.z).addScaledVector(f, -2.1);
      if (!this.camInit) { cam.position.copy(tp); this.camInit = true; }
      cam.position.lerp(tp, 1 - Math.exp(-6 * dt));
      this.camLook = new V3(S.x, S.y + 0.06, S.z).addScaledVector(f, 8.5);
      cam.up.set(0, 1, 0); cam.lookAt(this.camLook); cam.fov += (60 - cam.fov) * 0.1;
    } else if (st === 'result') {
      const a = this.camOrbit + 0.65, c = new V3(S.x, S.y + 0.1, S.z);
      cam.position.set(c.x + Math.sin(a) * 2.4, c.y + 0.9, c.z + Math.cos(a) * 2.4);
      cam.up.set(0, 1, 0); cam.lookAt(c);
    } else {
      const sp = Math.hypot(S.vx, S.vy, S.vz) || 1;
      const vf = new V3(S.vx / sp, S.vy / sp, S.vz / sp), hf = new V3(S.fx, 0, S.fz).normalize();
      const dir = hf.clone().multiplyScalar(0.72).add(vf.clone().multiplyScalar(0.28)).normalize();
      const dist = 2.4 + Math.min(S.speed, 18) * 0.035;
      const tp = new V3(S.x, S.y, S.z).addScaledVector(dir, -dist); tp.y += 0.72 + (st === 'flight' ? 0 : 0.25);
      if (!this.camInit) { cam.position.copy(tp); this.camInit = true; }
      cam.position.lerp(tp, 1 - Math.exp(-(st === 'flight' ? 7 : 3) * dt));
      const look = new V3(S.x, S.y, S.z).addScaledVector(dir, 3.0);
      this.camLook = (this.camLook || look.clone()).lerp(look, 1 - Math.exp(-9 * dt));
      const up = new V3(0, 1, 0).lerp(new V3(S.ux, S.uy, S.uz), 0.12).normalize();
      cam.up.copy(up); cam.lookAt(this.camLook);
      const fov = 58 + clamp(S.speed - 8, 0, 12) * 0.95; cam.fov += (fov - cam.fov) * Math.min(1, dt * 3);
    }
    const maxZMap = { hall: 26.5, lab: 28.2, library: 32.2, studio: 30.2, conservatory: 36.2, auditorium: 37.2, gym: 41.2, station: 61.2, corridor: 37.2, canteen: 32.2, music: 29.2 };
    if (maxZMap[def.id] && S.z < maxZMap[def.id]) {
      const mx = def.id === 'station' ? 10.2 : def.id === 'gym' ? 9.6 : def.id === 'auditorium' ? 8.6 : def.id === 'corridor' ? 3.1 : def.id === 'canteen' ? 6.5 : def.id === 'conservatory' ? 7.0 : def.id === 'library' ? 6.8 : 5.4;
      const my = def.id === 'station' ? 9.2 : def.id === 'auditorium' ? 8.4 : def.id === 'gym' ? 7.6 : def.id === 'library' ? 6.8 : def.id === 'studio' ? 4.9 : def.id === 'corridor' ? 3.55 : 4.05;
      cam.position.x = clamp(cam.position.x, -mx, mx);
      cam.position.y = clamp(cam.position.y, 0.22, my);
      cam.position.z = Math.max(cam.position.z, -3.3);
    } else cam.position.y = Math.max(cam.position.y, 0.25);
    cam.updateProjectionMatrix();

    const sm = this.streakMat, spd = this.state === 'flight' ? S.speed : 0;
    sm.opacity += ((spd > 8 ? Math.min(0.18, (spd - 8) * 0.025) : 0) - sm.opacity) * 0.1;
    const pa = this.streakMesh.geometry.attributes.position, len = 0.28 + spd * 0.1;
    this.streak.forEach((s, i) => {
      s.z += spd * dt * 1.1;
      if (s.z > 1) { s.z = -14 - Math.random() * 4; s.x = (Math.random() - 0.5) * 9; s.y = (Math.random() - 0.5) * 5; }
      pa.setXYZ(i * 2, s.x, s.y, s.z); pa.setXYZ(i * 2 + 1, s.x, s.y, s.z - len);
    });
    pa.needsUpdate = true;
  }

  updLight() {
    const S = this.S, d = this.wLight;
    d.target.position.set(S.x, Math.max(0, S.y - 1.5), S.z);
    d.position.copy(d.target.position).addScaledVector(this.sunDir, 64);
  }
}
