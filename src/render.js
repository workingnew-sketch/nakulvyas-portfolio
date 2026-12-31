import { CONTACT, GOALS, PROJECTS, SERVICES, TOOLS } from './content.js';

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const SITE = 'https://www.nakulvyas.in/';
const tel = CONTACT.phone.replace(/\s/g, '');

export const SLOTS = {
  projects: () => PROJECTS.map((p, i) => `
    <article class="work" data-i="${i}">
      <img class="work-still" src="./work/${p.id}.webp" alt="Preview of ${esc(p.title)}" loading="lazy" width="720" height="${p.wide ? 450 : 1280}">
      <h3>${esc(p.title)}</h3>
      <p class="kind">${esc(p.kind)}</p>
      <p>${esc(p.line)}</p>
      <button class="btn" type="button" data-work="${i}">${p.video ? 'Play the reel' : 'See the project'}</button>
      <div class="work-more">
        <p>${esc(p.more)}</p>
        <p>My role: ${esc(p.role)}</p>${p.source ? `
        <p>${esc(p.source)}</p>` : ''}${p.link ? `
        <a href="${p.link}">${esc(p.linkText)}</a>` : ''}
      </div>
    </article>`).join(''),
  services: () => SERVICES.map((s, i) => `
    <li class="card" data-i="${i}" data-color="${s.color}">
      <div class="card-turn">
        <button class="face front" type="button" aria-label="${esc(s.id)}: turn the card over">
          <img src="./poses/${s.pose}.webp" alt="" loading="lazy" width="750" height="1000">
          <span class="card-name">${esc(s.id)}</span>
        </button>
        <div class="face back" inert>
          <h3>${esc(s.id)}</h3>
          <p>${esc(s.line)}</p>
          <ul>${s.items.map((t) => `<li>${esc(t)}</li>`).join('')}</ul>
          <button class="btn" type="button" data-service="${esc(s.id)}">I want this</button>
          <button class="link" type="button" data-unflip>Turn back</button>
        </div>
      </div>
    </li>`).join(''),
  goals: () => GOALS.map((g, i) => `<button type="button" class="goal" data-goal="${i}" aria-pressed="${i === 0}">${esc(g.label)}</button>`).join(''),
  tools: () => TOOLS.map((t) => `<li data-tool="${esc(t)}">${esc(t)}</li>`).join(''),
  options: () => SERVICES.map((s) => `<option>${esc(s.id)}</option>`).join('') + '<option>Something else</option>',
  directs: () => `
    <p>Contact me directly</p>
    <a href="https://wa.me/${CONTACT.whatsapp}" target="_blank" rel="noopener">WhatsApp</a>
    <a href="tel:${tel}">${esc(CONTACT.phone)}</a>
    <a href="mailto:${CONTACT.email}">${esc(CONTACT.email)}</a>`,
  // Several people are called Nakul Vyas, so this says which one the site belongs to.
  schema: () => `<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@graph': [
    { '@type': 'WebSite', '@id': `${SITE}#site`, url: SITE, name: 'Nakul Vyas', alternateName: 'nakulvyas.in', inLanguage: 'en', publisher: { '@id': `${SITE}#nakul` } },
    { '@type': 'ProfilePage', '@id': `${SITE}#page`, url: SITE, inLanguage: 'en', isPartOf: { '@id': `${SITE}#site` }, mainEntity: { '@id': `${SITE}#nakul` }, primaryImageOfPage: { '@id': `${SITE}#photo` } },
    { '@type': 'ImageObject', '@id': `${SITE}#photo`, url: `${SITE}nakul.webp`, contentUrl: `${SITE}nakul.webp`, width: 900, height: 1200, caption: 'Nakul Vyas' },
    {
      '@type': 'Person', '@id': `${SITE}#nakul`, name: 'Nakul Vyas', url: SITE, image: { '@id': `${SITE}#photo` },
      jobTitle: 'Video editor, web developer, designer and digital marketer', email: CONTACT.email, telephone: tel,
      description: 'Nakul Vyas is a video editor, web developer, designer and digital marketer from Jalna, Maharashtra, India.',
      disambiguatingDescription: 'Video editor and web developer in Jalna, Maharashtra, India',
      address: { '@type': 'PostalAddress', addressLocality: 'Jalna', addressRegion: 'Maharashtra', addressCountry: 'IN' },
      knowsAbout: SERVICES.map((s) => s.id),
      makesOffer: SERVICES.map((s) => ({ '@type': 'Offer', itemOffered: { '@type': 'Service', name: s.id, description: `${s.items.join('. ')}.` } })),
    },
    // The reels are edits of other people's podcasts, so Nakul is their editor, not their creator.
    ...PROJECTS.map((p) => ({ '@type': 'CreativeWork', name: p.title, genre: p.kind, description: `${p.line} ${p.more}`, image: `${SITE}work/${p.id}.webp`,
      [p.video ? 'editor' : 'creator']: { '@id': `${SITE}#nakul` }, ...(p.link && { url: new URL(p.link, SITE).href }) })),
  ] })}</script>`,
};
