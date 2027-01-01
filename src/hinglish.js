// What the guide says aloud, in Hinglish. The window shows the English text from answers.js.
// Hindi words are in Devanagari and English words in Latin letters, because Hindi voices read that best.
// Something new in content.js works without a line here: the guide then reads its English text.
import { GOALS, PROJECTS, SERVICES, TOOLS } from './content.js';

const list = (a, last = 'और') => (a.length < 2 ? a.join('') : `${a.slice(0, -1).join(', ')} ${last} ${a.at(-1)}`);
const reels = PROJECTS.filter((p) => p.video), builds = PROJECTS.filter((p) => !p.video);
const reelCount = reels.reduce((n, p) => n + parseInt(p.kind, 10), 0);
const ASK = 'आप सीधे Nakul से पूछ सकते हैं।';

// Projects: `text` is the answer about it, `role` finishes "in this project, Nakul's work was ...".
export const PROJECT_SAY = {
  orbit: { text: 'Orbit Audit आपकी website का SEO, AEO और GEO check करता है, फिर बताता है कि सबसे पहले क्या ठीक करना है। ये असली pages खोलता है, 587 तक checks चलाता है, और हर result का proof दिखाता है। PDF report पर आप अपनी branding लगा सकते हैं। Web app, Windows edition और product website, तीनों Nakul ने बनाए हैं।', role: 'product design, development और website' },
  captionlelo: { text: 'CaptionLelo में reel डालो, और हर word का animated caption मिल जाता है, वो भी frame के साथ sync में। Captions Hinglish, Hindi, Marathi, Sanskrit और English में बनते हैं। 130 styles हैं, speaker के पीछे text आता है, और export पर watermark नहीं लगता। सब कुछ आपके अपने PC पर चलता है।', role: 'product design, motion styles और development' },
  startup: { text: 'Startup lessons। एक लंबे business podcast से निकली पाँच छोटी कहानियाँ, polaroids और handwritten text के साथ। इसमें clip selection, hooks, captions, motion graphics और reel covers शामिल हैं। Final master 4K vertical में है।', role: 'clipping, editing और cover design' },
  prompts: { text: 'Perfect AI prompts। AI prompts पर एक बातचीत, जिसे film trailer की तरह cut किया गया है, italic captions के साथ। इसमें clip selection, cinematic framing, word by word captions और reel covers शामिल हैं। Final master 4K vertical में है।', role: 'clipping, editing और cover design' },
  corporate: { text: 'Never be humble। Corporate life पर बेबाक बातें, paper cut-out type और documentary वाली pacing के साथ। इसमें clip selection, kinetic typography, captions और reel covers शामिल हैं। Final master 4K vertical में है।', role: 'clipping, editing और cover design' },
  hair: { text: 'The truth about hair loss। साफ़ framing और simple subtitles, ताकि expert की बात आसानी से समझ आए। इसमें clip selection, reframing, minimal subtitles और reel covers शामिल हैं। Final master 4K vertical में है।', role: 'clipping, editing और cover design' },
};
// Services: `text` is the answer about it, `line` is its motto.
export const SERVICE_SAY = {
  'Reels and video editing': { text: 'हाँ, Nakul ये काम करते हैं। Reels, Shorts और YouTube videos, podcasts से clips, captions और motion graphics, सब इसमें आता है।', line: 'जो काम का है वो रखो, बाकी काट दो।' },
  'Website design': { text: 'हाँ, Nakul ये काम करते हैं। Portfolio और business websites, 3D और scroll animation, landing pages और digital cards, सब इसमें आता है।', line: 'ऐसी site, जो दूर से ही नज़र आ जाए।' },
  'Meta Ads': { text: 'हाँ, Nakul ये काम करते हैं। Facebook और Instagram campaigns, ad creatives और copy, testing और reports, सब इसमें आता है।', line: 'आपकी बात सही लोगों तक पहुँचे।' },
  'Graphic design': { text: 'हाँ, Nakul ये काम करते हैं। Logo और brand look, thumbnails, reel covers और social media posts, सब इसमें आता है।', line: 'इतनी छोटी गलती भी नज़र में आ जाती है।' },
  'AI images and video': { text: 'हाँ, Nakul ये काम करते हैं। AI से product और character images, AI video shots, और prompt से लेकर final edit तक, सब इसमें आता है।', line: 'रुको, ये असली नहीं है?' },
  'SEO, AEO and GEO': { text: 'हाँ, Nakul ये काम करते हैं। Website audit, पहले क्या ठीक करना है उसकी list, और content और page fixes, सब इसमें आता है।', line: 'Google और ChatGPT, दोनों पर दिखो।' },
  'Social media content': { text: 'हाँ, Nakul ये काम करते हैं। Content ideas और scripts, posting plan, और trend के हिसाब से edits, सब इसमें आता है।', line: 'पहले hook, फिर story, फिर call to action।' },
  'Tools and web apps': { text: 'हाँ, Nakul ये काम करते हैं। छोटे business के लिए tools, AI वाले web apps, forms और automation, सब इसमें आता है।', line: 'रोज़ का काम, बस एक button से।' },
};
const TOOL_SAY = {
  'Premiere Pro': 'video काटने और edit करने', 'After Effects': 'motion graphics और final finish देने', Figma: 'website design और logo बनाने', 'Google Stitch': 'website के पहले ideas निकालने',
  Canva: 'ad creatives और templates बनाने', ChatGPT: 'scripts और ad copy लिखने', Gemini: 'concepts और AI shots बनाने', Claude: 'websites बनाने',
};
const GOAL_SAY = {
  'A reel': 'Reel ऐसे बनती है। ChatGPT से script, Premiere Pro में cut, और After Effects में motion।',
  'A website': 'Website ऐसे बनती है। पहला idea Stitch में, design Figma में, और build Claude के साथ।',
  'An ad campaign': 'Ad campaign ऐसे बनता है। ChatGPT से copy, Canva में creatives, और launch Meta Ads पर।',
  'A brand look': 'Brand look ऐसे बनता है। Gemini से concepts, Figma में logo, और Canva में templates।',
  'An AI video': 'AI video ऐसे बनता है। Prompts से shots, Premiere Pro में edit, और finish After Effects में।',
};

