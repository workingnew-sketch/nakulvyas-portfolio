// The text pages behind the castle: services, projects, about and questions. vite.config.js builds them into plain
// HTML files, so search engines and AI assistants can read them without JavaScript.
// Write only what is true. No invented prices, clients, reviews or results.
import { CONTACT, GOALS, PROJECTS, SERVICES, SITE, TOOLS, UPDATED } from './content.js';
import { esc, person, tel } from './render.js';

const service = (slug) => SERVICES.find((s) => s.slug === slug);
const link = (path, text) => `<a href="./${path}">${text}</a>`;
const wa = (text) => `https://wa.me/${CONTACT.whatsapp}?text=${encodeURIComponent(text)}`;

// ---- One entry per service. `price` lists what the price depends on, `faq` holds [question, answer] pairs.
// Answers are HTML, so they may contain links. `./` always means the home folder.
const SERVICE_PAGES = {
  'video-editing': {
    title: 'Video editor in Jalna for reels, Shorts and YouTube',
    description: 'Nakul Vyas edits reels, YouTube videos and podcast clips from Jalna, Maharashtra, with word-by-word captions, motion graphics and covers. See finished reels.',
    h1: 'Video editing for reels, Shorts and YouTube',
    lead: 'Nakul Vyas is a video editor in Jalna, Maharashtra. The work covers reels, YouTube Shorts, full YouTube videos and clips cut from long podcasts, with captions, motion graphics and a cover for each reel.',
    included: [
      ['Reels, Shorts and YouTube', 'Vertical edits for Instagram and Shorts, and wide edits for YouTube. The reels shown on this site were finished as 4K vertical masters.'],
      ['Clips from podcasts', 'A long conversation is searched for the parts that make sense alone: a hook, one clear point and an ending. The 14 reels on this site came out of four podcast conversations this way.'],
      ['Captions and motion graphics', 'Captions appear word by word, as they are spoken. Motion graphics go where they help explain something.'],
    ],
    sections: [
      ['What makes a reel worth finishing', `<p>A viewer decides in the first few seconds, so the strongest line goes first. After that, one reel should make one point. If a clip needs a second point, it is usually two reels.</p><p>Many people watch with the sound off. Captions let them follow, and they must match the spoken words, or the viewer notices the gap.</p>`],
      ['Four editing styles you can see here', `<ul>${PROJECTS.filter((p) => p.video).map((p) => `<li><strong>${esc(p.title)}</strong> (${esc(p.kind)}). ${esc(p.line)}</li>`).join('')}</ul><p>All of them are on the ${link('projects/', 'projects page')}, with a 30-second preview each.</p>`],
      ['What to send before the edit', '<p>Send the footage or a link to it, where the video will be posted, how long it should be, your deadline, and one video whose style you like. That is enough to start talking.</p>'],
    ],
    examples: ['startup', 'prompts'],
    price: ['video editing', 'the length of the footage, the number of videos, and how much caption and motion work each one needs'],
    faq: [
      ['Can Nakul make reels from a long podcast?', 'Yes. Podcast clipping is most of the video work shown on this site. Nakul picks the moments, cuts them, adds captions and designs the covers.'],
      ['Which languages can the captions be in?', `Nakul built a caption studio, ${link('projects/#captionlelo', 'CaptionLelo')}, that makes captions in Hinglish, Hindi, Marathi, Sanskrit and English.`],
    ],
  },
  'website-design': {
    title: 'Website designer and developer in Jalna',
    description: 'Nakul Vyas designs and builds portfolio sites, business websites, landing pages and 3D scroll websites from Jalna, Maharashtra. See live examples.',
    h1: 'Website design and development',
    lead: 'Nakul Vyas designs and builds websites from Jalna, Maharashtra: portfolios, business sites, landing pages, digital cards, and sites with 3D and scroll animation. One person does both the design and the code.',
    included: [
      ['Portfolio and business sites', 'Pages that say what you do, where you are and how to reach you, on a phone as well as on a laptop.'],
      ['3D and scroll animation', `The ${link('', 'castle on this site')} is an example. It is drawn live in the browser with Three.js. Visitors who prefer less motion get a normal page with the same content.`],
      ['Landing pages and digital cards', 'One page with one job, such as getting a call or a WhatsApp message.'],
    ],
    sections: [
      ['What a small business website needs first', '<ul><li>The first screen says what you sell and in which town.</li><li>The phone number and WhatsApp are one tap away.</li><li>Every service has its own page, so a search for that service has a page to find.</li><li>The text is in the page itself, so Google and AI assistants can read it.</li><li>It opens quickly on mobile data.</li></ul>'],
      ['What to have ready', '<p>Bring your business name, a list of services, photos you own, your contact details and two or three websites you like. If you already have a domain name, know which company it is registered with.</p>'],
    ],
    examples: ['orbit', 'panchbhasha'],
    price: ['a website', 'the number of pages, whether the text and photos are ready, and whether you want 3D or special animation'],
    faq: [
      ['Does my website need 3D animation?', 'Usually not. 3D suits a portfolio, a launch or a brand that wants to be remembered. A clinic or a shop gains more from clear text, good photos and a fast page.'],
      ['Will my new website appear on Google?', `A website can be built so that Google can read and index it, but nobody can promise a position. The ${link('services/seo-aeo-geo/', 'SEO, AEO and GEO page')} explains what helps.`],
    ],
  },
  'meta-ads': {
    title: 'Facebook and Instagram ads (Meta Ads) in Jalna',
    description: 'Nakul Vyas sets up Facebook and Instagram ad campaigns from Jalna, Maharashtra: the audience, the ad creatives and copy, testing and reports.',
    h1: 'Facebook and Instagram ads',
    lead: 'Nakul Vyas runs Meta Ads, the paid ads that appear on Facebook and Instagram. The service covers the campaign setup, the ad images or videos, the words in the ad, testing and a report. Nakul works from Jalna, Maharashtra.',
    included: [
      ['Facebook and Instagram campaigns', 'The goal, the audience, the area and the daily budget are set in Meta Ads before anything goes live.'],
      ['Ad creatives and copy', 'The picture, video and text are made by the same person who sets up the campaign, so they say the same thing.'],
      ['Testing and reports', 'Different versions run against each other. The report shows what was spent and what came back.'],
    ],
    sections: [
      ['Decide this before you spend', '<ul><li>What should a person do after seeing the ad: message you, call, visit or buy?</li><li>Who will answer those messages, and how fast?</li><li>Which area can you really serve?</li><li>What is one new customer worth to you? That tells you how much a lead may cost.</li></ul>'],
      ['When ads are the wrong first step', `<p>Ads bring people to a page or a chat. If the page is unclear or nobody replies, the money is wasted. In that case, fix the ${link('services/website-design/', 'website')} or the reply process first.</p>`],
    ],
    examples: [],
    price: ['the work on Meta Ads', 'how many campaigns run, how many ad creatives they need, and how long they run'],
    faq: [
      ['Is the ad budget separate from the fee?', 'Meta charges for the ads themselves. Ask Nakul for the fee for the work as a separate figure, so you can see both.'],
      ['Is boosting a post the same as running an ad campaign?', 'Not quite. Boosting is a quick way to promote one post. A campaign in Meta Ads gives more control over the goal, the audience and testing several versions.'],
    ],
  },
  'graphic-design': {
    title: 'Graphic designer in Jalna for logos, thumbnails and posts',
    description: 'Nakul Vyas designs logos, brand looks, YouTube thumbnails, reel covers and social media posts from Jalna, Maharashtra. See the work and ask for a price.',
    h1: 'Graphic design for brands and social media',
    lead: 'Nakul Vyas is a graphic designer in Jalna, Maharashtra. The work covers logos and brand looks, YouTube thumbnails, reel covers and social media posts.',
    included: [
      ['Logo and brand look', 'A logo with the colours and typefaces that go with it, so posts, cards and the website look like one business.'],
      ['Thumbnails and reel covers', 'Made to be read at the size of a stamp, because that is how most people see them. Every reel set on this site has its own covers.'],
      ['Social media posts', 'Posts and templates, so the next post does not start from an empty page.'],
    ],
    sections: [
      ['How to check a thumbnail', '<p>Shrink it until it is as wide as your thumb. If you can still read the words and see what the picture is about, it works. If not, use fewer words and one subject.</p>'],
      ['Which logo files to ask for', '<p>Ask any designer for a vector file (SVG or PDF), which stays sharp at every size, and a PNG with a transparent background for daily use. Also ask for a version in one colour, for stamps and simple printing.</p>'],
    ],
    examples: ['startup', 'corporate'],
    price: ['graphic design', 'how many designs you need, and whether it is a full brand look or single pieces'],
    faq: [
      ['Can the same person design the logo and the website?', `Yes. Nakul does both, so the ${link('services/website-design/', 'website')} can use the same colours and type as the logo.`],
      ['What should I tell a designer before a logo project?', 'Tell them the exact name, what the business does, who buys from it, where the logo will be used most, and any colour you do not want.'],
    ],
  },
  'ai-images-video': {
    title: 'AI images and AI video made to order',
    description: 'Nakul Vyas makes AI product images, character images and AI video shots, then edits them into a finished video. Based in Jalna, Maharashtra.',
    h1: 'AI images and AI video',
    lead: 'Nakul Vyas makes product images, character images and short video shots with AI tools, then edits them into a finished piece. The service runs from the first prompt to the final edit. Nakul is based in Jalna, Maharashtra.',
    included: [
      ['AI product and character images', 'Pictures for ads, posts and pages when a photo shoot is not possible.'],
      ['AI video shots', 'Short shots made from a written prompt or a picture.'],
      ['From prompt to final edit', 'Raw AI shots rarely stand alone. They are cut in Premiere Pro and finished in After Effects, like any other footage.'],
    ],
    sections: [
      ['Where AI pictures work, and where they do not', '<p>They work for ideas, backgrounds, moods and scenes that would cost too much to shoot. They are a poor choice where the buyer needs the exact truth, such as the real size, colour or label of a product. Use real photos there.</p>'],
      ['What to check before you publish', '<ul><li>Hands, faces and any text inside the picture.</li><li>That the product looks the way it really does.</li><li>That no real person appears without permission.</li><li>Whether the platform asks you to label AI content.</li></ul>'],
    ],
    examples: [],
    price: ['an AI image or video', 'how many images or shots you need, and how much editing follows'],
    faq: [
      ['Can AI video replace a real shoot?', 'For mood shots and ideas, often. For your real shop, team or product, no. A mix works well: real footage for the facts, AI shots for the rest.'],
      ['Can the same characters appear in several images?', 'Yes, it is possible, but it takes reference pictures and more attempts. Say so at the start if you need a character to stay the same.'],
    ],
  },
  'seo-aeo-geo': {
    title: 'SEO, AEO and GEO services in Jalna',
    description: 'What SEO, AEO and GEO mean, what gets checked in a website audit, and how Nakul Vyas helps a site get found on Google, ChatGPT and other AI assistants.',
    h1: 'SEO, AEO and GEO: get found on Google and in AI answers',
    lead: `Nakul Vyas audits websites and fixes what stops them from being found on Google and in AI assistants such as ChatGPT. Nakul also built ${link('projects/#orbit', 'Orbit Audit')}, software that runs up to 587 checks on a website.`,
    included: [
      ['Website audit', 'The real pages are opened and checked. Every problem comes with proof, not only a score.'],
      ['A list of what to fix first', 'Problems are sorted, so the ones that keep a page out of search come before the small ones.'],
      ['Content and page fixes', 'Titles, headings, page text, internal links, structured data and the technical files.'],
    ],
    sections: [
      ['What is the difference between SEO, AEO and GEO?', `<dl><dt>SEO (search engine optimization)</dt><dd>Work that helps search engines find, understand and show your pages.</dd><dt>AEO (answer engine optimization)</dt><dd>Writing pages so that a direct question gets a direct answer, which a search engine or voice assistant can use.</dd><dt>GEO (generative engine optimization)</dt><dd>Work that helps AI assistants such as ChatGPT, Gemini and Perplexity find your site, understand who you are and link to you.</dd></dl><p>They overlap a lot. Google says in its <a href="https://developers.google.com/search/docs/fundamentals/ai-optimization-guide">guide to generative AI in Search</a> that its AI features do not need special files or special markup. A page that is easy to read, useful and open to crawlers serves all three.</p>`],
      ['What gets checked in an audit', '<ul><li>Can crawlers open the page, and is it allowed in the index?</li><li>Is the text in the page itself, or does it appear only after scripts run?</li><li>Does each page have its own title, description and main heading?</li><li>Does the page answer the question people search for, near the top?</li><li>Is it clear who runs the site, where they are and how to reach them?</li><li>Does structured data match what the visitor sees?</li><li>Do the pages link to each other, and does it load quickly on a phone?</li></ul>'],
      ['An example you can open', `<p>This site gets the same treatment. The castle is 3D, but its text is in the page before any script runs. Each service has its own page, and the ${link('sitemap.xml', 'sitemap')} lists them all.</p>`],
    ],
    examples: ['orbit'],
    price: ['an SEO audit', 'the number of pages on your site, and whether you want only the audit or the fixes too'],
    faq: [
      ['Can anyone guarantee the first position on Google?', 'No. Google decides the order, and it changes. Be careful with anyone who promises a position. What can be promised is the work: the checks, the fixes and a list of what changed.'],
      ['How do I get my business mentioned by ChatGPT?', 'Let its search crawler, OAI-SearchBot, open your site. State plainly who you are, what you do and where. Then get mentioned on other websites, because assistants compare sources. There is no guaranteed way in.'],
      ['Do I need an llms.txt file?', 'Not for Google, which says its search ignores the file. Some other tools may read it. It does no harm, but fix the pages themselves first.'],
    ],
  },
  'social-media-content': {
    title: 'Social media content: ideas, scripts and posting plans',
    description: 'Nakul Vyas plans and makes social media content from Jalna, Maharashtra: content ideas, reel scripts, a posting plan and edits that follow the trends.',
    h1: 'Social media content, from idea to post',
    lead: 'Nakul Vyas plans and makes social media content for people and businesses: ideas, scripts, a posting plan and the finished edits. Nakul works from Jalna, Maharashtra.',
    included: [
      ['Content ideas and scripts', 'Written for your subject, with the hook, the story and the call to action marked.'],
      ['Posting plan', 'What goes out on which day, so you are not deciding every morning.'],
      ['Edits that follow the trends', 'A trend is used when it fits what you sell, while it is still current.'],
    ],
    sections: [
      ['Hook, story, call to action', '<p>Most short videos that work have three parts. Here is a made-up example for a bakery:</p><ol><li><strong>Hook:</strong> "This bread takes two days, and we sell out by ten."</li><li><strong>Story:</strong> the dough at night, the oven at five in the morning, the first customer.</li><li><strong>Call to action:</strong> "Message us tonight and we will keep one for you."</li></ol>'],
      ['A plan you can keep', '<p>A small plan that you follow beats a big one that stops after a week. Start with a number of posts you can manage in your busiest week, then add more. Film several videos in one session to save time.</p>'],
    ],
    examples: ['startup', 'corporate'],
    price: ['social media content', 'how many posts or videos you want each month, and who films them'],
    faq: [
      ['Do I have to appear on camera?', 'No. Product shots, hands at work, screen recordings, a voice-over or motion graphics can carry a video too. A face often helps people remember you.'],
      ['Can Nakul write the script and also edit the video?', `Yes. Scripts are part of this service, and the ${link('services/video-editing/', 'video editing')} is done by the same person.`],
    ],
  },
  'web-apps': {
    title: 'Web apps, small business tools and automation',
    description: 'Nakul Vyas builds small business tools, web apps with AI, forms and automation from Jalna, Maharashtra. See Orbit Audit, CaptionLelo and Panchbhasha.',
    h1: 'Tools, web apps and automation',
    lead: 'Nakul Vyas builds small tools and web apps that take over repeated work. Three finished ones are on this site: Orbit Audit, CaptionLelo and Panchbhasha. Nakul works from Jalna, Maharashtra.',
    included: [
      ['Small business tools', 'One tool for one job, such as making a report, checking a list or filling in a document.'],
      ['Web apps with AI', 'Apps that write, translate, caption or sort things with the help of an AI model.'],
      ['Forms and automation', 'A form that sends its answers to the right place without copying and pasting.'],
    ],
    sections: [
      ['A small example on this site', `<p>The ${link('#contact', 'contact form')} checks the phone number, asks for a time only when you want a call or a meeting, and then opens WhatsApp with the whole message written. The site stores none of it.</p>`],
      ['Is your task worth automating?', '<p>Time it. If a task takes ten minutes and happens every working day, that is about 40 hours in a year. Automate it if the steps are the same each time. If every case is different, write the steps down first.</p>'],
    ],
    examples: ['orbit', 'captionlelo', 'panchbhasha'],
    price: ['a web app or tool', 'what the tool must do, how many people use it, and which other systems it connects to'],
    faq: [
      ['Do I need an app, or is a website enough?', 'If people mostly read and then contact you, a website is enough. If they log in, save things or get a result back, that is an app.'],
      ['Can it work on my own computer instead of online?', 'Yes, that is possible. Orbit Audit has a Windows edition, and CaptionLelo runs entirely on your own PC.'],
    ],
  },
};

