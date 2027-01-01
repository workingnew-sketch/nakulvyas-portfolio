// The guide's 3D character: six warriors of our own design, all built here in code, so there is no model to download.
// Units: the ground is y = 0 and he faces +z. "R" is his right side, the viewer's left.
import * as THREE from 'three';

const { sin, cos, abs, min, max, exp, hypot, PI } = Math;
const rgb = (h) => [(h >> 16) / 255, ((h >> 8) & 255) / 255, (h & 255) / 255];
const TRIM = rgb(0x251c20), CREAM = rgb(0xfff2dd), RED = rgb(0xd8402b), GOLD = rgb(0xffc04a), STEEL = rgb(0xdfe6ee), WOOD = rgb(0x5b2417);
const vec = (a) => new THREE.Vector3(...a), HEAD = vec([0, 3.93, 0.06]), HEADSIZE = 0.72;

// ---- Building shapes ----
class Build {
  pos = []; col = []; sway = []; uv = []; idx = [];
  // fn(u, v) gives a point. `close` joins the two u ends. The winding is corrected so that every part faces outward.
  grid(fn, nu, vs, color, { close = false, sway = 0 } = {}) {
    if (typeof vs === 'number') vs = Array.from({ length: vs + 1 }, (_, i) => i / vs);
    const start = this.pos.length / 3, w = close ? nu : nu + 1, tri = [], mid = [0, 0, 0];
    for (const v of vs) for (let i = 0; i < w; i++) {
      const p = fn(i / nu, v); this.pos.push(...p); p.forEach((x, k) => { mid[k] += x; });
      this.col.push(...(typeof color === 'function' ? color(i / nu, v) : color)); this.sway.push(typeof sway === 'function' ? sway(i / nu, v) : sway); this.uv.push(p[0], p[1]);
    }
    for (let j = 0; j < vs.length - 1; j++) for (let i = 0; i < nu; i++) { const a = j * w + i, b = j * w + (i + 1) % w; tri.push(a, a + w, b, b, a + w, b + w); }
    const n = vs.length * w, P = (i, k) => this.pos[(start + i) * 3 + k] - mid[k] / n; let vol = 0;
    for (let i = 0; i < tri.length; i += 3) { const [a, b, c] = [tri[i], tri[i + 1], tri[i + 2]]; vol += P(a, 0) * (P(b, 1) * P(c, 2) - P(b, 2) * P(c, 1)) - P(a, 1) * (P(b, 0) * P(c, 2) - P(b, 2) * P(c, 0)) + P(a, 2) * (P(b, 0) * P(c, 1) - P(b, 1) * P(c, 0)); }
    for (let i = 0; i < tri.length; i += 3) vol >= 0 ? this.idx.push(start + tri[i], start + tri[i + 1], start + tri[i + 2]) : this.idx.push(start + tri[i], start + tri[i + 2], start + tri[i + 1]);
    return this;
  }
  ball([x, y, z], [a, b, c], color, opt) { return this.grid((u, v) => { const f = u * 2 * PI, t = v * PI; return [x + a * sin(t) * sin(f), y + b * cos(t), z + c * sin(t) * cos(f)]; }, 20, 12, color, { close: true, ...opt }); }
  // A block with softly rounded edges.
  box([x, y, z], [a, b, c], color) { const e = (v) => Math.sign(v) * abs(v) ** 0.22; return this.grid((u, v) => { const f = u * 2 * PI, t = v * PI; return [x + a * e(sin(t)) * e(sin(f)), y + b * e(cos(t)), z + c * e(sin(t)) * e(cos(f))]; }, 40, 24, color, { close: true }); }
  // A tube along points. size(t) is [width, thickness]; `flat` is the direction of the thickness.
  tube(pts, size, color, { nu = 10, nv = 14, flat = [0, 0, 1], ...opt } = {}) { return this.grid(along(pts.map(vec), size, vec(flat)), nu, nv, color, { close: true, ...opt }); }
  done() {
    const g = new THREE.BufferGeometry();
    for (const [name, a, n] of [['position', this.pos, 3], ['color', this.col, 3], ['sway', this.sway, 1], ['uv', this.uv, 2]]) g.setAttribute(name, new THREE.Float32BufferAttribute(a, n));
    g.setIndex(this.idx); g.computeVertexNormals(); return g;
  }
}
const T = new THREE.Vector3(), N = new THREE.Vector3(), W = new THREE.Vector3(), Q = new THREE.Vector3();
function along(pts, size, flat) {
  const curve = pts.length === 3 ? new THREE.QuadraticBezierCurve3(...pts) : new THREE.CatmullRomCurve3(pts);
  return (u, v) => {
    const t = min(1, max(0, v)), [w, d] = size(v), a = u * 2 * PI; curve.getPoint(t, Q); curve.getTangent(t, T);
    W.crossVectors(T, flat).normalize(); N.crossVectors(W, T);
    return [Q.x + W.x * cos(a) * w + N.x * sin(a) * d, Q.y + W.y * cos(a) * w + N.y * sin(a) * d, Q.z + W.z * cos(a) * w + N.z * sin(a) * d];
  };
}
const round = (w, d = w) => (t) => { const k = Math.sqrt(max(0, 1 - max(0, 1 - t / 0.12) ** 2)) * Math.sqrt(max(0, 1 - max(0, (t - 0.88) / 0.12) ** 2)); return [w * k, d * k]; };

