// The guide's 3D figure: Nakul as a swordsman. The head is in head.js, the moving face in expression.js; everything is built in code.
// Units: the ground is y = 0 and he faces +z. "R" is his right side, the viewer's left.
import * as THREE from 'three';
import { Build, rgb, vec, round } from './shapes.js';
import { buildHead, buildEars, buildNeck, buildHair, curve, smooth } from './head.js';
import { drawFace, FACE_W, FACE_H, ZOOM } from './expression.js';

const { sin, cos, abs, min, max, exp, hypot, sqrt, PI } = Math;
const SKIN = [253 / 255, 189 / 255, 134 / 255], COAT = rgb(0xe2801c), LINING = rgb(0x8f2a1c), TRIM = rgb(0x251c20), CREAM = rgb(0xfff2dd), CLOTH = rgb(0x35304a), RED = rgb(0xd8402b), GOLD = rgb(0xffc04a), STEEL = rgb(0xdfe6ee), WOOD = rgb(0x5b2417);
const HEAD = [0, 6.47, 0.08], HEADSIZE = 0.3, HIPS = 3.7, NECK = [0, 5.62, -0.02], SHOULDER = [0.8, 5.3, -0.02], UPPER = 1.2, FORE = 1.12, HAND = 1.42;

// ---- Clothes ----
const HILT = [vec([-0.8, 5.55, -0.62]), vec([-1.42, 6.75, -0.5])];
// Reads a table of rows [place, a, b, c ...] at any place.
const table = (...rows) => { const lines = rows[0].slice(1).map((_, k) => curve(...rows.map((r) => [r[0], r[k + 1]]))); return (v) => lines.map((f) => f(v)); };
const TORSO = table([0, 5.66, 0.02, 0.02], [0.07, 5.6, 0.34, 0.3], [0.2, 5.4, 0.72, 0.38], [0.36, 5.0, 0.8, 0.5], [0.7, 4.2, 0.66, 0.46], [1, 3.5, 0.68, 0.48]);
const SHELL = table([0, 5.68, 0.36, 0.32, 0.6], [0.08, 5.58, 0.66, 0.4, 0.64], [0.18, 5.36, 0.98, 0.5, 0.6], [0.36, 4.75, 0.95, 0.62, 0.56], [0.62, 3.85, 0.92, 0.64, 0.6], [1, 2.35, 1.12, 0.84, 0.7]);
function buildBody() {
  const b = new Build();
  b.grid((u, v) => { const [y, x, z] = TORSO(v), a = u * 2 * PI; return [x * sin(a), y, z * cos(a)]; }, 32, 20, CREAM, { close: true });
  b.ball([0, 5.18, 0.27], [0.21, 0.42, 0.24], SKIN);
  for (const s of [-1, 1]) b.tube([[s * 0.26, 5.68, -0.24], [s * 0.36, 5.6, 0.12], [s * 0.2, 5.1, 0.5], [s * -0.2, 4.4, 0.56], [s * -0.34, 4.0, 0.46]], () => [0.1, 0.04], s < 0 ? TRIM : TRIM.map((v) => v * 1.5), { nv: 24, flat: [0, 0.3, 1] });
  b.tube([[0, 3.5, 0], [0, 3.78, 0], [0, 4.06, 0]], (t) => { const k = t < 0.02 || t > 0.98 ? 0.92 : 1; return [0.72 * k, 0.53 * k]; }, TRIM, { nu: 28, nv: 40 });
  b.grid((u, v) => { const a = u * 2 * PI, c = v * 2 * PI; return [(0.73 + 0.03 * cos(c)) * sin(a), 3.8 + 0.045 * sin(c), (0.54 + 0.03 * cos(c)) * cos(a)]; }, 30, 6, GOLD, { close: true });
  b.ball([0.12, 3.8, 0.57], [0.09, 0.1, 0.06], GOLD).tube([[0.12, 3.78, 0.6], [0.13, 3.42, 0.66], [0.16, 3.05, 0.66]], round(0.045), GOLD);
  // The coat: an open shell with some thickness, with a border along its edges and soft folds that grow downwards.
  const coat = (u, v, k = 0) => { const [y, x, z, g] = SHELL(v), a = g + u * (2 * PI - 2 * g), f = 1 + 0.03 * v * v * cos(a * 7) + 0.012 * v * cos(a * 13 + 1); return [(x * f - k) * sin(a), y, (z * f - k) * cos(a)]; };
  const vs = [0, 0.04, 0.08, 0.13, 0.18, 0.25, 0.33, 0.42, 0.52, 0.62, 0.72, 0.82, 0.9, 0.955, 0.96, 1], swing = (v) => max(0, v - 0.45) ** 2 * 1.5;
  b.grid((u, v) => (v > 1 ? coat(u, 2 - v, 0.05) : coat(u, v)), 60, [...vs, ...vs.map((v) => 2 - v).reverse()], (u, v) => (v > 1.02 ? LINING : v > 0.957 ? TRIM : COAT), { sway: (u, v) => swing(v > 1 ? 2 - v : v) });
  for (const u of [0, 1]) b.tube(Array.from({ length: 14 }, (_, i) => coat(u, i / 13, 0.01)), () => [0.1, 0.05], TRIM, { nv: 30, flat: [0, 0.1, 1], sway: (_, v) => swing(v) });
  b.tube([[-0.82, 5.6, -0.62], [0.1, 3.95, -0.8], [1.05, 2.2, -0.92]], round(0.1, 0.07), WOOD, { nv: 24 }).tube([[-0.88, 5.72, -0.61], [-0.82, 5.6, -0.62], [-0.76, 5.48, -0.63]], round(0.12, 0.09), GOLD);
  return b.done();
}
function hilt(b, a, c) {
  const d = c.clone().sub(a), p = (t) => a.clone().addScaledVector(d, t).toArray();
  b.tube([p(-0.02), p(0.02), p(0.06)], round(0.19, 0.19), GOLD, { nu: 16 }).tube([p(0.05), p(0.5), p(0.96)], round(0.075), TRIM, { nv: 20 }).tube([p(0.94), p(0.98), p(1.03)], round(0.09), GOLD);
  for (let i = 0; i < 6; i++) b.tube([p(0.14 + i * 0.135), p(0.17 + i * 0.135), p(0.2 + i * 0.135)], round(0.088), RED);
  return b;
}
function buildLegs() {
  const b = new Build();
  for (const s of [-1, 1]) {
    b.grid((u, v) => { const k = v > 1 ? 0.88 : 1, t = min(1, v), a = u * 2 * PI, r = (0.42 + 0.17 * t) * (1 + 0.05 * t * cos(a * 7)) * k; return [s * (0.26 + 0.24 * t) + cos(a) * r, 3.75 - 3.1 * t + (v > 1 ? 0.16 : 0), sin(a) * r]; }, 42, [0, 0.12, 0.25, 0.4, 0.55, 0.7, 0.85, 1, 1.2], (u, v) => (v > 1 ? TRIM : CLOTH), { close: true, sway: (u, v) => min(1, v) ** 3 * 0.16 });
    b.tube([[s * 0.5, 1, 0.0], [s * 0.5, 0.6, 0.0], [s * 0.5, 0.2, 0.0]], () => [0.17, 0.18], CREAM, { nu: 14 });
    for (const y of [0.4, 0.52]) b.tube([[s * 0.5, y - 0.02, 0], [s * 0.5, y, 0], [s * 0.5, y + 0.02, 0]], round(0.19), TRIM, { nu: 16 });
    b.ball([s * 0.54, 0.21, 0.2], [0.2, 0.17, 0.44], CREAM).tube([[s * 0.54, 0.09, 0.19], [s * 0.54, 0.05, 0.19], [s * 0.54, 0, 0.19]], round(0.23, 0.48), WOOD, { nu: 18 });
  }
  return b.done();
}

