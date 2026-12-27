// Everything the guide knows. Most of it is built from content.js, so new projects,
// services and tools are understood without touching this file.
//
// An entry: `words` are strong clues, `ask` are example questions, `text` is the answer
// (a string or a function that gets what the visitor mentioned), `actions` are the buttons.
// `aspect` entries (price, time...) win over the topic they are asked about.
import { CONTACT, GOALS, PROJECTS, SERVICES, TOOLS } from './content.js';

const list = (a, last = 'and') => (a.length < 2 ? a.join('') : `${a.slice(0, -1).join(', ')} ${last} ${a.at(-1)}`);
const reels = PROJECTS.filter((p) => p.video), builds = PROJECTS.filter((p) => !p.video);
const reelCount = reels.reduce((n, p) => n + parseInt(p.kind, 10), 0);

export const wa = (text) => `https://wa.me/${CONTACT.whatsapp}?text=${encodeURIComponent(text)}`;
const askNakul = (q) => ({ label: 'Ask Nakul on WhatsApp', href: wa(`Hello Nakul, I have a question from your website: ${q}`) });
const GO = {
  about: { label: 'Go to About', go: 'about' }, work: { label: 'See the work', go: 'work' }, skills: { label: 'See the skills', go: 'skills' },
  tools: { label: 'See the tools', go: 'tools' }, contact: { label: 'Open the contact form', go: 'contact' },
};
const quote = (service) => (service ? { label: 'Ask for a price', service: service.id } : { label: 'Ask for a price', go: 'contact' });
const NOT_HERE = 'That is not on this site, and I will not guess.';

// ---- Things a visitor can name ----
const SERVICE_WORDS = {
  'Reels and video editing': 'video edit editor editing reel short youtube clip caption subtitle podcast vlog wedding cinematic animation animate motion trim',
  'Website design': 'website site webpage web landing page ecommerce store developer digital card 3d',
  'Meta Ads': 'meta ad advert advertise advertising facebook instagram campaign marketing marketer promote promotion lead',
  'Graphic design': 'graphic logo brand branding thumbnail poster banner cover designer flyer',
  'AI images and video': 'ai image picture photo avatar generate generated character',
  'SEO, AEO and GEO': 'seo aeo geo google rank ranking search audit traffic',
  'Social media content': 'social content script post posting calendar trend write plan',
  'Tools and web apps': 'webapp app automation automate software form dashboard bot chatbot',
};
// Extra ways people ask for a service or project.
const ALSO = {
  'Graphic design': ['design a flyer', 'can you make a menu card design'],
  'SEO, AEO and GEO': ['website audit', 'audit my website', 'why is my site not on google'], 'Tools and web apps': ['can you automate my work', 'build me an app'],
  'Website design': ['can you make a portfolio website', 'redesign my website', 'online store', '3d animation website'], 'Social media content': ['can you write scripts', 'posting plan', 'manage my social media'],
  'AI images and video': ['ai video', 'can you make ai videos'], 'Meta Ads': ['can you run ads for me', 'boost my post'], panchbhasha: ['the translation website', 'translator'], captionlelo: ['the caption tool', 'caption app'], orbit: ['the audit software', 'seo audit tool'],
};
// The first word is the one that names the project.
const PROJECT_WORDS = {
  orbit: 'orbit', captionlelo: 'captionlelo', panchbhasha: 'panchbhasha translation translate translator marwadi sanskrit marathi',
  startup: 'startup', prompts: 'prompt', corporate: 'humble corporate', hair: 'hair',
};
const EXAMPLES = {
  'Reels and video editing': ['startup', 'prompts'], 'Website design': ['orbit', 'panchbhasha'], 'Graphic design': ['startup', 'corporate'],
  'SEO, AEO and GEO': ['orbit'], 'Social media content': ['startup', 'corporate'], 'Tools and web apps': ['captionlelo', 'orbit'],
};
const TOOL_USE = {
  'Premiere Pro': 'cutting and editing video', 'After Effects': 'motion graphics and the final finish', Figma: 'website design and logos', 'Google Stitch': 'first ideas for a website',
  Canva: 'ad creatives and templates', 'Meta Ads': 'launching campaigns on Facebook and Instagram', ChatGPT: 'scripts and ad copy', Gemini: 'concepts and AI shots', Claude: 'building websites',
};
const people = {};
for (const p of PROJECTS) for (const n of (p.source || '').replace(/^.*?:\s*/, '').split(' and ')) if (n) (people[n] ??= []).push(p);

