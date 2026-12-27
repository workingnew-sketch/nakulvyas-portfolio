// Edit this file to change projects, services, tools and contact details.
export const CONTACT = {
  whatsapp: '917820826776', // country code + number, digits only
  phone: '+91 78208 26776',
  email: 'gotnakulvyas44@gmail.com',
};

export const PROJECTS = [
  { id: 'orbit', title: 'Orbit Audit', kind: 'Web app aur Windows software', wide: true,
    line: 'Website ka SEO, AEO aur GEO check karta hai aur batata hai ki pehle kya theek karna hai.',
    more: 'Orbit Audit asli pages kholta hai, 587 tak checks chalata hai aur har result ke saath saboot dikhata hai. PDF report par apni branding laga sakte hain. Web app, Windows edition aur product website, teeno banaye.',
    role: 'Product design, development, website', link: 'https://orbit.nakulvyas.in/', linkText: 'Orbit Audit kholo' },
  { id: 'captionlelo', title: 'CaptionLelo', kind: 'AI caption studio', wide: true,
    line: 'Reel daalo, har shabd ke animated captions frame ke saath sync hokar mil jaate hain.',
    more: 'Hinglish, Hindi, Marathi, Sanskrit aur English mein captions. 130 styles, speaker ke peeche text, aur bina watermark ke export. Sab kuch apne hi PC par chalta hai.',
    role: 'Product design, motion styles, development' },
  { id: 'panchbhasha', title: 'Panchbhasha', kind: 'Translation website', wide: true,
    line: 'English, Hindi, Sanskrit, Marathi aur Marwadi ke beech translation, ek hi page par.',
    more: 'Hinglish bhi samajhta hai. Wapas translation se aap dekh sakte hain ki matlab wahi raha ya badal gaya. Marwadi aur Sanskrit abhi beta mein hain.',
    role: 'Website design, development', link: './panchbhasha/', linkText: 'Panchbhasha kholo' },
  { id: 'startup', title: 'Startup lessons', kind: '5 reels, vlog story style', video: true,
    line: 'Lambe business podcast se paanch chhoti kahaniyan, polaroid aur haath ki likhai wale look mein.',
    more: 'Clip chunna, hook, captions, motion graphics aur reel covers. 4K vertical master.',
    role: 'Clipping, editing, cover design', source: 'Podcast mein: Raj Shamani aur Varun Jha' },
  { id: 'prompts', title: 'Perfect AI prompts', kind: '3 reels, cinematic trailer style', video: true,
    line: 'AI prompts ki baatcheet ko film trailer jaisa look aur italic captions diye.',
    more: 'Clip chunna, cinematic framing, word-by-word captions aur reel covers. 4K vertical master.',
    role: 'Clipping, editing, cover design', source: 'Podcast mein: Raj Shamani aur Vaibhav Sisinty' },
  { id: 'corporate', title: 'Never be humble', kind: '3 reels, documentary style', video: true,
    line: 'Corporate life par bold baatein, paper cut-out type aur documentary pacing ke saath.',
    more: 'Clip chunna, kinetic typography, captions aur reel covers. 4K vertical master.',
    role: 'Clipping, editing, cover design', source: 'Podcast mein: Raj Shamani aur Sandeep Das' },
  { id: 'hair', title: 'Hair loss ka sach', kind: '3 reels, minimal subtitle style', video: true,
    line: 'Expert ki baat saaf sunai de, isliye sirf saaf framing aur simple subtitles.',
    more: 'Clip chunna, reframing, minimal subtitles aur reel covers. 4K vertical master.',
    role: 'Clipping, editing, cover design', source: 'Podcast mein: Saloni Anand aur Prakhar Gupta' },
];

export const SERVICES = [
  { id: 'Reels aur video editing', pose: 'measure', color: 'lantern', line: 'Zaroori rakho, baaki kaato.', items: ['Reels, Shorts aur YouTube videos', 'Podcast se clips', 'Captions aur motion graphics'] },
  { id: 'Website design', pose: 'lookout', color: 'sky', line: 'Aisi site jo door se dikhe.', items: ['Portfolio aur business website', '3D aur scroll animation', 'Landing page aur digital card'] },
  { id: 'Meta Ads', pose: 'shout', color: 'vermilion', line: 'Sahi logon tak awaaz.', items: ['Facebook aur Instagram campaigns', 'Ad creatives aur copy', 'Testing aur report'] },
  { id: 'Graphic design', pose: 'tiny', color: 'paper', line: 'Itni si galti bhi dikh jaati hai.', items: ['Logo aur brand look', 'Thumbnails aur reel covers', 'Social media posts'] },
  { id: 'AI image aur video', pose: 'surprise', color: 'lantern', line: 'Yeh asli nahi hai? Sach mein?', items: ['AI product aur character images', 'AI video shots', 'Prompt se final edit tak'] },
  { id: 'SEO, AEO aur GEO', pose: 'steeple', color: 'sky', line: 'Google bhi mile, ChatGPT bhi.', items: ['Website audit', 'Kya pehle theek karna hai, uski list', 'Content aur page fixes'] },
  { id: 'Social media content', pose: 'three', color: 'vermilion', line: 'Hook, baat, call to action.', items: ['Content ideas aur scripts', 'Posting plan', 'Trend ke hisaab se edits'] },
  { id: 'Tools aur web apps', pose: 'cuff', color: 'paper', line: 'Roz ka kaam, button par.', items: ['Chhote business tools', 'AI wale web apps', 'Forms aur automation'] },
];

export const TOOLS = ['Premiere Pro', 'After Effects', 'Figma', 'Google Stitch', 'Canva', 'Meta Ads', 'ChatGPT', 'Gemini', 'Claude'];

