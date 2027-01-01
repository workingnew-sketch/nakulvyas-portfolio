import '@fontsource/dela-gothic-one/latin-400.css';
import '@fontsource-variable/anek-latin/wdth.css';
import Lenis from 'lenis';
import { ORDER, createJourney } from './journey.js';
import { createGuide } from './guide.js';
import { CONTACT, GOALS, PROJECTS } from './content.js';

const $ = (s, el = document) => el.querySelector(s), $$ = (s, el = document) => [...el.querySelectorAll(s)];
const root = document.documentElement, clamp = (x, a, b) => Math.min(b, Math.max(a, x));
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const lite = matchMedia('(max-width: 820px), (pointer: coarse)').matches;
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const loaded = (part) => root.style.setProperty('--load', part); // the ring; vite.config.js fills it up to 0.8

loaded(0.8);

// A font that does not arrive must not stop the site. One that arrives late is painted on the castle's signs then.
const signFont = document.fonts.load('80px "Dela Gothic One"', 'Nakul').catch(() => {});
await Promise.race([Promise.all([signFont, document.fonts.load('18px "Anek Latin Variable"').catch(() => {})]), wait(2500)]);
loaded(0.92);
await wait(50); // let the ring paint before building the castle blocks the page

// Without WebGL, or with reduced motion, the site is a normal page with a still castle on top.
let journey = null;
try { journey = createJourney($('#stage'), { lite, theme: root.dataset.theme || 'dark' }); } catch (e) { console.warn('3D view is off:', e.message); $('#stage').remove(); }
const flat = still || !journey;
root.classList.add(flat ? 'flat' : 'journey');
journey?.resize();
signFont.then(() => journey?.repaintTexts());

const sections = ORDER.map((id) => document.getElementById(id));
let tops = [];
const measure = () => { tops = sections.map((s) => [s.offsetTop, s.offsetHeight]); };
const progress = () => {
  const y = scrollY;
  let i = tops.findLastIndex(([t]) => y >= t - 1);
  i = Math.max(0, i);
  // The page can only scroll until the last screen, so stretch the final section to finish there.
  const h = i === tops.length - 1 ? Math.max(1, tops[i][1] - innerHeight) : tops[i][1];
  return i + clamp((y - tops[i][0]) / h, 0, 0.9999);
};
// The scroll position of a point in the journey: the other way round from progress().
const scrollOf = (t) => { const i = Math.floor(t), last = i === tops.length - 1; return tops[i][0] + (t - i) * (last ? tops[i][1] - innerHeight : tops[i][1]); };
measure();
new ResizeObserver(measure).observe(document.body);

const lenis = flat ? null : new Lenis({ lerp: 0.11, wheelMultiplier: 0.95 });

// ---- Dark and light theme ----
const themeBtn = $('#theme-btn');
function setTheme(name, save) {
  if (name === 'light') root.dataset.theme = 'light'; else delete root.dataset.theme;
  themeBtn.setAttribute('aria-label', name === 'light' ? 'Switch to dark theme' : 'Switch to light theme');
  $('meta[name=theme-color]').content = name === 'light' ? '#fffaf2' : '#070505';
  journey?.setTheme(name);
  if (flat) journey?.draw(0.3, 1, 0.016, true);
  if (save) try { localStorage.setItem('theme', name); } catch { /* private window: the choice lasts for this visit */ }
}
setTheme(root.dataset.theme || 'dark');
themeBtn.addEventListener('click', () => setTheme(root.dataset.theme === 'light' ? 'dark' : 'light', true));

// ---- Moving between rooms ----
const menu = $('#menu'), menuBtn = $('#menu-btn');
const setMenu = (open) => { menu.classList.toggle('open', open); menuBtn.setAttribute('aria-expanded', open); };
menuBtn.addEventListener('click', () => setMenu(!menu.classList.contains('open')));
document.addEventListener('pointerdown', (e) => { if (!e.target.closest('#bar')) setMenu(false); });
document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && menu.classList.contains('open')) { setMenu(false); menuBtn.focus(); } });