const open = (p) => ({ label: p.video ? `Play ${p.title}` : `Open ${p.title}`, work: PROJECTS.indexOf(p) });
const examples = (s) => (EXAMPLES[s.id] || []).map((id) => PROJECTS.find((p) => p.id === id));

export const TOPICS = [
  ...PROJECTS.map((p) => ({
    id: `project:${p.id}`, kind: 'project', item: p, words: `${PROJECT_WORDS[p.id] || p.title}`, ask: [p.title, `what is ${p.title}`, `tell me about ${p.title}`, ...(ALSO[p.id] || [])],
    pose: p.video ? 'measure' : 'lookout', text: `${p.title}: ${p.line} ${p.more}`,
    actions: [open(p), ...(p.link ? [{ label: 'Visit the website', href: p.link }] : [])], chips: ['What was Nakul\'s role?', 'Next project'],
  })),
  ...SERVICES.map((s) => ({
    id: `service:${s.id}`, kind: 'service', item: s, words: SERVICE_WORDS[s.id] || s.id, ask: [s.id, `do you do ${s.id}`, `i need ${s.id}`, ...(ALSO[s.id] || [])],
    pose: s.pose, text: `Yes, Nakul does that. ${s.id} covers: ${list(s.items.map((t) => (/^(?!Facebook|Reels|AI )[A-Z]/.test(t) ? t[0].toLowerCase() + t.slice(1) : t)))}.`,
    actions: [{ label: 'I want this', service: s.id }, ...examples(s).slice(0, 1).map(open)], chips: ['How much does it cost?', 'Show me an example'],
  })),
  ...TOOLS.filter((t) => t !== 'Meta Ads').map((t) => ({
    id: `tool:${t}`, kind: 'tool', item: t, words: t.replace('Google', '').replace('Pro', ''), ask: [t, `do you use ${t}`, `what is ${t} used for`],
    pose: 'cuff', text: `Yes, ${t} is one of the tools. Nakul uses it for ${TOOL_USE[t] || 'the work shown here'}.`, actions: [GO.tools], chips: ['Which other tools?', 'Show me the work'],
  })),
  ...Object.entries(people).map(([name, ps]) => ({
    id: `person:${name}`, kind: 'person', item: name, words: name, ask: [`who is ${name}`, `is ${name} your client`], strong: 1.3,
    pose: 'measure', text: `${name} is in the podcast that ${ps.length > 1 ? 'these reels were' : 'this set of reels was'} cut from: ${list(ps.map((p) => p.title))}. The footage belongs to the podcast creators. This site does not call them clients.`,
    actions: ps.slice(0, 2).map(open), chips: ['How many reels are there?'],
  })),
];

