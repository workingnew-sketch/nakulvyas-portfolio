// Edit this file to change projects, services, tools and contact details.
export const CONTACT = {
  whatsapp: '917820826776', // country code + number, digits only
  phone: '+91 78208 26776',
  email: 'gotnakulvyas44@gmail.com',
};

// The main address. `UPDATED` is the date shown on the pages and in the sitemap: change it when the text changes.
export const SITE = 'https://www.nakulvyas.in/';
export const UPDATED = '2026-12-29';

export const PROJECTS = [
  { id: 'orbit', title: 'Orbit Audit', kind: 'Web app and Windows software', wide: true,
    line: 'Checks a website for SEO, AEO and GEO, then tells you what to fix first.',
    more: 'Orbit Audit opens the real pages, runs up to 587 checks and shows proof with every result. You can put your own branding on the PDF report. I built the web app, the Windows edition and the product website.',
    role: 'Product design, development, website', link: 'https://orbit.nakulvyas.in/', linkText: 'Open Orbit Audit' },
  { id: 'captionlelo', title: 'CaptionLelo', kind: 'AI caption studio', wide: true,
    line: 'Add a reel and get animated captions for every word, synced to the frame.',
    more: 'Captions in Hinglish, Hindi, Marathi, Sanskrit and English. 130 styles, text behind the speaker, and export without a watermark. Everything runs on your own PC.',
    role: 'Product design, motion styles, development' },
  { id: 'panchbhasha', title: 'Panchbhasha', kind: 'Translation website', wide: true,
    line: 'Translate between English, Hindi, Sanskrit, Marathi and Marwadi on one page.',
    more: 'It understands Hinglish too. Translate the result back to see whether the meaning stayed the same. Marwadi and Sanskrit are still in beta.',
    role: 'Website design, development', link: './panchbhasha/', linkText: 'Open Panchbhasha' },
  { id: 'startup', title: 'Startup lessons', kind: '5 reels, vlog story style', video: true,
    line: 'Five short stories from a long business podcast, with polaroids and handwritten text.',
    more: 'Clip selection, hooks, captions, motion graphics and reel covers. 4K vertical master.',
    role: 'Clipping, editing, cover design', source: 'In the podcast: Raj Shamani and Varun Jha' },
  { id: 'prompts', title: 'Perfect AI prompts', kind: '3 reels, cinematic trailer style', video: true,
    line: 'A conversation about AI prompts, cut like a film trailer with italic captions.',
    more: 'Clip selection, cinematic framing, word-by-word captions and reel covers. 4K vertical master.',
    role: 'Clipping, editing, cover design', source: 'In the podcast: Raj Shamani and Vaibhav Sisinty' },
  { id: 'corporate', title: 'Never be humble', kind: '3 reels, documentary style', video: true,
    line: 'Bold takes on corporate life, with paper cut-out type and documentary pacing.',
    more: 'Clip selection, kinetic typography, captions and reel covers. 4K vertical master.',
    role: 'Clipping, editing, cover design', source: 'In the podcast: Raj Shamani and Sandeep Das' },
  { id: 'hair', title: 'The truth about hair loss', kind: '3 reels, minimal subtitle style', video: true,
    line: 'Clean framing and simple subtitles, so the expert is easy to follow.',
    more: 'Clip selection, reframing, minimal subtitles and reel covers. 4K vertical master.',
    role: 'Clipping, editing, cover design', source: 'In the podcast: Saloni Anand and Prakhar Gupta' },
];

export const SERVICES = [
  { id: 'Reels and video editing', slug: 'video-editing', pose: 'measure', color: 'lantern', line: 'Keep what matters, cut the rest.', items: ['Reels, Shorts, YouTube', 'Clips from podcasts', 'Captions, motion graphics'] },
  { id: 'Website design', slug: 'website-design', pose: 'lookout', color: 'orange', line: 'A site people spot from far away.', items: ['Portfolio, business sites', '3D and scroll animation', 'Landing pages, cards'] },
  { id: 'Meta Ads', slug: 'meta-ads', pose: 'shout', color: 'vermilion', line: 'Be heard by the right people.', items: ['Facebook and Instagram campaigns', 'Ad creatives and copy', 'Testing and reports'] },
  { id: 'Graphic design', slug: 'graphic-design', pose: 'tiny', color: 'paper', line: 'I notice mistakes this small.', items: ['Logo and brand look', 'Thumbnails and reel covers', 'Social media posts'] },
  { id: 'AI images and video', slug: 'ai-images-video', pose: 'surprise', color: 'lantern', line: 'Wait, that one is not real?', items: ['AI product and character images', 'AI video shots', 'From prompt to final edit'] },
  { id: 'SEO, AEO and GEO', slug: 'seo-aeo-geo', pose: 'steeple', color: 'orange', line: 'Get found on Google and ChatGPT.', items: ['Website audit', 'A list of what to fix first', 'Content and page fixes'] },
  { id: 'Social media content', slug: 'social-media-content', pose: 'three', color: 'vermilion', line: 'Hook, story, call to action.', items: ['Content ideas and scripts', 'Posting plan', 'Edits that follow the trends'] },
  { id: 'Tools and web apps', slug: 'web-apps', pose: 'cuff', color: 'paper', line: 'Daily work, done by a button.', items: ['Small business tools', 'Web apps with AI', 'Forms and automation'] },
];

export const TOOLS = ['Premiere Pro', 'After Effects', 'Figma', 'Google Stitch', 'Canva', 'Meta Ads', 'ChatGPT', 'Gemini', 'Claude'];

// The picker in the tools room. `service` pre-fills the contact form.
export const GOALS = [
  { label: 'A reel', service: 'Reels and video editing', tools: ['Premiere Pro', 'After Effects', 'ChatGPT'], how: 'Script with ChatGPT, cut in Premiere Pro, motion in After Effects.' },
  { label: 'A website', service: 'Website design', tools: ['Google Stitch', 'Figma', 'Claude'], how: 'First idea in Stitch, design in Figma, build with Claude.' },
  { label: 'An ad campaign', service: 'Meta Ads', tools: ['Meta Ads', 'Canva', 'ChatGPT'], how: 'Copy with ChatGPT, creatives in Canva, launch on Meta Ads.' },
  { label: 'A brand look', service: 'Graphic design', tools: ['Figma', 'Canva', 'Gemini'], how: 'Concepts with Gemini, logo in Figma, templates in Canva.' },
  { label: 'An AI video', service: 'AI images and video', tools: ['Gemini', 'ChatGPT', 'Premiere Pro', 'After Effects'], how: 'Shots from prompts, edit in Premiere Pro, finish in After Effects.' },
];
