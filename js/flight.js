// Realistic, forgiving paper-plane aerodynamics.
// Lift and drag follow a trimmed CL(alpha) polar with gentle stall behavior,
// weathervane directional stability, coordinated banked turns, and smooth warm drafts.

export const G = 5.6;
const DEG = Math.PI / 180;

export const DESIGNS = [
  {
    id: 'dart', name: 'Classic Dart', tag: 'Balanced fold · true line, predictable glide',
    fold: { inset: 0.36, dihedral: 11 },
    aero: { kL: 0.112, cd0: 0.042, kInd: 0.052, clA: 5.2, cl0: 0.28, stall: 18, trim: 5.2, stab: 6.5, agil: 4.2, bank: 48, mass: 1.0 },
    stats: { speed: 3, glide: 3.5, stability: 4, agility: 3 },
  },
  {
    id: 'needle', name: 'Narrow Needle', tag: 'Deep keel · cuts wind, fast flat arc',
    fold: { inset: 0.60, dihedral: 2 },
    aero: { kL: 0.094, cd0: 0.032, kInd: 0.068, clA: 4.8, cl0: 0.22, stall: 16, trim: 3.8, stab: 8.5, agil: 3.5, bank: 42, mass: 1.22 },
    stats: { speed: 5, glide: 2.5, stability: 5, agility: 2 },
  },
  {
    id: 'albatross', name: 'Wide Glider', tag: 'Broad wing · effortless float in light drafts',
    fold: { inset: 0.19, dihedral: 7 },
    aero: { kL: 0.152, cd0: 0.046, kInd: 0.036, clA: 5.8, cl0: 0.33, stall: 19, trim: 5.8, stab: 5.0, agil: 3.1, bank: 44, mass: 0.86 },
    stats: { speed: 2.5, glide: 5, stability: 3.5, agility: 2.5 },
  },
  {
    id: 'delta', name: 'Swept Delta', tag: 'High dihedral · agile bank and quick flare',
    fold: { inset: 0.45, dihedral: 21 },
    aero: { kL: 0.118, cd0: 0.050, kInd: 0.056, clA: 5.1, cl0: 0.26, stall: 20, trim: 5.0, stab: 5.8, agil: 7.2, bank: 64, mass: 0.94 },
    stats: { speed: 4, glide: 2.8, stability: 2.5, agility: 5 },
  },
];

export const designById = (id) => DESIGNS.find((d) => d.id === id) || DESIGNS[0];

export function aeroFor(design, clip = 0) {
  const a = { ...design.aero };
  const m = a.mass * (1 + 0.30 * clip);
  a.kL = a.kL / (1 + 0.28 * clip);
  a.trim = a.trim - 2.0 * clip;
  a.stab = a.stab * (1 + 0.38 * clip);
  a.agil = a.agil * (1 - 0.12 * clip);
  a.cd0 = a.cd0 * (1 + 0.04 * clip);
  a.m = m;
  return a;
}

export function createFlight(design, clip = 0) {
  return {
    a: aeroFor(design, clip),
    x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0,
    psi: 0, theta: 0, phi: 0, t: 0,
    alpha: 0, speed: 0, cl: 0, stalled: false,
    fx: 0, fy: 0, fz: 1, ux: 0, uy: 1, uz: 0, rx: 1, ry: 0, rz: 0,
  };
}

export function launch(S, { x, y, z, yaw, pitch, speed }) {
  S.x = x; S.y = y; S.z = z; S.psi = yaw; S.theta = pitch; S.phi = 0; S.t = 0;
  S.vx = Math.sin(yaw) * Math.cos(pitch) * speed;
  S.vy = Math.sin(pitch) * speed;
  S.vz = Math.cos(yaw) * Math.cos(pitch) * speed;
  axes(S);
}

function axes(S) {
  const sp = Math.sin(S.psi), cp = Math.cos(S.psi), st = Math.sin(S.theta), ct = Math.cos(S.theta);
  const fx = sp * ct, fy = st, fz = cp * ct;
  const r0x = -cp, r0z = sp;
  let u0x = -r0z * fy, u0y = r0z * fx - r0x * fz, u0z = r0x * fy;
  const ul = Math.hypot(u0x, u0y, u0z) || 1;
  u0x /= ul; u0y /= ul; u0z /= ul;
  const cf = Math.cos(S.phi), sf = Math.sin(S.phi);
  S.fx = fx; S.fy = fy; S.fz = fz;
  S.ux = u0x * cf + r0x * sf; S.uy = u0y * cf; S.uz = u0z * cf + r0z * sf;
  S.rx = r0x * cf - u0x * sf; S.ry = -u0y * sf; S.rz = r0z * cf - u0z * sf;
}

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const angDiff = (a, b) => {
  let d = (b - a) % (Math.PI * 2);
  if (d > Math.PI) d -= Math.PI * 2;
  if (d < -Math.PI) d += Math.PI * 2;
  return d;
};

