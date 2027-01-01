// Asks the guide many questions and checks which answer it picks. Usage: node tests/guide.mjs
import { createBrain } from '../src/brain.js';
import { FACTS, JOKES, TOPICS, TOUR } from '../src/answers.js';
import { JOKES_SAY, TOUR_SAY, latin, spoken } from '../src/hinglish.js';
import { sounds } from '../src/lips.js';
import { PROJECTS, SERVICES, TOOLS } from '../src/content.js';

const V = 'service:Reels and video editing', W = 'service:Website design', M = 'service:Meta Ads', G = 'service:Graphic design', A = 'service:AI images and video', S = 'service:SEO, AEO and GEO', C = 'service:Social media content', T = 'service:Tools and web apps';
const ONE = {
  about: ['who is nakul', 'Who is Nakul Vyas?', 'tell me about nakul', 'nakul kaun hai', 'what does nakul do', 'tell me about yourself'],
  experience: ['how much experience do you have', 'how many years of experience', 'is he a fresher', 'how long has nakul been working'],
  place: ['where are you based', 'where is nakul from', 'which city', 'kahan se ho', 'where do you live'],
  remote: ['do you work remotely', 'do you work with clients outside india', 'can you work for someone in dubai'],
  why: ['why should i choose you', 'why should I hire Nakul?', 'what makes you different'],
  personal: ['how old is nakul', 'is nakul married', 'what is your salary', 'which college did you go to', 'what is his education'],
  social: ['what is your instagram id', 'share your linkedin', 'social media links', 'do you have a youtube channel'],
  resume: ['can i download your resume', 'send me your cv', 'any certificates'],
  reviews: ['who are your clients', 'do you have testimonials', 'any client reviews'],
  spoken: ['which languages do you speak', 'can we talk in hindi'],
  price: ['how much does it cost', 'price', 'kitna paisa lagega', 'what are your rates', 'website price', 'how much for a reel', 'how much do you charge for a logo', 'cost of meta ads', 'is it free', 'any discount', 'what is the budget for a website', 'reel ka price kitna hai', 'pricing?', 'how much is a website'],
  time: ['how long does it take', 'how long will a website take', 'delivery time', 'can you do it by tomorrow', 'how fast can you edit a video', 'when will my reel be ready'],
  terms: ['how many revisions', 'how do i pay', 'do you take upi', 'refund policy', 'do i need to pay in advance'],
  start: ['how do we start', 'what is the process', 'what happens after i submit the form', 'how does it work'],
  contact: ['how can i contact you', 'phone number', 'what is your email', 'whatsapp number', 'i want to talk to nakul', 'mujhe baat karni hai', 'contact details', 'give me his mobile number'],
  meeting: ['can i book a meeting', 'schedule a call', 'can we meet', 'book an appointment', 'can i book a call'],
  hire: ['i want to hire you', 'are you available', 'are you available for freelance work', 'full time job'],
  form: ['does the form save my data', 'is my data safe', 'where do my details go'],
  services: ['what services do you offer', 'what can nakul do', 'what do you do', 'list of services', 'what are your skills', 'services'],
  choose: ['which service do i need', 'help me choose', 'how can i grow my business', 'i want more customers', 'i have a small shop what should i do', 'my sales are low'],
  work: ['show me your work', 'what projects have you done', 'portfolio', 'kaam dikhao', 'how many projects have you done', 'list your projects'],
  reelcount: ['how many reels are there', 'how many videos have you made'],
  best: ['which project should i see first', 'what is your best work', 'which is your favourite project', 'what is your latest project'],
  tools: ['which tools do you use', 'what software do you use', 'what is your tech stack', 'tools'],
  othertools: ['do you use photoshop', 'do you know wordpress', 'can you code', 'do you know python', 'shopify?'],
  'how:A reel': ['how do you make a reel'], 'how:A website': ['how do you make a website'], 'how:An AI video': ['how do you make an ai video'],
  footage: ['who owns the podcast footage', 'did nakul shoot the podcast'],
  website: ['how was this website made', 'who made this website', 'why a castle', 'how did you build this site', 'is this site 3d'],
  rooms: ['how do i move around', 'what are the rooms', 'how do i use this site'],
  slow: ['the site is slow', 'the video is not playing', 'it is lagging'],
  mic: ['the mic is not working', 'can you hear me', 'how do i mute you'],
  guide: ['who are you', 'are you a robot', 'are you an ai', 'are you chatgpt', 'what is your name', 'are you human'],
  help: ['what can i ask you', 'what can you do', 'help', 'how can you help me'],
  'define:seo': ['what is seo', 'explain seo', 'meaning of seo'], 'define:aeo': ['what is AEO?'], 'define:geo': ['what does geo mean'], 'define:hook': ['what is a hook'], 'define:motion': ['what are motion graphics'], 'define:landing': ['what is a landing page'], 'define:metaads': ['what are meta ads'],
  greet: ['hi', 'hello', 'hey there', 'good morning', 'namaste'], howareyou: ['how are you', 'how are you doing'], thanks: ['thanks', 'thank you so much', 'shukriya'], praise: ['this is amazing', 'nice website', 'wow', 'great work'], bye: ['bye', 'good night'], insult: ['you are useless', 'this is bad'],
  offtopic: ['what is the weather today', 'who won the cricket match', 'what is the capital of france', 'write a poem', 'bitcoin price'],
  lost: ['asdf qwer', 'blorp', 'quantum entanglement', 'pineapple pizza topping', '2+2', 'do fish sleep'],
  [V]: ['do you edit wedding videos', 'i need a reel', 'can you edit youtube videos', 'mujhe reel banwani hai', 'can you add captions to my video', 'video editing', 'can you make shorts', 'do you do vedio editting'],
  [W]: ['i need a website', 'can you make a landing page', 'website chahiye', 'can you build an online store', 'i want a website like this', 'can you make a portfolio website'],
  [M]: ['do you run facebook ads', 'can you run ads for me', 'instagram ads', 'i need marketing', 'i want leads'],
  [G]: ['can you design a logo', 'do you make thumbnails', 'i need a poster', 'graphic design', 'can you do branding'],
  [A]: ['can you make ai images', 'do you make ai videos', 'ai photos'],
  [S]: ['do you do seo', 'can you improve my google ranking', 'i want to rank on google', 'website audit'],
  [C]: ['can you write scripts', 'social media content', 'do you make a posting plan'],
  [T]: ['can you build an app', 'can you automate my work', 'i need a web app'],
  'project:orbit': ['what is orbit audit', 'tell me about orbit', 'orbit audti', 'open orbit audit'], 'project:captionlelo': ['what is captionlelo', 'caption lelo', 'how many styles does captionlelo have'],
  'project:startup': ['startup lessons', 'show me the startup reels'], 'project:prompts': ['perfect ai prompts'], 'project:corporate': ['never be humble'], 'project:hair': ['hair loss', 'the truth about hair loss'],
  'person:Raj Shamani': ['who is raj shamani', 'is raj shamani your client', 'have you worked with raj shamani'],
  'tool:Figma': ['do you use figma'], 'tool:After Effects': ['do you know after effects'], 'tool:Premiere Pro': ['do you use premiere pro'], 'tool:Claude': ['what do you use claude for'], 'tool:ChatGPT': ['do you use chatgpt'],
  joke: ['tell me a joke', 'joke', 'make me laugh', 'ek joke sunao', 'say something funny'], theme: ['switch to light mode', 'dark theme', 'turn on dark mode', 'change the theme'], tour: ['give me a tour', 'show me around'], home: ['take me home', 'go outside'],
  'price+time': ['how much does it cost and how long does it take?'], 'place+price': ['Where are you based? How much is a website?'],
};
let bad = 0, n = 0;
const check = (name, ok, info) => { n++; if (!ok) { bad++; console.log('FAIL', name, info ?? ''); } };
// Everything the guide says aloud must exist in Hinglish, and must be readable by a voice that knows only Latin letters.
const hinglish = (name, a) => check(`Hinglish for ${name}`, /[\u0900-\u097F]/.test(a.say || '') && !/undefined|null|NaN/.test(a.say) && !/[\u0900-\u097F]/.test(latin(a.say)), a.say);
for (const [id, qs] of Object.entries(ONE)) for (const q of qs) { const a = createBrain().reply(q); hinglish(`"${q}"`, a); check(`"${q}"`, a.id === id, `wanted ${id}, got ${a.id} (${a.score?.toFixed(2)})`); }

