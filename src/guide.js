// The guide's window: the 3D figure's place, the conversation, voice in and out, and the trips to rooms.
// What it says is in answers.js; how it understands is in brain.js; the figure is in model.js and its lip sync in lips.js.
import { createBrain } from './brain.js';
import { IDLE } from './answers.js';
import { createLips } from './lips.js';
import { HELLO_SAY, latin } from './hinglish.js';
import { clipsFor, pieces } from './voice.js';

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

  function hush() { utter = null; player.pause(); lips.stop(); figure.energy = 0; window.speechSynthesis?.cancel(); }

  // Nakul's own recorded voice comes first. The browser's voice is for a line that has no recording, or when one does not load.
  const player = new Audio(); player.preload = 'auto';
  const SILENCE = 'data:audio/wav;base64,UklGRiwAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQgAAACAgICAgICAgA==';
  let clips, ready; // name of each clip: when its words start, in hundredths of a second
  const loadClips = () => (clips ??= fetch('./voice/clips.json').then((r) => (r.ok ? r.json() : {})).then((c) => (ready = c)).catch(() => { clips = null; return {}; }));
  async function speak(answer) {
    hush();
    if (!voice.checked) return;
    // iPhones only allow sound that starts in the tap itself, so a player that still has to wait plays a moment of silence first.
    if (!ready) { player.onended = player.onerror = null; player.src = SILENCE; player.play().catch(() => {}); }
    const mine = utter = {}, known = ready || await loadClips();
    if (utter !== mine) return; // another answer came first
    const list = clipsFor(answer.say || '', known);
    if (!list) return speakBrowser(answer);
    const play = (i) => {
      const c = list[i], starts = [...c.text.matchAll(/[\p{L}\p{M}\p{N}]+(?:['’][\p{L}]+)*/gu)].map((m, k) => [m.index, known[c.id][k] / 100]);
      let k = 0, begun = false;
      const follow = () => {
        if (utter !== mine || player.ended) return;
        if (!begun && player.currentTime > 0) { begun = true; figure.energy = 0.7; lips.start(c.text, performance.now()); }
        while (begun && k < starts.length && player.currentTime >= starts[k][1]) lips.word(starts[k++][0], performance.now());
        requestAnimationFrame(follow);
      };
      player.onended = () => { if (utter !== mine) return; lips.stop(); if (i + 1 < list.length) play(i + 1); else hush(); };
      const lost = (e) => { if (utter !== mine) return; if (e?.name === 'NotAllowedError') hush(); else speakBrowser({ say: list.slice(i).map((x) => x.text).join(' '), text: answer.text }); };
      player.onerror = lost;
      player.src = `./voice/${c.id}.mp3`; player.play().then(follow, (e) => e.name !== 'AbortError' && lost(e));
      if (list[i + 1]) fetch(`./voice/${list[i + 1].id}.mp3`).catch(() => {}); // the next piece is ready in time
    };
    play(0);
  }

  // The guide is a man, so a man's voice comes first: a Hindi one, or an Indian English one that reads the Hindi in Latin letters.
  const failed = new Set(); // voices that could not speak here, such as an online voice without a connection
  function pickVoice() {
    const all = speechSynthesis.getVoices().filter((v) => !failed.has(v.voiceURI)), from = (lang) => all.filter((v) => v.lang.replace('_', '-').startsWith(lang));
    const hindi = from('hi'), indian = from('en-IN'), man = (v) => /madhur|मधुर|hemant|ravi|prabhat|rishi|\bmale\b/i.test(v.name);
    return hindi.find(man) || indian.find(man) || hindi[0] || indian[0] || from('en')[0] || null;
  }
  // Said in short pieces: Chrome cuts off its online voices after about 15 seconds.
  function speakBrowser(answer) {
    const { say: hinglish, text } = answer;
    hush();
    if (!voice.checked || !('speechSynthesis' in window)) return;
    const v = pickVoice(), lang = v?.lang.replace('_', '-') || 'hi-IN', hindi = lang.startsWith('hi');
    const lines = pieces(hindi || lang === 'en-IN' ? hinglish || text : text); // other voices cannot say Hindi at all
    const all = utter = lines.map((line, i) => {
      const words = hindi ? line : latin(line), u = new SpeechSynthesisUtterance(words), mine = (fn) => (e) => { if (utter === all) fn(e); }; // ignore late news from a line that was cut off
      u.voice = v; u.lang = lang;
      u.onstart = mine(() => { figure.energy = 0.7; lips.start(words, performance.now(), line); });
      u.onboundary = mine((e) => { if (e.name !== 'sentence') lips.word(e.charIndex, performance.now()); });
      u.onend = mine(() => (i === lines.length - 1 ? hush() : lips.stop()));
      u.onerror = mine((e) => { if (v && !['canceled', 'interrupted', 'not-allowed'].includes(e.error)) { failed.add(v.voiceURI); speakBrowser(answer); } else hush(); });
      return u;
    });
    for (const u of all) speechSynthesis.speak(u);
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
      if (small() && !keepOpen) toggle(false, false, true); // he finishes his sentence on the way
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
    if (aloud) speak(a);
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
  function toggle(open, focus = true, talking = false) {
    box.hidden = !open;
    btn.setAttribute('aria-expanded', open);
    place();
    if (open) {
      if (!log.children.length) show(brain.hello()); else log.scrollTop = log.scrollHeight;
      if (focus && matchMedia('(pointer: fine)').matches) input.focus({ preventScroll: true });
    } else { if (!talking) hush(); rec?.abort(); figure.pose('stand'); clearTimeout(idle); if (focus) btn.focus({ preventScroll: true }); }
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
  // The list and the first hello are small, and are fetched before anyone asks, so that the guide answers the tap at once.
  if (voice.checked) loadClips().then((c) => (clipsFor(HELLO_SAY, c) || []).slice(0, 1).forEach(({ id }) => fetch(`./voice/${id}.mp3`).catch(() => {})));
  return { hush, arrived() { root.classList.add('has-figure'); place(); figure.pose(box.hidden ? 'welcome' : 'wave', 4); } };
}
