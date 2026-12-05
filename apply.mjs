// بصيرة — طبقة المحفزات (2026-12-04، الإصدار السابع والنهائي بعد الفحوص المستقلة) على حزمة baseeratactions.com (مجلد site)
// الاستخدام:  node apply.mjs <مجلد-الموقع> [--dry]
// - يكتب خمسة ملفات (hooks.css / hooks.js / tools.js / tools.html / en/tools.html): يضيفها إن لم تكن موجودة ويحدّثها إن اختلفت، من المجلد new/ المجاور أو من GitHub (commit ثابت) مع التحقق من SHA-256.
// - يعدّل الملفات القائمة بنصوص دقيقة (إلحاق لا استبدال): who.js، الرئيسية الداكنة index.html، articles.html وen/articles.html، sitemap.xml.
// - يتوقف دون كتابة أي شيء إن لم يجد ما يتوقعه. آمن للتكرار: تشغيله ثانية يعطي «already».
// - لا يمسّ بيانات أي عميل ولا أي بيانات للإدارة، ويتحقق من خلو الملفات الخمسة من أسماء ممنوعة وأسعار ونسب وعمولات قبل أي كتابة.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(process.argv[2] || '.');
const dry = process.argv.includes('--dry');
if (!fs.existsSync(path.join(root, 'index.html')) || !fs.existsSync(path.join(root, 'classic.html'))) {
  console.error('ليس مجلد موقع بصيرة (index.html أو classic.html غير موجود): ' + root);
  process.exit(2);
}
const V = '20261204a';
const sha = (b) => crypto.createHash('sha256').update(b).digest('hex').slice(0, 16);
const stats = {};
const problems = [];
const bump = (k, n = 1) => (stats[k] = (stats[k] || 0) + n);
const writes = new Map(); // rel -> Buffer|string

const rd = (r) => fs.readFileSync(path.join(root, r), 'utf8');
const has = (r) => fs.existsSync(path.join(root, r));

// ١) الملفات الجديدة. تُقرأ من المجلد new/ المجاور إن وُجد، وإلا تُنزَّل من نسخة ثابتة (commit) في GitHub،
//    وفي الحالتين يُتحقق من SHA-256 لكل ملف قبل أي كتابة (أي اختلاف = توقف).
const COMMIT = '8d6c902d56cf9315370dd181eff2ff6b1510ef99';
const RAW = `https://raw.githubusercontent.com/baseeratactions/basira/${COMMIT}/`;
const MANIFEST = {
  'assets/hooks.css': '70b43aa7c7660427f8e06cb4817df07860d2ac661f6d4fc18f7a31a809489aa4',
  'assets/hooks.js': '8de954814800808b0f3697e52562a4a52215d556b3ca284c8c5ba0795351d311',
  'assets/tools.js': '433566ffbdb917c99752e622eaf0e7ac2b9826e9d40ff3f167c21c20a6d81b83',
  'tools.html': 'fb59216b35d8748f38dc7ba11011c76a024596504467daa4ca801061ba3735ff',
  'en/tools.html': '6e3cd1f169d508b6a9d0465fa09c114cac411a49bb485e099cb5efddf0909d3e',
};
const sha256 = (b) => crypto.createHash('sha256').update(b).digest('hex');
async function getNew(r) {
  const local = path.join(here, 'new', r);
  if (fs.existsSync(local)) return { buf: fs.readFileSync(local), from: 'local' };
  const res = await fetch(RAW + r);
  if (!res.ok) throw new Error(`تعذّر تنزيل ${r}: HTTP ${res.status}`);
  return { buf: Buffer.from(await res.arrayBuffer()), from: 'github' };
}
// قائمة المنع تُبنى دون كتابة أي اسم حرفياً في هذا الملف العام (يُفحص الاسم بالرموز لا بالنص)
const DIG = '[\\d\u0660-\u0669]';
const NAME_AR = new RegExp('\u0623\u062d\u0645\u062f\\s*\u0635\u0644\u0627\u062d');
const NAME_EN = new RegExp(['Ahm', 'ed\\s+Sal', 'ah'].join(''), 'i');
const FORBID = [NAME_AR, NAME_EN, new RegExp(['Chi', 'ef\\s+Exec', 'utive'].join(''), 'i'), new RegExp('\\b' + ['C', 'E', 'O'].join('') + '\\b'), /\u0627\u0644\u0645\u062f\u064a\u0631 \u0627\u0644\u062a\u0646\u0641\u064a\u0630\u064a/,
  new RegExp(DIG + '[\\d\u0660-\u0669,.]*\\s*(?:\u0631\\.?\\s?\u0642|\u0631\u064a\u0627\u0644|(?:qatari\\s+)?riyals?|(?:QAR|QR)(?![A-Za-z]))', 'i'),
  new RegExp('(?:QAR|QR|\u0631\\.?\\s?\u0642)\\s*' + DIG, 'i'),
  new RegExp(DIG + '+\\s*[%\u066a]\\s*(?:\u062e\u0635\u0645|\u0639\u0645\u0648\u0644\u0629|discount|commission)', 'i'),
  new RegExp('(?:\u062e\u0635\u0645|\u0639\u0645\u0648\u0644\u0629|discount|commission)\\s*' + DIG + '+\\s*[%\u066a]', 'i')];
