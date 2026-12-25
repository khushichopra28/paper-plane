// Physically-inspired folding paper sheet rig.
// Cotton fiber bump & roughness maps, subtle fold crease shading, authentic stationery stocks,
// and a curved bent-wire brass/steel paperclip clamped onto the keel.
import * as THREE from 'three';

export const SHEET = { w: 0.21, l: 0.297 };

export const PAPER_COLORS = [
  { id: 'cotton', name: 'Cotton White', c: '#f3f0e9' },
  { id: 'ivory', name: 'Archival Ivory', c: '#e8e0cf' },
  { id: 'kraft', name: 'Unbleached Kraft', c: '#baa07c' },
  { id: 'sage', name: 'Muted Sage', c: '#b8c4b2' },
  { id: 'slate', name: 'Drafting Blue', c: '#9db1c2' },
  { id: 'clay', name: 'Raw Terracotta', c: '#c48d78' },
  { id: 'ash', name: 'Stone Grey', c: '#b5b2ab' },
  { id: 'charcoal', name: 'Charcoal', c: '#2e2f30' },
];

export const PAPER_PATTERNS = [
  { id: 'plain', name: 'Plain' },
  { id: 'lined', name: 'Ruled' },
  { id: 'grid', name: '5mm Grid' },
  { id: 'dots', name: 'Dot Grid' },
  { id: 'blueprint', name: 'Blueprint' },
];

function isDark(hex) {
  const n = parseInt(hex.slice(1), 16);
  const r = n >> 16, g = (n >> 8) & 255, b = n & 255;
  return 0.299 * r + 0.587 * g + 0.114 * b < 115;
}

function mulberry(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Shared procedural cotton fiber bump map (tactile grain under sunlight)
let SHARED_BUMP = null;
function getPaperBump() {
  if (SHARED_BUMP) return SHARED_BUMP;
  const W = 512, H = 724;
  const c = document.createElement('canvas');
  c.width = W; c.height = H;
  const g = c.getContext('2d');
  const r = mulberry(4117);
  g.fillStyle = '#808080';
  g.fillRect(0, 0, W, H);
  // cold-press paper tooth
  for (let i = 0; i < 16000; i++) {
    const v = 108 + r() * 44;
    g.fillStyle = `rgb(${v},${v},${v})`;
    g.globalAlpha = 0.28;
    const x = r() * W, y = r() * H;
    g.fillRect(x, y, 1.5 + r() * 2, 1.5 + r() * 2);
  }
  // fine rag fibers
  g.globalAlpha = 0.22;
  for (let i = 0; i < 2400; i++) {
    const v = r() < 0.5 ? 92 : 168;
    g.strokeStyle = `rgb(${v},${v},${v})`;
    g.lineWidth = 0.6;
    const x = r() * W, y = r() * H, a = r() * Math.PI * 2, l = 4 + r() * 14;
    g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke();
  }
  // faint center fold crease impression
  g.globalAlpha = 0.35;
  g.strokeStyle = '#505050';
  g.lineWidth = 2;
  g.beginPath(); g.moveTo(W / 2, 0); g.lineTo(W / 2, H); g.stroke();
  const t = new THREE.CanvasTexture(c);
  t.anisotropy = 4;
  SHARED_BUMP = t;
  return t;
}

export function paperTexture({ color = '#f3f0e9', pattern = 'plain' } = {}) {
  const W = 840, H = Math.round(840 * SHEET.l / SHEET.w);
  const c = document.createElement('canvas');
  c.width = W; c.height = H;
  const g = c.getContext('2d');
  const r = mulberry(907);

  const isBP = pattern === 'blueprint';
  const baseCol = isBP ? '#234463' : color;
  g.fillStyle = baseCol;
  g.fillRect(0, 0, W, H);

  // subtle natural rag variation & edge warmth
  const rad = g.createRadialGradient(W * 0.5, H * 0.48, W * 0.15, W * 0.5, H * 0.5, H * 0.72);
  rad.addColorStop(0, 'rgba(255,255,255,0.03)');
  rad.addColorStop(1, isDark(baseCol) ? 'rgba(0,0,0,0.14)' : 'rgba(110,92,68,0.075)');
  g.fillStyle = rad;
  g.fillRect(0, 0, W, H);

  // cotton fibres
  for (let i = 0; i < 3800; i++) {
    const light = r() < 0.5;
    g.strokeStyle = light
      ? `rgba(255,255,255,${0.035 + r() * 0.05})`
      : `rgba(72,60,44,${0.025 + r() * 0.045})`;
    g.lineWidth = 0.5 + r() * 0.8;
    const x = r() * W, y = r() * H, a = r() * Math.PI * 2, l = 4 + r() * 14;
    g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke();
  }

  const dark = isDark(baseCol);
  if (pattern === 'lined') {
    g.strokeStyle = dark ? 'rgba(255,255,255,0.2)' : 'rgba(65,92,126,0.28)';
    g.lineWidth = 1.6;
    for (let y = 132; y < H; y += 44) {
      g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke();
    }
    g.strokeStyle = dark ? 'rgba(220,165,155,0.28)' : 'rgba(168,78,68,0.34)';
    g.lineWidth = 1.8;
    g.beginPath(); g.moveTo(108, 0); g.lineTo(108, H); g.stroke();
  } else if (pattern === 'grid') {
    g.strokeStyle = dark ? 'rgba(255,255,255,0.14)' : 'rgba(56,82,108,0.2)';
    g.lineWidth = 1.1;
    for (let x = 0; x < W; x += 36) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, H); g.stroke(); }
    for (let y = 0; y < H; y += 36) { g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); }
    g.strokeStyle = dark ? 'rgba(255,255,255,0.24)' : 'rgba(56,82,108,0.32)';
    g.lineWidth = 1.5;
    for (let x = 0; x < W; x += 144) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, H); g.stroke(); }
    for (let y = 0; y < H; y += 144) { g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); }
  } else if (pattern === 'dots') {
    g.fillStyle = dark ? 'rgba(255,255,255,0.28)' : 'rgba(52,50,46,0.26)';
    for (let y = 38; y < H; y += 40) {
      for (let x = 38; x < W; x += 40) {
        g.beginPath(); g.arc(x, y, 2.2, 0, Math.PI * 2); g.fill();
      }
    }
  } else if (pattern === 'blueprint') {
    g.strokeStyle = 'rgba(232,242,252,0.16)';
    g.lineWidth = 1;
    for (let x = 0; x < W; x += 32) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, H); g.stroke(); }
    for (let y = 0; y < H; y += 32) { g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); }
    g.strokeStyle = 'rgba(238,246,255,0.52)';
    g.lineWidth = 2.2;
    g.strokeRect(26, 26, W - 52, H - 52);
    g.font = '500 18px Inter, sans-serif';
    g.fillStyle = 'rgba(238,246,255,0.62)';
    g.fillText('A4 / 80 GSM — DWG 01', 46, H - 46);
    g.beginPath(); g.moveTo(W / 2, 26); g.lineTo(W / 2, H - 26); g.stroke();
  }

  // whisper-subtle drafting center crease line on all stocks
  g.strokeStyle = dark ? 'rgba(255,255,255,0.08)' : 'rgba(62,54,44,0.1)';
  g.lineWidth = 2;
  g.beginPath(); g.moveTo(W / 2, 0); g.lineTo(W / 2, H); g.stroke();

  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