// ---- Poses ----
// Heights are in the units of a small sketch figure; HEIGHT turns them into his.
// One arm: at = wrist, f = where the fingers point, n = where the palm faces, c = how far the thumb and fingers are closed, pole = where the elbow points.
const OPEN = [0.05, 0.05, 0.03, 0.06, 0.12], SOFT = [0.3, 0.3, 0.35, 0.4, 0.45], FIST = [0.9, 1, 1, 1, 1], POINT = [0.85, 0, 1, 1, 1];
const HEIGHT = curve([1.5, 3.35], [1.7, 3.8], [2.7, 5.2], [3.1, 5.72], [3.8, 6.5]), arm = ([x, y, z], f, n, c = OPEN, pole = [-1, -0.7, -0.4]) => ({ at: [x * 1.12, HEIGHT(y), z * 1.08], f, n, c, pole }), mx = ([x, y, z]) => [-x, y, z];
const flip = (a) => ({ at: mx(a.at), f: mx(a.f), n: mx(a.n), pole: mx(a.pole), c: a.c }), both = (a) => ({ R: a, L: flip(a) });
const DOWN = arm([-1.3, 1.52, 0.24], [-0.12, -1, 0.15], [1, 0, 0.15], SOFT, [-0.7, 0, -1]), HIP = arm([-1.0, 1.68, 0.44], [0.75, -0.35, 0.5], [0.4, -0.3, -0.85], FIST, [-1, 0.2, -0.4]);
const UP = arm([-1.5, 3.3, 0.45], [-0.12, 1, 0.1], [0, 0, 1], OPEN, [-0.8, -1, -0.1]), SIDE = arm([-1.5, 2.25, 0.8], [-0.65, 0.2, 0.65], [0.15, 0.9, 0.35], OPEN, [-0.5, -1, -0.3]);
const CHEST = arm([-0.44, 2.42, 0.86], [0.92, 0.3, 0], [0, 0, -1], OPEN, [-1, -0.8, 0]), GRIP = arm([-1.32, 2.4, 0.85], [0.35, 0.05, 0.93], [0.93, 0, -0.35], FIST, [-0.8, -1, 0]);
const FRONT = arm([-0.24, 2.32, 0.98], [0.1, 0.95, 0.25], [1, 0, 0.05], OPEN, [-1, -0.9, 0]);
// face: eyes (open, happy, shut, wide), eyebrows (calm, bold, worried), mouth (smile, grin, o, flat, wavy).
const SMILE = ['open', 'calm', 'smile'], JOY = ['open', 'calm', 'grin'], LAUGH = ['happy', 'calm', 'grin'], BOLD = ['open', 'bold', 'smile'], UNSURE = ['open', 'worried', 'wavy'], WOW = ['wide', 'worried', 'o'], REST = ['shut', 'calm', 'flat'];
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
  point: { R: arm([-1.52, 2.85, 0.75], [-0.95, 0.12, 0.25], [0.2, 0, -1], POINT, [-0.2, -1, -0.4]), L: flip(HIP), face: ['open', 'bold', 'grin'], head: [-0.28, 0.03, 0] },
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

