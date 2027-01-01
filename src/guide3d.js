// Cel-shaded guide character for the web. See README.md for usage.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

const VERT = /* glsl */`
#include <common>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
varying vec2 vUvA; varying vec3 vN; varying vec3 vV; varying float vSide;
void main(){
  vUvA = uv; vSide = position.x;
  #include <beginnormal_vertex>
  #include <morphnormal_vertex>
  #include <skinbase_vertex>
  #include <skinnormal_vertex>
  #include <begin_vertex>
  #include <morphtarget_vertex>
  #include <skinning_vertex>
  #include <project_vertex>
  vN = normalize(normalMatrix * objectNormal); vV = -mvPosition.xyz;
}`;
const FRAG = /* glsl */`
#include <common>
uniform vec2 gaze; uniform sampler2D map; uniform float hasMap, edge, spec, soft, rim; uniform vec3 color, shade, light;
varying vec2 vUvA; varying vec3 vN; varying vec3 vV; varying float vSide;
vec3 enc(vec3 c){ return mix(pow(max(c,0.),vec3(.41666))*1.055-.055, c*12.92, vec3(lessThanEqual(c,vec3(.0031308)))); }
#ifdef EYE
// The ball stays seated in the lids. Only the iris travels, by the same amount in both eyes; lid shadow and shine stay with the light.
vec3 eyeColor(vec2 p){
  float aa = max(fwidth(p.y), .0015);
  vec3 col = mix(vec3(.631,.627,.682), vec3(.925,.929,.949), smoothstep(-.012-aa, .012+aa, p.y - .465));
  p.x -= vSide > -.002 ? .083 : 0.;                          // where the drawing places the left iris
  vec2 q = p - .5 - gaze; float g = length(gaze);
  if(g > .001){ vec2 k = gaze / g; q += k * dot(q, k) * (1. / sqrt(1. - min(g*g*4., .6)) - 1.); }   // a turned iris looks narrower
  float r = length(q), fib = .5 + .5 * sin(atan(q.y, q.x) * 56.);
  vec3 iris = mix(vec3(.20,.125,.10), vec3(.33,.205,.15), fib * smoothstep(.10, .13, r)) * mix(.42, 1.25, smoothstep(-.06, .16, q.y));
  iris = mix(iris, vec3(.063,.043,.043), smoothstep(.183-aa, .183+aa, r));
  iris = mix(vec3(.027,.02,.024), iris, smoothstep(.098-aa, .098+aa, r));
  float lid = .44 - 2.4 * q.x * q.x; iris = mix(vec3(.05,.035,.035), iris, smoothstep(lid-.008-aa, lid+.008+aa, p.y));
  iris = mix(iris, vec3(1.), (1. - smoothstep(.030-aa, .030+aa, length(p - vec2(.572,.470) - gaze * .7))) * smoothstep(lid-.02, lid+.01, p.y));
  return mix(iris, col, smoothstep(.206-aa, .206+aa, r));
}
#endif
void main(){
  vec3 c = color; if(hasMap>.5) c *= texture2D(map, vUvA).rgb;
  vec3 s = enc(c), n = normalize(vN);
  #ifdef EYE
  s = eyeColor(vUvA);
  #endif
  if(!gl_FrontFacing) n = -n;
  float d = dot(n, light), w = fwidth(d)*.75 + soft;
  vec3 o = mix(s*shade, s, smoothstep(edge-w, edge+w, d));
  if(spec>.5){ float h = dot(n, normalize(light + normalize(vV))); o = mix(o, mix(o, vec3(1.), .55), smoothstep(.984,.988,h)); }
  o *= mix(.965, 1.03, smoothstep(-.2, .95, d));                     // gentle roll-off keeps the form readable
  float f = 1. - max(dot(n, normalize(vV)), 0.);
  o += rim * vec3(.55,.68,.78) * smoothstep(.62,.95,f) * smoothstep(-.1,.5,n.y*.5+.35);
  gl_FragColor = vec4(min(o,1.), 1.);
}`;
const OVERT = /* glsl */`
#include <common>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
attribute vec3 aOut; uniform float width, px; varying float vOn;
void main(){
  vec3 objectNormal = aOut;
  #include <skinbase_vertex>
  #include <skinnormal_vertex>
  #include <begin_vertex>
  #include <morphtarget_vertex>
  #include <skinning_vertex>
  vec4 mvPosition = modelViewMatrix * vec4(transformed, 1.);
  float one = -mvPosition.z * px;                       // size of one pixel at this depth
  vec3 nn = normalMatrix * objectNormal; float ln = length(nn); vOn = ln;
  mvPosition.xyz += (ln > .1 ? nn / ln : vec3(0.)) * clamp(width, one*.8, one*4.6);
  mvPosition.z -= .009;                                 // ink only where one shape really stands in front of another
  gl_Position = projectionMatrix * mvPosition;
}`;

