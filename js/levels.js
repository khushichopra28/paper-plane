// Realistic architectural 3D spaces — zero floating rings, zero arcade clutter.
// 01 Classroom · 02 Science Lab · 03 Library · 04 Courtyard · 05 Rooftops · 06 Meadow Overlook · ∞ Open Sky
import * as THREE from 'three';
import { makeAir } from './flight.js';
import {
  getOakSet, getWalnutSet, getParquetSet, getPlasterSet, getChalkboardTex,
  getPeriodicTableTex, getBookShelfTex, getRunnerRugTex,
  getTerrazzoSet, getCourtTex, getGrassSet, getAsphaltSet, getFacadeSet,
  getClockFaceTex, getFloorMarkTex, getLandingMatTex,
  getSunbeamTex, getDustTex, getCloudTex, skyTexture,
  createSkyDome, getBarkSet, getLeafSprayTex, getGrassTuftTex,
} from './textures.js';

const rngFor = (seed) => {
  let a = seed >>> 0;
  return () => {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};

export const LEVELS = [
  {
    id: 'hall',
    num: '01',
    name: 'The Classroom',
    sub: 'Late-morning sun through tall side windows. Clear the oak desks and settle onto the front floor mark.',
    goal: 24,
    master: 30,
    start: { x: 0, y: 1.24, z: 0.4, yaw: 0 },
    speed: [5.2, 10.2],
    defPower: 0.72,
    defPitch: 5,
    pitchMax: 22,
    wind: [0, 0],
    gust: 0.06,
    env: 'classroom',
    sky: {
      top: '#7fa1c2', mid: '#c6d6e4', bottom: '#ebe3d5', fog: '#e3dcd0', fogN: 28, fogF: 120,
      sun: [0.82, 0.50, 0.24], sunI: 2.55, amb: 0.65, ambTop: '#edf2f8', ambBot: '#a5937a', sunCol: '#fff0d4',
    },
    clouds: false,
  },
  {
    id: 'lab',
    num: '02',
    name: 'The Science Lab',
    sub: 'Dark slate benches lined with glassware and Bunsen burners. Catch rising heat drafts down the aisle.',
    goal: 26,
    master: 33,
    start: { x: 0, y: 1.28, z: 0.4, yaw: 0 },
    speed: [5.4, 10.6],
    defPower: 0.74,
    defPitch: 5,
    pitchMax: 22,
    wind: [0, 0],
    gust: 0.08,
    env: 'lab',
    sky: {
      top: '#7d9ab3', mid: '#c1d0db', bottom: '#e4e7e8', fog: '#dce0e2', fogN: 30, fogF: 120,
      sun: [-0.82, 0.54, 0.22], sunI: 2.35, amb: 0.72, ambTop: '#edf3f7', ambBot: '#7d8280', sunCol: '#f9f4ea',
    },
    clouds: false,
  },
  {
    id: 'library',
    num: '03',
    name: 'The Library',
    sub: 'Double-height walnut stacks, banker lamps, and high clerestory light over a quiet reading room.',
    goal: 30,
    master: 38,
    start: { x: 0, y: 1.32, z: 0.4, yaw: 0 },
    speed: [5.8, 11.4],
    defPower: 0.74,
    defPitch: 6,
    pitchMax: 22,
    wind: [0, 0],
    gust: 0.05,
    env: 'library',
    sky: {
      top: '#8ba2ba', mid: '#d6ccb9', bottom: '#e6dccb', fog: '#dcd2c0', fogN: 28, fogF: 120,
      sun: [-0.72, 0.62, 0.28], sunI: 2.4, amb: 0.66, ambTop: '#f5e8d2', ambBot: '#7e654b', sunCol: '#ffe8c2',
    },
    clouds: false,
  },
  {
    id: 'yard',
    num: '04',
    name: 'The Courtyard',
    sub: 'Launch from the upper brick terrace above the court and ride warm pavement air to the far chalk mark.',
    goal: 110,
    master: 145,
    start: { x: 0, y: 6.6, z: 0, yaw: 0 },
    speed: [7.0, 13.5],
    defPower: 0.76,
    defPitch: 6,
    pitchMax: 22,
    wind: [0.6, 0],
    gust: 0.7,
    env: 'day',
    sky: {
      top: '#4e7eb0', mid: '#9ec0df', bottom: '#e4ecf2', fog: '#d4dfe8', fogN: 55, fogF: 360,
      sun: [0.46, 0.68, 0.48], sunI: 2.5, amb: 0.72, ambTop: '#deecf8', ambBot: '#8f9478', sunCol: '#fff3de',
    },
    clouds: true,
  },
  {
    id: 'city',
    num: '05',
    name: 'Rooftops',
    sub: 'Concrete and glass towers in late-afternoon haze. Use rising vent plumes to cross to the far roof deck.',
    goal: 230,
    master: 295,
    start: { x: 0, y: 30.6, z: 0, yaw: 0 },
    speed: [7.5, 14.5],
    defPower: 0.78,
    defPitch: 6,
    pitchMax: 20,
    wind: [-0.5, 0],
    gust: 0.95,
    env: 'city',
    sky: {
      top: '#44658c', mid: '#8fa4bd', bottom: '#dfd2c2', fog: '#d2cbc3', fogN: 75, fogF: 440,
      sun: [-0.58, 0.50, 0.52], sunI: 2.5, amb: 0.68, ambTop: '#d9e5f2', ambBot: '#857d72', sunCol: '#ffe6c4',
    },
    clouds: true,
  },
  {
    id: 'park',
    num: '06',
    name: 'Meadow Overlook',
    sub: 'Golden-hour calm over rolling hills and wild grasses. Glide past oak groves to the distant linen mark.',
    goal: 340,
    master: 420,
    start: { x: 0, y: 15.2, z: 0, yaw: 0 },
    speed: [7.5, 14.5],
    defPower: 0.78,
    defPitch: 7,
    pitchMax: 20,
    wind: [0.5, 0],
    gust: 1.05,
    env: 'sunset',
    sky: {
      top: '#3f4f73', mid: '#9d827e', bottom: '#e8b992', fog: '#d9ae8d', fogN: 80, fogF: 490,
      sun: [0.16, 0.24, 0.96], sunI: 2.8, amb: 0.58, ambTop: '#f5d2b5', ambBot: '#625954', sunCol: '#ffc691',
    },
    clouds: true,
  },
  {
    id: 'studio',
    num: '07',
    name: 'The Art Studio',
    sub: 'North-light loft lined with wooden easels, stretched canvases, and skylights overhead.',
    goal: 28,
    master: 35,
    start: { x: 0, y: 1.32, z: 0.4, yaw: 0 },
    speed: [5.6, 11.0],
    defPower: 0.74,
    defPitch: 5,
    pitchMax: 22,
    wind: [0, 0],
    gust: 0.06,
    env: 'classroom',
    sky: {
      top: '#7d9db8', mid: '#cad6e0', bottom: '#ebe6dc', fog: '#e3ded4', fogN: 30, fogF: 120,
      sun: [-0.74, 0.62, 0.26], sunI: 2.4, amb: 0.74, ambTop: '#f0f4f8', ambBot: '#998b78', sunCol: '#fff4e0',
    },
    clouds: false,
  },
  {
    id: 'conservatory',
    num: '08',
    name: 'The Conservatory',
    sub: 'An arched iron-and-glass greenhouse with stone walkways, ferns, and warm humid drafts.',
    goal: 34,
    master: 42,
    start: { x: 0, y: 1.35, z: 0.4, yaw: 0 },
    speed: [6.0, 11.8],
    defPower: 0.74,
    defPitch: 6,
    pitchMax: 22,
    wind: [0, 0],
    gust: 0.14,
    env: 'day',
    sky: {
      top: '#5f8cb5', mid: '#b6cfe0', bottom: '#e4ebe2', fog: '#d6e0d6', fogN: 32, fogF: 130,
      sun: [0.58, 0.74, 0.34], sunI: 2.6, amb: 0.76, ambTop: '#edf5ee', ambBot: '#6a7a5c', sunCol: '#fff5df',
    },
    clouds: false,
  },
  {
    id: 'auditorium',
    num: '09',
    name: 'The Auditorium',
    sub: 'Warm timber acoustic hall with stepped seating, grand stage curtains, and a concert piano.',
    goal: 36,
    master: 45,
    start: { x: 0, y: 4.8, z: 0.4, yaw: 0 },
    speed: [6.0, 11.8],
    defPower: 0.72,
    defPitch: 4,
    pitchMax: 20,
    wind: [0, 0],
    gust: 0.05,
    env: 'library',
    sky: {
      top: '#3f3834', mid: '#5b4d42', bottom: '#78624d', fog: '#3a3028', fogN: 32, fogF: 120,
      sun: [0.22, 0.75, 0.62], sunI: 2.1, amb: 0.58, ambTop: '#f2dcb8', ambBot: '#4d3a2c', sunCol: '#ffe2b3',
    },
    clouds: false,
  },
  {
    id: 'gym',
    num: '10',
    name: 'The Gymnasium',
    sub: 'Honey-maple hardwood floor, steel roof trusses, folded bleachers, and clerestory sun shafts.',
    goal: 38,
    master: 48,
    start: { x: 0, y: 2.2, z: 0.4, yaw: 0 },
    speed: [6.4, 12.6],
    defPower: 0.74,
    defPitch: 6,
    pitchMax: 22,
    wind: [0, 0],
    gust: 0.08,
    env: 'classroom',
    sky: {
      top: '#7195b8', mid: '#bdd1e2', bottom: '#e9e4d9', fog: '#dfd9ce', fogN: 36, fogF: 130,
      sun: [-0.72, 0.66, 0.2], sunI: 2.5, amb: 0.72, ambTop: '#eff4fa', ambBot: '#9e825f', sunCol: '#fff2d6',
    },
    clouds: false,
  },
  {
    id: 'station',
    num: '11',
    name: 'The Train Hall',
    sub: 'Soaring iron vault over twin stone platforms, brass lamps, and steel tracks toward the sun.',
    goal: 52,
    master: 68,
    start: { x: 0, y: 2.4, z: 0.4, yaw: 0 },
    speed: [7.0, 13.8],
    defPower: 0.76,
    defPitch: 6,
    pitchMax: 22,
    wind: [0, 0.4],
    gust: 0.22,
    env: 'city',
    sky: {
      top: '#527396', mid: '#a8b8c9', bottom: '#e6d8c5', fog: '#dcd2c4', fogN: 45, fogF: 200,
      sun: [0.36, 0.56, 0.74], sunI: 2.6, amb: 0.68, ambTop: '#dce6f2', ambBot: '#7a7064', sunCol: '#ffe8c4',
    },
    clouds: false,
  },
  {
    id: 'corridor',
    num: '12',
    name: 'The Corridor',
    sub: 'Quiet locker hallway after the final bell. Late sun spills across polished terrazzo down the aisle.',
    goal: 34,
    master: 44,
    start: { x: 0, y: 1.38, z: 0.4, yaw: 0 },
    speed: [6.0, 11.8],
    defPower: 0.75,
    defPitch: 5,
    pitchMax: 20,
    wind: [0, 0],
    gust: 0.05,
    env: 'classroom',
    sky: {
      top: '#8fa4ba', mid: '#d8cfc0', bottom: '#ece3d5', fog: '#e3d9ca', fogN: 34, fogF: 130,
      sun: [-0.76, 0.48, 0.42], sunI: 2.6, amb: 0.66, ambTop: '#f3ede2', ambBot: '#948674', sunCol: '#ffebc9',
    },
    clouds: false,
  },
  {
    id: 'canteen',
    num: '13',
    name: 'The Canteen',
    sub: 'Lunch-break tables, chalkboard menu, brushed serving counter, and warm kitchen drafts.',
    goal: 30,
    master: 38,
    start: { x: 0, y: 1.32, z: 0.4, yaw: 0 },
    speed: [5.8, 11.2],
    defPower: 0.74,
    defPitch: 5,
    pitchMax: 22,
    wind: [0, 0],
    gust: 0.08,
    env: 'classroom',
    sky: {
      top: '#80a1bf', mid: '#cbd8e2', bottom: '#ece4d7', fog: '#e2dacd', fogN: 32, fogF: 120,
      sun: [-0.78, 0.56, 0.25], sunI: 2.5, amb: 0.72, ambTop: '#f4f0e8', ambBot: '#9c8c78', sunCol: '#fff0d6',
    },
    clouds: false,
  },
  {
    id: 'music',
    num: '14',
    name: 'The Music Room',
    sub: 'Warm oak acoustics, upright piano, sheet-music stands, and soft late-afternoon quiet.',
    goal: 28,
    master: 35,
    start: { x: 0, y: 1.3, z: 0.4, yaw: 0 },
    speed: [5.6, 11.0],
    defPower: 0.74,
    defPitch: 5,
    pitchMax: 22,
    wind: [0, 0],
    gust: 0.05,
    env: 'library',
    sky: {
      top: '#758ea8', mid: '#cfC3b2', bottom: '#e8dccb', fog: '#ded2c0', fogN: 30, fogF: 120,
      sun: [-0.72, 0.58, 0.3], sunI: 2.4, amb: 0.68, ambTop: '#f5ead8', ambBot: '#806850', sunCol: '#ffe8c6',
    },
    clouds: false,
  },
  {
    id: 'terrace',
    num: '15',
    name: 'The Terrace',
    sub: 'After-exam calm on the school roof terrace with fluttering bunting over the evening yard.',
    goal: 130,
    master: 175,
    start: { x: 0, y: 12.2, z: 0, yaw: 0 },
    speed: [7.0, 13.8],
    defPower: 0.76,
    defPitch: 6,
    pitchMax: 22,
    wind: [0.5, 0],
    gust: 0.85,
    env: 'sunset',
    sky: {
      top: '#4b5f80', mid: '#a89088', bottom: '#e8c19d', fog: '#d9b597', fogN: 70, fogF: 440,
      sun: [0.22, 0.32, 0.92], sunI: 2.7, amb: 0.62, ambTop: '#f5d9be', ambBot: '#6e645e', sunCol: '#ffcea0',
    },
    clouds: true,
  },
  {
    id: 'free',
    num: '∞',
    name: 'Open Sky',
    sub: 'An endless hillside valley framed by distant ridges. Catch light drafts and extend your brass pin.',
    goal: Infinity,
    master: Infinity,
    free: true,
    start: { x: 0, y: 22.2, z: 0, yaw: 0 },
    speed: [7.5, 14.5],
    defPower: 0.78,
    defPitch: 7,
    pitchMax: 20,
    wind: [0.45, 0],
    gust: 1.0,
    env: 'day',
    sky: {
      top: '#4772a0', mid: '#95b6d2', bottom: '#e3d9cb', fog: '#d8d2c8', fogN: 80, fogF: 460,
      sun: [0.35, 0.52, 0.74], sunI: 2.45, amb: 0.68, ambTop: '#dce6f2', ambBot: '#8f8e78', sunCol: '#ffeed2',
    },
    clouds: true,
  },
];

export const levelById = (id) => LEVELS.find((l) => l.id === id) || LEVELS[0];
export { skyTexture };

// ---------- Shared Material & Geometry Helpers ----------
function pbr(opts) {
  return new THREE.MeshStandardMaterial({ roughness: 0.72, metalness: 0, ...opts });
}

function boxGeoUV(w, h, d, cell = 2) {
  const g = new THREE.BoxGeometry(w, h, d);
  const uv = g.attributes.uv;
  const dims = [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]];
  for (let f = 0; f < 6; f++) {
    for (let v = 0; v < 4; v++) {
      const i = f * 4 + v;
      uv.setXY(i, uv.getX(i) * dims[f][0] / cell, uv.getY(i) * dims[f][1] / cell);
    }
  }
  return g;
}

// ---------- Realistic Botanical Tree (gnarled bark + forked limbs + alpha-cutout leaf sprays) ----------
export function createRealisticTree({ height = 7, style = 'oak', seed = 1 } = {}) {
  const r = rngFor(seed);
  const g = new THREE.Group();
  const barkSet = getBarkSet();
  const barkMat = pbr({ map: barkSet.map, bumpMap: barkSet.bumpMap, bumpScale: 0.03, roughness: 0.94 });
  const leafTex = getLeafSprayTex(style === 'pine' ? 'pine' : style === 'autumn' ? 'autumn' : 'oak');
  const leafMat = new THREE.MeshStandardMaterial({
    map: leafTex,
    alphaTest: 0.34,
    side: THREE.DoubleSide,
    roughness: 0.82,
    metalness: 0,
  });

  if (style === 'pine') {
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.22 * (height / 8), height * 0.92, 9), barkMat);
    trunk.position.y = height * 0.46;
    trunk.castShadow = trunk.receiveShadow = true;
    g.add(trunk);

    const tiers = 7;
    for (let t = 0; t < tiers; t++) {
      const frac = t / (tiers - 1);
      const y = height * (0.28 + frac * 0.66);
      const radius = (1 - frac * 0.72) * height * 0.26;
      const cards = 6 + Math.round((1 - frac) * 3);
      for (let i = 0; i < cards; i++) {
        const a = (i / cards) * Math.PI * 2 + r() * 0.4 + t * 0.5;
        const size = radius * (1.25 + r() * 0.35);
        const card = new THREE.Mesh(new THREE.PlaneGeometry(size, size * 0.85), leafMat);
        card.position.set(Math.cos(a) * radius * 0.48, y + (r() - 0.5) * 0.25, Math.sin(a) * radius * 0.48);
        card.rotation.order = 'YXZ';
        card.rotation.y = -a + Math.PI / 2;
        card.rotation.x = 0.85 + r() * 0.35;
        card.rotation.z = (r() - 0.5) * 0.3;
        card.castShadow = true;
        g.add(card);
      }
    }
    return { group: g, crownY: height * 0.58, crownR: height * 0.2 };
  }

  // Broadleaf oak / maple: tapered curved main trunk + forked branches + layered crossed leaf cards
  const trunkH = height * 0.48;
  const trunkR = 0.2 * (height / 7);
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(trunkR * 0.62, trunkR * 1.35, trunkH, 9), barkMat);
  trunk.position.y = trunkH / 2;
  trunk.rotation.z = (r() - 0.5) * 0.08;
  trunk.castShadow = trunk.receiveShadow = true;
  g.add(trunk);

  const limbCount = 4 + Math.floor(r() * 2);
  const tips = [new THREE.Vector3(0, trunkH + height * 0.22, 0)];
  for (let i = 0; i < limbCount; i++) {
    const a = (i / limbCount) * Math.PI * 2 + (r() - 0.5) * 0.45;
    const len = height * (0.28 + r() * 0.14);
    const tilt = 0.55 + r() * 0.38;
    const limb = new THREE.Mesh(new THREE.CylinderGeometry(trunkR * 0.22, trunkR * 0.46, len, 7), barkMat);
    const bx = Math.cos(a) * Math.sin(tilt) * len * 0.5;
    const by = trunkH * (0.82 + r() * 0.14) + Math.cos(tilt) * len * 0.5;
    const bz = Math.sin(a) * Math.sin(tilt) * len * 0.5;
    limb.position.set(bx, by, bz);
    limb.rotation.order = 'YXZ';
    limb.rotation.y = -a + Math.PI / 2;
    limb.rotation.x = tilt;
    limb.castShadow = true;
    g.add(limb);
    tips.push(new THREE.Vector3(
      Math.cos(a) * Math.sin(tilt) * len * 0.92,
      trunkH * 0.85 + Math.cos(tilt) * len * 0.95,
      Math.sin(a) * Math.sin(tilt) * len * 0.92
    ));
  }

  // Dense overlapping botanical leaf spray cards anchored at branch tips
  const baseCardSize = height * 0.42;
  for (const tip of tips) {
    const sprays = 6;
    for (let s = 0; s < sprays; s++) {
      const sz = baseCardSize * (0.78 + r() * 0.48);
      const card = new THREE.Mesh(new THREE.PlaneGeometry(sz, sz), leafMat);
      card.position.set(
        tip.x + (r() - 0.5) * height * 0.22,
        tip.y + (r() - 0.5) * height * 0.16,
        tip.z + (r() - 0.5) * height * 0.22
      );
      card.rotation.set((r() - 0.5) * 1.1, r() * Math.PI * 2, (r() - 0.5) * 1.1);
      card.castShadow = true;
      card.receiveShadow = true;
      g.add(card);
    }
  }
  return { group: g, crownY: trunkH + height * 0.2, crownR: height * 0.28 };
}

