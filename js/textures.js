// Procedural PBR textures, atmospheric sky dome shader, botanical leaf cards, and PMREM IBL.
import * as THREE from 'three';

function makeCanvas(w, h, draw) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  return c;
}

function toTex(canvas, { srgb = false, repeat = null, anisotropy = 8 } = {}) {
  const t = new THREE.CanvasTexture(canvas);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = anisotropy;
  if (repeat) {
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(repeat[0], repeat[1]);
  }
  return t;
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

// ---------- Procedural Environment Map (PMREM, safe sigma <= 0.02) ----------
const ENV_CACHE = {};
export function getEnvMap(renderer, preset = 'classroom') {
  if (ENV_CACHE[preset]) return ENV_CACHE[preset];
  const pmrem = new THREE.PMREMGenerator(renderer);
  pmrem.compileEquirectangularShader();

  const envScene = new THREE.Scene();
  const cfg = {
    classroom: {
      bg: '#d9d3c6', sky: '#edf2f7', floor: '#7c6850',
      panels: [
        { pos: [-8, 3.2, 0], rot: [0, Math.PI / 2, 0], size: [12, 4.5], col: '#fff7e8', i: 4.0 },
        { pos: [-8, 3.2, 8], rot: [0, Math.PI / 2, 0], size: [6, 4.5], col: '#e8f0fa', i: 2.5 },
        { pos: [0, 7, 0], rot: [Math.PI / 2, 0, 0], size: [14, 14], col: '#f7f4ee', i: 1.3 },
        { pos: [8, 2.5, -2], rot: [0, -Math.PI / 2, 0], size: [8, 5], col: '#d8cfc0', i: 0.9 },
      ],
    },
    lab: {
      bg: '#cfd3d4', sky: '#e6edf2', floor: '#4f5456',
      panels: [
        { pos: [-8, 3.5, 0], rot: [0, Math.PI / 2, 0], size: [14, 4.5], col: '#f3f7fa', i: 4.2 },
        { pos: [0, 7, 0], rot: [Math.PI / 2, 0, 0], size: [16, 12], col: '#fffcf2', i: 2.0 },
        { pos: [8, 3, 2], rot: [0, -Math.PI / 2, 0], size: [10, 4], col: '#dce5eb', i: 1.4 },
      ],
    },
    library: {
      bg: '#b9a68f', sky: '#eadbc3', floor: '#5b4430',
      panels: [
        { pos: [0, 8, 2], rot: [Math.PI / 2, 0, 0], size: [14, 10], col: '#ffefd4', i: 2.8 },
        { pos: [-8, 4.5, 0], rot: [0, Math.PI / 2, 0], size: [12, 4], col: '#fff1d8', i: 3.4 },
        { pos: [8, 4.5, 0], rot: [0, -Math.PI / 2, 0], size: [12, 4], col: '#e2d2ba', i: 1.8 },
      ],
    },
    day: {
      bg: '#adc7e0', sky: '#c9e0f5', floor: '#70745f',
      panels: [
        { pos: [10, 10, 6], rot: [0.6, 0.9, 0], size: [6, 6], col: '#fff8ea', i: 5.0 },
        { pos: [0, 12, 0], rot: [Math.PI / 2, 0, 0], size: [22, 22], col: '#d2e6f8', i: 1.6 },
        { pos: [-10, 4, -8], rot: [0, 0.8, 0], size: [12, 6], col: '#e6e4de', i: 1.1 },
      ],
    },
    city: {
      bg: '#a5b2c2', sky: '#c4d4e6', floor: '#53565e',
      panels: [
        { pos: [-10, 9, 6], rot: [0.6, -0.9, 0], size: [7, 7], col: '#ffedd8', i: 4.6 },
        { pos: [0, 12, 0], rot: [Math.PI / 2, 0, 0], size: [20, 20], col: '#c7d6e8', i: 1.5 },
        { pos: [10, 4, -6], rot: [0, -0.9, 0], size: [12, 6], col: '#d8cfc2', i: 1.0 },
      ],
    },
    sunset: {
      bg: '#b0826a', sky: '#6f738f', floor: '#5a4e3f',
      panels: [
        { pos: [2, 3.2, 12], rot: [0.2, Math.PI, 0], size: [10, 6], col: '#ffc994', i: 5.0 },
        { pos: [0, 12, 0], rot: [Math.PI / 2, 0, 0], size: [22, 22], col: '#8e88a3', i: 1.1 },
        { pos: [-8, 3, -6], rot: [0, 0.7, 0], size: [10, 6], col: '#d4a687', i: 1.0 },
      ],
    },
  }[preset] || { bg: '#d9d3c6', sky: '#edf2f7', floor: '#7c6850', panels: [] };

  envScene.background = new THREE.Color(cfg.bg);
  envScene.add(new THREE.Mesh(
    new THREE.SphereGeometry(20, 24, 16),
    new THREE.MeshBasicMaterial({ color: cfg.sky, side: THREE.BackSide })
  ));
  const floor = new THREE.Mesh(new THREE.CircleGeometry(20, 24), new THREE.MeshBasicMaterial({ color: cfg.floor }));
  floor.rotation.x = -Math.PI / 2; floor.position.y = -4; envScene.add(floor);

  for (const p of cfg.panels) {
    const panel = new THREE.Mesh(
      new THREE.PlaneGeometry(p.size[0], p.size[1]),
      new THREE.MeshBasicMaterial({ color: new THREE.Color(p.col).multiplyScalar(p.i), side: THREE.DoubleSide })
    );
    panel.position.set(...p.pos); panel.rotation.set(...p.rot); envScene.add(panel);
  }

  const rt = pmrem.fromScene(envScene, 0.02);
  pmrem.dispose();
  ENV_CACHE[preset] = rt.texture;
  return rt.texture;
}

// ---------- Atmospheric Sky Dome Shader (realistic Rayleigh scattering + sun halo + horizon haze) ----------
export function createSkyDome({ zenith, mid, horizon, sunDir, sunCol = '#fff3dc', sunSize = 0.018 }) {
  const geo = new THREE.SphereGeometry(760, 32, 20);
  const mat = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    fog: false,
    uniforms: {
      uZenith: { value: new THREE.Color(zenith) },
      uMid: { value: new THREE.Color(mid) },
      uHorizon: { value: new THREE.Color(horizon) },
      uSunDir: { value: new THREE.Vector3(...sunDir).normalize() },
      uSunCol: { value: new THREE.Color(sunCol) },
      uSunSize: { value: sunSize },
    },
    vertexShader: `
      varying vec3 vWorldDir;
      void main() {
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vWorldDir = normalize(position);
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: `
      uniform vec3 uZenith;
      uniform vec3 uMid;
      uniform vec3 uHorizon;
      uniform vec3 uSunDir;
      uniform vec3 uSunCol;
      uniform float uSunSize;
      varying vec3 vWorldDir;
      void main() {
        vec3 d = normalize(vWorldDir);
        float h = clamp(d.y, 0.0, 1.0);
        // Smooth atmospheric gradient with deeper upper sky
        vec3 sky = mix(uHorizon, uMid, smoothstep(0.0, 0.24, h));
        sky = mix(sky, uZenith, smoothstep(0.18, 0.85, h));
        // Subtle Mie scattering glow toward sun
        float sDot = max(dot(d, normalize(uSunDir)), 0.0);
        float halo = pow(sDot, 8.0) * 0.22 + pow(sDot, 64.0) * 0.35;
        float disc = smoothstep(1.0 - uSunSize * 0.06, 1.0 - uSunSize * 0.015, sDot);
        sky += uSunCol * (halo * (1.0 - h * 0.35) + disc * 1.15);
        // Subtle ground bounce below horizon
        if (d.y < 0.0) {
          sky = mix(uHorizon, uHorizon * 0.82, clamp(-d.y * 4.0, 0.0, 1.0));
        }
        gl_FragColor = vec4(sky, 1.0);
      }
    `,
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.frustumCulled = false;
  return mesh;
}

// ---------- Cached Procedural PBR Texture Sets ----------
const CACHE = {};

export function getBarkSet() {
  if (CACHE.bark) return CACHE.bark;
  const r = mulberry(1409);
  const W = 256, H = 512;
  const col = makeCanvas(W, H, (g) => {
    g.fillStyle = '#4e4236';
    g.fillRect(0, 0, W, H);
    for (let i = 0; i < 380; i++) {
      const x = r() * W;
      const dark = r() < 0.65;
      g.strokeStyle = dark ? `rgba(34,26,18,${0.18 + r() * 0.28})` : `rgba(116,102,84,${0.12 + r() * 0.18})`;
      g.lineWidth = 1.5 + r() * 3.5;
      g.beginPath(); g.moveTo(x, 0);
      for (let y = 0; y <= H; y += 32) g.lineTo(x + (r() - 0.5) * 6, y);
      g.stroke();
    }
    // subtle lichen patches
    for (let i = 0; i < 24; i++) {
      g.fillStyle = `rgba(118,126,96,${0.08 + r() * 0.1})`;
      g.beginPath(); g.ellipse(r() * W, r() * H, 8 + r() * 14, 14 + r() * 26, r(), 0, Math.PI * 2); g.fill();
    }
  });
  const bump = makeCanvas(W, H, (g) => {
    g.fillStyle = '#808080'; g.fillRect(0, 0, W, H);
    const rr = mulberry(1409);
    for (let i = 0; i < 380; i++) {
      const x = rr() * W;
      const v = rr() < 0.6 ? 45 : 190;
      g.strokeStyle = `rgba(${v},${v},${v},0.42)`;
      g.lineWidth = 1.5 + rr() * 3;
      g.beginPath(); g.moveTo(x, 0); g.lineTo(x + (rr() - 0.5) * 10, H); g.stroke();
    }
  });
  CACHE.bark = { map: toTex(col, { srgb: true, repeat: [1, 2] }), bumpMap: toTex(bump, { repeat: [1, 2] }) };
  return CACHE.bark;
}

// High-detail painted alpha-cutout botanical leaf cluster (for realistic trees & indoor plants!)
export function getLeafSprayTex(variant = 'oak') {
  const key = 'leafspray_' + variant;
  if (CACHE[key]) return CACHE[key];
  const r = mulberry(variant === 'pine' ? 509 : variant === 'autumn' ? 881 : variant === 'indoor' ? 317 : 223);
  const W = 256, H = 256;
  const c = makeCanvas(W, H, (g) => {
    g.clearRect(0, 0, W, H);
    // central twig
    g.strokeStyle = '#3f3528';
    g.lineWidth = 4;
    g.beginPath(); g.moveTo(128, 240); g.quadraticCurveTo(122, 145, 130, 48); g.stroke();
    g.lineWidth = 2.4;
    for (let b = 0; b < 5; b++) {
      const by = 200 - b * 32;
      const dir = b % 2 ? 1 : -1;
      g.beginPath(); g.moveTo(128, by); g.lineTo(128 + dir * (48 + r() * 28), by - 26 - r() * 14); g.stroke();
    }

    const palette = variant === 'pine'
      ? ['#2d3f2c', '#374d34', '#42593b', '#263626', '#4d6442']
      : variant === 'autumn'
      ? ['#5a6234', '#6d733d', '#877940', '#4d552c', '#9d8848']
      : variant === 'indoor'
      ? ['#3e5638', '#4c6642', '#5b764d', '#33482f', '#6b8558']
      : ['#3e5435', '#4c643f', '#5a7349', '#34472d', '#6b8252'];

    const count = variant === 'pine' ? 95 : 58;
    for (let i = 0; i < count; i++) {
      const a = r() * Math.PI * 2;
      const dist = Math.pow(r(), 0.72) * 98;
      const x = 128 + Math.cos(a) * dist * 0.92;
      const y = 124 + Math.sin(a) * dist * 0.88;
      const ang = Math.atan2(y - 135, x - 128) + (r() - 0.5) * 0.9;
      g.save();
      g.translate(x, y);
      g.rotate(ang);
      g.fillStyle = palette[Math.floor(r() * palette.length)];
      if (variant === 'pine') {
        const len = 18 + r() * 18;
        g.beginPath(); g.moveTo(-len * 0.3, 0); g.lineTo(len, -3.5); g.lineTo(len * 0.85, 0); g.lineTo(len, 3.5); g.closePath(); g.fill();
      } else {
        const lx = 14 + r() * 14, ly = 6.5 + r() * 5.5;
        g.beginPath();
        g.moveTo(-lx * 0.7, 0);
        g.quadraticCurveTo(0, -ly * 1.4, lx, 0);
        g.quadraticCurveTo(0, ly * 1.4, -lx * 0.7, 0);
        g.fill();
        // subtle central leaf vein
        g.strokeStyle = 'rgba(220,235,180,0.16)';
        g.lineWidth = 0.9;
        g.beginPath(); g.moveTo(-lx * 0.5, 0); g.lineTo(lx * 0.75, 0); g.stroke();
      }
      g.restore();
    }
  });
  const t = toTex(c, { srgb: true, anisotropy: 4 });
  CACHE[key] = t;
  return t;
}

export function getGrassTuftTex(tint = 'meadow') {
  const key = 'tuft_' + tint;
  if (CACHE[key]) return CACHE[key];
  const r = mulberry(912);
  const c = makeCanvas(128, 128, (g) => {
    g.clearRect(0, 0, 128, 128);
    const cols = tint === 'autumn' ? ['#6b6e3e', '#857d46', '#565a34', '#9c8e54'] : ['#52693e', '#657a49', '#445834', '#7e8f58'];
    for (let i = 0; i < 24; i++) {
      const bx = 28 + r() * 72;
      const topX = bx + (r() - 0.5) * 44;
      const topY = 12 + r() * 68;
      g.strokeStyle = cols[Math.floor(r() * cols.length)];
      g.lineWidth = 2.4 + r() * 2.2;
      g.beginPath();
      g.moveTo(bx, 128);
      g.quadraticCurveTo(bx + (topX - bx) * 0.4, 80, topX, topY);
      g.stroke();
    }
  });
  CACHE[key] = toTex(c, { srgb: true, anisotropy: 4 });
  return CACHE[key];
}

export function getSchoolDeskWoodSet() {
  if (CACHE.schoolDeskWood) return CACHE.schoolDeskWood;
  const r = mulberry(4219);
  const W = 1024, H = 1024;
  const col = makeCanvas(W, H, (g) => {
    g.fillStyle = '#a87d52';
    g.fillRect(0, 0, W, H);
    const boards = 5, bh = H / boards;
    for (let b = 0; b < boards; b++) {
      const y0 = b * bh;
      const shift = (r() - 0.5) * 28;
      g.fillStyle = `rgb(${168 + shift}, ${126 + shift * 0.78}, ${82 + shift * 0.58})`;
      g.fillRect(0, y0, W, bh);

      // Rich flowing wood grain bands
      for (let i = 0; i < 120; i++) {
        const gy = y0 + r() * bh;
        const dark = r() < 0.72;
        g.strokeStyle = dark
          ? `rgba(68, 40, 18, ${0.06 + r() * 0.16})`
          : `rgba(218, 182, 134, ${0.05 + r() * 0.09})`;
        g.lineWidth = 0.8 + r() * 2.8;
        const amp = 3 + r() * 8;
        const freq = 0.005 + r() * 0.008;
        const ph = r() * Math.PI * 2;
        g.beginPath();
        g.moveTo(0, gy);
        for (let x = 0; x <= W; x += 24) g.lineTo(x, gy + Math.sin(x * freq + ph) * amp);
        g.stroke();
      }

      // 1-2 realistic organic wood knots per plank
      const knots = 1 + Math.floor(r() * 2);
      for (let k = 0; k < knots; k++) {
        const kx = 100 + r() * (W - 200);
        const ky = y0 + 28 + r() * (bh - 56);
        const rx = 18 + r() * 24, ry = 8 + r() * 10;
        for (let ring = 4; ring >= 1; ring--) {
          const s = ring / 4;
          g.strokeStyle = `rgba(58, 34, 15, ${0.14 + (1 - s) * 0.25})`;
          g.lineWidth = 1.6;
          g.beginPath();
          g.ellipse(kx, ky, rx * s * 1.4, ry * s * 1.2, (r() - 0.5) * 0.15, 0, Math.PI * 2);
          g.stroke();
        }
        g.fillStyle = 'rgba(54, 30, 14, 0.42)';
        g.beginPath(); g.ellipse(kx, ky, rx * 0.3, ry * 0.35, 0, 0, Math.PI * 2); g.fill();
      }

      // Board join seam
      g.fillStyle = 'rgba(42, 24, 10, 0.45)';
      g.fillRect(0, y0, W, 2.5);
      g.fillStyle = 'rgba(235, 204, 162, 0.14)';
      g.fillRect(0, y0 + 2.5, W, 1.5);
    }

    // Subtle school-memory surface wear: faint scratches, elbow patina, tiny ruler/tic-tac-toe pencil marks
    for (let i = 0; i < 90; i++) {
      const sx = r() * W, sy = r() * H, len = 20 + r() * 90, ang = (r() - 0.5) * 0.45;
      g.strokeStyle = r() < 0.72 ? 'rgba(54,32,14,0.11)' : 'rgba(232,208,170,0.11)';
      g.lineWidth = 0.8 + r() * 0.6;
      g.beginPath(); g.moveTo(sx, sy); g.lineTo(sx + Math.cos(ang) * len, sy + Math.sin(ang) * len); g.stroke();
    }
    // Faint pencil tic-tac-toe grid carved/scribbled on back-right corner (real school bench touch!)
    g.save();
    g.translate(W * 0.78, H * 0.16); g.rotate(0.18);
    g.strokeStyle = 'rgba(55, 52, 48, 0.22)'; g.lineWidth = 1.6;
    g.beginPath();
    g.moveTo(-18, -32); g.lineTo(-18, 32); g.moveTo(18, -32); g.lineTo(18, 32);
    g.moveTo(-36, -12); g.lineTo(36, -12); g.moveTo(-36, 12); g.lineTo(36, 12);
    g.stroke();
    // tiny X and O
    g.lineWidth = 1.4;
    g.beginPath(); g.moveTo(-32, -26); g.lineTo(-22, -16); g.moveTo(-22, -26); g.lineTo(-32, -16); g.stroke();
    g.beginPath(); g.arc(0, 0, 7, 0, Math.PI * 2); g.stroke();
    g.restore();

    // Subtle faint ink blot / ballpoint test scribble near front-left edge
    g.save();
    g.translate(W * 0.24, H * 0.78); g.rotate(-0.12);
    g.strokeStyle = 'rgba(34, 48, 76, 0.18)'; g.lineWidth = 1.3;
    g.beginPath(); g.moveTo(-26, 0); g.quadraticCurveTo(-10, -10, 4, 2); g.quadraticCurveTo(18, 12, 28, -4); g.stroke();
    g.restore();

    // Slightly worn front edge patina where forearms rest every period
    const edgeWear = g.createLinearGradient(0, H - 90, 0, H);
    edgeWear.addColorStop(0, 'rgba(235,214,178,0)');
    edgeWear.addColorStop(1, 'rgba(235,214,178,0.16)');
    g.fillStyle = edgeWear; g.fillRect(0, H - 90, W, 90);

    // Fine open wood pores
    for (let i = 0; i < 6500; i++) {
      g.fillStyle = `rgba(48, 26, 12, ${0.05 + r() * 0.09})`;
      g.fillRect(r() * W, r() * H, 4 + r() * 14, 1.1);
    }
    // Subtle aged edge vignette around desk perimeter
    const vig = g.createRadialGradient(W / 2, H / 2, W * 0.25, W / 2, H / 2, W * 0.65);
    vig.addColorStop(0, 'rgba(255,244,224,0.04)');
    vig.addColorStop(1, 'rgba(42,24,10,0.14)');
    g.fillStyle = vig; g.fillRect(0, 0, W, H);
  });

  const bump = makeCanvas(W, H, (g) => {
    g.fillStyle = '#808080'; g.fillRect(0, 0, W, H);
    const rr = mulberry(4219);
    const boards = 5, bh = H / boards;
    for (let b = 0; b < boards; b++) {
      const y0 = b * bh;
      for (let i = 0; i < 120; i++) {
        const gy = y0 + rr() * bh, v = rr() < 0.68 ? 84 : 162;
        g.strokeStyle = `rgba(${v},${v},${v},0.34)`; g.lineWidth = 1 + rr() * 2.4;
        g.beginPath(); g.moveTo(0, gy); g.lineTo(W, gy + (rr() - 0.5) * 6); g.stroke();
      }
      g.fillStyle = '#242424'; g.fillRect(0, y0, W, 3.5);
    }
  });

  const rough = makeCanvas(W, H, (g) => {
    g.fillStyle = '#8a8a8a'; g.fillRect(0, 0, W, H);
    const rr = mulberry(7109);
    // Slightly shinier worn spot where students' arms/notebooks rub in the center
    const worn = g.createRadialGradient(W * 0.5, H * 0.52, 40, W * 0.5, H * 0.52, 340);
    worn.addColorStop(0, '#626262'); worn.addColorStop(1, '#9a9a9a');
    g.fillStyle = worn; g.fillRect(0, 0, W, H);
    for (let i = 0; i < 200; i++) {
      const v = 96 + rr() * 72;
      g.fillStyle = `rgba(${v},${v},${v},0.22)`;
      g.fillRect(0, rr() * H, W, 2 + rr() * 6);
    }
  });

  CACHE.schoolDeskWood = {
    map: toTex(col, { srgb: true }),
    bumpMap: toTex(bump),
    roughnessMap: toTex(rough),
  };
  return CACHE.schoolDeskWood;
}

export function getOakSet(repeat = [1, 1]) {
  const key = 'oak_' + repeat.join('x');
  if (CACHE[key]) return CACHE[key];
  const r = mulberry(1041);
  const W = 512, H = 512;
  const col = makeCanvas(W, H, (g) => {
    g.fillStyle = '#b18b62';
    g.fillRect(0, 0, W, H);
    const planks = 4, ph = H / planks;
    for (let p = 0; p < planks; p++) {
      const tone = (r() - 0.5) * 18;
      g.fillStyle = `rgb(${176 + tone}, ${139 + tone * 0.8}, ${98 + tone * 0.6})`;
      g.fillRect(0, p * ph, W, ph);
      for (let i = 0; i < 95; i++) {
        const y0 = p * ph + r() * ph;
        g.strokeStyle = r() < 0.68 ? `rgba(78, 48, 22, ${0.06 + r() * 0.14})` : `rgba(224, 196, 154, ${0.04 + r() * 0.08})`;
        g.lineWidth = 0.8 + r() * 2.2;
        g.beginPath(); g.moveTo(0, y0);
        const amp = 2 + r() * 5, phase = r() * Math.PI * 2;
        for (let x = 0; x <= W; x += 32) g.lineTo(x, y0 + Math.sin(x * 0.012 + phase) * amp);
        g.stroke();
      }
      g.fillStyle = 'rgba(50,32,16,0.34)';
      g.fillRect(0, p * ph, W, 1.5);
    }
    for (let i = 0; i < 3200; i++) {
      g.fillStyle = `rgba(68,40,18,${0.04 + r() * 0.07})`;
      g.fillRect(r() * W, r() * H, 4 + r() * 10, 1);
    }
  });
  const bump = makeCanvas(W, H, (g) => {
    g.fillStyle = '#808080'; g.fillRect(0, 0, W, H);
    const rr = mulberry(1041);
    const planks = 4, ph = H / planks;
    for (let p = 0; p < planks; p++) {
      for (let i = 0; i < 95; i++) {
        const y0 = p * ph + rr() * ph, v = rr() < 0.68 ? 90 : 160;
        g.strokeStyle = `rgba(${v},${v},${v},0.35)`; g.lineWidth = 1 + rr() * 2;
        g.beginPath(); g.moveTo(0, y0); g.lineTo(W, y0 + (rr() - 0.5) * 4); g.stroke();
      }
      g.fillStyle = '#2a2a2a'; g.fillRect(0, p * ph, W, 2);
    }
  });
  const rough = makeCanvas(W, H, (g) => {
    g.fillStyle = '#888888'; g.fillRect(0, 0, W, H);
    const rr = mulberry(2291);
    for (let i = 0; i < 160; i++) {
      const y = rr() * H, v = 110 + rr() * 68;
      g.fillStyle = `rgba(${v},${v},${v},0.22)`; g.fillRect(0, y, W, 2 + rr() * 5);
    }
  });
  CACHE[key] = {
    map: toTex(col, { srgb: true, repeat }),
    bumpMap: toTex(bump, { repeat }),
    roughnessMap: toTex(rough, { repeat }),
  };
  return CACHE[key];
}

export function getWalnutSet(repeat = [1, 1]) {
  const key = 'walnut_' + repeat.join('x');
  if (CACHE[key]) return CACHE[key];
  const r = mulberry(5521);
  const W = 512, H = 512;
  const col = makeCanvas(W, H, (g) => {
    g.fillStyle = '#684a33'; g.fillRect(0, 0, W, H);
    for (let i = 0; i < 180; i++) {
      const y = r() * H;
      g.strokeStyle = r() < 0.65 ? `rgba(38,24,12,${0.08 + r() * 0.16})` : `rgba(142,106,72,${0.06 + r() * 0.1})`;
      g.lineWidth = 1 + r() * 2.5;
      g.beginPath(); g.moveTo(0, y);
      g.bezierCurveTo(W * 0.35, y + (r() - 0.5) * 10, W * 0.65, y + (r() - 0.5) * 10, W, y);
      g.stroke();
    }
  });
  CACHE[key] = {
    map: toTex(col, { srgb: true, repeat }),
    bumpMap: getOakSet(repeat).bumpMap,
    roughnessMap: getOakSet(repeat).roughnessMap,
  };
  return CACHE[key];
}

export function getParquetSet(repeat = [5, 14]) {
  const key = 'parquet_' + repeat.join('x');
  if (CACHE[key]) return CACHE[key];
  const r = mulberry(3109);
  const W = 512, H = 512;
  const col = makeCanvas(W, H, (g) => {
    g.fillStyle = '#9b7b56'; g.fillRect(0, 0, W, H);
    const cols = 4, rows = 8, pw = W / cols, ph = H / rows;
    for (let y = 0; y < rows; y++) {
      const off = (y % 2) * (pw * 0.5);
      for (let x = -1; x <= cols; x++) {
        const px = x * pw + off, py = y * ph, d = (r() - 0.5) * 24;
        g.fillStyle = `rgb(${155 + d}, ${123 + d * 0.8}, ${85 + d * 0.65})`;
        g.fillRect(px + 1, py + 1, pw - 2, ph - 2);
        for (let i = 0; i < 16; i++) {
          const ly = py + 2 + r() * (ph - 4);
          g.strokeStyle = `rgba(68,46,24,${0.05 + r() * 0.1})`; g.lineWidth = 0.8 + r() * 1.2;
          g.beginPath(); g.moveTo(px + 1, ly); g.lineTo(px + pw - 1, ly + (r() - 0.5) * 2); g.stroke();
        }
        g.strokeStyle = 'rgba(46,32,18,0.42)'; g.lineWidth = 1.5; g.strokeRect(px, py, pw, ph);
      }
    }
  });
  const bump = makeCanvas(W, H, (g) => {
    g.fillStyle = '#b0b0b0'; g.fillRect(0, 0, W, H);
    const cols = 4, rows = 8, pw = W / cols, ph = H / rows;
    g.strokeStyle = '#303030'; g.lineWidth = 3;
    for (let y = 0; y < rows; y++) { const off = (y % 2) * (pw * 0.5); for (let x = -1; x <= cols; x++) g.strokeRect(x * pw + off, y * ph, pw, ph); }
  });
  const rough = makeCanvas(W, H, (g) => {
    g.fillStyle = '#7c7c7c'; g.fillRect(0, 0, W, H);
    const rr = mulberry(3109);
    const cols = 4, rows = 8, pw = W / cols, ph = H / rows;
    for (let y = 0; y < rows; y++) {
      const off = (y % 2) * (pw * 0.5);
      for (let x = -1; x <= cols; x++) {
        const v = 98 + rr() * 48; g.fillStyle = `rgb(${v},${v},${v})`; g.fillRect(x * pw + off + 1, y * ph + 1, pw - 2, ph - 2);
      }
    }
  });
  CACHE[key] = { map: toTex(col, { srgb: true, repeat }), bumpMap: toTex(bump, { repeat }), roughnessMap: toTex(rough, { repeat }) };
  return CACHE[key];
}

export function getPlasterSet(hex = '#e7e2d7', repeat = [2, 1]) {
  const key = 'plaster_' + hex + '_' + repeat.join('x');
  if (CACHE[key]) return CACHE[key];
  const r = mulberry(7741);
  const W = 512, H = 512;
  const col = makeCanvas(W, H, (g) => {
    g.fillStyle = hex; g.fillRect(0, 0, W, H);
    for (let i = 0; i < 4500; i++) {
      g.fillStyle = r() < 0.5 ? `rgba(255,255,255,${r() * 0.032})` : `rgba(80,72,58,${r() * 0.038})`;
      const s = 2 + r() * 14; g.fillRect(r() * W, r() * H, s, s * (0.6 + r() * 0.7));
    }
  });
  const bump = makeCanvas(W, H, (g) => {
    g.fillStyle = '#808080'; g.fillRect(0, 0, W, H);
    const rr = mulberry(7741);
    for (let i = 0; i < 5000; i++) {
      const v = 108 + rr() * 44; g.fillStyle = `rgba(${v},${v},${v},0.3)`;
      g.fillRect(rr() * W, rr() * H, 2 + rr() * 5, 2 + rr() * 5);
    }
  });
  CACHE[key] = { map: toTex(col, { srgb: true, repeat }), bumpMap: toTex(bump, { repeat }) };
  return CACHE[key];
}

export function getChalkboardTex() {
  if (CACHE.chalkboard) return CACHE.chalkboard;
  const r = mulberry(9901);
  const c = makeCanvas(1024, 512, (g, W, H) => {
    g.fillStyle = '#2b3630'; g.fillRect(0, 0, W, H);
    for (let i = 0; i < 90; i++) {
      const gr = g.createRadialGradient(r() * W, r() * H, 10, r() * W, r() * H, 120);
      gr.addColorStop(0, `rgba(225,232,226,${0.015 + r() * 0.035})`);
      gr.addColorStop(1, 'rgba(225,232,226,0)');
      g.fillStyle = gr; g.fillRect(0, 0, W, H);
    }
    g.strokeStyle = 'rgba(235,238,232,0.58)'; g.fillStyle = 'rgba(235,238,232,0.56)'; g.lineWidth = 2;
    g.beginPath(); g.moveTo(86, 360); g.lineTo(440, 360); g.moveTo(86, 360); g.lineTo(86, 120); g.stroke();
    g.setLineDash([7, 6]);
    g.beginPath(); g.moveTo(100, 175); g.quadraticCurveTo(260, 155, 425, 345); g.stroke();
    g.setLineDash([]);
    g.beginPath(); g.moveTo(570, 235); g.lineTo(680, 200); g.lineTo(598, 250); g.closePath(); g.stroke();
    g.strokeStyle = 'rgba(235,238,232,0.42)';
    g.beginPath(); g.moveTo(625, 222); g.lineTo(605, 148); g.stroke();
    g.beginPath(); g.moveTo(600, 160); g.lineTo(605, 148); g.lineTo(615, 156); g.stroke();
    g.beginPath(); g.moveTo(625, 222); g.lineTo(535, 248); g.stroke();
    g.beginPath(); g.moveTo(625, 222); g.lineTo(625, 305); g.stroke();
    g.font = 'italic 22px Georgia, serif';
    g.fillText('L = ½ρv²S·Cʟ', 725, 175);
    g.fillText('D = ½ρv²S·Cᴅ', 725, 218);
    g.fillText('α  trim angle', 725, 268);
    // Authentic Indian school chalkboard corner header & Thought for the Day
    g.font = '500 16px Inter, sans-serif'; g.fillStyle = 'rgba(235,238,232,0.5)';
    g.fillText('DATE: 25 / 12 / 26', 44, 46);
    g.textAlign = 'center';
    g.fillText('STD VIII — B   ·   PHYSICS', W / 2, 46);
    g.textAlign = 'right';
    g.fillText('TOTAL: 42   PRESENT: 40', W - 44, 46);
    g.textAlign = 'center'; g.font = 'italic 16px Georgia, serif';
    g.fillText('“Patience gives every wing its lift.”', W / 2, 476);
    g.textAlign = 'left';
    g.font = '500 14px Inter, sans-serif'; g.fillStyle = 'rgba(235,238,232,0.38)';
    g.fillText('FIG. 01 — GLIDE RATIO', 86, 405);
    g.fillText('FIG. 02 — LIFT & DRAG BALANCE', 560, 405);
    g.fillText('L', 590, 144); g.fillText('W', 634, 312); g.fillText('D', 518, 252);
  });
  CACHE.chalkboard = toTex(c, { srgb: true });
  return CACHE.chalkboard;
}

export function getPeriodicTableTex() {
  if (CACHE.periodic) return CACHE.periodic;
  const c = makeCanvas(1024, 560, (g, W, H) => {
    g.fillStyle = '#ece7dc'; g.fillRect(0, 0, W, H);
    g.strokeStyle = '#33312e'; g.lineWidth = 4; g.strokeRect(18, 18, W - 36, H - 36);
    g.fillStyle = '#24221f'; g.font = '500 22px Georgia, serif'; g.textAlign = 'center';
    g.fillText('PERIODIC TABLE OF THE ELEMENTS', W / 2, 58);
    const cols = 18, rows = 7, cw = 48, ch = 48, ox = 80, oy = 92;
    const groups = {
      alkali: '#c9b496', trans: '#b9c2c6', non: '#bcc4b0', noble: '#c4b8c7', semi: '#d4caa8',
    };
    const syms = [
      'H','He','Li','Be','B','C','N','O','F','Ne','Na','Mg','Al','Si','P','S','Cl','Ar',
      'K','Ca','Sc','Ti','V','Cr','Mn','Fe','Co','Ni','Cu','Zn','Ga','Ge','As','Se','Br','Kr',
    ];
    let si = 0;
    for (let r = 0; r < rows; r++) {
      for (let col = 0; col < cols; col++) {
        const skip = (r === 0 && col > 0 && col < 17) || ((r === 1 || r === 2) && col > 1 && col < 12);
        if (skip) continue;
        const x = ox + col * cw, y = oy + r * ch;
        const fill = col <= 1 ? groups.alkali : col === 17 ? groups.noble : col >= 13 ? groups.non : (col === 12 ? groups.semi : groups.trans);
        g.fillStyle = fill; g.fillRect(x + 2, y + 2, cw - 4, ch - 4);
        g.strokeStyle = 'rgba(36,34,31,0.35)'; g.lineWidth = 1; g.strokeRect(x + 2, y + 2, cw - 4, ch - 4);
        g.fillStyle = '#24221f'; g.font = '600 14px Inter, sans-serif';
        g.fillText(syms[si % syms.length], x + cw / 2, y + 30);
        g.font = '400 8px Inter, sans-serif';
        g.fillText(String(si + 1), x + 11, y + 12);
        si++;
      }
    }
    // Lanthanides/actinides bars
    for (let r = 0; r < 2; r++) {
      for (let col = 2; col < 16; col++) {
        const x = ox + col * cw, y = oy + (7.5 + r) * ch;
        g.fillStyle = r === 0 ? '#cbc0ae' : '#bfbab4';
        g.fillRect(x + 2, y + 2, cw - 4, ch * 0.72);
        g.strokeStyle = 'rgba(36,34,31,0.28)'; g.strokeRect(x + 2, y + 2, cw - 4, ch * 0.72);
      }
    }
  });
  CACHE.periodic = toTex(c, { srgb: true });
  return CACHE.periodic;
}

export function getBookShelfTex() {
  if (CACHE.bookshelf) return CACHE.bookshelf;
  const r = mulberry(6623);
  const c = makeCanvas(512, 512, (g, W, H) => {
    g.fillStyle = '#2d2219'; g.fillRect(0, 0, W, H);
    const shelves = 5, sh = H / shelves;
    const cols = ['#38434f', '#5a4338', '#4a5443', '#6e5f49', '#2f2d2c', '#7a6856', '#463f4c', '#8c7e6a', '#52383a'];
    for (let s = 0; s < shelves; s++) {
      const baseY = (s + 1) * sh - 8;
      let x = 6;
      while (x < W - 12) {
        if (r() < 0.08) { x += 14 + r() * 22; continue; }
        const bw = 12 + r() * 18;
        const bh = sh * (0.58 + r() * 0.28);
        g.fillStyle = cols[Math.floor(r() * cols.length)];
        g.fillRect(x, baseY - bh, bw - 1, bh);
        // subtle spine highlight & title band
        g.fillStyle = 'rgba(255,255,255,0.08)'; g.fillRect(x + 1, baseY - bh, 2, bh);
        if (r() < 0.7) {
          g.fillStyle = 'rgba(220,202,162,0.48)';
          g.fillRect(x + 2, baseY - bh + 12 + r() * 16, bw - 5, 2 + r() * 3);
        }
        x += bw;
      }
      // solid oak shelf board
      g.fillStyle = '#6c4d35'; g.fillRect(0, baseY, W, 9);
      g.fillStyle = 'rgba(255,235,200,0.12)'; g.fillRect(0, baseY, W, 2);
    }
  });
  CACHE.bookshelf = toTex(c, { srgb: true, repeat: [1, 1] });
  return CACHE.bookshelf;
}

export function getRunnerRugTex() {
  if (CACHE.rug) return CACHE.rug;
  const r = mulberry(1123);
  const c = makeCanvas(256, 512, (g, W, H) => {
    g.fillStyle = '#6e4e44'; g.fillRect(0, 0, W, H);
    g.strokeStyle = 'rgba(226,214,192,0.48)'; g.lineWidth = 10; g.strokeRect(18, 18, W - 36, H - 36);
    g.strokeStyle = 'rgba(54,40,34,0.45)'; g.lineWidth = 3; g.strokeRect(32, 32, W - 64, H - 64);
    for (let i = 0; i < 6000; i++) {
      g.fillStyle = r() < 0.5 ? `rgba(255,245,230,${r() * 0.045})` : `rgba(20,14,10,${r() * 0.07})`;
      g.fillRect(r() * W, r() * H, 2, 2);
    }
  });
  CACHE.rug = toTex(c, { srgb: true, repeat: [1, 5] });
  return CACHE.rug;
}

export function getTerrazzoSet(repeat = [4, 4]) {
  const key = 'terrazzo_' + repeat.join('x');
  if (CACHE[key]) return CACHE[key];
  const r = mulberry(6011);
  const W = 512, H = 512;
  const col = makeCanvas(W, H, (g) => {
    g.fillStyle = '#cbcac4'; g.fillRect(0, 0, W, H);
    const chips = ['#9e988d', '#b8b1a5', '#7e7971', '#e0dbd2', '#8f7e6d'];
    for (let i = 0; i < 1600; i++) {
      g.fillStyle = chips[Math.floor(r() * chips.length)];
      g.globalAlpha = 0.28 + r() * 0.45;
      const x = r() * W, y = r() * H, sz = 1.5 + r() * 4.5;
      g.beginPath(); g.moveTo(x, y); g.lineTo(x + sz, y + (r() - 0.5) * sz); g.lineTo(x + sz * 0.4, y + sz); g.closePath(); g.fill();
    }
    g.globalAlpha = 1;
    g.strokeStyle = 'rgba(70,66,60,0.22)'; g.lineWidth = 2; g.strokeRect(0, 0, W, H);
    g.beginPath(); g.moveTo(W / 2, 0); g.lineTo(W / 2, H); g.moveTo(0, H / 2); g.lineTo(W, H / 2); g.stroke();
  });
  CACHE[key] = { map: toTex(col, { srgb: true, repeat }) };
  return CACHE[key];
}

export function getCourtTex() {
  if (CACHE.court) return CACHE.court;
  const r = mulberry(2441);
  const c = makeCanvas(512, 1024, (g, w, h) => {
    g.fillStyle = '#6f7f78'; g.fillRect(0, 0, w, h);
    g.fillStyle = '#a86e51'; g.fillRect(42, 42, w - 84, h - 84);
    g.strokeStyle = 'rgba(244,240,232,0.88)'; g.lineWidth = 6; g.strokeRect(58, 58, w - 116, h - 116);
    g.beginPath(); g.moveTo(58, h / 2); g.lineTo(w - 58, h / 2); g.stroke();
    g.beginPath(); g.arc(w / 2, h / 2, 84, 0, Math.PI * 2); g.stroke();
    for (const y of [58, h - 58]) {
      g.beginPath(); g.arc(w / 2, y, 134, y < h / 2 ? 0 : Math.PI, y < h / 2 ? Math.PI : Math.PI * 2); g.stroke();
    }
    for (let i = 0; i < 6000; i++) {
      g.fillStyle = r() < 0.5 ? `rgba(0,0,0,${r() * 0.05})` : `rgba(255,255,255,${r() * 0.035})`;
      g.fillRect(r() * w, r() * h, 2, 2);
    }
  });
  CACHE.court = toTex(c, { srgb: true });
  return CACHE.court;
}

export function getGrassSet(repeat = [45, 45], tint = '#6f8559') {
  const key = 'grass_' + tint + '_' + repeat.join('x');
  if (CACHE[key]) return CACHE[key];
  const r = mulberry(8821);
  const c = makeCanvas(512, 512, (g, W, H) => {
    g.fillStyle = tint; g.fillRect(0, 0, W, H);
    for (let i = 0; i < 240; i++) {
      g.fillStyle = r() < 0.5 ? 'rgba(54,68,36,0.12)' : 'rgba(176,182,118,0.12)';
      g.beginPath(); g.arc(r() * W, r() * H, 16 + r() * 48, 0, Math.PI * 2); g.fill();
    }
    for (let i = 0; i < 12000; i++) {
      g.fillStyle = r() < 0.55 ? `rgba(38,52,24,${0.14 + r() * 0.22})` : `rgba(182,188,128,${0.12 + r() * 0.16})`;
      g.fillRect(r() * W, r() * H, 1.5, 3 + r() * 6);
    }
  });
  CACHE[key] = { map: toTex(c, { srgb: true, repeat }) };
  return CACHE[key];
}

export function getAsphaltSet(repeat = [20, 60]) {
  const key = 'asphalt_' + repeat.join('x');
  if (CACHE[key]) return CACHE[key];
  const r = mulberry(4411);
  const c = makeCanvas(256, 256, (g, W, H) => {
    g.fillStyle = '#484a4e'; g.fillRect(0, 0, W, H);
    for (let i = 0; i < 6500; i++) {
      const v = 50 + r() * 64; g.fillStyle = `rgba(${v},${v},${v + 2},0.36)`;
      g.fillRect(r() * W, r() * H, 2, 2);
    }
  });
  CACHE[key] = { map: toTex(c, { srgb: true, repeat }) };
  return CACHE[key];
}

export function getFacadeSet(style = 'concrete') {
  const key = 'facade_' + style;
  if (CACHE[key]) return CACHE[key];
  const r = mulberry(style === 'brick' ? 331 : style === 'glass' ? 887 : 719);
  const W = 256, H = 256;
  const col = makeCanvas(W, H, (g) => {
    if (style === 'brick') {
      g.fillStyle = '#966d59'; g.fillRect(0, 0, W, H);
      for (let y = 0; y < H; y += 16) for (let x = 0; x < W; x += 32) {
        const ox = (y / 16) % 2 ? 16 : 0, d = (r() - 0.5) * 20;
        g.fillStyle = `rgb(${150 + d},${110 + d * 0.8},${88 + d * 0.6})`;
        g.fillRect((x + ox) % W + 1, y + 1, 30, 14);
      }
    } else if (style === 'glass') {
      g.fillStyle = '#384654'; g.fillRect(0, 0, W, H);
      for (let wy = 0; wy < 4; wy++) for (let wx = 0; wx < 4; wx++) {
        const px = wx * 64 + 4, py = wy * 64 + 4, pw = 56, ph = 56;
        const warm = r() < 0.16;
        const gr = g.createLinearGradient(px, py, px, py + ph);
        if (warm) { gr.addColorStop(0, '#c8b490'); gr.addColorStop(1, '#8d7d62'); }
        else { gr.addColorStop(0, '#6a8298'); gr.addColorStop(1, '#44586a'); }
        g.fillStyle = gr; g.fillRect(px, py, pw, ph);
        g.fillStyle = 'rgba(255,255,255,0.1)'; g.fillRect(px, py, pw * 0.3, ph);
      }
    } else {
      g.fillStyle = '#b9b3a8'; g.fillRect(0, 0, W, H);
      g.strokeStyle = 'rgba(58,56,52,0.22)'; g.lineWidth = 2; g.strokeRect(0, 0, W, H);
      g.beginPath(); g.moveTo(0, 128); g.lineTo(W, 128); g.stroke();
    }
    if (style !== 'glass') {
      for (let wy = 0; wy < 2; wy++) for (let wx = 0; wx < 2; wx++) {
        const px = wx * 128 + 20, py = wy * 128 + 20, pw = 88, ph = 84;
        g.fillStyle = '#323539'; g.fillRect(px - 3, py - 3, pw + 6, ph + 6);
        const lit = r() < 0.2;
        const gr = g.createLinearGradient(px, py, px, py + ph);
        if (lit) { gr.addColorStop(0, '#d2bf9a'); gr.addColorStop(1, '#9a8a6f'); }
        else { gr.addColorStop(0, '#5a6d7e'); gr.addColorStop(1, '#394652'); }
        g.fillStyle = gr; g.fillRect(px, py, pw, ph);
        g.fillStyle = 'rgba(255,255,255,0.1)'; g.fillRect(px, py, pw * 0.35, ph);
        g.fillStyle = '#2d3034'; g.fillRect(px + pw / 2 - 2, py, 4, ph);
      }
    }
  });
  const rough = makeCanvas(W, H, (g) => {
    if (style === 'glass') {
      g.fillStyle = '#202020'; g.fillRect(0, 0, W, H);
      g.strokeStyle = '#909090'; g.lineWidth = 6;
      for (let i = 0; i <= 4; i++) {
        g.beginPath(); g.moveTo(i * 64, 0); g.lineTo(i * 64, H); g.stroke();
        g.beginPath(); g.moveTo(0, i * 64); g.lineTo(W, i * 64); g.stroke();
      }
    } else {
      g.fillStyle = '#dcdcdc'; g.fillRect(0, 0, W, H);
      g.fillStyle = '#222222';
      for (let wy = 0; wy < 2; wy++) for (let wx = 0; wx < 2; wx++) g.fillRect(wx * 128 + 20, wy * 128 + 20, 88, 84);
    }
  });
  CACHE[key] = { map: toTex(col, { srgb: true, repeat: [1, 1] }), roughnessMap: toTex(rough, { repeat: [1, 1] }) };
  return CACHE[key];
}

export function getBookCoverTex(title, bg, fg = '#e8e2d5') {
  const c = makeCanvas(256, 360, (g, w, h) => {
    g.fillStyle = bg; g.fillRect(0, 0, w, h);
    g.strokeStyle = fg; g.globalAlpha = 0.32; g.lineWidth = 2; g.strokeRect(18, 18, w - 36, h - 36);
    g.globalAlpha = 0.88; g.fillStyle = fg; g.font = '500 22px Georgia, serif';
    g.textAlign = 'center'; g.fillText(title, w / 2, 118);
    g.font = '500 10px Inter, sans-serif'; g.globalAlpha = 0.55;
    g.fillText('FIELD NOTEBOOK', w / 2, 146);
  });
  return toTex(c, { srgb: true });
}

export function getClockFaceTex() {
  if (CACHE.clock) return CACHE.clock;
  const c = makeCanvas(256, 256, (g, w, h) => {
    const cx = w / 2, cy = h / 2, rad = 116;
    g.fillStyle = '#f2ede3'; g.beginPath(); g.arc(cx, cy, rad, 0, Math.PI * 2); g.fill();
    g.strokeStyle = '#24221f';
    for (let i = 0; i < 60; i++) {
      const a = (i / 60) * Math.PI * 2, major = i % 5 === 0;
      g.lineWidth = major ? 3.5 : 1.2;
      const r0 = major ? rad - 22 : rad - 12;
      g.beginPath(); g.moveTo(cx + Math.cos(a) * r0, cy + Math.sin(a) * r0); g.lineTo(cx + Math.cos(a) * (rad - 5), cy + Math.sin(a) * (rad - 5)); g.stroke();
    }
  });
  CACHE.clock = toTex(c, { srgb: true });
  return CACHE.clock;
}

export function getFloorMarkTex(label, dark = false) {
  const c = makeCanvas(256, 128, (g, w, h) => {
    g.clearRect(0, 0, w, h);
    g.strokeStyle = dark ? 'rgba(38,36,32,0.42)' : 'rgba(255,255,255,0.62)';
    g.lineWidth = 4;
    g.beginPath(); g.moveTo(16, h / 2); g.lineTo(w - 16, h / 2); g.stroke();
    g.fillStyle = dark ? 'rgba(38,36,32,0.62)' : 'rgba(255,255,255,0.88)';
    g.font = '600 40px Inter, sans-serif'; g.textAlign = 'center';
    g.fillText(label, w / 2, h / 2 - 14);
  });
  return toTex(c, { srgb: true });
}

export function getLandingMatTex(label = 'TARGET ZONE') {
  const c = makeCanvas(512, 512, (g, w, h) => {
    g.clearRect(0, 0, w, h);
    g.strokeStyle = 'rgba(250,247,240,0.84)'; g.lineWidth = 8;
    g.beginPath(); g.arc(w / 2, h / 2, 226, 0, Math.PI * 2); g.stroke();
    g.lineWidth = 3; g.setLineDash([16, 12]);
    g.beginPath(); g.arc(w / 2, h / 2, 160, 0, Math.PI * 2); g.stroke();
    g.setLineDash([]);
    g.beginPath(); g.arc(w / 2, h / 2, 48, 0, Math.PI * 2); g.stroke();
    g.beginPath(); g.moveTo(w / 2 - 70, h / 2); g.lineTo(w / 2 + 70, h / 2); g.moveTo(w / 2, h / 2 - 70); g.lineTo(w / 2, h / 2 + 70); g.stroke();
    g.fillStyle = 'rgba(250,247,240,0.86)'; g.font = '600 22px Inter, sans-serif'; g.textAlign = 'center';
    g.fillText(label, w / 2, h - 42);
  });
  return toTex(c, { srgb: true });
}

export function getSunbeamTex() {
  if (CACHE.sunbeam) return CACHE.sunbeam;
  const c = makeCanvas(128, 512, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, 0, h);
    gr.addColorStop(0, 'rgba(255,244,218,0.28)');
    gr.addColorStop(0.65, 'rgba(255,240,210,0.10)');
    gr.addColorStop(1, 'rgba(255,240,210,0)');
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
    g.globalCompositeOperation = 'destination-in';
    const side = g.createLinearGradient(0, 0, w, 0);
    side.addColorStop(0, 'rgba(0,0,0,0)'); side.addColorStop(0.24, 'rgba(0,0,0,1)');
    side.addColorStop(0.76, 'rgba(0,0,0,1)'); side.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = side; g.fillRect(0, 0, w, h);
  });
  CACHE.sunbeam = toTex(c);
  return CACHE.sunbeam;
}

export function getDustTex() {
  if (CACHE.dust) return CACHE.dust;
  const c = makeCanvas(64, 64, (g, w, h) => {
    const gr = g.createRadialGradient(32, 32, 1, 32, 32, 30);
    gr.addColorStop(0, 'rgba(255,250,236,1)');
    gr.addColorStop(0.4, 'rgba(255,246,222,0.45)');
    gr.addColorStop(1, 'rgba(255,246,222,0)');
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
  });
  CACHE.dust = toTex(c);
  return CACHE.dust;
}

export function getCloudTex() {
  if (CACHE.cloud) return CACHE.cloud;
  const r = mulberry(118);
  const c = makeCanvas(512, 192, (g) => {
    for (let i = 0; i < 24; i++) {
      const cx = 80 + r() * 352, cy = 82 + (r() - 0.5) * 44, rad = 34 + r() * 48;
      const gr = g.createRadialGradient(cx, cy - 8, 6, cx, cy, rad);
      gr.addColorStop(0, 'rgba(255,253,249,0.72)');
      gr.addColorStop(0.55, 'rgba(242,240,236,0.28)');
      gr.addColorStop(1, 'rgba(232,234,236,0)');
      g.fillStyle = gr; g.fillRect(0, 0, 512, 192);
    }
    // flatten cloud base softly for realistic cumulus look
    g.globalCompositeOperation = 'destination-in';
    const b = g.createLinearGradient(0, 0, 0, 192);
    b.addColorStop(0, 'rgba(0,0,0,0)'); b.addColorStop(0.28, 'rgba(0,0,0,1)');
    b.addColorStop(0.76, 'rgba(0,0,0,0.85)'); b.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = b; g.fillRect(0, 0, 512, 192);
  });
  CACHE.cloud = toTex(c, { srgb: true });
  return CACHE.cloud;
}

export function skyTexture(top, horizon, bottom = horizon) {
  const c = makeCanvas(8, 256, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, 0, h);
    gr.addColorStop(0, top); gr.addColorStop(0.6, horizon); gr.addColorStop(1, bottom);
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
  });
  return toTex(c, { srgb: true });
}