// ---- Page parts ----
const crumbs = (trail) => `<nav class="crumbs" aria-label="You are here"><ol>${trail.map(([path, name], i) => `<li>${i < trail.length - 1 ? link(path, esc(name)) : `<span aria-current="page">${esc(name)}</span>`}</li>`).join('')}</ol></nav>`;
const hero = ({ h1, lead, trail, pose, color, buttons }) => `
    <div class="top" data-color="${color}">
      <div class="top-text">${crumbs(trail)}<h1>${esc(h1)}</h1><p class="lead">${lead}</p>${buttons ? `<div class="row">${buttons}</div>` : ''}</div>
      <img class="top-pose" src="./poses/${pose}.webp" alt="" width="750" height="1000" fetchpriority="high">
    </div>`;
const block = (title, html, cls = '') => `<section class="block ${cls}"><h2>${esc(title)}</h2><div class="block-body">${html}</div></section>`;
const faqList = (faq) => faq.map(([q, a]) => `<h3>${esc(q)}</h3><p>${a}</p>`).join('');
const button = (href, text, quiet) => `<a class="btn${quiet ? ' quiet' : ''}" href="${href}"${href.startsWith('https') ? ' target="_blank" rel="noopener"' : ''}>${esc(text)}</a>`;
const talk = (about, title = 'Talk about your project') => block(title, `<p>Write on WhatsApp, call <a href="tel:${tel}">${CONTACT.phone}</a> or email <a href="mailto:${CONTACT.email}">${CONTACT.email}</a>.</p><div class="row">${button(wa(about), 'Write on WhatsApp')}${button('./#contact', 'Fill in the form', true)}</div>`);
const still = (p) => `<img src="./work/${p.id}.webp" alt="${esc(p.wide ? `Screen of ${p.title}` : `Frame from the reel ${p.title}`)}" width="${p.wide ? 1280 : 720}" height="${p.wide ? 800 : 1280}" loading="lazy">`;

