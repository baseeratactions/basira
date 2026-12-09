// بصيرة: توليد صفحتي «أعمالنا» (عربي وإنجليزي) من مصدر واحد حتى يبقى المحتوى متطابقاً في اللغتين.
//   node scripts/our-work.mjs                 يكتب our-work.html و en/our-work.html في جذر المستودع (روابط github.io)
//   node scripts/our-work.mjs --live <مجلد>   يكتب الصفحتين في مجلد حزمة baseeratactions.com (روابط النطاق، بلا sv.js،
//                                             وزر «اطلب خدمة» إلى classic.html الذي فيه النموذج في الموقع الحي)
// القاعدة الثابتة: وصف نوع العمل فقط. لا اسم عميل، ولا شعار، ولا منيو، ولا رقم يخص أحداً، ولا أي سعر.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const REPO = path.resolve(HERE, '..');
const liveIdx = process.argv.indexOf('--live');
const LIVE = liveIdx > -1;
const OUT = LIVE ? path.resolve(process.argv[liveIdx + 1] || '.') : REPO;
const BASE = LIVE ? 'https://baseeratactions.com/' : 'https://baseeratactions.github.io/basira/';
const WA = '97472232609';
const V = 'v=20261204a';

// عناصر مشتركة تُؤخذ من صفحة المعايير في المستودع كي تبقى الصفحة الجديدة على نمط بقية الصفحات
const tplAr = fs.readFileSync(path.join(REPO, 'standards.html'), 'utf8');
const tplEn = fs.readFileSync(path.join(REPO, 'en/standards.html'), 'utf8');
const pick = (t, re, what) => { const m = t.match(re); if (!m) throw new Error('لم أجد ' + what + ' في قالب المعايير'); return m[0]; };
const CSP0 = pick(tplAr, /<meta http-equiv="Content-Security-Policy"[^>]*>/, 'سياسة الأمان');
// في الموقع الحي لا يوجد sv.js فلا حاجة لمضيف الـ Worker في connect-src
const CSP = LIVE ? CSP0.replace(' https://sijil.baseeratactions.workers.dev', '') : CSP0;
const ICON = pick(tplAr, /<link rel="icon"[^>]*>/, 'الأيقونة');
const BASMALA = pick(tplAr, /<div class="basmala"[\s\S]*?<\/div>/, 'البسملة');
const ver = (t, name) => { const m = t.match(new RegExp('assets/' + name + '\\?(v=[0-9A-Za-z]+)')); return m ? m[1] : 'v=1'; };
const VER = { style: ver(tplAr, 'style\\.css'), theme: ver(tplAr, 'theme\\.js'), lang: ver(tplAr, 'lang\\.js'), who: ver(tplAr, 'who\\.js'),
  config: ver(tplAr, 'config\\.js'), sitetext: ver(tplAr, 'sitetext\\.js'), track: ver(tplAr, 'track\\.js') };