// Answers by id. Where answers.js has several versions of an answer, this has the same number in the same order.
const SAY = {
  about: 'Nakul Vyas एक video editor, web developer, designer और digital marketer हैं, Jalna, Maharashtra से। दो साल का काम, और नए trends और tools जल्दी सीखने की आदत।',
  experience: 'Videos, websites, design और ads पर दो साल का काम है। सबसे अच्छा proof Work room में है।',
  place: 'Nakul Jalna, Maharashtra से काम करते हैं।',
  remote: 'Site पर शहर या देश की कोई limit नहीं लिखी है। Form में call या meeting माँग सकते हैं। बस बता दीजिए कि आप कहाँ से हैं, Nakul उसी हिसाब से जवाब देंगे।',
  why: 'तीन वजह हैं। Video, web, design और ads, सब एक ही इंसान संभालता है। नए trends और tools जल्दी सीखकर काम में लिए जाते हैं। और फ़ैसला लेने से पहले आप पूरा किया हुआ काम यहीं देख सकते हैं।',
  personal: 'ये बात इस site पर नहीं है, और मैं अंदाज़ा नहीं लगाऊँगा। मैं बस काम की बात करता हूँ।',
  social: 'Social profiles यहाँ नहीं दिए हैं। WhatsApp, phone और email मिल जाएँगे।',
  resume: 'इस site पर resume या certificate नहीं है। सबसे करीब की चीज़ Work room है। File चाहिए, तो सीधे Nakul से माँग लीजिए।',
  reviews: 'इस site पर अभी client के नाम या reviews नहीं हैं। पूरे किए हुए projects देखकर आप खुद तय कर सकते हैं।',
  spoken: 'Site English में लिखी है, लेकिन मैं Hinglish में बोलता हूँ, और आम Hindi शब्द भी समझता हूँ। Call पर कौन सी भाषा ठीक रहेगी, ये अपने message में पूछ लीजिए।',
  price: ({ service }) => `Price यहाँ नहीं लिखे हैं, क्योंकि वो काम पर depend करते हैं। ${service ? `${service.id} के लिए ` : ''}Nakul को बताइए कि क्या चाहिए, कितना चाहिए और कब तक चाहिए। Price WhatsApp पर मिल जाएगा।`,
  time: ({ service }) => `Delivery time यहाँ नहीं लिखा है, और मैं अपने मन से नहीं बताऊँगा। ${service ? `${service.id} के लिए ` : ''}Message में अपनी deadline लिख दीजिए, Nakul बता देंगे कि हो पाएगा या नहीं।`,
  terms: 'Payment, revisions और contract के बारे में इस site पर नहीं लिखा है। काम शुरू होने से पहले ये Nakul से तय कर लीजिए।',
  start: 'तीन steps हैं। Contact room में form भरिए। WhatsApp खुलेगा, आपकी details पहले से लिखी होंगी। वहाँ Send दबाइए, और बात शुरू।',
  contact: 'WhatsApp या call कीजिए, या email लिखिए। Number और email screen पर हैं। Contact room का form आपकी typing भी बचा देता है।',
  meeting: 'हाँ, बिल्कुल। Form में Meeting, Call और Booking, तीनों हैं। आपको जो दिन और समय ठीक लगे, वो भी उसमें लिख सकते हैं।',
  hire: 'आप Nakul को hire कर सकते हैं। Contact form में Hire चुनिए, और बताइए कि एक project है या लंबा काम। खाली dates यहाँ नहीं दिखतीं, तो वो पूछ लीजिए।',
  form: 'ये site कुछ भी save नहीं करती। Form आपकी details को WhatsApp message में लिख देता है, और Send सिर्फ़ आप दबा सकते हैं। Send नहीं दबाया, तो Nakul तक कुछ नहीं पहुँचेगा।',
  services: `${SERVICES.length} services हैं। ${list(SERVICES.map((s) => s.id.replaceAll(' and ', ' और ')))}।`,
  choose: 'ये इस पर है कि कमी कहाँ है। अभी कोई आपको जानता नहीं, तो Meta Ads और reels। लोग ढूँढते हैं पर आप मिलते नहीं, तो SEO। मिल जाते हैं पर page पर भरोसा नहीं होता, तो नई website या brand look। इनमें से आपकी बात कौन सी है?',
  work: `यहाँ ${PROJECTS.length} projects हैं। Products हैं ${list(builds.map((p) => p.title))}। और reel sets हैं ${list(reels.map((p) => p.title))}।`,
  quality: 'इस site के reel sets 4K vertical master में finish हुए हैं। दूसरा size या format चाहिए, तो form में लिख दीजिए।',
  mobile: 'इस site का phone के लिए अलग layout है, तो अभी अपने phone पर देख लीजिए। अपनी site के लिए message में लिख दीजिए कि कौन से devices ज़रूरी हैं।',
  notlisted: 'ये यहाँ की services list में नहीं है, तो मैं वादा नहीं कर सकता। हाँ या ना, Nakul बता देंगे।',
  team: 'इस site पर एक ही इंसान है, Nakul, जो video, web, design और ads करते हैं। Team का ज़िक्र नहीं है।',
  hours: 'काम के घंटे और reply का समय यहाँ नहीं लिखा है। WhatsApp message कभी भी छोड़ सकते हैं, साथ में अपना दिन और समय भी लिख दीजिए।',
  reelcount: `${reels.length} sets में कुल ${reelCount} reels हैं। ${list(reels.map((p) => `${p.title} में ${parseInt(p.kind, 10)}`))}। हर set से एक preview यहाँ चलता है।`,
  best: 'मेरी पसंद पूछो, तो software में Orbit Audit, क्योंकि उसे आप सच में खोलकर देख सकते हैं। Video में Startup lessons, क्योंकि वो सबसे बड़ा reel set है।',
  tools: `${TOOLS.length} tools हैं। ${list(TOOLS)}। Tools room में चुनिए कि क्या बनवाना है, और सही tools जल उठेंगे।`,
  othertools: `ये tools की list में नहीं है। List में हैं ${list(TOOLS)}। इसके आगे की बात Nakul बता सकते हैं।`,
  footage: 'Podcast की असली footage उसके creators की है। Nakul का हिस्सा है clip चुनना, edit, captions और cover।',
  website: 'आप एक real-time 3D castle के अंदर हैं, जो Three.js से code में बना है। ये video नहीं है। पाँच rooms हैं, portfolio के हर हिस्से के लिए एक। इसका mood Demon Slayer के Infinity Castle से आया है।',
  rooms: 'चलने के लिए scroll कीजिए, या castle के दरवाज़े पर click कीजिए। Menu सीधे room में ले जाता है। About, Work, Skills, Tools या Contact। मैं भी ले जा सकता हूँ।',
  aimade: 'Site पर इसके बारे में नहीं लिखा है। Tools की list में websites बनाने के लिए Claude है, और concepts और AI shots के लिए Gemini। बाकी Nakul बता सकते हैं।',
  photo: 'Anime वाला figure Nakul का drawn version है। असली photo देखनी है, तो About room में जाइए और frame पलटने तक scroll करते रहिए।',
  font: 'बड़े अक्षर Dela Gothic One में हैं, और पढ़ने वाला text Anek Latin में।',
  colours: 'काला रंग Demon Slayer के Infinity Castle से आया है। रोशनी पसंद है, तो light theme भी है।',
  demonslayer: 'Demon Slayer एक Japanese anime है। उसका Infinity Castle कमरों और lanterns की एक इमारत है, जो कभी ख़त्म नहीं होती। इस castle का mood वहीं से है।',
  home: 'वापस बाहर आ गए, जहाँ से पूरा castle दिखता है।',
  slow: 'इसके लिए sorry। बाकी भारी tabs बंद करके page reload कीजिए। धीमे device पर castle अपनी quality खुद कम कर लेता है। और device में reduced motion चालू करेंगे, तो सब कुछ एक सादे page की तरह पढ़ सकते हैं।',
  mic: 'Speak दबाइए और microphone को allow कीजिए। आपके browser में speech service नहीं है, तो type कर दीजिए। और मुझे चुप कराना हो, तो ऊपर Voice का switch बंद कर दीजिए।',
  sound: 'Castle में कोई आवाज़ नहीं है। Reels चलाने पर sound आता है, और Voice का switch चालू हो, तो मैं बोलता हूँ।',
  guide: 'मैं इस castle का guide हूँ। एक छोटा सा program, इंसान नहीं, और cloud वाला chatbot भी नहीं। मैं इस site पर जो है, उसी से जवाब देता हूँ, और आपके type किए सवाल browser से बाहर नहीं जाते।',
  help: 'Nakul, कोई project, कोई service, tools, price, या शुरू कैसे करें, कुछ भी पूछिए। "Show me" या "take me to" बोलिए, मैं वहाँ ले चलूँगा। और हाँ, थोड़े jokes भी आते हैं।',
  'define:seo': 'SEO यानी search engine optimisation। मतलब, page को Google पर ऊपर दिखाने में मदद करना।',
  'define:aeo': 'AEO यानी answer engine optimisation। मतलब, page ऐसे लिखना कि search tools उसमें से सीधा जवाब उठा सकें।',
  'define:geo': 'GEO यानी generative engine optimisation। मतलब, ChatGPT जैसे AI tools को आपकी site ढूँढने और उसका नाम लेने में मदद करना।',
  'define:metaads': 'Meta Ads यानी Facebook और Instagram पर paid ads। किसे दिखाना है और कितना खर्च करना है, ये आप तय करते हैं।',
  'define:motion': 'Motion graphics यानी video में चलते हुए text, shapes और icons, जो बात को समझाते हैं या उस पर ज़ोर देते हैं।',
  'define:kinetic': 'Kinetic typography यानी ऐसा animated text, जो बोली जा रही बात के साथ-साथ चलता है।',
  'define:hook': 'Hook यानी reel के पहले एक-दो second। वो line या picture, जो scroll करते हुए इंसान को रोक ले।',
  'define:cta': 'Call to action यानी वो line, जो बताती है कि अब क्या करना है। जैसे "Message us" या "Book now"।',
  'define:landing': 'Landing page यानी एक ही page, एक ही काम के लिए। जैसे call या sale लाना। Ads अक्सर इसी पर भेजते हैं।',
  'define:reframing': 'Reframing यानी चौड़े video को vertical बनाना, और बोलने वाले को frame में रखना।',
  'define:watermark': 'Watermark यानी वो logo, जो कुछ free apps आपके video पर चिपका देते हैं।',
  'define:digitalcard': 'Digital card यानी visiting card, एक छोटे web page की तरह। Link या QR code से share होता है।',
  greet: ['Hello! काम देखना है, या कुछ पूछना है?', 'Hi! Castle में आपका स्वागत है। क्या ढूँढ रहे हैं?', 'नमस्ते! Nakul के काम के बारे में कुछ भी पूछिए।'],
  howareyou: ['बढ़िया। Lanterns जल रहे हैं, और अभी तक कोई छत से नहीं गिरा। बताइए, क्या दिखाऊँ?', 'एकदम मस्त। Castle में रहता हूँ। बताइए, क्या दिखाऊँ?'],
  thanks: ['अरे, कोई बात नहीं।', 'कभी भी आइए। दरवाज़ा खुला है।'],
  praise: ['शुक्रिया! Nakul को सुनकर अच्छा लगेगा, तो उन्हें ज़रूर बताइए।', 'अच्छा लगा सुनकर। अगले room में और भी है।'],
  insult: 'ठीक है, मान लिया। क्या गलत है, Nakul को बता दीजिए, ठीक हो सकता है। या मुझे एक मौका और दीजिए।',
  bye: 'Bye! Contact details चाहिए हों, तो castle में सबसे ऊपर हैं।',
  yes: 'ठीक है। इनमें से एक चुनिए, या अपना सवाल type कीजिए।',
  offtopic: 'ये मेरे castle की दीवारों के बाहर की बात है। मुझे बस ये portfolio आता है, और थोड़े jokes।',
};
for (const g of GOALS) SAY[`how:${g.label}`] = GOAL_SAY[g.label];
for (const p of PROJECTS) SAY[`project:${p.id}`] = PROJECT_SAY[p.id]?.text;
for (const s of SERVICES) SAY[`service:${s.id}`] = SERVICE_SAY[s.id]?.text;
for (const t of TOOLS) if (TOOL_SAY[t]) SAY[`tool:${t}`] = `हाँ, ${t} भी tools में है। Nakul इसे ${TOOL_SAY[t]} के लिए use करते हैं।`;
const person = (name) => { const ps = PROJECTS.filter((p) => p.source?.includes(name)); return `${name} उस podcast में हैं, जिससे ${list(ps.map((p) => p.title))} की reels काटी गई हैं। Footage podcast creators की है। ये site उन्हें client नहीं बताती।`; };