// ---- Look: flat colour, one shadow step, warm lantern light on the edge and an ink line ----
const SHADE = 'const vec3 SHADE = vec3(.83, .66, .55);', PUSH = 'p.xyz += vN * line * -p.z; p.z += p.z * line * 1.6;'; // the ink line goes outward, and back so that it never shows through
const VERT = `attribute float sway; uniform float line, t; varying vec3 vN, vC;
void main(){ vC = color; vN = normalize(normalMatrix * normal); vec3 q = position; float s = t * 1.7 + position.y * 1.6 + position.x;
  q.x += sway * .07 * sin(s); q.z += sway * .09 * sin(s * .8 + 1.); q.y += sway * .03 * sin(s * 1.3);
  vec4 p = modelViewMatrix * vec4(q, 1.); ${PUSH} gl_Position = projectionMatrix * p; }`;
const FRAG = `varying vec3 vN, vC;
void main(){ vec3 c = vC, n = normalize(vN); float dark = 1. - smoothstep(.2, .3, dot(c, vec3(.33))), lit = smoothstep(-.02, .05, dot(n, normalize(vec3(.35, .5, .6))));
  c *= mix(vec3(.72, .54, .5), vec3(1.), lit);
  c += dark * lit * smoothstep(.8, .86, dot(n, normalize(vec3(.35, .8, .5)))) * vec3(.12, .1, .12);
  c = mix(c, vec3(1., .72, .32), .5 * (1. - dark) * smoothstep(.62, .7, 1. - n.z) * smoothstep(.25, .5, -n.x));
  gl_FragColor = vec4(c, 1.); }`;
