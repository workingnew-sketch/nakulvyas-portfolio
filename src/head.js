// Nakul's head. The shape is measured from drawings of the front and the side, and the same drawings colour it.
// Units: 1 = 100 pixels of the drawing. The eyes are at y = 0, the face looks along +z, and the viewer's right is +x.
import * as THREE from 'three';
import { Build, rgb, vec } from './shapes.js';

const { sin, cos, abs, min, max, exp, PI } = Math;
export const smooth = (a, b, x) => { const t = min(1, max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); }, bell = (x, s) => exp(-((x / s) ** 2));
// A smooth curve through measured points [place, value], places rising.
export const curve = (...pts) => {
  const n = pts.length, m = pts.map((p, i) => { const a = pts[max(0, i - 1)], b = pts[min(n - 1, i + 1)]; return (b[1] - a[1]) / (b[0] - a[0]); });
  return (x) => {
    if (x <= pts[0][0]) return pts[0][1]; if (x >= pts[n - 1][0]) return pts[n - 1][1];
    let i = 0; while (x > pts[i + 1][0]) i++; const [x0, y0] = pts[i], [x1, y1] = pts[i + 1], h = x1 - x0, t = (x - x0) / h, s = 1 - t;
    return y0 * (1 + 2 * t) * s * s + m[i] * h * t * s * s + y1 * t * t * (3 - 2 * t) - m[i + 1] * h * t * t * s;
  };
};

// ---- Measured outlines ----
const TOP = 1.98, MID = -0.25, LIP = -1.3;
const WIDTH = curve([-1.3, 1.34], [-0.8, 1.42], [-0.5, 1.47], [-0.2, 1.54], [0, 1.59], [0.2, 1.64], [0.4, 1.68], [0.7, 1.73], [1, 1.72], [1.3, 1.62], [1.6, 1.34], [1.82, 0.9], [1.98, 0]);
const FRONT = curve([-2.46, 2.16], [-2.36, 2.3], [-2.1, 2.4], [-1.85, 2.33], [-1.68, 2.24], [-1.3, 2.26], [-1.05, 2.27], [-0.8, 2.17], [-0.5, 2.09], [0, 2.03], [0.2, 2.1], [0.4, 2.11], [0.7, 2.02], [1, 1.87], [1.3, 1.66], [1.6, 1.25], [1.82, 0.7], [1.98, MID]);
const BACK = curve([-1.4, -1.32], [-0.9, -1.55], [-0.3, -1.9], [0.2, -2.08], [0.6, -2.13], [1, -2.08], [1.3, -1.92], [1.6, -1.6], [1.82, -1.1], [1.98, MID]);
// The lower edge of the jaw by depth: ear, corner of the jaw, chin.
const JAW = curve([-0.3, -1.38], [0.05, -1.5], [0.27, -1.72], [0.4, -1.86], [0.65, -1.96], [1, -2.08], [1.4, -2.2], [1.8, -2.34], [2.1, -2.42], [2.3, -2.46]);
// Where that same edge is in each drawing.
const EDGE_F = curve([0, -2.42], [0.4, -2.33], [0.7, -2.17], [0.85, -2.05], [1.03, -1.9], [1.2, -1.62]), EDGE_S = curve([0.2, -1.6], [0.4, -1.83], [0.65, -1.95], [1, -2.08], [1.4, -2.24], [1.8, -2.38], [2.3, -2.4]);
const NOSE = curve([-0.94, 0], [-0.88, 0.1], [-0.79, 0.32], [-0.7, 0.46], [-0.6, 0.52], [-0.47, 0.44], [-0.3, 0.3], [-0.15, 0.17], [0, 0.07], [0.2, 0.01], [0.34, 0]), NOSE_W = curve([-0.9, 0.24], [-0.65, 0.23], [-0.4, 0.17], [0, 0.15], [0.3, 0.22]);
const P = 1.88, section = (a, w, f, b) => { const s = abs(sin(a)) / max(w, 0.01), c = cos(a), d = max(0.01, c > 0 ? f - MID : MID - b), r = (s ** P + (abs(c) / d) ** P) ** (-1 / P); return [r * sin(a), MID + r * c]; };