// The Hinglish for an answer, or undefined. `i` is which version of the answer was picked.
export function spoken(id, ctx = {}, i = 0) {
  if (id.startsWith('person:')) return person(id.slice(7));
  const s = SAY[id];
  return Array.isArray(s) ? s[i] : typeof s === 'function' ? s(ctx) : s;
}
export const exampleSay = (service, titles) => (titles.length ? `${service ? `${service.id} के लिए` : 'शुरुआत के लिए'} ${list(titles)} देखिए।` : `इस site पर अभी ${service.id} का example नहीं है। Nakul से माँग सकते हैं।`);

// Same order as JOKES and TOUR in answers.js.
export const JOKES_SAY = [
  'मेरा render 99 percent पर अटक गया था। आज तक वहीं है।',
  'File का नाम है final, final, v7, real। और वो भी final नहीं थी।',
  'एक editor ने podcast के सारे pause काट दिए। अब उसमें कोई साँस ही नहीं लेता।',
  'Video editors कभी रास्ता क्यों नहीं भूलते? क्योंकि वो हमेशा timeline पर चलते हैं।',
  'Client बोला, logo थोड़ा बड़ा करो। अब वो Pune से भी दिखता है।',
  'एक bulb बदलने के लिए कितने designers चाहिए? पहले ये बताओ, bulb ही होना ज़रूरी है क्या?',
  'Developers को dark mode क्यों पसंद है? क्योंकि light में bugs आते हैं।',
  'JavaScript developer उदास क्यों था? क्योंकि उसे Node नहीं आता था, तो वो खुद को Express नहीं कर पाया।',
  'दुनिया में 10 तरह के लोग होते हैं। एक जिन्हें binary समझ आता है, और दूसरे जिन्हें नहीं।',
  'एक SEO expert bar में गया। Bar, bars, pub, best bar near me, open now।',
  'Ad में लिखा था, sale का आख़िरी दिन। वो आख़िरी दिन Diwali से चल रहा है।',
  'मैंने AI से handshake की photo माँगी। पैसा वसूल हो गया, ग्यारह उँगलियाँ मिलीं।',
  'मैं पाँच rooms वाले castle में रहता हूँ, और kitchen एक भी नहीं। Guide से किसी ने पूछा ही नहीं।',
  'Client बोला, बस छोटा सा change है। अब उस छोटे से change का अपना अलग folder है।',
];
export const TOUR_SAY = [
  'पहला room, About। Scroll करते रहिए, picture anime वाले Nakul से असली Nakul में बदल जाएगी।',
  `दूसरा room, Work। Hall के दोनों तरफ़ ${PROJECTS.length} frames हैं। Scroll करके उनके पास से गुज़रिए।`,
  'तीसरा room, Skills। आठ cards हैं। किसी को भी दबाइए, वो पलट जाएगा।',
  'चौथा room, Tools। चुनिए कि क्या बनवाना है, और उसके tools जल उठेंगे।',
  'आख़िरी room, Contact। Form भरिए, और WhatsApp आपके तैयार message के साथ खुल जाएगा।',
];
export const HELLO_SAY = 'नमस्ते! मैं Nakul का guide हूँ। काम के बारे में कुछ भी पूछिए, या चलिए, मैं आपको घुमा देता हूँ।';
export const LOST_SAY = `इसका जवाब इस site पर मेरे पास नहीं है। ${ASK} या इनमें से कुछ देखिए।`;