function outwardNormals(g, eyes, body) {            // one shared normal per position keeps the ink line unbroken
  const p = g.attributes.position, n = g.attributes.normal, m = new Map(), out = new Float32Array(p.count * 3), keys = [];
  for (let i = 0; i < p.count; i++) {
    const k = Math.round(p.getX(i) * 2e4) + '_' + Math.round(p.getY(i) * 2e4) + '_' + Math.round(p.getZ(i) * 2e4); keys.push(k);
    const a = m.get(k) || [0, 0, 0]; a[0] += n.getX(i); a[1] += n.getY(i); a[2] += n.getZ(i); m.set(k, a);
  }
  for (let i = 0; i < p.count; i++) { const a = m.get(keys[i]), l = Math.hypot(...a) || 1; out[i*3] = a[0]/l; out[i*3+1] = a[1]/l; out[i*3+2] = a[2]/l; if (eyes.some(e => Math.hypot(p.getX(i) - e.x, p.getY(i) - e.y, p.getZ(i) - e.z) < .024)) out[i*3] = out[i*3+1] = out[i*3+2] = 0; } // the painted lids carry their own line
  if (body) for (let i = 0; i < p.count; i++) if (Math.abs(p.getX(i) - .006) < .05 && p.getY(i) > 1.415 && p.getZ(i) > 0) out[i*3] = out[i*3+1] = out[i*3+2] = 0; // so does the open collar
  g.setAttribute('aOut', new THREE.BufferAttribute(out, 3));
}

export const VIEWS = { portrait: { target: [.012, 1.405, .05], height: .80, width: .60 }, face: { target: [.0, 1.62, .06], height: .36, width: .32 } };
const FOV = 24;

// The model is a big file for a phone on mobile data. When the connection drops, go on from the last byte that arrived.
async function download(url) {
  let parts = [], got = 0;
  for (let tries = 0; ;) {
    try {
      const r = await fetch(url, got ? { headers: { Range: `bytes=${got}-` } } : {});
      if (!r.ok) throw new Error(`${url}: ${r.status}`);
      if (r.status !== 206) { parts = []; got = 0; } // the server sent the whole file again
      const reader = r.body.getReader();
      for (let x; !(x = await reader.read()).done;) { parts.push(x.value); got += x.value.length; tries = 0; }
      return new Blob(parts).arrayBuffer();
    } catch (e) {
      if (++tries > 5) throw e;
      await new Promise(next => setTimeout(next, tries * 1500));
    }
  }
}