// What sticks out of the smooth face or sinks into it, seen from the front.
function relief(x, y) {
  const s = abs(x), g = (cx, cy, rx, ry) => exp(-(((s - cx) / rx) ** 2) - ((y - cy) / ry) ** 2);
  return NOSE(y) * exp(-((s / NOSE_W(y)) ** 2.3)) + 0.2 * g(0.29, -0.74, 0.13, 0.13) // nose and its wings
    - 0.13 * g(0.34, 0.06, 0.17, 0.17) - 0.12 * g(0.72, 0.1, 0.42, 0.17) + 0.1 * g(0.68, 0, 0.27, 0.13) + 0.07 * g(0.55, 0.36, 0.6, 0.13) // eye hollow, eyeball, brow
    + 0.06 * g(1.0, -0.42, 0.3, 0.26) - 0.06 * g(0.95, -1.15, 0.26, 0.35) // cheekbone, cheek
    + 0.1 * g(0, -1.17, 0.46, 0.1) + 0.05 * g(0.5, -1.12, 0.3, 0.14) + 0.12 * g(0, -1.43, 0.4, 0.1) - 0.05 * g(0, -1.31, 0.5, 0.035) - 0.06 * g(0, -1.7, 0.45, 0.1); // lips, moustache, fold above the chin
}
// The face point at azimuth a and height v: 0 is the top of the skull, 1 the edge of the jaw.
function skull(a, v) {
  const [, jz] = section(a, 1.2, 2.2, -1.32), edge = JAW(jz), y = TOP - (TOP - edge) * v ** 1.25, low = y < LIP && edge < LIP ? (LIP - y) / (LIP - edge) : 0;
  const w = low ? 1.34 - 0.16 * low ** 1.6 : WIDTH(y), f = FRONT(low ? LIP - low * 1.16 : y), [x, z] = section(a, w, f, BACK(y));
  return { x, y, z, low, w, edge };
}

export function buildHead(skin) {
  // More points towards the front, where the face is.
  const NU = 104, NV = 80, turn = (u) => { const t = u * 2 - 1; return PI * (0.42 * t + 0.58 * t ** 3); }, geo = new Build(), side = [], blend = [], front = [];
  const point = (u, v) => {
    const a = turn(u), q = skull(a, min(1, v)); let { x, y, z } = q; const { low, w } = q;
    // Where to read the two drawings. Near the jaw both are stretched to their own jaw line.
    const fy = low ? LIP + low * (EDGE_F(abs(x) / w * 1.2) - LIP) : y, sy = low && z > 0.15 ? LIP + low * (EDGE_S(z) - LIP) : y, ratio = cos(a) > 0 ? abs(x) / w : 9;
    const from = 0.785 - 0.195 * smooth(0.26, 0.46, y) - 0.065 * smooth(-0.3, -1.4, y) - 0.11 * smooth(-1.4, -2.1, y);
    front.push((x * 100 + 214) / 440, 1 - (270 - fy * 100) / 520); side.push((270 - max(z, BACK(y) + 0.16) * 100) / 640, 1 - (270 - sy * 100) / 520); blend.push(smooth(from, from + 0.05, ratio) + smooth(-0.35, -0.8, cos(a)));
    if (cos(a) > 0) z += relief(x, y) * smooth(0, 0.35, cos(a));
    if (low > 0.86) { const k = (low - 0.86) / 0.14; const r = 1 - 0.07 * k * k; x *= r; z = MID + (z - MID) * r; }
    if (v > 1) { const k = v - 1; x *= 1 - k * 0.9; z += (0.35 - z) * k * 0.9; y += (-1.75 - y) * k; }
    return [x, y, z];
  };
  const shade = skin.map((c, i) => c * [0.83, 0.66, 0.55][i]), beard = rgb(0x1c1716);
  geo.grid(point, NU, [...Array.from({ length: NV + 1 }, (_, i) => i / NV), 1.04, 1.14, 1.3, 1.7], (u, v) => (v > 1.2 || abs(turn(u)) > 1.9 ? shade : beard), { close: true });
  const g = geo.done(), n = blend.length; for (let i = 0; i < n; i++) if (i >= (NV + 1) * NU) blend[i] = -1; // under the jaw there is no drawing
  g.setAttribute('uv', new THREE.Float32BufferAttribute(front, 2)); g.setAttribute('side', new THREE.Float32BufferAttribute(side, 2)); g.setAttribute('blend', new THREE.Float32BufferAttribute(blend, 1));
  return g;
}

