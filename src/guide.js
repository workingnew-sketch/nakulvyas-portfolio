// The guide's window: the blob, the conversation, voice in and out, and the trips to rooms.
// What it says is in answers.js; how it understands is in brain.js.
import * as THREE from 'three';
import { createBrain } from './brain.js';
import { IDLE } from './answers.js';

const $ = (s) => document.querySelector(s);

export function createBlob(canvas, still) {
  let renderer;
  try { renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true }); } catch { return { draw() {}, feel() {}, energy: 0 }; }
  renderer.setSize(208, 208, false);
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
  // Eyes: one flat plane in front of the blob. `open` 0 is a blink, `happy` 1 is a smile shape.
  const eyes = { open: { value: 1 }, happy: { value: 0 }, wide: { value: 0 }, gaze: { value: new THREE.Vector2() } };
  const face = new THREE.Mesh(new THREE.PlaneGeometry(1.7, 1.1), new THREE.ShaderMaterial({
    uniforms: eyes, transparent: true, depthTest: false,
    vertexShader: 'varying vec2 p; void main(){p=position.xy; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `varying vec2 p; uniform float open,happy,wide; uniform vec2 gaze; const float A=.022;
      float fill(float d){return smoothstep(A,-A,d);}
      void main(){vec2 q=vec2(abs(p.x)-.31,p.y); vec2 r=vec2(.215+.02*wide,(.285+.05*wide)*max(open,.09)); vec3 ink=vec3(.09,.04,.03);
        float ball=fill((length(q/r)-1.)*min(r.x,r.y));
        vec2 k=vec2(p.x-sign(p.x)*.31,p.y)-gaze*vec2(.085,.11); float pupil=fill(length(k)-(.125-.015*wide)), shine=fill(length(k-vec2(.045,.055))-.038);
        vec3 c=mix(vec3(1.),ink,pupil); c=mix(c,vec3(1.),shine); c=mix(ink,c,smoothstep(.12,.3,open));
        float smile=fill(abs(length(q+vec2(0.,.1))-.2)-.048)*smoothstep(-.06,-.02,q.y);
        gl_FragColor=vec4(mix(c,ink,step(.5,happy)),mix(ball,smile,step(.5,happy)));}`,
  }));
  face.position.z = 1.35; face.renderOrder = 1;
  scene.add(face);

  const aim = new THREE.Vector2(), pointer = { x: 0, y: 0, at: -99 };
  let now = 0, blink = 2.5, wander = 0, awake = 0;
  const watch = (e) => { pointer.x = e.clientX; pointer.y = e.clientY; pointer.at = awake = now; };
  if (!still) for (const type of ['pointermove', 'pointerdown']) addEventListener(type, watch, { passive: true });

  const api = { energy: 0, mood: '', moodUntil: 0,
    feel(mood, seconds = 2.6) { api.mood = mood; api.moodUntil = now + seconds; awake = now; },
    draw(time) {
      const dt = Math.min(0.1, Math.max(0, time - now)); now = time;
      uniforms.t.value = still ? 1.7 : time;
      uniforms.e.value += (api.energy - uniforms.e.value) * 0.08;
      if (!still) {
        if (time > api.moodUntil) api.mood = '';
        const near = 1 - Math.exp(-11 * dt);
        if (time - pointer.at < 2.5) {
          const r = canvas.getBoundingClientRect(), dx = pointer.x - r.left - r.width / 2, dy = r.top + r.height / 2 - pointer.y, d = Math.hypot(dx, dy) || 1;
          aim.set(dx, dy).multiplyScalar(Math.min(1, d / 90) / d);
        } else if (time > wander) { // Nobody is moving: look around, mostly towards the page.
          aim.set(Math.random() * 1.5 - 1.05, Math.random() * 1.3 - 0.45).clampLength(0, 1); wander = time + 1 + Math.random() * 2.4;
        }
        const sleepy = time - awake > 45 && !api.energy;
        if (sleepy) aim.set(-0.1, -0.7);
        eyes.gaze.value.lerp(aim, near);
        face.position.x = eyes.gaze.value.x * 0.16; face.position.y = 0.06 + eyes.gaze.value.y * 0.13;
        if (time > blink + 0.17) blink = time + (Math.random() < 0.2 ? 0.12 : 1.8 + Math.random() * 3.6);
        const lid = time > blink ? Math.abs(1 - (time - blink) / 0.085) : 1;
        eyes.open.value = Math.min(1, lid) * (sleepy ? 0.4 : 1);
        eyes.happy.value = api.mood === 'happy' ? 1 : 0;
        eyes.wide.value += ((api.mood === 'wide' ? 1 : 0) - eyes.wide.value) * near;
      }
      renderer.render(scene, cam);
    } };
  return api;
}

// Answers that change the look in its eyes.
const FACE = { joke: 'happy', greet: 'happy', howareyou: 'happy', thanks: 'happy', praise: 'happy', bye: 'happy', hello: 'happy', lost: 'wide', offtopic: 'wide', insult: 'wide', price: 'wide', tour: 'happy', theme: 'wide' };

export function createGuide({ go, openWork, startForm, setTheme, blob, still }) {
  const box = $('#guide-box'), btn = $('#blob-btn'), pose = $('#guide-pose'), log = $('#guide-log'), next = $('#guide-next'), mic = $('#mic'), input = $('#guide-in'), voice = $('#voice');
  const brain = createBrain(), small = () => innerWidth < 761, root = document.documentElement;
  let idle, travel;

  function speak(line) {
    window.speechSynthesis?.cancel();
    if (!voice.checked || !('speechSynthesis' in window)) return;
    const u = new SpeechSynthesisUtterance(line);
    const voices = speechSynthesis.getVoices();
    u.voice = voices.find((v) => v.lang.replace('_', '-') === 'en-IN') || voices.find((v) => v.lang.startsWith('en')) || null;
    u.lang = u.voice?.lang || 'en-IN';
    u.onstart = () => { blob.energy = 0.7; };
    u.onend = u.onerror = () => { blob.energy = 0; };
    speechSynthesis.speak(u);
  }

  // Wait for a flight that is already on its way, then do the thing.
  function whenLanded(fn, delay = 0) {
    clearTimeout(travel);
    travel = setTimeout(() => (root.classList.contains('flying') ? whenLanded(fn, 200) : fn()), delay);
  }
  function run(a, delay = 0, keepOpen = false) {
    if (a.ask) return ask(a.ask);
    if (a.theme) return setTheme(a.theme === 'other' ? (root.dataset.theme === 'light' ? 'dark' : 'light') : a.theme, true);
    whenLanded(() => {
      if (small() && !keepOpen) toggle(false, false);
      if (a.work !== undefined) openWork(a.work);
      else if (a.service || a.kind) startForm(a);
      else if (a.go) go(a.go);
    }, delay);
  }

  function say(who, text) {
    const p = document.createElement('p');
    p.className = who; p.textContent = text;
    log.append(p);
    while (log.children.length > 60) log.firstChild.remove();
    log.scrollTop = who === 'me' ? log.scrollHeight : p.offsetTop - log.offsetTop - 60;
  }
  function button(a, main) {
    const el = document.createElement(a.href ? 'a' : 'button');
    el.textContent = a.label;
    if (main) el.className = 'main';
    if (a.href) { el.href = a.href; if (a.href.startsWith('http')) { el.target = '_blank'; el.rel = 'noopener'; } }
    else { el.type = 'button'; el.addEventListener('click', () => run(a)); }
    return el;
  }
  function show(a, aloud = true) {
    say('guide', a.text);
    blob.feel(FACE[a.id.split('+')[0]] || '');
    const asks = (a.chips || []).map((c) => ({ label: c, ask: c }));
    next.replaceChildren(...(a.actions || []).slice(0, 4).map((x) => button(x, true)), ...asks.slice(0, Math.max(2, 4 - (a.actions || []).length)).map((x) => button(x)));
    box.classList.toggle('touring', !!a.touring);
    pose.src = `./poses/${a.pose}.webp`;
    if (!still) pose.animate([{ transform: 'translateY(10%)' }, { transform: 'none' }], { duration: 320, easing: 'cubic-bezier(.23,1,.32,1)' });
    if (aloud) speak(a.text);
    if (a.auto) run(a.auto, 700, a.id === 'tour');
    clearTimeout(idle);
    idle = setTimeout(() => !box.hidden && !document.hidden && say('guide', IDLE.text), 90000);
  }
  function ask(q) {
    if (!q.trim()) return;
    clearTimeout(travel);
    say('me', q.trim());
    show(brain.reply(q));
  }
  function toggle(open, focus = true) {
    box.hidden = !open;
    btn.setAttribute('aria-expanded', open);
    if (open) {
      if (!log.children.length) show(brain.hello()); else log.scrollTop = log.scrollHeight;
      if (focus && matchMedia('(pointer: fine)').matches) input.focus({ preventScroll: true });
    } else { window.speechSynthesis?.cancel(); rec?.abort(); blob.energy = 0; clearTimeout(idle); if (focus) btn.focus({ preventScroll: true }); }
  }

  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  let rec = null, listening = false;
  const setMic = (on) => { listening = on; mic.setAttribute('aria-pressed', on); mic.textContent = on ? 'Listening' : 'Speak'; blob.energy = on ? 1 : 0; blob.feel(on ? 'wide' : '', 60); };
  if (SR) {
    $('#mic-note').hidden = false;
    rec = new SR(); rec.lang = 'en-IN'; rec.interimResults = true;
    rec.onresult = (e) => { const r = e.results[e.results.length - 1]; input.value = r[0].transcript; if (r.isFinal) { ask(input.value); input.value = ''; } };
    rec.onerror = (e) => {
      setMic(false);
      if (e.error === 'not-allowed') say('guide', 'The mic is blocked. Allow it in your browser, or type your question.');
      else if (e.error === 'no-speech') say('guide', 'I heard nothing. Please say it again.');
      else if (e.error !== 'aborted') say('guide', 'Speech recognition is not working. Type your question.');
    };
    rec.onend = () => setMic(false);
    mic.addEventListener('click', () => {
      if (listening) return rec.stop();
      window.speechSynthesis?.cancel();
      try { rec.start(); setMic(true); } catch { setMic(false); }
    });
  } else mic.hidden = true;

  btn.addEventListener('click', () => toggle(box.hidden));
  $('#guide-close').addEventListener('click', () => toggle(false));
  $('#guide-form').addEventListener('submit', (e) => { e.preventDefault(); ask(input.value); input.value = ''; });
  try { voice.checked = localStorage.getItem('voice') !== 'off'; } catch { /* private window */ }
  voice.addEventListener('change', () => {
    if (!voice.checked) { window.speechSynthesis?.cancel(); blob.energy = 0; }
    try { localStorage.setItem('voice', voice.checked ? 'on' : 'off'); } catch { /* private window */ }
  });
  box.addEventListener('keydown', (e) => { if (e.key === 'Escape') toggle(false); });
  window.speechSynthesis?.getVoices();
}