// ---------- polygon helpers (2D in x,z) ----------
const reflectAcross = (p, a, b) => {
  const dx = b[0] - a[0], dz = b[1] - a[1], l2 = dx * dx + dz * dz;
  const t = ((p[0] - a[0]) * dx + (p[1] - a[1]) * dz) / l2;
  const fx = a[0] + dx * t, fz = a[1] + dz * t;
  return [2 * fx - p[0], 2 * fz - p[1]];
};

function clip(poly, keepLE, c) {
  const out = [];
  const inside = (p) => (keepLE ? p[0] <= c + 1e-9 : p[0] >= c - 1e-9);
  for (let i = 0; i < poly.length; i++) {
    const a = poly[i], b = poly[(i + 1) % poly.length];
    const ia = inside(a), ib = inside(b);
    if (ia) out.push(a);
    if (ia !== ib) {
      const t = (c - a[0]) / (b[0] - a[0]);
      out.push([c, a[1] + (b[1] - a[1]) * t]);
    }
  }
  return out;
}

const area = (p) => {
  let s = 0;
  for (let i = 0; i < p.length; i++) {
    const a = p[i], b = p[(i + 1) % p.length];
    s += a[0] * b[1] - b[0] * a[1];
  }
  return Math.abs(s) / 2;
};

