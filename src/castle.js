// Builds the floating castle: tiers, curved roofs, five real rooms, and the drifting world around it.
// Everything is generated in code, so there is no model file to download.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export const COLORS = { ink: '#0b0807', lantern: '#ffb52e', vermilion: '#e4412b' };

// Every colour that changes between the two themes. `rooms` is [wall, floor].
export const THEMES = {
  dark: {
    sky: '#060404', fog: [62, 178], wall: '#e2cdb0', wood: '#52240f', roof: '#4a3f3c', stone: '#3a2c26',
    glow: '#ffb765', lantern: '#ffb840', modRoof: '#1d1412', modWood: '#4a2010', moon: '#d99a3d', papers: '#ffe6bd',
    sun: ['#ffd9ad', 2.1], hemi: ['#ffb271', '#7a2c0c', 1.15], beam: '#4a2417', view: '#060404', bloom: 0.28, room: 1,
    rooms: { about: ['#c8741a', '#d9ad66'], work: ['#94190f', '#4a2015'], skills: ['#6b120c', '#4d2a1a'], tools: ['#2a1711', '#a8702c'], contact: ['#c8741a', '#d9ad66'] },
  },
  light: {
    sky: '#f7ecd9', fog: [80, 230], wall: '#fffaf0', wood: '#8d4a28', roof: '#5b504c', stone: '#b9a78f',
    glow: '#ffe3ad', lantern: '#ffb52e', modRoof: '#a99a88', modWood: '#c08a5f', moon: '#ffc24d', papers: '#ffffff',
    sun: ['#fff3da', 2.9], hemi: ['#ffffff', '#ffd9a0', 1.9], beam: '#d9a468', view: '#f7ecd9', bloom: 0, room: 0.52,
    rooms: { about: ['#ffcf73', '#fff0cf'], work: ['#f6dfb6', '#e9cfa3'], skills: ['#ffd98f', '#fff0cf'], tools: ['#f3e2c2', '#ffe1a3'], contact: ['#ffcf73', '#fff0cf'] },
  },
};

const TIERS = [
  { y: 0, h: 8, w: 40, d: 28 },
  { y: 10, h: 7, w: 32, d: 22 },
  { y: 19, h: 6.5, w: 22, d: 17 },
  { y: 27.5, h: 6, w: 13.4, d: 12 },
];

// x, y: door base centre. z: front wall. w, h, d: room size. dw, dh: door size.
export const ROOMS = {
  about: { name: 'About', x: -9, y: 10, z: 11, w: 12, h: 6, d: 16, dw: 5.6, dh: 4.6, wall: '#f0a11f', floor: '#ffdf9a' },
  work: { name: 'Work', x: 0, y: 0, z: 14, w: 15, h: 7, d: 27, dw: 8.4, dh: 5.8, wall: '#a82519', floor: '#5c2a1c' },
  skills: { name: 'Skills', x: 9, y: 10, z: 11, w: 12, h: 6, d: 16, dw: 5.6, dh: 4.6, wall: '#1d63d8', floor: '#9fd0ff' },
  tools: { name: 'Tools', x: 0, y: 19, z: 8.5, w: 13, h: 5.6, d: 14, dw: 5.4, dh: 4.2, wall: '#1b2f74', floor: '#f2b650' },
  contact: { name: 'Contact', x: 0, y: 27.5, z: 6, w: 11, h: 5.4, d: 10, dw: 4.6, dh: 3.9, wall: '#f0a11f', floor: '#ffe3a8' },
};

// Same layout on every visit.
let seed = 7;
const rnd = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;

function canvasTexture(w, h, draw, repeat) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  if (repeat) t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
}

