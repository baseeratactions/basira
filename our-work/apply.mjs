// بصيرة — إضافة قسم «أعمالنا» إلى حزمة baseeratactions.com (مجلد site المنشور حالياً)
// الاستخدام:  node apply.mjs <مجلد-الموقع> [--dry]
// يضيف ملفات جديدة فقط (our-work.html وen/our-work.html وassets/ourwork.css وassets/ourwork.js وبطاقتي المشاركة og-our-work*.png)،
// ويعدّل ملفات قائمة بإدراج/استبدال نص دقيق (لا يستبدل ملفاً كاملاً): classic.html وen/index.html وindex.html وsitemap.xml، وتسمية رابط الشركاء في assets/grow.js (حذف نسبة العمولة من التذييل).
// لا يمس: who.js وcontract.* وquote-pdf.js وsw.js وطبقة المحفزات ولا أي صفحة خدمة ولا أي بيانات شخصية.
// يتوقف بخطأ قبل أي كتابة إن لم يجد موضع إدراج متوقعاً. آمن للتكرار (المرة الثانية تعطي already ولا تغيّر شيئاً).
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(process.argv[2] || '.');
const dry = process.argv.includes('--dry');
const rd = (p) => fs.readFileSync(path.join(root, p), 'utf8');
for (const f of ['index.html', 'classic.html', 'en/index.html', 'sitemap.xml']) {
  if (!fs.existsSync(path.join(root, f))) { console.error('ليس مجلد موقع بصيرة المنشور (ينقص ' + f + '): ' + root); process.exit(2); }
}
if (!rd('index.html').includes('background: #0d1526')) { console.error('index.html ليست الرئيسية الداكنة المنشورة؛ لا أعدّل شيئاً.'); process.exit(2); }

const sha = (b) => crypto.createHash('sha256').update(b).digest('hex').slice(0, 12);
const stats = {}; const problems = []; const writes = new Map();
const bump = (k) => (stats[k] = (stats[k] || 0) + 1);

// ١) الملفات الجديدة: تُقرأ من المجلد new/ المجاور إن وُجد، وإلا تُنزَّل من نسخة ثابتة (commit) في GitHub،
//    وفي الحالتين يُتحقق من SHA-256 لكل ملف قبل أي كتابة (أي اختلاف = توقف دون كتابة).
const COMMIT = 'ac456c62234fcea8df1ab0acce652c3611dcc990';
const RAW = `https://raw.githubusercontent.com/baseeratactions/basira/${COMMIT}/`;
const MANIFEST = {
  "our-work.html": "418a5a239ef9c6531313f62b525550934623365159783ea7a8f28876ced910d0",
  "en/our-work.html": "802aaa0409b269ad072b9391d7789d76fcd67490dde27f075bcd64d8433029f5",
  "assets/ourwork.css": "1db0e2a82bff0b2a85e9c4557272c8f80e484fedb85e1ece926d90d81cc38556",
  "assets/ourwork.js": "4afd8abab343783d9d407f3613c4ace3eeb5f863e190bffea597e58d61538675",
  "assets/og-our-work.png": "0a11d967912307cd22357b124bca8efc2f6f1fb9c2b0783b2eece7f0e2b8f18e",
  "assets/og-our-work-en.png": "266694104c74d4277dcf9af2ea7a6c9420faf480fe87ddfd00bd1a8806d356bc",
  "assets/og.png": "4e3c86f43cef77f2e0583e5fdc3ad246945f210cbc5dfbf038192423b0c47795",
  "assets/og-en.png": "5125096029ba94e13ae51fd21de9b5cdca0d6f53d78ef0432a4f9b6caa33e766"
};
const sha256 = (b) => crypto.createHash('sha256').update(b).digest('hex');
async function getNew(f) {
  const local = path.join(HERE, 'new', f);
  if (fs.existsSync(local)) return { buf: fs.readFileSync(local), from: 'local' };
  const res = await fetch(RAW + f);
  if (!res.ok) throw new Error('تعذّر تنزيل ' + f + ': HTTP ' + res.status);
  return { buf: Buffer.from(await res.arrayBuffer()), from: 'github' };
}
const FORBID = [new RegExp(String.fromCharCode(0x623, 0x62d, 0x645, 0x62f, 0x20, 0x635, 0x644, 0x627, 0x62d)), new RegExp(['Chi', 'ef Exec', 'utive'].join(''), 'i'), new RegExp('\\b' + ['C', 'E', 'O'].join('') + '\\b'), /\d[\d,.]*\s*(?:ر\.?\s?ق|ريال|(?:QAR|QR)(?![A-Za-z]))/i, /\d+\s*%\s*(خصم|عمولة|discount|commission)/i];
for (const [f, want] of Object.entries(MANIFEST)) {
  let got;
  try { got = await getNew(f); } catch (e) { problems.push(String(e.message || e)); continue; }
  const src = got.buf;
  if (sha256(src) !== want) { problems.push(f + ': SHA-256 لا يطابق المتوقع (' + sha256(src).slice(0, 12) + ' بدل ' + want.slice(0, 12) + ') — المصدر: ' + got.from); continue; }
  if (!f.endsWith('.png')) { const txt = src.toString('utf8');
  for (const re of FORBID) if (re.test(txt)) problems.push(f + ': نص ممنوع في ملف عام (' + re + ')'); }
  const dst = path.join(root, f);
  if (fs.existsSync(dst) && sha(fs.readFileSync(dst)) === sha(src)) { bump('file_already'); continue; }
  writes.set(f, src); bump('file_written');
}