// ---------- Realistic Indoor Potted Plant (terracotta pot + forked woody stems + alpha leaf sprays) ----------
export function createPottedPlant(scale = 1, seed = 7) {
  const r = rngFor(seed);
  const g = new THREE.Group();
  const potMat = pbr({ color: '#9c664a', roughness: 0.88 });
  const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.16, 0.42, 20), potMat);
  pot.position.y = 0.21; pot.castShadow = pot.receiveShadow = true; g.add(pot);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.022, 8, 24), potMat);
  rim.rotation.x = Math.PI / 2; rim.position.y = 0.42; g.add(rim);
  const soil = new THREE.Mesh(new THREE.CircleGeometry(0.22, 18), pbr({ color: '#382c22', roughness: 0.96 }));
  soil.rotation.x = -Math.PI / 2; soil.position.y = 0.405; g.add(soil);

  const barkMat = pbr({ color: '#5b4a3a', roughness: 0.92 });
  const leafMat = new THREE.MeshStandardMaterial({
    map: getLeafSprayTex('indoor'), alphaTest: 0.34, side: THREE.DoubleSide, roughness: 0.72,
  });

  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.028, 0.88, 8), barkMat);
  stem.position.y = 0.82; stem.rotation.z = 0.05; stem.castShadow = true; g.add(stem);

  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + r() * 0.5;
    const b = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.014, 0.42, 6), barkMat);
    b.position.set(Math.cos(a) * 0.11, 1.1 + r() * 0.14, Math.sin(a) * 0.11);
    b.rotation.order = 'YXZ'; b.rotation.y = -a + Math.PI / 2; b.rotation.x = 0.55;
    g.add(b);
    for (let s = 0; s < 3; s++) {
      const card = new THREE.Mesh(new THREE.PlaneGeometry(0.42 + r() * 0.18, 0.42 + r() * 0.18), leafMat);
      card.position.set(Math.cos(a) * (0.14 + r() * 0.14), 1.15 + r() * 0.38, Math.sin(a) * (0.14 + r() * 0.14));
      card.rotation.set((r() - 0.5) * 0.9, r() * Math.PI * 2, (r() - 0.5) * 0.9);
      card.castShadow = true;
      g.add(card);
    }
  }
  g.scale.setScalar(scale);
  return g;
}

// ---------- Rolling Horizon Ridges (eliminates flat empty horizon!) ----------
function addHorizonHills(group, { centerZ = 180, radius = 430, height = 52, color = '#7b8779', seed = 17, layers = 2 } = {}) {
  const r = rngFor(seed);
  for (let L = 0; L < layers; L++) {
    const rad = radius + L * 120;
    const pts = 56;
    const geo = new THREE.CylinderGeometry(rad, rad, 1, pts, 1, true);
    const pos = geo.attributes.position;
    const col = new THREE.Color(color).lerp(new THREE.Color('#c8d0d6'), L * 0.42);
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
      const a = Math.atan2(z, x);
      if (y > 0) {
        const ridge = Math.sin(a * 3 + L * 2.1) * 0.4 + Math.sin(a * 7 + seed) * 0.25 + Math.cos(a * 13 + L) * 0.12 + 0.65;
        pos.setY(i, ridge * (height + L * 24));
      } else {
        pos.setY(i, -12);
      }
    }
    geo.computeVertexNormals();
    const m = new THREE.Mesh(
      geo,
      new THREE.MeshBasicMaterial({ color: col, side: THREE.BackSide, fog: true })
    );
    m.position.set(0, 0, centerZ);
    group.add(m);
  }
  return r;
}

// ---------- Reusable Student Desk & Chair ----------
export function createDeskAssembly({ oakMat, steelMat, plyMat, brassMat, seed = 1, props = false }) {
  const r = rngFor(seed);
  const g = new THREE.Group();
  const W = 1.24, D = 0.58, H = 0.74;

  const top = new THREE.Mesh(new THREE.BoxGeometry(W, 0.032, D), oakMat);
  top.position.y = H - 0.016; top.castShadow = top.receiveShadow = true; g.add(top);

  const trayBottom = new THREE.Mesh(new THREE.BoxGeometry(W - 0.16, 0.014, D - 0.14), steelMat);
  trayBottom.position.set(0, H - 0.15, 0.02); trayBottom.castShadow = trayBottom.receiveShadow = true; g.add(trayBottom);
  const trayBack = new THREE.Mesh(new THREE.BoxGeometry(W - 0.16, 0.12, 0.012), steelMat);
  trayBack.position.set(0, H - 0.09, 0.02 + (D - 0.14) / 2); g.add(trayBack);

  const legGeo = new THREE.CylinderGeometry(0.016, 0.016, H - 0.03, 10);
  const glideGeo = new THREE.CylinderGeometry(0.019, 0.02, 0.016, 10);
  const legX = W / 2 - 0.08, legZ = D / 2 - 0.07;
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const leg = new THREE.Mesh(legGeo, steelMat);
      leg.position.set(sx * legX, (H - 0.03) / 2, sz * legZ); leg.castShadow = true; g.add(leg);
      const glide = new THREE.Mesh(glideGeo, pbr({ color: '#1f1e1c', roughness: 0.9 }));
      glide.position.set(sx * legX, 0.008, sz * legZ); g.add(glide);
    }
    const sideBar = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.011, legZ * 2, 8), steelMat);
    sideBar.rotation.x = Math.PI / 2; sideBar.position.set(sx * legX, 0.19, 0); g.add(sideBar);
  }
  const rearBar = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, legX * 2, 8), steelMat);
  rearBar.rotation.z = Math.PI / 2; rearBar.position.set(0, 0.25, legZ); g.add(rearBar);

  if (props || r() < 0.58) {
    const px = (r() - 0.5) * 0.46, pz = (r() - 0.5) * 0.1;
    const cols = ['#38424d', '#545f4e', '#6f4e3c', '#3c3a36', '#7d7362'];
    const nb = new THREE.Mesh(new THREE.BoxGeometry(0.21, 0.018, 0.27), pbr({ color: cols[Math.floor(r() * cols.length)], roughness: 0.85 }));
    nb.position.set(px, H + 0.009, pz); nb.rotation.y = (r() - 0.5) * 0.26;
    nb.castShadow = nb.receiveShadow = true; g.add(nb);
    if (r() < 0.72) {
      const pGrp = new THREE.Group();
      const body = new THREE.Mesh(new THREE.CylinderGeometry(0.0045, 0.0045, 0.175, 6), pbr({ color: '#3b4a42', roughness: 0.55 }));
      body.rotation.z = Math.PI / 2;
      const tip = new THREE.Mesh(new THREE.ConeGeometry(0.0045, 0.022, 6), pbr({ color: '#d4b894', roughness: 0.75 }));
      tip.rotation.z = -Math.PI / 2; tip.position.x = 0.098;
      const fer = new THREE.Mesh(new THREE.CylinderGeometry(0.0047, 0.0047, 0.014, 8), brassMat);
      fer.rotation.z = Math.PI / 2; fer.position.x = -0.094;
      pGrp.add(body, tip, fer);
      pGrp.position.set(px + 0.16, H + 0.005, pz + 0.02); pGrp.rotation.y = 0.3 + r() * 0.8;
      g.add(pGrp);
    }
  }

  const chair = new THREE.Group();
  chair.position.set((r() - 0.5) * 0.16, 0, -0.46 - r() * 0.14);
  chair.rotation.y = (r() - 0.5) * 0.16;
  const seat = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.022, 0.40), plyMat);
  seat.position.y = 0.45; seat.castShadow = seat.receiveShadow = true; chair.add(seat);
  const back = new THREE.Mesh(new THREE.BoxGeometry(0.40, 0.24, 0.02), plyMat);
  back.position.set(0, 0.72, -0.19); back.rotation.x = -0.1; back.castShadow = back.receiveShadow = true; chair.add(back);
  const cLegGeo = new THREE.CylinderGeometry(0.012, 0.012, 0.45, 8);
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const l = new THREE.Mesh(cLegGeo, steelMat); l.position.set(sx * 0.17, 0.225, sz * 0.16); l.castShadow = true; chair.add(l);
    }
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.011, 0.34, 8), steelMat);
    post.position.set(sx * 0.15, 0.61, -0.18); post.rotation.x = -0.1; chair.add(post);
  }
  g.add(chair);
  return g;
}

// ---------- Main World Builder ----------
export function buildWorld(def, bestDist = 0) {
  const rng = rngFor(def.id === 'free' ? ((Date.now() & 0xffff) | 1) : 2048 + def.id.length * 131);
  const group = new THREE.Group();
  const W = {
    def, group, rng,
    boxes: [], cyls: [], spheres: [], fans: [], thermalFx: [], dustFx: [],
    world: { wind: def.wind.slice(), gust: def.gust, thermals: [] },
    genZ: 0, clouds: [], chunkMeshes: [],
    targetZone: null, bestDist, draftsEntered: new Set(),
  };
  W.air = makeAir(W.world);

  // Add true atmospheric sky dome to every space (even indoor rooms benefit when looking out windows!)
  const sk = def.sky;
  group.add(createSkyDome({
    zenith: sk.top, mid: sk.mid || sk.bottom, horizon: sk.bottom,
    sunDir: sk.sun, sunCol: sk.sunCol || '#fff2d8',
    sunSize: def.id === 'park' ? 0.032 : 0.016,
  }));

  const addMesh = (m, shadow = true, recv = true) => { m.castShadow = shadow; m.receiveShadow = recv; group.add(m); return m; };
  const addBox = (x, y, z, w, h, d, mat, o = {}) => {
    const geo = o.cell ? boxGeoUV(w, h, d, o.cell) : new THREE.BoxGeometry(w, h, d);
    const m = new THREE.Mesh(geo, mat);
    m.position.set(x, y, z);
    addMesh(m, o.shadow !== false, o.recv !== false);
    if (o.solid !== false) {
      W.boxes.push({
        minX: x - w / 2, maxX: x + w / 2, minY: y - h / 2, maxY: y + h / 2, minZ: z - d / 2, maxZ: z + d / 2,
        landable: !!o.landable, nocc: !!o.nocc, tag: o.tag || '', chunk: o.chunk, mesh: m,
      });
    }
    return m;
  };
  const addCyl = (x, z, r, y0, y1, mat, o = {}) => {
    const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r * (o.taper || 1), y1 - y0, 14), mat);
    m.position.set(x, (y0 + y1) / 2, z);
    addMesh(m, o.shadow !== false, true);
    if (o.solid !== false) W.cyls.push({ x, z, r, y0, y1, chunk: o.chunk, mesh: m });
    return m;
  };
  const addSphereCol = (x, y, z, r, mesh, o = {}) => {
    const s = { x, y, z, r, mesh, kind: o.kind || 'hit', chunk: o.chunk, upd: o.upd };
    W.spheres.push(s); return s;
  };

  const addTree = (x, z, h = 7, o = {}) => {
    const style = o.cypress ? 'pine' : (o.autumn ? 'autumn' : 'oak');
    const t = createRealisticTree({ height: h, style, seed: Math.floor(rng() * 10000) });
    t.group.position.set(x, 0, z);
    group.add(t.group);
    if (o.chunk != null) W.chunkMeshes.push({ m: t.group, chunk: o.chunk });
    W.cyls.push({ x, z, r: 0.22 * (h / 7), y0: 0, y1: h * 0.48, chunk: o.chunk });
    addSphereCol(x, t.crownY, z, t.crownR, null, { kind: 'snag', chunk: o.chunk });
  };

  const addThermal = (x, z, r, s, y0, y1, chunk, label = 'draft') => {
    const th = { x, z, r, s, y0, y1, chunk, id: `${x.toFixed(0)}_${z.toFixed(0)}`, label };
    W.world.thermals.push(th);
    const isIn = ['hall', 'lab', 'library', 'studio', 'conservatory', 'auditorium', 'gym', 'station', 'corridor', 'canteen', 'music'].includes(def.id);
    const n = isIn ? 26 : 40;
    const pos = new Float32Array(n * 3), seed = [];
    for (let i = 0; i < n; i++) seed.push({ a: Math.random() * Math.PI * 2, rr: Math.sqrt(Math.random()) * 0.85, p: Math.random() });
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const pts = new THREE.Points(g, new THREE.PointsMaterial({
      map: getDustTex(),
      color: def.id === 'park' ? 0xffe6c7 : 0xf7f4ed,
      size: def.id === 'lab' ? 0.08 : (isIn ? 0.095 : 0.34),
      transparent: true, opacity: 0.36, depthWrite: false, sizeAttenuation: true,
    }));
    pts.frustumCulled = false; group.add(pts);
    W.thermalFx.push({ th, pts, seed, chunk });
    return th;
  };

  // Floor distance mark oriented RIGHT-SIDE UP from player launch view (+Z forward)
  const addDistMark = (z, y, label, width = 3.0, chunk = null, dark = false) => {
    const m = new THREE.Mesh(
      new THREE.PlaneGeometry(width, width * 0.5),
      new THREE.MeshBasicMaterial({ map: getFloorMarkTex(label, dark), transparent: true, opacity: 0.85, depthWrite: false })
    );
    m.rotation.x = -Math.PI / 2;
    m.rotation.z = Math.PI;
    m.position.set(0, y + 0.012, z);
    group.add(m);
    if (chunk != null) W.chunkMeshes.push({ m, chunk });
  };

  const addBestPin = (dist, y = 0) => {
    const isIn = ['hall', 'lab', 'library', 'studio', 'conservatory', 'auditorium', 'gym', 'station', 'corridor', 'canteen', 'music'].includes(def.id);
    if (!dist || dist < 3 || (isIn && dist > def.goal + 8)) return;
    const pin = new THREE.Group();
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 1.32, 8), pbr({ color: '#b59258', metalness: 0.88, roughness: 0.28 }));
    pole.position.y = 0.66; pole.castShadow = true;
    const flag = new THREE.Mesh(new THREE.PlaneGeometry(0.46, 0.16), pbr({ color: '#f3efe6', roughness: 0.85, side: THREE.DoubleSide }));
    flag.position.set(0.24, 1.22, 0);
    pin.add(pole, flag);
    pin.position.set(isIn ? -1.45 : 3.2, y, def.start.z + dist);
    group.add(pin);
  };

  const ground = (w, d, cx, cz, map, y = -0.02, col = 0xffffff, rough = 0.94) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), pbr({ map, color: col, roughness: rough }));
    m.rotation.x = -Math.PI / 2; m.position.set(cx, y, cz); m.receiveShadow = true; group.add(m); return m;
  };

  const ctx = { addBox, addCyl, addTree, addThermal, addSphereCol, addDistMark, ground, rng, addMesh, addBestPin };
  if (def.id === 'hall') buildHall(W, ctx);
  else if (def.id === 'lab') buildLab(W, ctx);
  else if (def.id === 'library') buildLibrary(W, ctx);
  else if (def.id === 'studio') buildArtStudio(W, ctx);
  else if (def.id === 'conservatory') buildConservatory(W, ctx);
  else if (def.id === 'auditorium') buildAuditorium(W, ctx);
  else if (def.id === 'gym') buildGym(W, ctx);
  else if (def.id === 'station') buildStation(W, ctx);
  else if (def.id === 'corridor') buildCorridor(W, ctx);
  else if (def.id === 'canteen') buildCanteen(W, ctx);
  else if (def.id === 'music') buildMusicRoom(W, ctx);
  else if (def.id === 'terrace') buildTerrace(W, ctx);
  else if (def.id === 'yard') buildYard(W, ctx);
  else if (def.id === 'city') buildCity(W, ctx);
  else { buildParkBase(W, def, ctx); W.extend(def.free ? 290 : def.goal + 180); }

  // Realistic layered cumulus clouds
  if (def.clouds) {
    const m = new THREE.SpriteMaterial({
      map: getCloudTex(), transparent: true,
      opacity: def.id === 'park' ? 0.52 : 0.66,
      depthWrite: false, fog: false,
      color: def.id === 'park' ? 0xf6cfb2 : 0xf6f4ef,
    });
    for (let i = 0; i < 38; i++) {
      const s = new THREE.Sprite(m);
      const k = 62 + rng() * 98;
      s.scale.set(k * 2.4, k * 0.72, 1);
      s.position.set((rng() - 0.5) * 620, 88 + rng() * 95, rng() * 820 - 160);
      group.add(s); W.clouds.push(s);
    }
  }

  W.update = (dt, t, focusZ) => {
    for (const f of W.fans) { f.ang = t * 4.0; f.mesh.rotation.y = f.ang; }
    for (const s of W.spheres) if (s.upd) s.upd(t);
    for (const fx of W.thermalFx) {
      const { th, pts, seed } = fx;
      const p = pts.geometry.attributes.position;
      const H = Math.min(th.y1, th.y0 + (['hall', 'lab', 'library', 'studio', 'conservatory'].includes(def.id) ? 4.2 : 26));
      for (let i = 0; i < seed.length; i++) {
        const sd = seed[i], ph = (t * 0.24 + sd.p) % 1, a = sd.a + t * 0.55;
        p.setXYZ(i, th.x + Math.cos(a) * th.r * sd.rr * 0.85, th.y0 + ph * (H - th.y0), th.z + Math.sin(a) * th.r * sd.rr * 0.85);
      }
      p.needsUpdate = true;
    }
    for (const dm of W.dustFx) {
      const p = dm.pts.geometry.attributes.position;
      for (let i = 0; i < dm.seed.length; i++) {
        const sd = dm.seed[i];
        p.setXYZ(i, sd.x + Math.sin(t * 0.24 + sd.ph) * 0.2, sd.y + Math.sin(t * 0.18 + sd.ph * 1.6) * 0.14, sd.z + Math.cos(t * 0.2 + sd.ph) * 0.16);
      }
      p.needsUpdate = true;
    }
    for (const c of W.clouds) if (c.position.z < focusZ - 240) c.position.z += 820;
    if (def.free) { if (focusZ + 230 > W.genZ) W.extend(focusZ + 350); W.cull(focusZ - 150); }
  };

  const PR = 0.16;
  W.collide = (S) => {
    const { x, y, z } = S;
    if (y < PR * 0.55) return W.groundKind(x, z);
    for (const b of W.boxes) {
      if (z < b.minZ - PR || z > b.maxZ + PR || y < b.minY - PR || y > b.maxY + PR || x < b.minX - PR || x > b.maxX + PR) continue;
      if (b.landable && y > b.maxY - 0.26 && S.vy <= 0.8) return 'land';
      return (y > b.maxY - 0.28 && S.vy <= 0.45) ? 'land' : 'crash';
    }
    for (const c of W.cyls) {
      if (y < c.y0 || y > c.y1) continue;
      const dx = x - c.x, dz = z - c.z;
      if (dx * dx + dz * dz < (c.r + PR) * (c.r + PR)) return 'crash';
    }
    for (const s of W.spheres) {
      const dx = x - s.x, dy = y - s.y, dz = z - s.z, rr = s.r + PR;
      if (dx * dx + dy * dy + dz * dz < rr * rr) return s.kind;
    }
    for (const f of W.fans) {
      if (Math.abs(y - f.y) > 0.2 || Math.abs(z - f.z) > f.r + 0.3 || Math.abs(x - f.x) > f.r + 0.3) continue;
      const dx = x - f.x, dz = z - f.z, d = Math.hypot(dx, dz);
      if (d < 0.28) return 'crash';
      if (d > f.r) continue;
      for (let k = 0; k < 3; k++) {
        const a = f.ang + k * 2.0944, bx = Math.sin(a), bz = Math.cos(a);
        const along = dx * bx + dz * bz, perp = Math.abs(dx * bz - dz * bx);
        if (along > 0 && perp < 0.19 + PR * 0.5) return 'crash';
      }
    }
    return null;
  };
  W.groundKind = (x, z) => (W.lake && Math.hypot(x - W.lake.x, z - W.lake.z) < W.lake.r ? 'splash' : 'land');
  W.inTargetZone = (x, z) => W.targetZone && Math.hypot(x - W.targetZone.x, z - W.targetZone.z) <= W.targetZone.r;

  W.cull = (zMin) => {
    const keep = (a, fn) => { for (let i = a.length - 1; i >= 0; i--) if (a[i].chunk != null && a[i].chunk < zMin) { fn && fn(a[i]); a.splice(i, 1); } };
    const rm = (m) => { if (m.mesh) { group.remove(m.mesh); m.mesh.geometry?.dispose(); } };
    keep(W.boxes, rm); keep(W.cyls, rm); keep(W.spheres, rm);
    for (let i = W.thermalFx.length - 1; i >= 0; i--) if (W.thermalFx[i].chunk < zMin) { group.remove(W.thermalFx[i].pts); W.thermalFx[i].pts.geometry.dispose(); W.thermalFx.splice(i, 1); }
    for (let i = W.world.thermals.length - 1; i >= 0; i--) if (W.world.thermals[i].chunk < zMin) W.world.thermals.splice(i, 1);
    for (let i = W.chunkMeshes.length - 1; i >= 0; i--) if (W.chunkMeshes[i].chunk < zMin) { group.remove(W.chunkMeshes[i].m); W.chunkMeshes.splice(i, 1); }
  };
  W.dispose = () => { group.traverse((o) => { o.geometry?.dispose?.(); }); };
  return W;
}

