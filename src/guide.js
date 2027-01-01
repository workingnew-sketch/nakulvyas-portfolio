// The guide's window: the 3D figure's place, the conversation, voice in and out, and the trips to rooms.
// What it says is in answers.js; how it understands is in brain.js; the figure is in model.js and its lip sync in lips.js.
import { createBrain } from './brain.js';
import { IDLE } from './answers.js';
import { createLips } from './lips.js';

const $ = (s) => document.querySelector(s);

export function createGuide({ go, openWork, startForm, setTheme, figure, still }) {
  const box = $('#guide-box'), btn = $('#guide-btn'), canvas = $('#figure'), stage = $('#guide-stage'), log = $('#guide-log'), next = $('#guide-next'), mic = $('#mic'), input = $('#guide-in'), voice = $('#voice');
  const brain = createBrain(), small = () => innerWidth < 761 || innerHeight < 521, root = document.documentElement;
  const lips = figure.lips = createLips();
  let idle, travel, utter; // the browser can drop a voice line that nothing holds, and then it never says that it ended

  // One figure, two places: head and shoulders in the button, or standing behind the open window.
  function place() {
    if (!root.classList.contains('has-figure')) return;
    const out = !box.hidden && getComputedStyle(stage).display !== 'none', home = out ? stage : btn;
    btn.classList.toggle('empty', out);
    if (canvas.parentElement !== home) home.prepend(canvas);
    figure.view(out ? 'figure' : 'bust', canvas.clientWidth, canvas.clientHeight);
  }
  addEventListener('resize', place);

  function hush() { utter = null; lips.stop(); figure.energy = 0; window.speechSynthesis?.cancel(); }
  function speak(line) {
    hush();
    if (!voice.checked || !('speechSynthesis' in window)) return;
    const u = utter = new SpeechSynthesisUtterance(line), mine = (fn) => (e) => { if (utter === u) fn(e); }; // ignore late news from a line that was cut off
    const voices = speechSynthesis.getVoices();
    u.voice = voices.find((v) => v.lang.replace('_', '-') === 'en-IN') || voices.find((v) => v.lang.startsWith('en')) || null;
    u.lang = u.voice?.lang || 'en-IN';
    u.onstart = mine(() => { figure.energy = 0.7; lips.start(line, performance.now()); });
    u.onboundary = mine((e) => { if (e.name !== 'sentence') lips.word(e.charIndex, performance.now()); });
    u.onend = u.onerror = mine(hush);
    speechSynthesis.speak(u);
  }

  // Wait for a flight that is already on its way, then do the thing.
  function whenLanded(fn, delay = 0) {
    clearTimeout(travel);
    travel = setTimeout(() => (root.classList.contains('flying') ? whenLanded(fn, 200) : fn()), delay);
  }
  function run(a, delay = 0, keepOpen = false) {
    if (a.close) return toggle(false);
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
    reveal();
  }
  // Shows the newest message from its first line.
  function reveal() { const p = log.lastChild; log.scrollTop = p.className === 'me' ? log.scrollHeight : p.offsetTop - log.offsetTop - 60; }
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
    const asks = (a.chips || []).map((c) => ({ label: c, ask: c }));
    next.replaceChildren(...(a.actions || []).slice(0, 4).map((x) => button(x, true)), ...asks.slice(0, Math.max(2, 4 - (a.actions || []).length)).map((x) => button(x)));
    box.classList.toggle('touring', !!a.touring);
    figure.pose(a.pose, 12); place(); reveal(); // the buttons and the tour change the height of the conversation
    if (aloud) speak(a.text);
    if (a.auto) run(a.auto, 700, a.id === 'tour');
    clearTimeout(idle);
    idle = setTimeout(() => !box.hidden && !document.hidden && (say('guide', IDLE.text), figure.pose(IDLE.pose, 20)), 90000);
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
    place();
    if (open) {
      if (!log.children.length) show(brain.hello()); else log.scrollTop = log.scrollHeight;
      if (focus && matchMedia('(pointer: fine)').matches) input.focus({ preventScroll: true });
    } else { hush(); rec?.abort(); figure.pose('stand'); clearTimeout(idle); if (focus) btn.focus({ preventScroll: true }); }
  }

  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  let rec = null, listening = false;
  const setMic = (on) => { listening = on; mic.setAttribute('aria-pressed', on); mic.textContent = on ? 'Listening' : 'Speak'; figure.energy = on ? 1 : 0; if (on) figure.pose('steeple'); };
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
      hush();
      try { rec.start(); setMic(true); } catch { setMic(false); }
    });
  } else mic.hidden = true;

  btn.addEventListener('click', () => toggle(box.hidden));
  btn.addEventListener('pointerenter', () => box.hidden && figure.pose('welcome', 2.5));
  $('#guide-close').addEventListener('click', () => toggle(false));
  $('#guide-form').addEventListener('submit', (e) => { e.preventDefault(); ask(input.value); input.value = ''; });
  try { voice.checked = localStorage.getItem('voice') !== 'off'; } catch { /* private window */ }
  voice.addEventListener('change', () => {
    if (!voice.checked) hush();
    try { localStorage.setItem('voice', voice.checked ? 'on' : 'off'); } catch { /* private window */ }
  });
  box.addEventListener('keydown', (e) => { if (e.key === 'Escape') toggle(false); });
  window.speechSynthesis?.getVoices();
  return { arrived() { root.classList.add('has-figure'); place(); figure.pose(box.hidden ? 'welcome' : 'wave', 4); } };
}