// The head: a long face with a square jaw and a straight nose. Takes a direction, gives a point.
function skull(x, y, z, grow = 1) {
  const k = max(0, -y), px = x * (0.88 + 0.2 * smooth(0.25, 0.72, k) * (1 - smooth(0.86, 1, k) * 0.5)), py = y * (y < 0 ? 1.13 : 1.02), nose = z > 0 && grow === 1 ? 0.13 * exp(-((px / 0.085) ** 2) - ((py + 0.4) / 0.14) ** 2) : 0;
  return [px * grow, py * grow, (z * (z > 0 ? 0.92 : 0.98) + 0.17 * k * k + nose) * grow];
}
const dir = (az, pol) => [sin(pol) * sin(az), cos(pol), sin(pol) * cos(az)], D = PI / 180, mixc = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t), smooth = (a, b, x) => { const t = min(1, max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

// ---- The six men ----
// Colours of the clothes and what each one wears. `hair` builds everything on his head, `paint` draws his beard on the face.
const HAIR = rgb(0x231c1e), GREY = rgb(0xece7e0), SKIN = rgb(0xe2a272);
const STUBBLE = 'M66 100 Q69 119 83 133 Q92 142 100 142 Q108 142 117 133 Q131 119 134 100 Q129 121 115 123 Q100 129 85 123 Q71 121 66 100Z', TASH = 'M82 120.5 Q90 112.5 100 116 Q110 112.5 118 120.5 L115 123 Q101 118 85 123Z', CHIN = 'M92 132 Q100 129 108 132 Q107 143 100 145 Q93 143 92 132Z';
const FULL = 'M64 98 Q70 113 84 117 Q92 112 100 115 Q108 112 116 117 Q130 113 136 98 L140 160 L60 160Z';
export const MEN = {
  ronin: { name: 'Ronin', coat: 0x3d3856, lining: 0x8f2a1c, trim: 0xb8321f, under: 0xf3e6d0, legs: 0x2b2735, belt: 0x251c20, back: true, hair: hairRonin,
    paint(c) { c.fill('rgba(35,28,30,.2)', STUBBLE); c.fill(DARK, TASH, CHIN); c.line('#9c4a34', 2.4, 'M121 72 L128 103'); } },
  commander: { name: 'Samurai commander', armour: true, coat: 0x2b2430, lining: 0x1a1518, trim: 0xb8321f, under: 0xb8321f, legs: 0x2b2430, belt: 0xd9a032, tight: true, hip: true, bust: 3.5, hair: hairCommander, brow: 1.6,
    paint(c) { c.fill(DARK, FULL); c.lip = '#c98a68'; } },
  ninja: { name: 'Ninja', coat: 0x2b2934, lining: 0x17161d, trim: 0xd8402b, under: 0x2b2934, legs: 0x23212b, belt: 0xd8402b, tight: true, guard: 0x5a5868, fitted: true, back: true, hair: hairNinja, brow: 1.3, iris: '#a85a10', gloves: 0x3d3b49, paint() {} },
  master: { name: 'Old master', coat: 0x8a2f1f, lining: 0x4d170e, trim: 0x2b2430, under: 0xf3e6d0, legs: 0x4a4038, belt: 0xd9a032, skin: 0xd9a077, staff: true, hair: hairMaster, browColor: '#ece7e0', brow: 2.4,
    paint(c) { c.fill('#ece7e0', 'M63 96 Q71 116 85 121 Q100 126 115 121 Q129 116 137 96 L142 165 L58 165Z'); c.line('#b67d57', 1.6, 'M76 62 Q88 58 97 62 M103 62 Q112 58 124 62 M80 54 Q100 49 120 54 M66 97 L72 101 M134 97 L128 101'); } },
  you: { name: 'Swordsman version of you', coat: 0xe2801c, lining: 0x8f2a1c, trim: 0x251c20, under: 0xf3e6d0, legs: 0x35304a, belt: 0x251c20, back: true, hair: hairYou, brow: 1.3,
    paint(c) { c.fill('rgba(35,28,30,.42)', STUBBLE); c.fill(DARK, TASH, CHIN); } },
  wanderer: { name: 'Straw hat wanderer', coat: 0x6b432b, lining: 0x33201a, trim: 0xe0b364, under: 0x2b2430, legs: 0x3a322c, belt: 0xe0b364, back: true, bust: 3.6, hair: hairWanderer, brow: 1.2,
    paint(c) { c.fill('rgba(35,28,30,.42)', STUBBLE); c.fill(DARK, TASH, CHIN); } },
  // The second six.
  monk: { name: 'Warrior monk', coat: 0xf0ddb8, lining: 0xb8621a, trim: 0xd9701a, under: 0xd9701a, legs: 0x4a3328, belt: 0x251c20, skin: 0xd99c6a, weapon: 'glaive', hair: hairMonk, wear: wearMonk, brow: 1.9,
    paint(c) { c.fill('rgba(35,28,30,.8)', FULL); c.fill(DARK, TASH, CHIN); c.lip = '#b9744f'; } },
  archer: { name: 'Archer', coat: 0x31496b, lining: 0x1c2a40, trim: 0x22344f, under: 0x31496b, legs: 0x2a2530, belt: 0x6b3d22, tight: true, fitted: true, guard: 0x7a4726, weapon: 'bow', hair: hairArcher, wear: wearArcher, brow: 1.3, iris: '#7a5520',
    paint(c) { c.fill('rgba(58,35,24,.55)', STUBBLE); c.fill('#3a2318', TASH, CHIN); c.line('#a85a40', 2.2, 'M70 103 L83 109'); } },
  oni: { name: 'Masked demon hunter', coat: 0x221c26, lining: 0xb8321f, trim: 0xb8321f, under: 0x3a3340, legs: 0x5a1a14, belt: 0xd9a032, back: true, bust: 3.8, tall: 0.5, hair: hairOni, wear: wearOni, brow: 1.5, iris: '#e08a10', paint() {} },
  smith: { name: 'Blacksmith', coat: 0xc98a58, lining: 0x3a2318, trim: 0x5b3420, under: 0xc98a58, legs: 0x33303c, belt: 0x5b3420, skin: 0xc98a58, tight: true, plain: true, guard: 0x5b3420, bulk: 1.22, weapon: 'hammer', hair: hairSmith, wear: wearSmith, brow: 2,
    paint(c) { c.fill('#4a2716', FULL); c.lip = '#a8643f'; } },
  creator: { name: 'Modern creator', coat: 0xe2801c, lining: 0x251c20, trim: 0x251c20, under: 0xe2801c, legs: 0x2a2833, belt: 0x251c20, tight: true, plain: true, fitted: true, sneakers: true, guard: 0xe2801c, weapon: 'camera', hair: hairCreator, wear: wearCreator, brow: 1.3, bust: 3.4,
    paint(c) { c.fill('rgba(35,28,30,.42)', STUBBLE); c.fill(DARK, TASH, CHIN); } },
  rajput: { name: 'Rajput warrior', coat: 0x7a1c1c, lining: 0x4a1010, trim: 0xe0a836, under: 0xfff2dd, legs: 0xf0e2c6, belt: 0xe8881e, skin: 0xcf9460, slim: true, fitted: true, sneakers: true, shoe: 0xb8661c, guard: 0xe0a836, hip: true, weapon: 'talwar', bust: 3.7, tall: 0.25, hair: hairRajput, wear: wearRajput, brow: 1.7,
    paint(c) { c.fill('rgba(35,28,30,.85)', FULL); c.fill(DARK, CHIN); c.lip = '#b06a48'; } },
};
const DARK = '#231c1e';

// Tools for hair. `lock` grows from the scalp at (az, pol) and ends at the tip.
let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647 - 0.5;
const lock = (b, color, az, pol, tip, width, lift = 0.16, thick = 0.5) => {
  const d = dir(az * D, pol * D), root = skull(...d, 0.94), out = vec(d), mid = vec(root).lerp(vec(tip), 0.5).addScaledVector(out, lift);
  b.grid(along([vec(root), mid, vec(tip)], (t) => { const k = (1 - t) ** 0.72 * (1 + 0.25 * sin(t * PI)); return [width * k, width * thick * k]; }, out), 8, 9, color, { close: true, sway: (u, v) => v * v * 0.3 });
};
const tuft = (b, color, az, pol, len, width, to, lift = 0.1) => { const d = dir(az * D, pol * D), s = skull(...d); lock(b, color, az + rnd() * 8, pol, d.map((v, i) => s[i] + (v * 0.6 + to[i] + rnd() * 0.16) * len), width * (1 + rnd() * 0.3), lift, 0.65); };
// The hair that lies on the head, down to edge(az) degrees from the top.
const cap = (b, edge, color, grow = 1.055) => b.grid((u, v) => { const az = u * 2 * PI; return skull(...dir(az, v * edge(az) * D), v > 0.97 ? 1.0 : grow); }, 56, 22, color, { close: true });
const hairline = (front, side, nape) => (az) => { const c = cos(az); return c > 0 ? side - (side - front) * smooth(0.25, 0.75, c) : side + (nape - side) * (-c) ** 1.1; };
const ears = (b, skin) => { for (const s of [-1, 1]) b.ball([s * 0.9, -0.12, -0.02], [0.1, 0.21, 0.15], skin).ball([s * 0.96, -0.12, 0.02], [0.045, 0.12, 0.08], skin.map((v) => v * 0.82)); };
const band = (b, color, y, tilt, r = 1.085, h = 0.1) => b.grid((u, v) => { const az = u * 2 * PI, a = v * 2 * PI, p = skull(...dir(az, (y - tilt * cos(az)) * D), r + 0.026 * cos(a)); p[1] += h * sin(a); return p; }, 56, 8, color, { close: true });
const tails = (b, color, y) => { b.ball([0, y, -1.12], [0.15, 0.12, 0.1], color); for (const [x, dy, w] of [[1.4, -0.12, 0.13], [1.15, -0.6, 0.12]]) b.tube([[0, y, -1.12], [x * 0.5, y + 0.1 + dy * 0.2, -1.5], [x, y + dy, -1.3]], (t) => [w * (0.6 + t * 0.7) * (t > 0.97 ? 0.4 : 1), 0.025], color, { flat: [0.3, 0, 1], sway: (u, v) => v * v * 2.4 }); };
const knot = (b, color, tie) => { b.tube([[0, 0.92, -0.3], [0, 1.2, -0.42], [0, 1.36, -0.42]], round(0.2), color, { nu: 14 }).ball([0, 1.42, -0.42], [0.27, 0.25, 0.27], color).tube([[0, 1.1, -0.4], [0, 1.17, -0.42], [0, 1.24, -0.42]], round(0.225), tie, { nu: 14 }); };

function hairRonin(b, skin) {
  ears(b, skin); cap(b, hairline(48, 88, 122), HAIR); knot(b, HAIR, RED);
  for (const s of [-1, 1]) { lock(b, HAIR, s * 40, 46, [s * 0.88, -0.32, 0.62], 0.13, 0.26); lock(b, HAIR, s * 52, 50, [s * 0.98, -0.02, 0.5], 0.13, 0.24); lock(b, HAIR, s * 80, 80, [s * 0.9, -0.42, 0.24], 0.14, 0.08); }
  lock(b, HAIR, 12, 44, [0.34, 0.02, 1.02], 0.07, 0.3);
  for (const az of [150, 170, 190, 210]) tuft(b, HAIR, az, 108, 0.42, 0.24, [0, -0.9, 0]);
  for (const az of [100, 260]) tuft(b, HAIR, az, 92, 0.34, 0.2, [0, -0.5, -0.3]);
}
function hairCommander(b) {
  const metal = rgb(0x332b3a), red = rgb(0xb8321f);
  b.grid((u, v) => { const az = u * 2 * PI, p = skull(...dir(az, v * (cos(az) > 0 ? 66 : 84) * D), 1.17 + 0.018 * abs(cos(az * 6))); return p; }, 72, 14, metal, { close: true }).ball([0, 1.2, 0], [0.14, 0.09, 0.14], GOLD);
  const ring = (r, y, from, to, w, h, color, drop = 0) => b.tube(Array.from({ length: 11 }, (_, i) => { const a = (from + ((to - from) * i) / 10) * D; return [r * 0.95 * sin(a), y - drop * abs(cos(a)), r * cos(a)]; }), (t) => { const k = t < 0.015 || t > 0.985 ? 0.5 : 1; return [w * k, h * k]; }, color, { flat: [0, 1, 0], nv: 34 });
  ring(1.16, 0.4, -104, 104, 0.06, 0.12, red); ring(1.3, 0.3, -58, 58, 0.16, 0.035, metal);
  [[1.2, 0.2], [1.27, -0.06], [1.36, -0.32], [1.46, -0.58]].forEach(([r, y], i) => ring(r, y, 66, 294, 0.045, 0.16, i % 2 ? metal : red));
  for (const s of [-1, 1]) b.tube([[s * 1.02, 0.34, 0.52], [s * 1.28, 0.42, 0.42], [s * 1.46, 0.62, 0.3]], (t) => [0.17 * (t > 0.96 ? 0.6 : 1), 0.03], GOLD, { flat: [0, 0, 1] });
  b.tube([[-0.86, 1.95, 1.0], [-0.74, 1.15, 1.16], [0, 0.66, 1.24], [0.74, 1.15, 1.16], [0.86, 1.95, 1.0]], (t) => [0.02 + 0.17 * sin(t * PI) ** 0.8, 0.04], GOLD, { nv: 40 }).ball([0, 0.68, 1.26], [0.17, 0.17, 0.07], GOLD);
  for (const [az, x, y, w] of [[0, 0, -1.62, 0.3], [-26, -0.24, -1.46, 0.26], [26, 0.24, -1.46, 0.26], [-55, -0.52, -1.2, 0.24], [55, 0.52, -1.2, 0.24]]) lock(b, HAIR, az, 146 - abs(az) * 0.35, [x, y, 0.62 - abs(az) * 0.003], w, 0.12, 0.7);
  for (const s of [-1, 1]) b.tube([[s * 0.92, 0.25, 0.42], [s * 0.86, -0.6, 0.5], [s * 0.3, -1.24, 0.5]], () => [0.045, 0.045], RED);
}
function hairNinja(b, skin, man) {
  const cloth = rgb(man.coat), mask = rgb(0x444152);
  b.grid((u, v) => { const az = u * 2 * PI, a = abs(az > PI ? az - 2 * PI : az) / D; return skull(...dir(az, v * (66 + 88 * smooth(50, 62, a)) * D), v > 0.985 ? 1.0 : 1.09); }, 96, 28, cloth, { close: true });
  b.grid((u, v) => skull(...dir((u * 2 - 1) * 66 * D, (99 - 5 * (1 - (u * 2 - 1) ** 2) + v * 74) * D), v < 0.03 || v > 0.97 ? 1.0 : 1.075 + 0.1 * exp(-(((u - 0.5) / 0.05) ** 2) - ((v - 0.12) / 0.16) ** 2)), 40, 20, mask);
  band(b, RED, 60, 5, 1.115, 0.11); tails(b, RED, 0.42);
  b.tube([[-0.32, 0.5, 0.9], [0, 0.51, 1.0], [0.32, 0.5, 0.9]], (t) => [0.105 * (t < 0.02 || t > 0.98 ? 0.8 : 1), 0.03], STEEL, { flat: [0, 0, 1] }).tube([[-0.12, 0.51, 0.98], [0, 0.51, 0.995], [0.12, 0.51, 0.98]], round(0.02), rgb(0x6b7480));
}
function hairMaster(b, skin) {
  ears(b, skin); cap(b, hairline(30, 90, 122), GREY); knot(b, GREY, GOLD);
  for (const az of [150, 180, 210]) tuft(b, GREY, az, 108, 0.45, 0.26, [0, -0.9, 0]);
  for (const s of [-1, 1]) { lock(b, GREY, s * 72, 62, [s * 0.98, -0.56, 0.34], 0.2, 0.14); b.tube([[s * 0.05, -0.56, 1.02], [s * 0.34, -0.56, 1.06], [s * 0.72, -1.12, 0.86]], (t) => [0.14 * (1 - t) ** 0.6 + 0.004, 0.09 * (1 - t) ** 0.6 + 0.004], GREY, { sway: (u, v) => v * v * 0.6 });
    b.tube([[s * 0.16, 0.18, 0.98], [s * 0.46, 0.34, 0.94], [s * 0.84, 0.06, 0.66]], (t) => [0.1 * sin(min(1, t * 1.15 + 0.12) * PI) ** 0.6 + 0.004, 0.08 * sin(min(1, t * 1.15 + 0.12) * PI) ** 0.6 + 0.004], GREY); }
  for (const [x, len, w, z] of [[0, -3.1, 0.34, 1.0], [-0.28, -2.7, 0.3, 0.94], [0.28, -2.75, 0.3, 0.94], [-0.52, -2.05, 0.26, 0.82], [0.52, -2.05, 0.26, 0.82]]) b.tube([[x, -0.9, 0.62 - abs(x) * 0.2], [x * 1.25, -1.5, z + 0.05], [x * 0.35, len, z - 0.12]], (t) => { const k = (1 - t) ** 0.65 * (0.8 + 0.5 * sin(t * PI)); return [w * k + 0.004, 0.2 * k + 0.004]; }, GREY, { nv: 18, sway: (u, v) => v * v * 0.9 });
}
function hairYou(b, skin) {
  ears(b, skin);
  // A fade: the sides go from hair to skin.
  cap(b, hairline(50, 98, 126), (u, v) => { const az = u * 2 * PI, pol = v * hairline(50, 98, 126)(az), low = cos(az) > 0 ? 58 : 66; return mixc(HAIR, mixc(HAIR, skin, 0.62), smooth(low, low + 34, pol)); }, 1.03);
  for (const [n, pol, len, w, f] of [[5, 12, 0.6, 0.36, 0], [9, 32, 0.62, 0.35, 20], [13, 50, 0.5, 0.3, 0]]) for (let i = 0; i < n; i++) { const az = (i * 360) / n + f, front = cos(az * D); tuft(b, HAIR, az, pol, len * (front > 0.4 ? 1.12 : 1), w, [0.28, 0.62 - pol * 0.007, front > 0.4 ? 0.12 : -0.28], 0.16); }
}
function hairWanderer(b, skin) {
  const straw = rgb(0xe0b364), rib = rgb(0x9c6f2c), R = 1.95, cone = (a, t, k = 0) => [R * t * sin(a), 1.62 - 1.32 * t ** 1.12 + k, R * t * cos(a) * 0.98 + 0.02];
  ears(b, skin); cap(b, hairline(58, 92, 124), HAIR);
  for (const s of [-1, 1]) { lock(b, HAIR, s * 66, 60, [s * 0.94, -0.42, 0.42], 0.17, 0.14); lock(b, HAIR, s * 84, 76, [s * 1.02, -0.5, 0.12], 0.17, 0.1); }
  for (const [az, x] of [[-26, -0.42], [-6, -0.14], [14, 0.2], [34, 0.5]]) lock(b, HAIR, az, 52, [x, 0.06, 1.0], 0.15, 0.2, 0.4);
  for (let i = 0; i < 7; i++) tuft(b, HAIR, 105 + i * 25, 104, 0.6, 0.27, [0, -0.85, -0.1]);
  b.grid((u, v) => (v <= 1 ? cone(u * 2 * PI, max(0.002, v)) : cone(u * 2 * PI, max(0.002, 2 - v), -0.07)), 48, [0, 0.33, 0.34, 0.66, 0.67, 1, 1.02, 1.5, 2], (u, v) => (v > 1.01 ? rgb(0x8a5f24) : v < 0.335 ? rgb(0xecc276) : v < 0.665 ? straw : rgb(0xd4a452)), { close: true });
  for (let i = 0; i < 16; i++) b.tube([0.03, 0.5, 1].map((t) => cone((i / 16) * 2 * PI, t, 0.012)), () => [0.016, 0.016], rib, { nu: 5, nv: 6 });
  for (const t of [0.335, 0.665, 0.99]) b.tube(Array.from({ length: 25 }, (_, i) => cone((i / 24) * 2 * PI, t, 0.01)), () => [t > 0.9 ? 0.045 : 0.022, t > 0.9 ? 0.045 : 0.022], rib, { nu: 6, nv: 72 });
  for (const s of [-1, 1]) b.tube([[s * 0.96, 0.4, 0.36], [s * 0.94, -0.6, 0.46], [s * 0.05, -1.26, 0.52]], () => [0.035, 0.035], RED);
  b.ball([0, -1.27, 0.54], [0.09, 0.07, 0.07], RED).tube([[0.1, -0.78, 0.98], [0.5, -0.74, 1.35], [0.85, -0.5, 1.55]], () => [0.02, 0.02], rgb(0xe8c878));
}

// ---- The second six: what each one has on his head and what he wears over his clothes ----
const loop = (n, fn) => Array.from({ length: n + 1 }, (_, i) => fn((i / n) * 2 * PI));
function hairMonk(b, skin) {
  ears(b, skin); cap(b, hairline(44, 84, 118), (u, v) => mixc(mixc(skin, HAIR, 0.2), skin, smooth(0.8, 1, v)), 1.008);
  for (const [az, x, y, w] of [[0, 0, -1.4, 0.27], [-24, -0.24, -1.32, 0.24], [24, 0.24, -1.32, 0.24], [-50, -0.5, -1.12, 0.22], [50, 0.5, -1.12, 0.22]]) lock(b, HAIR, az, 144 - abs(az) * 0.35, [x, y, 0.66 - abs(az) * 0.003], w, 0.12, 0.7);
}
function wearMonk(b) {
  const bead = rgb(0x6b2d18);
  for (let i = 0; i < 20; i++) { const a = (i / 20) * 2 * PI, f = max(0, cos(a)); b.ball([0.66 * sin(a) * (1 - 0.12 * f), 2.98 - 0.72 * f ** 1.4, 0.02 + (f ? 0.74 : 0.5) * cos(a)], i ? [0.125, 0.125, 0.125] : [0.17, 0.17, 0.15], i ? (i % 5 ? bead : GOLD) : GOLD); }
}
function hairArcher(b, skin) {
  const hair = rgb(0x3a2318); ears(b, skin); cap(b, hairline(50, 92, 124), hair);
  for (const [n, pol, len, w, f] of [[6, 12, 0.62, 0.27, 0], [11, 30, 0.72, 0.27, 16], [13, 48, 0.62, 0.25, 0]]) for (let i = 0; i < n; i++) { const az = (i * 360) / n + f; tuft(b, hair, az, pol, len, w, [0.3 * sin(az * D), 0.62 - pol * 0.008, -0.62], 0.14); }
  for (const [az, x, y] of [[-20, -0.42, 0.2], [26, 0.5, 0.32]]) lock(b, hair, az, 44, [x, y, 1.12], 0.1, 0.3, 0.45);
  for (const az of [120, 150, 180, 210, 240]) tuft(b, hair, az, 104, 0.45, 0.26, [0, -0.8, -0.1]);
  band(b, RED, 62, 6, 1.1, 0.085); tails(b, RED, 0.36);
}
function wearArcher(b) {
  const leather = rgb(0x7a4726), dark = rgb(0x4a2814);
  // A leather guard over his left chest, the quiver on his back and a scarf.
  b.grid((u, v) => { const a = (-0.42 + u * 1.45), y = 2.9 - v * 0.8, z = 0.44 + 0.12 * smooth(2.9, 2.5, y), x = 0.6 + 0.24 * smooth(3, 2.6, y) - 0.16 * smooth(2.4, 1.9, y), e = 1.06 + 0.02 * sin(u * PI); return [x * e * sin(a), y - 0.1 * sin(u * PI) * v, (z + 0.02) * e * cos(a)]; }, 22, 12, (u, v) => (u < 0.06 || u > 0.94 || v < 0.07 || v > 0.93 ? dark : leather));
  b.tube([[-0.46, 3.02, 0.2], [-0.1, 2.5, 0.64], [0.56, 2.0, 0.44]], () => [0.07, 0.04], dark, { flat: [0, 0.2, 1] });
  b.grid((u, v) => { const a = u * 2 * PI, c = v * 2 * PI, f = 0.5 + 0.5 * cos(a); return [(0.44 + 0.17 * cos(c)) * sin(a), 3.08 - 0.12 * f + 0.17 * sin(c), 0.04 + (0.44 + 0.17 * cos(c)) * cos(a)]; }, 32, 10, RED, { close: true });
  b.tube([[0.1, 3.0, -0.5], [0.7, 2.5, -1.05], [1.15, 1.75, -1.2]], (t) => [0.2 + 0.06 * t, 0.03], RED, { flat: [0.3, 0, 1], sway: (u, v) => v * v * 2 });
  const a = vec([0.42, 1.5, -0.72]), c = vec([-0.86, 3.3, -0.8]), p = (t) => a.clone().lerp(c, t);
  b.tube([p(0), p(0.5), p(1)].map((q) => q.toArray()), round(0.21), leather, { nu: 16, nv: 24 }).tube([p(0.88), p(0.93), p(0.98)].map((q) => q.toArray()), round(0.24), dark, { nu: 16 });
  for (const [x, z, l] of [[-0.1, 0, 1.42], [0.05, 0.09, 1.5], [0.09, -0.07, 1.38], [-0.02, -0.1, 1.55]]) { const o = vec([x, x, z]), s = p(0.9).add(o), e = p(l).add(o), q = (t) => s.clone().lerp(e, t).toArray(); b.tube([q(0), q(0.5), q(1)], () => [0.022, 0.022], rgb(0xe0b364), { nu: 6 }); for (const f of [[1, 0.7, 0], [0, 0, 1]]) b.tube([q(0.55), q(0.78), q(1)], (t) => [0.085 * sin(min(1, t * 0.8 + 0.2) * PI) ** 0.5 + 0.004, 0.012], x < 0 ? CREAM : RED, { flat: f }); }
}
function hairOni(b, skin) {
  const mane = rgb(0xf0ebe4), mask = rgb(0xb8281c), dark = rgb(0x4a0f0c), bone = rgb(0xfff0d0);
  ears(b, skin); cap(b, hairline(46, 88, 124), mane);
  for (const [n, pol, len, w, f] of [[5, 12, 0.75, 0.4, 0], [9, 34, 0.85, 0.4, 20], [11, 60, 0.85, 0.38, 0]]) for (let i = 0; i < n; i++) { const az = (i * 360) / n + f, c = cos(az * D); if (pol === 60 && c > 0.6) continue; tuft(b, mane, az, pol, len, w, [0.35 * sin(az * D), 0.35 - pol * 0.006, -0.45], 0.16); }
  for (let i = 0; i < 9; i++) tuft(b, mane, 100 + i * 20, 98, 1.25 - 0.3 * abs(i - 4) / 4, 0.34, [0.1 * (i - 4) / 4, -0.8, -0.2], 0.2);
  for (const [az, x, y] of [[-34, -0.6, 0.12], [-16, -0.3, 0.2], [18, 0.34, 0.16], [36, 0.64, 0.1]]) lock(b, mane, az, 44, [x, y, 1.0], 0.13, 0.22, 0.45);
  // The half mask: a red demon jaw with a dark mouth, teeth and two tusks.
  b.grid((u, v) => { const s = u * 2 - 1, g = 1.075 + 0.11 * exp(-((s / 0.12) ** 2) - ((v - 0.1) / 0.14) ** 2) + 0.05 * exp(-(((abs(s) - 0.45) / 0.16) ** 2) - ((v - 0.2) / 0.16) ** 2); return skull(...dir(s * 72 * D, (105 - 5 * (1 - s * s) + v * 67) * D), v < 0.03 || v > 0.97 ? 1 : g); }, 48, 26, (u, v) => (v < 0.05 || abs(u - 0.5) > 0.47 ? GOLD : mask));
  b.tube([[-0.5, -0.66, 0.78], [-0.26, -0.72, 1.0], [0, -0.74, 1.06], [0.26, -0.72, 1.0], [0.5, -0.66, 0.78]], (t) => [0.15 * sin(t * PI) ** 0.4 + 0.004, 0.06], dark, { nv: 26 });
  for (let i = -3; i <= 3; i++) for (const s of [-1, 1]) if (abs(i) < 3 || s < 0) b.ball([i * 0.108, -0.735 + s * 0.055 + 0.006 * i * i, 1.11 - 0.017 * i * i], [0.052, 0.055, 0.04], bone);
  for (const s of [-1, 1]) {
    b.tube([[s * 0.4, -0.82, 0.98], [s * 0.52, -0.68, 1.12], [s * 0.5, -0.4, 1.12]], (t) => [0.085 * (1 - t) ** 0.6 + 0.004, 0.085 * (1 - t) ** 0.6 + 0.004], bone);
    b.tube([[s * 0.42, 0.72, 0.6], [s * 0.62, 1.2, 0.86], [s * 0.5, 1.75, 0.8]], (t) => [0.17 * (1 - t) ** 0.7 + 0.004, 0.17 * (1 - t) ** 0.7 + 0.004], (u, v) => (v < 0.3 ? mask : v < 0.36 ? dark : GOLD), { nu: 14, nv: 20 }); }
}
function wearOni(b) { // fur round the shoulders
  for (const [n, r, y, len] of [[17, 0.52, 3.06, 0.52], [13, 0.4, 3.12, 0.42]]) for (let i = 0; i < n; i++) { const a = ((i + 0.5) / n) * 2 * PI, s = sin(a), c = cos(a); if (c > 0.86) continue; b.tube([[r * s, y, r * c * 0.8], [(r + len * 0.55) * s, y + 0.06 + rnd() * 0.06, (r * 0.8 + len * 0.5) * c], [(r + len) * s, y - 0.32 + rnd() * 0.12, (r * 0.8 + len * 0.72) * c]], (t) => [0.2 * (1 - t) ** 0.6 + 0.004, 0.12 * (1 - t) ** 0.6 + 0.004], rgb(i % 2 ? 0x6b6270 : 0x575060), { flat: [s, 0.6, c] }); }
}
function hairSmith(b, skin) {
  const beard = rgb(0x4a2716), cloth = rgb(0xb8321f); ears(b, skin); cap(b, hairline(60, 92, 122), mixc(skin, beard, 0.75), 1.012);
  b.grid((u, v) => { const az = u * 2 * PI, edge = 60 - 6 * cos(az); return skull(...dir(az, v * edge * D), 1.1 + 0.014 * sin(az * 5 + v * 7) * v); }, 64, 18, cloth, { close: true }); band(b, cloth.map((v) => v * 0.82), 61, 6, 1.1, 0.09); tails(b, cloth, 0.38);
  for (const [az, x, y, w] of [[0, 0, -1.95, 0.32], [-22, -0.22, -1.8, 0.28], [22, 0.22, -1.8, 0.28], [-44, -0.42, -1.5, 0.27], [44, 0.42, -1.5, 0.27], [-66, -0.66, -1.12, 0.22], [66, 0.66, -1.12, 0.22]]) lock(b, beard, az, 142 - abs(az) * 0.4, [x, y, 0.72 - abs(az) * 0.004], w, 0.16, 0.75);
  for (const s of [-1, 1]) b.tube([[s * 0.03, -0.54, 1.03], [s * 0.34, -0.55, 1.05], [s * 0.66, -0.86, 0.86]], (t) => [0.15 * (1 - t) ** 0.5 + 0.004, 0.1 * (1 - t) ** 0.5 + 0.004], beard);
  b.ball([0, -0.6, 1.05], [0.15, 0.12, 0.09], beard);
  b.tube([[0, -1.5, 0.76], [0, -1.56, 0.76], [0, -1.62, 0.755]], round(0.17, 0.15), GOLD, { nu: 14 });
}
function wearSmith(b, man) {
  const hide = rgb(0x5b3420), edge = rgb(0x3a2012), front = (y) => at(1 - (y - 1.5) / 1.55, [[0, 0.32, 0.3], [0.1, 0.62, 0.42], [0.3, 0.78, 0.52], [0.6, 0.72, 0.54], [1, 0.64, 0.52], [1.6, 0.78, 0.66]]);
  for (const s of [-1, 1]) b.ball([s * 0.3, 2.62, 0.24], [0.36, 0.24, 0.3], rgb(man.skin)).ball([s * 0.72, 2.72, 0], [0.34, 0.33, 0.32], rgb(man.skin)); // chest and shoulders
  b.grid((u, v) => { const y = 2.66 - v * 2.0, w = 0.42 + 0.8 * smooth(2.6, 1.9, y), a = (u * 2 - 1) * w, [x, z] = front(y); return [(x + 0.05) * sin(a) * 1.04, y, (z + 0.09) * cos(a)]; }, 24, 24, (u, v) => (u < 0.05 || u > 0.95 || v < 0.03 || v > 0.97 ? edge : hide), { sway: (u, v) => max(0, v - 0.55) ** 2 });
  for (const s of [-1, 1]) b.tube([[s * 0.24, 2.62, 0.6], [s * 0.42, 3.0, 0.24], [s * 0.36, 2.98, -0.24]], () => [0.075, 0.035], edge, { flat: [0, 0.5, 1] }).ball([s * 0.22, 2.56, 0.64], [0.06, 0.06, 0.04], GOLD);
  b.tube([[-0.26, 1.28, 0.77], [0.02, 1.28, 0.8], [0.3, 1.28, 0.77]], round(0.17, 0.05), edge, { flat: [0, 0, 1] });
}
function hairCreator(b, skin) {
  const cloth = rgb(0x251c20), pad = rgb(0x3a3745); ears(b, skin); cap(b, hairline(58, 98, 126), HAIR);
  for (const s of [-1, 1]) for (const [az, y] of [[70, -0.12], [92, -0.2]]) lock(b, HAIR, s * az, 74, [s * 0.95, y, az === 70 ? 0.36 : 0.02], 0.15, 0.08);
  for (const az of [120, 150, 180, 210, 240]) tuft(b, HAIR, az, 104, 0.42, 0.26, [0, -0.8, -0.05]);
  // A cap worn backwards, headphones over it and glasses.
  b.grid((u, v) => { const az = u * 2 * PI, edge = 62 - 5 * cos(az); return skull(...dir(az, v * edge * D), v > 0.97 ? 1.03 : 1.13 + 0.03 * sin(v * PI)); }, 64, 20, (u, v) => (v > 0.88 ? rgb(0xb8321f) : abs(((u * 6 + 0.5) % 1) - 0.5) < 0.03 ? rgb(0x4a4048) : cloth), { close: true }).ball([0, 1.19, 0], [0.09, 0.06, 0.09], rgb(0xb8321f));
  b.grid((u, v) => { const a = (u * 2 - 1) * 0.95, r = v <= 1 ? 0.95 + 0.72 * v * cos(a * 1.1) : 0.95 + 0.72 * (2 - v) * cos(a * 1.1); return [1.12 * sin(a) * (0.86 + 0.1 * min(v, 2 - v)), 0.4 - 0.24 * min(v, 2 - v) - (v > 1 ? 0.06 : 0) - 0.1 * a * a, -r * cos(a * 0.8)]; }, 20, [0, 0.5, 0.9, 1, 1.1, 1.5, 2], rgb(0xb8321f));
  b.tube(Array.from({ length: 13 }, (_, i) => { const a = ((i / 12) * 2 - 1) * 1.72; return [1.2 * sin(a), 0.03 + 1.22 * cos(a), 0.02]; }), () => [0.11, 0.055], (u, v) => (abs(v - 0.5) < 0.3 ? rgb(0xffa52e) : pad), { flat: [0, 0, 1], nv: 40 });
  for (const s of [-1, 1]) b.tube([[s * 0.94, -0.1, 0.02], [s * 1.08, -0.1, 0.02], [s * 1.2, -0.1, 0.02]], round(0.34, 0.31), pad, { nu: 24 }).tube([[s * 1.16, -0.1, 0.02], [s * 1.21, -0.1, 0.02], [s * 1.26, -0.1, 0.02]], round(0.22, 0.2), rgb(0xffa52e), { nu: 24 });
  for (const s of [-1, 1]) { b.tube(loop(20, (a) => [s * 0.45 + 0.31 * sin(a), -0.08 + 0.25 * cos(a), 1.02 - 0.16 * (0.45 + s * 0.31 * sin(a)) ** 2]), () => [0.026, 0.026], rgb(0x1a1418), { nu: 6, nv: 60 }); b.tube([[s * 0.75, -0.04, 0.92], [s * 0.9, -0.03, 0.55], [s * 0.96, -0.06, 0.2]], () => [0.026, 0.026], rgb(0x1a1418), { nu: 6 }); }
  b.tube([[-0.15, -0.05, 1.02], [0, 0, 1.05], [0.15, -0.05, 1.02]], () => [0.026, 0.026], rgb(0x1a1418), { nu: 6 });
}
function wearCreator(b, man) {
  const c = rgb(man.coat), low = c.map((v) => v * 0.86);
  b.ball([0, 2.86, 0.26], [0.2, 0.2, 0.17], CREAM); // the shirt under the hood
  b.grid((u, v) => { const a = u * 2 * PI, k = v * 2 * PI, f = 0.5 + 0.5 * cos(a), r = 0.17 + 0.1 * (1 - f); return [(0.43 + r * cos(k)) * sin(a), 3.06 - 0.3 * f ** 2 + r * sin(k), -0.04 + (0.44 + r * cos(k)) * cos(a) - 0.12 * (1 - f)]; }, 40, 12, c, { close: true });
  b.ball([0, 2.72, -0.58], [0.44, 0.42, 0.22], low);
  for (const s of [-1, 1]) b.tube([[s * 0.17, 2.72, 0.58], [s * 0.2, 2.5, 0.66], [s * 0.18, 2.2, 0.66]], () => [0.024, 0.024], CREAM, { nu: 6, sway: (u, v) => v * 0.3 }).ball([s * 0.18, 2.17, 0.66], [0.035, 0.05, 0.035], TRIM);
  b.grid((u, v) => { const y = 1.98 - v * 0.42, w = 0.5 + 0.26 * smooth(1.98, 1.7, y), a = (u * 2 - 1) * w; return [0.86 * sin(a), y, 0.61 * cos(a)]; }, 18, 6, low); // the front pocket
  b.grid((u, v) => { const a = u * 2 * PI, k = v * 2 * PI; return [(0.74 + 0.05 * cos(k)) * sin(a), 1.4 + 0.1 * sin(k), (0.52 + 0.05 * cos(k)) * cos(a)]; }, 32, 8, TRIM, { close: true });
}
function hairRajput(b, skin) {
  const cloth = rgb(0xe8881e), deep = rgb(0xb8560f); ears(b, skin); cap(b, hairline(70, 98, 124), HAIR, 1.03);
  for (const az of [115, 145, 180, 215, 245]) tuft(b, HAIR, az, 108, 0.32, 0.24, [0, -0.6, 0]);
  // The turban: rolls of cloth that cross over the forehead, each roll with its own fold line.
  b.grid((u, v) => { const az = u * 2 * PI; return skull(...dir(az, v * 58 * D), 1.24); }, 56, 14, deep, { close: true });
  for (let i = 0; i < 5; i++) for (const s of [-1, 1]) { const y = 0.36 + i * 0.17, r = 1.17 + 0.1 * sin(((i + 0.8) / 5) * PI) - i * 0.065; b.grid((u, v) => { const a = u * 2 * PI, k = v * 2 * PI, w = 0.17 + 0.02 * sin(a * 3 + i); return [(r + w * 0.8 * cos(k)) * 0.93 * sin(a), y + 0.17 * cos(a) + s * 0.13 * sin(a) + w * 0.78 * sin(k), (r + w * 0.8 * cos(k)) * cos(a) - 0.02]; }, 48, 10, s > 0 ? cloth : mixc(cloth, deep, 0.35), { close: true }); }
  b.ball([0, 1.22, -0.05], [0.62, 0.3, 0.62], cloth);
  b.ball([0, 0.78, 1.36], [0.17, 0.21, 0.08], GOLD).ball([0, 0.78, 1.43], [0.09, 0.12, 0.05], RED);
  b.tube([[0, 0.95, 1.34], [0.02, 1.5, 1.42], [0.2, 2.05, 1.2]], (t) => [0.15 * sin(min(1, t * 0.85 + 0.12) * PI) ** 0.7 + 0.004, 0.03], (u, v) => (v < 0.12 ? GOLD : v > 0.72 ? TRIM : CREAM), { nv: 20, sway: (u, v) => v * v * 0.5 });
  for (let i = -3; i <= 3; i++) b.ball([i * 0.17, 0.5 + 0.018 * i * i, 1.4 - 0.024 * i * i], [0.05, 0.05, 0.05], CREAM);
  b.tube([[0.3, 0.3, -1.2], [0.55, -0.6, -1.5], [0.5, -1.7, -1.45]], (t) => [0.24 + 0.08 * t, 0.035], (u, v) => (v > 0.9 ? GOLD : cloth), { nv: 20, sway: (u, v) => v * v * 1.6 });
  for (const s of [-1, 1]) b.tube([[s * 0.03, -0.55, 1.05], [s * 0.36, -0.62, 1.07], [s * 0.66, -0.56, 0.95], [s * 0.82, -0.32, 0.86], [s * 0.7, -0.2, 0.93]], (t) => [0.125 * (1 - t) ** 0.55 + 0.012, 0.09 * (1 - t) ** 0.55 + 0.012], HAIR, { nv: 26 });
  for (const s of [-1, 1]) b.ball([s * 0.99, -0.38, 0.03], [0.06, 0.07, 0.06], GOLD);
}
function wearRajput(b) {
  for (let i = 0; i < 17; i++) { const a = (i / 16 - 0.5) * 2.7, f = cos(a); b.ball([0.42 * sin(a), 2.96 - 0.5 * max(0, f) ** 1.5, 0.1 + 0.5 * f], i === 8 ? [0.1, 0.13, 0.07] : [0.05, 0.05, 0.05], i === 8 ? RED : CREAM); }
  const c = [0.05, 2.15, -0.98]; b.ball(c, [0.86, 0.86, 0.2], rgb(0x3a2620)); b.grid((u, v) => { const a = u * 2 * PI, k = v * 2 * PI; return [c[0] + (0.84 + 0.06 * cos(k)) * cos(a), c[1] + (0.84 + 0.06 * cos(k)) * sin(a), c[2] + 0.07 * sin(k)]; }, 40, 8, GOLD, { close: true });
  for (const [x, y] of [[0.3, 0.3], [-0.3, 0.3], [0.3, -0.3], [-0.3, -0.3]]) b.ball([c[0] + x, c[1] + y, c[2] - 0.19], [0.1, 0.1, 0.06], GOLD);
}

// ---- What each one holds ----
// Built along x, from the hand outward. `rest` is the same thing where he carries it: a position, a direction and the way it faces.
const CAMERA = (b, x, y, z) => b.box([x, y, z], [0.34, 0.23, 0.13], rgb(0x2b2830)).box([x - 0.02, y + 0.25, z], [0.13, 0.07, 0.1], rgb(0x2b2830)).tube([[x, y, z + 0.08], [x, y, z + 0.24], [x, y, z + 0.4]], round(0.18), rgb(0x3f3b47), { nu: 20, flat: [0, 1, 0] }).tube([[x, y, z + 0.37], [x, y, z + 0.39], [x, y, z + 0.42]], round(0.14), rgb(0x8fb0d8), { nu: 20, flat: [0, 1, 0] }).ball([x + 0.23, y + 0.24, z], [0.05, 0.04, 0.05], RED);
const WEAPONS = {
  glaive: { rest: [[-0.58, 2.64, -0.86], [-0.52, 1, 0]], make: (b) => b.tube([[-2.3, 0.2, 0.06], [-0.6, 0.2, 0.06], [0.95, 0.2, 0.06]], round(0.065), rgb(0x5b2417), { nv: 30 }).tube([[0.8, 0.2, 0.06], [0.92, 0.2, 0.06], [1.04, 0.2, 0.06]], round(0.12), GOLD).tube([[1.0, 0.2, 0.06], [1.6, 0.17, 0.06], [2.15, 0.42, 0.06]], (t) => [0.15 * (t > 0.7 ? ((1 - t) / 0.3) ** 0.7 : 1) + 0.003, 0.03], STEEL, { nv: 26 }) },
  bow: { rest: [[0.18, 1.95, -1.08], [0.5, 1, 0]], make: (b) => b.tube([[-1.75, 0.1, 0.06], [-1.55, 0.02, 0.06], [-0.95, 0.44, 0.06], [0, 0.2, 0.06], [0.95, 0.44, 0.06], [1.55, 0.02, 0.06], [1.75, 0.1, 0.06]], (t) => { const k = 0.045 + 0.035 * sin(t * PI); return [k, k]; }, (u, v) => (abs(v - 0.5) < 0.09 ? RED : rgb(0x8a4a22)), { nv: 60 }).tube([[-1.56, 0.03, 0.06], [0, 0.02, 0.06], [1.56, 0.03, 0.06]], () => [0.012, 0.012], CREAM, { nu: 5 }) },
  hammer: { rest: [[-0.3, 2.2, -0.8], [-0.72, 1, 0]], make: (b) => b.tube([[-0.75, 0.2, 0.06], [0.4, 0.2, 0.06], [1.55, 0.2, 0.06]], round(0.07), rgb(0x7a4a22), { nv: 24 }).tube([[1.35, -0.32, 0.06], [1.35, 0.2, 0.06], [1.35, 0.72, 0.06]], (t) => { const k = t < 0.03 || t > 0.97 ? 0.88 : 1; return [0.27 * k, 0.27 * k]; }, (u, v) => (abs(v - 0.5) < 0.13 ? rgb(0x4a4550) : rgb(0x8d8996)), { nu: 18, nv: 30, flat: [1, 0, 0] }).ball([1.35, -0.32, 0.06], [0.24, 0.03, 0.24], rgb(0xa9a5b2)).ball([1.35, 0.72, 0.06], [0.24, 0.03, 0.24], rgb(0xa9a5b2)).tube([[-0.72, 0.2, 0.06], [-0.4, 0.2, 0.06], [-0.1, 0.2, 0.06]], round(0.085), RED) },
  camera: { make: (b) => CAMERA(b, 0.12, 0.42, 0.06), carry: (b) => { CAMERA(b, 0, 1.78, 0.78); for (const s of [-1, 1]) b.tube([[s * 0.34, 1.86, 0.76], [s * 0.37, 2.45, 0.69], [s * 0.36, 2.95, 0.42]], () => [0.045, 0.02], TRIM, { flat: [0, 0.3, 1] }); return b; } },
  talwar: { carry: (b) => hilt(b, ...HIPHILT), make: (b) => b.tube([[-0.42, 0.2, 0.06], [-0.1, 0.2, 0.06], [0.2, 0.2, 0.06]], round(0.07), GOLD).tube([[-0.47, 0.2, 0.06], [-0.44, 0.2, 0.06], [-0.4, 0.2, 0.06]], round(0.17), GOLD, { nu: 18 }).tube([[0.2, -0.05, 0.06], [0.2, 0.2, 0.06], [0.2, 0.45, 0.06]], round(0.06), GOLD).tube([[0.2, 0.42, 0.06], [-0.1, 0.52, 0.06], [-0.42, 0.32, 0.06]], () => [0.03, 0.03], GOLD).tube([[0.22, 0.2, 0.06], [1.2, 0.05, 0.06], [2.2, 0.62, 0.06]], (t) => [0.1 * (t > 0.85 ? ((1 - t) / 0.15) ** 0.7 : 1) + 0.002, 0.024], STEEL, { nv: 34 }) },
};
function carry(kind) { // the weapon while it is not in his hand
  const w = WEAPONS[kind]; if (w.carry) return w.carry(new Build()).done();
  const x = vec(w.rest[1]).normalize(), y = new THREE.Vector3(x.y, -x.x, 0), g = w.make(new Build()).done();
  return g.applyMatrix4(new THREE.Matrix4().makeBasis(x, y, new THREE.Vector3().crossVectors(x, y)).setPosition(...w.rest[0]));
}

const HILT = [vec([-0.78, 2.94, -0.66]), vec([-1.42, 3.88, -0.54])], HIPHILT = [vec([0.62, 1.72, 0.62]), vec([0.24, 1.98, 1.35])], LEG = 0.8;
const at = (v, list) => { let i = 0; while (i < list.length - 2 && v > list[i + 1][0]) i++; const [a, c] = [list[i], list[i + 1]], s = smooth(a[0], c[0], v); return a.slice(1).map((x, k) => x + (c[k + 1] - x) * s); };
function buildBody(man) {
  const b = new Build(), skin = man.skin ? rgb(man.skin) : SKIN, coatC = rgb(man.coat), trim = rgb(man.trim), under = rgb(man.under), belt = rgb(man.belt);
  b.tube([[0, 2.7, 0], [0, 3.05, 0.01], [0, 3.45, 0.02]], (t) => [0.31 - 0.03 * t, 0.29 - 0.02 * t], man.gloves ? coatC : skin, { nu: 16 });
  if (man.gloves) b.grid((u, v) => { const a = u * 2 * PI, c = v * 2 * PI; return [(0.36 + 0.13 * cos(c)) * sin(a), 3.08 + 0.12 * sin(c) + 0.05 * cos(a), (0.36 + 0.13 * cos(c)) * cos(a)]; }, 24, 8, rgb(0x3a3745), { close: true });
  const chest = man.sneakers && man.plain ? [[0, 3.04, 0, 0], [0.08, 3.02, 0.34, 0.3], [0.24, 2.84, 0.76, 0.44], [0.5, 2.4, 0.84, 0.56], [0.9, 1.6, 0.8, 0.56], [1, 1.36, 0.7, 0.48]] : [[0, 3.04, 0, 0], [0.08, 3.02, 0.3, 0.27], [0.24, 2.84, 0.74, 0.4], [0.5, 2.4, 0.76, 0.5], [1, 1.5, 0.56, 0.43]];
  b.grid((u, v) => { const [y, x, z] = at(v, chest), a = u * 2 * PI; return [x * sin(a), y, z * cos(a)]; }, 32, 16, man.armour ? coatC : under, { close: true });
  if (man.armour) {
    // Breastplate: five rows of plates, each a little wider at its lower edge.
    const row = (v) => (v * 5) % 1, vs = []; for (let i = 0; i < 5; i++) vs.push(i / 5 + 0.001, i / 5 + 0.03, i / 5 + 0.1, i / 5 + 0.199);
    b.grid((u, v) => { const t = 0.2 + v * 0.74, [y, x, z] = at(t, chest), a = u * 2 * PI, k = 1.07 + 0.05 * row(v); return [x * k * sin(a), y, (z * k + 0.03) * cos(a)]; }, 40, vs, (u, v) => (row(v) < 0.1 ? coatC : trim), { close: true });
    for (let i = 0; i < 4; i++) for (const x of [-0.36, 0, 0.36]) { const [y, w, z] = at(0.2 + (i / 5 + 0.12) * 0.74, chest); b.ball([x, y, Math.sqrt(max(0, 1 - (x / (w * 1.1)) ** 2)) * z * 1.1 + 0.05], [0.045, 0.06, 0.03], GOLD); }
    for (const s of [-1, 1]) b.tube([[s * 0.34, 3.0, -0.24], [s * 0.42, 3.06, 0.08], [s * 0.4, 2.76, 0.48]], () => [0.12, 0.05], trim, { flat: [0, 0.6, 1] });
    for (let i = 0; i < 8; i++) { const a = ((i + 0.5) / 8) * 2 * PI, p = (r, y) => [r * sin(a) * 1.08, y, r * cos(a) * 0.9]; for (let j = 0; j < 4; j++) { const y = 1.5 - j * 0.2, r = 0.6 + j * 0.085; b.tube([p(r, y), p(r + 0.05, y - 0.1), p(r + 0.09, y - 0.21)], (t) => [(0.2 + j * 0.028) * (t < 0.03 || t > 0.97 ? 0.85 : 1), 0.035], j % 2 ? coatC : trim, { flat: [sin(a), 0, cos(a)] }); } }
  } else if (!man.plain) {
    b.ball([0, 2.72, 0.3], [0.2, 0.32, 0.2], man.gloves ? under : skin);
    for (const s of [-1, 1]) b.tube([[s * 0.24, 3.1, -0.2], [s * 0.33, 3.02, 0.14], [s * 0.18, 2.64, 0.5], [s * -0.18, 2.05, 0.54], [s * -0.32, 1.8, 0.46]], () => [0.1, 0.04], s < 0 ? trim : trim.map((v) => v * 0.86), { nv: 22, flat: [0, 0.3, 1] });
  }
  const belted = !(man.plain && man.sneakers);
  if (belted) b.tube([[0, 1.48, 0], [0, 1.68, 0], [0, 1.9, 0]], (t) => { const k = t < 0.02 || t > 0.98 ? 0.9 : 1; return [0.62 * k, 0.5 * k]; }, man.gloves || man.armour ? belt : TRIM, { nu: 28, nv: 40 });
  const cord = man.gloves ? TRIM : man.armour ? RED : belt === TRIM || man.belt === 0x251c20 ? GOLD : belt;
  if (belted) b.grid((u, v) => { const a = u * 2 * PI, c = v * 2 * PI; return [(0.63 + 0.03 * cos(c)) * sin(a), 1.69 + 0.035 * sin(c), (0.51 + 0.03 * cos(c)) * cos(a)]; }, 30, 6, cord, { close: true });
  if (belted && !man.bulk) b.ball([0.12, 1.69, 0.54], [0.08, 0.08, 0.05], cord).tube([[0.12, 1.68, 0.56], [0.13, 1.45, 0.62], [0.15, 1.2, 0.62]], round(0.04), cord);
  if (!man.tight) {
    // The coat: an open shell with some thickness, with a border along its edges.
    const coat = (u, v, k = 0) => { const [y, x, z, g] = at(v, [[0, 3.1, 0.32, 0.29, 0.62], [0.1, 3.0, 0.62, 0.4, 0.66], [0.22, 2.76, 0.92, 0.5, 0.6], [0.5, 2.05, 0.88, 0.62, 0.62], [1, 0.62, 1.06, 0.82, 0.72]]), a = g + u * (2 * PI - 2 * g), f = 1 + 0.035 * v * v * cos(a * 7); return [(x * f - k) * sin(a), y, (z * f - k) * cos(a)]; };
    const vs = [0, 0.05, 0.1, 0.16, 0.22, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.88, 0.935, 0.94, 1], swing = (v) => max(0, v - 0.4) ** 2 * 1.3;
    b.grid((u, v) => (v > 1 ? coat(u, 2 - v, 0.05) : coat(u, v)), 48, [...vs, ...vs.map((v) => 2 - v).reverse()], (u, v) => (v > 1.02 ? rgb(man.lining) : v > 0.937 ? trim : coatC), { sway: (u, v) => swing(v > 1 ? 2 - v : v) });
    for (const u of [0, 1]) b.tube(Array.from({ length: 12 }, (_, i) => coat(u, i / 11, 0.01)), (t) => [0.095, 0.05], trim, { nv: 26, flat: [0, 0.1, 1], sway: (_, v) => swing(v) });
  } else if (!man.armour && !man.plain) for (const [f, s] of [[0.2, 0.5], [0.95, 0.1]]) for (const m of [-1, 1]) b.tube([[m * f * 0.5, 1.5, 0.42 * (f < 0.5 ? 1 : 0.4)], [m * f * 0.62, 1.2, 0.56 * (f < 0.5 ? 1 : 0.4)], [m * f * 0.68, 0.88, 0.6 * (f < 0.5 ? 1 : 0.4)]], (t) => [0.27 * (t > 0.97 ? 0.9 : 1), 0.05], coatC, { flat: f < 0.5 ? [0, 0, 1] : [1, 0, 0] });
  if (man.back) b.tube([[-0.8, 2.97, -0.66], [0.1, 1.85, -0.84], [1.05, 0.8, -0.9]], round(0.1, 0.07), WOOD, { nv: 24 }).tube([[-0.86, 3.05, -0.65], [-0.78, 2.94, -0.66], [-0.7, 2.83, -0.67]], round(0.12, 0.09), GOLD);
  if (man.hip) b.tube([[0.64, 1.7, 0.58], [0.98, 1.4, -0.3], [1.2, 1.32, -1.5]], round(0.09, 0.07), WOOD, { nv: 22 });
  if (man.tight && man.weapon) for (const m of [-1, 1]) b.ball([m * 0.7, 2.72, 0], [0.3, 0.27, 0.27], coatC);
  man.wear?.(b, man);
  return b.done();
}
function hilt(b, a, c) {
  const d = c.clone().sub(a), p = (t) => a.clone().addScaledVector(d, t).toArray();
  b.tube([p(-0.02), p(0.02), p(0.07)], round(0.2, 0.2), GOLD, { nu: 16 }).tube([p(0.05), p(0.5), p(0.96)], round(0.078), TRIM, { nv: 20 }).tube([p(0.93), p(0.97), p(1.03)], round(0.09), GOLD);
  for (let i = 0; i < 4; i++) b.tube([p(0.18 + i * 0.19), p(0.22 + i * 0.19), p(0.26 + i * 0.19)], round(0.092), RED);
  return b;
}
function buildLegs(man) {
  const b = new Build(), cloth = rgb(man.legs), tight = man.armour || man.fitted, wrap = man.armour ? rgb(0xb8321f) : man.sneakers ? cloth : man.fitted ? rgb(man.guard) : CREAM, top = 1.7 + LEG;
  for (const s of [-1, 1]) {
    if (man.sneakers) b.tube([[s * 0.28, top, 0], [s * 0.42, 1.5, 0.05], [s * 0.49, 0.26, 0.02]], (t) => { const r = 0.32 + 0.07 * sin(t * PI) - 0.11 * t; return [r, r]; }, cloth, { nu: 18, nv: 24 });
    else if (tight) b.tube([[s * 0.28, top, 0], [s * 0.4, 1.75, 0.04], [s * 0.47, 0.95, 0.02]], (t) => { const r = 0.32 + 0.07 * sin(t * PI) - 0.06 * t; return [r, r]; }, cloth, { nu: 18 });
    else b.grid((u, v) => { const k = v > 1 ? 0.88 : 1, t = min(1, v), a = u * 2 * PI, r = (0.36 + 0.19 * t) * (1 + 0.045 * t * cos(a * 7)) * k; return [s * (0.24 + 0.24 * t) + cos(a) * r, top - (top - 0.52) * t + (v > 1 ? 0.14 : 0), sin(a) * r]; }, 42, [0, 0.2, 0.4, 0.6, 0.8, 1, 1.2], (u, v) => (v > 1 ? TRIM : cloth), { close: true, sway: (u, v) => min(1, v) ** 3 * 0.12 });
    if (!man.sneakers) b.tube([[s * 0.47, tight ? 1.1 : 0.8, 0.02], [s * 0.48, 0.6, 0.03], [s * 0.49, 0.16, 0.02]], (t) => (tight ? [0.25 - 0.05 * t, 0.25 - 0.05 * t] : [0.19, 0.19]), wrap, { nu: 14 });
    if (tight && man.sneakers) b.tube([[s * 0.48, 0.27, 0.02], [s * 0.48, 0.32, 0.02], [s * 0.48, 0.37, 0.02]], round(0.225), man.plain ? TRIM : GOLD, { nu: 16 });
    else if (tight) for (const y of [0.35, 0.6, 0.85]) b.tube([[s * 0.48, y - 0.025, 0.02], [s * 0.48, y, 0.02], [s * 0.48, y + 0.025, 0.02]], round(0.235 + (y - 0.35) * 0.06), man.armour ? GOLD : TRIM, { nu: 16 });
    else for (const y of [0.32, 0.43]) b.tube([[s * 0.48, y - 0.02, 0.02], [s * 0.48, y, 0.02], [s * 0.48, y + 0.02, 0.02]], round(0.205), TRIM, { nu: 16 });
    b.ball([s * 0.52, 0.17, 0.16], [0.19, 0.15, 0.34], man.sneakers ? rgb(man.shoe || 0xfff2dd) : tight ? rgb(0x201c22) : CREAM).tube([[s * 0.52, 0.08, 0.15], [s * 0.52, 0.04, 0.15], [s * 0.52, 0, 0.15]], round(0.22, 0.38), man.sneakers && man.plain ? RED : WOOD, { nu: 18 });
    if (!tight) for (const k of [-1, 1]) b.tube([[s * 0.52, 0.29, 0.41], [s * 0.52 + k * 0.11, 0.28, 0.27], [s * 0.52 + k * 0.19, 0.1, 0.14]], round(0.032), TRIM);
  }
  return b.done();
}

// ---- Poses ----
// One arm: at = wrist, f = where the fingers point, n = where the palm faces, c = how far the thumb and fingers are closed, pole = where the elbow points.
const OPEN = [0.05, 0.05, 0.03, 0.06, 0.12], SOFT = [0.3, 0.3, 0.35, 0.4, 0.45], FIST = [0.9, 1, 1, 1, 1], POINT = [0.85, 0, 1, 1, 1];
const arm = (at, f, n, c = OPEN, pole = [-1, -0.7, -0.4]) => ({ at, f, n, c, pole }), mx = ([x, y, z]) => [-x, y, z];
const flip = (a) => ({ at: mx(a.at), f: mx(a.f), n: mx(a.n), pole: mx(a.pole), c: a.c }), both = (a) => ({ R: a, L: flip(a) });
const DOWN = arm([-1.3, 1.52, 0.24], [-0.12, -1, 0.15], [1, 0, 0.15], SOFT, [-0.7, 0, -1]), HIP = arm([-1.0, 1.68, 0.44], [0.75, -0.35, 0.5], [0.4, -0.3, -0.85], FIST, [-1, 0.2, -0.4]);
const UP = arm([-1.5, 3.3, 0.45], [-0.12, 1, 0.1], [0, 0, 1], OPEN, [-0.8, -1, -0.1]), SIDE = arm([-1.5, 2.25, 0.8], [-0.65, 0.2, 0.65], [0.15, 0.9, 0.35], OPEN, [-0.5, -1, -0.3]);
const CHEST = arm([-0.44, 2.42, 0.86], [0.92, 0.3, 0], [0, 0, -1], OPEN, [-1, -0.8, 0]), GRIP = arm([-1.32, 2.4, 0.85], [0.35, 0.05, 0.93], [0.93, 0, -0.35], FIST, [-0.8, -1, 0]);
const FRONT = arm([-0.24, 2.32, 0.98], [0.1, 0.95, 0.25], [1, 0, 0.05], OPEN, [-1, -0.9, 0]);
// face: eyes (open, happy, shut, wide), eyebrows (calm, bold, worried), mouth (smile, grin, o, flat, wavy).
const SMILE = ['open', 'bold', 'smile'], JOY = ['open', 'calm', 'grin'], LAUGH = ['happy', 'calm', 'grin'], BOLD = ['open', 'bold', 'smile'], UNSURE = ['open', 'worried', 'wavy'], WOW = ['wide', 'worried', 'o'], REST = ['shut', 'calm', 'flat'];
const POSES = {
  stand: { ...both(DOWN), face: SMILE },
  wave: { R: flip(flip(HIP)), L: flip(UP), face: JOY, head: [0, 0, -0.1], move: 'wave' },
  welcome: { ...both(SIDE), face: JOY, head: [0, 0, 0.07], move: 'hop' },
  shrug: { ...both(SIDE), face: UNSURE, head: [0, 0, 0.17] },
  applause: { ...both(FRONT), face: JOY, move: 'clap' },
  bow: { ...both(DOWN), lean: 0.62, face: REST },
  ok: { R: arm([-0.98, 2.55, 0.92], [0.25, 0, 0.97], [0.97, 0, -0.25], [0, 1, 1, 1, 1], [-0.7, -1, 0]), L: flip(HIP), face: ['open', 'bold', 'grin'], head: [0, 0, 0.1] },
  sword: { R: GRIP, L: flip(HIP), face: ['open', 'bold', 'grin'], head: [-0.12, 0, 0.06], sword: true, move: 'draw' },
  ready: { R: arm([-0.3, 2.2, 1.0], [0.55, 0.25, 0.8], [0.8, 0, -0.55], FIST, [-1, -0.8, 0]), L: arm([0.1, 2.0, 1.02], [-0.45, 0.1, 0.9], [-0.9, 0, -0.45], FIST, [1, -0.8, 0]), face: BOLD, head: [0, -0.06, 0], sword: true, move: 'draw' },
  point: { R: arm([-1.78, 2.9, 0.6], [-0.95, 0.12, 0.25], [0.2, 0, -1], POINT, [-0.2, -1, -0.4]), L: flip(HIP), face: ['open', 'bold', 'grin'], head: [-0.28, 0.03, 0] },
  think: { R: arm([-0.42, 2.78, 0.92], [0.45, 0.88, -0.1], [0.3, 0, -1], [0.1, 0.2, 1, 1, 1], [-0.8, -1, 0]), L: arm([0.02, 2.02, 0.84], [-0.95, 0.1, 0.1], [0, 0.4, -0.9], FIST, [1, -0.6, 0]), face: ['open', 'bold', 'flat'], head: [0.12, 0.05, -0.13] },
  heart: { R: CHEST, L: flip(DOWN), face: ['shut', 'calm', 'smile'], head: [-0.05, -0.14, 0.1] },
  shy: { R: DOWN, L: arm([1.12, 3.72, 0.12], [-0.62, 0.7, -0.3], [-0.7, 0, -0.7], SOFT, [1, -0.8, 0.2]), face: ['happy', 'worried', 'wavy'], head: [-0.16, -0.06, -0.13] },
  laugh: { ...both(HIP), face: LAUGH, head: [0, 0.16, 0], move: 'laugh' },
  gasp: { ...both(arm([-1.2, 2.95, 0.8], [-0.1, 1, 0.1], [0.4, 0, 0.9], OPEN, [-0.8, -1, 0])), face: WOW, head: [0, 0.06, 0], move: 'hop' },
  three: { R: arm([-1.42, 3.05, 0.65], [-0.05, 1, 0.1], [0.1, 0, 1], [0.9, 0, 0, 0, 1], [-0.8, -1, 0]), L: flip(HIP), face: SMILE, head: [0, 0, 0.08] },
  tiny: { R: arm([-1.1, 2.8, 0.85], [0.35, 0.9, 0.2], [0.8, -0.1, 0.55], [0.35, 0.45, 1, 1, 1], [-0.8, -1, 0]), L: flip(DOWN), face: UNSURE, head: [0.08, 0, 0.1] },
  shout: { ...both(arm([-0.62, 3.02, 0.9], [0.3, 0.9, 0.2], [0.75, 0, -0.6], [0.1, 0.15, 0.15, 0.15, 0.2], [-1, -0.8, 0])), face: ['happy', 'bold', 'o'], head: [0, 0.12, 0] },
  give: { R: arm([-0.75, 2.2, 1.05], [0.15, 0.05, 0.98], [0.9, 0.4, 0], OPEN, [-1, -0.8, -0.2]), L: flip(DOWN), face: ['open', 'calm', 'smile'] },
  stop: { ...both(arm([-0.8, 2.6, 1.0], [0, 1, 0.1], [0, 0, 1], OPEN, [-0.9, -1, 0])), face: UNSURE },
  sleep: { ...both(DOWN), face: REST, head: [0.05, -0.26, 0.22] },
};
// The answers and the drawn pictures use these names.
for (const [name, same] of Object.entries({ 'call-me': 'wave', cuff: 'sword', embarrassed: 'shy', facepalm: 'shy', handshake: 'give', lookout: 'point', measure: 'think', steeple: 'think', surprise: 'gasp', thanks: 'heart', 'time-out': 'stop', 'who-me': 'ok', flex: 'sword' })) POSES[name] = POSES[same];

// ---- Face: drawn on a small canvas that is wrapped on the front of the head ----
// Drawn in the units of the reference sheet: the middle of the face is x = 100, the eyes are at y = 92 and the chin at 142.
const PX = 232, SIZE = 512, INK = '#1a1012', KX = 0.0236, KY = 0.0204;
const css = (h) => `#${h.toString(16).padStart(6, '0')}`;
function drawFace(g, man, { eyes, brow, mouth, open, gx, gy }) {
  g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = css(man.skin || 0xe2a272); g.fillRect(0, 0, SIZE, SIZE); g.lineCap = g.lineJoin = 'round';
  g.setTransform(PX * KX, 0, 0, PX * KY, 256 - 100 * PX * KX, (0.95 + 0.06) * PX - 92 * PX * KY);
  const c = { lip: '', fill(color, ...paths) { g.fillStyle = color; for (const p of paths) g.fill(new Path2D(p)); }, line(color, w, p) { g.strokeStyle = color; g.lineWidth = w; g.stroke(new Path2D(p)); } };
  man.paint(c);
  for (const s of [-1, 1]) {
    const X = (v) => 100 + s * v, wide = eyes === 'wide' ? 3 : 0, flat = eyes === 'happy' || eyes === 'shut' || open < 0.25;
    if (flat) c.line(INK, 3, eyes === 'happy' ? `M${X(9)} 95 Q${X(19)} 85.5 ${X(30)} 93` : `M${X(9)} 93 Q${X(19)} 98.5 ${X(30)} 92`);
    else {
      const top = 94 - (8 + wide) * open, shape = `M${X(9)} 93.5 Q${X(16)} ${top} ${X(29)} ${92 - wide * 0.6} Q${X(26)} ${97.6 + wide} ${X(17)} ${98 + wide} Q${X(11)} 97.5 ${X(9)} 93.5Z`;
      g.save(); g.clip(new Path2D(shape)); c.fill('#fffaf2', shape); const ix = X(18.5) + gx * 3.4, iy = 92.8 - gy * 2.2;
      for (const [r, color] of [[4.9, INK], [4.2, man.iris || '#6a3a12'], [2.1, INK]]) { g.fillStyle = color; g.beginPath(); g.ellipse(ix, iy, r, r * 1.12, 0, 0, 7); g.fill(); }
      g.fillStyle = '#fff'; g.beginPath(); g.arc(ix - 1.8, iy - 2, 1.4, 0, 7); g.fill(); c.line('rgba(26,16,18,.35)', 3, `M${X(8)} 94.5 Q${X(16)} ${top + 1.6} ${X(31)} ${92.5 - wide * 0.6}`); g.restore();
      c.line(INK, 2.7, `M${X(9)} 93.6 Q${X(16)} ${top - 0.2} ${X(29.5)} ${92.2 - wide * 0.6}`); c.line(INK, 1.2, `M${X(14)} ${99.2 + wide} L${X(25)} ${98 + wide}`);
    }
    const [i, o] = brow === 'bold' ? [85, 74.5] : brow === 'worried' ? [76, 81] : [81.5, 77], k = man.brow || 1; const d = `M${X(6)} ${i} L${X(7.5)} ${i - 5} Q${X(20)} ${min(i, o) - 5} ${X(36)} ${o} Q${X(21)} ${(i + o) / 2 - 1.5} ${X(6)} ${i}Z`;
    if (man.browColor) c.line(INK, k * 1.6 + 3, d); c.line(man.browColor || DARK, k * 1.7, d); c.fill(man.browColor || DARK, d);
  }
  c.line(INK, 2, 'M96 110.5 Q100.5 114 105.5 110'); c.line('rgba(26,16,18,.55)', 1.6, 'M104 94 L106 106');
  if (man.bulk) return; // his moustache hides the mouth
  if (mouth === 'grin' || mouth === 'talk') { const d = mouth === 'grin' ? 'M85 121.5 Q100 126 116 120 Q112 134.5 100 134.5 Q89 134 85 121.5Z' : 'M89 123 Q100 125.5 111 122 Q109 133 100 133 Q91 133 89 123Z'; g.save(); g.clip(new Path2D(d)); c.fill('#6b1c16', d); c.fill('#fffaf2', mouth === 'grin' ? 'M80 116 H120 V129 Q100 133 80 129Z' : 'M80 116 H120 V126 H80Z'); g.restore(); c.line(INK, 2.3, d); }
  else if (mouth === 'o') { c.fill('#6b1c16', 'M94 128 Q94 121.5 100 121.5 Q106.5 121.5 106.5 128 Q106.5 134.5 100 134.5 Q94 134.5 94 128Z'); c.line(INK, 2.2, 'M94 128 Q94 121.5 100 121.5 Q106.5 121.5 106.5 128 Q106.5 134.5 100 134.5 Q94 134.5 94 128Z'); }
  else c.line(c.lip || INK, c.lip ? 3.2 : 2.6, mouth === 'wavy' ? 'M89 127 Q94 122.5 100 126 Q106 129 112 124.5' : mouth === 'flat' ? 'M89 125.5 L112 125' : 'M86 123.5 Q101 129.5 115 120.5');
}

// ---- Look: flat colour, one shadow step, warm lantern light on the edge and an ink line ----
const VERT = `attribute float sway; uniform float line, t; varying vec3 vN, vC; varying vec2 vUv2; varying float front;
void main(){ vC = color; front = normal.z; vUv2 = uv; vN = normalize(normalMatrix * normal); vec3 q = position; float s = t * 1.7 + position.y * 1.6 + position.x;
  q.x += sway * .07 * sin(s); q.z += sway * .09 * sin(s * .8 + 1.); q.y += sway * .03 * sin(s * 1.3);
  vec4 p = modelViewMatrix * vec4(q, 1.); p.xyz += vN * line * -p.z; gl_Position = projectionMatrix * p; }`;
const FRAG = `varying float front; varying vec3 vN, vC; varying vec2 vUv2; uniform sampler2D face; uniform float isFace;
void main(){ vec3 c = vC, n = normalize(vN);
  if (isFace > .5 && front > 0.) c = texture2D(face, vec2(vUv2.x * ${PX}. + 256., ${SIZE}. - (.95 - vUv2.y) * ${PX}.) / ${SIZE}.).rgb;
  float l = dot(n, normalize(vec3(-.45, .6, .66))), dark = 1. - smoothstep(.2, .3, dot(c, vec3(.33)));
  float lit = mix(smoothstep(-.02, .06, l), smoothstep(-.42, -.34, l), isFace);
  c *= mix(vec3(.7, .52, .5), vec3(1.), lit);
  c += dark * lit * smoothstep(.8, .86, dot(n, normalize(vec3(-.35, .8, .5)))) * vec3(.2, .16, .17);
  c = mix(c, vec3(1., .72, .32), .55 * smoothstep(.62, .7, 1. - n.z) * smoothstep(.25, .5, n.x) * (1. - isFace));
  gl_FragColor = vec4(c, 1.); }`;

// Fills `api`, which the guide already holds.
export async function createFigure(canvas, still, api, who = 'you') {
  const man = MEN[who] || MEN.you, skin = man.skin ? rgb(man.skin) : SKIN, sleeve = rgb(man.coat); seed = 7;
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(18, 1, 1, 100), clock = { value: 0 }, ink = { value: 0.001 };
  const pad = Object.assign(document.createElement('canvas'), { width: SIZE, height: SIZE }), pen = pad.getContext('2d'), map = new THREE.CanvasTexture(pad); map.colorSpace = THREE.NoColorSpace; map.anisotropy = 4;
  const paint = (isFace) => new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: FRAG, vertexColors: true, uniforms: { line: { value: 0 }, t: clock, face: { value: map }, isFace: { value: isFace } } });
  const faceMat = paint(1), plain = paint(0), outline = new THREE.ShaderMaterial({ side: THREE.BackSide, vertexColors: true, vertexShader: VERT, fragmentShader: 'void main(){gl_FragColor=vec4(.1,.06,.06,1.);}', uniforms: { line: ink, t: clock } });
  const add = (parent, geo, mat = plain) => { const g = new THREE.Group(); for (const m of [mat, outline]) { const o = new THREE.Mesh(geo, m); o.frustumCulled = false; g.add(o); } parent.add(g); return g; };

  const root = new THREE.Group(), body = new THREE.Group(), head = new THREE.Group(), HIPS = 1.6;
  scene.add(root); root.add(body); body.position.y = HIPS + LEG; const trunk = new THREE.Group(); trunk.position.y = -HIPS; body.add(trunk);
  add(root, buildLegs(man)); add(trunk, buildBody(man)); const onBack = man.weapon ? add(trunk, carry(man.weapon)) : man.staff ? new THREE.Group() : add(trunk, hilt(new Build(), ...(man.hip ? HIPHILT : HILT)).done());
  const NECK = new THREE.Vector3(0, 3.2, 0), faceGeo = new Build().grid((u, v) => skull(...dir(u * 2 * PI, v * PI)), 72, 56, skin, { close: true }).done(), onHead = new Build(); man.hair(onHead, skin, man); const hairGeo = onHead.done(); head.position.copy(NECK); trunk.add(head);
  const top = new THREE.Group(); top.position.copy(HEAD).sub(NECK); top.scale.setScalar(HEADSIZE); head.add(top); add(top, faceGeo, faceMat); add(top, hairGeo);

  // ---- Arms: the sleeve and the fingers are bent by moving their points ----
  const UPPER = 0.78, FORE = 0.76, X = new THREE.Vector3(), Y = new THREE.Vector3(), Z = new THREE.Vector3(), M = new THREE.Matrix4();
  // Along the sleeve: place, width, how far it hangs. After the cuff it turns and goes back inside.
  const slim = man.tight || man.slim, RINGS = (slim ? [[0, 0.14, 0], [0.14, 0.3, 0], [0.3, 0.29, 0], [0.46, 0.24, 0], [0.5, 0.25, 0], [0.7, 0.24, 0], [0.88, 0.2, 0], [0.93, 0.21, 0], [0.96, 0.2, 0], [0.95, 0.14, 0], [0.8, 0.1, 0]]
    : [[0, 0.14, 0.03], [0.14, 0.29, 0.03], [0.3, 0.32, 0.03], [0.5, 0.32, 0.05], [0.7, 0.37, 0.12], [0.84, 0.42, 0.18], [0.865, 0.43, 0.19], [0.92, 0.45, 0.22], [0.91, 0.4, 0.21], [0.8, 0.32, 0.15], [0.6, 0.18, 0.06]]).map(([t, w, h]) => [t, w * (man.bulk && t < 0.8 ? man.bulk : 1), h]);
  const guard = man.armour ? rgb(man.trim) : rgb(man.guard || 0), cuff = slim ? (u, v) => (v > 0.65 ? TRIM : v > 0.35 ? guard : sleeve) : (u, v) => (v > 0.75 ? rgb(man.lining) : v > 0.55 ? rgb(man.trim) : sleeve);
  const sleeveGeo = new Build().grid((u, v) => [cos(u * 2 * PI), v * 3, sin(u * 2 * PI)], 22, RINGS.map((_, i) => i / 10), cuff, { close: true })
    .grid((u, v) => [cos(u * 2 * PI), v * 3, sin(u * 2 * PI)], 12, [0, 0.5, 1], slim ? guard : rgb(man.under), { close: true });
  const SPREAD = [0.115, 0.04, -0.037, -0.11], GLOVE = man.gloves ? rgb(man.gloves) : skin;
  const makeHand = (m) => {
    const b = new Build().ball([0, 0.15, 0], [0.18, 0.2, 0.105], GLOVE);
    for (let i = 0; i < 5; i++) b.grid((u, v) => [cos(u * 2 * PI), v, sin(u * 2 * PI)], 8, 8, GLOVE, { close: true });
    const geo = b.done(), first = 21 * 0 + 20 * 13, P = geo.attributes.position; let was = '';
    // Each finger is a tube that rolls towards the palm by its number in c.
    const curl = (c) => {
      const key = c.map((v) => v.toFixed(2)).join(); if (key === was) return; was = key; let n = first;
      c.forEach((k, i) => {
        const thumb = i === 0, len = thumb ? 0.24 : [0.25, 0.28, 0.26, 0.2][i - 1], r = thumb ? 0.066 : 0.059; let y = thumb ? 0.08 : 0.27, z = 0, x = thumb ? 0.12 : SPREAD[i - 1], a = 0;
        const turn = thumb ? 0.75 * (1 - k) - 0.5 * k : 0;
        for (let j = 0; j <= 8; j++) {
          const v = j / 8, w = r * Math.sqrt(max(0, 1 - max(0, (v - 0.75) / 0.25) ** 2)) * (thumb ? 1 : 1);
          for (let q = 0; q < 8; q++) { const s = (q / 8) * 2 * PI, ny = -sin(a) * sin(s) * w, nz = cos(a) * sin(s) * w; P.setXYZ(n++, m * (x + cos(s) * w * cos(turn)), y + ny - cos(s) * w * sin(turn), z + nz); }
          const step = len / 8; a = thumb ? k * 0.9 * v : min(3.5, k * 4.1 * v + (v > 0 ? k * 0.35 : 0)); y += cos(a) * step * cos(turn); z += sin(a) * step; x += (thumb ? sin(turn) : (1 - k) * SPREAD[i - 1] * 0.7) * step;
        }
      });
      P.needsUpdate = true; geo.computeVertexNormals();
    };
    curl(OPEN); return { geo, curl };
  };
  const arms = Object.fromEntries([['R', 1], ['L', -1]].map(([k, m]) => { const geo = sleeveGeo.done(), hand = makeHand(m); if (m < 0) for (const g of [hand.geo]) { const i = g.index.array; for (let j = 0; j < i.length; j += 3) [i[j + 1], i[j + 2]] = [i[j + 2], i[j + 1]]; }
    if (m < 0) { const P = hand.geo.attributes.position; for (let j = 0; j < 260; j++) P.setX(j, -P.getX(j)); hand.geo.computeVertexNormals(); }
    add(trunk, geo); const group = add(trunk, hand.geo); return [k, { m, geo, hand, group }]; }));
  const blade = man.weapon ? WEAPONS[man.weapon].make(new Build()) : man.staff ? new Build().tube([[-3.05, 0.2, 0.06], [-0.6, 0.2, 0.06], [1.5, 0.2, 0.06]], round(0.075), rgb(0x7a4a22), { nv: 30 }).grid((u, v) => { const a = u * 2 * PI, c = v * 2 * PI; return [1.72 + (0.24 + 0.06 * cos(c)) * cos(a), 0.2 + (0.24 + 0.06 * cos(c)) * sin(a), 0.06 + 0.06 * sin(c)]; }, 24, 8, GOLD, { close: true })
    : hilt(new Build(), vec([0.17, 0.2, 0.06]), vec([-0.6, 0.2, 0.06])).tube([[0.2, 0.2, 0.06], [1.2, 0.2, 0.05], [2.35, 0.32, 0.02]], (t) => [0.08 * (t > 0.9 ? (1 - t) * 10 : 1) + 0.002, 0.024], STEEL, { nv: 30 });
  const held = add(arms.R.group, blade.done()); held.visible = false;

  // The commander's shoulder plates hang from the upper arm.
  if (man.armour) for (const k of ['R', 'L']) { const p = new Build(); for (let i = 0; i < 5; i++) p.tube([[-0.34, 0.12 - i * 0.16, 0.16], [0, 0.12 - i * 0.16, 0.44 + i * 0.012], [0.34, 0.12 - i * 0.16, 0.16]], (t) => [0.035, 0.1 * (t < 0.04 || t > 0.96 ? 0.8 : 1)], i % 2 ? sleeve : rgb(man.trim), { flat: [0, 1, 0] }); arms[k].plate = add(trunk, p.done()); }
  const S = new THREE.Vector3(), E = new THREE.Vector3(), H = new THREE.Vector3(), d = new THREE.Vector3(), pole = new THREE.Vector3(), mid = new THREE.Vector3(), curve = new THREE.QuadraticBezierCurve3(), down = new THREE.Vector3(0, -1, 0);
  function setArm(k, a) {
    const { m, geo, hand, group } = arms[k]; S.set(-m * 0.72, 2.7, 0); d.copy(a.at).sub(S); const len = min(d.length(), (UPPER + FORE) * 0.99); d.normalize(); H.copy(S).addScaledVector(d, len);
    S.y += 0.12 * max(0, d.y); pole.copy(a.pole).addScaledVector(d, -a.pole.dot(d)).normalize();
    const c = (UPPER * UPPER + len * len - FORE * FORE) / (2 * UPPER * len); E.copy(S).addScaledVector(d, UPPER * c).addScaledVector(pole, UPPER * Math.sqrt(max(0, 1 - c * c)));
    if (arms[k].plate) { Y.copy(S).sub(E).normalize(); Z.set(-m, 0.25, 0.1).addScaledVector(Y, -Y.dot(Z)).normalize(); X.crossVectors(Y, Z); arms[k].plate.quaternion.setFromRotationMatrix(M.makeBasis(X, Y, Z)); arms[k].plate.position.copy(S); }
    curve.v0.copy(S); curve.v2.copy(H); curve.v1.copy(E).multiplyScalar(2).addScaledVector(mid.copy(S).add(H), -0.5).lerp(E, 0.35);
    const P = geo.attributes.position; let n = 0;
    const ring = (t, w, hang, count) => { curve.getPoint(t, Q); curve.getTangent(t, T); W.crossVectors(T, pole).normalize(); N.crossVectors(W, T); X.copy(down).addScaledVector(T, -down.dot(T)); for (let i = 0; i < count; i++) { const s = (i / count) * 2 * PI; P.setXYZ(n++, Q.x + (W.x * cos(s) + N.x * sin(s)) * w + X.x * hang, Q.y + (W.y * cos(s) + N.y * sin(s)) * w + X.y * hang, Q.z + (W.z * cos(s) + N.z * sin(s)) * w + X.z * hang); } };
    for (const [t, w, hang] of RINGS) ring(t, w, hang, 22);
    ring(0.6, 0.12, 0, 12); ring(0.95, 0.125, 0, 12); ring(1, 0.11, 0, 12);
    P.needsUpdate = true; geo.computeVertexNormals();
    Y.copy(a.f).normalize(); X.crossVectors(Y, a.n).normalize(); Z.crossVectors(X, Y); group.quaternion.setFromRotationMatrix(M.makeBasis(X, Y, Z)); group.position.copy(H); hand.curl(a.c);
  }

  // ---- Life ----
  const live = (a) => ({ at: vec(a.at), f: vec(a.f), n: vec(a.n), pole: vec(a.pole), c: [...a.c] }), now = { R: live(DOWN), L: live(flip(DOWN)), head: [0, 0, 0], lean: 0 };
  const follow = (cur, goal, k) => { for (const key of ['at', 'f', 'n', 'pole']) cur[key].lerp(X.set(...goal[key]), k); goal.c.forEach((v, i) => { cur.c[i] += (v - cur.c[i]) * k; }); };
  const pointer = { x: 0, y: 0, at: -99 }, look = new THREE.Vector2(), aim = new THREE.Vector2(); let t = 0, pose = POSES.stand, since = 0, until = Infinity, blink = 2, wander = 0, awake = 0, drawn = '';
  if (!still) for (const type of ['pointermove', 'pointerdown']) addEventListener(type, (e) => { pointer.x = e.clientX; pointer.y = e.clientY; pointer.at = awake = t; }, { passive: true });

  Object.assign(api, {
    pose(name, seconds = Infinity) { pose = POSES[name] || POSES.stand; since = awake = t; until = t + seconds; if (still) api.draw(t); },
    // `bust` for the round button, `figure` for the open window. Width and height are CSS pixels.
    view(kind, w, h) {
      renderer.setPixelRatio(min(2, max(1.5, devicePixelRatio))); renderer.setSize(w, h, false); cam.aspect = w / h;
      const [y, tall] = kind === 'bust' ? [4.62, man.bust || 3.1] : [(man.armour ? 3.16 : 3.02) + (man.tall || 0) / 2, (man.armour ? 6.85 : 6.5) + (man.tall || 0)]; cam.position.set(0, y + (kind === 'bust' ? 0.1 : 0.7), tall / 2 / Math.tan((cam.fov * PI) / 360) + 0.6); cam.lookAt(0, y, 0); cam.updateProjectionMatrix();
      ink.value = 0.36 / h; if (still) api.draw(t); // a little over one CSS pixel of ink
    },
    draw(time) {
      if (!still && time - t < 0.03) return; // 30 pictures a second is enough here, and leaves the rest to the castle
      const dt = min(0.1, max(0, time - t)); t = time; clock.value = still ? 0 : t;
      if (t > until) { until = Infinity; api.pose('stand'); }
      const age = t - since, k = still || !dt ? 1 : 1 - exp(-10 * dt), move = still ? '' : pose.move, beat = min(1, age * 2), swing = (speed) => sin(age * speed) * beat;
      follow(now.R, pose.R, k); follow(now.L, pose.L, k); const { R, L } = now, keep = [R.at.x, L.at.x, L.f.x, R.at.y];
      let hop = 0, squash = 0;
      if (move === 'wave' && age < 4) { L.f.x += swing(11) * 0.45; L.at.x += swing(11) * 0.09; }
      if (move === 'clap' && age < 5) { const s = abs(swing(9)) * 0.26; R.at.x -= s; L.at.x += s; }
      if ((move === 'hop' || move === 'wave' || move === 'clap') && age < 0.62) { const p = age / 0.62; hop = p > 0.2 ? sin(((p - 0.2) / 0.8) * PI) * 0.3 : 0; squash = p < 0.2 ? sin(p * 5 * PI) * 0.07 : 0; }
      if (move === 'laugh' && age < 4) hop = abs(swing(12)) * 0.05;
      const sword = !!pose.sword && (still || age > 0.16); if (move === 'draw' && age < 0.3) R.at.y += 0.5 * (1 - age / 0.3);
      held.visible = sword; onBack.visible = !sword;
      const sleepy = t - awake > 45 && !api.energy && pose === POSES.stand;
      if (!still) {
        if (t - pointer.at < 2.5) { const r = canvas.getBoundingClientRect(), dx = pointer.x - r.left - r.width / 2, dy = r.top + r.height * 0.35 - pointer.y, far = hypot(dx, dy) || 1; aim.set(dx, dy).multiplyScalar(min(1, far / 240) / far); }
        else if (t > wander) { aim.set(Math.random() * 1.5 - 1.05, Math.random() * 0.8 - 0.3); wander = t + 1.2 + Math.random() * 2.6; }
        if (sleepy) aim.set(-0.1, -0.7);
      }
      look.lerp(aim, still ? 1 : 1 - exp(-7 * dt)); const [ty = 0, tx = 0, tz = 0] = pose.head || []; [ty, tx, tz].forEach((v, i) => { now.head[i] += (v - now.head[i]) * k; }); now.lean += ((pose.lean || 0) - now.lean) * k;
      const breath = still ? 0 : sin(t * 2), talk = api.energy > 0.1 && !still, nod = talk ? sin(t * 5.3) * 0.045 + sin(t * 3.1) * 0.03 : 0;
      head.rotation.set(-look.y * 0.22 - now.head[1] + nod - breath * 0.008, look.x * 0.5 + now.head[0], now.head[2] - look.x * 0.05 + (talk ? sin(t * 2.3) * 0.05 : 0), 'YXZ');
      body.rotation.set(now.lean, look.x * 0.14, breath * 0.006); body.scale.set(1, 1 + breath * 0.006, 1);
      root.position.y = hop; root.scale.set(1 + squash * 0.6, 1 - squash, 1 + squash * 0.6); root.rotation.y = -0.1 + look.x * 0.1;
      setArm('R', R); setArm('L', L); [R.at.x, L.at.x, L.f.x, R.at.y] = keep;
      // Repaint the face only when something on it changed.
      if (t > blink + 0.15) blink = t + (Math.random() < 0.2 ? 0.12 : 1.8 + Math.random() * 3.4);
      const [e, brow, m] = pose.face, eyes = sleepy ? 'shut' : e, open = !still && t > blink ? Math.round(abs(1 - (t - blink) / 0.075) * 3) / 3 : 1, lips = talk ? (sin(t * 21) + sin(t * 6.1) * 0.7 > 0.1 ? 'talk' : 'smile') : m;
      const state = { eyes, brow, mouth: lips, open: min(1, open), gx: Math.round(look.x * 16) / 16, gy: Math.round(look.y * 16) / 16 }, key = Object.values(state).join();
      if (key !== drawn) { drawn = key; drawFace(pen, man, state); map.needsUpdate = true; }
      renderer.render(scene, cam);
    },
    poses: Object.keys(POSES), root,
  });
  api.view('figure', 100, 78); api.draw(0); await renderer.compileAsync(scene, cam);
  return api;
}