// في الموقع الحي يأتي رابط البريد بعد واتساب (قبل فيسبوك)؛ نطابق ترتيبه كي لا يتغير الشريط بين الصفحات
const liveFoot = (f) => {
  const m = f.match(/<a href="mailto:[^>]*>[^<]*<\/a>/); const fb = '<a href="https://www.facebook.com';
  if (!m || f.split(fb).length !== 2) throw new Error('شكل التذييل غير متوقع');
  return f.replace(m[0], '').replace(fb, m[0] + fb);
};
const FOOT_AR0 = pick(tplAr, /<footer>[\s\S]*?<\/footer>/, 'تذييل عربي');
const FOOT_EN0 = pick(tplEn, /<footer>[\s\S]*?<\/footer>/, 'تذييل إنجليزي');
const FOOT_AR = LIVE ? liveFoot(FOOT_AR0) : FOOT_AR0, FOOT_EN = LIVE ? liveFoot(FOOT_EN0) : FOOT_EN0;
const BRAND = (t) => pick(t, /<a class="brand"[\s\S]*?<\/a>/, 'الشعار');
const BRAND_AR = BRAND(tplAr), BRAND_EN = BRAND(tplEn);

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const jsonld = (o) => JSON.stringify(o);

/* ───────── أيقونات الأعمال (مرسومة خصيصاً لهذا القسم) ───────── */
const ICO = {
  reg: '<rect x="5" y="4" width="14" height="17" rx="2.4"/><path d="M9 4V3h6v1"/><path d="M8.6 12.6l2.2 2.2 4.4-4.8"/><path d="M8.5 18h7"/>',
  file: '<rect x="3.5" y="4.5" width="17" height="15" rx="2.4"/><path d="M3.5 9.5h17M3.5 14.5h17M9.5 4.5v15"/>',
  bi: '<rect x="3.5" y="5" width="11" height="11" rx="2.4"/><rect x="9.5" y="9" width="11" height="11" rx="2.4"/><text x="9" y="13.4" font-size="7.4" text-anchor="middle" fill="currentColor" stroke="none" font-family="Tajawal,sans-serif" font-weight="700">ع</text><text x="15" y="17.6" font-size="7.2" text-anchor="middle" fill="currentColor" stroke="none" font-family="Readex Pro,sans-serif" font-weight="700">A</text>',
  docs: '<path d="M6 3.5h8.5L19 8v12.5H6z"/><path d="M14.5 3.5V8H19"/><path d="M8.8 12.2h7M8.8 14.8h4"/><path d="M9 18.6c1.2-1.8 2-1.8 2.6 0s1.6 1.2 3-.6"/>',
  cr: '<rect x="3.5" y="4.5" width="17" height="12.5" rx="2.4"/><path d="M7.5 9h9M7.5 12.2h4.5"/><circle cx="16.4" cy="16.8" r="3"/><path d="M15 19.4l-.8 2.1 2.2-.9 2.2.9-.8-2.1"/>',
  mgmt: '<rect x="3.5" y="5.5" width="17" height="15" rx="2.4"/><path d="M3.5 10h17M8 3.5v4M16 3.5v4"/><path d="M8.6 15l2.2 2.2 4.6-4.8"/>',
  part: '<circle cx="9" cy="12" r="5.5"/><circle cx="15" cy="12" r="5.5"/>',
  acc: '<circle cx="12" cy="12" r="8.5"/><path d="M8.2 12.2l2.7 2.7 5-5.4"/>',
  lock: '<rect x="5" y="10.5" width="14" height="10" rx="2.4"/><path d="M8.2 10.5V8a3.8 3.8 0 0 1 7.6 0v2.5"/><path d="M12 14.6v2.2"/>',
  eye: '<path d="M2.8 12S6.2 5.8 12 5.8 21.2 12 21.2 12 17.8 18.2 12 18.2 2.8 12 2.8 12z"/><circle cx="12" cy="12" r="2.8"/>',
  frame: '<rect x="4" y="4" width="16" height="16" rx="3"/><path d="M4 15l4.5-4.5 3.5 3.5 3-3 5 5"/>',
};
const svg = (k, extra = '') => `<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"${extra}>${ICO[k]}</svg>`;

/* ───────── الرسم الرئيسي: قائمة منيو، ملف أصناف، وعقد، تجمعها عين بصيرة وختم إنجاز (رسم تجريدي بلا أي بيانات) ───────── */
const menuRows = [[56, 44], [40, 58], [64, 36], [48, 52], [58, 42]].map(([a, b], i) => {
  const y = 198 + i * 28;
  return `<line class="ow-ln" x1="66" y1="${y}" x2="${66 + a}" y2="${y}"/><line class="ow-ln" x1="66" y1="${y + 9}" x2="${66 + a * 0.62}" y2="${y + 9}" style="stroke-width:2.2;opacity:.24"/>` +
    `<line class="ow-ln" x1="228" y1="${y}" x2="${228 - b}" y2="${y}"/><line class="ow-ln" x1="228" y1="${y + 9}" x2="${228 - b * 0.62}" y2="${y + 9}" style="stroke-width:2.2;opacity:.24"/>`;
}).join('');
const sheetRows = [0, 1, 2, 3, 4].map((i) => {
  const y = 176 + i * 31;
  const w1 = [34, 44, 30, 40, 36][i], w2 = [52, 40, 56, 44, 48][i];
  return `<line class="ow-gl" x1="162" y1="${y + 12}" x2="363" y2="${y + 12}"/>` +
    `<line class="ow-ln" x1="173" y1="${y}" x2="${173 + w1}" y2="${y}"/><line class="ow-ln" x1="235" y1="${y}" x2="${235 + w2}" y2="${y}"/>` +
    `<line class="ow-ln" x1="303" y1="${y}" x2="${303 + 22}" y2="${y}"/><path class="ow-gd" d="M342 ${y} l4.4 4.4 l9 -10"/>`;
}).join('');
const contractLines = [100, 120, 112, 120, 84].map((w, i) => `<line class="ow-ln" x1="${440 - 0}" y1="${196 + i * 17}" x2="${440 - w}" y2="${196 + i * 17}"/>`).join('');
const ART = `<svg viewBox="0 0 520 440" role="presentation" aria-hidden="true" focusable="false">
  <circle class="ow-tint" cx="262" cy="224" r="198"/>
  <g class="ow-eye"><circle cx="262" cy="224" r="172"/><path d="M60 224 Q262 60 464 224 Q262 388 60 224Z"/></g>
  <g transform="rotate(-8 147 236)">
    <rect class="ow-shadow" x="54" y="122" width="190" height="250" rx="16"/>
    <rect class="ow-sheet" x="52" y="110" width="190" height="250" rx="16"/>
    <circle class="ow-em" cx="147" cy="142" r="13"/><circle cx="147" cy="142" r="5" fill="var(--surface)"/>
    <line class="ow-ln g" x1="117" y1="170" x2="177" y2="170"/>
    ${menuRows}
    <rect class="ow-em" x="62" y="334" width="34" height="16" rx="8"/><text x="79" y="346" font-size="10" text-anchor="middle" fill="#fff" font-family="Readex Pro,sans-serif" font-weight="700">EN</text>
    <rect class="ow-em" x="198" y="334" width="34" height="16" rx="8"/><text x="215" y="347" font-size="11" text-anchor="middle" fill="#fff" font-family="Tajawal,sans-serif" font-weight="700">ع</text>
  </g>
  <g transform="rotate(9 380 240)">
    <rect class="ow-shadow" x="292" y="132" width="180" height="240" rx="16"/>
    <rect class="ow-sheet" x="290" y="120" width="180" height="240" rx="16"/>
    <line class="ow-ink" x1="440" y1="150" x2="362" y2="150"/>
    ${contractLines}
    <path class="ow-gd" d="M318 318 q10 -30 20 -6 t18 -8 q10 -16 14 6 t24 -10"/>
    <line class="ow-ln" x1="312" y1="332" x2="372" y2="332"/><line class="ow-ln" x1="392" y1="332" x2="448" y2="332" style="opacity:.2"/>
  </g>
  <g transform="rotate(2 262 222)">
    <rect class="ow-shadow" x="162" y="110" width="205" height="250" rx="16"/>
    <rect class="ow-sheet" x="160" y="98" width="205" height="250" rx="16"/>
    <path class="ow-em" d="M176 98h173a16 16 0 0 1 16 16v18H160v-18a16 16 0 0 1 16-16z"/>
    <line class="ow-wl" x1="176" y1="116" x2="236" y2="116"/><line class="ow-wl" x1="349" y1="116" x2="318" y2="116" style="opacity:.6"/>
    <rect class="ow-bar" x="160" y="140" width="205" height="22"/>
    <line class="ow-ln g" x1="173" y1="151" x2="205" y2="151"/><line class="ow-ln g" x1="235" y1="151" x2="268" y2="151"/><line class="ow-ln g" x1="303" y1="151" x2="322" y2="151"/>
    <line class="ow-gl" x1="226" y1="140" x2="226" y2="348"/><line class="ow-gl" x1="296" y1="140" x2="296" y2="348"/><line class="ow-gl" x1="334" y1="140" x2="334" y2="348"/>
    ${sheetRows}
  </g>
  <path class="ow-gd" d="M64 396 C 170 438 320 440 402 388" style="stroke-dasharray:1 10"/>
  <circle cx="440" cy="372" r="36" fill="none" stroke="var(--ow-gold)" stroke-width="2" stroke-dasharray="3 6"/>
  <circle class="ow-em" cx="440" cy="372" r="28"/>
  <path d="M427 372 l9 9 l17 -19" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>
  <circle cx="86" cy="86" r="5" fill="var(--ow-gold)"/><circle cx="452" cy="82" r="4" fill="var(--ow-gold)" opacity=".7"/><circle cx="480" cy="196" r="3" fill="var(--pri)" opacity=".6"/>
</svg>`;

/* ───────── المحتوى ───────── */
const WORKS = [
  { id: 'reg', n: '01', size: 'lg', kind: 'food', ico: 'reg',
    ar: { tag: 'للمطاعم والمقاهي', h: 'تسجيل المنيوهات والأصناف لدى الوزارة',
      p: 'نتولى تسجيل أصناف المطاعم والمقاهي في نظام وزارة التجارة والصناعة، من مراجعة القائمة حتى استكمال الطلب لدى الوزارة.',
      li: ['مراجعة قائمة الأصناف وتنظيمها قبل الرفع', 'إدخال الأصناف وبياناتها في النظام وفق متطلبات الوزارة', 'متابعة الطلب لدى الوزارة وإبلاغك بكل مرحلة', 'تحديث البيانات عند إضافة صنف أو تعديله'],
      more: ['restaurants.html', 'خدمات المطاعم والمقاهي ›'] },
    en: { tag: 'For restaurants and cafés', h: 'Registering menus and items with the Ministry',
      p: 'We register restaurant and café items in the Ministry of Commerce and Industry system, from reviewing the list to completing the request with the Ministry.',
      li: ['Reviewing and organising the item list before upload', 'Entering the items and their details as the Ministry requires', 'Following up the request with the Ministry and keeping you informed at each stage', 'Updating the details when an item is added or changed'],
      more: ['restaurants.html', 'Services for restaurants and cafés ›'] } },
  { id: 'file', n: '02', size: 'md', kind: 'food', ico: 'file',
    ar: { tag: 'للمطاعم والمقاهي', h: 'إعداد ملفات الأصناف (Excel)',
      p: 'نجهّز ملف الأصناف بالصيغة التي تطلبها الوزارة، مرتباً وكاملاً وجاهزاً للرفع.',
      li: ['أسماء الأصناف بالعربية والإنجليزية', 'وصف واضح لكل صنف', 'تصنيف الأصناف وترتيبها', 'مطابقة كل صنف في الملف مع المنيو قبل التسليم'] },
    en: { tag: 'For restaurants and cafés', h: 'Preparing item files (Excel)',
      p: 'We prepare the item file in the format the Ministry asks for: organised, complete and ready to upload.',
      li: ['Item names in Arabic and English', 'A clear description for every item', 'Grouping and ordering of the items', 'Checking every item in the file against the menu before delivery'] } },
  { id: 'menu', n: '03', size: '', kind: 'food', ico: 'bi',
    ar: { tag: 'للمطاعم والمقاهي', h: 'منيوهات ثنائية اللغة بالأوصاف',
      p: 'نُعدّ المنيو بالعربية والإنجليزية مع وصف لكل صنف، ونعدّل على تصميمك الأصلي بدل إعادة رسمه، فتبقى هوية منشأتك كما هي.',
      li: ['ترجمة ووصف مراجَعان لكل صنف', 'الحفاظ على التصميم والألوان الأصلية', 'ملف PDF جاهز للطباعة والمشاركة'] },
    en: { tag: 'For restaurants and cafés', h: 'Bilingual menus with descriptions',
      p: 'We prepare the menu in Arabic and English with a description for every item. We edit your original design instead of redrawing it, so your venue keeps its identity.',
      li: ['A reviewed translation and description for every item', 'Original design and colours kept', 'A PDF ready for print and sharing'] } },
  { id: 'docs', n: '04', size: '', kind: 'food company', ico: 'docs',
    ar: { tag: 'للأفراد والشركات', h: 'العروض المكتوبة والعقود',
      p: 'نعدّ لكل خدمة عرضاً مكتوباً وعقداً واضحين بالعربية والإنجليزية، يبيّنان نطاق العمل ومتطلباته ومراحله، في ملف PDF واحد جاهز للإرسال.',
      li: ['نطاق العمل ومراحله مكتوبان بوضوح', 'متطلبات العمل والمعلومات المطلوبة من العميل', 'مكان مخصص لتوقيع الطرفين', 'إرسال بالبريد الإلكتروني أو واتساب'] },
    en: { tag: 'For individuals and companies', h: 'Written proposals and contracts',
      p: 'For every service we prepare a clear written proposal and contract in Arabic and English, setting out the scope, requirements and stages in one PDF ready to send.',
      li: ['Scope and stages written plainly', 'Work requirements and the information needed from the client', 'A place for both parties to sign', 'Sent by email or WhatsApp'] } },
  { id: 'cr', n: '05', size: '', kind: 'company', ico: 'cr',
    ar: { tag: 'للشركات والمنشآت', h: 'خدمات السجل التجاري',
      p: 'نتابع معاملات السجل التجاري لدى وزارة التجارة والصناعة، للمنشآت الجديدة والقائمة.',
      li: ['حجز الاسم التجاري وإصدار السجل', 'تعديل بيانات السجل: النشاط والعنوان والمفوضين بالتوقيع', 'تجديد السجل والرخصة التجارية', 'فتح فرع جديد للمنشأة'],
      more: ['services/', 'تصفّح دليل الخدمات ›'] },
    en: { tag: 'For companies and businesses', h: 'Commercial registration services',
      p: 'We handle commercial registration matters with the Ministry of Commerce and Industry, for new and existing businesses.',
      li: ['Reserving the trade name and issuing the registration', 'Amending registration details: activity, address, authorised signatories', 'Renewing the registration and the trade licence', 'Opening a new branch'],
      more: ['services/', 'Browse the services directory ›'] } },
  { id: 'mgmt', n: '06', size: 'half', kind: 'food company', ico: 'mgmt',
    ar: { tag: 'للشركات والمطاعم', h: 'عقود الإدارة والإشراف',
      p: 'بموجب عقد إدارة وإشراف نتولى متابعة المعاملات الحكومية للمنشأة بصفة منتظمة، لتتفرغ أنت لعملك.',
      li: ['متابعة مواعيد التجديد والتنبيه بها قبل وقتها', 'تقديم الطلبات الدورية ومتابعتها', 'تقرير دوري بما أُنجز وما هو قادم', 'مسؤول متابعة واحد يعرف منشأتك'],
      more: ['management.html', 'اعرف المزيد عن الإدارة والإشراف ›'] },
    en: { tag: 'For companies and restaurants', h: 'Management and supervision contracts',
      p: 'Under a management and supervision contract, we take care of your business’s government transactions on an ongoing basis, so you can focus on your work.',
      li: ['Tracking renewal dates and reminding you ahead of time', 'Submitting and following up routine requests', 'A periodic report on what is done and what is next', 'One account manager who knows your business'],
      more: ['management.html', 'Learn more about management and supervision ›'] } },
  { id: 'part', n: '07', size: 'half', kind: 'partner', ico: 'part',
    ar: { tag: 'شراكات', h: 'الشراكة مع مقدمي الخدمات',
      p: 'نتعاون مع مقدمي خدمات في مجالات تكمل عملنا، فيجد العميل من يتولى طلبه كاملاً عبر جهة اتصال واحدة.',
      li: ['تحديد دور كل طرف قبل بدء العمل', 'توزيع العمل بحسب تخصص كل جهة', 'بقاء التواصل مع العميل عبر بصيرة'],
      more: [`https://wa.me/${WA}?text=${encodeURIComponent('السلام عليكم، أقدّم خدمة تكمل خدماتكم وأرغب في بحث التعاون.')}`, 'هل تقدّم خدمة تكمل عملنا؟ تواصل معنا ›'] },
    en: { tag: 'Partnerships', h: 'Partnerships with service providers',
      p: 'We work with service providers in fields that complement ours, so the client has one point of contact who sees the request through.',
      li: ['Each party’s role is defined before work begins', 'Work divided according to each party’s speciality', 'Communication with the client stays through Basira'],
      more: [`https://wa.me/${WA}?text=${encodeURIComponent('Hello, I provide a service that complements yours and would like to discuss working together.')}`, 'Do you offer a complementary service? Get in touch ›'] } },
];

const STEPS = {
  ar: [['نستمع ونحدد المطلوب', 'نفهم عملك ونحدد ما يلزم من مستندات وبيانات.'],
    ['نجهّز الملفات', 'نرتّب البيانات والمستندات ونُعدّ الملفات المطلوبة.'],
    ['نراجع قبل التسليم', 'نطابق كل بيان ومستند مع أصله، ونتأكد من اكتمال الملف.'],
    ['نقدّم ونتابع', 'نرفع الطلب لدى الجهة المختصة ونبلغك بكل مرحلة.'],
    ['نسلّم ونبقى بجانبك', 'نسلّمك النتيجة والملفات، ونتولى ما يستجد من تحديثات بالاتفاق معك.']],
  en: [['We listen and define the need', 'We understand your business and set out the documents and details required.'],
    ['We prepare the files', 'We organise the data and documents and prepare the files needed.'],
    ['We review before delivery', 'We check every detail and document against its source, and make sure the file is complete.'],
    ['We submit and follow up', 'We file the request with the competent authority and tell you at each stage.'],
    ['We hand over and stay with you', 'We hand over the result and the files, and can handle later updates as agreed with you.']],
};
const PRINC = {
  ar: [['acc', 'الدقة', 'نراجع كل ما نُعدّه قبل تسليمه: الأسماء والأوصاف والبيانات، واحداً واحداً.'],
    ['lock', 'الخصوصية', 'بيانات كل عميل أمانة عندنا، فلا نذكر اسمه ولا نعرض بياناته.'],
    ['eye', 'الوضوح', 'نوضّح لك نطاق العمل والمتطلبات والمراحل قبل أن نبدأ، فتعرف ما ينتظرك في كل خطوة.'],
    ['frame', 'احترام هويتك', 'نعمل على تصميمك الأصلي ونحافظ على هوية منشأتك.']],
  en: [['acc', 'Accuracy', 'We check every deliverable before handing it over: names, descriptions and details, one by one.'],
    ['lock', 'Privacy', 'Every client’s information is held in trust, so we never name a client or show their data.'],
    ['eye', 'Clarity', 'We set out the scope, requirements and stages before we begin, so you know what to expect at every step.'],
    ['frame', 'Respect for your brand identity', 'We work from your original design and keep your brand identity intact.']],
};

const T = {
  ar: {
    lang: 'ar', dir: 'rtl', file: 'our-work.html', other: 'en/our-work.html', pre: '', ogimg: 'assets/og-our-work.png', ogalt: 'شعار بصيرة للمعاملات وعنوان «أعمالنا» مع نماذج مستندات وجدول أصناف مؤشَّر عليه: أنواع الأعمال التي نتولاها لأصحاب المنشآت والشركات',
    title: 'أعمالنا | بصيرة للمعاملات',
    desc: 'أنواع الأعمال التي نتولاها لأصحاب المنشآت: تسجيل أصناف المنيو، ملفات الأصناف، منيوهات ثنائية اللغة، العقود، السجل التجاري، الإدارة والشراكات.',
    wa: 'السلام عليكم، اطلعت على قسم أعمالكم وأرغب في الاستفسار عن خدمة.',
    nav: [['index.html', 'الرئيسية'], ['services/', 'الخدمات'], ['our-work.html', 'أعمالنا', 'page'], ['portal.html', 'حسابي', 'acct'], ['en/our-work.html', 'English', 'lang']],
    crumbs: ['الرئيسية', 'أعمالنا'],
    h1: 'أعمالنا', h1sub: 'ما نُنجزه لأصحاب المنشآت والشركات',
    lead: 'نعرض هنا أنواع الأعمال التي نتولاها، من تسجيل المنيوهات والأصناف إلى العقود والشراكات، ونكتفي بوصف نوع العمل حفاظاً على خصوصية عملائنا.',
    cta1: 'تحدّث معنا على واتساب', cta2: 'اطلب خدمة',
    worksH: 'الأعمال التي نتولاها', filt: 'تصفية الأعمال',
    chips: [['all', 'الكل'], ['food', 'المطاعم والمقاهي'], ['company', 'الشركات'], ['partner', 'الشراكات']],
    howH: 'كيف نعمل', howLead: 'خطوات ثابتة في كل عمل، حتى تعرف أين وصل طلبك في كل وقت.',
    prH: 'مبادئنا في العمل',
    finH: 'هل لديك عمل تريد أن نتولاه؟', finP: 'أخبرنا بما تحتاجه، ونتفق معك على التفاصيل أولاً.', cta3: 'تصفّح الخدمات',
    skip: 'تخطَّ إلى المحتوى الرئيسي',
    itemList: 'أعمال بصيرة للمعاملات',
  },
  en: {
    lang: 'en', dir: 'ltr', file: 'en/our-work.html', other: 'our-work.html', pre: '../', ogimg: 'assets/og-our-work-en.png', ogalt: 'Basira for Transactions logo with the heading “Our work” beside sample documents and a checked item sheet: the kinds of work we take on for business owners and companies',
    title: 'Our work | Basira for Transactions',
    desc: 'The kinds of work Basira takes on for business owners: menu item registration, item files, bilingual menus, contracts, commercial registration, partnerships.',
    wa: 'Hello, I read the “Our work” page on your website and would like to ask about a service.',
    nav: [['index.html', 'Home'], ['services/', 'Services'], ['our-work.html', 'Our work', 'page'], ['portal.html', 'My account', 'acct'], ['../our-work.html', 'العربية', 'lang']],
    crumbs: ['Home', 'Our work'],
    h1: 'Our work', h1sub: 'What we do for business owners and companies',
    lead: 'Here are the kinds of work we take on, from registering menus and items to contracts and partnerships. We describe the type of work only, to protect our clients’ privacy.',
    cta1: 'Talk to us on WhatsApp', cta2: 'Request a service',
    worksH: 'The work we take on', filt: 'Filter the work',
    chips: [['all', 'All'], ['food', 'Restaurants and cafés'], ['company', 'Companies'], ['partner', 'Partnerships']],
    howH: 'How we work', howLead: 'The same steps on every job, so you always know where your request stands.',
    prH: 'Our working principles',
    finH: 'Have work you would like us to take on?', finP: 'Tell us what you need and we will agree the details with you first.', cta3: 'Browse services',
    skip: 'Skip to main content',
    itemList: 'Basira for Transactions: our work',
  },
};

function page(L) {
  const t = T[L], EN = L === 'en';
  const A = (p) => (EN ? p : p); // روابط الصفحة نسبية من موقع الصفحة نفسها
  const req = (LIVE && !EN ? 'classic.html#request' : 'index.html#request');
  const url = BASE + t.file, urlOther = BASE + t.other;
  const arUrl = BASE + 'our-work.html', enUrl = BASE + 'en/our-work.html';
  const pre = t.pre;
  const works = WORKS.map((w) => ({ ...w, c: w[L] }));
  const head = `<!doctype html>
<html lang="${t.lang}" dir="${t.dir}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
${CSP}
<title>${esc(t.title)}</title>
<meta name="description" content="${esc(t.desc)}">
<meta name="theme-color" content="#2f855a">
${ICON}
<link rel="apple-touch-icon" href="${pre}assets/apple-touch-icon.png">
<link rel="manifest" href="${pre}site.webmanifest">
<link rel="canonical" href="${url}">
<link rel="alternate" hreflang="ar" href="${arUrl}">
<link rel="alternate" hreflang="en" href="${enUrl}">
<link rel="alternate" hreflang="x-default" href="${arUrl}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="${EN ? 'Basira for Transactions' : 'بصيرة للمعاملات'}">
<meta property="og:title" content="${esc(t.h1)}">
<meta property="og:description" content="${esc(t.desc)}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${BASE}${t.ogimg}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="${esc(t.ogalt)}">
<meta property="og:locale" content="${EN ? 'en_US' : 'ar_QA'}">
<meta property="og:locale:alternate" content="${EN ? 'ar_QA' : 'en_US'}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:image:alt" content="${esc(t.ogalt)}">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Readex+Pro:wght@500;700&family=Tajawal:wght@400;500;700&display=swap">
<link rel="stylesheet" href="${pre}assets/style.css?${VER.style}">
<link rel="stylesheet" href="${pre}assets/ourwork.css?${V}">
<script src="${pre}assets/theme.js?${VER.theme}"></script>
<script src="${pre}assets/lang.js?${VER.lang}" defer></script>
<script src="${pre}assets/who.js?${VER.who}" defer></script>
<script type="application/ld+json">${jsonld({
    '@context': 'https://schema.org',
    '@graph': [
      { '@type': 'CollectionPage', '@id': url + '#page', url, name: t.title.split(' | ')[0], inLanguage: t.lang, isPartOf: { '@type': 'WebSite', url: BASE, name: EN ? 'Basira for Transactions' : 'بصيرة للمعاملات' }, about: { '@id': BASE + '#org' }, description: t.desc },
      { '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: t.crumbs[0], item: EN ? BASE + 'en/index.html' : BASE }, { '@type': 'ListItem', position: 2, name: t.crumbs[1], item: url }] },
      { '@type': 'ItemList', name: t.itemList, itemListElement: works.map((w, i) => ({ '@type': 'ListItem', position: i + 1, item: { '@type': 'Service', name: w.c.h, description: w.c.p, provider: { '@id': BASE + '#org' }, areaServed: { '@type': 'Country', name: 'Qatar' } } })) },
    ],
  })}</script>
</head>
<body data-wa="${esc(t.wa)}">
<a class="skip" href="#main">${esc(t.skip)}</a>
${BASMALA}
<header class="top"><div class="wrap">
  ${EN ? BRAND_EN : BRAND_AR}
  <div class="plainnav">${t.nav.map(([h, x, k]) => `<a href="${h}"${k === 'acct' ? ' class="acct"' : k === 'lang' ? ` class="lang" lang="${EN ? 'ar' : 'en'}"` : ''}${k === 'page' ? ' aria-current="page"' : ''}>${esc(x)}</a>`).join('')}</div>
</div></header>`;

  const cards = works.map((w) => {
    const c = w.c, more = c.more ? `<p class="ow-more"><a href="${c.more[0]}"${/^https?:/.test(c.more[0]) ? ' target="_blank" rel="noopener"' : ''}>${esc(c.more[1])}</a></p>` : '';
    return `<article class="ow-card ow-rv${w.size ? ' ' + w.size : ''}" id="ow-${w.id}" data-kind="${w.kind}">
  <span class="ow-no" aria-hidden="true">${w.n}</span>
  <div class="ow-ico">${svg(w.ico)}</div>
  <span class="ow-tag">${esc(c.tag)}</span>
  <h3>${esc(c.h)}</h3>
  <p>${esc(c.p)}</p>
  <ul class="ow-list">${c.li.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>
  ${more}
</article>`;
  }).join('\n');

  const body = `
<main class="sec ow grow" id="main" tabindex="-1"><div class="wrap">
<p class="ow-crumbs"><a href="${EN ? 'index.html' : 'index.html'}">${esc(t.crumbs[0])}</a> › ${esc(t.crumbs[1])}</p>

<section class="ow-hero" aria-labelledby="owTitle">
  <div>
    <h1 id="owTitle">${esc(t.h1)}<span class="ow-h1sub">${esc(t.h1sub)}</span></h1>
    <p class="lead">${esc(t.lead)}</p>
    <div class="ow-cta"><a class="btn pri wa" href="https://wa.me/${WA}?text=${encodeURIComponent(t.wa)}" target="_blank" rel="noopener">${esc(t.cta1)}</a><a class="btn ghost" href="${req}">${esc(t.cta2)}</a></div>
  </div>
  <figure class="ow-art" aria-hidden="true">${ART}</figure>
</section>

<section aria-labelledby="owWork">
  <div class="ow-bar2"><h2 id="owWork">${esc(t.worksH)}</h2>
    <div class="ow-chips" role="group" aria-label="${esc(t.filt)}" hidden>${t.chips.map(([k, x], i) => `<button type="button" class="ow-chip" data-k="${k}" aria-pressed="${i === 0 ? 'true' : 'false'}">${esc(x)}</button>`).join('')}</div>
  </div>
  <div class="ow-grid" id="owGrid">
${cards}
  </div>
  <p class="ow-sr" id="owLive" role="status" aria-live="polite"></p>
</section>

<section class="ow-sec" aria-labelledby="owHow">
  <h2 id="owHow">${esc(t.howH)}</h2>
  <p class="lead">${esc(t.howLead)}</p>
  <ol class="ow-steps">${STEPS[L].map(([b, s]) => `<li class="ow-rv"><b>${esc(b)}</b><span>${esc(s)}</span></li>`).join('')}</ol>
</section>

<section class="ow-band ow-rv" aria-labelledby="owPr">
  <h2 id="owPr">${esc(t.prH)}</h2>
  <div class="ow-pr">${PRINC[L].map(([i, b, s]) => `<div>${svg(i)}<b>${esc(b)}</b><span>${esc(s)}</span></div>`).join('')}</div>
</section>

<section class="ow-final ow-rv" aria-labelledby="owFin">
  <div><h2 id="owFin">${esc(t.finH)}</h2><p>${esc(t.finP)}</p></div>
  <div class="ow-cta"><a class="btn pri wa" href="https://wa.me/${WA}?text=${encodeURIComponent(t.wa)}" target="_blank" rel="noopener">${esc(t.cta1)}</a><a class="btn ghost" href="${req}">${esc(t.cta2)}</a><a class="btn ghost" href="services/">${esc(t.cta3)}</a></div>
</section>
</div></main>
${EN ? FOOT_EN : FOOT_AR}
<script src="${pre}assets/config.js?${VER.config}"></script>
<script src="${pre}assets/sitetext.js?${VER.sitetext}"></script>
<script src="${pre}assets/track.js?${VER.track}"></script>
${LIVE ? '' : `<script src="${pre}assets/sv.js" defer></script>\n`}<script src="${pre}assets/ourwork.js?${V}" defer></script>
</body></html>
`;
  return head + body;
}

for (const L of ['ar', 'en']) {
  const out = path.join(OUT, T[L].file);
  fs.mkdirSync(path.dirname(out), { recursive: true });
  fs.writeFileSync(out, page(L));
  console.log('كُتب', path.relative(OUT, out) || out, fs.statSync(out).size + ' بايت');
}
