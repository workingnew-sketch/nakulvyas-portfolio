// Checks what crawlers get from the built site, without running any script. Usage: node tests/seo.mjs [folder]
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { PROJECTS, SERVICES, SITE } from '../src/content.js';

const dir = process.argv[2] || 'dist';
let failed = 0, passed = 0;
const ok = (name, pass, info = '') => { if (pass) passed++; else { failed++; console.log('FAIL', name, info); } };
const read = (f) => readFileSync(join(dir, f), 'utf8');
const all = (html, re) => [...html.matchAll(re)].map((m) => m[1]);
const clean = (html) => html.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/g, ' ').replace(/<[^>]+>/g, ' ').replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/\s+/g, ' ');

const robots = read('robots.txt'), urls = all(read('sitemap.xml'), /<loc>(.*?)<\/loc>/g);
ok('robots.txt blocks nothing', !/Disallow:\s*\S/i.test(robots));
ok('robots.txt names the sitemap', robots.includes(`Sitemap: ${SITE}sitemap.xml`));
ok('sitemap has every page', urls.length === SERVICES.length + 6 && new Set(urls).size === urls.length, urls.length);

const seen = { title: new Map(), description: new Map() }, linked = new Set(), pages = new Map();
for (const url of urls) pages.set(url, read(`${url.slice(SITE.length)}index.html`));
for (const [url, html] of pages) {
  const at = url.slice(SITE.length) || 'home', own = at !== 'panchbhasha/'; // Panchbhasha has its own language and rules
  const title = all(html, /<title>(.*?)<\/title>/g), description = all(html, /<meta name="description" content="(.*?)"/g);
  ok(`${at} one title`, title.length === 1);
  ok(`${at} one description`, description.length === 1);
  if (own) {
    ok(`${at} title length`, title[0].length >= 25 && title[0].length <= 72, `${title[0].length} ${title[0]}`);
    ok(`${at} description length`, description[0].length >= 90 && description[0].length <= 165, description[0].length);
  }
  for (const [k, v] of [['title', title[0]], ['description', description[0]]]) { ok(`${at} ${k} is unique`, !seen[k].has(v), seen[k].get(v)); seen[k].set(v, at); }
  ok(`${at} canonical is itself`, all(html, /<link rel="canonical" href="(.*?)"/g).join() === url);
  ok(`${at} may be indexed`, !/noindex/.test(html));
  ok(`${at} one h1`, all(html, /<h1[ >]([\s\S]*?)<\/h1>/g).length === 1);
  ok(`${at} has a language`, /<html lang="/.test(html));
  ok(`${at} images have alt`, !/<img(?![^>]*\salt=)[^>]*>/.test(html.replace(/<script[\s\S]*?<\/script>/g, '')));
  const levels = all(html, /<h([1-6])[ >]/g).map(Number);
  if (own) ok(`${at} headings skip no level`, levels.every((l, i) => !i || l <= levels[i - 1] + 1), levels.join(''));
  const words = clean(html.slice(html.indexOf('<main'))).split(' ').length;
  if (own) ok(`${at} has real text`, words > 180, words);

  // Structured data: valid JSON, says only what the page shows
  const blocks = all(html, /<script type="application\/ld\+json">([\s\S]*?)<\/script>/g);
  ok(`${at} has structured data`, blocks.length === 1);
  for (const b of blocks) {
    const data = JSON.parse(b), graph = data['@graph'] || [data], body = clean(html);
    if (own) ok(`${at} names Nakul`, graph.some((n) => n['@type'] === 'Person' && n['@id'] === `${SITE}#nakul`));
    for (const q of graph.filter((n) => n['@type'] === 'FAQPage').flatMap((n) => n.mainEntity)) ok(`${at} shows the answer to: ${q.name}`, body.includes(q.name) && body.replace(/\s/g, '').includes(q.acceptedAnswer.text.replace(/\s/g, '')));
  }
  // Every address on our own site, in links, images and structured data, must exist
  const refs = [...all(html.replace(/<script(?! type="application)[\s\S]*?<\/script>/g, ''), /\s(?:href|src|poster)="(.*?)"/g), ...all(html, /"(?:url|image|thumbnailUrl|contentUrl|primaryImageOfPage)":"(.*?)"/g), ...all(html, /og:image" content="(.*?)"/g)];
  for (const ref of refs) {
    const u = new URL(ref.replace(/&amp;/g, '&'), url);
    if (!u.href.startsWith(SITE)) continue;
    const file = decodeURIComponent(u.pathname.slice(1)), target = file === '' || file.endsWith('/') ? `${file}index.html` : file;
    ok(`${at} -> ${ref}`, existsSync(join(dir, target)), 'missing file');
    if (u.hash.length > 1 && target.endsWith('.html')) ok(`${at} -> ${ref}`, read(target).includes(`id="${u.hash.slice(1)}"`) || u.hash === '#nakul', 'missing place on the page');
    if (u.href.split('#')[0] !== url) linked.add(u.href.split('#')[0]);
  }
}
for (const url of urls) ok(`${url} is linked from another page`, linked.has(url));
const home = clean(pages.get(SITE));
for (const s of SERVICES) ok(`home shows ${s.id}`, home.includes(s.id));
for (const p of PROJECTS) ok(`projects page shows ${p.title}`, clean(pages.get(`${SITE}projects/`)).includes(p.more));
const llms = read('llms.txt');
for (const u of all(llms, /\]\((https:\/\/www\.nakulvyas\.in\/[^)#]*)/g)) ok(`llms.txt -> ${u}`, urls.includes(u));
const lost = read('404.html');
ok('404 is not indexed and uses full paths', /noindex/.test(lost) && !/(href|src)="\.\.?\//.test(lost));
console.log(failed ? `${failed} failed, ${passed} passed` : `All ${passed} SEO checks passed`);
process.exit(failed ? 1 : 0);