// ---- Structured data ----
const ld = (...graph) => ({ '@context': 'https://schema.org', '@graph': graph });
const NAKUL = { '@id': `${SITE}#nakul` };
const breadcrumb = (trail) => ({ '@type': 'BreadcrumbList', itemListElement: trail.map(([path, name], i) => ({ '@type': 'ListItem', position: i + 1, name, item: SITE + path })) });
const webPage = (type, path, p, more) => ({ '@type': type, '@id': `${SITE}${path}#page`, url: SITE + path, name: p.title, description: p.description, inLanguage: 'en', dateModified: UPDATED, isPartOf: { '@id': `${SITE}#site` }, ...more });
const text = (html) => html.replace(/<[^>]+>/g, '').replace(/&amp;/g, '&');

const HOME = ['', 'Home'], ALL = ['services/', 'Services'];
const price = ([what, factors]) => [`How much does ${what} cost?`, `Prices are not listed, because each job is different. The price depends on ${factors}. Send those details on WhatsApp and Nakul can give you a price.`];

function servicePage(s) {
  const d = SERVICE_PAGES[s.slug], path = `services/${s.slug}/`, trail = [HOME, ALL, [path, s.id]];
  const how = GOALS.filter((g) => g.service === s.id), work = d.examples.map((id) => PROJECTS.find((p) => p.id === id));
  const others = SERVICES.filter((o) => o !== s);
  return {
    path, title: d.title, description: d.description, llms: s.id,
    main: hero({ h1: d.h1, lead: d.lead, trail, pose: s.pose, color: s.color, buttons: button(wa(`Hello Nakul, I want to ask about ${s.id}.`), 'Ask on WhatsApp') + (work.length ? button('./projects/', 'See the projects', true) : '') })
      + block('What is included', `<dl>${d.included.map(([t, x]) => `<dt>${esc(t)}</dt><dd>${x}</dd>`).join('')}</dl>`)
      + d.sections.map(([t, x]) => block(t, x)).join('')
      + (how.length ? block('Tools used for this work', how.map((g) => `<p>${esc(g.how)}</p>`).join('')) : '')
      + (work.length ? block('Work you can check', `<ul class="examples">${work.map((p) => `<li class="${p.wide ? 'wide' : 'tall'}"><a href="./projects/#${p.id}">${still(p)}<strong>${esc(p.title)}</strong></a><p>${esc(p.line)}</p></li>`).join('')}</ul>`) : '')
      + block('Common questions', faqList([...d.faq, price(d.price)]), 'faq')
      + talk(`Hello Nakul, I want to ask about ${s.id}.`)
      + block('Other services', `<ul class="links">${others.map((o) => `<li>${link(`services/${o.slug}/`, esc(o.id))}</li>`).join('')}</ul>`),
    schema: ld(webPage('WebPage', path, d, { mainEntity: { '@id': `${SITE}${path}#service` } }),
      { '@type': 'Service', '@id': `${SITE}${path}#service`, name: s.id, serviceType: s.id, description: text(d.lead), url: SITE + path, provider: NAKUL, hasOfferCatalog: { '@type': 'OfferCatalog', name: s.id, itemListElement: s.items.map((name) => ({ '@type': 'Offer', itemOffered: { '@type': 'Service', name } })) } },
      person(), breadcrumb(trail)),
  };
}