// Every project, service and tool in content.js can be asked about by name.
for (const p of PROJECTS) check(p.title, createBrain().reply(`tell me about ${p.title}`).id === `project:${p.id}`, createBrain().reply(`tell me about ${p.title}`).id);
for (const s of SERVICES) check(s.id, createBrain().reply(s.id).id === `service:${s.id}`, createBrain().reply(s.id).id);
for (const t of TOOLS) check(t, [`tool:${t}`, `service:${t}`].includes(createBrain().reply(`do you use ${t}`).id), createBrain().reply(`do you use ${t}`).id);

// Conversations: each line is [question, what the answer must contain].
const talks = [
  [['tell me about orbit audit', '587'], ["what was nakul's role?", 'product design'], ['open it', 'Here is Orbit Audit'], ['next project', 'CaptionLelo']],
  [['startup lessons', 'Five short stories'], ['who is in it', 'Varun Jha'], ['tell me more', 'Clipping'.toLowerCase()], ['which tools were used', 'does not say']],
  [['i need a website', 'Website design'], ['how much is it', 'For Website design'], ['show me an example', 'Orbit Audit'], ['how long will it take', 'deadline']],
  // A general question after a project gets its general answer, not the project again.
  [['startup lessons', 'Five short stories'], ['How much does it cost?', 'price'], ['who made this website', '3D castle']],
  [['tell me a joke', ''], ['i want more customers', createBrain(() => 0).reply('i want more customers').text.slice(0, 12)]],
  [['tell me about orbit audit', '587'], ['it is lagging', createBrain().reply('it is lagging').text.slice(0, 12)]],
  [['do you run ads', 'Meta Ads'], ['show me an example', 'no Meta Ads example']],
  [['give me a tour', 'Room one'], ['next', 'Room two'], ['next room', 'Room three'], ['next', 'Room four'], ['next', 'Last room']],
  [['give me a tour', 'Room one'], ['stop', 'Tour over']],
];
for (const t of talks) { const b = createBrain(); for (const [q, want] of t) { const a = b.reply(q); hinglish(`talk "${q}"`, a); check(`talk "${q}"`, a.text.includes(want), a.text); } }