// ================= 01. The Classroom =================
function buildHall(W, { addBox, addCyl, addThermal, addDistMark, ground, rng, addTree, addBestPin }) {
  const parquet = getParquetSet([5, 13]);
  const plaster = getPlasterSet('#e9e4da', [4, 2]);
  const oak = getOakSet([1, 1]);
  const walnut = getWalnutSet([1, 1]);

  const floorMat = pbr({ map: parquet.map, bumpMap: parquet.bumpMap, bumpScale: 0.008, roughnessMap: parquet.roughnessMap, roughness: 0.56, envMapIntensity: 0.9 });
  const wallMat = pbr({ map: plaster.map, bumpMap: plaster.bumpMap, bumpScale: 0.006, roughness: 0.92 });
  const wainscotMat = pbr({ map: walnut.map, bumpMap: walnut.bumpMap, bumpScale: 0.006, roughness: 0.62 });
  const oakMat = pbr({ map: oak.map, bumpMap: oak.bumpMap, bumpScale: 0.006, roughnessMap: oak.roughnessMap, roughness: 0.52, envMapIntensity: 1.0 });
  const steelMat = pbr({ color: '#2e3032', metalness: 0.78, roughness: 0.34, envMapIntensity: 1.2 });
  const brassMat = pbr({ color: '#b89658', metalness: 0.88, roughness: 0.28, envMapIntensity: 1.3 });
  const plyMat = pbr({ color: '#a8845d', map: oak.map, roughness: 0.58 });
  const mullionMat = pbr({ color: '#2b2c2d', metalness: 0.65, roughness: 0.38 });

  const L0 = -3.8, L1 = 27.2, wx = 5.9, H = 4.35;

  const floor = new THREE.Mesh(new THREE.PlaneGeometry(wx * 2, L1 - L0), floorMat);
  floor.rotation.x = -Math.PI / 2; floor.position.set(0, 0, (L0 + L1) / 2); floor.receiveShadow = true; W.group.add(floor);

  // Ceiling with receiveShadow = false so there are ZERO diagonal shadow-acne facets
  const ceil = new THREE.Mesh(new THREE.PlaneGeometry(wx * 2, L1 - L0), pbr({ color: '#efeae2', roughness: 0.96 }));
  ceil.rotation.x = Math.PI / 2; ceil.position.set(0, H, (L0 + L1) / 2); ceil.receiveShadow = false; W.group.add(ceil);
  for (let z = L0 + 1.4; z < L1 - 1; z += 1.9) {
    addBox(0, H - 0.06, z, wx * 2 - 0.2, 0.11, 0.09, wainscotMat, { solid: false, shadow: true, recv: false });
  }

  const wOpt = { solid: true, nocc: true, shadow: false };
  // Left wall: solid plaster with walnut dado & slate chalkboard (Wait: camera looks toward +Z, so +X is LEFT on screen!)
  addBox(wx + 0.15, H / 2, (L0 + L1) / 2, 0.3, H, L1 - L0, wallMat, wOpt);
  addBox(wx - 0.02, 0.48, (L0 + L1) / 2, 0.04, 0.96, L1 - L0, wainscotMat, { solid: false });
  addBox(wx - 0.03, 0.97, (L0 + L1) / 2, 0.07, 0.05, L1 - L0, wainscotMat, { solid: false });

  addBox(0, H / 2, L0 - 0.15, wx * 2 + 0.6, H, 0.3, wallMat, wOpt);
  addBox(0, 0.48, L0 + 0.02, wx * 2, 0.96, 0.04, wainscotMat, { solid: false });

  // Right wall (-X): continuous tall architectural mullioned windows
  const rwX = -wx - 0.15;
  addBox(rwX, 0.42, (L0 + L1) / 2, 0.32, 0.84, L1 - L0, wallMat, wOpt);
  addBox(rwX, H - 0.26, (L0 + L1) / 2, 0.32, 0.52, L1 - L0, wallMat, wOpt);
  addBox(-wx + 0.05, 0.85, (L0 + L1) / 2, 0.42, 0.045, L1 - L0, oakMat, { solid: false });

  const sunbeamMat = new THREE.MeshBasicMaterial({
    map: getSunbeamTex(), color: 0xfff0d2, transparent: true, opacity: 0.44,
    side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending,
  });
  for (let z = L0 + 0.6; z <= L1 - 0.4; z += 4.2) {
    addBox(rwX, H / 2, z, 0.4, H, 0.55, wallMat, wOpt);
    if (z + 2.1 < L1) {
      const mz = z + 2.1;
      addBox(-wx, 2.45, mz, 0.05, 3.22, 0.05, mullionMat, { solid: false });
      addBox(-wx, 2.68, mz, 0.05, 0.04, 3.65, mullionMat, { solid: false });
      const beam = new THREE.Mesh(new THREE.PlaneGeometry(3.1, 7.2), sunbeamMat);
      beam.position.set(-wx + 2.5, 2.0, mz + 0.4);
      beam.rotation.set(0.16, 0.18, -0.78);
      W.group.add(beam);
    }
  }
  const glassWall = new THREE.Mesh(new THREE.PlaneGeometry(L1 - L0, 3.2), new THREE.MeshPhysicalMaterial({ color: 0xeef5fa, roughness: 0.08, transparent: true, opacity: 0.12, depthWrite: false }));
  glassWall.rotation.y = Math.PI / 2; glassWall.position.set(-wx - 0.05, 2.44, (L0 + L1) / 2); W.group.add(glassWall);

  // Front wall with open terrace window
  const fz = L1 + 0.15;
  addBox(0, 0.35, fz, wx * 2, 0.7, 0.32, wallMat, wOpt);
  addBox(0, 3.92, fz, wx * 2, 0.85, 0.32, wallMat, wOpt);
  addBox(-4.15, 2.1, fz, 3.5, 2.8, 0.32, wallMat, wOpt);
  addBox(4.15, 2.1, fz, 3.5, 2.8, 0.32, wallMat, wOpt);
  addBox(0, 0.72, L1, 4.92, 0.08, 0.38, oakMat, { solid: false });
  addBox(0, 3.49, L1, 4.96, 0.08, 0.36, mullionMat, { solid: false });
  addBox(-2.44, 2.1, L1, 0.09, 2.82, 0.36, mullionMat, { solid: false });
  addBox(2.44, 2.1, L1, 0.09, 2.82, 0.36, mullionMat, { solid: false });

  // Slate Chalkboard
  const cbGroup = new THREE.Group();
  cbGroup.add(new THREE.Mesh(new THREE.BoxGeometry(0.04, 1.55, 5.4), pbr({ map: getChalkboardTex(), roughness: 0.88 })));
  const fTop = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.06, 5.56), wainscotMat); fTop.position.y = 0.8; cbGroup.add(fTop);
  const fBot = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.05, 5.56), wainscotMat); fBot.position.set(-0.03, -0.8, 0); cbGroup.add(fBot);
  const fL = new THREE.Mesh(new THREE.BoxGeometry(0.08, 1.66, 0.06), wainscotMat); fL.position.z = -2.75; cbGroup.add(fL);
  const fR = new THREE.Mesh(new THREE.BoxGeometry(0.08, 1.66, 0.06), wainscotMat); fR.position.z = 2.75; cbGroup.add(fR);
  const chalkMat = pbr({ color: '#f2f0e8', roughness: 0.96 });
  for (let i = 0; i < 3; i++) {
    const ch = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.08, 6), chalkMat);
    ch.rotation.x = Math.PI / 2; ch.position.set(-0.06, -0.768, -0.8 + i * 0.14); cbGroup.add(ch);
  }
  cbGroup.position.set(wx - 0.04, 2.02, 10.6); W.group.add(cbGroup);

  // Brass wall clock
  const clockGrp = new THREE.Group();
  clockGrp.add(new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.022, 12, 36), brassMat));
  const dial = new THREE.Mesh(new THREE.CircleGeometry(0.27, 36), pbr({ map: getClockFaceTex(), roughness: 0.45 })); dial.position.z = 0.006; clockGrp.add(dial);
  const hHand = new THREE.Mesh(new THREE.BoxGeometry(0.014, 0.14, 0.006), pbr({ color: '#1d1c1a' })); hHand.position.set(-0.03, 0.05, 0.014); hHand.rotation.z = 0.65; clockGrp.add(hHand);
  const mHand = new THREE.Mesh(new THREE.BoxGeometry(0.009, 0.21, 0.006), pbr({ color: '#1d1c1a' })); mHand.position.set(0.06, 0.05, 0.018); mHand.rotation.z = -1.05; clockGrp.add(mHand);
  clockGrp.rotation.y = -Math.PI / 2; clockGrp.position.set(wx - 0.04, 3.15, 19.2); W.group.add(clockGrp);

  // Classic muted grey-green steel Godrej-style school almirah (cupboard) & notice board
  const almirahMat = pbr({ color: '#6d7873', metalness: 0.55, roughness: 0.45 });
  addBox(wx - 0.34, 1.05, 22.8, 0.56, 2.1, 1.25, almirahMat, { solid: true });
  addBox(wx - 0.63, 1.05, 22.8, 0.02, 2.0, 0.02, steelMat, { solid: false });
  addBox(wx - 0.635, 1.05, 22.72, 0.03, 0.14, 0.025, brassMat, { solid: false });
  addBox(wx - 0.635, 1.05, 22.88, 0.03, 0.14, 0.025, brassMat, { solid: false });
  // Pinned cork class timetable & house chart board on wall
  addBox(wx - 0.05, 1.85, 16.0, 0.04, 1.1, 1.75, pbr({ color: '#9c7d58', roughness: 0.94 }), { solid: false });
  for (const [ny, nz] of [[2.0, 15.6], [1.95, 16.15], [1.62, 15.88]]) {
    addBox(wx - 0.075, ny, nz, 0.015, 0.36, 0.28, pbr({ color: '#f3efe6', roughness: 0.9 }), { solid: false });
  }
  // Classic wall switchboard plate near back corner
  addBox(wx - 0.03, 1.32, 3.2, 0.02, 0.22, 0.16, pbr({ color: '#e6e2d8', roughness: 0.4 }), { solid: false });

  let seed = 100;
  for (const rz of [3.6, 6.8, 10.0, 13.2, 16.4, 19.6, 22.8]) {
    for (const cx of [-4.05, -2.55, 2.55, 4.05]) {
      const d = createDeskAssembly({ oakMat, steelMat, plyMat, brassMat, seed: seed++ });
      d.position.set(cx, 0, rz); W.group.add(d);
      W.boxes.push({ minX: cx - 0.62, maxX: cx + 0.62, minY: 0, maxY: 0.74, minZ: rz - 0.29, maxZ: rz + 0.29, landable: true });
    }
  }
  const launchDesk = createDeskAssembly({ oakMat, steelMat, plyMat, brassMat, seed: 999, props: true });
  launchDesk.position.set(0, 0, 1.55); W.group.add(launchDesk);
  W.boxes.push({ minX: -0.62, maxX: 0.62, minY: 0, maxY: 0.74, minZ: 1.26, maxZ: 1.84, landable: true, nocc: true });

  for (const [px, pz, sc, sd] of [[-4.9, 2.2, 1.05, 11], [-4.9, 14.8, 1.15, 23], [4.95, 25.4, 1.0, 31]]) {
    const plant = createPottedPlant(sc, sd); plant.position.set(px, 0, pz); W.group.add(plant);
  }

  const lightDiff = new THREE.MeshBasicMaterial({ color: 0xfff4df });
  for (const lx of [-2.8, 2.8]) for (const lz of [6.5, 15.0, 22.8]) {
    addBox(lx, 3.65, lz, 0.09, 0.06, 2.6, steelMat, { solid: false, shadow: false });
    addBox(lx, 3.615, lz, 0.065, 0.012, 2.52, lightDiff, { solid: false, shadow: false });
    addCyl(lx, lz - 1.0, 0.008, 3.68, H, steelMat, { solid: false, shadow: false });
    addCyl(lx, lz + 1.0, 0.008, 3.68, H, steelMat, { solid: false, shadow: false });
  }

  // Ceiling fans mounted cleanly with ample clearance below beams
  for (const fz2 of [11.2, 20.4]) {
    const fg = new THREE.Group(); fg.position.set(0, 3.38, fz2); W.group.add(fg);
    const canopy = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.14, 0.08, 18), steelMat); canopy.position.y = 0.88; fg.add(canopy);
    const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.9, 10), steelMat); rod.position.y = 0.45; fg.add(rod);
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.14, 24), steelMat); hub.castShadow = true; fg.add(hub);
    const trim = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.012, 8, 24), brassMat); trim.rotation.x = Math.PI / 2; trim.position.y = -0.06; fg.add(trim);
    const rot = new THREE.Group(); fg.add(rot);
    for (let k = 0; k < 3; k++) {
      const blade = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.022, 1.18), wainscotMat);
      blade.position.set(0, 0, 0.72); blade.rotation.z = 0.12; blade.castShadow = true;
      const arm = new THREE.Group(); arm.rotation.y = k * 2.0944; arm.add(blade); rot.add(arm);
    }
    W.fans.push({ x: 0, y: 3.38, z: fz2, r: 1.32, ang: 0, mesh: rot });
  }

  for (const rz of [7.2, 17.8]) {
    const radGrp = new THREE.Group();
    for (let i = 0; i < 12; i++) {
      const fin = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.62, 0.055), pbr({ color: '#ddd6ca', roughness: 0.45, metalness: 0.25 }));
      fin.position.set(0, 0.38, -0.66 + i * 0.12); radGrp.add(fin);
    }
    radGrp.position.set(-wx + 0.16, 0, rz); W.group.add(radGrp);
    addThermal(-wx + 1.15, rz, 1.7, 2.75, 0.6, 3.8, null, 'radiator');
  }

  const dn = 140, dPos = new Float32Array(dn * 3), dSeed = [];
  for (let i = 0; i < dn; i++) {
    const s = { x: (rng() - 0.5) * 10, y: 0.5 + rng() * 3.4, z: rng() * 26, ph: rng() * 6.28 };
    dSeed.push(s); dPos[i * 3] = s.x; dPos[i * 3 + 1] = s.y; dPos[i * 3 + 2] = s.z;
  }
  const dGeo = new THREE.BufferGeometry(); dGeo.setAttribute('position', new THREE.BufferAttribute(dPos, 3));
  const dPts = new THREE.Points(dGeo, new THREE.PointsMaterial({ map: getDustTex(), color: 0xfff5e0, size: 0.06, transparent: true, opacity: 0.52, depthWrite: false }));
  W.group.add(dPts); W.dustFx.push({ pts: dPts, seed: dSeed });

  for (const dist of [5, 10, 15, 20, 24]) addDistMark(W.def.start.z + dist, 0.002, `${dist}m`, 2.6);

  const tz = W.def.start.z + W.def.goal;
  const targetMesh = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 3.4), new THREE.MeshBasicMaterial({ map: getLandingMatTex('TARGET ZONE'), transparent: true, opacity: 0.72, depthWrite: false }));
  targetMesh.rotation.x = -Math.PI / 2; targetMesh.rotation.z = Math.PI; targetMesh.position.set(0, 0.008, tz); W.group.add(targetMesh);
  W.targetZone = { x: 0, z: tz, r: 1.75 };

  addBestPin(W.bestDist, 0);

  // Exterior courtyard lawn, realistic botanical trees & distant rolling hills
  ground(500, 700, -18, 180, getGrassSet([55, 75], '#657a52').map, -0.05);
  addHorizonHills(W.group, { centerZ: 120, radius: 220, height: 28, color: '#83917e', seed: 11 });
  for (let i = 0; i < 16; i++) addTree(-10 - rng() * 24, -4 + rng() * 44, 7 + rng() * 4.5, { cypress: i % 3 === 0 });
  for (let i = 0; i < 12; i++) addTree((rng() - 0.5) * 60, 38 + rng() * 80, 7 + rng() * 5, { cypress: i % 2 === 0 });
  W.groundKind = () => 'land';
}