function servicesPage() {
  const p = { path: 'services/', title: 'Services: video, websites, design, ads and SEO', description: 'Eight services by Nakul Vyas in Jalna, Maharashtra: video editing, websites, Meta Ads, graphic design, AI video, SEO, social media content and web apps.' }, trail = [HOME, ALL];
  return { ...p, llms: 'All services',
    main: hero({ h1: 'Services by Nakul Vyas', lead: 'Nakul Vyas offers eight services from Jalna, Maharashtra: video editing, website design, Meta Ads, graphic design, AI images and video, SEO, social media content, and web apps. You can ask for one, or for several that work together.', trail, pose: 'three', color: 'lantern' })
      + `<ul class="service-list">${SERVICES.map((s) => `<li data-color="${s.color}"><a href="./services/${s.slug}/"><img src="./poses/${s.pose}.webp" alt="" width="750" height="1000" loading="lazy"><h2>${esc(s.id)}</h2></a><p>${esc(s.items.join('. '))}.</p></li>`).join('')}</ul>`
      + block('Which service do you need?', `<dl><dt>Nobody knows you yet</dt><dd>Start with ${link('services/video-editing/', 'reels')} or ${link('services/meta-ads/', 'Facebook and Instagram ads')}.</dd><dt>People search, but they do not find you</dt><dd>Start with ${link('services/seo-aeo-geo/', 'SEO, AEO and GEO')}.</dd><dt>People find you, but they do not trust the page</dt><dd>Start with a ${link('services/website-design/', 'new website')} or a ${link('services/graphic-design/', 'brand look')}.</dd><dt>The same task eats your day</dt><dd>Ask for a ${link('services/web-apps/', 'small tool')}.</dd></dl>`)
      + talk('Hello Nakul, I want to ask about your services.'),
    schema: ld(webPage('CollectionPage', p.path, p, { mainEntity: { '@type': 'ItemList', itemListElement: SERVICES.map((s, i) => ({ '@type': 'ListItem', position: i + 1, name: s.id, url: `${SITE}services/${s.slug}/` })) } }), person(), breadcrumb(trail)) };
}