export const FACTS = [
  // ---- Nakul ----
  { id: 'about', words: 'vyas about story introduce intro himself bio background', ask: ['nakul', 'who is nakul', 'who is nakul vyas', 'tell me about nakul', 'tell me about yourself', 'what is his story', 'introduce nakul', 'what does nakul do'], pose: 'who-me',
    text: 'Nakul Vyas is a video editor, web developer, designer and digital marketer from Jalna, Maharashtra. Two years in, with a habit of learning new trends and tools quickly.', actions: [GO.about, GO.work], chips: ['What services are there?', 'Why choose Nakul?'] },
  { id: 'experience', aspect: true, words: 'experience year fresher senior expert professional since', ask: ['how much experience', 'how many years of experience', 'how long has nakul been working', 'is nakul a beginner'], pose: 'measure',
    text: 'Two years of work on videos, websites, design and ads. The best proof is in the Work room.', actions: [GO.work] },
  { id: 'place', words: 'jalna maharashtra location city address based office live', ask: ['where are you', 'where is nakul based', 'where does nakul live', 'where do you work from', 'which city', 'what is the location', 'where is the office'], pose: 'lookout',
    text: 'Nakul works from Jalna, Maharashtra, India.', actions: [GO.contact], chips: ['Can we work remotely?'] },
  { id: 'remote', aspect: true, words: 'remote remotely abroad international foreign country outside worldwide usa uk dubai mumbai pune', ask: ['can we work remotely', 'do you work with people outside india', 'do you work with international clients', 'can you come to my city'], pose: 'handshake',
    text: 'The site does not list any limits by city or country. Calls and meetings can be asked for in the form, so say where you are and Nakul can answer for your case.', actions: [{ label: 'Ask for a call', kind: 'Call' }] },
  { id: 'why', aspect: true, words: 'choose trust better different special unique strength', ask: ['why choose nakul', 'why should i hire you', 'why should i choose you', 'why should i hire nakul', 'what makes nakul different', 'why nakul', 'is nakul good', 'how do i know you are good', 'is nakul better than an agency'], pose: 'who-me',
    text: 'Three reasons from this site. One person handles video, web, design and ads. New trends and tools get learned quickly and used. And you can check the finished work here before you decide.', actions: [GO.work, GO.contact] },
  { id: 'personal', aspect: true, words: 'age old married girlfriend wife boyfriend family salary earn income rich religion caste birthday height hobby education degree college school study student qualification', ask: ['how old is nakul', 'is nakul married', 'what is his salary', 'where did nakul study', 'what is his education', 'when is his birthday', 'is nakul a student', 'how did you learn all this'], pose: 'embarrassed',
    text: `${NOT_HERE} I stick to the work.`, actions: [GO.about], ask_nakul: true },
  { id: 'social', aspect: true, words: 'linkedin twitter github behance dribbble handle username follow subscribe', ask: ['what is your instagram', 'instagram id', 'do you have a youtube channel', 'social media links', 'where can i follow nakul', 'linkedin profile', 'github profile'], pose: 'embarrassed',
    text: `Social profiles are not listed here. What you will find is WhatsApp, phone and email.`, actions: [{ label: 'WhatsApp', href: wa('Hello Nakul, could you share your social profiles?') }, GO.contact] },
  { id: 'resume', aspect: true, words: 'resume cv biodata certificate certification award', ask: ['can i see your resume', 'download cv', 'do you have certificates', 'any awards'], pose: 'embarrassed',
    text: 'There is no resume or certificate on this site. The Work room is the closest thing. For a file, ask Nakul directly.', actions: [GO.work], ask_nakul: true },
  { id: 'reviews', aspect: true, words: 'review testimonial client customer feedback rating reference', ask: ['who are your clients', 'do you have reviews', 'any testimonials', 'have you worked with big clients', 'which companies have you worked with'], pose: 'embarrassed',
    text: 'There are no client names or reviews on this site yet. You can judge the finished projects yourself.', actions: [GO.work], ask_nakul: true },
  { id: 'spoken', aspect: true, words: 'language speak hindi english', ask: ['which languages do you speak', 'does nakul speak hindi', 'can we talk in hindi', 'which language'], pose: 'call-me',
    text: 'This site is in English, and I understand common Hindi words too. For the language Nakul prefers on a call, just ask in your message.', actions: [GO.contact] },

  // ---- Hiring ----
  { id: 'price', aspect: true, strong: 2, words: 'price rate charge budget fee package quote quotation cheap expensive discount free afford rupee money', ask: ['how much does it cost', 'what are your rates', 'price of a website', 'how much for a reel', 'is it free', 'give me a quote', 'any discount'], pose: 'steeple',
    text: ({ service }) => `Prices are not listed, because they depend on the work. ${service ? `For ${service.id}, tell Nakul` : 'Tell Nakul'} what you need, how much of it and by when, and you can get a price on WhatsApp.`,
    actions: ({ service }) => [quote(service)], chips: ['How long does it take?', 'How do we start?'] },
  { id: 'time', aspect: true, strong: 1.6, words: 'duration deadline delivery deliver urgent fast quick turnaround timeline day week tomorrow today', ask: ['how long does it take', 'how fast can you deliver', 'when will it be ready', 'can you do it by tomorrow', 'what is the delivery time'], pose: 'time-out',
    text: ({ service }) => `Delivery times are not listed here, and I will not invent one. Put your deadline in the message${service ? ` for ${service.id}` : ''} and Nakul can say if it fits.`,
    actions: ({ service }) => [service ? { label: 'Send my deadline', service: service.id } : { label: 'Send my deadline', go: 'contact' }], chips: ['How much does it cost?'] },
  { id: 'terms', aspect: true, words: 'revision change refund advance payment pay upi invoice contract gst guarantee agreement nda copyright ownership', ask: ['how many revisions do i get', 'how do i pay', 'do you take advance payment', 'do you give a refund', 'do you sign a contract', 'who owns the files'], pose: 'steeple',
    text: 'Payment, revisions and contracts are not covered on this site. Settle them with Nakul before the work starts.', actions: [GO.contact], ask_nakul: true },
  { id: 'start', aspect: true, words: 'start begin process step procedure onboard', ask: ['how do we start', 'how does it work', 'what is the process', 'what happens after i send the form', 'how to order', 'what are the next steps'], pose: 'three',
    text: 'Three steps. Fill in the form in the Contact room. WhatsApp opens with your details already written. Press Send there, and the talk begins.', actions: [GO.contact], chips: ['Does the form save my data?'] },
  { id: 'contact', words: 'contact connect reach message whatsapp mail email phone number call talk inbox dm', ask: ['how can i contact nakul', 'what is your phone number', 'what is your email', 'i want to talk to nakul', 'whatsapp number', 'give me the contact details'], pose: 'call-me',
    text: `WhatsApp or call ${CONTACT.phone}, or write to ${CONTACT.email}. The form in the Contact room does the typing for you.`,
    actions: [GO.contact, { label: 'WhatsApp', href: wa('Hello Nakul, I came from your website.') }, { label: 'Call', href: `tel:${CONTACT.phone.replace(/\s/g, '')}` }, { label: 'Email', href: `mailto:${CONTACT.email}` }] },
  { id: 'meeting', aspect: true, words: 'meeting meet book booking appointment schedule slot zoom', ask: ['can i book a meeting', 'book a call', 'schedule a meeting', 'can we meet', 'i want an appointment'], pose: 'handshake',
    text: 'Yes. The form has Meeting, Call and Booking, and it asks for the day and time that suit you.', actions: [{ label: 'Book a meeting', kind: 'Meeting' }, { label: 'Ask for a call', kind: 'Call' }] },
  { id: 'hire', aspect: true, words: 'hire hiring job freelance freelancer fulltime parttime internship available availability collaborate recruit vacancy', ask: ['i want to hire you', 'is nakul available', 'are you available for work', 'are you free this week', 'do you do freelance work', 'are you open to a full time job', 'can we collaborate'], pose: 'handshake',
    text: 'You can hire Nakul: pick Hire in the contact form. Say whether it is one project or a longer role. Current free dates are not shown here, so ask for them.', actions: [{ label: 'Hire Nakul', kind: 'Hire' }] },
  { id: 'form', aspect: true, words: 'privacy save data safe secure', ask: ['does the form save my data', 'is my data safe', 'where do my details go', 'is the form working'], pose: 'thanks',
    text: 'This site saves nothing. The form writes your details into a WhatsApp message, and only you can press Send. If you do not press Send, nothing reaches Nakul.', actions: [GO.contact] },

  // ---- Work, skills, tools ----
  { id: 'services', words: 'service skill offer provide', ask: ['what is your specialization', 'what is your expertise', 'what services do you offer', 'what can nakul do', 'what do you do', 'list all services', 'what are your skills', 'what can you make for me', 'what all do you provide'], pose: 'measure',
    text: `Eight services: ${list(SERVICES.map((s) => s.id.replace(' and ', ' & ')))}.`.replace('Eight', SERVICES.length === 8 ? 'Eight' : String(SERVICES.length)), actions: [GO.skills], chips: ['Which one do I need?', 'How much does it cost?'] },
  { id: 'choose', aspect: true, words: 'recommend suggest advice confused sale grow growth business shop restaurant customer member company famous popular awareness', ask: ['which service do i need', 'which one do i need', 'help me choose', 'i am confused', 'how can i grow my business', 'i want more customers', 'i have a small shop what should i do', 'what do you suggest for my business'], pose: 'steeple',
    text: 'It depends on the gap. Nobody knows you yet: Meta Ads and reels. People look but do not find you: SEO. They find you but do not trust the page: a new website or brand look. Which one sounds like you?',
    actions: [{ label: 'Meta Ads', ask: 'Meta Ads' }, { label: 'Reels', ask: 'Reels' }, { label: 'SEO', ask: 'SEO' }, { label: 'Website', ask: 'Website design' }] },
  { id: 'work', words: 'work project portfolio sample showcase', ask: ['show me your work', 'what projects have you done', 'how many projects', 'can i see the portfolio', 'list the projects', 'what have you made'], pose: 'lookout',
    text: `${PROJECTS.length} projects are on show. Products: ${list(builds.map((p) => p.title))}. Reel sets: ${list(reels.map((p) => p.title))}.`, actions: [GO.work], chips: ['Which one should I see first?', 'How many reels are there?'] },
  { id: 'quality', aspect: true, words: '4k 1080p hd quality resolution format vertical horizontal', ask: ['can you edit in 4k', 'what quality do you deliver', 'which format do i get'], pose: 'tiny',
    text: 'The reel sets on this site were finished as 4K vertical masters. If you need another size or format, say so in the form.', actions: [open(reels[0]), { label: 'I want this', service: reels.length ? 'Reels and video editing' : '' }] },
  { id: 'mobile', aspect: true, words: 'mobile responsive android iphone tablet', ask: ['will my website work on mobile', 'is it mobile friendly', 'does this site work on a phone'], pose: 'cuff',
    text: 'This site has its own phone layout, so you can judge it on your phone right now. For your own site, name the devices that matter to you in the message.', actions: [{ label: 'I want a website', service: 'Website design' }] },
  { id: 'notlisted', aspect: true, strong: 2, words: 'voiceover dubbing photography photographer shoot shooting camera drone hosting domain teach teaching course training tuition class print printing invitation game event presentation ppt', ask: ['do you do voice over', 'do you do photography', 'do you shoot videos too', 'do you provide hosting and domain', 'do you teach video editing', 'can i learn editing from you'], pose: 'embarrassed',
    text: 'That is not on the services list here, so I cannot promise it. Nakul can tell you yes or no.', actions: [GO.skills], ask_nakul: true, chips: ['What services are there?'] },
  { id: 'team', aspect: true, words: 'team alone solo agency partner employee', ask: ['do you have a team', 'are you alone', 'is it one person or a company', 'are you an agency'], pose: 'who-me',
    text: 'This site shows one person, Nakul, doing video, web, design and ads. It does not mention a team.', actions: [GO.about], chips: ['Why choose Nakul?'] },
  { id: 'hours', aspect: true, words: 'weekend sunday saturday hour reply respond response', ask: ['do you work on weekends', 'what are your working hours', 'when will you reply', 'what time do you reply', 'how soon will nakul respond'], pose: 'time-out',
    text: 'Working hours and reply times are not listed. You can leave a WhatsApp message at any time, and add a day and time that suits you.', actions: [GO.contact, { label: 'Ask for a call', kind: 'Call' }] },
  { id: 'reelcount', aspect: true, words: 'count', ask: ['how many reels are there', 'how many videos have you made', 'number of reels', 'how many clips'], pose: 'three',
    text: `${reelCount} reels in ${reels.length} sets: ${list(reels.map((p) => `${p.title} (${parseInt(p.kind, 10)})`))}. One preview from each set plays here.`, actions: [open(reels[0]), GO.work] },
  { id: 'best', aspect: true, words: 'best favourite favorite first top latest recent biggest', ask: ['which is the best project', 'which one should i see first', 'what is your favourite project', 'what is the latest work', 'what is new', 'show me your best work'], pose: 'who-me',
    text: 'My pick as the guide: Orbit Audit for software, because you can open the real thing. Startup lessons for video, because it is the biggest reel set.', actions: [open(PROJECTS[0]), open(reels[0])] },
  { id: 'example', aspect: true, words: 'example demo sample preview', ask: ['show me an example', 'do you have an example', 'can i see a sample'], pose: 'lookout',
    text: ({ service }) => { const e = service ? examples(service) : [PROJECTS[0], reels[0]]; return e.length ? `${service ? `For ${service.id}, look at` : 'Start with'} ${list(e.map((p) => p.title))}.` : `There is no ${service.id} example on this site yet. You can ask Nakul for one.`; },
    actions: ({ service }) => { const e = service ? examples(service) : [PROJECTS[0], reels[0]]; return e.length ? e.map(open) : [{ label: 'I want this', service: service.id }]; } },
  { id: 'tools', words: 'tool software program technology stack', ask: ['which tools do you use', 'what software do you use', 'which other tools', 'what do you edit with', 'which app do you use for editing', 'what is your tech stack'], pose: 'cuff',
    text: `${TOOLS.length} tools: ${list(TOOLS)}. In the Tools room, pick what you want made and the right ones light up.`, actions: [GO.tools], chips: ['How do you make a reel?', 'How do you make a website?'] },
  { id: 'othertools', aspect: true, words: 'photoshop illustrator blender davinci resolve capcut wordpress shopify wix webflow react python java php framer lightroom coreldraw notion midjourney coding code programming', ask: ['do you use photoshop', 'do you know wordpress', 'can you code', 'do you know react', 'which programming languages do you know'], pose: 'embarrassed',
    text: `That one is not on the tools list. The list is ${list(TOOLS)}. Nakul can tell you about anything beyond it.`, actions: [GO.tools], ask_nakul: true },
  ...GOALS.map((g) => ({ id: `how:${g.label}`, aspect: true, need: /\b(how|tools?|made)\b|kaise/i, words: '', ask: [`how do you make ${g.label}`, `how is ${g.label} made`, `how do you create ${g.label}`, `tools for ${g.label}`], pose: 'cuff',
    text: `${g.label}: ${g.how[0].toLowerCase()}${g.how.slice(1)}`, actions: [GO.tools, { label: 'I want this', service: g.service }] })),
  { id: 'footage', aspect: true, words: 'original owner copyright rights permission', ask: ['whose footage is it', 'who owns the podcast footage', 'did nakul shoot the podcast', 'is this your podcast'], pose: 'measure',
    text: 'The original podcast footage belongs to its creators. Nakul\'s part is choosing the clip, the edit, the captions and the cover.', actions: [GO.work] },

  // ---- This website and the guide ----
  { id: 'website', aspect: true, words: 'castle threejs thissite', ask: ['how was this website made', 'who made this website', 'what is this castle', 'is this 3d', 'why a castle', 'how did you build this site', 'which technology is this website'], pose: 'surprise',
    text: 'You are inside a real-time 3D castle, drawn in code with Three.js. It is not a video. Five rooms, one for each part of the portfolio. The mood comes from the Infinity Castle in Demon Slayer.', actions: [{ label: 'Give me a tour', ask: 'Give me a tour' }], chips: ['I want a website like this'] },
  { id: 'rooms', aspect: true, words: 'room navigate navigation menu scroll', ask: ['how do i move around', 'how do i use this site', 'what are the rooms', 'where do i go', 'what is in each room', 'i am lost'], pose: 'lookout',
    text: 'Scroll to walk, or click a castle door. The menu jumps straight to a room: About, Work, Skills, Tools or Contact. I can take you too.', actions: [GO.work, { label: 'Give me a tour', ask: 'Give me a tour' }] },
  { id: 'aimade', aspect: true, words: '', ask: ['is this ai generated', 'did ai make this website', 'is this website made with ai'], pose: 'embarrassed',
    text: 'The site does not go into that. Claude is on the tools list for building websites, and Gemini for concepts and AI shots. Nakul can tell you more.', actions: [GO.tools], ask_nakul: true },
  { id: 'photo', aspect: true, words: 'anime cartoon face selfie portrait', ask: ['are these images of nakul real', 'who is the anime character', 'is that nakul in the picture', 'show me a photo of nakul', 'what does nakul look like', 'who is the man in the picture'], pose: 'who-me',
    text: 'The anime figure is a drawn version of Nakul. For the real photo, go to the About room and keep scrolling until the frame turns.', actions: [GO.about] },
  { id: 'font', aspect: true, words: 'font typeface typography', ask: ['which font is this', 'what font do you use'], pose: 'tiny', text: 'The big letters are Dela Gothic One. The reading text is Anek Latin.', actions: [] },
  { id: 'colours', aspect: true, words: 'colour color black dark', ask: ['why is it black', 'why is the site so dark', 'can i change the colours'], pose: 'lookout',
    text: 'The black comes from the Infinity Castle in Demon Slayer. If you prefer it bright, there is a light theme.', actions: [{ label: 'Light theme', ask: 'Light theme' }] },
  { id: 'demonslayer', aspect: true, words: 'demon slayer infinity', ask: ['what is demon slayer', 'what is the infinity castle'], pose: 'surprise', text: 'Demon Slayer is a Japanese anime. Its Infinity Castle is an endless building of rooms and lanterns. This castle borrows that mood.', actions: [], chips: ['How was this website made?'] },
  { id: 'home', words: 'home outside exit beginning leave', ask: ['take me home', 'go back outside', 'go to the start', 'exit the castle'], pose: 'lookout', text: 'Back outside, where the whole castle is in view.', actions: [{ label: 'Go outside', go: 'top' }] },
  { id: 'slow', aspect: true, words: 'slow load loading lag lagging stuck hang broken bug error blank', ask: ['the site is slow', 'it is lagging', 'the video is not playing', 'something is not working', 'the page is stuck'], pose: 'facepalm',
    text: 'Sorry about that. Close other heavy tabs and reload the page. The castle lowers its own quality on slower devices. Everything also reads as a plain page if you turn on reduced motion on your device.', actions: [GO.contact] },
  { id: 'mic', aspect: true, words: 'mic microphone hear listen mute quiet voice sound silent', ask: ['the mic is not working', 'can you hear me', 'how do i mute you', 'stop talking', 'how do i talk to you'], pose: 'shout',
    text: 'Press Speak and allow the microphone. If your browser has no speech service, type instead. The Voice switch at the top turns my speaking off.', actions: [] },
  { id: 'sound', aspect: true, words: 'music audio song', ask: ['does the castle have music', 'is there any sound', 'why is there no music'], pose: 'time-out',
    text: 'The castle itself is silent. The reels have sound when you play them, and I speak if the Voice switch is on.', actions: [open(reels[0])] },
  { id: 'guide', aspect: true, words: 'robot chatgpt bot human assistant real', ask: ['who are you', 'are you a robot', 'are you real', 'are you human', 'are you an ai', 'are you chatgpt', 'what is your name', 'who made you'], pose: 'who-me',
    text: 'I am the guide of this castle: a small program, not a person and not a chatbot in the cloud. I answer from what is on this site, and typed questions never leave your browser.', actions: [], chips: ['What can I ask you?', 'Tell me a joke'] },
  { id: 'help', aspect: true, words: 'ask question', ask: ['i do not understand', 'what can i ask you', 'what can you do', 'how can you help me', 'help', 'what do you know'], pose: 'call-me',
    text: 'Ask about Nakul, any project, any service, the tools, prices, or how to start. Say "show me" or "take me to" and I will walk you there. I also know a few jokes.', actions: [{ label: 'Give me a tour', ask: 'Give me a tour' }], chips: ['What services are there?', 'Which project should I see first?', 'Tell me a joke'] },

  // ---- Words used on this site ----
  ...[
    ['seo', 'SEO', 'SEO is search engine optimisation: helping a page show up higher on Google.'],
    ['aeo', 'AEO', 'AEO is answer engine optimisation: writing pages so that search tools can lift a direct answer from them.'],
    ['geo', 'GEO', 'GEO is generative engine optimisation: helping AI tools such as ChatGPT find and mention your site.'],
    ['metaads', 'Meta Ads', 'Meta Ads are paid ads on Facebook and Instagram. You choose who sees them and how much to spend.'],
    ['motion', 'motion graphics', 'Motion graphics are moving text, shapes and icons added to a video to explain or emphasise something.'],
    ['kinetic', 'kinetic typography', 'Kinetic typography is animated text that moves in time with what is being said.'],
    ['hook', 'a hook', 'A hook is the first second or two of a reel: the line or picture that stops someone from scrolling away.'],
    ['cta', 'a call to action', 'A call to action is the line that says what to do next, such as "Message us" or "Book now".'],
    ['landing', 'a landing page', 'A landing page is a single page with one job, such as getting a call or a sale. Ads usually point to one.'],
    ['reframing', 'reframing', 'Reframing turns a wide video into a vertical one while keeping the speaker in view.'],
    ['watermark', 'a watermark', 'A watermark is the logo that some free apps stamp on your video.'],
    ['digitalcard', 'a digital card', 'A digital card is a visiting card as a small web page, shared with a link or QR code.'],
  ].map(([id, name, text]) => ({ id: `define:${id}`, define: true, name: [id === 'metaads' ? 'meta' : name.split(' ').at(-1).toLowerCase()], words: name.replace(/^an? /, ''), ask: [`define ${name}`, `define ${name.replace(/^a /, '')}`], pose: 'steeple', text, actions: [], chips: ['What services are there?'] })),

  // ---- Small talk ----
  { id: 'greet', words: 'hello hi hey namaste greeting', ask: ['hello', 'hi there', 'good morning', 'good evening', 'good afternoon', 'namaste'], pose: 'handshake', text: ['Hello! Do you want to see the work, or ask something?', 'Hi! Welcome to the castle. What are you looking for?', 'Hello there. Ask me anything about Nakul\'s work.'], actions: [GO.work], chips: ['Give me a tour', 'What services are there?'] },
  { id: 'howareyou', aspect: true, words: '', ask: ['how are you', 'how are you doing', 'what is up', 'how is it going'], pose: 'laugh', text: ['Good. The lanterns are lit and nobody has fallen off the roof. What can I show you?', 'Very well. I live in a castle. What can I show you?'], actions: [], chips: ['Show me the work', 'Tell me a joke'] },
  { id: 'thanks', words: 'thank thanks', ask: ['thank you', 'thanks a lot', 'thank you so much'], pose: 'thanks', text: ['You are welcome.', 'Any time. The door is open.'], actions: [], chips: ['How do we start?', 'Tell me a joke'] },
  { id: 'praise', words: 'nice great awesome amazing cool wow beautiful good love fabulous excellent superb', ask: ['this is amazing', 'nice website', 'i love this site', 'great work', 'you are cool'], pose: 'thanks', text: ['Thank you. Nakul will like hearing that, so do tell.', 'Glad you like it. There is more in the next room.'], actions: [{ label: 'Tell Nakul', href: wa('Hello Nakul, I just saw your website and liked it!') }, GO.work] },
  { id: 'insult', words: 'bad ugly boring stupid useless hate worst idiot dumb', ask: ['you are not helpful', 'this is bad', 'you are useless', 'i hate this', 'this site is boring'], pose: 'facepalm', text: 'Fair enough. Tell Nakul what is wrong, and it can be fixed. Or give me one more try.', actions: [{ label: 'Send feedback', href: wa('Hello Nakul, here is some feedback on your website: ') }], chips: ['What can I ask you?'] },
  { id: 'bye', words: 'bye goodbye', ask: ['bye', 'goodbye', 'see you later', 'good night', 'i am leaving'], pose: 'thanks', text: 'Goodbye! The contact details are at the top of the castle if you need them.', actions: [GO.contact] },
  { id: 'yes', words: '', ask: ['yes', 'ok', 'okay', 'sure', 'yeah', 'no', 'nothing', 'hmm'], pose: 'call-me', text: 'All right. Pick one, or type your question.', actions: [], chips: ['Give me a tour', 'What services are there?', 'How do we start?'] },
  { id: 'offtopic', aspect: true, strong: 3, words: 'weather cricket football news president minister politics stock bitcoin crypto recipe movie capital homework essay poem math horoscope covid headline election', ask: ['what is the weather', 'who won the match', 'what time is it', 'write me an essay', 'what is the capital of france', 'sing a song'], pose: 'embarrassed',
    text: 'That is outside my castle walls. I only know this portfolio, and a few jokes.', actions: [], chips: ['Tell me a joke', 'What can I ask you?'] },
];