// ================= 02. The Science Lab (NEW!) =================
function buildLab(W, { addBox, addCyl, addThermal, addDistMark, ground, rng, addTree, addBestPin }) {
  const terrazzo = getTerrazzoSet([6, 16]);
  const plaster = getPlasterSet('#e4e5e2', [4, 2]);
  const oak = getOakSet([1, 1]);
  const floorMat = pbr({ map: terrazzo.map, color: '#b8b7b2', roughness: 0.44, envMapIntensity: 0.95 });
  const wallMat = pbr({ map: plaster.map, bumpMap: plaster.bumpMap, bumpScale: 0.005, roughness: 0.9 });
  const tileMat = pbr({ color: '#c8ccca', roughness: 0.32, envMapIntensity: 1.1 });
  const slateMat = pbr({ color: '#2b2d30', roughness: 0.42, envMapIntensity: 0.95 });
  const cabinetMat = pbr({ map: oak.map, roughness: 0.62 });
  const steelMat = pbr({ color: '#9fa4a8', metalness: 0.88, roughness: 0.24, envMapIntensity: 1.4 });
  const darkSteel = pbr({ color: '#2a2d30', metalness: 0.78, roughness: 0.36 });
  const brassMat = pbr({ color: '#b89452', metalness: 0.9, roughness: 0.25 });

  // Translucent physical glass for lab apparatus
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: '#eef6f8', roughness: 0.06, metalness: 0.05, transparent: true, opacity: 0.36,
    clearcoat: 1.0, clearcoatRoughness: 0.05, envMapIntensity: 1.6, depthWrite: false,
  });
  const liqColors = ['#4d7c7a', '#9c6e44', '#6d7f55', '#526882', '#a89358'];

  const L0 = -3.8, L1 = 29.0, wx = 6.2, H = 4.4;
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(wx * 2, L1 - L0), floorMat);
  floor.rotation.x = -Math.PI / 2; floor.position.set(0, 0, (L0 + L1) / 2); floor.receiveShadow = true; W.group.add(floor);
  const ceil = new THREE.Mesh(new THREE.PlaneGeometry(wx * 2, L1 - L0), pbr({ color: '#eceee9', roughness: 0.94 }));
  ceil.rotation.x = Math.PI / 2; ceil.position.set(0, H, (L0 + L1) / 2); ceil.receiveShadow = false; W.group.add(ceil);

  // Subtle exposed ducting pipes across ceiling
  for (let z = 4; z < L1 - 2; z += 5.5) {
    addBox(0, H - 0.14, z, wx * 2 - 0.4, 0.12, 0.18, steelMat, { solid: false, shadow: false, recv: false });
  }

  const wOpt = { solid: true, nocc: true, shadow: false };
  // Side wall (+X) with ceramic tile wainscot & Periodic Table
  addBox(wx + 0.15, H / 2, (L0 + L1) / 2, 0.3, H, L1 - L0, wallMat, wOpt);
  addBox(wx - 0.02, 0.65, (L0 + L1) / 2, 0.04, 1.3, L1 - L0, tileMat, { solid: false });
  addBox(wx - 0.075, 2.25, 11.4, 0.04, 1.9, 3.6, pbr({ map: getPeriodicTableTex(), roughness: 0.55 }), { solid: false });
  addBox(wx - 0.04, 2.25, 11.4, 0.04, 2.04, 3.78, cabinetMat, { solid: false });
  // Lab fume hood further forward on right side
  addBox(wx - 0.55, 1.25, 20.5, 1.0, 2.5, 3.0, pbr({ color: '#d6d9d6', roughness: 0.6 }), { solid: true, nocc: true });
  addBox(wx - 1.02, 1.48, 20.5, 0.03, 0.92, 2.55, glassMat, { solid: false });

  // Back wall
  addBox(0, H / 2, L0 - 0.15, wx * 2 + 0.6, H, 0.3, wallMat, wOpt);

  // Tall daylight laboratory windows along (-X) wall
  const rwX = -wx - 0.15;
  addBox(rwX, 0.5, (L0 + L1) / 2, 0.32, 1.0, L1 - L0, wallMat, wOpt);
  addBox(rwX, H - 0.25, (L0 + L1) / 2, 0.32, 0.5, L1 - L0, wallMat, wOpt);
  for (let z = L0 + 0.6; z <= L1 - 0.4; z += 4.6) {
    addBox(rwX, H / 2, z, 0.4, H, 0.52, wallMat, wOpt);
    if (z + 2.3 < L1) {
      addBox(-wx, 2.55, z + 2.3, 0.05, 3.1, 0.05, darkSteel, { solid: false });
      addBox(-wx, 2.65, z + 2.3, 0.05, 0.04, 4.1, darkSteel, { solid: false });
    }
  }

  // Front wall with open terrace frame
  const fz = L1 + 0.15;
  addBox(0, 0.35, fz, wx * 2, 0.7, 0.32, wallMat, wOpt);
  addBox(0, 3.92, fz, wx * 2, 0.85, 0.32, wallMat, wOpt);
  addBox(-4.35, 2.1, fz, 3.7, 2.8, 0.32, wallMat, wOpt);
  addBox(4.35, 2.1, fz, 3.7, 2.8, 0.32, wallMat, wOpt);
  addBox(0, 0.72, L1, 5.1, 0.08, 0.38, darkSteel, { solid: false });
  addBox(0, 3.49, L1, 5.14, 0.08, 0.36, darkSteel, { solid: false });

  // Helper: populate a dark slate lab island with realistic glassware!
  const addLabBench = (x, z, bSeed) => {
    const r = rngFor(bSeed);
    const g = new THREE.Group();
    const BW = 2.6, BD = 1.0, BH = 0.88;
    // Oak base cabinet + slate countertop
    const base = new THREE.Mesh(new THREE.BoxGeometry(BW - 0.12, BH - 0.06, BD - 0.12), cabinetMat);
    base.position.y = (BH - 0.06) / 2; base.castShadow = base.receiveShadow = true; g.add(base);
    const top = new THREE.Mesh(new THREE.BoxGeometry(BW, 0.055, BD), slateMat);
    top.position.y = BH - 0.028; top.castShadow = top.receiveShadow = true; g.add(top);

    // Chrome gooseneck faucet
    const fCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, BH, 0.08),
      new THREE.Vector3(0, BH + 0.32, 0.08),
      new THREE.Vector3(0, BH + 0.36, -0.06),
      new THREE.Vector3(0, BH + 0.25, -0.14),
    ]);
    const faucet = new THREE.Mesh(new THREE.TubeGeometry(fCurve, 18, 0.015, 8, false), steelMat);
    faucet.castShadow = true; g.add(faucet);

    // Beakers & Erlenmeyer flasks with muted real reagent liquids
    for (let i = 0; i < 3; i++) {
      const gx = -0.88 + i * 0.36 + (r() - 0.5) * 0.08;
      const gz = (r() - 0.5) * 0.35;
      const liqMat = pbr({ color: liqColors[Math.floor(r() * liqColors.length)], roughness: 0.14, transparent: true, opacity: 0.78 });
      if (i % 2 === 0) {
        // Beaker
        const bh = 0.18 + r() * 0.09, br = 0.062;
        const bk = new THREE.Mesh(new THREE.CylinderGeometry(br, br, bh, 18, 1, true), glassMat);
        bk.position.set(gx, BH + bh / 2, gz); g.add(bk);
        const rim = new THREE.Mesh(new THREE.TorusGeometry(br, 0.005, 6, 18), glassMat);
        rim.rotation.x = Math.PI / 2; rim.position.set(gx, BH + bh, gz); g.add(rim);
        const lh = bh * (0.35 + r() * 0.42);
        const liq = new THREE.Mesh(new THREE.CylinderGeometry(br * 0.92, br * 0.92, lh, 16), liqMat);
        liq.position.set(gx, BH + lh / 2 + 0.005, gz); g.add(liq);
      } else {
        // Erlenmeyer flask
        const cone = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.085, 0.18, 18), glassMat);
        cone.position.set(gx, BH + 0.09, gz); g.add(cone);
        const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.032, 0.1, 14), glassMat);
        neck.position.set(gx, BH + 0.22, gz); g.add(neck);
        const liq = new THREE.Mesh(new THREE.CylinderGeometry(0.056, 0.08, 0.08, 16), liqMat);
        liq.position.set(gx, BH + 0.042, gz); g.add(liq);
      }
    }

    // Wooden test-tube rack with 5 filled slender glass tubes
    const rack = new THREE.Group();
    const rBase = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.018, 0.09), cabinetMat); rBase.position.y = 0.009;
    const rTop = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.016, 0.09), cabinetMat); rTop.position.y = 0.11;
    rack.add(rBase, rTop);
    for (const sx of [-0.145, 0.145]) {
      const p = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.12, 0.075), cabinetMat); p.position.set(sx, 0.06, 0); rack.add(p);
    }
    for (let t = 0; t < 5; t++) {
      const tx = -0.1 + t * 0.05;
      const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.19, 10), glassMat);
      tube.position.set(tx, 0.105, 0); rack.add(tube);
      const lCol = liqColors[(t + Math.floor(r() * 4)) % liqColors.length];
      const lh = 0.05 + r() * 0.07;
      const tl = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, lh, 10), pbr({ color: lCol, roughness: 0.15, transparent: true, opacity: 0.85 }));
      tl.position.set(tx, 0.02 + lh / 2, 0); rack.add(tl);
    }
    rack.position.set(0.62, BH, 0.16); rack.rotation.y = (r() - 0.5) * 0.25; g.add(rack);

    // Brass retort stand + suspended flask + Bunsen burner with soft blue flame
    const standX = 0.92, standZ = -0.18;
    const sBase = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.02, 0.18), darkSteel); sBase.position.set(standX, BH + 0.01, standZ); g.add(sBase);
    const sRod = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.009, 0.62, 8), steelMat); sRod.position.set(standX - 0.08, BH + 0.32, standZ); g.add(sRod);
    const clampArm = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.012, 0.02), brassMat); clampArm.position.set(standX, BH + 0.34, standZ); g.add(clampArm);
    const roundFlask = new THREE.Mesh(new THREE.SphereGeometry(0.072, 16, 14), glassMat); roundFlask.position.set(standX + 0.02, BH + 0.34, standZ); g.add(roundFlask);
    const burner = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.016, 0.15, 10), brassMat); burner.position.set(standX + 0.02, BH + 0.09, standZ); g.add(burner);
    const flame = new THREE.Mesh(new THREE.ConeGeometry(0.02, 0.08, 10), new THREE.MeshBasicMaterial({ color: '#7db4e0', transparent: true, opacity: 0.72 }));
    flame.position.set(standX + 0.02, BH + 0.20, standZ); g.add(flame);

    g.position.set(x, 0, z);
    W.group.add(g);
    W.boxes.push({ minX: x - BW / 2, maxX: x + BW / 2, minY: 0, maxY: BH, minZ: z - BD / 2, maxZ: z + BD / 2, landable: true });

    // Wooden laboratory stools tucked neatly beside each bench
    const stoolMat = pbr({ map: oak.map, roughness: 0.68 });
    for (const sx of [-0.72, 0.72]) {
      const sz = z - 0.72;
      addCyl(x + sx, sz, 0.17, 0.56, 0.6, stoolMat, { solid: false });
      for (const lx of [-0.1, 0.1]) for (const lz of [-0.1, 0.1]) {
        addCyl(x + sx + lx, sz + lz, 0.018, 0, 0.56, darkSteel, { solid: false });
      }
    }

    // Every other burner generates a subtle warm rising heat draft!
    if (r() < 0.55) {
      addThermal(x + (x < 0 ? 1.4 : -1.4), z, 1.55, 2.7, BH + 0.2, 3.9, null, 'burner');
    }
  };

  let s = 300;
  for (const lz of [4.8, 10.2, 15.6, 21.0]) {
    addLabBench(-3.4, lz, s++);
    addLabBench(3.4, lz, s++);
  }

  // Suspended industrial laboratory pendant lamps
  for (const lx of [-2.4, 2.4]) for (const lz of [5.5, 12.8, 20.5]) {
    addCyl(lx, lz, 0.012, 3.35, H, darkSteel, { solid: false, shadow: false });
    const shade = new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.18, 20, 1, true), pbr({ color: '#3b3e42', metalness: 0.7, roughness: 0.35, side: THREE.DoubleSide }));
    shade.position.set(lx, 3.32, lz); W.group.add(shade);
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.08, 12, 10), new THREE.MeshBasicMaterial({ color: 0xfff5e4 }));
    bulb.position.set(lx, 3.24, lz); W.group.add(bulb);
  }

  // Overhead classic steel ceiling fans between lab pendants
  for (const fz2 of [9.0, 17.5]) {
    const fg = new THREE.Group(); fg.position.set(0, 3.62, fz2); W.group.add(fg);
    const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.78, 8), darkSteel); rod.position.y = 0.39; fg.add(rod);
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.12, 20), pbr({ color: '#ece9e1', roughness: 0.4 })); fg.add(hub);
    const rot = new THREE.Group(); fg.add(rot);
    for (let k = 0; k < 3; k++) {
      const blade = new THREE.Mesh(new THREE.BoxGeometry(0.19, 0.016, 1.05), pbr({ color: '#e4e0d8', roughness: 0.45 }));
      blade.position.set(0, 0, 0.64); const arm = new THREE.Group(); arm.rotation.y = k * 2.0944; arm.add(blade); rot.add(arm);
    }
    W.fans.push({ x: 0, y: 3.62, z: fz2, r: 1.18, ang: 0, mesh: rot });
  }
  // Wall reagent glass-front cabinet next to fume hood
  addBox(wx - 0.25, 2.0, 16.0, 0.38, 1.45, 2.2, cabinetMat, { solid: false });
  addBox(wx - 0.46, 2.0, 16.0, 0.03, 1.25, 2.0, glassMat, { solid: false });

  for (const dist of [5, 10, 15, 20, 26]) addDistMark(W.def.start.z + dist, 0.002, `${dist}m`, 2.8, null, true);
  const tz = W.def.start.z + W.def.goal;
  const targetMesh = new THREE.Mesh(new THREE.PlaneGeometry(3.5, 3.5), new THREE.MeshBasicMaterial({ map: getLandingMatTex('TARGET ZONE'), transparent: true, opacity: 0.76, depthWrite: false }));
  targetMesh.rotation.x = -Math.PI / 2; targetMesh.rotation.z = Math.PI; targetMesh.position.set(0, 0.008, tz); W.group.add(targetMesh);
  W.targetZone = { x: 0, z: tz, r: 1.8 };
  addBestPin(W.bestDist, 0);

  ground(450, 650, -18, 160, getGrassSet([50, 70], '#657a52').map, -0.05);
  for (let i = 0; i < 12; i++) addTree(-11 - rng() * 22, rng() * 44, 7 + rng() * 4.5, { cypress: i % 2 === 0 });
  W.groundKind = () => 'land';
}

// ================= 03. The Library (NEW!) =================
function buildLibrary(W, { addBox, addCyl, addThermal, addDistMark, ground, rng, addTree, addBestPin }) {
  const parquet = getParquetSet([6, 16]);
  const walnut = getWalnutSet([2, 2]);
  const oak = getOakSet([1, 1]);
  const plaster = getPlasterSet('#dfd6c6', [4, 2]);

  const floorMat = pbr({ map: parquet.map, bumpMap: parquet.bumpMap, bumpScale: 0.008, roughnessMap: parquet.roughnessMap, roughness: 0.5 });
  const woodMat = pbr({ map: walnut.map, bumpMap: walnut.bumpMap, bumpScale: 0.006, roughness: 0.58 });
  const oakMat = pbr({ map: oak.map, roughness: 0.52 });
  const wallMat = pbr({ map: plaster.map, roughness: 0.92 });
  const brassMat = pbr({ color: '#b89452', metalness: 0.88, roughness: 0.28, envMapIntensity: 1.4 });
  const shelfMat = pbr({ map: getBookShelfTex(), roughness: 0.86 });

  const L0 = -4.0, L1 = 33.0, wx = 7.4, H = 7.2;
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(wx * 2, L1 - L0), floorMat);
  floor.rotation.x = -Math.PI / 2; floor.position.set(0, 0, (L0 + L1) / 2); floor.receiveShadow = true; W.group.add(floor);
  const rug = new THREE.Mesh(new THREE.PlaneGeometry(2.6, L1 - L0 - 4), pbr({ map: getRunnerRugTex(), roughness: 0.96 }));
  rug.rotation.x = -Math.PI / 2; rug.position.set(0, 0.006, (L0 + L1) / 2); rug.receiveShadow = true; W.group.add(rug);

  const ceil = new THREE.Mesh(new THREE.PlaneGeometry(wx * 2, L1 - L0), pbr({ color: '#5c4634', roughness: 0.82 }));
  ceil.rotation.x = Math.PI / 2; ceil.position.set(0, H, (L0 + L1) / 2); ceil.receiveShadow = false; W.group.add(ceil);
  for (let z = L0 + 2; z < L1 - 1; z += 4.2) {
    addBox(0, H - 0.18, z, wx * 2, 0.36, 0.26, woodMat, { solid: false, shadow: false, recv: false });
  }

  const wOpt = { solid: true, nocc: true, shadow: false };
  // Side walls with double-height bookshelves & mezzanine walkway
  for (const s of [-1, 1]) {
    addBox(s * (wx + 0.15), H / 2, (L0 + L1) / 2, 0.3, H, L1 - L0, wallMat, wOpt);
    addBox(s * (wx - 0.35), 1.65, (L0 + L1) / 2, 0.55, 3.3, L1 - L0 - 2, shelfMat, { solid: true, nocc: true, cell: 3.3 });
    // Mezzanine deck + brass railing
    addBox(s * (wx - 1.05), 3.45, (L0 + L1) / 2, 2.0, 0.16, L1 - L0 - 1, woodMat, { solid: false });
    addBox(s * (wx - 1.95), 4.35, (L0 + L1) / 2, 0.05, 0.06, L1 - L0 - 1, brassMat, { solid: false });
    // High clerestory bookshelves above mezzanine
    addBox(s * (wx - 0.35), 5.2, (L0 + L1) / 2, 0.55, 2.9, L1 - L0 - 2, shelfMat, { solid: false, cell: 3.2 });
    // Fluted walnut pilasters every 4.2m
    for (let z = 1; z < L1 - 1; z += 4.2) {
      addBox(s * (wx - 0.65), 1.7, z, 0.22, 3.4, 0.22, woodMat, { solid: false });
      addCyl(s * (wx - 1.95), z, 0.025, 3.53, 4.35, brassMat, { solid: false, shadow: false });
    }
  }
  addBox(0, H / 2, L0 - 0.15, wx * 2 + 0.6, H, 0.3, wallMat, wOpt);

  // Far front wall with grand tall window overlooking courtyard trees
  const fz = L1 + 0.15;
  addBox(0, 0.5, fz, wx * 2, 1.0, 0.32, woodMat, wOpt);
  addBox(0, 6.4, fz, wx * 2, 1.6, 0.32, wallMat, wOpt);
  addBox(-5.2, 3.3, fz, 4.4, 4.6, 0.32, wallMat, wOpt);
  addBox(5.2, 3.3, fz, 4.4, 4.6, 0.32, wallMat, wOpt);
  addBox(0, 1.02, L1, 6.2, 0.12, 0.4, woodMat, { solid: false });
  addBox(0, 3.3, L1, 0.08, 4.6, 0.12, woodMat, { solid: false });
  addBox(0, 3.9, L1, 6.1, 0.08, 0.12, woodMat, { solid: false });

  // Solid oak reading tables with classic brass banker's lamps, warm light pools & chairs
  const shadeMat = pbr({ color: '#2b5241', roughness: 0.35, emissive: '#1e4231', emissiveIntensity: 0.55 });
  const glowMat = new THREE.MeshBasicMaterial({ map: getDustTex(), color: 0xffe4b3, transparent: true, opacity: 0.28, depthWrite: false, blending: THREE.AdditiveBlending });
  for (const rz of [5.5, 11.8, 18.1, 24.4]) {
    for (const sx of [-1, 1]) {
      const tx = sx * 3.65;
      addBox(tx, 0.74, rz, 2.2, 0.06, 3.8, oakMat, { landable: true });
      for (const lx of [-0.9, 0.9]) for (const lz of [-1.6, 1.6]) {
        addBox(tx + lx, 0.36, rz + lz, 0.08, 0.72, 0.08, woodMat, { solid: false });
      }
      for (const lz of [-0.9, 0.9]) {
        const lBase = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 0.025, 14), brassMat);
        lBase.position.set(tx, 0.78, rz + lz); W.group.add(lBase);
        const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.36, 8), brassMat);
        stem.position.set(tx, 0.97, rz + lz); W.group.add(stem);
        const shade = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.085, 0.24, 12), shadeMat);
        shade.rotation.z = Math.PI / 2; shade.position.set(tx, 1.15, rz + lz); W.group.add(shade);
        const pool = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 1.1), glowMat);
        pool.rotation.x = -Math.PI / 2; pool.position.set(tx, 0.774, rz + lz); W.group.add(pool);
        // Subtle walnut reading chairs tucked on each flank
        for (const side of [-1, 1]) {
          const cx = tx + side * 1.28;
          addBox(cx, 0.45, rz + lz, 0.42, 0.035, 0.42, woodMat, { solid: false });
          addBox(cx + side * 0.19, 0.72, rz + lz, 0.035, 0.32, 0.4, woodMat, { solid: false });
          for (const clx of [-0.16, 0.16]) for (const clz of [-0.16, 0.16]) {
            addBox(cx + clx, 0.22, rz + lz + clz, 0.032, 0.44, 0.032, woodMat, { solid: false });
          }
        }
      }
    }
  }

  // Hanging brass ring chandeliers
  for (const cz of [8, 17, 26]) {
    addCyl(0, cz, 0.014, 5.1, H, brassMat, { solid: false, shadow: false });
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.95, 0.032, 10, 32), brassMat);
    ring.rotation.x = Math.PI / 2; ring.position.set(0, 5.05, cz); W.group.add(ring);
    for (let k = 0; k < 6; k++) {
      const a = (k / 6) * Math.PI * 2;
      const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.065, 10, 8), new THREE.MeshBasicMaterial({ color: 0xffefd2 }));
      bulb.position.set(Math.cos(a) * 0.95, 5.14, cz + Math.sin(a) * 0.95); W.group.add(bulb);
    }
  }

  // Subtle wooden "SILENCE PLEASE" plaque mounted above the far reading window
  const spc = document.createElement('canvas'); spc.width = 512; spc.height = 96;
  const spg = spc.getContext('2d');
  spg.fillStyle = '#3b2c21'; spg.fillRect(0, 0, 512, 96);
  spg.strokeStyle = '#c29e5a'; spg.lineWidth = 4; spg.strokeRect(8, 8, 496, 80);
  spg.fillStyle = '#e8d8b6'; spg.font = '600 32px Georgia, serif'; spg.textAlign = 'center';
  spg.fillText('SILENCE PLEASE', 256, 60);
  const sTex = new THREE.CanvasTexture(spc); sTex.colorSpace = THREE.SRGBColorSpace;
  addBox(0, 5.95, L1 - 0.04, 3.2, 0.56, 0.06, pbr({ map: sTex, roughness: 0.65 }), { solid: false });

  // Soft warm air shafts floating lazily
  addThermal(0, 12, 2.2, 2.6, 0.4, 5.8, null, 'atrium');
  addThermal(0, 22, 2.2, 2.6, 0.4, 5.8, null, 'atrium');

  for (const dist of [5, 10, 15, 20, 25, 30]) addDistMark(W.def.start.z + dist, 0.014, `${dist}m`, 2.2);
  const tz = W.def.start.z + W.def.goal;
  const targetMesh = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 3.2), new THREE.MeshBasicMaterial({ map: getLandingMatTex('TARGET ZONE'), transparent: true, opacity: 0.78, depthWrite: false }));
  targetMesh.rotation.x = -Math.PI / 2; targetMesh.rotation.z = Math.PI; targetMesh.position.set(0, 0.018, tz); W.group.add(targetMesh);
  W.targetZone = { x: 0, z: tz, r: 1.7 };
  addBestPin(W.bestDist, 0);

  ground(450, 650, 0, 160, getGrassSet([50, 70], '#657a52').map, -0.05);
  for (let i = 0; i < 12; i++) addTree((rng() - 0.5) * 40, 42 + rng() * 60, 8 + rng() * 5, { cypress: i % 2 === 0 });
  W.groundKind = () => 'land';
}

