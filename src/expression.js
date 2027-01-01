// The moving parts of the face: the front drawing is repainted with other eyebrows, eyes and lips.
// All places are pixels of the drawing (440 x 520).
export const FACE_W = 440, FACE_H = 520, ZOOM = 1.6;
const { abs, min, max, sqrt } = Math;
const through = (pts) => (x) => { let i = 0; while (i < pts.length - 2 && x > pts[i + 1][0]) i++; const [a, b] = [pts[i], pts[i + 1]], t = min(1, max(0, (x - a[0]) / (b[0] - a[0]))), s = t * t * (3 - 2 * t); return a[1] + (b[1] - a[1]) * s; };
const LIPS = through([[155, 405], [163, 406], [170, 404], [180, 400], [190, 397], [200, 396.5], [212, 398.5], [228, 396.5], [236, 397], [245, 400], [255, 403.5], [262, 405], [270, 404]]);
// Each eye: the upper and the lower edge of the opening, and the middle of the iris.
const EYES = [
  { up: [[112, 274], [122, 269.5], [131, 266.5], [146, 264], [160, 265], [168, 269], [173, 275]], low: [[112, 274], [121, 276.5], [135, 278.8], [146, 278.6], [158, 276.6], [173, 275]], at: [145.6, 269] },
  { up: [[251, 275], [256, 270], [264, 265.5], [278, 262.8], [293, 266], [302, 269.5], [313, 274.5]], low: [[251, 275], [266, 276.5], [279, 278.5], [294, 278.4], [303, 276], [313, 274.5]], at: [278.8, 269] },
];
const trace = (g, pts, back) => pts.forEach(([x, y], i) => { if (!i) { back ? g.lineTo(x, y) : g.moveTo(x, y); return; } if (i === pts.length - 1) g.lineTo(x, y); else { const [nx, ny] = pts[i + 1]; g.quadraticCurveTo(x, y, (x + nx) / 2, (y + ny) / 2); } });

