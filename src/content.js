// Edit this file to change projects, services, tools and contact details.
export const CONTACT = {
  whatsapp: '917820826776', // country code + number, digits only
  phone: '+91 78208 26776',
  email: 'gotnakulvyas44@gmail.com',
};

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
  { id: 'Reels and video editing', pose: 'measure', color: 'lantern', line: 'Keep what matters, cut the rest.', items: ['Reels, Shorts, YouTube', 'Clips from podcasts', 'Captions, motion graphics'] },
  { id: 'Website design', pose: 'lookout', color: 'orange', line: 'A site people spot from far away.', items: ['Portfolio, business sites', '3D and scroll animation', 'Landing pages, cards'] },
  { id: 'Meta Ads', pose: 'shout', color: 'vermilion', line: 'Be heard by the right people.', items: ['Facebook and Instagram campaigns', 'Ad creatives and copy', 'Testing and reports'] },
  { id: 'Graphic design', pose: 'tiny', color: 'paper', line: 'I notice mistakes this small.', items: ['Logo and brand look', 'Thumbnails and reel covers', 'Social media posts'] },
  { id: 'AI images and video', pose: 'surprise', color: 'lantern', line: 'Wait, that one is not real?', items: ['AI product and character images', 'AI video shots', 'From prompt to final edit'] },
  { id: 'SEO, AEO and GEO', pose: 'steeple', color: 'orange', line: 'Get found on Google and ChatGPT.', items: ['Website audit', 'A list of what to fix first', 'Content and page fixes'] },
  { id: 'Social media content', pose: 'three', color: 'vermilion', line: 'Hook, story, call to action.', items: ['Content ideas and scripts', 'Posting plan', 'Edits that follow the trends'] },
  { id: 'Tools and web apps', pose: 'cuff', color: 'paper', line: 'Daily work, done by a button.', items: ['Small business tools', 'Web apps with AI', 'Forms and automation'] },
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

// The guide shows and speaks `text`. `words` are what it listens for, first match wins.
// It answers in English but still understands common Hindi words.
export const GUIDE = {
  hello: { pose: 'call-me', text: 'I am Nakul\'s guide. Where shall we go? Speak, type or pick one.' },
  price: { pose: 'steeple', text: 'The price depends on the work. Send the details and Nakul will reply on WhatsApp.', words: ['price', 'pricing', 'rate', 'rates', 'cost', 'much', 'charge', 'budget', 'fees', 'paisa', 'paise', 'kitna', 'kitne', 'पैसा', 'पैसे', 'कितना', 'कितने'] },
  place: { pose: 'lookout', text: 'Nakul works from Jalna, Maharashtra.', words: ['jalna', 'where', 'location', 'based', 'city', 'kahan', 'कहाँ', 'कहां'] },
  contact: { pose: 'call-me', text: 'Want to talk? It is the room at the very top.', go: 'contact', words: ['contact', 'book', 'booking', 'hire', 'call', 'talk', 'whatsapp', 'message', 'meeting', 'email', 'number', 'phone', 'baat', 'बात'] },
  tools: { pose: 'cuff', text: 'Want to see the tools? Come along.', go: 'tools', words: ['tool', 'tools', 'software', 'apps', 'auzaar', 'औज़ार'] },
  skills: { pose: 'measure', text: 'Here are the eight skills. Turn a card over.', go: 'skills', words: ['service', 'skill', 'reel', 'website', 'video', 'ads', 'logo', 'design', 'edit', 'seo', 'hunar', 'हुनर', 'रील', 'वेबसाइट'] },
  work: { pose: 'lookout', text: 'Let us go to the work hall.', go: 'work', words: ['work', 'project', 'portfolio', 'kaam', 'काम'] },
  about: { pose: 'who-me', text: 'Come, let me tell you about Nakul.', go: 'about', words: ['about', 'who', 'story', 'nakul', 'kahani', 'kaun', 'कहानी', 'कौन'] },
  home: { pose: 'lookout', text: 'Back outside the castle.', go: 'top', words: ['home', 'outside', 'start', 'back', 'castle', 'bahar', 'बाहर'] },
  joke: { pose: 'laugh', text: 'My render got stuck at 99 percent. It is still there today.', words: ['joke', 'funny', 'laugh', 'mazak', 'मज़ाक'] },
  thanks: { pose: 'thanks', text: 'Thank you!', words: ['thank', 'thanks', 'shukriya', 'शुक्रिया', 'धन्यवाद'] },
  greet: { pose: 'handshake', text: 'Hello! Do you want to see the work, or talk to Nakul?', words: ['hello', 'hi', 'hey', 'namaste', 'नमस्ते'] },
  lost: { pose: 'embarrassed', text: 'I did not get that. Try "show the work" or "I need a website".' },
  sleep: { pose: 'sleep', text: 'Anyone there? I am right here.' },
};