function liftCoeff(a, alpha) {
  const al = alpha / DEG, st = a.stall;
  if (Math.abs(al) <= st) return a.cl0 + a.clA * alpha;
  const sgn = Math.sign(al);
  const peak = a.cl0 + a.clA * st * DEG * sgn;
  const over = (Math.abs(al) - st) / 11;
  return peak * (1 - 0.58 * clamp(over, 0, 1));
}

export function stepFlight(S, input, air, dt) {
  const a = S.a;
  const w = air(S.x, S.y, S.z, S.t);
  const vax = S.vx - w[0], vay = S.vy - w[1], vaz = S.vz - w[2];
  const s = Math.hypot(vax, vay, vaz);
  S.speed = s;
  if (s > 0.05) {
    const hs = Math.hypot(vax, vaz);
    if (hs > 0.4) S.psi += angDiff(S.psi, Math.atan2(vax, vaz)) * Math.min(1, a.stab * dt);
    const gamma = Math.asin(clamp(vay / s, -1, 1));
    const pitchIn = clamp(input.pitch || 0, -1, 1);
    const alphaCmd = (a.trim + (pitchIn > 0 ? pitchIn * (a.stall + 2.5 - a.trim) : pitchIn * 10)) * DEG;
    S.theta += (gamma + alphaCmd - S.theta) * Math.min(1, 5.5 * dt);
    S.theta = clamp(S.theta, -1.35, 1.35);

    const rollTarget = clamp(input.roll || 0, -1, 1) * a.bank * DEG;
    S.phi += (rollTarget - S.phi) * Math.min(1, a.agil * dt);
    axes(S);

    const alpha = S.theta - gamma;
    S.alpha = alpha;
    const cl = liftCoeff(a, alpha);
    S.cl = cl;
    S.stalled = Math.abs(alpha / DEG) > a.stall;
    const stallDrag = S.stalled ? 0.2 * clamp((Math.abs(alpha / DEG) - a.stall) / 8, 0, 1) : 0;
    const cd = a.cd0 + a.kInd * cl * cl + stallDrag;

    const nx = vax / s, ny = vay / s, nz = vaz / s;
    const dot = S.ux * nx + S.uy * ny + S.uz * nz;
    let lx = S.ux - dot * nx, ly = S.uy - dot * ny, lz = S.uz - dot * nz;
    const ll = Math.hypot(lx, ly, lz) || 1;
    lx /= ll; ly /= ll; lz /= ll;
    const q = s * s;
    const L = a.kL * q * cl, D = a.kL * q * cd;
    S.vx += (lx * L - nx * D) * dt;
    S.vy += (ly * L - ny * D - G) * dt;
    S.vz += (lz * L - nz * D) * dt;
  } else {
    S.vy -= G * dt;
    axes(S);
  }
  S.x += S.vx * dt; S.y += S.vy * dt; S.z += S.vz * dt;
  S.t += dt;
}

export function makeAir(world) {
  return (x, y, z, t) => {
    let wx = world.wind[0], wy = 0, wz = world.wind[1];
    if (world.gust) {
      const g = world.gust;
      wx += Math.sin(t * 0.65 + z * 0.045) * g + Math.sin(t * 1.6 + x * 0.09) * g * 0.35;
      wz += Math.cos(t * 0.45 + x * 0.035) * g * 0.5;
      wy += Math.sin(t * 1.1 + z * 0.16) * g * 0.14;
    }
    for (const th of world.thermals) {
      const dx = x - th.x, dz = z - th.z;
      const r2 = (dx * dx + dz * dz) / (th.r * th.r);
      if (r2 < 1 && y > th.y0 && y < th.y1) {
        const h = Math.min(1, (y - th.y0) / 1.8, (th.y1 - y) / 5);
        wy += th.s * Math.pow(1 - r2, 1.35) * h;
        wx += (-dz / th.r) * th.s * 0.1 * (1 - r2);
        wz += (dx / th.r) * th.s * 0.1 * (1 - r2);
      }
    }
    return [wx, wy, wz];
  };
}