for (const [r, want] of Object.entries(MANIFEST)) {
  let got;
  try { got = await getNew(r); } catch (e) { problems.push(String(e.message || e)); continue; }
  const { buf } = got;
  if (sha256(buf) !== want) { problems.push(`${r}: SHA-256 لا يطابق المتوقع (${sha256(buf).slice(0, 12)} بدل ${want.slice(0, 12)}) — المصدر: ${got.from}`); continue; }
  const txt = buf.toString('utf8');
  for (const re of FORBID) if (re.test(txt)) problems.push(`${r}: نص ممنوع في ملف عام (${re})`);
  if (has(r) && sha(fs.readFileSync(path.join(root, r))) === sha(buf)) { bump('files_already'); continue; }
  writes.set(r, buf); bump(has(r) ? 'files_updated' : 'files_new');
}

// ٢) who.js: يُلحَق محمّل hooks (يتجاوز الصفحات التي تحمّله بنفسها)
const LOADER = `
// المحفزات: لوحة «تابع بصيرة» وركن الأدوات المجانية (hooks.js) في كل صفحة عامة؛ تتجاوز الصفحات التي تحمّله بنفسها (مثل tools.html)
(function(){try{const me=document.currentScript;if(!me||document.querySelector('script[src*="assets/hooks.js"]'))return;const b=me.src.replace(/who\\.js.*$/,'');
  const c=document.createElement('link');c.rel='stylesheet';c.href=b+'hooks.css?v=${V}';document.head.appendChild(c);
  const s=document.createElement('script');s.src=b+'hooks.js?v=${V}';document.head.appendChild(s)}catch(e){}})();
`;
if (!has('assets/who.js')) problems.push('assets/who.js غير موجود');
else {
  const t = rd('assets/who.js');
  if (t.includes('hooks.js?v=')) bump('who_already');
  else if (!t.includes("grow.js?v=") || !t.endsWith('})();\n')) problems.push('who.js: نهاية الملف ليست كما هو متوقع (آخر 80 حرفاً: ' + JSON.stringify(t.slice(-80)) + ')');
  else { writes.set('assets/who.js', t + LOADER); bump('who_loader_added'); }
}

// ٣) الرئيسية الداكنة: سكربت واحد بعد track.js (لا تحمّل who.js)
{
  const t = rd('index.html');
  const anchor = '<script src="assets/track.js?v=20261028a" defer></script>';
  if (t.includes('assets/hooks.js')) bump('home_already');
  else if (t.split(anchor).length !== 2) problems.push('index.html: نص الإدراج (track.js) غير موجود مرة واحدة بالضبط');
  else { writes.set('index.html', t.replace(anchor, anchor + `\n<script src="assets/hooks.js?v=${V}" defer></script>`)); bump('home_script_added'); }
}