// ٢) إدراجات نصية دقيقة
function insert(file, label, { marker, anchor, put, where = 'before' }) {
  const cur = writes.has(file) ? writes.get(file).toString('utf8') : rd(file);
  if (cur.includes(marker)) { bump(label + '_already'); return; }
  const n = cur.split(anchor).length - 1;
  if (n !== 1) { problems.push(`${file}: «${label}» موضع الإدراج غير موجود أو مكرر (عدد=${n})`); return; }
  const i = cur.indexOf(anchor);
  const out = where === 'before' ? cur.slice(0, i) + put + cur.slice(i) : cur.slice(0, i + anchor.length) + put + cur.slice(i + anchor.length);
  writes.set(file, Buffer.from(out, 'utf8')); bump(label + '_added');
}

// الصفحة الكاملة العربية (classic) والإنجليزية: قائمة «المزيد»
insert('classic.html', 'classic_menu', { marker: '<li><a href="our-work.html">', anchor: '<li><a href="about.html">تعرّف إلى بصيرة</a></li>', where: 'after', put: '<li><a href="our-work.html">أعمالنا</a></li>' });
insert('en/index.html', 'en_menu', { marker: '<li><a href="our-work.html">', anchor: '<li><a href="about.html">About Basira</a></li>', where: 'after', put: '<li><a href="our-work.html">Our work</a></li>' });

