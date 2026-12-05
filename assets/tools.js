'use strict';
// صفحة «ركن بصيرة» (tools.html): قائمة مستنداتي، واختبار جاهزية المنشأة، وفائدة اليوم.
// لا أسعار هنا. المستندات والمدد تُقرأ من كتالوج الموقع نفسه (DATA وDETAILS)، ويُحذف قبل العرض كل سطر فيه مبلغ أو ذكر لأتعاب بصيرة أو سعرها أو وحدة تسعيرها.
// ما يختاره الزائر ويحفظه يبقى على جهازه (localStorage)، ولا يُرسل شيء إلا بضغطة «أرسل» بعد موافقة صريحة.
(function(){
const B=window.BH;if(!B)return;
const {EN,t,esc,track,lsGet,lsSet,BASE,ROOT,WA,IC}=B;
const D=document,$=id=>D.getElementById(id);
const DT=typeof DATA!=='undefined'?DATA:{G:[],SETUP:[]},DET=window.DETAILS||(typeof DETAILS!=='undefined'?DETAILS:{});
const FEE=/(\d[\d,.]*\s*(ر\.?\s?ق|ريال|QAR|QR|riyals?)|\b(QAR|QR)\s*\d)/i;
const PRICEY=/(أتعاب|اتعاب|السعر المذكور|رسوم المكتب|عمولة|price shown|starting rate|fee is per|basira.{0,3}s fee|our fees?\b|office fees?|agent fees|fees are not included|وحدة التسعير|وحدة تسعير|pricing units?)/i;
const bad=x=>FEE.test(x)||PRICEY.test(x);
const noQual=x=>String(x||'').replace(/\s*[\(（][^)）]*(لكل |per |each)[^)）]*[\)）]/gi,'').trim();   // «(لكل صنف، تشمل 5 منافذ)» وحدة تسعيرية لا تظهر في القائمة
const docFix=x=>x.replace(/^بيانات الدخول إلى منصة ضريبة أو تفويض بها$/,'تفويض رسمي للوصول إلى منصة ضريبة (دون مشاركة كلمة المرور)').replace(/^Dhareeba access details or delegated access$/,'Formal delegation of access to Dhareeba (never share your password)');
const norm=s=>String(s||'').toLowerCase().replace(/[ً-ْـ]/g,'').replace(/[أإآٱ]/g,'ا').replace(/ة/g,'ه').replace(/ى/g,'ي').replace(/licen[sc]/g,'licenc').replace(/residen(?:ce|cy)/g,'residence').replace(/centre/g,'center').replace(/\s+/g,' ').trim();
const L=EN?'en':'ar';
const num=n=>String(n);
const today=()=>{const d=new Date();return new Date(d.getFullYear(),d.getMonth(),d.getDate()).getTime()};
const ago=ts=>{const n=Math.round((today()-new Date(new Date(ts).getFullYear(),new Date(ts).getMonth(),new Date(ts).getDate()).getTime())/864e5);return n<=0?t('اليوم','today'):n===1?t('أمس','yesterday'):t('قبل '+B.dAr(n),B.dEn(n)+' ago')};

// ================= الأداة 1: قائمة مستنداتي =================
const ENT=(DET._entities)||{};
const SV=[];
(DT.G||[]).forEach(g=>g[2].forEach(s=>SV.push({c:s[0],n:s[1],g:g[0],gn:g[1]})));
(DT.SETUP||[]).forEach(s=>SV.push({c:s[0],n:s[1],g:'ST',gn:t('باقات التأسيس','Company setup')}));
SV.forEach(s=>{const d=DET[s.c]||{},a=d.ar||{},e=d.en||{};
  s.name=noQual(EN?(e.name||s.n):s.n);s.gname=EN?(ENT[s.g]||s.gn):s.gn;
  const pick=k=>{const v=EN?(e[k]!=null?e[k]:a[k]):a[k];return v};
  s.docs=(pick('docs')||[]).map(x=>docFix(String(x).trim())).filter(x=>x&&!bad(x));
  s.time=bad(pick('time')||'')?'':String(pick('time')||'').trim();
  s.note=bad(pick('note')||'')?'':String(pick('note')||'').trim();
  s.about=bad(pick('about')||'')?'':String(pick('about')||'').trim();
  s.key=norm(s.name+' '+s.n+' '+s.c)});
