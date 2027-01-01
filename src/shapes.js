// Tools for building 3D shapes in code: tubes, balls and grids of points with colours.
import * as THREE from 'three';

const { sin, cos, min, max, PI } = Math;
export const rgb = (h) => [(h >> 16) / 255, ((h >> 8) & 255) / 255, (h & 255) / 255], vec = (a) => new THREE.Vector3(...a);

// ---- Building shapes ----
export class Build {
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
  // A tube along points. size(t) is [width, thickness]; `flat` is the direction of the thickness.
  tube(pts, size, color, { nu = 10, nv = 14, flat = [0, 0, 1], ...opt } = {}) { return this.grid(along(pts.map(vec), size, vec(flat)), nu, nv, color, { close: true, ...opt }); }
  done() {
    const g = new THREE.BufferGeometry();
    for (const [name, a, n] of [['position', this.pos, 3], ['color', this.col, 3], ['sway', this.sway, 1], ['uv', this.uv, 2]]) g.setAttribute(name, new THREE.Float32BufferAttribute(a, n));
    g.setIndex(this.idx); g.computeVertexNormals(); return g;
  }
}
const T = new THREE.Vector3(), N = new THREE.Vector3(), W = new THREE.Vector3(), Q = new THREE.Vector3();
export function along(pts, size, flat) {
  const curve = pts.length === 3 ? new THREE.QuadraticBezierCurve3(...pts) : new THREE.CatmullRomCurve3(pts);
  return (u, v) => {
    const t = min(1, max(0, v)), [w, d] = size(v), a = u * 2 * PI; curve.getPoint(t, Q); curve.getTangent(t, T);
    W.crossVectors(T, flat).normalize(); N.crossVectors(W, T);
    return [Q.x + W.x * cos(a) * w + N.x * sin(a) * d, Q.y + W.y * cos(a) * w + N.y * sin(a) * d, Q.z + W.z * cos(a) * w + N.z * sin(a) * d];
  };
}
export const round = (w, d = w) => (t) => { const k = Math.sqrt(max(0, 1 - max(0, 1 - t / 0.12) ** 2)) * Math.sqrt(max(0, 1 - max(0, (t - 0.88) / 0.12) ** 2)); return [w * k, d * k]; };
