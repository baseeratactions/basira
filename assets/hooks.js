'use strict';
// بصيرة: محفزات الزيارة والمتابعة. تُحمَّل في كل الصفحات العامة (من who.js، وبوسم script في الرئيسية الداكنة).
//  1) لوحة «تابع بصيرة» (فيسبوك وإنستجرام وواتساب) قبل التذييل في كل صفحة عامة.
//  2) «ركن بصيرة» في الرئيسية: الأدوات المجانية، فائدة اليوم، وتذكير العودة من بيانات الجهاز.
//  3) واجهة مشتركة window.BH تستعملها صفحة الأدوات tools.html (assets/tools.js).
// لا أسعار ولا نسب ولا أرقام رسوم في أي نص هنا. ما يُحفظ (قوائم المستندات ونتائج الاختبار وتواريخ التجديد) يبقى على جهاز الزائر،
// ولا يُرسل شيء إلى بصيرة إلا إذا ضغط الزائر «أرسل» بعد موافقته على سياسة الخصوصية.
(function(){
if(window.BH)return;
const D=document,EN=D.documentElement.lang==='en';
const sc=D.currentScript,SRC=(sc&&sc.src)||'';
const ROOT=SRC?SRC.replace(/assets\/hooks\.js.*$/,''):'';
const BASE=ROOT+(EN?'en/':'');
const CFG=window.BASIRA_CONFIG||{};
const WA=String(CFG.WHATSAPP||'97472232609').replace(/\D/g,'');
const SOC={fb:'https://www.facebook.com/profile.php?id=61597255708683',ig:'https://www.instagram.com/baseeratactions/',wa:'https://wa.me/'+WA};
const t=(a,e)=>EN?e:a;
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const track=(n,d)=>{try{window.BTRACK&&window.BTRACK(n,d)}catch(e){}};
const lsGet=(k,def)=>{try{const v=localStorage.getItem(k);return v?JSON.parse(v):def}catch(e){return def}};
const lsSet=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
const P=location.pathname;
const SKIP=/(^|\/)(portal|login|legal|privacy|contract|crm|admin|card|404)(\.html)?\/?$|\/diwan(\/|$)/.test(P);
const SERVICES_PAGE=/\/services\/[^/]*$/.test(P);
const HOME=/^\/(?:basira\/)?(?:en(?:\/|$))?(?:(?:index|classic)(?:\.html)?)?$/.test(P);   // الرئيسية فقط: / و/en/ وindex وclassic (وتحت مسار /basira/ في الاستضافة التجريبية)

// ---------- أيقونات (رسم بصيرة الخاص، خطوط بسيطة) ----------
const IC={
  fb:'<svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M13.6 21v-7.6h2.6l.4-3h-3V8.5c0-.9.3-1.5 1.5-1.5h1.6V4.3c-.3 0-1.2-.1-2.3-.1-2.3 0-3.8 1.4-3.8 3.9v2.3H8v3h2.6V21z"/></svg>',
  ig:'<svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3.5" y="3.5" width="17" height="17" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.2" cy="6.8" r=".9" fill="currentColor" stroke="none"/></svg>',
  wa:'<svg width="24" height="24" viewBox="0 0 32 32" aria-hidden="true"><path fill="currentColor" d="M16 3a13 13 0 0 0-11.2 19.6L3 29l6.6-1.7A13 13 0 1 0 16 3zm0 23.6c-2 0-3.9-.5-5.6-1.5l-.4-.2-3.9 1 1-3.8-.3-.4A10.6 10.6 0 1 1 16 26.6z"/></svg>',
  list:'<svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="3.5" width="14" height="17" rx="3"/><path d="M8.5 9l1.3 1.3L12 8M8.5 14.5l1.3 1.3L12 13.5M14 9.5h2M14 15h2"/></svg>',
  bell:'<svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M6 16.5V11a6 6 0 0 1 12 0v5.5l1.5 1.5h-15z"/><path d="M10 20a2 2 0 0 0 4 0"/></svg>',
  gauge:'<svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 16a8 8 0 1 1 16 0"/><path d="M12 16l3.5-4.5"/><circle cx="12" cy="16" r="1.2" fill="currentColor"/></svg>',
  spark:'<svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true" fill="currentColor"><path d="M12 2.5l2.2 6.3 6.3 2.2-6.3 2.2L12 19.5l-2.2-6.3L3.5 11l6.3-2.2z"/></svg>',
  check:'<svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7"/></svg>',
  share:'<svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="6" cy="12" r="2.4"/><circle cx="17.5" cy="6" r="2.4"/><circle cx="17.5" cy="18" r="2.4"/><path d="M8.2 10.9l7.1-3.7M8.2 13.1l7.1 3.7"/></svg>'
};

// ---------- رموز QR (تُرسم من بيانات ثابتة، بلا خدمة خارجية) ----------
const QR={fb:{n:33,b:'/qfhP8E/H1Bujpcrt1AzdduviLrsFjvBB/qqqv4BdPoAi5Ff/Mbl1KMW38LRRB6O0Bn/WlbEIBNckDksj7Wp18vgTkROqXIR0MO5lvN9HqKbmi3sokbNobdciGlzlxRjaMrB+mP+/IBU8MW/oWsrUERzkQuqiE/F0vNZ0ulkqfEEL/2I/r7exIA='},
  ig:{n:29,b:'/iEz/BPYEG6Edrt0VkXboz6uwXP5B/qqr+AHfQCWppUHgwRyU64EnBg7c2hpRuWcyg6DqTgR+7isyuI4VRAiJBpnrbjGAdWwOXxA+gBQbF/4gqpQVLUfulrPhdZjl66BiTsEe/Ev7qSZAA=='},
  wa:{n:25,b:'/ky/wXcQbqTrt17F26Yi7BIlB/qq/gGjAILl53LIz5mrb2UqDpMipg4vWIq4N3dwki2rbPoAdUQ/jKowRRE7oV+l0M8O6TgbBBGx/rKkgA=='}};
function qr(key){const q=QR[key];if(!q)return '';let bits='';atob(q.b).split('').forEach(c=>{bits+=c.charCodeAt(0).toString(2).padStart(8,'0')});
  let d='';for(let y=0;y<q.n;y++){let x=0;while(x<q.n){if(bits[y*q.n+x]==='1'){let w=1;while(x+w<q.n&&bits[y*q.n+x+w]==='1')w++;d+='M'+x+' '+y+'h'+w+'v1h-'+w+'z';x+=w}else x++}}
  const s=q.n+6;return '<svg width="116" height="116" viewBox="-3 -3 '+s+' '+s+'" role="img" aria-label="'+esc(t('رمز QR','QR code'))+'" shape-rendering="crispEdges"><path d="'+d+'" fill="#07251d"/></svg>'}

// ---------- نصائح صغيرة (عادات عملية عامة، بلا أحكام قانونية ولا أرقام) ----------
const TIPS=[
 ['رتّب مستنداتك الأساسية في مجلد واحد على هاتفك: السجل التجاري والرخصة وبطاقة المنشأة والهويات.','Keep your core documents in one folder on your phone: registration, licence, establishment card and IDs.'],
 ['صوّر المستند بإضاءة جيدة وعلى سطح مستوٍ، فالصورة الواضحة تختصر عليك مراجعة الطلب.','Photograph a document in good light on a flat surface. A clear image saves you a round of corrections.'],
 ['دوّن تاريخ انتهاء كل مستند في تقويمك قبل موعده بشهر على الأقل.','Put every document’s expiry date in your calendar at least a month ahead.'],
 ['قبل أي معاملة اسأل: ما المستندات المطلوبة، وما المدة التقريبية؟ ثم ابدأ.','Before any transaction ask: which documents are needed, and roughly how long will it take? Then start.'],
 ['احتفظ برقم كل طلب تقدّمه، فهو أسرع طريق لمتابعته.','Keep the reference number of every request you submit. It is the fastest way to follow it up.'],
 ['حدّث بيانات التواصل المسجلة لدى الجهات، لتصلك الإشعارات الرسمية في وقتها.','Keep your contact details up to date with the authorities, so official notices reach you on time.'],
 ['خصّص لكل معاملة مجلداً باسمها وتاريخها، لتجدها بسهولة بعد أشهر.','Give each transaction its own folder, named with its date, so you can find it months later.'],
 ['تأكد أن اسم المنشأة وعنوانها متطابقان في كل المستندات قبل التقديم.','Check that the company name and address match across all documents before you submit.'],
 ['اجعل شخصاً واحداً مسؤولاً عن متابعة المواعيد، حتى لا تضيع بين الجميع.','Make one person responsible for following deadlines, so they do not get lost between everyone.'],
 ['اطلب نسخة إلكترونية من أي مستند تستلمه، واحفظها في مكان آمن.','Ask for an electronic copy of every document you receive, and keep it somewhere safe.'],
 ['راجع تواريخ انتهاء إقامات الموظفين كل شهر، ولا تنتظر الأسبوع الأخير.','Review your staff residence expiry dates monthly. Do not wait for the last week.'],
 ['لا تترك المعاملة المتأخرة تتراكم، فالمتابعة المبكرة أيسر غالباً.','Do not let a late transaction pile up. Early follow-up is usually easier.'],
 ['اكتب أسئلتك قبل التواصل مع أي جهة، فهذا يوفر وقتك ووقت الموظف.','Write your questions down before contacting any authority. It saves your time and theirs.'],
 ['إن كان المستند باللغتين العربية والإنجليزية، فتحقق من تطابق الإملاء بينهما.','If a document is in both Arabic and English, check that the spelling matches in both.'],
 ['احتفظ بصورة من أي تفويض منحته لمن يتابع عنك، ومن مدته.','Keep a copy of any authorization you give to someone acting for you, and of its duration.'],
 ['اقرأ رسائل الجهات الرسمية كاملة قبل الرد، ففيها غالباً المطلوب منك بالتحديد.','Read official messages in full before replying. They usually say exactly what is asked of you.'],
 ['حين تجدّد مستنداً، حدّث تاريخه الجديد في تقويمك في اليوم نفسه.','When you renew a document, update its new date in your calendar the same day.'],
 ['اجمع المعاملات المتقاربة في دفعة واحدة لتوفير الوقت والجهد.','Group related transactions into one batch to save time and effort.'],
 ['تحقق من صلاحية جواز السفر قبل أي معاملة تعتمد عليه، فبعض الإجراءات قد تشترط مدة متبقية كافية.','Check your passport validity before any transaction that depends on it. Some procedures may require enough time remaining.'],
 ['اطلب إيصالاً رسمياً لكل مبلغ تدفعه لأي جهة، واحتفظ به.','Ask for an official receipt for every payment you make to any authority, and keep it.'],
 ['لا تشارك كلمات مرور حساباتك الحكومية مع أحد، فالتفويض الرسمي أنسب وأسلم.','Never share the passwords of your government accounts. A formal authorization is the safer way.'],
 ['احتفظ بنسخة من عقد الإيجار ومن توثيقه مع ملف المنشأة.','Keep a copy of the lease and its registration with the company file.'],
 ['عند فتح معاملة جديدة، دوّن التاريخ والجهة والمطلوب في سطر واحد.','When you open a new transaction, note the date, the authority and what is needed on a single line.'],
 ['قبل نهاية كل شهر، خصّص عشر دقائق لمراجعة المواعيد القادمة.','Before each month ends, take ten minutes to review the upcoming deadlines.'],
 ['اسأل في نهاية كل مراجعة: ما الخطوة التالية؟ لا الحالة الحالية فقط.','At the end of every follow-up ask: what is the next step? Not only what the status is.'],
 ['احفظ المستندات بصيغة PDF أو JPG واضحة وبحجم معقول، فبعض الأنظمة ترفض الملفات الضخمة.','Save documents as clear PDF or JPG files of a reasonable size. Some systems reject very large files.'],
 ['اجعل لكل منشأة ملفاً مرجعياً واحداً فيه أرقام السجل والرخصة والبطاقات المهمة.','Keep one reference sheet per company with its registration, licence and card numbers.'],
 ['اعرف ما تمارسه منشأتك فعلاً، وقارنه بنشاط الرخصة قبل أي تجديد.','Know what your business actually does, and compare it with the licensed activity before any renewal.'],
 ['سؤال بسيط اليوم قد يوفر عليك أسبوعاً من التأخير.','A simple question today can save you a week of delay.'],
 ['الاستعداد يبدأ بقائمة؛ جرّب «قائمة مستنداتي» قبل أي معاملة.','Readiness starts with a list. Try “My document checklist” before any transaction.']
];
function tipOfDay(shift){const d=new Date(),n=Math.floor(new Date(d.getFullYear(),d.getMonth(),d.getDate()).getTime()/864e5);return TIPS[((n+(shift||0))%TIPS.length+TIPS.length)%TIPS.length]}

// ---------- عميل الطلبات المشترك: نفس مسار نماذج الموقع (action:request) فيصل إلى سجل الطلبات والمستفسرين ----------
const KINDS={docs:['قائمة مستندات','Documents list'],ready:['جاهزية المنشأة','Readiness check'],follow:['متابعة التواصل','Follow-up']};
const PHONE_RE=/^(\+?974)?[3567]\d{7}$/;
// يقبل 8 أرقام أو مع 974/+974/00974 وأرقاماً هندية، ويعيد الأرقام الثمانية أو نصاً فارغاً
function normPhone(v){const d=String(v||'').replace(/[٠-٩]/g,c=>c.charCodeAt(0)-1632).replace(/[۰-۹]/g,c=>c.charCodeAt(0)-1776).replace(/\D/g,'').replace(/^00/,'').replace(/^974(?=\d{8}$)/,'');return PHONE_RE.test(d)?d:''}
async function lead(kind,o){const K=KINDS[kind]||[kind,kind];
  const text=(t(K[0],K[1])+'\n'+o.text).slice(0,2900);let sent=false,id='';
  if(CFG.API){const ac=window.AbortController?new AbortController():null,to=ac?setTimeout(()=>ac.abort(),15000):0;
    try{const r=await fetch(CFG.API,{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},signal:ac?ac.signal:undefined,
    body:JSON.stringify({action:'request',name:o.name,phone:o.phone,email:'',type:t(K[0],K[1]).slice(0,20),plan:'',contact:t('واتساب','WhatsApp'),when:'',
      services:text,codes:o.codes||[],lang:EN?'en':'ar',page:location.href,hp:o.hp||''})});
    const j=await r.json();sent=!!(j&&j.ok);id=(j&&j.id)||''}catch(e){}finally{if(to)clearTimeout(to)}}
  const wa='https://wa.me/'+WA+'?text='+encodeURIComponent(text+'\n'+t('الاسم: ','Name: ')+o.name+'\n'+t('الجوال: ','Mobile: ')+o.phone);
  track('bh_lead',{kind,sent});return {sent,id,wa}}
// نموذج مختصر (اسم وجوال وموافقة) يُرسم داخل حاوية ويُرسل عبر lead()
function leadBox(box,o){
  const id='bhL'+Math.random().toString(36).slice(2,7);
  box.className='bh-lead-box';
  box.innerHTML='<b>'+esc(o.title)+'</b>'+(o.intro?'<p class="bh-fine">'+esc(o.intro)+'</p>':'')+
   '<form novalidate><label>'+esc(t('الاسم','Name'))+'<input type="text" name="name" maxlength="120" autocomplete="name" required></label>'+
   '<label>'+esc(t('رقم الجوال','Mobile number'))+'<input type="tel" name="phone" maxlength="20" inputmode="tel" autocomplete="tel" dir="ltr" placeholder="+974 5xxx xxxx" required></label>'+
   '<label class="bh-hp" aria-hidden="true">hp<input type="text" name="hp" tabindex="-1" autocomplete="off"></label>'+
   '<label class="bh-agree full"><input type="checkbox" name="ok" required><span>'+esc(t('أوافق على ','I agree to the '))+'<a href="'+BASE+'privacy.html" target="_blank" rel="noopener">'+esc(t('سياسة الخصوصية','privacy policy'))+'</a>'+esc(t(' وعلى تواصل بصيرة معي بخصوص هذا الطلب فقط.',' and to Basira contacting me about this request only.'))+'</span></label>'+
   '<div class="full"><button class="bh-btn" type="submit">'+esc(o.cta)+'</button></div></form><p class="bh-out" role="status" aria-live="polite"></p>';
  const f=box.querySelector('form'),out=box.querySelector('.bh-out');
  f.addEventListener('submit',async ev=>{ev.preventDefault();
    const v=n=>String(f.elements[n].type==='checkbox'?(f.elements[n].checked?'1':''):f.elements[n].value||'').trim();
    const say=(m,c)=>{out.textContent=m;out.className='bh-out '+(c||'bad')};
    const name=v('name').slice(0,120),ph8=normPhone(v('phone')),phone=ph8?'+974 '+ph8.slice(0,4)+' '+ph8.slice(4):'';
    if(name.length<2)return say(t('اكتب الاسم من فضلك.','Please enter your name.'));
    if(!ph8)return say(t('اكتب رقم جوال قطري صحيحاً من 8 أرقام.','Please enter a valid 8-digit Qatar mobile number.'));
    if(!v('ok'))return say(t('يرجى الموافقة على سياسة الخصوصية.','Please agree to the privacy policy.'));
    const b=f.querySelector('button[type=submit]');b.disabled=true;say(t('جارٍ الإرسال…','Sending…'),'ok');
    const r=await lead(o.kind,{name,phone,text:o.text(),codes:o.codes?o.codes():[],hp:v('hp')});b.disabled=false;
    out.className='bh-out ok';out.textContent=r.sent?t('تم استلام طلبك'+(r.id?' برقم '+r.id:'')+'، وسنتواصل معك قريباً بإذن الله.','We received your request'+(r.id?' no. '+r.id:'')+' and will contact you shortly.')
      :t('جهّزنا رسالتك. اضغط الزر لإرسالها على واتساب.','Your message is ready. Tap the button to send it on WhatsApp.');
    const a=D.createElement('a');a.className='bh-btn sm ghost';a.target='_blank';a.rel='noopener';a.href=r.wa;a.textContent=t(r.sent?'تابع معنا على واتساب':'أرسل على واتساب',r.sent?'Continue on WhatsApp':'Send on WhatsApp');
    out.append(' ',a);if(r.sent)f.reset()})}

// ---------- لوحة المتابعة ----------
function waMsg(){return t('السلام عليكم، وصلتكم من موقع بصيرة وأرغب في الاستفسار.','Hello, I came from the Basira website and would like to ask.')}
function channels(){return [
  {k:'fb',name:t('فيسبوك','Facebook'),note:t('أدلة ونصائح منتظمة لمعاملاتك','Regular guides and tips for your paperwork'),cta:t('تابعنا','Follow us'),url:SOC.fb,qr:t('امسح الرمز بجوالك لتصل إلى صفحتنا','Scan with your phone to reach our page')},
  {k:'ig',name:t('إنستجرام','Instagram'),note:t('بطاقات مختصرة تُقرأ في دقيقة','Short cards you can read in a minute'),cta:t('تابعنا','Follow us'),url:SOC.ig,qr:t('امسح الرمز بجوالك لتفتح حسابنا','Scan with your phone to open our account')},
  {k:'wa',name:t('واتساب','WhatsApp'),note:t('اسأل مباشرة عن معاملتك','Ask about your transaction directly'),cta:t('راسلنا','Message us'),url:SOC.wa+'?text='+encodeURIComponent(waMsg()),qr:t('امسح الرمز لبدء محادثة معنا','Scan to start a chat with us')}]}
function followHTML(compact){
  const ch=channels(),tools=BASE+'tools.html';
  const items=ch.map(c=>'<li class="bh-c bh-'+c.k+'"><div class="bh-ch"><span class="bh-ico">'+IC[c.k]+'</span><div><b>'+esc(c.name)+'</b><small>'+esc(c.note)+'</small></div></div>'+
    '<a class="bh-btn'+(compact?' bh-cover':'')+'" href="'+esc(c.url)+'" target="_blank" rel="noopener" data-bh-t="follow" data-bh-k="'+c.k+'" '+(compact?'aria-label="'+esc(c.cta+' · '+c.name)+'"':'')+'>'+(compact?'':esc(c.cta)+' ›')+'</a>'+
    (compact?'':'<button type="button" class="bh-qrb" aria-expanded="false" data-qr="'+c.k+'">'+esc(t('أو امسح رمز QR','Or scan a QR code'))+'</button><div class="bh-qr" id="bhqr-'+c.k+'">'+qr(c.k)+'<span>'+esc(c.qr)+'</span></div>')+'</li>').join('');
  return '<div class="bh-wrap"><div class="bh-fhead"><p class="bh-eyebrow">'+esc(t('تابع بصيرة','Follow Basira'))+'</p><h2 id="bhFt">'+esc(compact?t('تابعنا لتصلك الأدلة والنصائح','Follow us for guides and tips'):t('ابقَ على اطلاع بلا عناء','Stay informed, without the effort'))+'</h2>'+
    (compact?'':'<p class="bh-lead">'+esc(t('أدلة مختصرة لمعاملاتك الحكومية، ونصائح تساعدك على تجنّب التأخير، وجديد خدماتنا. تصلك في المكان الذي تزوره كل يوم.','Short guides for your government paperwork, tips that help you avoid delays, and news of our services, delivered where you already are every day.'))+'</p>')+'</div>'+
    '<ul class="bh-chan">'+items+'</ul>'+
    '<p class="bh-foot"><a href="'+tools+'" data-bh-t="tools" data-bh-k="foot">'+esc(t('جرّب أدواتنا المجانية ›','Try our free tools ›'))+'</a><button type="button" id="bhShare">'+esc(t('شارك الموقع مع من يحتاجه','Share this site with someone who needs it'))+'</button></p></div>'}

function isDark(){try{if(getComputedStyle(D.documentElement).getPropertyValue('--surface').trim())return false;
  const m=(getComputedStyle(D.body).backgroundColor.match(/[\d.]+/g)||[]).map(Number);if(m.length<3)return false;
  const a=m.length>3?m[3]:1;if(a===0)return false;return (0.299*m[0]+0.587*m[1]+0.114*m[2])<110}catch(e){return false}}
function css(){if(D.getElementById('bhCss')||D.querySelector('link[href*="hooks.css"]'))return;
  const l=D.createElement('link');l.id='bhCss';l.rel='stylesheet';l.href=ROOT+'assets/hooks.css?v=20261204a';D.head.appendChild(l)}

function share(){const url=BASE||location.origin+'/';const txt=t('أدوات مجانية ونصائح لمتابعة معاملاتك الحكومية في قطر من بصيرة للمعاملات:','Free tools and tips for your government paperwork in Qatar, from Basira for Transactions:');
  track('bh_share',{});
  if(navigator.share){navigator.share({title:t('بصيرة للمعاملات','Basira for Transactions'),text:txt,url}).catch(()=>{});return}
  window.open('https://wa.me/?text='+encodeURIComponent(txt+' '+url),'_blank','noopener')}
function shareText(txt,url){track('bh_share',{});if(navigator.share){navigator.share({text:txt,url}).catch(()=>{});return}
  window.open('https://wa.me/?text='+encodeURIComponent(txt+(url?' '+url:'')),'_blank','noopener')}

function thanks(){return '<div class="bh-thanks"><span>'+esc(t('أفادتك الأداة؟ تابعنا ليصلك الجديد.','Did the tool help? Follow us to get what comes next.'))+'</span>'+
  '<a class="bh-btn sm ghost" href="'+SOC.fb+'" target="_blank" rel="noopener" data-bh-t="follow" data-bh-k="fb">'+esc(t('فيسبوك','Facebook'))+'</a>'+
  '<a class="bh-btn sm ghost" href="'+SOC.ig+'" target="_blank" rel="noopener" data-bh-t="follow" data-bh-k="ig">'+esc(t('إنستجرام','Instagram'))+'</a>'+
  '<a class="bh-btn sm ghost" href="'+SOC.wa+'?text='+encodeURIComponent(waMsg())+'" target="_blank" rel="noopener" data-bh-t="follow" data-bh-k="wa">'+esc(t('واتساب','WhatsApp'))+'</a></div>'}

function mountFollow(){if(D.getElementById('bhFollow')||SKIP||!D.body)return;
  const s=D.createElement('section');s.id='bhFollow';s.className='bh bh-follow'+((SERVICES_PAGE)?' compact':'');s.setAttribute('aria-labelledby','bhFt');
  if(isDark())s.dataset.bh='dark';s.innerHTML=followHTML(SERVICES_PAGE);
  const f=D.querySelector('footer');if(f&&f.parentNode)f.parentNode.insertBefore(s,f);else D.body.appendChild(s);
  s.addEventListener('click',e=>{const b=e.target.closest('.bh-qrb');if(b){const q=D.getElementById('bhqr-'+b.dataset.qr);const on=!q.classList.contains('on');q.classList.toggle('on',on);b.setAttribute('aria-expanded',on?'true':'false');return}
    if(e.target.closest('#bhShare'))share()})}

// ---------- ما يخص الزائر العائد (من بيانات جهازه فقط) ----------
// صيغ العدد الصحيحة: يوم واحد / يومين / 3–10 أيام / 11 فأكثر يوماً، ونقطة واحدة / نقطتين / نقاط / نقطة
const dAr=n=>{const m=n%100;return n===1?'يوم واحد':n===2?'يومين':(m>=3&&m<=10)?n+' أيام':(m===0||m===1)?n+' يوم':n+' يوماً'};
const dEn=n=>n+(n===1?' day':' days');
const pAr=n=>n===1?'نقطة واحدة':n===2?'نقطتين':n<=10?n+' نقاط':n+' نقطة';
const pEn=n=>n+(n===1?' point':' points');
const dayNum=iso=>{if(!/^\d{4}-\d{2}-\d{2}$/.test(String(iso||'')))return null;const m=String(iso).split('-').map(Number);const n=new Date();n.setHours(0,0,0,0);if(m[0]<n.getFullYear()-10||m[0]>n.getFullYear()+30)return null;const d=new Date(m[0],m[1]-1,m[2]);return d.getMonth()!==m[1]-1||d.getDate()!==m[2]?null:Math.round((d-n)/864e5)};   // تاريخ حقيقي بصيغة YYYY-MM-DD وضمن مدى معقول
function mine(){const out={renew:null,expired:null,open:0,ready:null};
  const r=lsGet('basira_renewals',[]);
  (Array.isArray(r)?r:[]).forEach(x=>{const n=dayNum(x&&x.e);if(n==null)return;const d=String(x.d||'').slice(0,40);
    if(n<0){if(!out.expired)out.expired={n,d,count:0};else if(n>out.expired.n){out.expired.n=n;out.expired.d=d}out.expired.count++}   // الأحدث انتهاءً
    else if(!out.renew||n<out.renew.n)out.renew={n,d}});
  const c=lsGet('basira_chk',{});
  if(c&&typeof c==='object'&&!Array.isArray(c))out.open=Object.keys(c).filter(k=>{const v=c[k];if(!v||!Array.isArray(v.d)||!(Number(v.n)>0))return false;const dn=new Set(v.d.filter(i=>Number.isInteger(i)&&i>=0)).size;return dn>0&&dn<Number(v.n)}).length;
  const rd=lsGet('basira_ready',[]);out.ready=Array.isArray(rd)&&rd.length&&rd[rd.length-1]&&typeof rd[rd.length-1]==='object'?rd[rd.length-1]:null;return out}
function chips(){const m=mine(),o=[],RH=BASE+'renewals.html';
  // لا يُعرض نص حرّ من تخزين الزائر هنا (قد يُستورد برابط مصطنع)، فالصياغة عامة والتفاصيل في صفحة المنبّه
  if(m.expired){const e=m.expired,n=-e.n;
    o.push({c:'bad',h:RH,x:e.count>1?t((e.count===2?'انتهى مستندان لديك':e.count<=10?'انتهت '+e.count+' مستندات':'انتهى '+e.count+' مستنداً')+'، وآخر انتهاء منذ '+dAr(n),e.count+' of your documents have expired, the latest '+dEn(n)+' ago'):t('انتهى أحد مستنداتك منذ '+dAr(n),'One of your documents expired '+dEn(n)+' ago')})}
  if(m.renew){const n=m.renew.n;
    if(n===0)o.push({c:'bad',h:RH,x:t('ينتهي أحد مستنداتك اليوم','One of your documents expires today')});
    else if(n<=30)o.push({c:'warn',h:RH,x:t('ينتهي أحد مستنداتك بعد '+dAr(n),'One of your documents expires in '+dEn(n))});
    else if(!m.expired)o.push({c:'',h:RH,x:t('مستنداتك سارية، وأقربها ينتهي بعد '+dAr(n),'Your documents are valid. The nearest expires in '+dEn(n))})}
  if(m.open){const n=m.open,ar=n===1?'لديك قائمة مستندات لم تكتمل':n===2?'لديك قائمتا مستندات لم تكتملا':'لديك '+n+(n<=10?' قوائم':' قائمة')+' مستندات لم تكتمل';
    o.push({c:'warn',h:BASE+'tools.html#docs',x:t(ar,'You have '+n+(n===1?' unfinished document checklist':' unfinished document checklists'))})}
  if(m.ready&&typeof m.ready.p==='number'&&isFinite(m.ready.p)){const rp=Math.max(0,Math.min(100,Math.round(m.ready.p)));o.push({c:'',h:BASE+'tools.html#ready',x:t('آخر نتيجة جاهزية لمنشأتك: '+rp+'%','Your last readiness result: '+rp+'%')})}
  return o}

// ---------- «ركن بصيرة» في الرئيسية ----------
function teaserHTML(){
  const seen=lsGet('basira_seen',0);lsSet('basira_seen',1);
  const cp=chips(),tip=tipOfDay();
  const retHtml=cp.length?'<div class="bh-ret" role="group" aria-label="'+esc(t('من بياناتك على هذا الجهاز','From your data on this device'))+'">'+cp.map(c=>'<a class="bh-chip '+c.c+'" href="'+esc(c.h)+'"><i></i>'+c.x+'</a>').join('')+'</div>':'';
  const card=(ic,h,b,s)=>'<a class="bh-tc" href="'+h+'" data-bh-t="tool" data-bh-k="'+esc(b)+'"><span class="bh-ico">'+IC[ic]+'</span><b>'+esc(b)+'</b><span>'+esc(s)+'</span><em>'+esc(t('افتح الأداة ›','Open the tool ›'))+'</em></a>';
  return '<div class="bh-wrap"><div class="bh-thead"><p class="bh-eyebrow">'+esc(seen?t('أهلاً بعودتك إلى ركن بصيرة','Welcome back to the Basira corner'):t('ركن بصيرة','The Basira corner'))+'</p>'+
    '<h2 id="bhTeaseH">'+esc(t('أدوات مجانية تختصر عليك الطريق','Free tools that shorten the way'))+'</h2>'+
    '<p>'+esc(t('جهّز مستنداتك، وراقب مواعيد التجديد، واعرف أين يحتاج ملفك إلى متابعة. كل ذلك على جهازك، بلا تسجيل ولا مقابل.','Get your documents ready, watch your renewal dates and see where your file needs attention. All on your device, with no sign-up and no charge.'))+'</p></div>'+retHtml+
    '<div class="bh-cards">'+card('list',BASE+'tools.html#docs',t('قائمة مستنداتي','My document checklist'),t('اختر المعاملة، وضع علامة على ما جهّزته، وأكمل لاحقاً.','Pick the transaction, tick what you have ready and finish later.'))+
    card('bell',BASE+'renewals.html',t('منبّه التجديدات','Renewals reminder'),t('سجّل تاريخ انتهاء مستنداتك، ثم أضف ملف التذكير إلى تقويم جوالك فينبّهك قبل الموعد.','Record your expiry dates, then add the reminder file to your phone calendar so it alerts you ahead of time.'))+
    card('gauge',BASE+'tools.html#ready',t('اختبار جاهزية منشأتك','Business readiness check'),t('عشرة أسئلة قصيرة تكشف ما يحتاج متابعة في ملفك.','Ten short questions that show what needs attention in your file.'))+'</div>'+
    '<div class="bh-tip"><span class="bh-spark">'+IC.spark+'</span><div><b>'+esc(t('فائدة اليوم','Today’s tip'))+'</b><p>'+esc(t(tip[0],tip[1]))+'</p></div></div>'+
    '<a class="bh-all" href="'+BASE+'tools.html" data-bh-t="tools" data-bh-k="home">'+esc(t('كل الأدوات المجانية ›','All free tools ›'))+'</a></div>'}
function mountTeaser(){if(!HOME||SKIP||D.getElementById('bhTease')||!D.body)return;
  const s=D.createElement('section');s.id='bhTease';s.className='bh bh-tease';s.setAttribute('aria-labelledby','bhTeaseH');if(isDark())s.dataset.bh='dark';s.innerHTML=teaserHTML();
  const spa=D.querySelector('#tiles .wrap');                         // الرئيسية الكاملة: داخل قسم البطاقات فيختفي معه عند فتح قسم آخر
  const dark=D.querySelector('section[aria-labelledby="start"]');   // الرئيسية الداكنة
  if(spa){spa.appendChild(s)}
  else if(dark&&dark.parentNode){dark.parentNode.insertBefore(s,dark.nextSibling)}
  else{const f=D.querySelector('footer');if(f&&f.parentNode)f.parentNode.insertBefore(s,f)}}

// ---------- قياس نقرات المحفزات ----------
D.addEventListener('click',e=>{const a=e.target.closest&&e.target.closest('[data-bh-t]');if(a)track('bh_'+a.dataset.bhT,{k:a.dataset.bhK||''})},true);

function run(){css();
  // الرسم بعد وصول ملف التنسيق حتى لا يظهر المحتوى بلا تنسيق لحظة
  const l=D.querySelector('link[href*="hooks.css"]');let done=false;const go=()=>{if(done)return;done=true;mountTeaser();mountFollow()};
  if(!l||l.sheet)go();else{l.addEventListener('load',go);l.addEventListener('error',go);setTimeout(go,6000)}}
window.BH={EN,t,esc,track,lsGet,lsSet,ROOT,BASE,WA,SOC,IC,qr,TIPS,tipOfDay,lead,leadBox,thanks,share,shareText,dayNum,mine,chips,PHONE_RE,normPhone,dAr,dEn,pAr,pEn};
if(D.readyState==='loading')D.addEventListener('DOMContentLoaded',run);else run();
})();
