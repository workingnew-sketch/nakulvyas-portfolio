import { CONTACT, GOALS, PROJECTS, SERVICES, TOOLS } from './content.js';

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const tel = CONTACT.phone.replace(/\s/g, '');

export const SLOTS = {
  projects: () => PROJECTS.map((p, i) => `
    <article class="work" data-i="${i}">
      <img class="work-still" src="./work/${p.id}.webp" alt="${esc(p.title)} ka preview" loading="lazy" width="720" height="${p.wide ? 450 : 1280}">
      <h3>${esc(p.title)}</h3>
      <p class="kind">${esc(p.kind)}</p>
      <p>${esc(p.line)}</p>
      <button class="btn" type="button" data-work="${i}">${p.video ? 'Reel chalao' : 'Poora dekho'}</button>
    </article>`).join(''),
  services: () => SERVICES.map((s, i) => `
    <li class="card" data-i="${i}" data-color="${s.color}">
      <div class="card-turn">
        <button class="face front" type="button" aria-label="${esc(s.id)}: card palto">
          <img src="./poses/${s.pose}.webp" alt="" loading="lazy" width="750" height="1000">
          <span class="card-name">${esc(s.id)}</span>
        </button>
        <div class="face back" inert>
          <h3>${esc(s.id)}</h3>
          <p>${esc(s.line)}</p>
          <ul>${s.items.map((t) => `<li>${esc(t)}</li>`).join('')}</ul>
          <button class="btn" type="button" data-service="${esc(s.id)}">Yeh chahiye</button>
          <button class="link" type="button" data-unflip>Wapas palto</button>
        </div>
      </div>
    </li>`).join(''),
  goals: () => GOALS.map((g, i) => `<button type="button" class="goal" data-goal="${i}" aria-pressed="${i === 0}">${esc(g.label)}</button>`).join(''),
  tools: () => TOOLS.map((t) => `<li data-tool="${esc(t)}">${esc(t)}</li>`).join(''),
  options: () => SERVICES.map((s) => `<option>${esc(s.id)}</option>`).join('') + '<option>Kuch aur</option>',
  directs: () => `
    <a href="https://wa.me/${CONTACT.whatsapp}" target="_blank" rel="noopener">WhatsApp</a>
    <a href="tel:${tel}">${esc(CONTACT.phone)}</a>
    <a href="mailto:${CONTACT.email}">${esc(CONTACT.email)}</a>`,
  schema: () => `<script type="application/ld+json">${JSON.stringify({
    '@context': 'https://schema.org', '@type': 'Person', name: 'Nakul Vyas', url: 'https://nakulvyas.in/',
    jobTitle: 'Video editor, web developer, designer aur digital marketer', email: CONTACT.email, telephone: tel,
    address: { '@type': 'PostalAddress', addressLocality: 'Jalna', addressRegion: 'Maharashtra', addressCountry: 'IN' },
    knowsAbout: SERVICES.map((s) => s.id),
  })}</script>`,
};