export const LOST = { pose: 'embarrassed', text: 'I do not have an answer to that on this site. You can send the question to Nakul, or try one of these.', ask_nakul: true, chips: ['What services are there?', 'How much does it cost?', 'What can I ask you?'] };

// `about` lets a visitor ask for a joke on a subject.
export const JOKES = [
  { about: 'video edit render', pose: 'laugh', text: 'My render got stuck at 99 percent. It is still there today.' },
  { about: 'video edit file', pose: 'facepalm', text: 'The file is called final_final_v7_real. It was not the final one.' },
  { about: 'video podcast edit', pose: 'surprise', text: 'An editor cut every pause out of a podcast. Now nobody in it breathes.' },
  { about: 'video edit time', pose: 'laugh', text: 'Why do video editors never get lost? They always follow the timeline.' },
  { about: 'design logo client', pose: 'shout', text: 'The client said, "Make the logo bigger." You can now see it from Pune.' },
  { about: 'design designer', pose: 'steeple', text: 'How many designers does it take to change a light bulb? Does it have to be a light bulb?' },
  { about: 'website web developer code dark', pose: 'laugh', text: 'Why do developers love dark mode? Because light attracts bugs.' },
  { about: 'website web developer code', pose: 'laugh', text: 'Why was the JavaScript developer sad? They did not Node how to Express themselves.' },
  { about: 'code developer number', pose: 'three', text: 'There are 10 kinds of people: those who understand binary, and those who do not.' },
  { about: 'seo google search', pose: 'laugh', text: 'An SEO expert walks into a bar, bars, pub, best bar near me, open now.' },
  { about: 'ad meta marketing', pose: 'shout', text: 'The ad said "last day of the sale". It has been the last day since Diwali.' },
  { about: 'ai image', pose: 'surprise', text: 'I asked AI for a picture of a handshake. Everyone got their money\'s worth: eleven fingers.' },
  { about: 'castle guide', pose: 'embarrassed', text: 'I live in a castle with five rooms and no kitchen. Nobody asked the guide.' },
  { about: 'client price', pose: 'facepalm', text: '"It is a small change," said the client. The small change now has its own folder.' },
];

export const TOUR = [
  { go: 'about', pose: 'who-me', text: 'Room one: About. Keep scrolling and the picture turns from the anime Nakul to the real one.' },
  { go: 'work', pose: 'lookout', text: `Room two: Work. ${PROJECTS.length} frames down both sides of the hall. Scroll to walk past them.` },
  { go: 'skills', pose: 'measure', text: 'Room three: Skills. Eight cards. Press one to turn it over.' },
  { go: 'tools', pose: 'cuff', text: 'Room four: Tools. Pick what you want made and its tools light up.' },
  { go: 'contact', pose: 'call-me', text: 'Last room: Contact. Fill in the form and WhatsApp opens with your message ready.' },
];

export const HELLO = { pose: 'call-me', text: 'I am Nakul\'s guide. Ask me anything about the work, or let me show you around.', actions: [{ label: 'Give me a tour', ask: 'Give me a tour' }], chips: ['Who is Nakul?', 'What services are there?', 'How much does it cost?', 'Tell me a joke'] };
export const IDLE = { pose: 'sleep', text: 'Still there? I am right here if you need me.' };
export { list, PROJECTS, examples, open, askNakul };