// The head wears its two drawings, joined at the temple. blend: 0 front, 1 side, up to 2 softer at the back, -1 plain, -2 the neck.
const HEAD_VERT = `attribute vec2 side; attribute float blend; uniform float line; varying vec2 vF, vS; varying vec3 vN, vC; varying float vB;
void main(){ vF = uv; vS = side; vB = blend; vC = color; vN = normalize(normalMatrix * normal); vec4 p = modelViewMatrix * vec4(position, 1.); ${PUSH} gl_Position = projectionMatrix * p; }`;
const HEAD_FRAG = `uniform sampler2D face, profile; varying vec2 vF, vS; varying vec3 vN, vC; varying float vB; ${SHADE}
void main(){ vec3 n = normalize(vN), c = vC;
  if (vB > -.5) c = mix(texture2D(face, vF).rgb, mix(texture2D(profile, vS).rgb, textureLod(profile, vS, 2.5).rgb, clamp(vB - 1., 0., 1.)), clamp(vB, 0., 1.));
  else if (vB < -1.5) { // the neck: a shadow under the jaw, and the short hair of the nape
    c *= mix(vec3(1.), SHADE, smoothstep(0., .03, vS.y + 2.5 + .28 * max(0., vS.x) - .62 * smoothstep(.1, -.7, vS.x)));
    float back = smoothstep(-.35, -.6, vS.x); c = mix(c, textureLod(profile, vec2((2.7 - max(vS.x, -1.1)) / 6.4, 1. - (2.7 - vS.y) / 5.2), 2.).rgb, back * smoothstep(-2.3, -2.1, vS.y)); }
  c *= mix(SHADE, vec3(1.), smoothstep(-.3, -.2, dot(n, normalize(vec3(.35, .5, .8)))));
  gl_FragColor = vec4(c, 1.); }`;
const INK = 'void main(){ gl_FragColor = vec4(.08, .05, .055, 1.); }';