// ٤) بطاقة «أدوات مجانية» أول قائمة المقالات
const CARDS = {
  'articles.html': '<a href="tools.html"><b>أدوات مجانية: قائمة مستنداتك واختبار جاهزية منشأتك</b><span>جهّز مستندات أي معاملة، وضع علامة على ما أنجزته، واختبر جاهزية ملف منشأتك في عشرة أسئلة. تُحفظ على جهازك وبلا تسجيل.</span></a>',
  'en/articles.html': '<a href="tools.html"><b>Free tools: your document checklist and a readiness check</b><span>Prepare the documents for any transaction and tick what you have done, then check how ready your company file is in ten questions. Saved on your device, no sign-up.</span></a>',
};
for (const [r, card] of Object.entries(CARDS)) {
  if (!has(r)) { problems.push(r + ' غير موجود'); continue; }
  const t = rd(r), a = '<div class="cards"><a href="renewals.html">';
  const OLD = 'جهّز مستندات أي معاملة وضع علامة على ما أنجزته، واختبر جاهزية ملف منشأتك في عشرة أسئلة. تُحفظ على جوالك وبلا تسجيل.';
  const NEW = 'جهّز مستندات أي معاملة، وضع علامة على ما أنجزته، واختبر جاهزية ملف منشأتك في عشرة أسئلة. تُحفظ على جهازك وبلا تسجيل.';
  if (t.includes(OLD)) { writes.set(r, t.replace(OLD, NEW)); bump('articles_text_fixed'); }   // نص الإصدار الأول
  else if (t.includes('href="tools.html"')) bump('articles_already');
  else if (t.split(a).length !== 2) problems.push(r + ': نص الإدراج غير موجود مرة واحدة بالضبط');
  else { writes.set(r, t.replace(a, '<div class="cards">' + card + '<a href="renewals.html">')); bump('articles_card_added'); }
}

// ٥) sitemap.xml (النطاق ثابت؛ يُلحَق قبل </urlset>)
if (has('sitemap.xml')) {
  const t = rd('sitemap.xml');
  if (t.includes('tools.html')) bump('sitemap_already');
  else {
    if (!t.includes('<loc>https://baseeratactions.com/</loc>') || t.split('</urlset>').length !== 2) problems.push('sitemap.xml: شكل غير متوقع');
    else {
      const H = 'https://baseeratactions.com/';
      const ent = (loc) => `  <url><loc>${H}${loc}</loc><lastmod>2026-12-04</lastmod>\n    <xhtml:link rel="alternate" hreflang="ar" href="${H}tools.html"/>\n    <xhtml:link rel="alternate" hreflang="en" href="${H}en/tools.html"/>\n    <xhtml:link rel="alternate" hreflang="x-default" href="${H}tools.html"/></url>\n`;
      writes.set('sitemap.xml', t.replace('</urlset>', ent('tools.html') + ent('en/tools.html') + '</urlset>')); bump('sitemap_entries_added', 2);
    }
  }
} else problems.push('sitemap.xml غير موجود');

console.log(JSON.stringify(stats));
if (problems.length) { console.error('توقف دون كتابة أي شيء:\n- ' + problems.join('\n- ')); process.exit(1); }
if (dry) { console.log('تجربة فقط (--dry): لم يُكتب شيء. ملفات ستتغير: ' + [...writes.keys()].join(', ')); process.exit(0); }
for (const [r, c] of writes) {
  const p = path.join(root, r);
  fs.mkdirSync(path.dirname(p), { recursive: true });
  fs.writeFileSync(p, c);
}
console.log('تم. ملفات كُتبت: ' + writes.size + (writes.size ? ' — ' + [...writes.keys()].join(', ') : ''));