function projectsPage() {
  const p = { path: 'projects/', title: 'Projects: reels, websites and software', description: 'Seven projects by Nakul Vyas: Orbit Audit, CaptionLelo, Panchbhasha and four sets of podcast reels. Each one shows what Nakul did, with previews.' }, trail = [HOME, ['projects/', 'Projects']];
  const item = (w) => `<article class="project ${w.wide ? 'wide' : 'tall'}" id="${w.id}">
      ${w.video ? `<video src="./work/${w.id}.mp4" poster="./work/${w.id}.webp" controls preload="none" playsinline width="720" height="1280" aria-label="30-second preview of ${esc(w.title)}"></video>` : still(w)}
      <div><h2>${esc(w.title)}</h2><p class="kind">${esc(w.kind)}</p><p>${esc(w.line)}</p><p>${esc(w.more)}</p><p><strong>Nakul's role:</strong> ${esc(w.role[0].toLowerCase() + w.role.slice(1))}.</p>${w.source ? `<p class="note">${esc(w.source)}. This is a 30-second preview. The original footage belongs to the podcast creators.</p>` : ''}${w.link ? `<p>${button(w.link, w.linkText)}</p>` : ''}</div>
    </article>`;
  const thing = (w) => (w.video
    ? { '@type': 'VideoObject', name: w.title, description: `${w.line} ${w.source}.`, thumbnailUrl: `${SITE}work/${w.id}.webp`, contentUrl: `${SITE}work/${w.id}.mp4`, uploadDate: '2026-12-27T00:00:00+05:30', duration: 'PT30S', editor: NAKUL }
    : { '@type': 'CreativeWork', name: w.title, genre: w.kind, description: `${w.line} ${w.more}`, image: `${SITE}work/${w.id}.webp`, creator: NAKUL, ...(w.link && { url: new URL(w.link, SITE).href }) });
  return { ...p, llms: 'Projects',
    main: hero({ h1: 'Projects by Nakul Vyas', lead: 'Three software projects and 14 reels, all made by Nakul Vyas in Jalna, Maharashtra. Every project says what Nakul did in it.', trail, pose: 'lookout', color: 'vermilion' })
      + `<div class="projects">${PROJECTS.map(item).join('')}</div>` + talk('Hello Nakul, I saw your projects and want something similar.', 'Want something like this?'),
    schema: ld(webPage('CollectionPage', p.path, p, { mainEntity: { '@type': 'ItemList', itemListElement: PROJECTS.map((w, i) => ({ '@type': 'ListItem', position: i + 1, item: { '@id': `${SITE}projects/#${w.id}`, ...thing(w) } })) } }), person(), breadcrumb(trail)) };
}