let queued = null; // a room chosen during a flight comes right after it
function go(id) {
  setMenu(false);
  if (journey?.flying) { queued = id; return; }
  const target = document.getElementById(id), y = target.offsetTop + (id === 'top' ? 0 : 2);
  history.replaceState(null, '', id === 'top' ? location.pathname + location.search : `#${id}`);
  if (flat) { target.scrollIntoView(); return; }
  if (Math.abs(scrollY - y) < 20) return;
  const from = progress();
  root.classList.add('flying');
  journey.fly(id, from, () => {
    root.classList.remove('flying');
    lenis.start();
    const then = queued; queued = null;
    if (then && then !== id) return go(then);
    const h = target.querySelector('h1, h2');
    if (h) { h.tabIndex = -1; h.focus({ preventScroll: true }); }
  });
  lenis.scrollTo(y, { immediate: true, force: true });
  lenis.stop();
}
document.addEventListener('click', (e) => {
  const a = e.target.closest('[data-go]');
  if (a) { e.preventDefault(); go(a.dataset.go); }
});

// ---- Work: one caption per frame ----
const works = $$('.work'), count = $('.count');
let active = -1;
function setWork(i) {
  if (i === active) return;
  active = i;
  $('#work').classList.toggle('swap', i % 2 === 1);
  works.forEach((w, k) => { w.classList.toggle('on', k === i); w.classList.toggle('past', k < i); w.inert = k !== i; });
  count.textContent = `${i + 1} / ${works.length}`;
}

// ---- Skills: a deck of pose cards that deals itself out with the scroll ----
const cards = $$('.card'), deck = $('.deck');
function placeCards(p) {
  const at = clamp(p / 0.78, 0, 1) * (cards.length - 1), w = cards[0].offsetWidth, gap = Math.min(w * 1.08, innerWidth * 0.86);
  const enter = clamp((progress() - 4.78) / 0.26, 0, 1);
  cards.forEach((c, i) => {
    const d = i - at, a = Math.abs(d), deal = 1 - (1 - enter) ** 3;
    c.style.transform = `translate3d(${d * gap * deal}px, ${(Math.min(a, 4) ** 1.7 * 16) + (1 - deal) * 420}px, 0) rotate(${d * 4.5 * deal}deg) scale(${1 - Math.min(a, 1) * 0.1})`;
    c.style.zIndex = 20 - Math.round(a * 2);
    c.classList.toggle('near', a < 0.5);
  });
}
function flip(card, on) {
  cards.forEach((c) => { const f = c === card && on; c.classList.toggle('turned', f); $('.back', c).inert = !f; $('.front', c).inert = f; });
  $(on ? '.back .btn' : '.front', card).focus({ preventScroll: true });
}
const scrollToCard = (i) => {
  const s = $('#skills');
  lenis?.scrollTo(s.offsetTop + s.offsetHeight * 0.78 * (i / (cards.length - 1)) + 2, { duration: 0.7 });
};
cards.forEach((c, i) => {
  $('.front', c).addEventListener('click', () => { if (!flat) scrollToCard(i); flip(c, true); });
  $('.front', c).addEventListener('focus', (e) => { if (!flat && e.target.matches(':focus-visible') && !c.classList.contains('near')) scrollToCard(i); });
  $('[data-unflip]', c).addEventListener('click', () => flip(c, false));
});
deck.addEventListener('keydown', (e) => { const c = e.target.closest('.card.turned'); if (e.key === 'Escape' && c) flip(c, false); });