const SVL=SV.filter(s=>s.docs.length);
const byCode=c=>SVL.find(s=>s.c===c);
const store=()=>{const v=lsGet('basira_chk',{});return v&&typeof v==='object'&&!Array.isArray(v)?v:{}};
const saveStore=o=>{const k=Object.keys(o).sort((a,b)=>((o[b]&&o[b].t)||0)-((o[a]&&o[a].t)||0));k.slice(14).forEach(x=>delete o[x]);lsSet('basira_chk',o)};
let cur='',own=0;
const mot=()=>matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth';
// طباعة أداة واحدة فقط؛ تُزال علامة الطباعة بعد afterprint، وبمؤقت احتياطي إن لم يصل الحدث (بعض المتصفحات المدمجة)
const printTool=id=>{const tool=$(id);if(!tool)return;D.querySelectorAll('.bh-tool.bh-pr').forEach(x=>x.classList.remove('bh-pr'));tool.dataset.brand=t('بصيرة للمعاملات · baseeratactions.com','Basira for Transactions · baseeratactions.com');tool.classList.add('bh-pr');D.body.classList.add('bh-printing');let tm;const off=()=>{clearTimeout(tm);D.body.classList.remove('bh-printing');tool.classList.remove('bh-pr');removeEventListener('afterprint',off)};addEventListener('afterprint',off);tm=setTimeout(off,120000);setTimeout(()=>{try{print()}catch(e){off()}},50)};
const docsAr=n=>n===1?'مستند واحد':n===2?'مستندين':n<=10?n+' مستندات':n+' مستنداً';
// قوائم محفوظة لخدمة تغيّر عدد مستنداتها (أو فارغة) تُحذف حتى لا تنتقل العلامات إلى مستند آخر
function migrate(){const o=store();let ch=0;Object.keys(o).forEach(k=>{const s=byCode(k),r=o[k];if(!s)return;if(!r||!Array.isArray(r.d)||!r.d.length||(r.n!=null&&Number(r.n)!==s.docs.length)){delete o[k];ch=1}});if(ch)lsSet('basira_chk',o)}
const clearHash=()=>{if(/^#docs=/.test(location.hash)){try{history.replaceState(null,'',location.pathname+location.search)}catch(e){}}};
const setHash=c=>{if(location.hash!=='#docs='+c){try{history.replaceState(null,'','#docs='+c)}catch(e){own=1;location.hash='docs='+c}}};   // اختيار الزائر لا يضيف خطوة في سجل المتصفح
function fillG(){const g=$('docsG');if(!g)return;const seen=[];SVL.forEach(s=>{if(!seen.some(x=>x.g===s.g))seen.push({g:s.g,n:s.gname})});
  g.innerHTML='<option value="">'+esc(t('كل الجهات','All authorities'))+'</option>'+seen.map(x=>'<option value="'+esc(x.g)+'">'+esc(x.n)+'</option>').join('')}
function fillS(keep){const s=$('docsS');if(!s)return;const g=$('docsG').value,q=norm($('docsQ').value);
  const list=SVL.filter(x=>(!g||x.g===g)&&(!q||x.key.includes(q)));
  s.innerHTML='<option value="">'+esc(list.length?t('اختر المعاملة','Choose the transaction'):t('لا نتائج، جرّب كلمة أخرى','No results, try another word'))+'</option>'+
    list.map(x=>'<option value="'+esc(x.c)+'">'+esc(x.name)+'</option>').join('');
  if(keep&&list.some(x=>x.c===keep))s.value=keep}
function savedBar(){const bar=$('docsSaved');if(!bar)return;const st=store();
  const cnt=k=>{const s=byCode(k);return s&&st[k]&&Array.isArray(st[k].d)?new Set(st[k].d.filter(i=>Number.isInteger(i)&&i>=0&&i<s.docs.length)).size:0};
  const ks=Object.keys(st).filter(k=>cnt(k)>0).sort((a,b)=>(st[b].t||0)-(st[a].t||0)).slice(0,6);
  if(!ks.length){bar.hidden=true;bar.innerHTML='';return}
  bar.hidden=false;bar.innerHTML='<b>'+esc(t('قوائمك المحفوظة على هذا الجهاز:','Your lists saved on this device:'))+'</b>'+
   ks.map(k=>{const s=byCode(k),d=cnt(k);return '<button type="button" data-open="'+esc(k)+'">'+esc(s.name)+'<small>'+d+'/'+s.docs.length+'</small></button>'}).join('')}
function listText(s,ticks){const url=ROOT+(EN?'en/':'')+'services/'+s.c+'.html';
  return t('مستندات «'+s.name+'» من بصيرة للمعاملات:','Documents for “'+s.name+'” from Basira for Transactions:')+'\n'+
   s.docs.map((d,i)=>(ticks.includes(i)?'☑ ':'☐ ')+d).join('\n')+(s.time?'\n'+t('المدة: ','Time: ')+s.time:'')+'\n'+t('قائمة إرشادية، وقد تطلب الجهة المختصة مستندات إضافية.','Indicative list; the authority may ask for additional documents.')+'\n'+url}
function showDocs(code,quiet){const out=$('docsOut');if(!out)return;const s=byCode(code);cur=s?s.c:'';
  if(!s){out.innerHTML='<div class="bh-empty">'+esc(t('اختر معاملة لتظهر مستنداتها المطلوبة. يمكنك أيضاً البحث بالاسم.','Choose a transaction to see its required documents. You can also search by name.'))+'</div>';return}
  const st=store(),rec=st[s.c]||{d:[]};let ticks=[...new Set((Array.isArray(rec.d)?rec.d:[]).filter(i=>Number.isInteger(i)&&i>=0&&i<s.docs.length))];
  const url=BASE+'services/'+s.c+'.html';
  const waAsk='https://wa.me/'+WA+'?text='+encodeURIComponent(t('السلام عليكم، أرغب في تجهيز معاملة: '+s.name+' ('+s.c+').','Hello, I would like help with: '+s.name+' ('+s.c+').'));
  out.innerHTML='<div class="bh-sv" id="docsCard"><div><h3>'+esc(s.name)+'</h3><div class="meta"><span>'+esc(s.gname)+'</span>'+(s.time?'<span><b>'+esc(t('المدة: ','Time: '))+'</b>'+esc(s.time)+'</span>':'')+'</div></div>'+
   (s.about?'<p>'+esc(s.about)+'</p>':'')+
   '<div class="bh-prog" role="progressbar" aria-label="'+esc(t('تقدّم تجهيز المستندات','Document preparation progress'))+'" aria-valuemin="0" aria-valuemax="'+s.docs.length+'" aria-valuenow="0"><span></span></div><p class="bh-pt" aria-live="polite"></p>'+
   '<ul class="bh-list">'+s.docs.map((d,i)=>'<li><label class="bh-ck"><input type="checkbox" data-i="'+i+'"'+(ticks.includes(i)?' checked':'')+'><span class="bh-box">'+IC.check+'</span><span>'+esc(d)+'</span></label></li>').join('')+'</ul>'+
   (s.note?'<p class="bh-note">'+esc(s.note)+'</p>':'')+'<p class="bh-fine">'+esc(t('قائمة إرشادية، وقد تطلب الجهة المختصة مستندات إضافية. المرجع هو الجهة الحكومية.','An indicative list: the authority may ask for additional documents. The government authority is the reference.'))+'</p>'+
   '<div id="docsDone"></div>'+
   '<div class="bh-acts"><button type="button" class="bh-btn sm" data-a="copy">'+esc(t('انسخ القائمة','Copy the list'))+'</button><button type="button" class="bh-btn sm ghost" data-a="share">'+esc(t('شاركها','Share it'))+'</button><button type="button" class="bh-btn sm ghost" data-a="print">'+esc(t('اطبعها أو احفظها PDF','Print or save as PDF'))+'</button><button type="button" class="bh-btn sm ghost" data-a="reset">'+esc(t('امسح علاماتي','Clear my ticks'))+'</button></div>'+
   '<div class="bh-acts"><a class="bh-btn sm ghost" href="'+esc(url)+'">'+esc(t('صفحة الخدمة كاملة','Full service page'))+'</a><a class="bh-btn sm ghost" href="'+esc(waAsk)+'" target="_blank" rel="noopener" data-bh-t="wa" data-bh-k="docs">'+esc(t('اسألنا على واتساب','Ask us on WhatsApp'))+'</a><button type="button" class="bh-btn sm" data-a="ask">'+esc(t('أريد أن تجهّزوها لي','Please prepare it for me'))+'</button></div>'+
   '<div id="docsLead"></div></div>';
  const card=$('docsCard'),bar=card.querySelector('.bh-prog'),pt=card.querySelector('.bh-pt');
  const paint=()=>{const n=ticks.length,all=s.docs.length;bar.firstElementChild.style.width=Math.round(n/all*100)+'%';bar.setAttribute('aria-valuenow',n);
    pt.innerHTML=esc(t('تم تجهيز ','Ready: '))+'<b>'+n+'</b> '+esc(t('من '+all,'of '+all));
    const dn=$('docsDone');dn.innerHTML=n===all?'<div class="bh-done"><span class="bh-ico">'+IC.check+'</span><div><b>'+esc(t('اكتملت قائمتك','Your list is complete'))+'</b><span>'+esc(t('علّمتَ كل مستندات القائمة على أنها جاهزة. ويسعدنا أن نتولى التقديم والمتابعة عنك إن أحببت.','You have marked every document on the list as ready. If you wish, we can submit and follow up for you.'))+'</span></div></div>'+B.thanks():''};
  const persist=()=>{const o=store();if(ticks.length){o[s.c]={t:Date.now(),n:s.docs.length,d:ticks.slice().sort((a,b)=>a-b)}}else delete o[s.c];saveStore(o);savedBar()};
  paint();
  card.addEventListener('change',e=>{const i=+e.target.dataset.i;if(isNaN(i))return;ticks=e.target.checked?[...new Set([...ticks,i])]:ticks.filter(x=>x!==i);paint();persist();if(ticks.length===s.docs.length)track('bh_docs_done',{})});
  card.addEventListener('click',e=>{const a=e.target.closest('[data-a]');if(!a)return;const act=a.dataset.a;
    if(act==='copy'){const tx=listText(s,ticks),lbl=t('انسخ القائمة','Copy the list');
      const fin=ok=>{a.textContent=ok?t('تم النسخ ✓','Copied ✓'):t('تعذّر النسخ، انسخ القائمة يدوياً','Could not copy, please copy it by hand');clearTimeout(a._t);a._t=setTimeout(()=>{a.textContent=lbl},2400)};
      (navigator.clipboard&&navigator.clipboard.writeText?navigator.clipboard.writeText(tx):Promise.reject()).then(()=>fin(true),()=>{let ok=false;const ta=D.createElement('textarea');ta.value=tx;ta.setAttribute('readonly','');ta.style.cssText='position:fixed;top:0;left:0;width:1px;height:1px;opacity:0;font-size:16px';D.body.appendChild(ta);try{ta.focus({preventScroll:true});ta.select();ta.setSelectionRange(0,tx.length);ok=D.execCommand('copy')}catch(x){}ta.remove();try{a.focus({preventScroll:true})}catch(x){}fin(ok)});track('bh_docs_copy',{})}
    else if(act==='share'){B.shareText(listText(s,ticks),'')}
    else if(act==='print'){printTool('docs')}
    else if(act==='reset'){ticks=[];card.querySelectorAll('input[type=checkbox]').forEach(x=>x.checked=false);paint();persist()}
    else if(act==='ask'){const box=$('docsLead');if(box.dataset.on){box.innerHTML='';box.className='';delete box.dataset.on;return}box.dataset.on=1;
      B.leadBox(box,{kind:'docs',title:t('نجهّز لك المعاملة','We prepare it for you'),intro:t('اترك اسمك ورقمك، وسنتواصل معك لنؤكد المطلوب. إرسال الطلب لا يترتب عليه أي التزام.','Leave your name and number and we will contact you to confirm what is needed. Sending this request carries no obligation.'),cta:t('أرسل طلبي','Send my request'),
        text:()=>t('المعاملة: ','Transaction: ')+s.name+' ('+s.c+')\n'+(ticks.length?t('جهّزتُ '+ticks.length+' من '+docsAr(s.docs.length)+'.','Ready: '+ticks.length+' of '+s.docs.length+(s.docs.length===1?' document.':' documents.')):t('أحتاج مساعدتكم في تجهيز المستندات.','I would like help preparing the documents.')),codes:()=>[s.c]})}
  });
  if(!quiet)track('bh_docs_open',{})}
function initDocs(){if(!$('docs'))return;migrate();fillG();fillS();savedBar();showDocs('',true);
  $('docsG').addEventListener('change',()=>{fillS();showDocs('',true);clearHash()});
  $('docsQ').addEventListener('input',()=>{fillS(cur);if(cur&&$('docsS').options.length<=1){showDocs('',true);clearHash()}});   // تبقى البطاقة أثناء الكتابة ما دام في البحث نتائج
  $('docsS').addEventListener('change',e=>{if(e.target.value)setHash(e.target.value);else clearHash();showDocs(e.target.value)});
  $('docsSaved').addEventListener('click',e=>{const b=e.target.closest('[data-open]');if(!b)return;$('docsG').value='';$('docsQ').value='';fillS(b.dataset.open);$('docsS').value=b.dataset.open;setHash(b.dataset.open);showDocs(b.dataset.open)})}

// ================= الأداة 2: اختبار جاهزية المنشأة =================
const Q=[
 {q:['السجل التجاري ساري، وأعرف تاريخ انتهائه.','The commercial registration is valid and I know its expiry date.'],l:['السجل التجاري','Commercial registration'],s:['سجّل تاريخ الانتهاء في «منبّه التجديدات»، وجدّد قبل الموعد بوقت كافٍ.','Record the expiry date in the Renewals reminder and renew well before it.'],c:'MC-03',r:1},
 {q:['الرخصة التجارية سارية وتطابق ما نمارسه فعلاً.','The trade licence is valid and matches what we actually do.'],l:['الرخصة التجارية ونشاطها','Trade licence and its activity'],s:['قارن نشاط الرخصة بما تمارسه فعلاً، وحدّث ما يحتاج تعديلاً.','Compare the licensed activity with what you actually do, and update whatever needs it.'],c:'MC-07',r:1},
 {q:['بطاقة المنشأة وبيانات الاتصال المسجلة لدى الجهات محدّثة.','The establishment card and the contact details registered with the authorities are up to date.'],l:['بطاقة المنشأة وبيانات الاتصال','Establishment card and contact details'],s:['راجع بيانات المنشأة المسجلة وحدّثها، لتصلك الإشعارات الرسمية في وقتها.','Review the registered details and update them so official notices reach you on time.'],c:'MI-02',r:1},
 {q:['عقد إيجار المقر ساري ومسجّل.','The premises lease is valid and registered.'],l:['عقد إيجار المقر','Premises lease'],s:['تأكد من مدة العقد وتوثيقه، وسجّل موعد انتهائه.','Check the lease term and its registration, and record its end date.'],c:'MB-01',r:1},
 {q:['عضوية الغرفة سارية، إن كان نشاطك يتطلبها.','Chamber membership is valid, if your activity requires it.'],l:['عضوية الغرفة','Chamber membership'],s:['راجع صلاحية العضوية وموعد تجديدها.','Check the membership validity and its renewal date.'],c:'QC-01',r:1,na:1},
 {q:['إقامات الموظفين سارية، ومواعيد انتهائها معروفة.','Staff residence permits are valid and their expiry dates are known.'],l:['إقامات الموظفين','Staff residence permits'],s:['اجمع تواريخ انتهاء الإقامات في قائمة واحدة، وراجعها كل شهر.','Gather all residence expiry dates in one list and review it every month.'],c:'MI-05',r:1,na:1},
 {q:['البطاقات الصحية والفحوص الطبية للعاملين سارية حيثما تلزم.','Health cards and medical checks for staff are valid where required.'],l:['البطاقات الصحية والفحوص','Health cards and medical checks'],s:['راجع تواريخ البطاقات الصحية والفحوص، وجدّد ما اقترب موعده.','Review the health card and medical check dates and renew what is close.'],c:'MH-02',r:1,na:1},
 {q:['شهادات نشاطنا (مثل الدفاع المدني أو الأغذية) سارية إن كانت تخصنا.','Our activity certificates (such as civil defence or food) are valid, if they apply to us.'],l:['شهادات النشاط','Activity certificates'],s:['حدّد الشهادات التي يتطلبها نشاطك، وسجّل مواعيد تجديدها.','Identify the certificates your activity requires and record their renewal dates.'],c:'CD-02',r:1,na:1},
 {q:['يوجد شخص محدّد مسؤول عن متابعة المعاملات والمواعيد.','One specific person is responsible for following up transactions and deadlines.'],l:['مسؤول المتابعة','Person in charge of follow-up'],s:['حدّد من يتابع المواعيد. وإن أردت أن نتولى المتابعة عنك، فتعرّف على الإدارة والإشراف.','Decide who follows the deadlines. If you would like us to follow them for you, see Management and supervision.'],m:1},
 {q:['نحتفظ بنسخ إلكترونية مرتبة من المستندات الأساسية.','We keep tidy electronic copies of the core documents.'],l:['نسخ المستندات الإلكترونية','Electronic copies of documents'],s:['اجمع المستندات الأساسية في مجلد واحد بأسماء واضحة، واحتفظ بنسخة احتياطية.','Gather the core documents in one folder with clear names, and keep a backup.']}
];
const OPT=[[1,t('نعم','Yes')],[.5,t('لست متأكداً','Not sure')],[0,t('لا','No')]],NA=['n',t('لا ينطبق','Not applicable')];   // «لا ينطبق» للأسئلة الشرطية فلا تُحتسب ضدك
function initReady(){const f=$('readyForm');if(!f)return;
  const pv=lsGet('basira_ready_a',[]),prev=Array.isArray(pv)?pv:[];
  f.innerHTML='<div class="bh-qs">'+Q.map((x,i)=>'<fieldset class="bh-q"><legend><span>'+(i+1)+'</span>'+esc(t(x.q[0],x.q[1]))+'</legend><div class="bh-opts">'+
    (x.na?OPT.concat([NA]):OPT).map(o=>'<label><input type="radio" name="q'+i+'" value="'+o[0]+'"'+(prev[i]===o[0]?' checked':'')+' required><span>'+esc(o[1])+'</span></label>').join('')+'</div></fieldset>').join('')+'</div>'+
    '<div class="bh-acts" style="margin-top:14px"><button type="submit" class="bh-btn" id="readyGo">'+esc(t('اعرض نتيجتي','Show my result'))+'</button><button type="button" class="bh-btn ghost" id="readyReset">'+esc(t('ابدأ من جديد','Start over'))+'</button></div>';
  const meter=$('readyMeter');
  const vals=()=>Q.map((x,i)=>{const r=f.querySelector('input[name="q'+i+'"]:checked');return r?(r.value==='n'?'n':+r.value):null});
  const upd=()=>{const v=vals(),n=v.filter(x=>x!==null).length;meter.textContent=n===Q.length?t('أجبت عن كل الأسئلة. اضغط «اعرض نتيجتي».','All questions answered. Press “Show my result”.'):t('أجبت عن '+n+' من '+Q.length,'Answered '+n+' of '+Q.length);$('readyGo').disabled=n<Q.length};
  f.addEventListener('change',upd);upd();
  $('readyReset').addEventListener('click',()=>{f.querySelectorAll('input[type=radio]').forEach(r=>r.checked=false);$('readyOut').innerHTML='';upd();lsSet('basira_ready_a',[])});
  f.addEventListener('submit',e=>{e.preventDefault();const v=vals();if(v.some(x=>x===null)){upd();return}result(v)});
  const h=lsGet('basira_ready',[]);if(Array.isArray(h)&&h.length&&prev.length===Q.length){meter.textContent+=' '+t('(آخر إجاباتك محفوظة على هذا الجهاز، عدّلها إن تغيّر شيء)','(your last answers are saved on this device; change any that moved)')}}
function result(v){const out=$('readyOut');const ap=v.filter(x=>x!=='n'),na=v.length-ap.length,score=ap.reduce((a,b)=>a+b,0),p=ap.length?Math.round(score/ap.length*100):0;
  const hist=lsGet('basira_ready',[]);const lh=Array.isArray(hist)&&hist.length?hist[hist.length-1]:null,last=lh&&typeof lh.p==='number'&&lh.p>=0&&lh.p<=100&&typeof lh.t==='number'&&lh.t>946684800000&&lh.t<=Date.now()+864e5?{p:lh.p,t:lh.t}:null;
  const nh=(Array.isArray(hist)?hist:[]).concat([{t:Date.now(),p}]).slice(-8);lsSet('basira_ready',nh);lsSet('basira_ready_a',v);
  const band=p>=80?'':p>=50?'mid':'low';
  const H=p>=80?[t('إجاباتك تشير إلى وضع جيد','Your answers point to a good position'),t('حافظ على هذا المستوى، وراقب مواعيد التجديد في «منبّه التجديدات».','Keep it up, and watch your renewal dates in the Renewals reminder.')]
    :p>=50?[t('وضع جيد مع نقاط تحتاج متابعة','Good, with a few points to follow up'),t('رتّب النقاط أدناه واحدة تلو الأخرى، وقد تتحسن النتيجة سريعاً.','Work through the points below one by one and the result may improve quickly.')]
    :[t('إجاباتك تشير إلى أن ملفك يستحق ترتيباً قريباً','Your answers suggest your file deserves attention soon'),t('لا داعي للقلق. ابدأ بالنقاط أدناه واحدة تلو الأخرى، ونحن بجانبك إن احتجت.','No need to worry. Start with the points below one by one, and we are here if you need us.')];
  const C=2*Math.PI*50,off=C*(1-p/100);
  const gaps=Q.map((x,i)=>({x,i,v:v[i]})).filter(o=>o.v!=='n'&&o.v<1).sort((a,b)=>a.v-b.v||a.i-b.i);
  const trend=last&&Date.now()-last.t>6e4?'<p class="bh-trend">'+esc(p>last.p?t('تحسّنت بمقدار '+B.pAr(p-last.p)+' منذ آخر مرة ('+ago(last.t)+').','You improved by '+B.pEn(p-last.p)+' since last time ('+ago(last.t)+').')
      :p<last.p?t('انخفضت '+B.pAr(last.p-p)+' عن آخر مرة ('+ago(last.t)+'). لا بأس، فقد يعيدها تحديث ما تغيّر.','Down '+B.pEn(last.p-p)+' from last time ('+ago(last.t)+'). That is fine; updating what changed may bring it back.')
      :t('النتيجة نفسها كآخر مرة ('+ago(last.t)+').','The same as last time ('+ago(last.t)+').'))+'</p>':'';
  const steps=gaps.map(o=>{const x=o.x,link=[];
    if(x.c&&byCode(x.c))link.push('<a class="bh-btn sm ghost" href="#docs='+esc(x.c)+'" data-go="'+esc(x.c)+'">'+esc(t('اعرف المطلوب','See what is needed'))+'</a>');
    else if(x.c)link.push('<a class="bh-btn sm ghost" href="'+BASE+'services/'+esc(x.c)+'.html">'+esc(t('صفحة الخدمة','Service page'))+'</a>');
    if(x.r)link.push('<a class="bh-btn sm ghost" href="'+BASE+'renewals.html">'+esc(t('أضف الموعد إلى المنبّه','Add the date to the reminder'))+'</a>');
    if(x.m)link.push('<a class="bh-btn sm ghost" href="'+BASE+'management.html">'+esc(t('الإدارة والإشراف','Management and supervision'))+'</a>');
    return '<li class="'+(o.v===0?'lo':'')+'"><b>'+esc(t(x.l[0],x.l[1]))+(o.v===0?'':' · '+esc(t('تحقق منه','worth checking')))+'</b><p>'+esc(t(x.s[0],x.s[1]))+'</p>'+(link.length?'<div class="bh-acts">'+link.join('')+'</div>':'')+'</li>'}).join('');
  out.innerHTML='<div class="bh-res" id="readyCard"><div class="bh-gauge '+band+'"><svg viewBox="0 0 120 120" role="img" aria-label="'+esc(t('نسبة الجاهزية '+p+'%','Readiness '+p+'%'))+'"><circle class="g-bg" cx="60" cy="60" r="50" fill="none" stroke-width="12"/><circle class="g-fg" cx="60" cy="60" r="50" fill="none" stroke-width="12" stroke-linecap="round" stroke-dasharray="'+C.toFixed(2)+'" stroke-dashoffset="'+C.toFixed(2)+'" transform="rotate(-90 60 60)"/><text x="60" y="68" text-anchor="middle" font-size="30">'+p+'%</text></svg>'+
    '<div><h3>'+esc(H[0])+'</h3><p>'+esc(H[1])+'</p>'+trend+'</div></div>'+
    (gaps.length?'<div><b>'+esc(t('ما نقترحه عليك الآن','What we suggest now'))+'</b><ol class="bh-steps" style="margin-top:8px">'+steps+'</ol></div>':'<p class="bh-note">'+esc(t('كل إجاباتك «نعم». استمر على هذا النهج وأعد الاختبار كل شهر.','All your answers are “Yes”. Keep it up and repeat the check every month.'))+'</p>')+
    '<div class="bh-acts"><button type="button" class="bh-btn sm" data-r="share">'+esc(t('شارك نتيجتي','Share my result'))+'</button><button type="button" class="bh-btn sm ghost" data-r="print">'+esc(t('اطبعها أو احفظها PDF','Print or save as PDF'))+'</button><button type="button" class="bh-btn sm ghost" data-r="ask">'+esc(t('راجعوها معي','Review it with me'))+'</button></div>'+
    '<div id="readyLead"></div>'+B.thanks()+'<p class="bh-fine">'+esc((na?t('احتُسبت النسبة على '+ap.length+' أسئلة منطبقة فقط. ','The percentage counts the '+ap.length+' applicable questions only. '):'')+t('النتيجة إرشادية مبنية على إجاباتك، والمرجع في كل موعد هو الجهة الحكومية المختصة.','The result is indicative and based on your answers. For every deadline the competent authority is the reference.'))+'</p></div>';
  requestAnimationFrame(()=>requestAnimationFrame(()=>{const g=out.querySelector('.g-fg');if(g)g.setAttribute('stroke-dashoffset',off.toFixed(2))}));
  const card=$('readyCard');card.scrollIntoView({behavior:mot(),block:'nearest'});
  track('bh_ready_result',{});
  card.addEventListener('click',e=>{const b=e.target.closest('[data-r]');const go=e.target.closest('[data-go]');
    if(go){e.preventDefault();$('docsG').value='';$('docsQ').value='';fillS(go.dataset.go);$('docsS').value=go.dataset.go;setHash(go.dataset.go);showDocs(go.dataset.go);const d=$('docs');d.scrollIntoView({behavior:mot(),block:'start'});return}
    if(!b)return;const a=b.dataset.r;
    if(a==='share'){B.shareText(t('حصلت منشأتي على '+p+'% في اختبار جاهزية المنشأة من بصيرة للمعاملات (نتيجة إرشادية). جرّبه:','My business scored '+p+'% in the business readiness check from Basira for Transactions (an indicative result). Try it:'),BASE+'tools.html#ready')}
    else if(a==='print'){printTool('ready')}
    else if(a==='ask'){const box=$('readyLead');if(box.dataset.on){box.innerHTML='';box.className='';delete box.dataset.on;return}box.dataset.on=1;
      B.leadBox(box,{kind:'ready',title:t('نراجع النتيجة معك','We review the result with you'),intro:t('اترك اسمك ورقمك، وسنتواصل معك لنشرح النقاط ونرتّب الخطوات. إرسال الطلب لا يترتب عليه أي التزام.','Leave your name and number and we will contact you to go through the points and plan the steps. Sending this request carries no obligation.'),cta:t('أرسل النتيجة','Send the result'),
        text:()=>t('نتيجة اختبار الجاهزية: ','Readiness result: ')+p+'%\n'+gaps.map(o=>'- '+t(o.x.l[0],o.x.l[1])+(o.v===0?t(' (لا)',' (No)'):t(' (غير متأكد)',' (Not sure)'))).join('\n'),
        codes:()=>[]})}
  })}

// ================= فائدة اليوم =================
let tipShift=0;
function paintTip(){const el=$('tipText');if(!el)return;const x=B.tipOfDay(tipShift);el.textContent=t(x[0],x[1])}
function initTip(){const b=$('tipNext');paintTip();if(b)b.addEventListener('click',()=>{tipShift++;paintTip();track('bh_tip_next',{})})}

// ================= روابط داخلية =================
function route(){if(own){own=0;return}const h=location.hash||'';const m=h.match(/^#docs=([A-Z]{2}-\d{2})$/);
  if(m&&byCode(m[1])){$('docsG').value='';$('docsQ').value='';fillS(m[1]);$('docsS').value=m[1];showDocs(m[1],true)}
  else if(!h&&cur){$('docsG').value='';$('docsQ').value='';fillS();showDocs('',true)}
  const id=h.replace(/^#/,'').split('=')[0];if(id==='docs'||id==='ready'){const el=$(id);if(el)setTimeout(()=>el.scrollIntoView({behavior:mot(),block:'start'}),150)}}
function share(){const b=$('toolsShare');if(b)b.addEventListener('click',()=>B.shareText(t('أدوات مجانية لمتابعة معاملاتك الحكومية في قطر من بصيرة للمعاملات:','Free tools for your government paperwork in Qatar, from Basira for Transactions:'),BASE+'tools.html'))}

function fixLinks(){const a=[...D.querySelectorAll('a[href^="index.html#"]')];if(!a.length||EN)return;
  try{fetch(BASE+'classic.html',{method:'HEAD'}).then(r=>{if(r.ok)a.forEach(x=>x.setAttribute('href',x.getAttribute('href').replace('index.html#','classic.html#')))}).catch(()=>{})}catch(e){}}
// مسح ما حفظه الزائر في أدوات الركن (قوائم المستندات ونتائج الاختبار) بضغطتين متتاليتين
function initClear(){const b=$('clearMine'),o=$('clearOut');if(!b)return;let armed=0,at=0,tm,tm2;const lbl=b.textContent;
  const say=x=>{if(!o)return;o.textContent=x;clearTimeout(tm2);tm2=setTimeout(()=>{o.textContent=''},7000)};
  b.addEventListener('click',()=>{
    if(!armed){armed=1;at=Date.now();b.textContent=t('اضغط مرة أخرى للتأكيد','Press again to confirm');say(t('سيُمسح ما حفظته من قوائم ونتائج على هذا الجهاز. اضغط مرة أخرى للتأكيد.','Your saved lists and results on this device will be erased. Press again to confirm.'));tm=setTimeout(()=>{armed=0;b.textContent=lbl},4000);return}
    if(Date.now()-at<700)return;                       // نقرتان متتاليتان بسرعة لا تُحسبان تأكيداً
    clearTimeout(tm);armed=0;b.textContent=lbl;
    const rr=$('readyReset');if(rr)rr.click();
    ['basira_chk','basira_ready','basira_ready_a','basira_seen'].forEach(k=>{try{localStorage.removeItem(k)}catch(e){}});
    savedBar();if(cur)showDocs(cur,true);
    say(t('تم مسح قوائمك ونتائجك من هذا الجهاز. مواعيد التجديد تُدار من صفحة المنبّه.','Your lists and results were erased from this device. Renewal dates are managed on the Renewals page.'))})}
initDocs();initReady();initTip();initClear();share();route();fixLinks();addEventListener('hashchange',route);
})();