// The picker in the tools room. `service` pre-fills the contact form.
export const GOALS = [
  { label: 'Ek reel', service: 'Reels aur video editing', tools: ['Premiere Pro', 'After Effects', 'ChatGPT'], how: 'ChatGPT se script, Premiere Pro mein cut, After Effects mein motion.' },
  { label: 'Ek website', service: 'Website design', tools: ['Google Stitch', 'Figma', 'Claude'], how: 'Stitch mein pehla idea, Figma mein design, Claude ke saath build.' },
  { label: 'Ek ad campaign', service: 'Meta Ads', tools: ['Meta Ads', 'Canva', 'ChatGPT'], how: 'ChatGPT se copy, Canva mein creative, Meta Ads par launch.' },
  { label: 'Brand ka look', service: 'Graphic design', tools: ['Figma', 'Canva', 'Gemini'], how: 'Gemini se concepts, Figma mein logo, Canva mein templates.' },
  { label: 'Ek AI video', service: 'AI image aur video', tools: ['Gemini', 'ChatGPT', 'Premiere Pro', 'After Effects'], how: 'Prompt se shots, Premiere Pro mein edit, After Effects mein finish.' },
];

// `say` is spoken aloud. It is in Devanagari so Hindi voices pronounce it correctly.
export const GUIDE = {
  hello: { pose: 'call-me', text: 'Main hoon Nakul ka guide. Kahan chalein? Bolo, likho ya chuno.', say: 'मैं हूँ नकुल का गाइड। कहाँ चलें? बोलो, लिखो या चुनो।' },
  kahani: { pose: 'who-me', text: 'Chalo, Nakul ki kahani sunate hain.', say: 'चलो, नकुल की कहानी सुनाते हैं।', go: 'kahani', words: ['kahani', 'about', 'kaun', 'parichay', 'story', 'कहानी', 'कौन', 'परिचय'] },
  price: { pose: 'steeple', text: 'Price kaam ke hisaab se tay hota hai. Details bhejo, Nakul WhatsApp par batayega.', say: 'प्राइस काम के हिसाब से तय होता है। डिटेल्स भेजो, नकुल व्हाट्सऐप पर बताएगा।', words: ['price', 'rate', 'paisa', 'paise', 'kitna', 'kitne', 'charge', 'budget', 'प्राइस', 'पैसा', 'पैसे', 'कितना', 'कितने', 'रेट'] },
  place: { pose: 'lookout', text: 'Nakul Jalna, Maharashtra se kaam karta hai.', say: 'नकुल जालना, महाराष्ट्र से काम करता है।', words: ['jalna', 'kahan', 'where', 'location', 'जालना', 'कहाँ', 'कहां'] },
  baat: { pose: 'call-me', text: 'Baat karni hai? Sabse upar wala kamra.', say: 'बात करनी है? सबसे ऊपर वाला कमरा।', go: 'baat', words: ['contact', 'book', 'hire', 'call', 'whatsapp', 'message', 'meeting', 'baat', 'email', 'number', 'कॉल', 'बात', 'मैसेज', 'मीटिंग', 'नंबर', 'व्हाट्सएप', 'व्हाट्सऐप', 'बुक'] },
  auzaar: { pose: 'cuff', text: 'Tools dekhne hain? Aa jao.', say: 'टूल्स देखने हैं? आ जाओ।', go: 'auzaar', words: ['tool', 'auzaar', 'software', 'app', 'टूल', 'औज़ार', 'औजार', 'सॉफ्टवेयर'] },
  hunar: { pose: 'measure', text: 'Yeh rahe aath hunar. Card palat kar dekho.', say: 'ये रहे आठ हुनर। कार्ड पलट कर देखो।', go: 'hunar', words: ['service', 'hunar', 'skill', 'reel', 'website', 'video', 'ads', 'logo', 'design', 'edit', 'seo', 'हुनर', 'सर्विस', 'रील', 'वेबसाइट', 'वीडियो', 'डिज़ाइन'] },
  kaam: { pose: 'lookout', text: 'Kaam wale hall mein chalte hain.', say: 'काम वाले हॉल में चलते हैं।', go: 'kaam', words: ['kaam', 'work', 'project', 'portfolio', 'काम', 'प्रोजेक्ट', 'पोर्टफोलियो'] },
  home: { pose: 'over-shoulder', text: 'Wapas qile ke bahar.', say: 'वापस किले के बाहर।', go: 'top', words: ['home', 'bahar', 'shuru', 'upar', 'बाहर', 'शुरू', 'ऊपर'] },
  joke: { pose: 'laugh', text: 'Render 99 percent par atka tha. Aaj bhi wahin hai.', say: 'रेंडर निन्यानवे परसेंट पर अटका था। आज भी वहीं है।', words: ['joke', 'hasao', 'mazak', 'जोक', 'मज़ाक', 'हंसाओ'] },
  thanks: { pose: 'thanks', text: 'Shukriya aapka!', say: 'शुक्रिया आपका!', words: ['thank', 'shukriya', 'dhanyavad', 'शुक्रिया', 'धन्यवाद', 'थैंक'] },
  greet: { pose: 'handshake', text: 'Namaste! Kaam dekhna hai ya baat karni hai?', say: 'नमस्ते! काम देखना है या बात करनी है?', words: ['hello', 'hi', 'hey', 'namaste', 'नमस्ते', 'हेलो', 'हैलो'] },
  lost: { pose: 'embarrassed', text: 'Yeh samajh nahi aaya. "Kaam dikhao" ya "website chahiye" bolo.', say: 'ये समझ नहीं आया। काम दिखाओ, या वेबसाइट चाहिए, बोलो।' },
  sleep: { pose: 'sleep', text: 'Koi hai? Main yahin hoon.', say: 'कोई है? मैं यहीं हूँ।' },
};
