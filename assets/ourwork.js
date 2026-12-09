'use strict';
// بصيرة: قسم «أعمالنا» — تصفية البطاقات بحسب نوع النشاط، وظهور هادئ للأقسام عند التمرير.
// الصفحة كاملة المحتوى بلا هذا السكربت؛ هو تحسين فقط.
(function(){
  var grid=document.getElementById('owGrid');
  var chips=[].slice.call(document.querySelectorAll('.ow-chip'));
  var live=document.getElementById('owLive');
  if(grid&&chips.length){
    // الفلتر يظهر فقط حين يعمل السكربت؛ بدونه تبقى كل الأعمال ظاهرة بلا أزرار لا تفعل شيئاً
    chips[0].parentNode.hidden=false;
    var cards=[].slice.call(grid.querySelectorAll('.ow-card'));
    var EN=document.documentElement.lang==='en';
    var apply=function(k){
      var n=0;
      cards.forEach(function(c){
        var on=k==='all'||(' '+(c.getAttribute('data-kind')||'')+' ').indexOf(' '+k+' ')>-1;
        c.hidden=!on;if(on)n++;
      });
      grid.classList.toggle('flat',k!=='all');
      chips.forEach(function(b){b.setAttribute('aria-pressed',b.getAttribute('data-k')===k?'true':'false')});
      if(live)live.textContent=EN?(n+(n===1?' kind of work shown':' kinds of work shown')):('عدد الأعمال المعروضة: '+n);
    };
    chips.forEach(function(b){b.addEventListener('click',function(){apply(b.getAttribute('data-k'))})});
    // رابط مباشر إلى بطاقة بعينها (#reg ...) يعرضها حتى لو كانت مخفية بالتصفية
    var open=function(){var id=location.hash.slice(1);if(!id)return;var c=document.getElementById(id);if(c&&c.hidden){apply('all')}};
    window.addEventListener('hashchange',open);open();
  }
  var rm=window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if(rm||!('IntersectionObserver' in window))return;
  var vh=window.innerHeight||800;
  var items=[].slice.call(document.querySelectorAll('.ow-rv')).filter(function(e){return e.getBoundingClientRect().top>vh*0.92});
  if(!items.length)return;
  var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.remove('ow-hide');e.target.classList.add('ow-in');io.unobserve(e.target)}})},{rootMargin:'0px 0px -6% 0px',threshold:.05});
  items.forEach(function(e){e.classList.add('ow-hide');io.observe(e)});
  // احتياط: لا يبقى شيء مخفياً إن تعذّر الرصد
  setTimeout(function(){items.forEach(function(e){e.classList.remove('ow-hide')})},6000);
})();