function aboutPage() {
  const p = { path: 'about/', title: 'About Nakul Vyas, video editor and web developer', description: 'Nakul Vyas is a video editor, web developer, designer and digital marketer in Jalna, Maharashtra, with two years of work on videos, websites, design and ads.' }, trail = [HOME, ['about/', 'About']];
  return { ...p, llms: 'About Nakul Vyas',
    main: hero({ h1: 'About Nakul Vyas', lead: 'Nakul Vyas is a video editor, web developer, designer and digital marketer from Jalna, Maharashtra, India. Nakul has worked on videos, websites, design and ads for two years.', trail, pose: 'who-me', color: 'orange' })
      + `<section class="block"><img class="portrait" src="./nakul.webp" alt="Portrait of Nakul Vyas" width="900" height="1200" loading="lazy"><div class="block-body"><h2>Facts</h2><dl class="facts"><dt>Name</dt><dd>Nakul Vyas</dd><dt>Work</dt><dd>Video editor, web developer, designer and digital marketer</dd><dt>Based in</dt><dd>Jalna, Maharashtra, India</dd><dt>Experience</dt><dd>Two years</dd><dt>Made</dt><dd>${link('projects/#orbit', 'Orbit Audit')}, ${link('projects/#captionlelo', 'CaptionLelo')}, ${link('projects/#panchbhasha', 'Panchbhasha')} and 14 podcast reels</dd><dt>Tools</dt><dd>${esc(TOOLS.join(', '))}</dd></dl></div></section>`
      + block('How Nakul works', `<p>Nakul handles the video, the website, the design and the ads, so you do not have to find a different person for every job.</p><p>When a new trend or tool arrives, Nakul learns it quickly and puts it to work. The ${link('', '3D castle')} that opens this site and the tools on the ${link('projects/', 'projects page')} are examples.</p>`)
      + block('The right Nakul Vyas', '<p>Several people share this name. This site belongs to the Nakul Vyas who edits videos and builds websites in Jalna, Maharashtra. The contact details below are the correct ones.</p>')
      + talk('Hello Nakul, I came from your About page.', 'Contact Nakul'),
    schema: ld(webPage('ProfilePage', p.path, p, { mainEntity: NAKUL }), person(), breadcrumb(trail)) };
}