const shojiTexture = () => canvasTexture(256, 256, (g, w, h) => {
  g.fillStyle = '#ffe2a0'; g.fillRect(0, 0, w, h);
  g.fillStyle = '#ffd079'; g.fillRect(0, h * 0.7, w, h * 0.3);
  g.fillStyle = '#4a2417';
  for (let i = 0; i <= 4; i++) g.fillRect(Math.min(i * w / 4, w - 7) - (i && i < 4 ? 3 : 0), 0, 7, h);
  for (let i = 0; i <= 4; i++) g.fillRect(0, Math.min(i * h / 4, h - 7) - (i && i < 4 ? 3 : 0), w, 7);
});
const tileTexture = () => canvasTexture(64, 64, (g) => {
  g.fillStyle = '#ffffff'; g.fillRect(0, 0, 64, 64);
  g.fillStyle = '#a39a96'; g.fillRect(0, 0, 14, 64);
  g.fillStyle = '#cdc5c1'; g.fillRect(14, 54, 50, 10);
}, true);
const plankTexture = () => canvasTexture(128, 128, (g) => {
  g.fillStyle = '#ffffff'; g.fillRect(0, 0, 128, 128);
  g.fillStyle = '#d6cdc4'; g.fillRect(0, 0, 5, 128); g.fillRect(64, 0, 5, 128);
  g.fillStyle = '#e7dfd8'; g.fillRect(5, 60, 59, 4); g.fillRect(69, 18, 59, 4);
}, true);

export function textTexture(text, { w = 512, h = 192, bg = COLORS.ink, fg = COLORS.lantern, size = 110, font = '"Dela Gothic One", "Arial Black", sans-serif' } = {}) {
  const draw = (g) => {
    g.fillStyle = bg; g.fillRect(0, 0, w, h);
    g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle';
    let s = size;
    do { g.font = `${s}px ${font}`; s -= 4; } while (g.measureText(text).width > w * 0.86 && s > 20);
    g.fillText(text, w / 2, h / 2 + 4);
  };
  const t = canvasTexture(w, h, draw);
  texts.push(() => { draw(t.image.getContext('2d')); t.needsUpdate = true; });
  return t;
}
const texts = [];
export const repaintTexts = () => texts.forEach((paint) => paint());

const box = (w, h, d, x = 0, y = 0, z = 0) => new THREE.BoxGeometry(w, h, d).translate(x, y, z);

