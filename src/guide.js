// The guide: a living blob that listens, answers in English and takes you to a room.
import * as THREE from 'three';
import { GUIDE } from './content.js';

const $ = (s) => document.querySelector(s);

export function createBlob(canvas, still) {
  let renderer;
  try { renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true }); } catch { return { draw() {}, energy: 0 }; }
  renderer.setSize(144, 144, false);
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(35, 1, 0.1, 10);
  cam.position.z = 4.6;
  const uniforms = { t: { value: 1.7 }, e: { value: 0 } };
  scene.add(new THREE.Mesh(new THREE.IcosahedronGeometry(1, 24), new THREE.ShaderMaterial({
    uniforms,
    vertexShader: `uniform float t,e; varying vec3 n,p;
      float w(vec3 q){return sin(q.x*2.3+t*1.1)*sin(q.y*2.7-t*.9)*sin(q.z*2.1+t*.7)+.5*sin(q.y*5.+t*2.2)*sin(q.x*4.3-t*1.6)*e;}
      void main(){vec3 a=normal; float d=w(a); vec3 q=a*(1.+d*(.16+.22*e));
        vec3 tx=normalize(cross(a,vec3(.01,1.,.02))),ty=cross(a,tx); float h=.02;
        vec3 q1=normalize(a+tx*h),q2=normalize(a+ty*h); q1*=1.+w(q1)*(.16+.22*e); q2*=1.+w(q2)*(.16+.22*e);
        n=normalMatrix*normalize(cross(q1-q,q2-q)); n*=sign(dot(n,normalMatrix*a)); p=q;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(q,1.);}`,
    fragmentShader: `varying vec3 n,p; uniform float t;
      void main(){vec3 m=normalize(n); float f=1.-max(m.z,0.); float b=m.y*.5+.5+.18*sin(p.x*3.+t);
        vec3 c=mix(vec3(.89,.25,.17),vec3(1.,.71,.18),smoothstep(.15,.6,b)); c=mix(c,vec3(1.,.94,.82),smoothstep(.45,.95,f));
        c+=vec3(1.)*smoothstep(.93,.985,dot(m,normalize(vec3(-.4,.6,.7))))*.9; gl_FragColor=vec4(c,1.);}`,
  })));
  const api = { energy: 0, draw(time) {
    uniforms.t.value = still ? 1.7 : time;
    uniforms.e.value += (api.energy - uniforms.e.value) * 0.08;
    renderer.render(scene, cam);
  } };
  return api;
}

export function answerFor(text) {
  const q = text.toLowerCase().trim(), tokens = q.split(/[^\p{L}\p{M}\p{N}]+/u);
  const has = (w) => tokens.some((t) => t === w || (w.length > 3 && t.startsWith(w)));
  return Object.keys(GUIDE).find((k) => GUIDE[k].words?.some(has)) || 'lost';
}

export function createGuide({ go, blob, still }) {
  const box = $('#guide-box'), btn = $('#blob-btn'), pose = $('#guide-pose'), text = $('#guide-text'), mic = $('#mic'), input = $('#guide-in');
  let idle, travel;

  function speak(line) {
    speechSynthesis?.cancel();
    if (!$('#voice').checked || !('speechSynthesis' in window)) return;
    const u = new SpeechSynthesisUtterance(line);
    const voices = speechSynthesis.getVoices();
    u.voice = voices.find((v) => v.lang.replace('_', '-') === 'en-IN') || voices.find((v) => v.lang.startsWith('en')) || null;
    u.lang = u.voice?.lang || 'en-IN';
    u.onstart = () => { blob.energy = 0.7; };
    u.onend = u.onerror = () => { blob.energy = 0; };
    speechSynthesis.speak(u);
  }
  function show(key, aloud = true) {
    const a = GUIDE[key];
    text.textContent = a.text;
    pose.src = `./poses/${a.pose}.webp`;
    if (!still) pose.animate([{ transform: 'translateY(8%) scale(.94)', opacity: 0.4 }, { transform: 'translateY(-2%) scale(1.02)', opacity: 1, offset: 0.6 }, { transform: 'none', opacity: 1 }], { duration: 380, easing: 'cubic-bezier(.23,1,.32,1)' });
    if (aloud) speak(a.text);
    clearTimeout(idle);
    if (key !== 'sleep') idle = setTimeout(() => !box.hidden && show('sleep', false), 45000);
  }
  function ask(q) {
    if (!q.trim()) return;
    const key = answerFor(q), a = GUIDE[key];
    show(key);
    clearTimeout(travel);
    if (a.go) travel = setTimeout(() => { if (innerWidth < 700) toggle(false, false); go(a.go); }, 900);
  }
  function toggle(open, focus = true) {
    box.hidden = !open;
    btn.setAttribute('aria-expanded', open);
    if (open) { show('hello'); if (focus && matchMedia('(pointer: fine)').matches) input.focus({ preventScroll: true }); }
    else { window.speechSynthesis?.cancel(); rec?.abort(); clearTimeout(idle); if (focus) btn.focus({ preventScroll: true }); }
  }

  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  let rec = null, listening = false;
  const setMic = (on) => { listening = on; mic.setAttribute('aria-pressed', on); mic.textContent = on ? 'Listening' : 'Speak'; blob.energy = on ? 1 : 0; };
  if (SR) {
    $('#mic-note').hidden = false;
    rec = new SR(); rec.lang = 'en-IN'; rec.interimResults = true;
    rec.onresult = (e) => { const r = e.results[e.results.length - 1]; input.value = r[0].transcript; if (r.isFinal) { ask(input.value); input.value = ''; } };
    rec.onerror = (e) => {
      setMic(false);
      if (e.error === 'not-allowed') text.textContent = 'The mic is blocked. Allow it in your browser, or type your question.';
      else if (e.error === 'no-speech') text.textContent = 'I heard nothing. Please say it again.';
      else if (e.error !== 'aborted') text.textContent = 'Speech recognition is not working. Type your question.';
    };
    rec.onend = () => setMic(false);
    mic.addEventListener('click', () => {
      if (listening) return rec.stop();
      speechSynthesis?.cancel();
      try { rec.start(); setMic(true); } catch { setMic(false); }
    });
  } else mic.hidden = true;

  btn.addEventListener('click', () => toggle(box.hidden));
  $('#guide-form').addEventListener('submit', (e) => { e.preventDefault(); ask(input.value); input.value = ''; });
  box.querySelectorAll('[data-ask]').forEach((b) => b.addEventListener('click', () => ask(b.dataset.ask)));
  $('#voice').addEventListener('change', (e) => { if (!e.target.checked) speechSynthesis?.cancel(); });
  box.addEventListener('keydown', (e) => { if (e.key === 'Escape') toggle(false); });
  window.speechSynthesis?.getVoices();
}