const FAQ = [
  ['About Nakul', [
    ['Who is Nakul Vyas?', `Nakul Vyas is a video editor, web developer, designer and digital marketer from Jalna, Maharashtra, India. The ${link('about/', 'About page')} has the details.`],
    ['Where is Nakul based?', 'In Jalna, Maharashtra, India.'],
    ['How much experience does Nakul have?', `Two years of work on videos, websites, design and ads. The finished work is on the ${link('projects/', 'projects page')}.`],
    ['What has Nakul built?', 'Three software projects: Orbit Audit for website audits, CaptionLelo for reel captions and Panchbhasha for translation. Nakul has also edited the 14 podcast reels on this site.'],
  ]],
  ['Services and prices', [
    ['Which services does Nakul offer?', `Eight: ${SERVICES.map((s) => link(`services/${s.slug}/`, esc(s.id))).join('; ')}.`],
    ['How much does a reel, a website or a logo cost?', 'Prices are not listed, because they depend on the work. Send what you need, how much of it and by when on WhatsApp, and Nakul can give you a price.'],
    ['How long does the work take?', 'It depends on the job, so there is no fixed time on this site. Put your deadline in the message and Nakul can say if it fits.'],
    ['Can one person do my video, website and ads?', 'Yes. Nakul works on all of them, so the video, the page and the ad can share one look and one message.'],
    ['Which tools does Nakul use?', `${esc(TOOLS.slice(0, -1).join(', '))} and ${esc(TOOLS.at(-1))}.`],
  ]],
  ['Getting started', [
    ['How do I start a project with Nakul?', `Fill in the ${link('#contact', 'contact form')}. WhatsApp opens with your details already written. Press Send there, and the talk begins.`],
    ['How can I contact Nakul Vyas?', `WhatsApp or call <a href="tel:${tel}">${CONTACT.phone}</a>, or email <a href="mailto:${CONTACT.email}">${CONTACT.email}</a>.`],
    ['Can we work together if I am not in Jalna?', 'This site sets no limit by city or country. Ask for a call or a meeting in the form and say where you are.'],
    ['Does the contact form save my data?', 'No. The form writes your details into a WhatsApp message. If you do not press Send in WhatsApp, nothing reaches Nakul.'],
    ['What about payment, revisions and contracts?', 'They are not fixed on this site. Agree on them with Nakul before the work starts.'],
  ]],
  ['The work on this site', [
    ['Who owns the podcast footage in the reels?', 'The original footage belongs to the podcast creators. Nakul chose the clips and made the edits, the captions and the covers.'],
    ['How was this 3D website made?', `The castle is drawn live in the browser with Three.js. It is not a video. The idea comes from the Infinity Castle in Demon Slayer. If you want a site like it, see ${link('services/website-design/', 'website design')}.`],
  ]],
];