export function drawFace(g, art, { eyes, brow, mouth, open, gx, gy }) {
  g.setTransform(ZOOM, 0, 0, ZOOM, 0, 0); g.imageSmoothingQuality = 'high'; g.lineCap = g.lineJoin = 'round'; g.drawImage(art, 0, 0, FACE_W, FACE_H);
  // Bends a part of the drawing, one column at a time: what is on `line` moves by move(x), and gap(x) opens below it.
  const bend = (x0, x1, top, bottom, line, move, gap = () => 0) => {
    for (let x = x0; x < x1; x++) {
      const l = line(x), a = l + move(x), b = a + gap(x);
      g.drawImage(art, x, top, 1, l - top, x, top, 1.4, a - top); g.drawImage(art, x, l, 1, bottom - l, x, b, 1.4, bottom - b);
    }
  };

  // Eyebrows: lift at the inner end, lift at the outer end.
  const [inner, outer] = { bold: [1.5, -2], worried: [-7, 2], calm: [-3, -4] }[brow] || [0, 0], up = eyes === 'wide' ? -5 : 0;
  if (inner || outer || up) for (const [x0, x1, m] of [[72, 206, 1], [212, 350, -1]]) bend(x0, x1, 200, 256.5, () => 238, (x) => {
    const t = min(1, max(0, (x - x0 - 8) / (x1 - x0 - 16))), k = m > 0 ? t : 1 - t; return (outer + (inner - outer) * k + up) * min(1, (x - x0) / 12, (x1 - x) / 12);
  });

  // Eyes.
  const shut = eyes === 'happy' || eyes === 'shut' || open < 0.2;
  for (const { up: top, low, at } of EYES) {
    const lid = through(low), k = shut ? 1 : 1 - open, edge = top.map(([x, y]) => [x, y + (lid(x) - y) * k]);
    if (!shut) {
      g.save(); g.beginPath(); trace(g, top); trace(g, [...low].reverse(), true); g.clip(); g.fillStyle = '#f4f2f4'; g.fillRect(100, 255, 230, 30);
      const x = at[0] + gx * 5, y = at[1] - gy * 2.4;
      for (const [r, color, dy] of [[14.2, '#150b08', -1.5], [12.4, '#5b3729', -1.2], [9.5, '#754a39', 1.8], [6.6, '#0b0605', -2]]) { g.fillStyle = color; g.beginPath(); g.ellipse(x, y + dy, r, r * 0.95, 0, 0, 7); g.fill(); }
      g.fillStyle = '#f7f3f1'; for (const s of [-1, 1]) { g.beginPath(); g.ellipse(x + s * 6.4, y - 3.2, 2.3, 1.7, -0.3, 0, 7); g.fill(); }
      g.strokeStyle = 'rgba(40,36,52,.35)'; g.lineWidth = 5; g.beginPath(); trace(g, top); g.stroke(); g.restore();
    }
    const [l, r] = [top[0], top.at(-1)], left = at[0] < 200, mid = (l[0] + r[0]) / 2;
    if (k > 0.02) { // the lid comes down over the drawn lashes, a little darker than the skin around it
      g.fillStyle = '#f0b07c'; g.beginPath(); trace(g, [[l[0] - (left ? 9 : 3), 274], [l[0] + 4, 259], [mid - 14, 252], [mid + 14, 252], [r[0] - 4, 259], [r[0] + (left ? 3 : 9), 274]]);
      trace(g, shut ? [[r[0] + (left ? 3 : 9), 276.5], [r[0] - 8, 284], [mid + 12, 287], [mid - 12, 287], [l[0] + 8, 284], [l[0] - (left ? 9 : 3), 276.5]] : [r, ...edge.slice(1, -1).reverse(), l], true); g.fill();
    }
    const line = eyes === 'happy' ? [[l[0], 277], [l[0] + 14, 270], [mid, 266.5], [r[0] - 14, 270], [r[0], 277]] : shut ? [[l[0] - (left ? 5 : 0), 272], [l[0] + 14, 277], [mid, 279.5], [r[0] - 14, 277.5], [r[0] + (left ? 0 : 5), 272.5]] : edge;
    g.strokeStyle = '#0d0908'; g.lineWidth = shut ? 5.5 : 3.6; g.beginPath(); trace(g, line); g.stroke();
  }

  // Mouth: how far the corners rise, how far it opens, and half its open width.
  const [rise, wide, half] = { smile: [4.5, 0, 50], grin: [9, 13, 47], talk: [3, 9, 40], talk2: [2, 4.5, 42], o: [-1, 17, 25], flat: [0, 0, 50], wavy: [-3.5, 0, 50] }[mouth] || [0, 0, 50];
  if (!rise && !wide) return;
  const off = (x) => abs(x - 212.5) / 57, move = (x) => { const d = off(x); return -rise * (d < 1 ? d * d : max(0, 1 - (d - 1) / 0.42)); }, gap = (x) => wide * sqrt(max(0, 1 - ((x - 212.5) / half) ** 2));
  bend(134, 292, 353, 470, LIPS, move, gap);
  if (!wide) return;
  g.save(); g.beginPath(); for (let x = 212.5 - half; x <= 212.5 + half; x += 1) g.lineTo(x, LIPS(x) + move(x)); for (let x = 212.5 + half; x >= 212.5 - half; x -= 1) g.lineTo(x, LIPS(x) + move(x) + gap(x) + 0.6); g.closePath();
  g.fillStyle = '#4a1512'; g.fill(); g.clip();
  g.strokeStyle = '#fbf6ee'; g.lineWidth = mouth === 'grin' ? 17 : mouth === 'o' ? 5 : 8; g.beginPath(); for (let x = 212.5 - half; x <= 212.5 + half; x += 2) g.lineTo(x, LIPS(x) + move(x) + 1); g.stroke();
  if (mouth !== 'grin') { g.fillStyle = '#b5493f'; g.beginPath(); g.ellipse(212.5, 402 + wide, half * 0.6, 4, 0, 0, 7); g.fill(); } g.restore();
  g.strokeStyle = '#120807'; g.lineWidth = 2.6; g.beginPath(); for (let x = 212.5 - half - 3; x <= 212.5 + half + 3; x += 2) g.lineTo(x, LIPS(x) + move(x)); g.stroke();
}