// الرئيسية الداكنة: رابط في الترويسة، وقسم «أعمالنا» قبل التذييل، ورابط في التذييل
const CHIPS = [['ow-reg', 'تسجيل المنيوهات والأصناف'], ['ow-file', 'ملفات الأصناف (Excel)'], ['ow-menu', 'منيوهات بالعربية والإنجليزية'], ['ow-docs', 'العروض المكتوبة والعقود'], ['ow-cr', 'خدمات السجل التجاري'], ['ow-mgmt', 'الإدارة والإشراف'], ['ow-part', 'الشراكة مع مقدمي الخدمات']];
const SECTION = `<section aria-labelledby="work" data-ow="home" style="padding: 44px 16px 32px">
<div style="max-width: 1080px; margin: 0 auto; display: flex; flex-direction: column; gap: 14px">
<div style="display: flex; flex-wrap: wrap; align-items: baseline; justify-content: space-between; gap: 6px 16px">
<h2 id="work" style="margin: 0; font-family: 'Readex Pro','Tajawal',sans-serif; font-size: 30px">أعمالنا</h2>
<a href="our-work.html" style="display: inline-flex; align-items: center; min-height: 44px; color: #7cc4ac; text-decoration: none; font-weight: 700; font-size: 15px">شاهد كل أعمالنا ›</a>
</div>
<p style="margin: 0; font-size: 15px; color: #9aa5bf">أنواع الأعمال التي نتولاها لأصحاب المنشآت والشركات. نصف نوع العمل فقط، ونحفظ خصوصية كل عميل.</p>
<div style="display: flex; flex-wrap: wrap; gap: 10px">
${CHIPS.map(([id, t]) => `<a href="our-work.html#${id}" style="display: inline-flex; align-items: center; min-height: 44px; padding: 0 16px; border-radius: 999px; border: 1px solid #3a4a6b; background: #141f36; color: #e8ecf5; text-decoration: none; font-size: 15px">${t}</a>`).join('\n')}
</div>
</div>
</section>

`;
insert('index.html', 'home_nav', { marker: 'data-ow="nav"', anchor: '<a href="portal.html" style="color: #e8ecf5; text-decoration: none">حسابي</a>', put: '<a href="our-work.html" data-ow="nav" style="color: #e8ecf5; text-decoration: none">أعمالنا</a>\n' });
insert('index.html', 'home_section', { marker: 'data-ow="home"', anchor: '<footer style="border-top: 1px solid #26334f; padding: 20px 16px">', put: SECTION });
// ترقية قسم «أعمالنا» المُدرَج سابقاً في الرئيسية الداكنة: رابط «شاهد كل أعمالنا» بارتفاع لمس 44 بكسل وحشو سفلي أقل (استبدال نصي دقيق، آمن للتكرار)
{
  const cur = writes.has('index.html') ? writes.get('index.html').toString('utf8') : rd('index.html');
  const UP = [['<section aria-labelledby="work" data-ow="home" style="padding: 44px 16px 56px">', '<section aria-labelledby="work" data-ow="home" style="padding: 44px 16px 32px">'], ['<a href="our-work.html" style="color: #7cc4ac; text-decoration: none; font-weight: 700; font-size: 15px">شاهد كل أعمالنا ›</a>', '<a href="our-work.html" style="display: inline-flex; align-items: center; min-height: 44px; color: #7cc4ac; text-decoration: none; font-weight: 700; font-size: 15px">شاهد كل أعمالنا ›</a>']];
  let out = cur;
  for (const [o, n] of UP) out = out.split(o).join(n);
  if (out !== cur) { writes.set('index.html', Buffer.from(out, 'utf8')); bump('home_section_upgraded'); }
}
insert('index.html', 'home_footer', { marker: 'data-ow="foot"', anchor: '<a href="legal.html">المستندات القانونية</a>', put: '<a href="our-work.html" data-ow="foot">أعمالنا</a>\n' });

// تسمية رابط «الشركاء والإحالات» في التذييل (assets/grow.js): بلا نسبة عمولة، فالقاعدة ألا تظهر أرقام عمولة أو أسعار في النصوص العامة
{
  const f = 'assets/grow.js';
  const OLD = '"ar": "الشركاء والإحالات (10%)", "en": "Partners (10%)"';
  const NEW_LABEL = '"ar": "الشركاء والإحالات", "en": "Partners and referrals"';
  if (!fs.existsSync(path.join(root, f))) problems.push(f + ' غير موجود');
  else {
    const cur = writes.has(f) ? writes.get(f).toString('utf8') : rd(f);
    if (cur.includes(NEW_LABEL)) bump('footer_label_already');
    else if (cur.split(OLD).length !== 2) problems.push(f + ': نص تسمية الشركاء غير موجود مرة واحدة بالضبط');
    else { writes.set(f, Buffer.from(cur.replace(OLD, NEW_LABEL), 'utf8')); bump('footer_label_fixed'); }
  }
}