// ---- Ears ----
const EAR = [[264, 296], [276, 288], [290, 282], [306, 278.5], [322, 278], [337, 283], [348, 295], [353.5, 314], [353.5, 335], [348.5, 355], [338, 372], [320, 385.5], [300, 398.5], [285, 403], [272, 399], [264, 390], [262, 375], [265, 350], [262, 325], [261, 308]];
export function buildEars(skin) {
  const rim = new THREE.CatmullRomCurve3(EAR.map(([x, y]) => vec([x, y, 0])), true), b = new Build(), side = [], p = new THREE.Vector3();
  for (const m of [-1, 1]) b.grid((u, v) => {
    rim.getPoint(u, p); const k = min(1, v), sx = 303 + (p.x - 303) * k, sy = 338 + (p.y - 338) * k, back = (sx - 262) / 100;
    side.push((sx - 245 + 500) / 640, 1 - (sy - 130) / 520);
    // A rolled rim, a hollow in the middle, a soft lobe.
    let out = back * 0.44 + 0.1 * bell(k - 0.86, 0.16) * smooth(395, 370, sy) * smooth(0.05, 0.4, back) - 0.13 * bell(sx - 300, 17) * bell(sy - 345, 24) + 0.05 * bell(sx - 281, 8) * bell(sy - 338, 14) - 0.06 * smooth(0.95, 1, k);
    if (v > 1) out -= (v - 1) * 0.3;
    const w = v > 1 ? 1 - (v - 1) * 0.35 : 1, X = 1.43 + out, Y = (270 - sy) / 100, Z = (270 - sx) / 100; return [m * X, Y + (v > 1 ? (-0.68 - Y) * (1 - w) : 0), Z + (v > 1 ? (0.0 - Z) * (1 - w) : 0)];
  }, 48, [0.02, 0.15, 0.3, 0.42, 0.54, 0.64, 0.74, 0.82, 0.9, 0.96, 1, 1.02, 1.2, 1.6, 2], skin, { close: true });
  // The back of the ear has no drawing: plain skin.
  const g = b.done(), n = side.length / 4; g.setAttribute('side', new THREE.Float32BufferAttribute(side, 2)); g.setAttribute('blend', new THREE.Float32BufferAttribute(Array.from({ length: n * 2 }, (_, i) => (i % n >= 48 * 11 ? -1 : 1)), 1)); return g;
}

// ---- Neck ----
export function buildNeck(skin) {
  const at = [], f = curve([0, 1.1], [0.5, 1.2], [0.7, 1.12], [1, 1.2]), k = curve([0, -1.4], [0.35, -1.22], [0.6, -1.24], [1, -1.5]);
  const g = new Build().grid((u, v) => { const a = u * 2 * PI, y = -0.9 - v * 3, [x, z] = section(a, 1.1 + 0.03 * v + 0.5 * smooth(0.72, 1, v), f(v), k(v)); at.push(z, y); return [x, y, z]; }, 48, 24, skin, { close: true }).done();
  g.setAttribute('side', new THREE.Float32BufferAttribute(at, 2)); g.setAttribute('blend', new THREE.Float32BufferAttribute(new Array(at.length / 2).fill(-2), 1)); return g;
}