function faqPage() {
  const p = { path: 'faq/', title: 'Questions about working with Nakul Vyas', description: 'Direct answers about Nakul Vyas: services, prices, delivery time, tools, how to start a project and how to get in touch.' }, trail = [HOME, ['faq/', 'Questions']];
  return { ...p, llms: 'Questions and answers',
    main: hero({ h1: 'Questions and answers', lead: 'Short answers about Nakul Vyas, the services, prices and how to start. If yours is missing, ask it on WhatsApp.', trail, pose: 'steeple', color: 'paper' })
      + FAQ.map(([t, qs]) => block(t, faqList(qs), 'faq')).join('') + talk('Hello Nakul, I have a question.', 'Ask your own question'),
    schema: ld(webPage('FAQPage', p.path, p, { mainEntity: FAQ.flatMap(([, qs]) => qs).map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: text(a) } })) }), person(), breadcrumb(trail)) };
}

export const PAGES = [servicesPage(), ...SERVICES.map(servicePage), projectsPage(), aboutPage(), faqPage()];

export const NOT_FOUND = { path: '404.html', title: 'Page not found', description: 'This page does not exist.',
  main: hero({ h1: 'This door leads nowhere', lead: 'The page does not exist, or its address has changed. Try one of these.', trail: [HOME, ['', 'Page not found']], pose: 'facepalm', color: 'orange', buttons: button('./', 'Go to the castle') + button('./services/', 'See the services', true) }) };

// ---- Files for crawlers ----
const LISTED = ['', ...PAGES.map((p) => p.path), 'panchbhasha/'];
export const sitemap = () => `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${LISTED.map((p) => `  <url><loc>${SITE}${p}</loc><lastmod>${UPDATED}</lastmod></url>`).join('\n')}\n</urlset>\n`;
export const llms = () => `# Nakul Vyas

> Nakul Vyas is a video editor, web developer, designer and digital marketer in Jalna, Maharashtra, India. Other people share this name; this is the site of the one in Jalna.

- Contact: WhatsApp or call ${CONTACT.phone}, email ${CONTACT.email}
- Prices and delivery times are not published. They depend on the job.

## Pages

- [Home](${SITE}): a 3D castle with the portfolio inside
${PAGES.map((p) => `- [${p.llms}](${SITE}${p.path}): ${p.description}`).join('\n')}

## Projects

${PROJECTS.map((p) => `- [${p.title}](${p.link ? new URL(p.link, SITE).href : `${SITE}projects/#${p.id}`}): ${p.kind}. ${p.line}`).join('\n')}
`;