// صفحتا الشركاء (partners.html وen/partners.html): حذف نسبة العمولة والمثال الحسابي (القاعدة: لا أرقام عمولة أو أسعار في النصوص العامة)؛ المكافأة تُتفق كتابةً مع كل شريك.
// استبدال نصي دقيق؛ إن بقي أي ذكر للعمولة بعد الاستبدال تتوقف الحزمة دون كتابة. وإن لم يوجد ذكر للعمولة أصلاً تُحسب «already».
{
  const PARTNERS = {
    'partners.html': [
      ["برنامج الشركاء والإحالات: عمولة 10%","برنامج الشركاء والإحالات"],
      ["رشّح لنا عملاء من أصحاب الأعمال واحصل على عمولة 10% من أتعابنا.","رشّح لنا عملاء من أصحاب الأعمال ونتفق معك كتابةً على مكافأتك."],
      ["<h1>رشّح لنا عميلاً، واحصل على 10% من أتعابنا</h1>","<h1>رشّح لنا عميلاً، ونتفق معك على مكافأتك كتابةً</h1>"],
      ["تحصل على عمولة 10% من أتعاب بصيرة للمعاملات التي يدفعها.","تحصل على مكافأة يُتفق عليها كتابةً قبل أول إحالة."],
      ["<li>تصلك عمولتك شهرياً مع كشف واضح بما حُصّل.</li>","<li>تصلك مكافأتك شهرياً مع كشف واضح بما حُصّل.</li>"],
      ["<tr><th>نسبة العمولة</th><td>10% من أتعاب بصيرة للمعاملات المحصّلة فعلاً من العميل المُحال، دون الرسوم الحكومية والمصاريف.</td></tr>","<tr><th>المكافأة</th><td>يُتفق عليها كتابةً مع كل شريك قبل أول إحالة، وتُحسب على أتعاب بصيرة للمعاملات المحصّلة فعلاً من العميل المُحال، دون الرسوم الحكومية والمصاريف.</td></tr>"],
      ["<tr><th>المدة</th><td>عن كل الفواتير المحصّلة خلال أول 12 شهراً من أول فاتورة للعميل.</td></tr>","<tr><th>المدة</th><td>تُحدَّد في الاتفاقية المكتوبة.</td></tr>"],
      ["قبل صرف أول عمولة، ويحق للطرفين إنهاؤها بإشعار مكتوب.","قبل صرف أول مكافأة، ويحق للطرفين إنهاؤها بإشعار مكتوب."],
      ["<p class=\"note\">مثال: عميل أحلته تعاقد على تسجيل 20 صنفاً بأتعاب 2,000 ر.ق، فتكون عمولتك 200 ر.ق بعد التحصيل.</p>\n",""]
    ],
    'en/partners.html': [
      ["Partners &amp; referrals: 10% commission","Partners &amp; referrals"],
      ["Partners & referrals: 10% commission","Partners & referrals"],
      ["Refer business owners to us and earn a 10% commission on our fees.","Refer business owners to us and agree your reward with us in writing."],
      ["<h1>Refer a client and earn 10% of our fees</h1>","<h1>Refer a client, and we agree your reward in writing</h1>"],
      ["you earn a 10% commission on the Basira for Transactions fees they pay.","you receive a reward agreed in writing before the first referral."],
      ["<li>Your commission is paid monthly with a clear statement.</li>","<li>Your reward is paid monthly with a clear statement.</li>"],
      ["<tr><th>Commission</th><td>10% of the Basira for Transactions fees actually collected from the referred client, excluding government fees and expenses.</td></tr>","<tr><th>Reward</th><td>Agreed in writing with each partner before the first referral, and calculated on the Basira for Transactions fees actually collected from the referred client, excluding government fees and expenses.</td></tr>"],
      ["<tr><th>Period</th><td>On all invoices collected in the first 12 months from the client's first invoice.</td></tr>","<tr><th>Period</th><td>Set out in the written agreement.</td></tr>"],
      ["<p class=\"note\">Example: a client you referred signs for 20 items at QAR 2,000 in fees, so your commission is QAR 200 once collected.</p>\n",""]
    ]
  };
  const BAD = /10\s*%|عمول|commission|مثال: عميل أحلته|Example: a client you referred/i;
  for (const [f, pairs] of Object.entries(PARTNERS)) {
    if (!fs.existsSync(path.join(root, f))) { problems.push(f + ' غير موجود'); continue; }
    const cur = writes.has(f) ? writes.get(f).toString('utf8') : rd(f);
    if (!BAD.test(cur)) { bump('partners_already'); continue; }
    let out = cur;
    for (const [o, n] of pairs) out = out.split(o).join(n);
    if (BAD.test(out)) problems.push(f + ': بقي نص عمولة بعد الاستبدال الدقيق (الصفحة تختلف عن المتوقع)');
    else { writes.set(f, Buffer.from(out, 'utf8')); bump('partners_fixed'); }
  }
}

