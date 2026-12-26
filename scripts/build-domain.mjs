// يبني نسخة النطاق الرسمي baseeratactions.com في المجلد _site لتُنشر على Cloudflare Pages:
//   node scripts/build-domain.mjs [النطاق]
// 1) ينسخ ملفات الموقع العامة (دون .git و.github وscripts وdomain).
// 2) الرئيسية الداكنة domain/index.html تصبح index.html، والرئيسية الكاملة الحالية تصبح classic.html
//    (الروابط القديمة #request و#svc= تنتقل إليها تلقائياً من الرئيسية الداكنة).
// 3) يوحّد أرقام إصدار الملفات المشتركة في الرئيسية الداكنة مع بقية الصفحات، فلا يرى الزائر ملفاً قديماً.
// 4) يحوّل الروابط المطلقة إلى النطاق بالأداة نفسها scripts/set-domain.mjs.
import { cpSync, rmSync, mkdirSync, readFileSync, writeFileSync, existsSync, readdirSync, statSync, renameSync } from 'node:fs';
import { join, extname, resolve } from 'node:path';
import { execFileSync } from 'node:child_process';

const domain = (process.argv[2] || 'baseeratactions.com').trim();
const ROOT = resolve('.'), OUT = join(ROOT, '_site');
const SKIP = new Set(['.git', '.github', 'scripts', 'domain', '_site', 'node_modules', 'README.md', 'CNAME']);

rmSync(OUT, { recursive: true, force: true });
mkdirSync(OUT);
for (const name of readdirSync(ROOT)) if (!SKIP.has(name)) cpSync(join(ROOT, name), join(OUT, name), { recursive: true });

// أحدث رقم إصدار لكل ملف مشترك كما تستعمله صفحات الموقع
const ver = new Map();
(function walk(dir) {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) { if (name !== 'vendor') walk(p); continue; }
    if (extname(name) !== '.html') continue;
    for (const m of readFileSync(p, 'utf8').matchAll(/assets\/([\w.-]+\.(?:js|css))\?v=([\w.-]+)/g)) {
      const k = m[1], counts = ver.get(k) || new Map();
      counts.set(m[2], (counts.get(m[2]) || 0) + 1);
      ver.set(k, counts);
    }
  }
})(OUT);
const best = k => { const c = ver.get(k); return c ? [...c.entries()].sort((a, b) => b[1] - a[1])[0][0] : null; };

const dark = join(ROOT, 'domain', 'index.html');
if (existsSync(dark)) {
  renameSync(join(OUT, 'index.html'), join(OUT, 'classic.html'));
  const html = readFileSync(dark, 'utf8').replace(/<meta name="robots" content="noindex" data-domain-only>\n?/, '').replace(/assets\/([\w.-]+\.(?:js|css))\?v=([\w.-]+)/g, (all, f, v) => {
    const b = best(f);
    return b ? `assets/${f}?v=${b}` : all;
  });
  writeFileSync(join(OUT, 'index.html'), html);
}

execFileSync('node', [join(ROOT, 'scripts', 'set-domain.mjs'), domain], { cwd: OUT, stdio: 'inherit' });
// Cloudflare Pages يقدّم 404.html تلقائياً للصفحات غير الموجودة
console.log('جاهز للنشر: ' + OUT);