// Fills `api`, which the guide already holds.
export async function createFigure(canvas, still, api) {
  const picture = (url) => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => no(new Error(`no picture ${url}`)); i.src = url; }), [art, sideArt] = await Promise.all(['./face-front.webp', './face-side.webp'].map(picture));
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(18, 1, 1, 100), clock = { value: 0 }, ink = { value: 0.001 };
  const pad = Object.assign(document.createElement('canvas'), { width: FACE_W * ZOOM, height: FACE_H * ZOOM }), pen = pad.getContext('2d'), texture = (t) => { t.colorSpace = THREE.NoColorSpace; t.anisotropy = 8; t.needsUpdate = true; return { value: t }; };
  const face = texture(new THREE.CanvasTexture(pad)), profile = texture(new THREE.Texture(sideArt)), material = (vertexShader, fragmentShader, line) => new THREE.ShaderMaterial({ vertexShader, fragmentShader, vertexColors: true, side: line ? THREE.BackSide : THREE.FrontSide, uniforms: { line: line || { value: 0 }, t: clock, face, profile } });
  const plain = material(VERT, FRAG), outline = material(VERT, INK, ink), headMat = material(HEAD_VERT, HEAD_FRAG), headInk = material(HEAD_VERT, INK, ink), thin = { value: 0.001 }, hairInk = material(VERT, INK, thin), hairMat = material(VERT, FRAG.replace('.5 * (1. - dark)', '0.').replace('vec3(.12, .1, .12)', 'vec3(0.)')); // no shine or lantern light on the hair: it would sparkle
  const add = (parent, geo, mat = plain, edge = outline) => { const g = new THREE.Group(); for (const m of [mat, edge]) { const o = new THREE.Mesh(geo, m); o.frustumCulled = false; g.add(o); } parent.add(g); return g; };

  const root = new THREE.Group(), body = new THREE.Group(), head = new THREE.Group();
  scene.add(root); root.add(body); body.position.y = HIPS; const trunk = new THREE.Group(); trunk.position.y = -HIPS; body.add(trunk);
  add(root, buildLegs()); add(trunk, buildBody()); const onBack = add(trunk, hilt(new Build(), ...HILT).done());
  head.position.set(...NECK); trunk.add(head); const top = new THREE.Group(), stem = new THREE.Group();
  for (const g of [top, stem]) { g.scale.setScalar(HEADSIZE); g.position.set(...HEAD.map((v, i) => v - NECK[i])); } head.add(top); trunk.add(stem); stem.position.add(head.position);
  add(top, buildHead(SKIN), headMat, headInk); add(top, buildEars(SKIN), headMat, headInk); add(top, buildHair(), hairMat, hairInk); add(stem, buildNeck(SKIN), headMat, headInk);

  // ---- Arms: the sleeve and the fingers are bent by moving their points ----
  const X = new THREE.Vector3(), Y = new THREE.Vector3(), Z = new THREE.Vector3(), M = new THREE.Matrix4(), T = new THREE.Vector3(), N = new THREE.Vector3(), W = new THREE.Vector3(), Q = new THREE.Vector3();
  // Along the sleeve: place, width, how far it hangs. After the cuff it turns and goes back inside.
  const RINGS = [[0, 0.16, 0], [0.08, 0.32, 0], [0.2, 0.36, 0.02], [0.36, 0.35, 0.03], [0.5, 0.36, 0.06], [0.64, 0.4, 0.13], [0.76, 0.45, 0.22], [0.835, 0.48, 0.28], [0.85, 0.485, 0.29], [0.895, 0.5, 0.33], [0.885, 0.45, 0.31], [0.78, 0.36, 0.2], [0.6, 0.2, 0.06]], LAST = RINGS.length - 1;
  const sleeveGeo = new Build().grid((u, v) => [cos(u * 2 * PI), v * 3, sin(u * 2 * PI)], 22, RINGS.map((_, i) => i / LAST), (u, v) => (v > 0.77 ? LINING : v > 0.6 ? TRIM : COAT), { close: true })
    .grid((u, v) => [cos(u * 2 * PI), v * 3, sin(u * 2 * PI)], 12, [0, 0.5, 1], CREAM, { close: true });
  const SPREAD = [0.118, 0.041, -0.038, -0.112];
  const makeHand = (m) => {
    const b = new Build().ball([0, 0.15, 0], [0.165, 0.2, 0.09], SKIN);
    for (let i = 0; i < 5; i++) b.grid((u, v) => [cos(u * 2 * PI), v, sin(u * 2 * PI)], 8, 8, SKIN, { close: true });
    const geo = b.done(), first = 20 * 13, P = geo.attributes.position; let was = '';
    // Each finger is a tube that rolls towards the palm by its number in c.
    const curl = (c) => {
      const key = c.map((v) => v.toFixed(2)).join(); if (key === was) return; was = key; let n = first;
      c.forEach((k, i) => {
        const thumb = i === 0, len = thumb ? 0.27 : [0.29, 0.33, 0.31, 0.24][i - 1], r = thumb ? 0.054 : 0.045; let y = thumb ? 0.08 : 0.27, z = 0, x = thumb ? 0.12 : SPREAD[i - 1], a = 0;
        const turn = thumb ? 0.75 * (1 - k) - 0.5 * k : 0;
        for (let j = 0; j <= 8; j++) {
          const v = 1 - (1 - j / 8) ** 1.7, w = r * sqrt(max(0, 1 - max(0, (v - 0.8) / 0.2) ** 2));
          for (let q = 0; q < 8; q++) { const s = (q / 8) * 2 * PI, ny = -sin(a) * sin(s) * w, nz = cos(a) * sin(s) * w; P.setXYZ(n++, m * (x + cos(s) * w * cos(turn)), y + ny - cos(s) * w * sin(turn), z + nz); }
          const step = len / 8; a = thumb ? k * 0.9 * v : min(3.5, k * 4.1 * v + (v > 0 ? k * 0.35 : 0)); y += cos(a) * step * cos(turn); z += sin(a) * step; x += (thumb ? sin(turn) : (1 - k) * SPREAD[i - 1] * 0.7) * step;
        }
      });
      P.needsUpdate = true; geo.computeVertexNormals();
    };
    curl(OPEN); return { geo, curl };
  };
  const arms = Object.fromEntries([['R', 1], ['L', -1]].map(([k, m]) => { const geo = sleeveGeo.done(), hand = makeHand(m); if (m < 0) { const i = hand.geo.index.array; for (let j = 0; j < i.length; j += 3) [i[j + 1], i[j + 2]] = [i[j + 2], i[j + 1]]; }
    if (m < 0) { const P = hand.geo.attributes.position; for (let j = 0; j < 260; j++) P.setX(j, -P.getX(j)); hand.geo.computeVertexNormals(); }
    add(trunk, geo); const group = add(trunk, hand.geo); group.scale.setScalar(HAND); return [k, { m, geo, hand, group }]; }));
  const held = add(arms.R.group, hilt(new Build(), vec([0.13, 0.2, 0.06]), vec([-0.62, 0.2, 0.06])).tube([[0.15, 0.2, 0.06], [0.9, 0.2, 0.05], [1.8, 0.27, 0.02]], (t) => [0.055 * (t > 0.92 ? (1 - t) * 12.5 : 1) + 0.002, 0.018], STEEL, { nv: 30 }).done()); held.visible = false;

  const S = new THREE.Vector3(), E = new THREE.Vector3(), H = new THREE.Vector3(), d = new THREE.Vector3(), pole = new THREE.Vector3(), mid = new THREE.Vector3(), bone = new THREE.QuadraticBezierCurve3(), down = new THREE.Vector3(0, -1, 0);
  function setArm(k, a) {
    const { m, geo, hand, group } = arms[k]; S.set(-m * SHOULDER[0], SHOULDER[1], SHOULDER[2]); d.copy(a.at).sub(S); const len = min(d.length(), (UPPER + FORE) * 0.99); d.normalize(); H.copy(S).addScaledVector(d, len);
    S.y += 0.16 * max(0, d.y); pole.copy(a.pole).addScaledVector(d, -a.pole.dot(d)).normalize();
    const c = (UPPER * UPPER + len * len - FORE * FORE) / (2 * UPPER * len); E.copy(S).addScaledVector(d, UPPER * c).addScaledVector(pole, UPPER * sqrt(max(0, 1 - c * c)));
    bone.v0.copy(S); bone.v2.copy(H); bone.v1.copy(E).multiplyScalar(2).addScaledVector(mid.copy(S).add(H), -0.5).lerp(E, 0.35);
    const P = geo.attributes.position; let n = 0;
    const ring = (t, w, hang, count) => { bone.getPoint(t, Q); bone.getTangent(t, T); W.crossVectors(T, pole).normalize(); N.crossVectors(W, T); X.copy(down).addScaledVector(T, -down.dot(T)); for (let i = 0; i < count; i++) { const s = (i / count) * 2 * PI; P.setXYZ(n++, Q.x + (W.x * cos(s) + N.x * sin(s)) * w + X.x * hang, Q.y + (W.y * cos(s) + N.y * sin(s)) * w + X.y * hang, Q.z + (W.z * cos(s) + N.z * sin(s)) * w + X.z * hang); } };
    for (const [t, w, hang] of RINGS) ring(t, w, hang, 22);
    ring(0.6, 0.17, 0, 12); ring(0.955, 0.175, 0, 12); ring(1, 0.15, 0, 12);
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
    // `bust` for the round button, `figure` (from the belt up) for the open window, `full` for all of him. Width and height are CSS pixels.
    view(kind, w, h) {
      renderer.setPixelRatio(min(2, max(1.5, devicePixelRatio))); renderer.setSize(w, h, false); cam.aspect = w / h;
      const [y, tall] = { bust: [6.28, 2.35], figure: [5.55, 4.3], full: [3.8, 8.2] }[kind]; cam.position.set(0, y + (kind === 'bust' ? 0 : 0.35), tall / 2 / Math.tan((cam.fov * PI) / 360) + 0.6); cam.lookAt(0, y, 0); cam.updateProjectionMatrix();
      ink.value = 0.36 / h; thin.value = 0.2 / h; if (still) api.draw(t); // a little over one CSS pixel of ink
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
        if (t - pointer.at < 2.5) { const r = canvas.getBoundingClientRect(), dx = pointer.x - r.left - r.width / 2, dy = r.top + r.height * 0.3 - pointer.y, far = hypot(dx, dy) || 1; aim.set(dx, dy).multiplyScalar(min(1, far / 240) / far); }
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
      const [e, brow, m] = pose.face, eyes = sleepy ? 'shut' : e, open = !still && t > blink ? Math.round(abs(1 - (t - blink) / 0.075) * 3) / 3 : 1, lips = talk ? ['smile', 'talk2', 'talk', 'talk2'][Math.floor((sin(t * 19) + sin(t * 7.3) * 0.8 + 1.8) / 3.6 * 3.99)] : m;
      const state = { eyes, brow, mouth: lips, open: min(1, open), gx: Math.round(look.x * 16) / 16, gy: Math.round(look.y * 16) / 16 }, key = Object.values(state).join();
      if (key !== drawn) { drawn = key; drawFace(pen, art, state); face.value.needsUpdate = true; }
      renderer.render(scene, cam);
    },
    poses: Object.keys(POSES), root,
  });
  api.view('figure', 100, 78); api.draw(0); await renderer.compileAsync(scene, cam);
  return api;
}