// ---- Tools: pick a goal, see its tools light up ----
const service = $('#f-service');
let goal = GOALS[0];
function setGoal(i) {
  goal = GOALS[i];
  $$('.goal').forEach((b, k) => b.setAttribute('aria-pressed', k === i));
  $('.how').textContent = goal.how;
  $$('.tools li').forEach((l) => l.classList.toggle('lit', goal.tools.includes(l.dataset.tool)));
  journey?.setTools(goal.tools);
}
$$('.goal').forEach((b, i) => b.addEventListener('click', () => setGoal(i)));
setGoal(0);
$('#goal-go').addEventListener('click', () => { service.value = goal.service; go('contact'); });
$$('[data-service]').forEach((b) => b.addEventListener('click', () => { service.value = b.dataset.service; go('contact'); }));

// ---- Project dialog ----
const wd = $('#work-dialog');
const openDialog = (d) => { d.showModal(); lenis?.stop(); };
function openWork(i) {
  const p = PROJECTS[i], media = $('.wd-media', wd);
  media.className = `wd-media ${p.wide ? 'wide' : 'tall'}`;
  const el = p.video
    ? Object.assign(document.createElement('video'), { src: `./work/${p.id}.mp4`, poster: `./work/${p.id}.webp`, controls: true, autoplay: !still, playsInline: true })
    : Object.assign(document.createElement('img'), { src: `./work/${p.id}.webp`, alt: `Screenshot of ${p.title}` });
  el.addEventListener('play', () => guide.hush()); // one voice at a time
  media.replaceChildren(el);
  $('#wd-title').textContent = p.title;
  $('.kind', wd).textContent = p.kind;
  $('.more', wd).textContent = p.more;
  $('.role', wd).textContent = `My role: ${p.role}`;
  $('.source', wd).textContent = p.source ? `${p.source}. This is a 30-second preview.` : '';
  const a = $('a', wd); a.hidden = !p.link; if (p.link) { a.href = p.link; a.textContent = p.linkText; }
  openDialog(wd);
}
$$('[data-work]').forEach((b) => b.addEventListener('click', () => openWork(b.dataset.work)));
$$('dialog').forEach((d) => {
  d.addEventListener('close', () => { lenis?.start(); $('.wd-media', d)?.replaceChildren(); });
  d.addEventListener('click', (e) => { if (e.target === d || e.target.closest('[data-close]')) d.close(); });
});

// ---- Contact form: checks the fields, then opens WhatsApp with everything filled in ----
const form = $('#form'), pose = $('.talk-pose'), when = $('.when');
const setPose = (p) => { pose.src = `./poses/${p}.webp`; if (!still) pose.animate([{ transform: 'translateY(4%) scale(.97)' }, { transform: 'none' }], { duration: 320, easing: 'cubic-bezier(.23,1,.32,1)' }); };
const local = (d) => new Date(d - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16); // the way a date field writes it
const setKind = (kind) => { when.hidden = !['Call', 'Meeting', 'Booking'].includes(kind); form.elements.when.min = local(new Date()); if (when.hidden) check('when'); };
form.addEventListener('change', (e) => { if (e.target.name === 'kind') setKind(e.target.value); });
// The guide opens the form with the right choices already made.
function startForm({ service: s, kind }) {
  if (s) service.value = s;
  if (kind) { form.elements.kind.value = kind; setKind(kind); }
  go('contact');
}
const rules = {
  name: (v) => (v ? '' : 'Enter your name.'),
  phone: (v) => { const n = v.replace(/\D/g, '').length; return n > 15 ? 'This number is too long. Check the digits.' : n >= 10 && /^[+\d\s()-]+$/.test(v) ? '' : 'Enter the full number, at least 10 digits.'; },
  email: (v) => (!v || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) ? '' : 'Use an email like this: name@example.com'),
  // The time may stay empty, but half a time would be lost without a word, and a past one helps nobody.
  when: (v) => (when.hidden ? '' : form.elements.when.validity.badInput ? 'Choose both the day and the time.' : v && v < local(new Date()) ? 'Choose a time in the future.' : ''),
  message: (v) => (v ? '' : 'Say in one line what you need.'),
};
function check(name) {
  const el = form.elements[name], msg = rules[name](el.value.trim());
  $(`#e-${name}`).textContent = msg;
  el.setAttribute('aria-invalid', !!msg);
  return !msg;
}
for (const n of Object.keys(rules)) form.elements[n].addEventListener('input', () => form.elements[n].getAttribute('aria-invalid') === 'true' && check(n));
form.addEventListener('submit', (e) => {
  e.preventDefault();
  const bad = Object.keys(rules).filter((n) => !check(n));
  if (bad.length) { setPose('facepalm'); form.elements[bad[0]].focus(); return; }
  const d = Object.fromEntries(new FormData(form)), v = (s) => String(s || '').trim();
  const lines = ['Hello Nakul, this message is from your website.', '', `Request: ${d.kind}`, `Name: ${v(d.name)}`, `Phone: ${v(d.phone)}`];
  if (v(d.email)) lines.push(`Email: ${v(d.email)}`);
  lines.push(`Service: ${d.service}`);
  if (!when.hidden && d.when) lines.push(`Time: ${new Date(d.when).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })}`);
  lines.push('', v(d.message));
  const url = `https://wa.me/${CONTACT.whatsapp}?text=${encodeURIComponent(lines.join('\n'))}`;
  const w = window.open(url, '_blank');
  if (w) w.opener = null;
  setPose('thanks');
  $('#sent-text').textContent = `${v(d.name)}, your details are filled in.`;
  $('#sent-again').href = url;
  openDialog($('#sent'));
});