// ---- For devices without a Hindi voice, and for the lips: Devanagari to Latin letters ----
const VOWEL = { अ: 'a', आ: 'aa', इ: 'i', ई: 'ee', उ: 'u', ऊ: 'oo', ए: 'e', ऐ: 'ai', ओ: 'o', औ: 'au', ऑ: 'o', ऋ: 'ri' };
const SIGN = { 'ा': 'aa', 'ि': 'i', 'ी': 'ee', 'ु': 'u', 'ू': 'oo', 'े': 'e', 'ै': 'ai', 'ो': 'o', 'ौ': 'au', 'ॉ': 'o', 'ृ': 'ri' };
const CONSONANT = { क: 'k', ख: 'kh', ग: 'g', घ: 'gh', ङ: 'n', च: 'ch', छ: 'chh', ज: 'j', झ: 'jh', ञ: 'n', ट: 't', ठ: 'th', ड: 'd', ढ: 'dh', ण: 'n', त: 't', थ: 'th', द: 'd', ध: 'dh', न: 'n', प: 'p', फ: 'ph', ब: 'b', भ: 'bh', म: 'm', य: 'y', र: 'r', ल: 'l', व: 'v', श: 'sh', ष: 'sh', स: 's', ह: 'h' };
const DOTTED = { ज: 'z', फ: 'f', ड: 'r', ढ: 'rh' };
// Words whose usual Latin spelling is not letter by letter.
const USUAL = { है: 'hai', हैं: 'hain', मैं: 'main', में: 'mein', नहीं: 'nahi', और: 'aur', ये: 'yeh', वो: 'woh', क्या: 'kya', हूँ: 'hoon', कि: 'ki', पर: 'par' };