// A hipped roof whose slope sags and whose corners sweep up.
function roofGeometry(wo, dO, wi, di, rise, lift) {
  const U = 28, V = 7, pos = [], uv = [], idx = [];
  for (let side = 0; side < 4; side++) {
    const base = pos.length / 3, a = side * Math.PI / 2, odd = side % 2;
    const [ow, od, iw, id] = odd ? [dO, wo, di, wi] : [wo, dO, wi, di];
    for (let v = 0; v <= V; v++) for (let u = 0; u <= U; u++) {
      const t = v / V, s = (u / U) * 2 - 1;
      const x = s * THREE.MathUtils.lerp(ow, iw, t) / 2, z = THREE.MathUtils.lerp(od, id, t) / 2;
      const y = rise * t ** 1.55 + lift * Math.abs(s) ** 6 * (1 - t) ** 2;
      pos.push(x * Math.cos(a) + z * Math.sin(a), y, -x * Math.sin(a) + z * Math.cos(a));
      uv.push(x / 1.1, t * 5);
    }
    for (let v = 0; v < V; v++) for (let u = 0; u < U; u++) {
      const i = base + v * (U + 1) + u, j = i + U + 1;
      idx.push(i, i + 1, j, i + 1, j + 1, j);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx); g.computeVertexNormals();
  return g;
}

function eaveGeometry(w, d, lift, drop) {
  const U = 28, pos = [], idx = [], uv = [];
  for (let side = 0; side < 4; side++) {
    const base = pos.length / 3, a = side * Math.PI / 2, [ow, od] = side % 2 ? [d, w] : [w, d];
    for (let u = 0; u <= U; u++) {
      const s = (u / U) * 2 - 1, x = s * ow / 2, z = od / 2 + 0.04, y = lift * Math.abs(s) ** 6;
      for (const yy of [y + 0.12, y - drop]) { pos.push(x * Math.cos(a) + z * Math.sin(a), yy, -x * Math.sin(a) + z * Math.cos(a)); uv.push(0, 0); }
    }
    for (let u = 0; u < U; u++) { const i = base + u * 2; idx.push(i, i + 1, i + 2, i + 1, i + 3, i + 2); }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx); g.computeVertexNormals();
  return g;
}

// Soft light around windows and lanterns for phones, where the full-screen glow costs too much.
// One flat card per light, always turned to the camera. Each light is [x, y, z, size, pull towards the camera].
const haloMat = new THREE.ShaderMaterial({
  uniforms: { strength: { value: 0 }, fog: { value: new THREE.Vector2(62, 178) } },
  transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
  vertexShader: `attribute vec3 at; attribute vec2 halo; uniform vec2 fog; varying vec2 p; varying float fade;
    void main() { p = position.xy * 2.0; vec4 v = modelViewMatrix * vec4(at, 1.0); fade = 1.0 - smoothstep(fog.x, fog.y, -v.z); fade *= smoothstep(3.0, 16.0, -v.z);
      v.xy += position.xy * halo.x; v.z += halo.y; gl_Position = projectionMatrix * v; }`,
  fragmentShader: `uniform float strength; varying vec2 p; varying float fade;
    void main() { float d = max(0.0, 1.0 - length(p)); gl_FragColor = vec4(vec3(1.0, 0.66, 0.26) * d * d * strength * fade, 1.0); }`,
});
function halos(list) {
  const g = new THREE.InstancedBufferGeometry(), card = new THREE.PlaneGeometry(1, 1);
  g.index = card.index; g.setAttribute('position', card.attributes.position); g.instanceCount = list.length;
  g.setAttribute('at', new THREE.InstancedBufferAttribute(new Float32Array(list.flatMap((l) => l.slice(0, 3))), 3));
  g.setAttribute('halo', new THREE.InstancedBufferAttribute(new Float32Array(list.flatMap((l) => l.slice(3))), 2));
  const m = new THREE.Mesh(g, haloMat); m.frustumCulled = false; m.renderOrder = 5; m.visible = false;
  return m;
}

export function buildCastle(scene, { lite }) {
  const lights = [], farLights = [[0, 16, -18, 120, 0]]; // the first one is the haze behind the castle
  const ramp = new THREE.DataTexture(new Uint8Array([90, 160, 235, 255]), 4, 1, THREE.RedFormat);
  ramp.needsUpdate = true;
  const toon = (color, extra = {}) => new THREE.MeshToonMaterial({ color, gradientMap: ramp, ...extra });

  const shoji = shojiTexture(), plank = plankTexture();
  const mats = {
    wall: toon('#efe6da'), wood: toon('#5a2b1b'), rail: toon(COLORS.vermilion), gold: toon('#ffbe3d', { emissive: '#6b3c00' }),
    roof: toon('#3157a8', { map: tileTexture(), side: THREE.DoubleSide }),
    eave: toon('#ffbe3d', { emissive: '#5c3300', side: THREE.DoubleSide }),
    glow: new THREE.MeshBasicMaterial({ map: shoji, color: '#ffcf86' }),
    lantern: new THREE.MeshBasicMaterial({ color: '#ffc04a' }),
    stone: toon('#54648f'),
  };

  const castle = new THREE.Group();
  scene.add(castle);
  const parts = new Map();
  const put = (mat, geo) => { if (!parts.has(mat)) parts.set(mat, []); parts.get(mat).push(geo.index ? geo.toNonIndexed() : geo); };

  const rooms = Object.values(ROOMS);
  TIERS.forEach((t, i) => {
    const top = t.y + t.h, next = TIERS[i + 1], doors = rooms.filter((r) => r.y === t.y);

    // Front wall with real openings, so the camera can pass through.
    const face = new THREE.Shape([[-t.w / 2, 0], [t.w / 2, 0], [t.w / 2, t.h], [-t.w / 2, t.h]].map((p) => new THREE.Vector2(...p)));
    doors.forEach((r) => face.holes.push(new THREE.Path([[r.x - r.dw / 2, 0.02], [r.x + r.dw / 2, 0.02], [r.x + r.dw / 2, r.dh], [r.x - r.dw / 2, r.dh]].map((p) => new THREE.Vector2(...p)))));
    put(mats.wall, new THREE.ExtrudeGeometry(face, { depth: 0.4, bevelEnabled: false }).translate(0, t.y, t.d / 2 - 0.4));
    put(mats.wall, box(t.w, t.h, 0.4, 0, t.y + t.h / 2, -t.d / 2));
    for (const s of [-1, 1]) put(mats.wall, box(0.4, t.h, t.d, s * t.w / 2, t.y + t.h / 2, 0));

    // Beams, posts and lit windows on all four sides.
    for (const y of [0.25, t.h * 0.52, t.h - 0.3]) {
      const clear = y > 0.3 && y < t.h - 1;
      if (!clear) put(mats.wood, box(t.w + 0.7, 0.5, 0.35, 0, t.y + y, t.d / 2 + 0.05));
      put(mats.wood, box(t.w + 0.7, 0.5, 0.35, 0, t.y + y, -t.d / 2 - 0.05));
      for (const s of [-1, 1]) put(mats.wood, box(0.35, 0.5, t.d + 0.7, s * (t.w / 2 + 0.05), t.y + y, 0));
    }
    const window = (x, z, rot, wide) => {
      put(mats.glow, new THREE.PlaneGeometry(wide, t.h * 0.5).rotateY(rot).translate(x, t.y + t.h * 0.42, z));
      lights.push([x, t.y + t.h * 0.42, z, 8, 1.2]);
    };
    const step = 3.2;
    for (let x = -t.w / 2 + 1.6; x < t.w / 2 - 0.8; x += step) {
      const hit = doors.some((r) => Math.abs(x - r.x) < r.dw / 2 + 1.5);
      if (!hit) window(x, t.d / 2 + 0.06, 0, 2.1);
      window(x, -t.d / 2 - 0.24, Math.PI, 2.1);
      if (!doors.some((r) => Math.abs(x - 1.6 - r.x) < r.dw / 2 + 0.2)) put(mats.wood, box(0.4, t.h, 0.4, x - 1.6, t.y + t.h / 2, t.d / 2 + 0.1));
      put(mats.wood, box(0.4, t.h, 0.4, x - 1.6, t.y + t.h / 2, -t.d / 2 - 0.1));
    }
    for (let z = -t.d / 2 + 1.8; z < t.d / 2 - 0.8; z += step) for (const s of [-1, 1]) {
      window(s * (t.w / 2 + 0.24), z, s * Math.PI / 2, 2.1);
      put(mats.wood, box(0.4, t.h, 0.4, s * (t.w / 2 + 0.1), t.y + t.h / 2, z - 1.6));
    }
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) put(mats.wood, box(0.8, t.h, 0.8, sx * t.w / 2, t.y + t.h / 2, sz * t.d / 2));

    // Balcony rail, open in front of each door.
    const by = t.y + 0.1, bz = t.d / 2 + 1.7, bw = t.w + 3.4, bd = t.d + 3.4;
    put(mats.wood, box(bw, 0.25, 1.9, 0, by - 0.1, t.d / 2 + 0.95));
    for (const s of [-1, 1]) {
      put(mats.wood, box(1.9, 0.25, bd, s * (t.w / 2 + 0.95), by - 0.1, 0));
      put(mats.rail, box(0.16, 0.16, bd, s * bw / 2, by + 1.1, 0));
      put(mats.rail, box(0.12, 0.12, bd, s * bw / 2, by + 0.6, 0));
      for (let z = -bd / 2; z <= bd / 2; z += 1.7) put(mats.rail, box(0.18, 1.35, 0.18, s * bw / 2, by + 0.6, z));
    }
    const inDoor = (x) => doors.some((r) => Math.abs(x - r.x) < r.dw / 2 + 0.3);
    for (let x = -bw / 2; x < bw / 2; x += 0.85) if (!inDoor(x) && !inDoor(x + 0.85)) {
      put(mats.rail, box(0.87, 0.16, 0.16, x + 0.42, by + 1.1, bz));
      put(mats.rail, box(0.87, 0.12, 0.12, x + 0.42, by + 0.6, bz));
      if (Math.round(x / 0.85) % 2) put(mats.rail, box(0.18, 1.35, 0.18, x, by + 0.6, bz));
    }

    // Roof
    const over = 4.6 - i * 0.5, wo = t.w + over * 2, dO = t.d + over * 2, lift = 2.3 - i * 0.2;
    const [wi, di, rise] = next ? [next.w + 2.4, next.d + 2.4, next.y - top + 0.7] : [6.4, 0.3, 6.6];
    put(mats.roof, roofGeometry(wo, dO, wi, di, rise, lift).translate(0, top - 0.8, 0));
    put(mats.eave, eaveGeometry(wo, dO, lift, 0.42).translate(0, top - 0.8, 0));
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
      put(mats.lantern, new THREE.CylinderGeometry(0.42, 0.42, 1.1, 10).translate(sx * (wo / 2 - 0.7), top + lift - 2.5, sz * (dO / 2 - 0.7)));
      lights.push([sx * (wo / 2 - 0.7), top + lift - 2.5, sz * (dO / 2 - 0.7), 6, 1]);
    }
    if (!next) {
      put(mats.gold, box(7.4, 0.7, 0.9, 0, top + 5.9, 0));
      for (const s of [-1, 1]) put(mats.gold, new THREE.TorusGeometry(1, 0.28, 8, 14, Math.PI * 0.9).rotateZ(s > 0 ? -0.2 : 0.5).translate(s * 3.6, top + 6.5, 0));
    }
  });
  put(mats.stone, box(43.5, 0.8, 31.5, 0, -0.55, 0));

  // Lanterns beside every door
  rooms.forEach((r) => { lights.push([r.x, r.y + r.dh / 2, r.z, 17, 1.5], [r.x - r.dw / 4, r.y + r.dh / 2, r.z, 9, 1.5], [r.x + r.dw / 4, r.y + r.dh / 2, r.z, 9, 1.5]); for (const s of [-1, 1]) {
    lights.push([r.x + s * (r.dw / 2 + 0.75), r.y + r.dh - 0.6, r.z + 0.75, 5, 1]);
    put(mats.lantern, new THREE.CylinderGeometry(0.4, 0.4, 1.15, 12).translate(r.x + s * (r.dw / 2 + 0.75), r.y + r.dh - 0.6, r.z + 0.75));
    put(mats.wood, new THREE.CylinderGeometry(0.3, 0.3, 0.16, 12).translate(r.x + s * (r.dw / 2 + 0.75), r.y + r.dh + 0.05, r.z + 0.75));
  } });

  const shell = new THREE.Group();
  parts.forEach((list, mat) => {
    list.forEach((g) => { for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'uv'].includes(k)) g.deleteAttribute(k); });
    const m = new THREE.Mesh(mergeGeometries(list), mat);
    m.castShadow = mat !== mats.glow && mat !== mats.lantern;
    m.receiveShadow = m.castShadow;
    shell.add(m);
  });
  shell.add(halos(lights));
  castle.add(shell);

  // The same castle hanging upside down below: up and down stop meaning anything here.
  const mirror = shell.clone();
  mirror.traverse((o) => { o.castShadow = false; });
  mirror.scale.set(0.82, -0.82, 0.82);
  mirror.rotation.y = Math.PI / 2;
  mirror.position.y = -1.4;
  castle.add(mirror);

  // Doors and signs
  const doorGeo = new THREE.PlaneGeometry(1, 1), clickable = [];
  const doorTex = shoji;
  const doors = {};
  for (const [id, r] of Object.entries(ROOMS)) {
    const mat = new THREE.MeshBasicMaterial({ map: doorTex, color: '#ffe0a8', side: THREE.DoubleSide });
    const pair = [-1, 1].map((s) => {
      const m = new THREE.Mesh(doorGeo, mat);
      m.scale.set(r.dw / 2, r.dh, 1);
      m.position.set(r.x + s * r.dw / 4, r.y + r.dh / 2, r.z - 0.2 + s * 0.03);
      m.userData = { room: id, home: m.position.x, side: s };
      castle.add(m); clickable.push(m);
      return m;
    });
    const sign = new THREE.Mesh(new THREE.BoxGeometry(4.6, 1.35, 0.25), [0, 1, 2, 3, 4, 5].map((f) => f === 4
      ? new THREE.MeshBasicMaterial({ map: textTexture(r.name, { h: 150 }) }) : mats.wood));
    sign.position.set(r.x, r.y + r.dh + 0.8, r.z + 0.45);
    sign.userData.room = id;
    castle.add(sign); clickable.push(sign);
    doors[id] = { pair, mat, sign, r, open: 0 };
  }

  // Rooms
  const interiors = {}, roomMats = {};
  for (const [id, r] of Object.entries(ROOMS)) {
    const g = new THREE.Group();
    g.position.set(r.x, r.y + 0.05, r.z - 0.45);
    const lit = (c, k = 0.42, extra = {}) => new THREE.MeshLambertMaterial({ color: c, emissive: c, emissiveIntensity: k, ...extra });
    const wall = lit(r.wall), wood = lit('#4a2417', 0.5), floorTex = plank.clone();
    floorTex.repeat.set(r.w / 2.4, r.d / 2.4); floorTex.needsUpdate = true;
    const floor = lit(r.floor, 0.3, { map: floorTex });
    roomMats[id] = { wall, wood, floor };
    const mk = (geo, m) => { const o = new THREE.Mesh(geo, m); g.add(o); return o; };
    mk(new THREE.PlaneGeometry(r.w, r.d).rotateX(-Math.PI / 2).translate(0, 0, -r.d / 2), floor);
    mk(new THREE.PlaneGeometry(r.w, r.d).rotateX(Math.PI / 2).translate(0, r.h, -r.d / 2), wood);
    if (id !== 'contact') mk(new THREE.PlaneGeometry(r.w, r.h).translate(0, r.h / 2, -r.d), wall);
    for (const s of [-1, 1]) mk(new THREE.PlaneGeometry(r.d, r.h).rotateY(-s * Math.PI / 2).translate(s * r.w / 2, r.h / 2, -r.d / 2), wall);
    const beams = [];
    for (let z = 0.6; z < r.d; z += 3.1) {
      for (const s of [-1, 1]) beams.push(box(0.34, r.h, 0.34, s * (r.w / 2 - 0.16), r.h / 2, -z));
      beams.push(box(r.w, 0.32, 0.3, 0, r.h - 0.3, -z));
    }
    for (const s of [-1, 1]) beams.push(box(0.22, 0.22, r.d, s * (r.w / 2 - 0.12), r.h * 0.72, -r.d / 2), box(0.2, 0.3, r.d, s * (r.w / 2 - 0.1), 0.15, -r.d / 2));
    beams.push(box(r.w, 0.3, 0.3, 0, 0.15, -r.d + 0.15), box(r.w, 0.22, 0.24, 0, r.h * 0.86, -r.d + 0.12));
    mk(mergeGeometries(beams), wood);
    const lamps = [];
    for (let z = id === 'skills' ? 13 : 2.2; z < r.d; z += id === 'work' ? 6.2 : 4) for (const s of [-1, 1]) lamps.push(new THREE.SphereGeometry(0.36, 14, 10).scale(1, 1.3, 1).translate(s * (r.w / 2 - 1.1), r.h - 1.1, -z));
    mk(mergeGeometries(lamps), mats.lantern);
    if (id === 'contact') {
      // A round window that looks straight out at the moon.
      const s = new THREE.Shape([[-r.w / 2, 0], [r.w / 2, 0], [r.w / 2, r.h], [-r.w / 2, r.h]].map((p) => new THREE.Vector2(...p)));
      s.holes.push(new THREE.Path().absarc(0, 2.8, 1.9, 0, Math.PI * 2, true));
      mk(new THREE.ShapeGeometry(s, 40).translate(0, 0, -r.d), wall);
      mk(new THREE.TorusGeometry(1.95, 0.16, 8, 48).translate(0, 2.8, -r.d + 0.05), wood);
      mk(box(3.9, 0.12, 0.12, 0, 2.8, -r.d + 0.05), wood); mk(box(0.12, 3.9, 0.12, 0, 2.8, -r.d + 0.05), wood);
    }
    castle.add(g);
    interiors[id] = g;
  }
  // The top room's window needs a hole in the castle's back wall too.
  const moonView = new THREE.Mesh(new THREE.CircleGeometry(2.3, 40), new THREE.MeshBasicMaterial({ color: '#1a2f6b' }));
  moonView.position.set(0, ROOMS.contact.y + 2.85, ROOMS.contact.z - 0.45 - ROOMS.contact.d - 0.3);
  const moonDisc = new THREE.Mesh(new THREE.CircleGeometry(0.95, 40), new THREE.MeshBasicMaterial({ color: '#ffe9b8' }));
  moonDisc.position.set(0.45, ROOMS.contact.y + 3.3, moonView.position.z + 0.05);
  castle.add(moonView, moonDisc);

  // ---- The endless world: tumbling rooms, stairs and lanterns ----
  const world = new THREE.Group();
  scene.add(world);
  const count = lite ? 150 : 300;
  const bodyGeo = new THREE.BoxGeometry(7, 4.6, 7), roofG = new THREE.ConeGeometry(6.6, 2.6, 4, 1).rotateY(Math.PI / 4).translate(0, 3.6, 0);
  const slabG = mergeGeometries([box(8.4, 0.5, 8.4, 0, -2.4, 0), ...[-1, 1].flatMap((a) => [-1, 1].map((b) => box(0.5, 4.8, 0.5, a * 3.5, 0, b * 3.5)))]);
  mats.modRoof = toon('#000'); mats.modWood = toon('#000');
  const layers = [[bodyGeo, mats.glow], [roofG, mats.modRoof], [slabG, mats.modWood]].map(([g, m]) => new THREE.InstancedMesh(g, m, count));
  const dummy = new THREE.Object3D(), tint = new THREE.Color();
  for (let i = 0; i < count; i++) {
    let x, y, z;
    do {
      const a = rnd() * Math.PI * 2, rad = 62 + rnd() * 70;
      x = Math.cos(a) * rad * 1.15; z = Math.sin(a) * rad; y = -70 + rnd() * 165;
    } while ((z > 8 && Math.abs(x) < 34 + z * 0.62) || (z < 0 && Math.hypot(x + 9, y - 34) < 34));
    dummy.position.set(Math.round(x / 4) * 4, Math.round(y / 4) * 4, Math.round(z / 4) * 4);
    dummy.rotation.set(...[0, 1, 2].map(() => Math.floor(rnd() * 4) * Math.PI / 2));
    const s = 0.8 + rnd() * 1.1; dummy.scale.set(s * (rnd() > 0.7 ? 2 : 1), s, s);
    dummy.updateMatrix();
    layers.forEach((l) => l.setMatrixAt(i, dummy.matrix));
    layers[0].setColorAt(i, tint.setScalar(0.3 + rnd() * 0.6));
    if (i % 2) farLights.push([...dummy.position.toArray(), 17 * s, 6 * s]);
  }
  layers.forEach((l) => { l.frustumCulled = false; world.add(l); });
  world.add(halos(farLights));

  const stairs = new THREE.InstancedMesh(mergeGeometries(Array.from({ length: 16 }, (_, k) => box(3.4, 0.35, 1.1, 0, k * 0.55, -k * 1))), mats.wood, 40);
  for (let i = 0; i < 40; i++) {
    const a = rnd() * Math.PI * 2, rad = 48 + rnd() * 45;
    let z = Math.sin(a) * rad; if (z > 0) z = -z;
    const x = Math.cos(a) * rad * 1.2;
    dummy.position.set(x + Math.sign(x) * 42, -45 + rnd() * 110, z);
    dummy.rotation.set(...[0, 1, 2].map(() => Math.floor(rnd() * 4) * Math.PI / 2)); dummy.scale.setScalar(1.2);
    dummy.updateMatrix(); stairs.setMatrixAt(i, dummy.matrix);
  }
  stairs.frustumCulled = false; world.add(stairs);

  // Larger rooms close by that turn a quarter every time you change rooms.
  const shifters = [[-46, 30, -4], [48, 4, -6], [-50, -12, -8], [39, 34, -8], [-30, 48, -20], [30, 54, -26]].map(([x, y, z], i) => {
    const g = new THREE.Group();
    [[bodyGeo, mats.glow], [roofG, mats.roof], [slabG, mats.wood]].forEach(([geo, m]) => g.add(new THREE.Mesh(geo, m)));
    g.position.set(x, y, z); g.scale.setScalar(1.05); g.rotation.set(0, 0, (i % 4) * Math.PI / 2);
    g.userData = { axis: i % 2 ? 'x' : 'z', base: (i % 4) * Math.PI / 2, y, turn: 0 };
    world.add(g); return g;
  });

  const moon = new THREE.Mesh(new THREE.CircleGeometry(27, 64), new THREE.MeshBasicMaterial({ color: '#ffe3a3', fog: false }));
  moon.position.set(-14, 48, -150);
  world.add(moon);

  // Loose paper drifting through the air
  const papers = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.42, 0.6), new THREE.MeshBasicMaterial({ color: '#fff1cf', side: THREE.DoubleSide }), lite ? 70 : 160);
  const drift = Array.from({ length: papers.count }, () => ({ x: (rnd() - 0.5) * 90, y: rnd() * 70 - 12, z: 16 + rnd() * 46, s: 0.4 + rnd(), r: rnd() * 6 }));
  papers.frustumCulled = false; world.add(papers);

  const moonLight = new THREE.DirectionalLight('#bcd0ff', 2.5);
  moonLight.position.set(-38, 62, 58);
  moonLight.castShadow = !lite;
  moonLight.shadow.mapSize.set(2048, 2048);
  Object.assign(moonLight.shadow.camera, { left: -42, right: 42, top: 46, bottom: -30, near: 10, far: 160 });
  moonLight.shadow.bias = -0.0006; moonLight.shadow.normalBias = 0.12;
  const roomLight = new THREE.PointLight('#ffdba0', 14, 26, 1.5);
  const hemi = new THREE.HemisphereLight('#fff', '#fff', 1);
  scene.add(moonLight, hemi, roomLight);

  function setTheme(name) {
    const t = THEMES[name];
    for (const k of ['wall', 'wood', 'roof', 'stone', 'glow', 'lantern', 'modRoof', 'modWood']) mats[k].color.set(t[k]);
    scene.background.set(t.sky); scene.fog.color.set(t.sky); [scene.fog.near, scene.fog.far] = t.fog;
    moon.material.color.set(t.moon); moonDisc.material.color.set(t.moon); moonView.material.color.set(t.view); papers.material.color.set(t.papers);
    moonLight.color.set(t.sun[0]); moonLight.intensity = t.sun[1];
    hemi.color.set(t.hemi[0]); hemi.groundColor.set(t.hemi[1]); hemi.intensity = t.hemi[2];
    for (const [id, m] of Object.entries(roomMats)) {
      const paint = (mat, c) => { mat.color.set(c).multiplyScalar(t.room); mat.emissive.copy(mat.color); };
      paint(m.wall, t.rooms[id][0]); paint(m.floor, t.rooms[id][1]); paint(m.wood, t.beam);
    }
  }

  const v = new THREE.Vector3();
  return {
    setTheme, castle, doors, interiors, clickable, roomLight, mats,
    highlight: null,
    setHalos(k) {
      if (haloMat.uniforms.strength.value === k) return;
      haloMat.uniforms.strength.value = k;
      scene.traverse((o) => { if (o.material === haloMat) o.visible = k > 0.01; });
    },
    update(time, dt, camera, turn, still) {
      for (const [id, d] of Object.entries(doors)) {
        const { r } = d;
        v.set(r.x, r.y + r.dh / 2, r.z);
        const dx = Math.abs(camera.position.x - r.x), dz = camera.position.z - r.z, dy = Math.abs(camera.position.y - v.y);
        const near = dx < r.w / 2 + 3 && dy < 6 && dz < 20;
        const goal = near ? THREE.MathUtils.smoothstep(20 - dz, 0, 11) : this.highlight === id ? 0.3 : 0;
        d.open += (goal - d.open) * (still ? 1 : 1 - Math.exp(-9 * dt));
        d.pair.forEach((m) => { m.position.x = m.userData.home + m.userData.side * d.open * (r.dw / 2 - 0.05); });
        d.sign.scale.setScalar(THREE.MathUtils.damp(d.sign.scale.x, this.highlight === id ? 1.22 : 1, 10, dt));
        interiors[id].visible = d.open > 0.004;
      }
      shifters.forEach((g, i) => {
        const u = g.userData;
        u.turn = still ? turn : THREE.MathUtils.damp(u.turn, turn, 2.4 - i * 0.15, dt);
        g.rotation[u.axis] = u.base + u.turn * Math.PI / 2;
        g.position.y = u.y + Math.sin(time * 0.35 + i) * 0.9;
      });
      drift.forEach((p, i) => {
        const y = ((p.y - time * p.s * 0.7 + 12) % 70 + 70) % 70 - 12;
        dummy.position.set(p.x + Math.sin(time * 0.4 * p.s + p.r) * 3, y, p.z);
        dummy.rotation.set(time * p.s + p.r, time * 0.7 * p.s, p.r); dummy.scale.setScalar(1);
        dummy.updateMatrix(); papers.setMatrixAt(i, dummy.matrix);
      });
      papers.instanceMatrix.needsUpdate = true;
    },
  };
}