function polyMesh(poly, mat, lineMat) {
  const pos = [], uv = [];
  for (let i = 1; i < poly.length - 1; i++) {
    for (const p of [poly[0], poly[i], poly[i + 1]]) {
      pos.push(p[0], 0, p[1]);
      uv.push(p[0] / SHEET.w + 0.5, p[1] / SHEET.l + 0.5);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.computeVertexNormals();
  const m = new THREE.Mesh(g, mat);
  m.castShadow = true;
  m.receiveShadow = true;
  const grp = new THREE.Group();
  grp.add(m);
  const lp = [];
  poly.forEach((p) => lp.push(new THREE.Vector3(p[0], 0.00018, p[1])));
  grp.add(new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints(lp), lineMat));
  return grp;
}

// Realistic bent-wire paperclip using TubeGeometry along CatmullRomCurve3
function buildPaperclip(scale = 1) {
  const pts = [
    new THREE.Vector3(0.0022, -0.004, -0.012),
    new THREE.Vector3(0.0022, -0.004, 0.018),
    new THREE.Vector3(0.0012, -0.001, 0.0235),
    new THREE.Vector3(-0.0022, 0.003, 0.018),
    new THREE.Vector3(-0.0022, 0.003, -0.021),
    new THREE.Vector3(0.0, 0.0015, -0.027),
    new THREE.Vector3(0.0026, -0.002, -0.021),
    new THREE.Vector3(0.0026, -0.002, 0.013),
    new THREE.Vector3(0.0008, -0.0005, 0.017),
    new THREE.Vector3(-0.0014, 0.0018, 0.013),
    new THREE.Vector3(-0.0014, 0.0018, -0.014),
  ];
  const curve = new THREE.CatmullRomCurve3(pts, false, 'catmullrom', 0.25);
  const geo = new THREE.TubeGeometry(curve, 64, 0.00095, 8, false);
  const mat = new THREE.MeshStandardMaterial({
    color: 0xc2a266, // warm brushed brass wire
    metalness: 0.92,
    roughness: 0.26,
    envMapIntensity: 1.4,
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.scale.setScalar(scale);
  mesh.castShadow = true;
  return mesh;
}

const smooth = (t) => { t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t); };

export class PaperRig {
  constructor(fold, paper) {
    this.fold = fold;
    this.group = new THREE.Group();
    this.inner = new THREE.Group();
    this.group.add(this.inner);
    this.nodes = [];
    this.clipMesh = null;
    this.setPaper(paper);
    this.build();
    this.setProgress(0);
  }

  setPaper(paper) {
    this.paper = paper;
    if (this.tex) this.tex.dispose();
    this.tex = paperTexture(paper);
    const dark = paper.pattern === 'blueprint' || isDark(paper.color || '#f3f0e9');
    if (!this.mat) {
      this.mat = new THREE.MeshPhysicalMaterial({
        map: this.tex,
        bumpMap: getPaperBump(),
        bumpScale: 0.0012,
        side: THREE.DoubleSide,
        roughness: 0.88,
        metalness: 0.0,
        sheen: 0.35,
        sheenRoughness: 0.72,
        sheenColor: new THREE.Color(0xfaf6ee),
        polygonOffset: true,
        polygonOffsetFactor: 1,
        polygonOffsetUnits: 1,
      });
      this.lineMat = new THREE.LineBasicMaterial({
        color: dark ? 0xffffff : 0x2a251f,
        transparent: true,
        opacity: dark ? 0.14 : 0.13,
      });
    } else {
      this.mat.map = this.tex;
      this.mat.needsUpdate = true;
      this.lineMat.color.setHex(dark ? 0xffffff : 0x2a251f);
      this.lineMat.opacity = dark ? 0.14 : 0.13;
    }
  }

  build() {
    const { w, l } = SHEET, hw = w / 2, zn = l / 2, zt = -l / 2;
    const insX = this.fold.inset * hw;
    const beta = (90 - this.fold.dihedral) * Math.PI / 180;
    const eps = 0.0008;
    this.nodes = [];
    this.inner.clear();

    for (const side of [1, -1]) {
      const S = (p) => [p[0] * side, p[1]];
      const Sp = (poly) => poly.map(S);
      const base = [[0, zt], [hw, zt], [hw, zn - hw], [0, zn]];
      const tri = [[0, zn], [hw, zn], [hw, zn - hw]];
      const A = [0, zn], B = [hw, zn - hw];
      const triFold = tri.map((p) => reflectAcross(p, A, B));
      const bIn = clip(base, true, insX), bOut = clip(base, false, insX);
      const ta = clip(triFold, true, insX).map((p) => reflectAcross(p, A, B));
      const tb = clip(triFold, false, insX).map((p) => reflectAcross(p, A, B));

      const half = new THREE.Group();
      this.inner.add(half);
      this.nodes.push({ group: half, kind: 'half', side });
      const mk = (poly, parent, node) => {
        const g = polyMesh(Sp(poly), this.mat, this.lineMat);
        const holder = new THREE.Group();
        holder.add(g);
        holder.matrixAutoUpdate = false;
        parent.add(holder);
        this.nodes.push({ group: holder, ...node });
        return holder;
      };
      const rootIn = new THREE.Group();
      half.add(rootIn);
      rootIn.add(polyMesh(Sp(bIn), this.mat, this.lineMat));
      const crease = { a: S(A), b: S(B) };
      if (area(ta) > 1e-7) mk(ta, rootIn, { kind: 'flap', crease, lift: eps });
      const wing = new THREE.Group();
      wing.matrixAutoUpdate = false;
      rootIn.add(wing);
      wing.add(polyMesh(Sp(bOut), this.mat, this.lineMat));
      this.nodes.push({ group: wing, kind: 'wing', side, hingeX: insX * side, beta });
      if (area(tb) > 1e-7) mk(tb, wing, { kind: 'flap', crease, lift: eps });
    }
    this.updateClip();
  }

  setClip(v) { this.clip = v; this.updateClip(); }

  updateClip() {
    if (this.clipMesh) {
      this.inner.remove(this.clipMesh);
      this.clipMesh.geometry.dispose();
      this.clipMesh.material.dispose();
      this.clipMesh = null;
    }
    const v = this.clip || 0;
    if (v < 0.04) return;
    const mesh = buildPaperclip(0.85 + 0.35 * v);
    const keelY = Math.abs(this.fold.inset * (SHEET.w / 2));
    // Slide clip forward toward nose as weight increases
    mesh.position.set(0, -keelY * 0.12 + 0.004, SHEET.l / 2 - 0.068 - 0.012 * (1 - v));
    mesh.rotation.z = Math.PI / 2;
    this.clipMesh = mesh;
    this.inner.add(mesh);
  }

  setProgress(p) {
    this.progress = p;
    const sF = smooth(p), sH = smooth(p - 1), sW = smooth(p - 2);
    const eps = 0.0008;
    for (const n of this.nodes) {
      if (n.kind === 'half') {
        const ang = n.side * (Math.PI / 2) * sH;
        n.group.matrix.makeRotationZ(ang);
        n.group.matrixAutoUpdate = false;
        n.group.matrix.premultiply(new THREE.Matrix4().makeTranslation(n.side * 3 * eps * sH, 0, 0));
      } else if (n.kind === 'flap') {
        const a = new THREE.Vector3(n.crease.a[0], 0, n.crease.a[1]);
        const d = new THREE.Vector3(n.crease.b[0] - n.crease.a[0], 0, n.crease.b[1] - n.crease.a[1]).normalize();
        const probe = new THREE.Vector3(n.crease.b[0], 0, n.crease.a[1]).sub(a);
        const test = probe.clone().applyAxisAngle(d, Math.PI / 2);
        const sign = test.y > 0 ? 1 : -1;
        const M = new THREE.Matrix4().makeRotationAxis(d, sign * Math.PI * sF);
        const T1 = new THREE.Matrix4().makeTranslation(a.x, 0, a.z);
        const T0 = new THREE.Matrix4().makeTranslation(-a.x, 0, -a.z);
        n.group.matrix.copy(T1).multiply(M).multiply(T0);
        n.group.matrix.premultiply(new THREE.Matrix4().makeTranslation(0, n.lift * sF, 0));
        n.group.matrixAutoUpdate = false;
      } else if (n.kind === 'wing') {
        const ang = -n.side * n.beta * sW;
        const T1 = new THREE.Matrix4().makeTranslation(n.hingeX, 0, 0);
        const T0 = new THREE.Matrix4().makeTranslation(-n.hingeX, 0, 0);
        n.group.matrix.copy(T1).multiply(new THREE.Matrix4().makeRotationZ(ang)).multiply(T0);
        n.group.matrix.premultiply(new THREE.Matrix4().makeTranslation(0, 0.0014 * sW, 0));
        n.group.matrixAutoUpdate = false;
      }
    }
    if (this.clipMesh) {
      this.clipMesh.visible = sW > 0.45;
      this.clipMesh.scale.setScalar((0.85 + 0.35 * (this.clip || 0)) * Math.max(0.01, (sW - 0.45) / 0.55));
    }
    const fin = smooth(p - 2);
    const keel = Math.abs(this.fold.inset * (SHEET.w / 2));
    this.inner.position.set(0, keel * 0.52 * fin, 0);
    this.group.updateMatrixWorld(true);
  }

  dispose() {
    this.tex?.dispose();
    this.mat?.dispose();
    this.lineMat?.dispose();
  }
}