// ================= 04. The Courtyard =================
function buildYard(W, { addBox, addCyl, addTree, addThermal, addDistMark, ground, addBestPin }) {
  ground(750, 1100, 0, 320, getGrassSet([65, 90], '#657b50').map, -0.04);
  addHorizonHills(W.group, { centerZ: 150, radius: 360, height: 42, color: '#788875', seed: 44, layers: 2 });

  const court = new THREE.Mesh(new THREE.PlaneGeometry(26, 52), pbr({ map: getCourtTex(), roughness: 0.85 }));
  court.rotation.x = -Math.PI / 2; court.rotation.z = Math.PI; court.position.set(0, -0.01, 56); court.receiveShadow = true; W.group.add(court);
  const path = new THREE.Mesh(new THREE.PlaneGeometry(9.5, 150), pbr({ map: getTerrazzoSet([3, 38]).map, roughness: 0.8 }));
  path.rotation.x = -Math.PI / 2; path.position.set(0, -0.016, 48); path.receiveShadow = true; W.group.add(path);

  const brick = getFacadeSet('brick');
  addBox(0, 5.5, -9, 34, 11, 14, pbr({ map: brick.map, roughnessMap: brick.roughnessMap, roughness: 0.86 }), { cell: 4, nocc: true });
  addBox(0, 6.08, -1.5, 5.2, 0.22, 1.8, pbr({ color: '#c4beb3', roughness: 0.82 }), { solid: false });
  addBox(0, 6.72, -0.64, 5.2, 1.05, 0.04, new THREE.MeshPhysicalMaterial({ color: '#d4e2ec', roughness: 0.08, transparent: true, opacity: 0.34, depthWrite: false }), { solid: false, shadow: false });
  addBox(0, 7.26, -0.64, 5.24, 0.045, 0.07, pbr({ color: '#2b2d2f', metalness: 0.7, roughness: 0.35 }), { solid: false });

  for (const [x, z, h, cy] of [
    [-12, 14, 9, true], [11, 18, 9.5, false], [-10, 36, 8.5, false], [13, 44, 10, true],
    [-13, 66, 9, false], [11, 78, 8.5, true], [-9, 94, 9.5, true], [12, 108, 9.5, false],
    [-6.8, 29, 7, false], [7.6, 60, 6.5, false],
  ]) addTree(x, z, h, { cypress: cy });

  const wood = pbr({ map: getOakSet([1, 1]).map, roughness: 0.72 }), iron = pbr({ color: '#2e3033', metalness: 0.72, roughness: 0.42 });
  for (const [bx, bz] of [[-6.5, 16], [6.5, 48], [-7.2, 72], [7, 94]]) {
    addBox(bx, 0.44, bz, 2.1, 0.06, 0.48, wood, { landable: true });
    addBox(bx - 0.85, 0.22, bz, 0.06, 0.44, 0.42, iron);
    addBox(bx + 0.85, 0.22, bz, 0.06, 0.44, 0.42, iron);
  }
  addCyl(5.5, 24, 0.06, 0, 12, pbr({ color: '#bdbdb9', metalness: 0.7, roughness: 0.3 }));
  // Classic Indian tricolor cloth flag (natural muted matte tones)
  const fc = document.createElement('canvas'); fc.width = 256; fc.height = 160;
  const fg = fc.getContext('2d');
  fg.fillStyle = '#de8540'; fg.fillRect(0, 0, 256, 54);
  fg.fillStyle = '#f2efe8'; fg.fillRect(0, 54, 256, 52);
  fg.fillStyle = '#2d6a42'; fg.fillRect(0, 106, 256, 54);
  fg.strokeStyle = '#223663'; fg.lineWidth = 3.5;
  fg.beginPath(); fg.arc(128, 80, 16, 0, Math.PI * 2); fg.stroke();
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    fg.beginPath(); fg.moveTo(128, 80); fg.lineTo(128 + Math.cos(a) * 16, 80 + Math.sin(a) * 16); fg.stroke();
  }
  const fTex = new THREE.CanvasTexture(fc); fTex.colorSpace = THREE.SRGBColorSpace;
  const flag = new THREE.Mesh(new THREE.PlaneGeometry(1.75, 1.05), pbr({ map: fTex, roughness: 0.92, side: THREE.DoubleSide }));
  flag.position.set(6.42, 11.35, 24); flag.rotation.y = Math.PI / 2; W.group.add(flag);
  // Concrete assembly stage / veranda plinth + horizontal chhajja sunshades on school building
  addBox(0, 0.25, 1.2, 14.0, 0.5, 4.2, pbr({ color: '#c4bdb0', roughness: 0.88 }), { landable: true, nocc: true });
  addBox(0, 3.3, -1.8, 34.4, 0.24, 1.4, pbr({ color: '#c4bdb0', roughness: 0.88 }), { solid: false });

  for (const d of [20, 40, 60, 80, 100, 110]) addDistMark(d, 0.005, `${d}m`, 7.2);
  const tMesh = new THREE.Mesh(new THREE.PlaneGeometry(12, 12), new THREE.MeshBasicMaterial({ map: getLandingMatTex('110M TARGET'), transparent: true, opacity: 0.78, depthWrite: false }));
  tMesh.rotation.x = -Math.PI / 2; tMesh.rotation.z = Math.PI; tMesh.position.set(0, 0.014, 110); W.group.add(tMesh);
  W.targetZone = { x: 0, z: 110, r: 6.2 };
  addBestPin(W.bestDist, 0);

  addThermal(0, 40, 7.5, 3.2, 0, 34, null, 'court');
  addThermal(-2, 78, 8.5, 3.4, 0, 38, null, 'court');
  addThermal(2.5, 102, 7, 3.0, 0, 30, null, 'court');
  W.groundKind = () => 'land';
}

// ================= 05. Rooftops (Rich Architectural Cityscape!) =================
function buildCity(W, { addBox, addCyl, addThermal, addDistMark, ground, rng, addSphereCol, addBestPin }) {
  ground(1200, 1200, 0, 260, getAsphaltSet([45, 110]).map, -0.04);
  const fConc = getFacadeSet('concrete');
  const fGlass = getFacadeSet('glass');
  const fBrick = getFacadeSet('brick');
  const roofMat = pbr({ color: '#6b6c6a', roughness: 0.92 });
  const steelMat = pbr({ color: '#3b3e42', metalness: 0.72, roughness: 0.4 });
  const woodMat = pbr({ map: getWalnutSet([1, 1]).map, roughness: 0.85 });
  const tints = ['#c9c5bc', '#b6bbc2', '#d1c7b8', '#a8afb5', '#beb7b0'];

  const addWaterTower = (x, y, z) => {
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) addCyl(x + sx * 0.9, z + sz * 0.9, 0.09, y, y + 2.4, steelMat, { solid: false });
    const tank = new THREE.Mesh(new THREE.CylinderGeometry(1.35, 1.35, 2.4, 16), woodMat);
    tank.position.set(x, y + 3.5, z); tank.castShadow = true; W.group.add(tank);
    const roof = new THREE.Mesh(new THREE.ConeGeometry(1.5, 1.0, 16), pbr({ color: '#45484c', roughness: 0.6 }));
    roof.position.set(x, y + 5.2, z); roof.castShadow = true; W.group.add(roof);
  };

  const tower = (x, z, w, d, h) => {
    const pick = rng();
    const set = pick < 0.34 ? fGlass : pick < 0.56 ? fBrick : fConc;
    const mat = pbr({
      map: set.map, roughnessMap: set.roughnessMap,
      color: set === fGlass ? '#cfdbe6' : set === fBrick ? '#d6c5bc' : tints[Math.floor(rng() * tints.length)],
      roughness: set === fGlass ? 0.35 : 0.86,
      metalness: set === fGlass ? 0.38 : 0.08,
    });
    addBox(x, h / 2, z, w, h, d, mat, { cell: set === fGlass ? 6.0 : 4.2, landable: true });
    addBox(x, h + 0.25, z, w + 0.28, 0.5, d + 0.28, roofMat, { solid: false });

    // Rooftop architectural details: penthouse, skylight, HVAC, water tower, spire
    const rr = rng();
    if (rr < 0.45) {
      addBox(x + (rng() - 0.5) * w * 0.28, h + 1.4, z + (rng() - 0.5) * d * 0.28, w * 0.36, 2.4, d * 0.36, pbr({ color: '#8d8c88', roughness: 0.85 }), { solid: true, nocc: true });
    } else if (rr < 0.72) {
      addBox(x + (rng() - 0.5) * w * 0.3, h + 0.7, z + (rng() - 0.5) * d * 0.3, 2.4, 1.0, 2.4, steelMat, { solid: true, nocc: true });
    }
    if (rng() < 0.28 && w > 12) addWaterTower(x + (rng() - 0.5) * w * 0.3, h + 0.3, z + (rng() - 0.5) * d * 0.3);
    if (rng() < 0.32) {
      const antH = 4 + rng() * 6;
      addCyl(x + w * 0.28, z + d * 0.22, 0.06, h, h + antH, steelMat, { solid: false });
      const beacon = new THREE.Mesh(new THREE.SphereGeometry(0.14, 8, 8), new THREE.MeshBasicMaterial({ color: '#c45b4a' }));
      beacon.position.set(x + w * 0.28, h + antH + 0.1, z + d * 0.22); W.group.add(beacon);
    }
  };

  tower(0, -1, 18, 16, 29.4);
  tower(0, 230, 22, 22, 16.0);
  const deckMark = new THREE.Mesh(new THREE.PlaneGeometry(14, 14), new THREE.MeshBasicMaterial({ map: getLandingMatTex('ROOF DECK'), transparent: true, opacity: 0.82, depthWrite: false }));
  deckMark.rotation.x = -Math.PI / 2; deckMark.rotation.z = Math.PI; deckMark.position.set(0, 16.52, 230); W.group.add(deckMark);
  W.targetZone = { x: 0, z: 230, r: 9.5 };

  const vents = [];
  for (let z = 24; z < 300; z += 22 + rng() * 6) {
    for (const s of [-1, 1]) {
      const w = 13 + rng() * 11, d = 13 + rng() * 9, x = s * (10.5 + w / 2 + rng() * 5), h = 14 + rng() * 26;
      tower(x, z, w, d, h);
      if (rng() < 0.52) vents.push([x + (rng() - 0.5) * w * 0.35, z, h]);
    }
    if (z < 208 && rng() < 0.36) {
      tower((rng() - 0.5) * 6, z + (rng() - 0.5) * 6, 8 + rng() * 5, 8 + rng() * 5, 8 + rng() * 9);
    }
  }

  // Distant atmospheric skyline silhouettes ringing the city
  const silMat = new THREE.MeshBasicMaterial({ color: '#9ea5ae', fog: true });
  for (let i = 0; i < 42; i++) {
    const a = (i / 42) * Math.PI * 2;
    const dist = 280 + rng() * 130;
    const bh = 38 + rng() * 92;
    const bw = 20 + rng() * 28;
    const m = new THREE.Mesh(new THREE.BoxGeometry(bw, bh, bw), silMat);
    m.position.set(Math.cos(a) * dist, bh / 2 - 2, 160 + Math.sin(a) * dist);
    W.group.add(m);
  }

  for (const [x, z] of [[-4, 42], [8, 84], [-7, 128], [5, 168], [-5, 206]]) addThermal(x, z, 9.5, 3.6, 0, 58, null, 'canyon');
  for (const [x, z, h] of vents.slice(0, 4)) addThermal(x, z, 8.5, 3.2, h, h + 44, null, 'vent');
  for (const d of [50, 100, 150, 200]) addDistMark(d, 0.02, `${d}m`, 11);

  for (let i = 0; i < 8; i++) {
    const z0 = 36 + i * 24 + rng() * 8, y0 = 16 + rng() * 12, amp = 8 + rng() * 6, ph = rng() * 6, sp = 0.32 + rng() * 0.25;
    const bird = new THREE.Group(), bMat = pbr({ color: '#3b3e42', roughness: 0.85 });
    const body = new THREE.Mesh(new THREE.SphereGeometry(0.18, 10, 8), bMat); body.scale.set(0.9, 0.65, 1.8);
    const wL = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.025, 0.18), bMat); wL.position.x = 0.3;
    const wR = wL.clone(); wR.position.x = -0.3;
    bird.add(body, wL, wR); W.group.add(bird);
    const s = addSphereCol(0, y0, z0, 0.38, null, {
      kind: 'hit',
      upd: (t) => {
        const a = t * sp + ph;
        s.x = Math.sin(a) * amp; s.y = y0 + Math.sin(a * 2.1) * 1.1; s.z = z0 + Math.cos(a) * 3;
        bird.position.set(s.x, s.y, s.z); bird.rotation.y = Math.cos(a) > 0 ? Math.PI / 2 : -Math.PI / 2;
        const fl = Math.sin(t * 12 + ph) * 0.6; wL.rotation.z = fl; wR.rotation.z = -fl;
      },
    });
    s.upd(0);
  }
  addBestPin(W.bestDist, 0.05);
  W.groundKind = () => 'land';
}

// ================= 06. Meadow Overlook & Open Sky =================
function buildParkBase(W, def, { addBox, addTree, addThermal, addDistMark, addBestPin }) {
  const isPark = def.id === 'park';
  const grass = getGrassSet([140, 380], isPark ? '#6c7248' : '#657a50');
  const g = new THREE.Mesh(new THREE.PlaneGeometry(1800, 6200), pbr({ map: grass.map, roughness: 0.96 }));
  g.rotation.x = -Math.PI / 2; g.position.set(0, -0.04, 2500); g.receiveShadow = true; W.group.add(g);
  W.chunkMeshes = [];

  // Layered rolling mountain ridges framing the horizon
  addHorizonHills(W.group, {
    centerZ: isPark ? 240 : 400, radius: 520, height: isPark ? 68 : 58,
    color: isPark ? '#7c6b66' : '#6d7f76', seed: isPark ? 77 : 91, layers: 2,
  });

  // Subtle winding warm earth footpath down the meadow
  const trailMat = pbr({ color: isPark ? '#9c8669' : '#968770', roughness: 0.96 });
  const trail = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 600), trailMat);
  trail.rotation.x = -Math.PI / 2; trail.position.set(0, -0.015, 300); trail.receiveShadow = true; W.group.add(trail);

  // Timber observation deck with railings
  const st = def.start;
  const deckWood = pbr({ map: getWalnutSet([2, 2]).map, roughness: 0.82 });
  const railWood = pbr({ map: getOakSet([1, 1]).map, roughness: 0.78 });
  addBox(st.x, (st.y - 0.5) / 2, st.z, 3.0, st.y - 0.5, 3.0, deckWood, { cell: 2, nocc: true });
  addBox(st.x, st.y - 0.56, st.z, 4.6, 0.22, 4.6, railWood, { landable: true, nocc: true });
  for (const sx of [-2.1, 2.1]) {
    addBox(sx, st.y + 0.05, st.z - 2.1, 0.12, 1.0, 0.12, deckWood, { solid: false });
    addBox(sx, st.y + 0.05, st.z + 2.1, 0.12, 1.0, 0.12, deckWood, { solid: false });
    addBox(sx, st.y + 0.5, st.z, 0.1, 0.08, 4.3, deckWood, { solid: false });
  }

  if (isPark) {
    const tMesh = new THREE.Mesh(new THREE.PlaneGeometry(18, 18), new THREE.MeshBasicMaterial({ map: getLandingMatTex('MEADOW MARK'), transparent: true, opacity: 0.78, depthWrite: false }));
    tMesh.rotation.x = -Math.PI / 2; tMesh.rotation.z = Math.PI; tMesh.position.set(0, 0.02, 340); W.group.add(tMesh);
    W.targetZone = { x: 0, z: 340, r: 9.5 };
  }
  addBestPin(W.bestDist, 0.02);

  const tuftMat = new THREE.MeshStandardMaterial({
    map: getGrassTuftTex(isPark ? 'autumn' : 'meadow'), alphaTest: 0.35, side: THREE.DoubleSide, roughness: 0.9,
  });
  const rockMat = pbr({ color: '#78746d', roughness: 0.92 });
  const fenceMat = pbr({ color: '#6b5844', roughness: 0.9 });

  W.genZ = 18;
  W.extend = (zTo) => {
    const rng = W.rng;
    while (W.genZ < zTo) {
      const z0 = W.genZ, z1 = z0 + 50; W.genZ = z1; const chunk = z1;
      addDistMark(z1, 0.015, `${z1}m`, 10, chunk);

      // Realistic oak, autumn, and pine groves
      for (let i = 0; i < 6; i++) {
        const x = (rng() < 0.5 ? -1 : 1) * (9 + rng() * 34);
        const z = z0 + rng() * 50;
        const cyp = rng() < 0.38;
        addTree(x, z, 7.5 + rng() * 6.5, { chunk, cypress: cyp, autumn: isPark && !cyp && rng() < 0.6 });
      }
      if (rng() < 0.3 && (!isPark || Math.abs(z0 - 340) > 40)) {
        addTree((rng() - 0.5) * 7, z0 + 16 + rng() * 20, 7.5 + rng() * 4, { chunk, autumn: isPark });
      }

      // Split-rail timber fence segments along trail edges
      if (rng() < 0.55) {
        const fx = (rng() < 0.5 ? -1 : 1) * (5.2 + rng() * 1.5);
        for (let p = 0; p < 3; p++) {
          const pz = z0 + 8 + p * 4;
          const post = new THREE.Mesh(new THREE.BoxGeometry(0.14, 1.0, 0.14), fenceMat);
          post.position.set(fx, 0.5, pz); post.castShadow = true; W.group.add(post); W.chunkMeshes.push({ m: post, chunk });
          if (p < 2) {
            const rail = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.09, 4.1), fenceMat);
            rail.position.set(fx, 0.72, pz + 2); W.group.add(rail); W.chunkMeshes.push({ m: rail, chunk });
          }
        }
      }

      // Meadow grass tufts & golden reeds
      for (let i = 0; i < 14; i++) {
        const tx = (rng() - 0.5) * 44, tz = z0 + rng() * 50;
        if (Math.abs(tx) < 2.2) continue;
        const h = 0.7 + rng() * 0.8;
        const tuft = new THREE.Mesh(new THREE.PlaneGeometry(h * 1.1, h), tuftMat);
        tuft.position.set(tx, h * 0.45, tz); tuft.rotation.y = rng() * Math.PI;
        W.group.add(tuft); W.chunkMeshes.push({ m: tuft, chunk });
      }

      // Pond with shoreline stones
      if (rng() < 0.38 && (!isPark || Math.abs(z0 - 340) > 45)) {
        const lx = (rng() < 0.5 ? -1 : 1) * (11 + rng() * 15), lz = z0 + 25, lr = 7.5 + rng() * 5;
        const pond = new THREE.Mesh(new THREE.CircleGeometry(lr, 32), new THREE.MeshPhysicalMaterial({ color: isPark ? '#7c6e68' : '#4f6d7d', roughness: 0.08, metalness: 0.28, envMapIntensity: 1.5 }));
        pond.rotation.x = -Math.PI / 2; pond.position.set(lx, -0.01, lz); W.group.add(pond); W.chunkMeshes.push({ m: pond, chunk });
        for (let rIdx = 0; rIdx < 6; rIdx++) {
          const a = rng() * Math.PI * 2, sc = 0.6 + rng() * 0.9;
          const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(sc, 0), rockMat);
          rock.scale.set(1.2, 0.55, 1.0); rock.position.set(lx + Math.cos(a) * lr * 0.96, 0.12, lz + Math.sin(a) * lr * 0.96);
          rock.castShadow = true; W.group.add(rock); W.chunkMeshes.push({ m: rock, chunk });
        }
        W.lake = { x: lx, z: lz, r: lr * 0.94 };
      }

      if (rng() < 0.65) addThermal((rng() - 0.5) * 18, z0 + 12 + rng() * 26, 7.5 + rng() * 4, 2.9 + rng() * 1.3, 0, 48, chunk, 'meadow');
    }
  };
}