// One Devanagari word as [letters, isVowel] pairs. The "a" that Hindi does not say at the end, or before the last syllable, is left out.
export function syllables(word) {
  const c = [...word.normalize('NFD')], out = [];
  for (let i = 0; i < c.length; i++) {
    if (VOWEL[c[i]]) out.push([(/[एई]/.test(c[i]) && out.at(-1)?.[1] ? 'y' : '') + VOWEL[c[i]], true]); // liye, gayi
    else if (SIGN[c[i]]) out.push([SIGN[c[i]], true]);
    else if (c[i] === 'ं' || c[i] === 'ँ') out.push(['n', false]);
    else if (CONSONANT[c[i]]) {
      const dot = c[i + 1] === '़';
      out.push([(dot && DOTTED[c[i]]) || CONSONANT[c[i]], false]);
      if (dot) i++;
      if (c[i + 1] === '्') i++;
      else if (!SIGN[c[i + 1]]) out.push(['a', true, true]); // not written, so it may be silent
    }
  }
  const silent = (k) => out[k]?.[2] && out.slice(0, k).some((x) => x[1]);
  if (silent(out.length - 1)) out.pop();
  for (let k = out.length - 3; k > 1; k--) if (silent(k) && out[k + 1] && !out[k + 1][1] && out[k + 2]?.[1] && !out[k - 1][1] && out[k - 2][1]) { out.splice(k, 1); k--; }
  return out;
}
export const latin = (text) => text.replace(/[\u0900-\u0963\u0970-\u097F]+/g, (w) => USUAL[w.normalize('NFC')] || syllables(w).map((s) => s[0]).join('').replace(/(?<=.)aa$/, 'a').replace(/(?<=..)ee$/, 'i')).replace(/।/g, '.');