// ---- Hair: a dark mass with leaf-shaped tufts that all run forward from the whorl at the back ----
const WHORL = vec([0.95, 1.72, -1.35]);
const HW = curve([0.95, 1.73], [1.2, 1.74], [1.5, 1.68], [1.8, 1.5], [2.08, 1.14], [2.27, 0.7], [2.38, 0]), HF = curve([0.95, 1.9], [1.2, 1.9], [1.5, 1.88], [1.8, 1.72], [2.08, 1.38], [2.27, 0.9], [2.38, -0.1]), HB = curve([0.7, -2.12], [1.0, -2.08], [1.3, -1.95], [1.6, -1.74], [1.95, -1.4], [2.2, -0.95], [2.38, -0.1]);
const rimY = (a) => { const c = cos(a); return 1.04 + 0.44 * smooth(0.3, 0.7, c) - (c < 0 ? 0.2 * c * c : 0); };
const mass = (a, v) => { const y = 2.38 - (2.38 - rimY(a)) * v ** 1.5, [x, z] = section(a, HW(y), HF(y), HB(y)); return [x, y, z]; };
export function buildHair() {
  let seed = 11; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647 - 0.5;
  const black = rgb(0x151214), mid = rgb(0x242223), light = rgb(0x5c5a5c), b = new Build(), mix = (p, q, t) => p.map((c, i) => c + (q[i] - c) * t);
  b.grid((u, v) => { const a = u * 2 * PI; if (v <= 1) return mass(a, v); const p = mass(a, 1), [x, z] = section(a, WIDTH(p[1] + 0.06), FRONT(p[1] + 0.06), BACK(p[1])); return [x * 0.97, p[1] + (cos(a) > 0.3 ? 0.06 : 0), z * 0.97]; }, 72, [0.001, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 1, 1.1], black, { close: true });
  const P0 = new THREE.Vector3(), Pa = new THREE.Vector3(), Pv = new THREE.Vector3(), n = new THREE.Vector3(), d = new THREE.Vector3(), set = (o, a, v) => o.set(...mass(a, v));
  const leaves = []; for (let j = 0; j < 14; j++) { const v = 0.1 + (j / 13) * 0.9, around = Math.round(5 + 27 * sin(min(1, v * 1.2) * PI / 2)); for (let i = 0; i < around; i++) leaves.push([((i + (j % 2) / 2 + rnd() * 0.8) / around) * 2 * PI, min(1, v + rnd() * 0.07)]); }
  for (const [a, v] of leaves) {
    set(P0, a, v); set(Pa, a + 0.02, v); set(Pv, a, min(1.02, v + 0.02)); n.crossVectors(Pv.sub(P0), Pa.sub(P0)).normalize(); if (n.x * P0.x + n.y * (P0.y - 1) + n.z * (P0.z - MID) < 0) n.negate();
    d.copy(P0).sub(WHORL); const far = d.length(); d.addScaledVector(n, -d.dot(n)).normalize(); if (far < 0.25) continue;
    // Long tufts on top and in front, short flat ones on the sides and the back.
    const face = smooth(-0.1, 0.7, cos(a)), low = smooth(0.7, 1, v), flat = low * (1 - face), len = (0.95 + rnd() * 0.5) * (1 - 0.45 * flat) * (1 - 0.3 * low * face) * min(1, 0.4 + far * 0.45), wide = (0.11 + rnd() * 0.05) * (1 - 0.25 * flat), lift = (0.2 + rnd() * 0.16) * smooth(0.1, 1.5, far) * (1 - 0.97 * flat) * (1 - 0.3 * low), bend = rnd() * 0.3, tone = 0.6 + rnd() * 0.8;
    const s = new THREE.Vector3().crossVectors(n, d), curl = len * len * 0.12, at = (t, h, q) => [P0.x + d.x * t + n.x * h + s.x * q, P0.y + d.y * t + n.y * h + s.y * q, P0.z + d.z * t + n.z * h + s.z * q];
    b.tube([at(-0.5 * len, -curl - 0.03, 0), at(-0.1 * len, 0.03, bend * 0.2), at(0.25 * len, 0.04 + lift * 0.3, bend * 0.5), at(0.6 * len, lift - curl * 0.8, bend)], (t) => { const k = t < 0.3 ? 0.5 + 0.5 * smooth(0, 0.3, t) : (1 - ((t - 0.3) / 0.7) ** 1.35); return [wide * k + 0.001, 0.045 * k + 0.001]; },
      (u, t) => { const c = cos(u * 2 * PI), up = abs(sin(u * 2 * PI)), streak = (0.35 + 0.65 * smooth(-0.7, 0.7, c)) * smooth(0.2, 0.8, up) * smooth(0.25, 0.5, t) * smooth(1.05, 0.75, t); return mix(mix(black, mid, smooth(0.15, 0.45, t)), light, streak * tone); }, { nu: 6, nv: 7, flat: n.toArray() });
  }
  return b.done();
}