// ================= 07. The Art Studio =================
function buildArtStudio(W, { addBox, addCyl, addThermal, addDistMark, ground, rng, addTree, addBestPin }) {
  const oak = getOakSet([1, 1]);
  const walnut = getWalnutSet([1, 1]);
  const parquet = getParquetSet([5, 14]);
  const plaster = getPlasterSet('#e7e3da', [4, 2]);

  const floorMat = pbr({ map: parquet.map, bumpMap: parquet.bumpMap, bumpScale: 0.008, color: '#c4b8a6', roughness: 0.72 });
  const wallMat = pbr({ map: plaster.map, bumpMap: plaster.bumpMap, bumpScale: 0.005, roughness: 0.94 });
  const woodMat = pbr({ map: oak.map, roughness: 0.68 });
  const darkWood = pbr({ map: walnut.map, roughness: 0.64 });
  const steelMat = pbr({ color: '#2b2d30', metalness: 0.7, roughness: 0.38 });

  const makePaintingTex = (seed) => {
    const r = rngFor(seed);
    const c = document.createElement('canvas'); c.width = 256; c.height = 320;
    const g = c.getContext('2d');
    const bgs = ['#dfd8cb', '#c9c2b4', '#b8c0c4', '#d8cab8'];
    g.fillStyle = bgs[Math.floor(r() * bgs.length)]; g.fillRect(0, 0, 256, 320);
    const cols = ['#5a6a5f', '#8c5d49', '#3f4f61', '#a88c5e', '#3a3834', '#7a756c'];
    for (let i = 0; i < 4; i++) {
      g.fillStyle = cols[Math.floor(r() * cols.length)];
      g.globalAlpha = 0.55 + r() * 0.35;
      g.fillRect(20 + r() * 110, 28 + r() * 160, 48 + r() * 110, 40 + r() * 120);
    }
    g.globalAlpha = 0.7; g.strokeStyle = '#2d2a26'; g.lineWidth = 3;
    g.beginPath(); g.arc(90 + r() * 80, 120 + r() * 90, 26 + r() * 34, 0, Math.PI * 2); g.stroke();
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
  };

  const L0 = -3.8, L1 = 31.0, wx = 6.6, H = 5.4;
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(wx * 2, L1 - L0), floorMat);
  floor.rotation.x = -Math.PI / 2; floor.position.set(0, 0, (L0 + L1) / 2); floor.receiveShadow = true; W.group.add(floor);
  const ceil = new THREE.Mesh(new THREE.PlaneGeometry(wx * 2, L1 - L0), pbr({ color: '#ece8df', roughness: 0.96 }));
  ceil.rotation.x = Math.PI / 2; ceil.position.set(0, H, (L0 + L1) / 2); ceil.receiveShadow = false; W.group.add(ceil);

  // Exposed loft timber trusses & skylights
  for (let z = 0; z < L1 - 1; z += 4.2) {
    addBox(0, H - 0.14, z, wx * 2 - 0.2, 0.22, 0.16, darkWood, { solid: false, shadow: false, recv: false });
    addBox(0, H - 0.02, z + 2.1, 4.2, 0.04, 2.2, new THREE.MeshBasicMaterial({ color: 0xf4f7fa }), { solid: false, shadow: false, recv: false });
  }

  const wOpt = { solid: true, nocc: true, shadow: false };
  addBox(wx + 0.15, H / 2, (L0 + L1) / 2, 0.3, H, L1 - L0, wallMat, wOpt);
  addBox(0, H / 2, L0 - 0.15, wx * 2 + 0.6, H, 0.3, wallMat, wOpt);

  // Tall north-light industrial windows along -X wall
  const rwX = -wx - 0.15;
  addBox(rwX, 0.55, (L0 + L1) / 2, 0.32, 1.1, L1 - L0, wallMat, wOpt);
  addBox(rwX, H - 0.3, (L0 + L1) / 2, 0.32, 0.6, L1 - L0, wallMat, wOpt);
  for (let z = L0 + 0.6; z <= L1 - 0.4; z += 4.8) {
    addBox(rwX, H / 2, z, 0.4, H, 0.52, wallMat, wOpt);
    if (z + 2.4 < L1) {
      addBox(-wx, 2.9, z + 2.4, 0.05, 3.8, 0.05, steelMat, { solid: false });
      addBox(-wx, 3.0, z + 2.4, 0.05, 0.04, 4.2, steelMat, { solid: false });
    }
  }

  // Front wall with open terrace frame
  const fz = L1 + 0.15;
  addBox(0, 0.38, fz, wx * 2, 0.76, 0.32, wallMat, wOpt);
  addBox(0, 4.75, fz, wx * 2, 1.3, 0.32, wallMat, wOpt);
  addBox(-4.65, 2.45, fz, 3.9, 3.4, 0.32, wallMat, wOpt);
  addBox(4.65, 2.45, fz, 3.9, 3.4, 0.32, wallMat, wOpt);

  // Framed gallery paintings hung on right (+X) wall
  for (let i = 0; i < 4; i++) {
    const pz = 6.2 + i * 6.0;
    addBox(wx - 0.06, 2.35, pz, 0.06, 1.72, 1.38, darkWood, { solid: false });
    addBox(wx - 0.1, 2.35, pz, 0.03, 1.56, 1.22, pbr({ map: makePaintingTex(500 + i * 17), roughness: 0.85 }), { solid: false });
  }

  // Wooden A-frame easels with canvases + painter stools flanking the aisle
  for (let i = 0; i < 4; i++) {
    for (const s of [-1, 1]) {
      const ex = s * (3.1 + (i % 2) * 0.55);
      const ez = 5.4 + i * 5.8 + (s > 0 ? 0.8 : 0);
      const eg = new THREE.Group();
      const legL = new THREE.Mesh(new THREE.BoxGeometry(0.05, 1.95, 0.05), woodMat); legL.position.set(-0.26, 0.94, 0); legL.rotation.z = -0.14; legL.rotation.x = 0.12; legL.castShadow = true; eg.add(legL);
      const legR = new THREE.Mesh(new THREE.BoxGeometry(0.05, 1.95, 0.05), woodMat); legR.position.set(0.26, 0.94, 0); legR.rotation.z = 0.14; legR.rotation.x = 0.12; legR.castShadow = true; eg.add(legR);
      const legB = new THREE.Mesh(new THREE.BoxGeometry(0.05, 1.92, 0.05), woodMat); legB.position.set(0, 0.9, -0.45); legB.rotation.x = -0.32; eg.add(legB);
      const shelf = new THREE.Mesh(new THREE.BoxGeometry(0.78, 0.04, 0.12), woodMat); shelf.position.set(0, 0.98, 0.08); eg.add(shelf);
      const canvas = new THREE.Mesh(new THREE.BoxGeometry(0.84, 1.06, 0.04), pbr({ map: makePaintingTex(800 + i * 31 + s * 7), roughness: 0.88 }));
      canvas.position.set(0, 1.52, 0.04); canvas.rotation.x = -0.12; canvas.castShadow = true; eg.add(canvas);
      // Small wooden painter's stool nearby
      const st = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.18, 0.04, 14), woodMat); st.position.set(-s * 0.65, 0.56, 0.5); eg.add(st);
      const sl = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.035, 0.56, 8), darkWood); sl.position.set(-s * 0.65, 0.28, 0.5); eg.add(sl);
      eg.position.set(ex, 0, ez); eg.rotation.y = s * -0.45 + (rng() - 0.5) * 0.2;
      W.group.add(eg);
      W.boxes.push({ minX: ex - 0.48, maxX: ex + 0.48, minY: 0, maxY: 2.05, minZ: ez - 0.45, maxZ: ez + 0.45, landable: false });
    }
  }

  addThermal(0, 11, 2.2, 2.6, 0.5, 4.8, null, 'skylight');
  addThermal(0, 21, 2.2, 2.6, 0.5, 4.8, null, 'skylight');

  for (const dist of [5, 10, 15, 20, 28]) addDistMark(W.def.start.z + dist, 0.002, `${dist}m`, 2.8, null, true);
  const tz = W.def.start.z + W.def.goal;
  const targetMesh = new THREE.Mesh(new THREE.PlaneGeometry(3.6, 3.6), new THREE.MeshBasicMaterial({ map: getLandingMatTex('TARGET ZONE'), transparent: true, opacity: 0.78, depthWrite: false }));
  targetMesh.rotation.x = -Math.PI / 2; targetMesh.rotation.z = Math.PI; targetMesh.position.set(0, 0.008, tz); W.group.add(targetMesh);
  W.targetZone = { x: 0, z: tz, r: 1.85 };
  addBestPin(W.bestDist, 0);

  ground(450, 650, -18, 160, getGrassSet([50, 70], '#657a52').map, -0.05);
  for (let i = 0; i < 10; i++) addTree(-11 - rng() * 20, rng() * 44, 7 + rng() * 4, { cypress: i % 2 === 0 });
  W.groundKind = () => 'land';
}

// ================= 08. The Conservatory =================
function buildConservatory(W, { addBox, addCyl, addThermal, addDistMark, ground, rng, addTree, addBestPin }) {
  const stoneMat = pbr({ map: getTerrazzoSet([4, 16]).map, color: '#bfb9ac', roughness: 0.86 });
  const ironMat = pbr({ color: '#27302c', metalness: 0.76, roughness: 0.36, envMapIntensity: 1.2 });
  const brickMat = pbr({ map: getFacadeSet('brick').map, color: '#a8836c', roughness: 0.9 });
  const glassMat = new THREE.MeshPhysicalMaterial({ color: '#e6f0ec', roughness: 0.08, transparent: true, opacity: 0.16, depthWrite: false, side: THREE.DoubleSide });
  const waterMat = new THREE.MeshPhysicalMaterial({ color: '#537370', roughness: 0.08, metalness: 0.3, envMapIntensity: 1.5 });

  const L0 = -4.0, L1 = 37.0, wx = 7.8;
  // Flagstone walkway down center
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(wx * 2, L1 - L0), stoneMat);
  floor.rotation.x = -Math.PI / 2; floor.position.set(0, 0, (L0 + L1) / 2); floor.receiveShadow = true; W.group.add(floor);

  // Low brick dwarf walls along both sides
  for (const s of [-1, 1]) {
    addBox(s * wx, 0.55, (L0 + L1) / 2, 0.4, 1.1, L1 - L0, brickMat, { solid: true, nocc: true });
    // Raised planting soil beds flanking walkway
    addBox(s * 5.0, 0.32, (L0 + L1) / 2, 4.6, 0.64, L1 - L0 - 3, brickMat, { solid: true, nocc: true });
    addBox(s * 5.0, 0.65, (L0 + L1) / 2, 4.3, 0.04, L1 - L0 - 3.3, pbr({ color: '#3b3026', roughness: 0.96 }), { solid: false });
  }

  // Arched Victorian wrought-iron ribs & glass vault
  const ribGeo = new THREE.TorusGeometry(wx, 0.1, 8, 28, Math.PI);
  for (let z = L0; z <= L1; z += 4.1) {
    const rib = new THREE.Mesh(ribGeo, ironMat);
    rib.position.set(0, 1.1, z); W.group.add(rib);
  }
  const vaultGlass = new THREE.Mesh(new THREE.CylinderGeometry(wx, wx, L1 - L0, 24, 1, true, 0, Math.PI), glassMat);
  vaultGlass.rotation.order = 'XYZ'; vaultGlass.rotation.z = Math.PI / 2; vaultGlass.rotation.y = Math.PI / 2;
  vaultGlass.position.set(0, 1.1, (L0 + L1) / 2); W.group.add(vaultGlass);

  // Back wall arch closure
  addBox(0, 2.5, L0 - 0.1, wx * 2, 5.0, 0.3, ironMat, { solid: true, nocc: true, shadow: false });

  // Central stone reflection basin
  const basinRim = new THREE.Mesh(new THREE.TorusGeometry(1.65, 0.14, 10, 28), stoneMat);
  basinRim.rotation.x = Math.PI / 2; basinRim.position.set(0, 0.24, 18.0); W.group.add(basinRim);
  const basinWater = new THREE.Mesh(new THREE.CircleGeometry(1.58, 28), waterMat);
  basinWater.rotation.x = -Math.PI / 2; basinWater.position.set(0, 0.22, 18.0); W.group.add(basinWater);
  addThermal(0, 18.0, 2.5, 3.0, 0.4, 7.2, null, 'humid');
  addThermal(0, 28.0, 2.5, 2.7, 0.4, 7.2, null, 'humid');

  // Lush botanical palms & indoor trees inside planting beds
  for (let z = 3.5; z < L1 - 3; z += 5.2) {
    addTree(-5.1 + (rng() - 0.5) * 1.1, z, 5.4 + rng() * 2.2, { cypress: rng() < 0.35 });
    addTree(5.1 + (rng() - 0.5) * 1.1, z + 2.2, 5.2 + rng() * 2.4, { cypress: rng() < 0.35 });
  }

  for (const dist of [5, 10, 15, 20, 25, 30, 34]) addDistMark(W.def.start.z + dist, 0.005, `${dist}m`, 2.6, null, true);
  const tz = W.def.start.z + W.def.goal;
  const targetMesh = new THREE.Mesh(new THREE.PlaneGeometry(3.6, 3.6), new THREE.MeshBasicMaterial({ map: getLandingMatTex('TARGET ZONE'), transparent: true, opacity: 0.78, depthWrite: false }));
  targetMesh.rotation.x = -Math.PI / 2; targetMesh.rotation.z = Math.PI; targetMesh.position.set(0, 0.01, tz); W.group.add(targetMesh);
  W.targetZone = { x: 0, z: tz, r: 1.85 };
  addBestPin(W.bestDist, 0);

  ground(450, 650, 0, 160, getGrassSet([50, 70], '#5d744c').map, -0.05);
  addHorizonHills(W.group, { centerZ: 140, radius: 240, height: 34, color: '#788875', seed: 63 });
  W.groundKind = () => 'land';
}

// ================= 09. The Auditorium =================
function buildAuditorium(W, { addBox, addCyl, addThermal, addDistMark, addBestPin }) {
  const walnut = getWalnutSet([2, 2]);
  const oak = getOakSet([2, 2]);
  const woodWall = pbr({ map: walnut.map, bumpMap: walnut.bumpMap, bumpScale: 0.008, roughness: 0.62 });
  const stageMat = pbr({ map: oak.map, roughness: 0.44, envMapIntensity: 1.1 });
  const seatMat = pbr({ color: '#5c3335', roughness: 0.9 });
  const carpetMat = pbr({ color: '#3b322d', roughness: 0.96 });
  const curtainMat = pbr({ color: '#4d2b2e', roughness: 0.92 });
  const brassMat = pbr({ color: '#c29c59', metalness: 0.88, roughness: 0.28 });

  const L0 = -4.0, L1 = 38.0, wx = 9.5, H = 9.2;
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(wx * 2, L1 - L0), carpetMat);
  floor.rotation.x = -Math.PI / 2; floor.position.set(0, 0, (L0 + L1) / 2); floor.receiveShadow = true; W.group.add(floor);
  const ceil = new THREE.Mesh(new THREE.PlaneGeometry(wx * 2, L1 - L0), pbr({ color: '#2b2420', roughness: 0.92 }));
  ceil.rotation.x = Math.PI / 2; ceil.position.set(0, H, (L0 + L1) / 2); ceil.receiveShadow = false; W.group.add(ceil);

  // Side timber acoustic walls & back/front walls
  const wOpt = { solid: true, nocc: true, shadow: false };
  for (const s of [-1, 1]) {
    addBox(s * (wx + 0.15), H / 2, (L0 + L1) / 2, 0.3, H, L1 - L0, woodWall, wOpt);
    for (let z = 2; z < L1 - 4; z += 3.2) {
      addBox(s * (wx - 0.12), H / 2, z, 0.24, H - 0.5, 0.26, pbr({ color: '#473325', roughness: 0.65 }), { solid: false });
    }
  }
  addBox(0, H / 2, L0 - 0.15, wx * 2, H, 0.3, woodWall, wOpt);
  addBox(0, H / 2, L1 + 0.15, wx * 2, H, 0.3, curtainMat, wOpt);

  // Stepped velvet seating rows sloping gently down toward the stage
  for (let i = 0; i < 8; i++) {
    const rz = 4.5 + i * 2.8;
    const ry = Math.max(0.2, 3.2 - i * 0.38);
    for (const sx of [-1, 1]) {
      addBox(sx * 5.2, ry / 2, rz, 6.2, ry, 2.5, carpetMat, { solid: true });
      addBox(sx * 5.2, ry + 0.42, rz + 0.3, 5.8, 0.72, 0.52, seatMat, { solid: true });
    }
  }

  // Grand raised oak stage at far end with velvet side curtains & concert piano
  addBox(0, 0.65, 33.8, wx * 2 - 1, 1.3, 8.6, stageMat, { landable: true });
  addBox(-7.4, 4.9, 30.2, 3.6, 8.0, 0.5, curtainMat, { solid: true, nocc: true });
  addBox(7.4, 4.9, 30.2, 3.6, 8.0, 0.5, curtainMat, { solid: true, nocc: true });
  // Concert grand piano silhouette on stage left
  const pianoMat = pbr({ color: '#1b1a1a', roughness: 0.14, metalness: 0.2, envMapIntensity: 1.5 });
  addBox(-3.6, 1.85, 33.2, 1.7, 0.85, 2.4, pianoMat, { landable: true });
  addBox(-3.6, 2.45, 33.0, 1.65, 0.06, 2.0, pianoMat, { solid: false });
  // Soft footlights
  for (let x = -5; x <= 5; x += 2.5) {
    const fl = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 8), new THREE.MeshBasicMaterial({ color: 0xffebc4 }));
    fl.position.set(x, 1.36, 29.7); W.group.add(fl);
  }

  // Suspended acoustic reflector wood clouds + warm stage wash
  // Suspended acoustic reflector wood clouds + muted Inter-House cloth banners
  const houseCols = ['#2b3e54', '#2e523e', '#6d3538', '#9e7c3e'];
  for (let i = 0; i < 4; i++) {
    const bx = i < 2 ? -8.6 : 8.6;
    const bz = i % 2 === 0 ? 11.0 : 20.0;
    addBox(bx, 6.2, bz, 0.08, 2.2, 0.85, pbr({ color: houseCols[i], roughness: 0.92 }), { solid: false });
  }
  for (const cz of [10, 18, 26]) {
    addBox(0, 7.6, cz, 9.2, 0.14, 3.2, stageMat, { solid: false, shadow: false, recv: false });
    addCyl(-3.6, cz, 0.02, 7.6, H, brassMat, { solid: false, shadow: false });
    addCyl(3.6, cz, 0.02, 7.6, H, brassMat, { solid: false, shadow: false });
  }
  const wash = new THREE.SpotLight(0xffe4bc, 3.2, 42, Math.PI * 0.28, 0.65);
  wash.position.set(0, 8.4, 24); wash.target.position.set(0, 1.3, 33.5);
  W.group.add(wash, wash.target);

  addThermal(0, 29.5, 3.2, 2.5, 1.4, 7.2, null, 'stage');

  for (const dist of [10, 20, 30, 36]) addDistMark(W.def.start.z + dist, dist >= 29 ? 1.31 : 0.02, `${dist}m`, 2.8);
  const tz = W.def.start.z + W.def.goal;
  const targetMesh = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 4.2), new THREE.MeshBasicMaterial({ map: getLandingMatTex('STAGE MARK'), transparent: true, opacity: 0.82, depthWrite: false }));
  targetMesh.rotation.x = -Math.PI / 2; targetMesh.rotation.z = Math.PI; targetMesh.position.set(0, 1.315, tz); W.group.add(targetMesh);
  W.targetZone = { x: 0, z: tz, r: 2.2 };
  addBestPin(W.bestDist, 0);
  W.groundKind = () => 'land';
}

