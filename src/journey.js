// The camera journey: scroll position in, camera pose out. Also owns the props inside each room.
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { buildCastle, repaintTexts, textTexture, COLORS, ROOMS, THEMES } from './castle.js';
import { PROJECTS, TOOLS } from './content.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z);
const smooth = (t) => t * t * (3 - 2 * t);
export const ORDER = ['top', 'about', 'hub-1', 'work', 'hub-2', 'skills', 'hub-3', 'tools', 'hub-4', 'contact', 'end'];

export function createJourney(canvas, { lite, theme }) {
  let glow = THEMES[theme].bloom, shine = glow;
  const HALO = 1.5; // how strong the phone halos are next to the desktop glow
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: lite, powerPreference: 'high-performance' });
  let dpr = Math.min(devicePixelRatio, lite ? 1.5 : 1.75);
  renderer.shadowMap.enabled = !lite;
  renderer.shadowMap.type = THREE.PCFShadowMap;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color();
  scene.fog = new THREE.Fog('#000', 70, 190);
  const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 400);
  const world = buildCastle(scene, { lite });
  world.setTheme(theme);

  let composer, bloom;
  if (!lite) {
    composer = new EffectComposer(renderer, new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, samples: 4 }));
    bloom = new UnrealBloomPass(new THREE.Vector2(1, 1), glow, 0.6, 0.6);
    composer.addPass(new RenderPass(scene, camera));
    composer.addPass(bloom);
    composer.addPass(new OutputPass());
  }

  // ---- Props ----
  const loader = new THREE.TextureLoader();
  const image = (url) => { const t = loader.load(url); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
  const woodMat = new THREE.MeshLambertMaterial({ color: '#3a1a10', emissive: '#3a1a10', emissiveIntensity: 0.5 });

  // About: one frame, anime on one side and the real photo on the other.
  const portrait = new THREE.Group();
  {
    const w = 3.45, h = 4.6;
    portrait.add(new THREE.Mesh(new THREE.BoxGeometry(w + 0.36, h + 0.36, 0.16), woodMat));
    const back = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: COLORS.vermilion }));
    back.position.z = 0.09;
    const hero = new THREE.Mesh(new THREE.PlaneGeometry(w * 1.06, h * 1.06), new THREE.MeshBasicMaterial({ map: image('./poses/who-me.webp'), transparent: true }));
    hero.position.set(0, h * 0.03, 0.22);
    const real = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: image('./nakul.webp') }));
    real.rotation.y = Math.PI; real.position.z = -0.09;
    portrait.add(back, hero, real);
    portrait.position.set(0, 2.85, -8.4);
    world.interiors.about.add(portrait);
  }

  // Work: freestanding frames down both sides of the hall.
  const works = PROJECTS.map((p, i) => {
    const s = i % 2 ? 1 : -1, g = new THREE.Group(), [w, h] = p.wide ? [4.8, 3] : [2.36, 4.2];
    const poster = image(`./work/${p.id}.webp`);
    const screen = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: poster }));
    screen.position.z = 0.1;
    g.add(new THREE.Mesh(new THREE.BoxGeometry(w + 0.26, h + 0.26, 0.16), woodMat), screen);
    const base = new THREE.Mesh(new THREE.BoxGeometry(w * 0.16, 3, 0.12), woodMat);
    base.position.set(0, -h / 2 - 1.2, -0.05); g.add(base);
    const normal = V(-s * 0.72, 0, 0.69).normalize();
    g.position.set(s * 4.5, 2.95, -4 - i * 3.25);
    g.rotation.y = Math.atan2(normal.x, normal.z);
    world.interiors.work.add(g);
    return { p, g, h, base, screen, normal, poster, video: null };
  });

  // Tools: hanging name boards that light up with the picked goal.
  const boards = TOOLS.map((t, i) => {
    const g = new THREE.Group();
    const face = new THREE.MeshBasicMaterial({ map: textTexture(t, { w: 512, h: 200, bg: '#ffffff', fg: COLORS.ink, size: 84 }) });
    g.add(new THREE.Mesh(new THREE.BoxGeometry(2.5, 0.98, 0.14).translate(0, -0.6, 0), [woodMat, woodMat, woodMat, woodMat, face, woodMat]));
    for (const s of [-1, 1]) g.add(new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.5, 0.04).translate(s * 0.9, 0.1, 0), woodMat));
    g.position.set((i % 3 - 1) * 2.75, 4.35 - Math.floor(i / 3) * 1.38, -10.4 + Math.abs(i % 3 - 1) * 0.35);
    g.rotation.y = (1 - i % 3) * 0.2;
    world.interiors.tools.add(g);
    return { t, g, face, on: 0, goal: 0 };
  });

  // ---- Camera track ----
  let keys = [], portraitView = false;
  function buildTrack() {
    portraitView = camera.aspect < 0.95;
    const far = portraitView ? 1.24 : camera.aspect < 1.35 ? 1.18 : 1;
    const inFov = portraitView ? 66 : 50, outFov = portraitView ? 62 : 45;
    keys = [];
    const add = (id, p, pos, look, o = {}) => keys.push({ t: ORDER.indexOf(id) + p, v: [...pos, ...look, o.sx || 0, o.sy || 0, o.fov || inFov], door: o.door });
    const wide = (id, p, x, y, z, sx = 0, ly = 14) => add(id, p, [x * far, ly + (y - ly) * far, z * far], [0, ly, 0], { sx: portraitView ? 0 : sx, sy: portraitView ? (id === 'top' ? 0.13 : 0.08) : 0, fov: outFov });
    const door = (id, p, room) => { const r = ROOMS[room]; add(id, p, [r.x, r.y + 2.5, r.z + 9], [r.x, r.y + 2.5, r.z - 8], { door: true }); };

    const k = ROOMS.about, a = ROOMS.tools, u = ROOMS.skills, b = ROOMS.contact, w = ROOMS.work;
    const kPose = (dz) => [[k.x, k.y + 2.7, k.z - dz], [k.x, k.y + 2.75, k.z - 9]];
    const kShift = portraitView ? { sy: 0.2 } : { sx: 0.2 };
    wide('top', 0, 6, 5, 80, 0.2); wide('top', 0.3, 3, 9, 70, 0.2); door('top', 0.72, 'about');
    add('about', 0, ...kPose(portraitView ? -0.5 : 0.6), kShift);
    add('about', 0.7, ...kPose(portraitView ? 0 : 1.3), kShift);
    door('hub-1', 0.2, 'about'); wide('hub-1', 0.45, 40, 20, 62); wide('hub-1', 0.6, 30, 12, 64); door('hub-1', 0.82, 'work');

    const N = works.length, len = N + 1;
    works.forEach((f, i) => {
      const small = portraitView && f.p.wide;
      f.g.scale.setScalar(small ? 0.62 : 1);
      f.base.scale.y = small ? 0.35 : 1; f.base.position.y = -f.h / 2 + 0.3 - 1.5 * f.base.scale.y; // a long post would stand behind the title
      f.g.position.x = Math.sign(f.g.position.x) * (portraitView ? 3.4 : 4.5);
      const c = f.g.position.clone().add(V(w.x, w.y + 0.05, w.z - 0.45));
      // On a phone the whole frame must fit the width, and on a short phone the picture makes room for the text.
      const dist = portraitView ? (small ? Math.max(5, 2.7 / camera.aspect) : 8.1 * THREE.MathUtils.clamp(860 / H, 1, 1.25)) : f.p.wide ? 5.8 : 6.4;
      const eye = c.clone().addScaledVector(f.normal, dist);
      const sh = portraitView ? { sy: 0.15 } : { sx: i % 2 ? -0.17 : 0.17 };
      add('work', Math.max(0, i - 0.2) / len, eye.toArray(), c.toArray(), sh);
      add('work', (i + 0.2) / len, eye.clone().addScaledVector(f.normal, -0.25).toArray(), c.toArray(), sh);
    });
    add('work', (N - 0.15) / len, [w.x, w.y + 3, w.z - 14], [w.x, w.y + 3, w.z - 30]);
    door('hub-2', 0.2, 'work'); wide('hub-2', 0.45, -44, 30, 58); wide('hub-2', 0.6, -30, 24, 62); door('hub-2', 0.82, 'skills');
    add('skills', 0, [u.x, u.y + 2.7, u.z - 1.6], [u.x, u.y + 2.6, u.z - 15]);
    add('skills', 0.84, [u.x, u.y + 2.7, u.z - 4], [u.x, u.y + 2.6, u.z - 15]);
    door('hub-3', 0.2, 'skills'); wide('hub-3', 0.45, 36, 32, 60); wide('hub-3', 0.6, 22, 28, 62); door('hub-3', 0.82, 'tools');
    const short = !portraitView && H < 521, aS = portraitView ? { sy: 0.24 } : { sx: short ? 0.27 : 0.22 }; // short: a phone held sideways
    add('tools', 0, [a.x, a.y + 2.6, a.z - (portraitView ? -1.4 : 1.6)], [a.x, a.y + 2.6, a.z - 10], aS);
    add('tools', 0.6, [a.x, a.y + 2.6, a.z - (portraitView ? -1 : 2.2)], [a.x, a.y + 2.6, a.z - 10], aS);
    door('hub-4', 0.2, 'tools'); wide('hub-4', 0.45, -36, 8, 62); wide('hub-4', 0.6, -20, 26, 60); door('hub-4', 0.82, 'contact');
    const bS = { sx: portraitView ? 0 : 0.2 };
    add('contact', 0, [b.x, b.y + 2.6, b.z - 1.2], [b.x, b.y + 2.7, b.z - 9], bS);
    add('contact', 0.8, [b.x, b.y + 2.6, b.z - 2], [b.x, b.y + 2.7, b.z - 9], bS);
    door('end', 0.25, 'contact'); wide('end', 1, 0, 12, 84);

    boards.forEach((q, i) => { const f = portraitView ? 0.66 : short ? 0.62 : 0.74; q.size = f; q.g.position.x = (i % 3 - 1) * 2.75 * f; q.g.position.y = 4.35 - Math.floor(i / 3) * 1.38 * f - (portraitView ? 0.6 : 0); });

    keys.sort((p, q) => p.t - q.t);
    keys.forEach((q, i) => {
      const p = keys[i - 1], n = keys[i + 1];
      q.m = q.v.map((_, c) => {
        if (!p || !n) return 0;
        // Straight through a doorway, never sideways into the frame.
        if (q.door && c !== 2) return 0;
        const l = (q.v[c] - p.v[c]) / (q.t - p.t), r = (n.v[c] - q.v[c]) / (n.t - q.t);
        return l * r <= 0 ? 0 : (2 * l * r) / (l + r);
      });
    });
  }

  const out = new Array(9);
  function sample(t) {
    let i = keys.findIndex((q) => q.t > t);
    if (i < 0) i = keys.length - 1;
    i = Math.max(1, i);
    const a = keys[i - 1], b = keys[i], h = b.t - a.t, s = THREE.MathUtils.clamp((t - a.t) / h, 0, 1), s2 = s * s, s3 = s2 * s;
    for (let c = 0; c < 9; c++) out[c] = (2 * s3 - 3 * s2 + 1) * a.v[c] + (s3 - 2 * s2 + s) * h * a.m[c] + (3 * s2 - 2 * s3) * b.v[c] + (s3 - s2) * h * b.m[c];
    return out;
  }

  // ---- Direct flight from anywhere to a room, always by way of the full castle ----
  let flight = null;
  const hub = { about: 'top', work: 'hub-1', skills: 'hub-2', tools: 'hub-3', contact: 'hub-4' };
  function fly(id, fromT, done) {
    const from = [...pose], order = ORDER.indexOf(id), legs = [];
    const here = Math.floor(fromT), room = ORDER[here];
    if (ROOMS[room]) legs.push([...sample(here + 1.2)]);
    const h = hub[id], wideT = h ? ORDER.indexOf(h) + (h === 'top' ? 0.3 : 0.5) : 0;
    legs.push([...sample(wideT)]);
    if (h) legs.push([...sample(ORDER.indexOf(h) + (h === 'top' ? 0.72 : 0.82))], [...sample(order)]);
    flight = { pts: [from, ...legs], t: 0, dur: 0.75 * legs.length + 0.35, done };
  }

  const pose = [0, 14, 80, 0, 14, 0, 0, 0, 45], look = V(0, 0, 0), pointer = { x: 0, y: 0, sx: 0, sy: 0 };
  function catmull(pts, t) {
    const f = t * (pts.length - 1), i = Math.min(Math.floor(f), pts.length - 2), s = f - i;
    const [p0, p1, p2, p3] = [pts[Math.max(0, i - 1)], pts[i], pts[i + 1], pts[Math.min(pts.length - 1, i + 2)]];
    return p1.map((_, c) => {
      const tan = (a, b, d) => ((b - a) * (d - b) <= 0 ? 0 : (d - a) / 2);
      const m1 = i ? tan(p0[c], p1[c], p2[c]) : 0, m2 = i < pts.length - 2 ? tan(p1[c], p2[c], p3[c]) : 0;
      return (2 * s ** 3 - 3 * s * s + 1) * p1[c] + (s ** 3 - 2 * s * s + s) * m1 + (3 * s * s - 2 * s ** 3) * p2[c] + (s ** 3 - s * s) * m2;
    });
  }

  let W = 1, H = 1, slow = 0, frames = 0;
  function resize() {
    const w = innerWidth, h = canvas.clientHeight || innerHeight;
    if (w === W && h === H) return; // a phone's address bar hides and shows: nothing changed here, and a new size would blank the picture
    W = w; H = h;
    camera.aspect = W / H;
    renderer.setPixelRatio(dpr); renderer.setSize(W, H, false);
    composer?.setPixelRatio(dpr); composer?.setSize(W, H);
    buildTrack();
  }

  function setVideo(active) {
    works.forEach((f, i) => {
      if (!f.p.video) return;
      const on = active >= 0 && Math.abs(i - active) <= 1;
      if (on && !f.video) {
        const v = Object.assign(document.createElement('video'), { src: `./work/${f.p.id}-loop.mp4`, muted: true, loop: true, playsInline: true, preload: 'auto' });
        f.video = v;
        v.addEventListener('playing', () => { const t = new THREE.VideoTexture(v); t.colorSpace = THREE.SRGBColorSpace; f.screen.material.map = t; }, { once: true });
      }
      if (f.video) { if (on && f.video.paused) f.video.play().catch(() => {}); else if (!on && !f.video.paused) f.video.pause(); }
    });
  }

  function draw(t, time, dt, still) {
    let v;
    if (flight) {
      flight.t = Math.min(1, flight.t + dt / flight.dur);
      const e = flight.t < 0.5 ? 2 * flight.t ** 2 : 1 - (-2 * flight.t + 2) ** 2 / 2;
      v = catmull(flight.pts, e);
      if (flight.t >= 1) { const d = flight.done; flight = null; d?.(); }
    } else v = sample(t);
    for (let c = 0; c < 9; c++) pose[c] = v[c];

    const ease = 1 - Math.exp(-4 * dt);
    pointer.sx += (pointer.x - pointer.sx) * ease; pointer.sy += (pointer.y - pointer.sy) * ease;
    const inside = Object.values(ROOMS).find((r) => pose[2] < r.z + 0.5 && Math.abs(pose[0] - r.x) < r.w / 2 && Math.abs(pose[1] - r.y - 2.6) < 3 && pose[2] > r.z - r.d);
    const sway = inside ? 0.28 : 2.6;
    camera.position.set(pose[0] + pointer.sx * sway, pose[1] - pointer.sy * sway * 0.5, pose[2]);
    camera.lookAt(look.set(pose[3], pose[4], pose[5]));
    camera.fov = pose[8];
    camera.setViewOffset(W, H, -pose[6] * W, pose[7] * H, W, H);
    camera.updateProjectionMatrix();

    world.roomLight.intensity = THREE.MathUtils.damp(world.roomLight.intensity, inside ? 22 : 7, 5, dt);
    works.forEach((w) => w.screen.material.color.setScalar(inside ? 1 : 0.62)); // white screens must not glow through the doorway
    // One warm light, always in the room you are in or heading to.
    let best = null, bd = 1e9;
    for (const r of Object.values(ROOMS)) { const d = Math.hypot(pose[0] - r.x, pose[1] - r.y - 2.6, pose[2] - r.z + 4); if (d < bd) { bd = d; best = r; } }
    world.roomLight.position.set(best.x, best.y + 4, inside ? pose[2] - 3 : best.z - 3);

    const f = THREE.MathUtils.clamp(t - 1, 0, 1), flip = still ? 1 : smooth(THREE.MathUtils.clamp((f - 0.12) / 0.3, 0, 1));
    portrait.rotation.y = flip * Math.PI + (still ? 0 : Math.sin(time * 0.7) * 0.05);
    boards.forEach((b, i) => {
      b.on += (b.goal - b.on) * (still ? 1 : 1 - Math.exp(-8 * dt));
      b.face.color.setRGB(0.4 + b.on * 0.6, 0.31 + b.on * 0.16, 0.23 - b.on * 0.2);
      b.g.rotation.z = still ? 0 : Math.sin(time * 1.3 + i) * (0.015 + b.on * 0.035);
      b.g.scale.setScalar(b.size * (1 + b.on * 0.07));
    });
    setVideo(!flight && t >= 2.9 && t < 4 ? Math.round((t - 3) * (works.length + 1)) : -1);
    world.update(time, dt, camera, Math.floor(t / 2), still);

    shine += ((inside ? 0 : glow) - shine) * (still ? 1 : Math.min(1, dt * 6));
    world.setHalos(composer ? 0 : shine * HALO);
    if (composer) { bloom.strength = shine; bloom.enabled = shine > 0.01; composer.render(dt); } else renderer.render(scene, camera);

    // Step quality down on slow machines instead of stuttering.
    if (!still && ++frames > 40 && dt < 0.2) {
      slow = slow * 0.96 + dt * 0.04;
      if (slow > 0.026 && dpr > 0.8) {
        dpr = Math.max(0.8, dpr * 0.8); slow = 0.012; frames = 0;
        if (dpr < 1.05 && composer) { composer.dispose(); composer = null; }
        renderer.setPixelRatio(dpr); renderer.setSize(W, H, false); composer?.setPixelRatio(dpr);
      }
    }
  }

  const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
  function pick(x, y) {
    ndc.set((x / W) * 2 - 1, -(y / H) * 2 + 1);
    ray.setFromCamera(ndc, camera);
    return ray.intersectObjects(world.clickable)[0]?.object.userData.room || null;
  }

  resize();
  return {
    repaintTexts,
    setTheme(name) { glow = THEMES[name].bloom; world.setTheme(name); },
    draw, resize, fly, pick, pointer,
    get flying() { return !!flight; },
    get info() { return { calls: renderer.info.render.calls, tris: renderer.info.render.triangles, dpr, bloom: !!composer, glow: +shine.toFixed(2) }; },
    highlight(id) { world.highlight = id; },
    setTools(list) { boards.forEach((b) => { b.goal = list.includes(b.t) ? 1 : 0; }); },
    freezeShadows() { renderer.shadowMap.autoUpdate = false; },
  };
}