// ---- Guide ----
// Until the 3D figure has loaded, the button and the window show its picture.
const figure = { energy: 0, pose() {}, view() {}, draw() {} };
const guide = createGuide({ go, openWork, startForm, setTheme, figure, still });
const loadFigure = () => import('./model.js').then((m) => m.createFigure($('#figure'), still, figure)).then(guide.arrived, (e) => console.info('The guide stays flat:', e.message));

// ---- Pointer: the camera leans a little, and castle doors are clickable ----
const hubBox = $('#hub');
let outside = true;
if (!flat) {
  const free = (e) => outside && !journey.flying && !e.target.closest('a, button, input, #guide, #bar, dialog');
  addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse') return;
    journey.pointer.x = (e.clientX / innerWidth) * 2 - 1; journey.pointer.y = (e.clientY / innerHeight) * 2 - 1;
    const id = free(e) ? journey.pick(e.clientX, e.clientY) : null;
    if (!e.target.closest('#hub')) { journey.highlight(id); }
    document.body.style.cursor = id ? 'pointer' : '';
  }, { passive: true });
  addEventListener('click', (e) => { const id = free(e) && journey.pick(e.clientX, e.clientY); if (id) go(id); });
  $$('#hub-rooms button').forEach((b) => {
    for (const on of ['pointerenter', 'focus']) b.addEventListener(on, () => journey.highlight(b.dataset.go));
    for (const off of ['pointerleave', 'blur']) b.addEventListener(off, () => journey.highlight(null));
  });
}
const NAMES = { about: 'About', work: 'Work', skills: 'Skills', tools: 'Tools', contact: 'Contact' };