// زرّا «الشركاء 10%» / «Partners 10%» في شريط المطاعم (classic.html وen/index.html، وأي صفحة html أخرى في المجلد الجذر أو en/ تحمل النص نفسه): حذف النسبة من نص الزر فقط، وبقية الشريط كما هي.
{
  const BTN = [['href="partners.html">الشركاء 10%</a>', 'href="partners.html">الشركاء</a>'], ['href="partners.html">Partners 10%</a>', 'href="partners.html">Partners</a>']];
  const LEFT = /(?:الشركاء|Partners)\s*10\s*%/;
  const pages = [];
  for (const dir of ['', 'en']) for (const n of fs.readdirSync(path.join(root, dir))) if (n.endsWith('.html')) pages.push(dir ? dir + '/' + n : n);
  let fixed = 0;
  for (const f of pages) {
    const cur = writes.has(f) ? writes.get(f).toString('utf8') : rd(f);
    let out = cur;
    for (const [o, n] of BTN) out = out.split(o).join(n);
    if (out !== cur) { writes.set(f, Buffer.from(out, 'utf8')); bump('partner_btn_fixed'); fixed++; }
  }
  if (!fixed) bump('partner_btn_already');
  for (const f of ['classic.html', 'en/index.html']) {
    const cur = writes.has(f) ? writes.get(f).toString('utf8') : rd(f);
    if (LEFT.test(cur)) problems.push(f + ': بقي زر شركاء بنسبة بعد الاستبدال (النص يختلف عن المتوقع)');
  }
}

// خريطة الموقع
{
  const B = 'https://baseeratactions.com/';
  const u = (loc) => `  <url><loc>${B}${loc}</loc><lastmod>2026-12-04</lastmod>\n    <xhtml:link rel="alternate" hreflang="ar" href="${B}our-work.html"/>\n    <xhtml:link rel="alternate" hreflang="en" href="${B}en/our-work.html"/>\n    <xhtml:link rel="alternate" hreflang="x-default" href="${B}our-work.html"/></url>\n`;
  insert('sitemap.xml', 'sitemap', { marker: B + 'our-work.html', anchor: '</urlset>', put: u('our-work.html') + u('en/our-work.html') });
}

if (problems.length) { console.error('توقفت بلا أي كتابة:\n - ' + problems.join('\n - ')); process.exit(1); }

// ٣) الكتابة
for (const [f, buf] of writes) {
  console.log((dry ? '[تجربة] ' : '') + 'كتابة ' + f + ' (' + buf.length + ' بايت)');
  if (dry) continue;
  const dst = path.join(root, f);
  fs.mkdirSync(path.dirname(dst), { recursive: true });
  fs.writeFileSync(dst, buf);
}
console.log(JSON.stringify(stats), 'ملفات تغيّرت:', writes.size);