// ================= 10. The Gymnasium =================
function buildGym(W, { addBox, addCyl, addThermal, addDistMark, addBestPin }) {
  const oak = getOakSet([6, 14]);
  const plaster = getPlasterSet('#dcd8cf', [4, 2]);
  const floorMat = pbr({ map: oak.map, bumpMap: oak.bumpMap, bumpScale: 0.006, color: '#cfa97a', roughness: 0.36, envMapIntensity: 1.15 });
  const wallMat = pbr({ map: plaster.map, roughness: 0.9 });
  const brickMat = pbr({ map: getFacadeSet('brick').map, color: '#ab9480', roughness: 0.88 });
  const steelMat = pbr({ color: '#33383d', metalness: 0.7, roughness: 0.4 });
  const woodMat = pbr({ map: getWalnutSet([2, 1]).map, roughness: 0.72 });

  const L0 = -4.0, L1 = 42.0, wx = 10.5, H = 8.4;
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(wx * 2, L1 - L0), floorMat);
  floor.rotation.x = -Math.PI / 2; floor.position.set(0, 0, (L0 + L1) / 2); floor.receiveShadow = true; W.group.add(floor);
  const ceil = new THREE.Mesh(new THREE.PlaneGeometry(wx * 2, L1 - L0), pbr({ color: '#dedbd3', roughness: 0.95 }));
  ceil.rotation.x = Math.PI / 2; ceil.position.set(0, H, (L0 + L1) / 2); ceil.receiveShadow = false; W.group.add(ceil);

  // Subtle painted hardwood court markings
  const courtOverlay = new THREE.Mesh(new THREE.PlaneGeometry(14, 30), new THREE.MeshBasicMaterial({ map: getCourtTex(), transparent: true, opacity: 0.24, depthWrite: false }));
  courtOverlay.rotation.x = -Math.PI / 2; courtOverlay.position.set(0, 0.005, 19); W.group.add(courtOverlay);

  const wOpt = { solid: true, nocc: true, shadow: false };
  for (const s of [-1, 1]) {
    addBox(s * (wx + 0.15), 2.4, (L0 + L1) / 2, 0.3, 4.8, L1 - L0, brickMat, wOpt);
    addBox(s * (wx + 0.15), 7.6, (L0 + L1) / 2, 0.3, 1.6, L1 - L0, wallMat, wOpt);
    // Bright clerestory ribbon window between y=4.8 and y=6.8
    addBox(s * wx, 5.8, (L0 + L1) / 2, 0.06, 2.0, L1 - L0, new THREE.MeshBasicMaterial({ color: 0xeef4fa }), { solid: false, shadow: false });
    // Wooden stacked gym bleachers
    for (let b = 0; b < 4; b++) {
      addBox(s * (wx - 0.55 - b * 0.65), 0.25 + b * 0.38, 19, 0.62, 0.5 + b * 0.76, 22, woodMat, { landable: true });
    }
  }
  addBox(0, H / 2, L0 - 0.15, wx * 2, H, 0.3, wallMat, wOpt);
  addBox(0, H / 2, L1 + 0.15, wx * 2, H, 0.3, brickMat, wOpt);

  // Exposed dark-steel ceiling trusses + muted inter-house gym banners
  for (let z = 0; z < L1; z += 5.5) {
    addBox(0, H - 0.45, z, wx * 2, 0.24, 0.18, steelMat, { solid: false, shadow: false, recv: false });
    addBox(0, H - 1.1, z, wx * 2, 0.12, 0.14, steelMat, { solid: false, shadow: false, recv: false });
  }
  for (const [bx, col] of [[-6.5, '#2b3e54'], [-2.2, '#2e523e'], [2.2, '#6d3538'], [6.5, '#9e7c3e']]) {
    addBox(bx, H - 2.2, 41.2, 1.35, 2.0, 0.06, pbr({ color: col, roughness: 0.92 }), { solid: false });
  }

  // Far basketball backboard & hoop framing goal end
  addCyl(0, 39.2, 0.1, 0, 3.6, steelMat, { solid: true });
  addBox(0, 3.85, 38.9, 2.1, 1.25, 0.08, pbr({ color: '#f2f0eb', roughness: 0.3 }), { solid: true });
  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.025, 8, 22), pbr({ color: '#9c4e38', metalness: 0.6, roughness: 0.35 }));
  rim.rotation.x = Math.PI / 2; rim.position.set(0, 3.45, 38.55); W.group.add(rim);

  addThermal(-3.2, 16, 2.8, 2.7, 0.5, 6.8, null, 'clerestory');
  addThermal(3.2, 28, 2.8, 2.7, 0.5, 6.8, null, 'clerestory');

  for (const dist of [10, 20, 30, 38]) addDistMark(W.def.start.z + dist, 0.008, `${dist}m`, 4.2, null, true);
  const tz = W.def.start.z + W.def.goal;
  const targetMesh = new THREE.Mesh(new THREE.PlaneGeometry(5.5, 5.5), new THREE.MeshBasicMaterial({ map: getLandingMatTex('COURT MARK'), transparent: true, opacity: 0.78, depthWrite: false }));
  targetMesh.rotation.x = -Math.PI / 2; targetMesh.rotation.z = Math.PI; targetMesh.position.set(0, 0.012, tz); W.group.add(targetMesh);
  W.targetZone = { x: 0, z: tz, r: 3.0 };
  addBestPin(W.bestDist, 0);
  W.groundKind = () => 'land';
}

// ================= 11. The Train Hall =================
function buildStation(W, { addBox, addCyl, addThermal, addDistMark, ground, rng, addTree, addBestPin }) {
  const stone = getTerrazzoSet([8, 28]);
  const gravel = getAsphaltSet([20, 80]);
  const ironMat = pbr({ color: '#2b3033', metalness: 0.78, roughness: 0.38, envMapIntensity: 1.25 });
  const platMat = pbr({ map: stone.map, color: '#beb8ac', roughness: 0.84 });
  const railMat = pbr({ color: '#787a7d', metalness: 0.88, roughness: 0.28 });
  const brassMat = pbr({ color: '#c49d56', metalness: 0.9, roughness: 0.26 });
  const woodMat = pbr({ map: getWalnutSet([1, 1]).map, roughness: 0.75 });
  const glassMat = new THREE.MeshPhysicalMaterial({ color: '#dde8f0', roughness: 0.08, transparent: true, opacity: 0.14, depthWrite: false, side: THREE.DoubleSide });

  const L0 = -4.0, L1 = 62.0, wx = 11.2;
  // Gravel track bed recessed between twin stone platforms
  ground(wx * 2, L1 - L0 + 40, 0, (L0 + L1) / 2, gravel.map, -0.02);
  // Twin steel rails
  for (const tx of [-2.4, -0.9, 0.9, 2.4]) {
    addBox(tx, 0.06, (L0 + L1) / 2 + 20, 0.1, 0.12, L1 - L0 + 40, railMat, { solid: false });
  }
  // Twin elevated stone passenger platforms
  for (const s of [-1, 1]) {
    addBox(s * 7.6, 0.52, (L0 + L1) / 2, 7.2, 1.04, L1 - L0, platMat, { landable: true, nocc: true });
    // Wooden benches & warm brass station lamps along platform
    for (let z = 8; z < L1 - 4; z += 11) {
      addBox(s * 6.8, 1.48, z, 0.6, 0.08, 2.2, woodMat, { landable: true });
      addCyl(s * 5.2, z + 4.5, 0.07, 1.04, 4.4, ironMat, { solid: true });
      const globe = new THREE.Mesh(new THREE.SphereGeometry(0.22, 14, 10), new THREE.MeshBasicMaterial({ color: 0xffefd0 }));
      globe.position.set(s * 5.2, 4.6, z + 4.5); W.group.add(globe);
    }
  }

  // Soaring curved iron vault ribs + glass canopy
  const ribGeo = new THREE.TorusGeometry(wx, 0.18, 8, 32, Math.PI);
  for (let z = L0; z <= L1; z += 6.2) {
    const rib = new THREE.Mesh(ribGeo, ironMat);
    rib.position.set(0, 1.0, z); W.group.add(rib);
  }
  const vault = new THREE.Mesh(new THREE.CylinderGeometry(wx, wx, L1 - L0, 28, 1, true, 0, Math.PI), glassMat);
  vault.rotation.order = 'XYZ'; vault.rotation.z = Math.PI / 2; vault.rotation.y = Math.PI / 2;
  vault.position.set(0, 1.0, (L0 + L1) / 2); W.group.add(vault);

  // Classic muted goldenrod Indian railway station platform signboard + yellow safety coping line
  const stc = document.createElement('canvas'); stc.width = 512; stc.height = 128;
  const stg = stc.getContext('2d');
  stg.fillStyle = '#d4aa48'; stg.fillRect(0, 0, 512, 128);
  stg.strokeStyle = '#22211e'; stg.lineWidth = 6; stg.strokeRect(8, 8, 496, 112);
  stg.fillStyle = '#1d1c1a'; stg.font = '700 38px Inter, sans-serif'; stg.textAlign = 'center';
  stg.fillText('CENTRAL STATION', 256, 62);
  stg.font = '500 20px Inter, sans-serif'; stg.fillText('PLATFORM  01  ·  02', 256, 98);
  const stTex = new THREE.CanvasTexture(stc); stTex.colorSpace = THREE.SRGBColorSpace;
  addBox(-7.4, 3.8, 16.0, 0.14, 0.9, 3.6, pbr({ map: stTex, roughness: 0.55 }), { solid: false });
  for (const s of [-1, 1]) addBox(s * 4.12, 1.045, (L0 + L1) / 2, 0.24, 0.02, L1 - L0, pbr({ color: '#c9a648', roughness: 0.85 }), { solid: false });

  // Hanging vintage brass station clock spanning center track
  addCyl(0, 24.0, 0.03, 7.5, 11.8, ironMat, { solid: false, shadow: false });
  const cRim = new THREE.Mesh(new THREE.TorusGeometry(0.85, 0.07, 10, 32), brassMat);
  cRim.position.set(0, 7.3, 24.0); W.group.add(cRim);
  const cFace = new THREE.Mesh(new THREE.CircleGeometry(0.82, 32), pbr({ map: getClockFaceTex(), roughness: 0.4 }));
  cFace.rotation.y = Math.PI; cFace.position.set(0, 7.3, 23.94); W.group.add(cFace);

  addThermal(0, 20, 4.2, 3.0, 0.5, 9.2, null, 'vault');
  addThermal(0, 40, 4.2, 3.0, 0.5, 9.2, null, 'vault');

  for (const dist of [10, 20, 30, 40, 52]) addDistMark(W.def.start.z + dist, 0.02, `${dist}m`, 4.8);
  const tz = W.def.start.z + W.def.goal;
  const targetMesh = new THREE.Mesh(new THREE.PlaneGeometry(7.2, 7.2), new THREE.MeshBasicMaterial({ map: getLandingMatTex('52M MARK'), transparent: true, opacity: 0.82, depthWrite: false }));
  targetMesh.rotation.x = -Math.PI / 2; targetMesh.rotation.z = Math.PI; targetMesh.position.set(0, 0.04, tz); W.group.add(targetMesh);
  W.targetZone = { x: 0, z: tz, r: 4.0 };
  addBestPin(W.bestDist, 0.05);

  // Open sunlit horizon beyond the train shed portal
  ground(600, 700, 0, 260, getGrassSet([55, 75], '#6b7e54').map, -0.06);
  addHorizonHills(W.group, { centerZ: 180, radius: 340, height: 48, color: '#7d8a82', seed: 109, layers: 2 });
  for (let i = 0; i < 14; i++) addTree((rng() < 0.5 ? -1 : 1) * (14 + rng() * 34), 70 + rng() * 90, 8 + rng() * 5, { cypress: i % 3 === 0 });
  W.groundKind = () => 'land';
}

// ================= 12. The Corridor (After-Bell Locker Hallway) =================
function buildCorridor(W, { addBox, addCyl, addThermal, addDistMark, ground, rng, addTree, addBestPin }) {
  const terrazzo = getTerrazzoSet([3, 18]);
  const plaster = getPlasterSet('#e8e1d4', [4, 2]);
  const oak = getOakSet([1, 1]);
  const walnut = getWalnutSet([1, 1]);

  const floorMat = pbr({ map: terrazzo.map, color: '#c4beb2', roughness: 0.38, envMapIntensity: 1.15 });
  const wallMat = pbr({ map: plaster.map, roughness: 0.92 });
  const lockerMat = pbr({ color: '#5b6c67', roughness: 0.48, metalness: 0.55, envMapIntensity: 1.1 });
  const lockerDark = pbr({ color: '#394340', roughness: 0.65, metalness: 0.5 });
  const doorMat = pbr({ map: oak.map, roughness: 0.62 });
  const woodMat = pbr({ map: walnut.map, roughness: 0.65 });
  const brassMat = pbr({ color: '#b99556', metalness: 0.88, roughness: 0.28 });

  const L0 = -3.8, L1 = 38.0, wx = 3.6, H = 3.85;
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(wx * 2, L1 - L0), floorMat);
  floor.rotation.x = -Math.PI / 2; floor.position.set(0, 0, (L0 + L1) / 2); floor.receiveShadow = true; W.group.add(floor);
  const ceil = new THREE.Mesh(new THREE.PlaneGeometry(wx * 2, L1 - L0), pbr({ color: '#f0ece4', roughness: 0.95 }));
  ceil.rotation.x = Math.PI / 2; ceil.position.set(0, H, (L0 + L1) / 2); ceil.receiveShadow = false; W.group.add(ceil);

  const wOpt = { solid: true, nocc: true, shadow: false };
  for (const s of [-1, 1]) {
    addBox(s * (wx + 0.15), H / 2, (L0 + L1) / 2, 0.3, H, L1 - L0, wallMat, wOpt);
    addBox(s * (wx - 0.02), 0.58, (L0 + L1) / 2, 0.04, 1.16, L1 - L0, woodMat, { solid: false });
  }
  addBox(0, H / 2, L0 - 0.15, wx * 2, H, 0.3, wallMat, wOpt);

  // Far exit wall with sunlit double glass courtyard doors
  const fz = L1 + 0.15;
  addBox(0, 3.25, fz, wx * 2, 1.2, 0.3, wallMat, wOpt);
  addBox(-2.7, 1.4, fz, 1.8, 2.8, 0.3, wallMat, wOpt);
  addBox(2.7, 1.4, fz, 1.8, 2.8, 0.3, wallMat, wOpt);
  addBox(0, 2.62, L1, 3.6, 0.08, 0.34, woodMat, { solid: false });

  // Banks of slatted steel student lockers + classroom doors alternating along hallway
  for (let z = 3.2; z < L1 - 3; z += 5.4) {
    // Left wall: steel lockers (5 doors per bank)
    for (let k = 0; k < 5; k++) {
      const lz = z + k * 0.58;
      const open = (z > 12 && z < 16 && k === 2);
      addBox(-wx + 0.28, 1.0, lz, 0.52, 2.0, 0.55, lockerMat, { solid: true, nocc: true });
      // ventilation louver lines
      addBox(-wx + 0.545, 1.65, lz, 0.015, 0.22, 0.32, lockerDark, { solid: false });
      addBox(-wx + 0.545, 0.38, lz, 0.015, 0.16, 0.32, lockerDark, { solid: false });
      if (open) {
        addBox(-wx + 0.82, 1.0, lz - 0.24, 0.52, 1.94, 0.04, lockerMat, { solid: false });
      }
      addBox(-wx + 0.55, 1.05, lz + 0.18, 0.02, 0.1, 0.025, brassMat, { solid: false });
    }
    // Right wall: classroom door + frosted transom glass
    addBox(wx - 0.04, 1.15, z + 1.0, 0.08, 2.3, 1.18, doorMat, { solid: false });
    addBox(wx - 0.06, 1.55, z + 1.0, 0.04, 0.65, 0.56, pbr({ color: '#e6eff2', roughness: 0.2 }), { solid: false });
    addBox(wx - 0.06, 2.75, z + 1.0, 0.05, 0.55, 1.18, new THREE.MeshBasicMaterial({ color: 0xfff5e0 }), { solid: false });
  }

  // Hanging brass corridor globe lamps
  for (let z = 6; z < L1 - 2; z += 7.5) {
    addCyl(0, z, 0.012, 3.25, H, woodMat, { solid: false, shadow: false });
    const g = new THREE.Mesh(new THREE.SphereGeometry(0.14, 14, 10), new THREE.MeshBasicMaterial({ color: 0xfff3db }));
    g.position.set(0, 3.16, z); W.group.add(g);
  }

  // Subtle golden sunbeam streaks crossing the hallway floor
  const sunbeamMat = new THREE.MeshBasicMaterial({ map: getSunbeamTex(), color: 0xfff0d0, transparent: true, opacity: 0.34, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending });
  for (const bz of [9, 19, 29]) {
    const beam = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 5.8), sunbeamMat);
    beam.position.set(1.2, 1.75, bz); beam.rotation.set(0.12, 0.2, 0.72); W.group.add(beam);
  }
  // Classic corridor wooden classroom nameplates, brass school bell & steel water-cooler unit
  const labels = ['STD VIII-A', 'STD VIII-B', 'STD IX-A', 'STD IX-B', 'STAFF ROOM', 'OFFICE'];
  labels.forEach((lbl, idx) => {
    const z = 4.2 + idx * 5.4;
    if (z > L1 - 3) return;
    const lc = document.createElement('canvas'); lc.width = 256; lc.height = 64;
    const lg = lc.getContext('2d'); lg.fillStyle = '#33271e'; lg.fillRect(0, 0, 256, 64);
    lg.strokeStyle = '#c29e5a'; lg.lineWidth = 3; lg.strokeRect(4, 4, 248, 56);
    lg.fillStyle = '#efe5cf'; lg.font = '600 22px Inter, sans-serif'; lg.textAlign = 'center'; lg.fillText(lbl, 128, 40);
    const lt = new THREE.CanvasTexture(lc); lt.colorSpace = THREE.SRGBColorSpace;
    addBox(wx - 0.06, 2.48, z, 0.04, 0.26, 0.92, pbr({ map: lt, roughness: 0.5 }), { solid: false });
  });
  // Hanging brass school bell near exit
  const bell = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.22, 16, 1, true), brassMat);
  bell.position.set(wx - 0.28, 1.95, 34.5); W.group.add(bell);
  // Stainless-steel drinking water cooler
  addBox(-wx + 0.36, 0.78, 33.8, 0.62, 1.56, 0.74, pbr({ color: '#afb4b8', metalness: 0.85, roughness: 0.28 }), { solid: true, nocc: true });

  addThermal(0, 18, 2.0, 2.5, 0.4, 3.4, null, 'corridor');

  for (const dist of [5, 10, 15, 20, 25, 30, 34]) addDistMark(W.def.start.z + dist, 0.004, `${dist}m`, 2.4, null, true);
  const tz = W.def.start.z + W.def.goal;
  const targetMesh = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 3.2), new THREE.MeshBasicMaterial({ map: getLandingMatTex('EXIT MARK'), transparent: true, opacity: 0.8, depthWrite: false }));
  targetMesh.rotation.x = -Math.PI / 2; targetMesh.rotation.z = Math.PI; targetMesh.position.set(0, 0.008, tz); W.group.add(targetMesh);
  W.targetZone = { x: 0, z: tz, r: 1.7 };
  addBestPin(W.bestDist, 0);

  ground(400, 600, 0, 150, getGrassSet([50, 70], '#6b7e54').map, -0.05);
  for (let i = 0; i < 10; i++) addTree((rng() - 0.5) * 32, 46 + rng() * 55, 7 + rng() * 4, { cypress: i % 2 === 0 });
  W.groundKind = () => 'land';
}