function updatePage(t) {
  const i = Math.floor(t), p = t - i, id = ORDER[i], sec = sections[i];
  root.dataset.at = id;
  outside = sec.classList.contains('outside');
  sections.forEach((s, k) => s.classList.toggle('in', k === i || (k === i + 1 && p > 1 - (innerHeight * 0.55) / tops[i][1])));
  const showHub = sec.classList.contains('hub') && p > 0.27 && p < 0.72;
  hubBox.classList.toggle('on', showHub);
  hubBox.inert = !showHub;
  if (sec.dataset.next) {
    $('#hub-next span').textContent = `Next room: ${NAMES[sec.dataset.next]}`;
    $$('#hub-rooms button').forEach((b) => b.classList.toggle('next', b.dataset.go === sec.dataset.next));
  }
  $('.hero').style.setProperty('--out', id === 'top' ? clamp((p - 0.12) / 0.26, 0, 1) : 1);
  $('.hero').inert = id !== 'top' || p > 0.36;
  if (id === 'work') setWork(clamp(Math.round(p * (works.length + 1)), 0, works.length - 1));
  placeCards(t >= 5 ? clamp(t - 5, 0, 1) : 0);
  const room = id.startsWith('hub') || id === 'top' || id === 'end' ? null : id;
  $$('#menu a').forEach((a) => (a.dataset.go === room ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current')));
}

let last = performance.now(), lastT = -1, width = innerWidth, spot = 0, restSince = 0;
// On a phone there is room for one card, so when the scrolling stops the nearest card moves to the middle.
function settleCards(t, now) {
  if (t !== lastT || lenis.isTouching || lenis.isStopped) restSince = now;
  if (!restSince || now - restSince < 180 || t < 5 || t > 5.78 || innerWidth > innerHeight) return;
  restSince = 0;
  scrollToCard(Math.round(((t - 5) / 0.78) * (cards.length - 1)));
}
addEventListener('touchstart', () => { if (lenis?.isScrolling === 'smooth') lenis.scrollTo(scrollY, { immediate: true, force: true }); }, { passive: true }); // a finger always wins
function frame(now) {
  const dt = Math.min(0.1, (now - last) / 1000); last = now;
  lenis?.raf(now);
  const t = progress();
  if (innerWidth === width) spot = t;
  settleCards(t, now);
  if (t !== lastT) { updatePage(t); lastT = t; }
  journey.draw(t, now / 1000, dt, false);
  figure.draw(now / 1000);
  requestAnimationFrame(frame);
}

let resizing;
addEventListener('resize', () => { clearTimeout(resizing); resizing = setTimeout(() => { journey?.resize(); measure(); lastT = -1;
  if (innerWidth !== width) { width = innerWidth; if (!flat) { lenis.resize(); lenis.scrollTo(scrollOf(spot), { immediate: true, force: true }); } } // a turned phone stays in the same room
  if (flat) journey?.draw(0.3, 1, 0.016, true); }, 120); });

const hash = location.hash.slice(1), start = ORDER.includes(hash) && !hash.startsWith('hub') ? hash : null;
if (flat) {
  setWork(-2); works.forEach((w) => { w.inert = false; });
  sections.forEach((s) => s.classList.add('in'));
  if (start) { // the browser went there before the page got its final height, so the room is held until that is done
    const hold = new ResizeObserver(() => document.getElementById(start).scrollIntoView()), free = () => hold.disconnect();
    hold.observe(document.body);
    for (const e of ['wheel', 'touchstart', 'pointerdown', 'keydown']) addEventListener(e, free, { once: true, passive: true });
    setTimeout(free, 4000);
  }
  journey?.draw(0.3, 1, 0.016, true);
} else {
  if (start) { history.scrollRestoration = 'manual'; measure(); lenis.scrollTo(document.getElementById(start).offsetTop + 2, { immediate: true, force: true }); }
  journey.draw(progress(), 0, 0.016, false);
  requestAnimationFrame(frame);
  setTimeout(() => journey.freezeShadows(), 4000);
}

// ---- Opening: the ring closes, then the doors slide apart ----
const intro = $('#intro');
if (flat || document.hidden) intro.remove();
else {
  loaded(1);
  await wait(Math.max(50, 1000 - performance.now())); // no flash on a fast connection
  await Promise.race([Promise.all($('.fill', intro).getAnimations().map((a) => a.finished)), wait(1500)]); // the ring has closed
  intro.classList.add('open');
  root.classList.add('ready');
  setTimeout(() => intro.remove(), 1200);
}
root.classList.add('ready');
setTimeout(loadFigure, flat ? 0 : 900); // after the doors have opened
if (import.meta.env.DEV || new URLSearchParams(location.search).has('debug')) window.__site = { journey, go, progress, measure };