export class GuideCharacter {
  constructor(el, { url = './character.glb', view = 'portrait', controls = true, follow = true, background = null, canvas = null } = {}) {
    this.el = el; this.follow = follow; this.target = {}; this.now = {}; this.pointer = null; this.gaze = { value: new THREE.Vector2() }; this.eye = new THREE.Vector2(); this.head = new THREE.Vector2(); this.glance = new THREE.Vector2(); this.drift = new THREE.Vector2(); this.nextGlance = 4; this.nextDrift = 1;
    this.reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const r = this.renderer = new THREE.WebGLRenderer({ ...(canvas && { canvas }), antialias: true, alpha: true, preserveDrawingBuffer: false });
    r.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); r.outputColorSpace = THREE.SRGBColorSpace; if (!canvas) { el.appendChild(r.domElement); r.domElement.style.cssText = 'display:block;width:100%;height:100%;touch-action:pan-y'; }
    this.scene = new THREE.Scene(); if (background) this.scene.background = new THREE.Color(background);
    this.camera = new THREE.PerspectiveCamera(FOV, 1, 0.05, 30); this.light = { value: new THREE.Vector3(.20, .50, .84).normalize() }; this.px = { value: .001 };
    if (controls) { const c = this.controls = new OrbitControls(this.camera, r.domElement); c.enableDamping = true; c.enablePan = false; c.minDistance = .5; c.maxDistance = 7; c.minPolarAngle = Math.PI * .30; c.maxPolarAngle = Math.PI * .56; }
    this.setView(view, true);
    this.ro = new ResizeObserver(() => this.resize()); if (!canvas) this.ro.observe(el); this.driven = !!canvas; this.resize();
    this.onMove = e => { this.pointer = { x: e.clientX, y: e.clientY, at: performance.now() }; };
    this.onLeave = () => { this.pointer = null; };
    addEventListener('pointermove', this.onMove, { passive: true }); document.documentElement.addEventListener('pointerleave', this.onLeave);
    this.ready = download(url).then(file => new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).parseAsync(file, '')).then(g => this.init(g));
  }
  init(gltf) {
    this.gltf = gltf; const root = this.root = gltf.scene, list = []; root.traverse(o => o.isSkinnedMesh && list.push(o)); this.faces = [];
    root.updateMatrixWorld(true); const eyes = ['LeftEye', 'RightEye'].map(n => root.getObjectByName(n).getWorldPosition(new THREE.Vector3()));
    for (const m of list) {
      const s = m.material, x = s.userData, skin = s.name === 'skin';
      m.material = new THREE.ShaderMaterial({ name: s.name, defines: s.name === 'eye' ? { EYE: 1 } : {}, vertexShader: VERT, fragmentShader: FRAG, side: s.side, uniforms: { map: { value: s.map }, hasMap: { value: s.map ? 1 : 0 }, color: { value: s.color }, shade: { value: new THREE.Vector3(...(x.shade || [.7, .7, .7])) }, light: this.light, gaze: this.gaze, edge: { value: skin ? -.22 : s.name === 'eye' ? -.6 : .08 }, spec: { value: x.spec || 0 }, soft: { value: skin ? .035 : .05 }, rim: { value: { skin: .03 }[s.name] || 0 } } });
      if (s.map) s.map.anisotropy = 8; m.frustumCulled = false; if (m.morphTargetInfluences) this.faces.push(m);
      if ((x.outline ?? 1) > 0) {
        outwardNormals(m.geometry, skin ? eyes : [], s.name === 'body');
        const o = new THREE.SkinnedMesh(m.geometry, new THREE.ShaderMaterial({ vertexShader: OVERT, fragmentShader: 'varying float vOn; void main(){ if (vOn < .9) discard; gl_FragColor=vec4(.055,.04,.045,1.);}', side: THREE.BackSide, uniforms: { width: { value: .0026 * x.outline }, px: this.px } }));
        o.bind(m.skeleton, m.bindMatrix); o.frustumCulled = false; o.morphTargetInfluences = m.morphTargetInfluences; o.morphTargetDictionary = m.morphTargetDictionary; o.userData.outline = true; m.parent.add(o);
      }
    }
    this.scene.add(root); this.bones = {}; root.traverse(o => { if (o.isBone) this.bones[o.name] = o; }); this.morphs = this.faces[0].morphTargetDictionary;
    this.mixer = new THREE.AnimationMixer(root); this.act = {}; for (const c of gltf.animations) this.act[c.name] = this.mixer.clipAction(c);
    for (const n of ['Blink', 'Smile', 'Surprise', 'TalkPreview']) this.act[n].setLoop(THREE.LoopOnce);
    this.act.Idle.play(); this.last = performance.now(); this.nextBlink = 1.5; this.time = 0;
    if (!this.driven) this.renderer.setAnimationLoop(() => { const n = performance.now(), d = Math.min((n - this.last) / 1000, .05); this.last = n; if (!this.frozen) { this.update(d); this.render(); } });
    return this;
  }
  /** 'neutral' | 'smile' | 'surprise', or a map of morph names to 0..1 */
  setExpression(e) { this.target = typeof e === 'object' ? { ...e } : { smile: { smileLeft: .8, smileRight: .72, browRaise: .12 }, surprise: { surprise: 1 } }[e] || {}; }
  blink() { this.blinkAt = this.time; }
  /** play one of the exported face clips by name */
  playClip(n) { this.act[n].reset().play(); }
  /** visemes: [{time, viseme}], startedAt: () => seconds (for example () => audio.currentTime) */
  talk(visemes, clock) { const t0 = this.time; this.speech = { v: visemes, clock: clock || (() => this.time - t0) }; }
  stopTalking() { this.speech = null; }
  setView(n, now = false) {
    const v = VIEWS[n] || VIEWS.portrait; this.view = n; const a = this.camera.aspect || 1, need = Math.max(v.height, v.width / a), dist = need / 2 / Math.tan(THREE.MathUtils.degToRad(FOV / 2));
    if (this.controls) this.controls.maxDistance = Math.max(VIEWS.portrait.height, VIEWS.portrait.width / a) / 2 / Math.tan(THREE.MathUtils.degToRad(FOV / 2)) * 1.05;
    const t = new THREE.Vector3(...v.target); if (n !== 'face') t.y += (need - v.height) / 2; // keep the cut edge on the bottom of the frame
    const p = t.clone().add(new THREE.Vector3(0, 0, dist)); if (now) { this.camera.position.copy(p); (this.controls?.target || this._t || (this._t = new THREE.Vector3())).copy(t); this.camera.lookAt(t); this.fly = null; } else this.fly = { p, t };
  }
  resize() { const w = this.el.clientWidth || 1, h = this.el.clientHeight || 1; const turned = Math.abs(w / h - (this.fitted || 0)) > .08; this.renderer.setSize(w, h, false); this.camera.aspect = w / h; this.camera.updateProjectionMatrix(); this.px.value = 2 * Math.tan(THREE.MathUtils.degToRad(FOV / 2)) / h; if (turned) { this.fitted = w / h; this.setView(this.view, true); } }
  update(d) {
    this.time += d;
    for (const m of this.faces) m.morphTargetInfluences.fill(0);
    this.mixer.update(d);
    const w = { ...this.target };
    if (this.speech) {
      const t = this.speech.clock(), v = this.speech.v; let i = v.findIndex(x => x.time > t);
      if (i < 0) this.speech = null; else if (i > 0) { const a = v[i-1], b = v[i], k = THREE.MathUtils.smoothstep(t, a.time, b.time); if (a.viseme !== 'REST') w['viseme_' + a.viseme] = (1 - k) * .9; if (b.viseme !== 'REST') w['viseme_' + b.viseme] = Math.max(w['viseme_' + b.viseme] || 0, k * .9); }
    }
    if (this.mouth) { for (const k of ['smileLeft', 'smileRight', 'surprise']) if (w[k]) w[k] *= k === 'surprise' ? .25 : .5; for (const k in this.mouth) w[k] = this.mouth[k]; } // speech leads, the mood stays in the eyes and cheeks
    this.updateGaze(d);
    for (const k in this.morphs) { const s = k.startsWith('viseme') ? (this.mouth ? 45 : 22) : 9; this.now[k] = THREE.MathUtils.damp(this.now[k] || 0, w[k] || 0, s, d); }
    if (this.time > this.nextBlink) { this.blink(); this.nextBlink = this.time + 2.2 + Math.random() * 3.2; }
    const b = this.blinkAt == null ? 9 : this.time - this.blinkAt, bl = b < .07 ? b / .07 : b < .11 ? 1 : Math.max(0, 1 - (b - .11) / .13);
    for (const m of new Set(this.faces.map(m => m.morphTargetInfluences))) for (const k in this.morphs) { const i = this.morphs[k]; m[i] = Math.min(1, Math.max(m[i], this.now[k], k.startsWith('blink') ? Math.max(bl, this.lid || 0) : 0)); }
    if (this.fly) { const k = 1 - Math.exp(-d * 6); this.camera.position.lerp(this.fly.p, k); this.controls?.target.lerp(this.fly.t, k); if (this.camera.position.distanceTo(this.fly.p) < .002) this.fly = null; }
    this.controls?.update();
  }
  /** Where to look, in radians: x to screen right, y down. Follows the pointer, otherwise the visitor with short glances away. */
  wanted(out) {
    out.set(0, 0); if (!this.follow || this.reduced) return out;
    const p = this.pointer, b = this.el.getBoundingClientRect(), t = this.time;
    if (p && performance.now() - p.at < 3500) {
      const f = this._f || (this._f = new THREE.Vector3()); f.set(-.002, 1.64, .1).project(this.camera); const h = b.height / 2 || 1;
      out.set(Math.atan((p.x - b.left - (f.x + 1) * b.width / 2) / h * .55), Math.atan((p.y - b.top - (1 - f.y) * b.height / 2) / h * .55));
      this.glance.set(0, 0); this.nextGlance = t + 2;
    } else {
      if (t > this.nextGlance) {
        const away = this.glance.lengthSq() < 1e-6 && !this.speech;
        if (away) this.glance.set((Math.random() < .5 ? -1 : 1) * (.16 + Math.random() * .16), -.06 + Math.random() * .12); else this.glance.set(0, 0);
        this.nextGlance = t + (away ? .7 + Math.random() * .9 : 2.5 + Math.random() * 3.5);
      }
      out.copy(this.glance);
    }
    if (this.controls) {                                                 // keep looking at the visitor when the figure is turned
      const a = this.controls.getAzimuthalAngle(), v = this.controls.getPolarAngle() - Math.PI / 2, seen = 1 - THREE.MathUtils.smoothstep(Math.abs(a), 1.1, 1.6);
      out.x = (out.x + a) * seen; out.y = (out.y + v) * seen;
    }
    return out;
  }
  updateGaze(d) {
    const M = THREE.MathUtils, w = this.wanted(this._w || (this._w = new THREE.Vector2())), soft = (v, m) => m * Math.tanh(v / m);
    w.set(soft(w.x, .52), soft(w.y, .30));
    if (this.time > this.nextDrift && !this.reduced) { this.drift.set((Math.random() - .5) * .022, (Math.random() - .5) * .014); this.nextDrift = this.time + .5 + Math.random() * 1.3; }
    // the head follows late and only part of the way
    this.head.x = M.damp(this.head.x, M.clamp(w.x * .34, -.16, .16), 3.2, d); this.head.y = M.damp(this.head.y, M.clamp(w.y * .30, -.08, .08), 3.2, d);
    // the eyes jump first, then give back what the head has taken over
    const tx = M.clamp(w.x + this.drift.x - this.head.x, -.29, .29), ty = M.clamp(w.y + this.drift.y - this.head.y, -.14, .16);
    const gap = Math.hypot(tx - this.eye.x, ty - this.eye.y), speed = M.lerp(13, 42, M.smoothstep(gap, .04, .16));
    if (gap > .30 && this.time - (this.blinkAt ?? -9) > 1.2) { this.blink(); this.nextBlink = this.time + 2 + Math.random() * 3; }
    this.eye.x = M.damp(this.eye.x, tx, speed, d); this.eye.y = M.damp(this.eye.y, ty, speed, d);
    this.gaze.value.set(Math.sin(this.eye.x) * .5, Math.sin(this.eye.y) * .5); this.lid = Math.max(0, this.eye.y) * .5;
    const H = this.bones.Head; if (H) { H.rotateY(this.head.x); H.rotateX(this.head.y); }
  }
  render() { this.renderer.render(this.scene, this.camera); }
  dispose() { this.renderer.setAnimationLoop(null); this.ro.disconnect(); removeEventListener('pointermove', this.onMove); document.documentElement.removeEventListener('pointerleave', this.onLeave); this.controls?.dispose(); this.root?.traverse(o => { o.geometry?.dispose(); if (o.material) { o.material.uniforms?.map?.value?.dispose(); o.material.dispose(); } }); this.renderer.dispose(); this.renderer.domElement.remove(); }
}