// ================= 13. The Canteen (Lunch Break) =================
function buildCanteen(W, { addBox, addCyl, addThermal, addDistMark, ground, rng, addTree, addBestPin }) {
  const c = document.createElement('canvas'); c.width = 256; c.height = 256;
  const g = c.getContext('2d');
  for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) {
    g.fillStyle = (x + y) % 2 ? '#dcd6ca' : '#b8afa0';
    g.fillRect(x * 64, y * 64, 64, 64);
  }
  const tileTex = new THREE.CanvasTexture(c); tileTex.colorSpace = THREE.SRGBColorSpace;
  tileTex.wrapS = tileTex.wrapT = THREE.RepeatWrapping; tileTex.repeat.set(6, 16);

  // Handwritten chalkboard canteen menu
  const mc = document.createElement('canvas'); mc.width = 512; mc.height = 256;
  const mg = mc.getContext('2d');
  mg.fillStyle = '#2d3731'; mg.fillRect(0, 0, 512, 256);
  mg.fillStyle = 'rgba(240,238,230,0.82)'; mg.font = '600 28px Georgia, serif'; mg.textAlign = 'center';
  mg.fillText('TODAY\'S MENU', 256, 48);
  mg.font = 'italic 22px Georgia, serif'; mg.textAlign = 'left';
  ['Samosa & Chutney .......... 10', 'Vada Pav .......................... 15', 'Bread Pakora ................... 15', 'Cutting Chai ..................... 10'].forEach((t, i) => {
    mg.fillText(t, 64, 102 + i * 38);
  });
  const menuTex = new THREE.CanvasTexture(mc); menuTex.colorSpace = THREE.SRGBColorSpace;

  const floorMat = pbr({ map: tileTex, roughness: 0.56 });
  const wallMat = pbr({ map: getPlasterSet('#ede6d8', [4, 2]).map, roughness: 0.92 });
  const oakMat = pbr({ map: getOakSet([1, 1]).map, roughness: 0.58 });
  const steelMat = pbr({ color: '#9fa4a8', metalness: 0.85, roughness: 0.28 });
  const darkMat = pbr({ color: '#2e3133', metalness: 0.72, roughness: 0.36 });
  const trayMat = pbr({ color: '#7a8a78', roughness: 0.55 });

  const L0 = -3.8, L1 = 33.0, wx = 7.2, H = 4.4;
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(wx * 2, L1 - L0), floorMat);
  floor.rotation.x = -Math.PI / 2; floor.position.set(0, 0, (L0 + L1) / 2); floor.receiveShadow = true; W.group.add(floor);
  const ceil = new THREE.Mesh(new THREE.PlaneGeometry(wx * 2, L1 - L0), pbr({ color: '#f2ede4', roughness: 0.96 }));
  ceil.rotation.x = Math.PI / 2; ceil.position.set(0, H, (L0 + L1) / 2); ceil.receiveShadow = false; W.group.add(ceil);

  const wOpt = { solid: true, nocc: true, shadow: false };
  addBox(wx + 0.15, H / 2, (L0 + L1) / 2, 0.3, H, L1 - L0, wallMat, wOpt);
  addBox(0, H / 2, L0 - 0.15, wx * 2, H, 0.3, wallMat, wOpt);

  // Garden windows on left (-X)
  addBox(-wx - 0.15, 0.5, (L0 + L1) / 2, 0.32, 1.0, L1 - L0, wallMat, wOpt);
  addBox(-wx - 0.15, H - 0.28, (L0 + L1) / 2, 0.32, 0.56, L1 - L0, wallMat, wOpt);
  for (let z = L0 + 0.6; z <= L1; z += 4.6) addBox(-wx - 0.15, H / 2, z, 0.4, H, 0.52, wallMat, wOpt);

  // Serving counter along right (+X) wall + chalkboard menu
  addBox(wx - 1.0, 0.52, 15.0, 1.8, 1.04, 16.0, pbr({ color: '#dfd7c8', roughness: 0.68 }), { landable: true });
  addBox(wx - 1.0, 1.06, 15.0, 1.9, 0.06, 16.2, steelMat, { landable: true });
  addBox(wx - 0.08, 2.55, 15.0, 0.06, 1.6, 3.6, pbr({ map: menuTex, roughness: 0.88 }), { solid: false });

  // Rows of wooden cafeteria tables with benches & lunch trays
  for (const tz of [6.0, 11.4, 16.8, 22.2, 27.6]) {
    for (const tx of [-3.6, 2.2]) {
      addBox(tx, 0.74, tz, 2.2, 0.05, 0.9, oakMat, { landable: true });
      addBox(tx, 0.44, tz - 0.68, 2.0, 0.04, 0.3, oakMat, { landable: true });
      addBox(tx, 0.44, tz + 0.68, 2.0, 0.04, 0.3, oakMat, { landable: true });
      for (const lx of [-0.85, 0.85]) addBox(tx + lx, 0.36, tz, 0.06, 0.72, 0.65, darkMat, { solid: false });
      if (rng() < 0.7) addBox(tx + (rng() - 0.5) * 0.9, 0.78, tz + (rng() - 0.5) * 0.25, 0.38, 0.02, 0.28, trayMat, { solid: false });
    }
  }

  // Far exit terrace frame
  const fz = L1 + 0.15;
  addBox(0, 0.4, fz, wx * 2, 0.8, 0.3, wallMat, wOpt);
  addBox(0, 3.9, fz, wx * 2, 1.0, 0.3, wallMat, wOpt);
  addBox(-5.0, 2.1, fz, 4.4, 2.6, 0.3, wallMat, wOpt);
  addBox(5.0, 2.1, fz, 4.4, 2.6, 0.3, wallMat, wOpt);

  addThermal(3.8, 15.0, 2.6, 2.8, 1.1, 3.9, null, 'kitchen');

  for (const dist of [5, 10, 15, 20, 25, 30]) addDistMark(W.def.start.z + dist, 0.004, `${dist}m`, 2.6, null, true);
  const tz = W.def.start.z + W.def.goal;
  const targetMesh = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 3.4), new THREE.MeshBasicMaterial({ map: getLandingMatTex('TARGET ZONE'), transparent: true, opacity: 0.78, depthWrite: false }));
  targetMesh.rotation.x = -Math.PI / 2; targetMesh.rotation.z = Math.PI; targetMesh.position.set(0, 0.008, tz); W.group.add(targetMesh);
  W.targetZone = { x: 0, z: tz, r: 1.8 };
  addBestPin(W.bestDist, 0);

  ground(450, 650, -18, 160, getGrassSet([50, 70], '#657a52').map, -0.05);
  for (let i = 0; i < 12; i++) addTree(-11 - rng() * 20, rng() * 44, 7 + rng() * 4, { cypress: i % 3 === 0 });
  W.groundKind = () => 'land';
}

// ================= 14. The Music Room =================
function buildMusicRoom(W, { addBox, addCyl, addThermal, addDistMark, ground, rng, addTree, addBestPin }) {
  const parquet = getParquetSet([5, 14]);
  const walnut = getWalnutSet([2, 2]);
  const oak = getOakSet([1, 1]);
  const floorMat = pbr({ map: parquet.map, bumpMap: parquet.bumpMap, bumpScale: 0.008, roughnessMap: parquet.roughnessMap, roughness: 0.46 });
  const wallMat = pbr({ map: getPlasterSet('#e6dfd2', [4, 2]).map, roughness: 0.92 });
  const slatMat = pbr({ map: walnut.map, roughness: 0.62 });
  const pianoMat = pbr({ color: '#422c1e', map: walnut.map, roughness: 0.24, envMapIntensity: 1.3 });
  const steelMat = pbr({ color: '#262729', metalness: 0.78, roughness: 0.36 });
  const sheetMat = pbr({ color: '#f4f0e7', roughness: 0.9 });

  const L0 = -3.8, L1 = 30.0, wx = 6.2, H = 4.6;
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(wx * 2, L1 - L0), floorMat);
  floor.rotation.x = -Math.PI / 2; floor.position.set(0, 0, (L0 + L1) / 2); floor.receiveShadow = true; W.group.add(floor);
  const ceil = new THREE.Mesh(new THREE.PlaneGeometry(wx * 2, L1 - L0), pbr({ color: '#eee8de', roughness: 0.95 }));
  ceil.rotation.x = Math.PI / 2; ceil.position.set(0, H, (L0 + L1) / 2); ceil.receiveShadow = false; W.group.add(ceil);

  const wOpt = { solid: true, nocc: true, shadow: false };
  addBox(wx + 0.15, H / 2, (L0 + L1) / 2, 0.3, H, L1 - L0, wallMat, wOpt);
  addBox(0, H / 2, L0 - 0.15, wx * 2, H, 0.3, wallMat, wOpt);
  // Acoustic vertical walnut slats on right wall
  for (let z = 0; z < L1 - 1; z += 0.7) {
    addBox(wx - 0.05, 2.0, z, 0.07, 3.6, 0.16, slatMat, { solid: false });
  }
  // Tall afternoon windows on left wall
  addBox(-wx - 0.15, 0.5, (L0 + L1) / 2, 0.32, 1.0, L1 - L0, wallMat, wOpt);
  addBox(-wx - 0.15, H - 0.3, (L0 + L1) / 2, 0.32, 0.6, L1 - L0, wallMat, wOpt);
  for (let z = L0 + 0.6; z <= L1; z += 4.6) addBox(-wx - 0.15, H / 2, z, 0.4, H, 0.52, wallMat, wOpt);

  // Upright oak piano at front right corner + classic harmonium & tabla on woven cotton durrie!
  addBox(3.4, 0.68, 25.0, 0.72, 1.36, 1.85, pianoMat, { landable: true });
  addBox(2.96, 0.78, 25.0, 0.24, 0.06, 1.56, sheetMat, { solid: false });
  addBox(2.4, 0.28, 25.0, 0.38, 0.56, 0.85, pbr({ map: oak.map, roughness: 0.6 }), { landable: true });
  // Woven Indian cotton durrie mat on front-left floor
  addBox(-3.6, 0.01, 24.4, 3.0, 0.02, 2.4, pbr({ color: '#7a4b3f', roughness: 0.96 }), { solid: false });
  // Wooden harmonium box + brass bellows handle
  addBox(-3.9, 0.17, 24.4, 0.64, 0.32, 0.42, pianoMat, { landable: true });
  addBox(-3.9, 0.34, 24.45, 0.56, 0.03, 0.14, sheetMat, { solid: false });
  // Tabla pair (dayan wooden drum + bayan metal drum)
  addCyl(-2.95, 24.1, 0.12, 0.02, 0.3, pbr({ color: '#8f6239', roughness: 0.62 }), { solid: false });
  addCyl(-2.95, 24.5, 0.15, 0.02, 0.27, pbr({ color: '#b4b8bc', metalness: 0.82, roughness: 0.28 }), { solid: false });

  // Rows of slender music stands holding white sheet music pages + wooden chairs flanking aisle
  for (let r = 0; r < 5; r++) {
    const mz = 5.2 + r * 4.2;
    for (const mx of [-3.4, -2.1, 2.1, 3.4]) {
      addCyl(mx, mz, 0.015, 0, 1.08, steelMat, { solid: false });
      const desk = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.34, 0.02), sheetMat);
      desk.position.set(mx, 1.18, mz); desk.rotation.x = -0.55; desk.rotation.y = mx < 0 ? 0.2 : -0.2;
      W.group.add(desk);
      addBox(mx, 0.44, mz - 0.58, 0.4, 0.04, 0.38, pbr({ map: oak.map, roughness: 0.6 }), { solid: false });
    }
  }

  // Far window portal
  const fz = L1 + 0.15;
  addBox(0, 0.36, fz, wx * 2, 0.72, 0.3, wallMat, wOpt);
  addBox(0, 4.0, fz, wx * 2, 1.2, 0.3, wallMat, wOpt);
  addBox(-4.2, 2.1, fz, 4.0, 2.8, 0.3, wallMat, wOpt);
  addBox(4.2, 2.1, fz, 4.0, 2.8, 0.3, wallMat, wOpt);

  addThermal(-2.5, 14.0, 2.0, 2.6, 0.5, 4.0, null, 'window');

  for (const dist of [5, 10, 15, 20, 25, 28]) addDistMark(W.def.start.z + dist, 0.004, `${dist}m`, 2.6);
  const tz = W.def.start.z + W.def.goal;
  const targetMesh = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 3.4), new THREE.MeshBasicMaterial({ map: getLandingMatTex('TARGET ZONE'), transparent: true, opacity: 0.78, depthWrite: false }));
  targetMesh.rotation.x = -Math.PI / 2; targetMesh.rotation.z = Math.PI; targetMesh.position.set(0, 0.008, tz); W.group.add(targetMesh);
  W.targetZone = { x: 0, z: tz, r: 1.8 };
  addBestPin(W.bestDist, 0);

  ground(450, 650, -18, 160, getGrassSet([50, 70], '#657a52').map, -0.05);
  for (let i = 0; i < 12; i++) addTree(-11 - rng() * 20, rng() * 44, 7 + rng() * 4, { cypress: i % 2 === 0 });
  W.groundKind = () => 'land';
}

// ================= 15. The Terrace (After-Exams School Rooftop) =================
function buildTerrace(W, { addBox, addCyl, addThermal, addDistMark, ground, rng, addTree, addBestPin }) {
  const conc = pbr({ map: getTerrazzoSet([6, 6]).map, color: '#c4beb3', roughness: 0.88 });
  const brick = pbr({ map: getFacadeSet('brick').map, roughness: 0.88 });
  const woodMat = pbr({ map: getOakSet([1, 1]).map, roughness: 0.74 });
  const steelMat = pbr({ color: '#3b3e42', metalness: 0.72, roughness: 0.4 });
  const tankMat = pbr({ color: '#353c42', roughness: 0.55 });

  // Vast sunlit ground yard & horizon hills below rooftop terrace
  ground(900, 1200, 0, 320, getGrassSet([70, 95], '#6b7e54').map, -0.04);
  addHorizonHills(W.group, { centerZ: 180, radius: 420, height: 52, color: '#837c7a', seed: 121, layers: 2 });

  // Main school rooftop block (launch terrace at y = 11.6m)
  addBox(0, 5.8, -1, 22, 11.6, 18, brick, { cell: 4, nocc: true });
  addBox(0, 11.65, -1, 22.4, 0.16, 18.4, conc, { landable: true, nocc: true });
  // Low concrete parapet rim
  addBox(-10.8, 12.15, -1, 0.4, 1.0, 18, conc, { solid: false });
  addBox(10.8, 12.15, -1, 0.4, 1.0, 18, conc, { solid: false });
  // Rooftop Sintex-style ribbed dark water tanks, stairwell mumty room & wooden bench
  addBox(-6.6, 13.0, -7.8, 3.6, 2.7, 3.2, pbr({ color: '#dfd8cb', roughness: 0.9 }), { solid: true, nocc: true });
  addBox(-6.6, 12.6, -6.18, 1.0, 1.9, 0.08, pbr({ color: '#5c6b66', roughness: 0.6 }), { solid: false });
  addCyl(-2.6, -5.8, 1.22, 11.7, 13.95, tankMat, { solid: true });
  addCyl(0.4, -5.8, 1.22, 11.7, 13.95, tankMat, { solid: true });
  for (const ry of [12.3, 12.85, 13.4]) {
    for (const tx of [-2.6, 0.4]) {
      const rib = new THREE.Mesh(new THREE.TorusGeometry(1.23, 0.04, 6, 24), tankMat);
      rib.rotation.x = Math.PI / 2; rib.position.set(tx, ry, -5.8); W.group.add(rib);
    }
  }
  addBox(6.5, 12.1, -3.5, 2.4, 0.1, 0.56, woodMat, { landable: true });

  // Festive muted linen bunting / pennants strung overhead above terrace edge
  const bCols = ['#d9d2c4', '#9aa69a', '#b89476', '#8d9eb0'];
  for (let i = 0; i < 12; i++) {
    const px = -8.5 + i * 1.55;
    const flag = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.42, 3), pbr({ color: bCols[i % 4], roughness: 0.9, side: THREE.DoubleSide }));
    flag.rotation.x = Math.PI; flag.position.set(px, 14.3 - Math.sin((i / 11) * Math.PI) * 0.45, 7.6);
    W.group.add(flag);
  }
  addCyl(-9.2, 7.6, 0.06, 11.7, 14.8, steelMat, { solid: false });
  addCyl(9.2, 7.6, 0.06, 11.7, 14.8, steelMat, { solid: false });

  // Courtyard avenue of oak/pine trees + neighboring campus buildings stretching toward the 130m goal
  for (let z = 24; z < 210; z += 20) {
    addTree(-14 - rng() * 14, z, 8 + rng() * 5, { cypress: rng() < 0.4, autumn: rng() < 0.45 });
    addTree(14 + rng() * 14, z + 6, 8 + rng() * 5, { cypress: rng() < 0.4, autumn: rng() < 0.45 });
  }
  addBox(-34, 6, 70, 18, 12, 30, brick, { cell: 4 });
  addBox(36, 7, 110, 20, 14, 28, pbr({ map: getFacadeSet('concrete').map, roughness: 0.86 }), { cell: 4 });

  addThermal(0, 44, 8.5, 3.3, 0, 38, null, 'evening');
  addThermal(-3, 92, 9.0, 3.4, 0, 42, null, 'evening');

  for (const d of [25, 50, 75, 100, 130]) addDistMark(d, 0.02, `${d}m`, 8.2);
  const tMesh = new THREE.Mesh(new THREE.PlaneGeometry(14, 14), new THREE.MeshBasicMaterial({ map: getLandingMatTex('130M MARK'), transparent: true, opacity: 0.8, depthWrite: false }));
  tMesh.rotation.x = -Math.PI / 2; tMesh.rotation.z = Math.PI; tMesh.position.set(0, 0.04, 130); W.group.add(tMesh);
  W.targetZone = { x: 0, z: 130, r: 7.5 };
  addBestPin(W.bestDist, 0.04);
  W.groundKind = () => 'land';
}