for (const e of [...TOPICS, ...FACTS]) if (e.id !== 'example') check(`${e.id} has as many Hinglish versions`, (Array.isArray(e.text) ? e.text : [0]).every((_, i) => spoken(e.id, {}, i)) && !(Array.isArray(e.text) && spoken(e.id, {}, e.text.length)));
check('every joke and tour stop has its Hinglish', JOKES_SAY.length === JOKES.length && TOUR_SAY.length === TOUR.length);
hinglish('hello', createBrain().hello());
check('Hindi in Latin letters', latin('नमस्ते! मैं आपको घुमा देता हूँ। समझ, सड़क, ज़रूर।') === 'namaste! main aapko ghuma deta hoon. samajh, sarak, zaroor.', latin('नमस्ते! मैं आपको घुमा देता हूँ। समझ, सड़क, ज़रूर।'));
check('lips close for Hindi p, b and m', ['काम', 'आप', 'सब'].every((w) => sounds(w).endsWith('M')) && sounds('भी') === 'MY', ['काम', 'आप', 'सब', 'भी'].map(sounds).join());

for (const x of createBrain().reply('which one do i need').actions) check(`the ${x.label} button explains the service`, createBrain().reply(x.ask).id.startsWith('service:'), createBrain().reply(x.ask).id);
const b = createBrain(), seen = new Set([b.reply('tell me a joke').text]);
for (let i = 1; i < JOKES.length; i++) seen.add(b.reply('another one').text);
check('no joke repeats until all are told', seen.size === JOKES.length, seen.size);
check('joke on a subject', /SEO/.test(createBrain().reply('tell me a joke about seo').text));
check('commands travel, questions do not', createBrain().reply('take me to the tools room').auto?.go === 'tools' && !createBrain().reply('which tools do you use').auto);
check('command opens a project', createBrain().reply('open orbit audit').auto?.work === 0);
check('unknown question can be sent to Nakul', decodeURIComponent(createBrain().reply('do fish sleep').actions[0].href).includes('do fish sleep'));
check('tour visits every room', TOUR.map((s) => s.go).join() === 'about,work,skills,tools,contact');
console.log(bad ? `${bad} of ${n} failed` : `All ${n} guide checks passed`);
process.exit(bad ? 1 : 0);
