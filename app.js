(function(){
  var b=document.body,r=document.documentElement;
  var mb=document.getElementById('menuBtn'),sc=document.getElementById('scrim');
  function setD(o){b.classList.toggle('drawer-open',o);mb.setAttribute('aria-expanded',o)}
  mb.addEventListener('click',function(){setD(!b.classList.contains('drawer-open'))});
  sc.addEventListener('click',function(){setD(false)});
  document.addEventListener('keydown',function(e){if(e.key==='Escape')setD(false)});
  document.querySelectorAll('.drawer a').forEach(function(a){a.addEventListener('click',function(){setD(false)})});

  function onS(){var y=window.scrollY;b.classList.toggle('scrolled',y>8);b.classList.toggle('show-fab',y>420)}
  window.addEventListener('scroll',onS,{passive:true});onS();

  var links=document.querySelectorAll('.top-links a[href^="#"],.drawer a[href^="#"]');
  if('IntersectionObserver' in window){
    var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){
      links.forEach(function(a){a.classList.toggle('active',a.getAttribute('href')==='#'+e.target.id)})}})},{rootMargin:'-40% 0px -55% 0px'});
    ['features','badges','support'].forEach(function(id){io.observe(document.getElementById(id))});
  }

  try{var s=localStorage.getItem('og-theme');if(s)r.dataset.theme=s}catch(e){}
  document.getElementById('themeBtn').addEventListener('click',function(){
    var dark=r.dataset.theme?r.dataset.theme==='dark':matchMedia('(prefers-color-scheme: dark)').matches;
    r.dataset.theme=dark?'light':'dark';
    try{localStorage.setItem('og-theme',r.dataset.theme)}catch(e){}
  });
})();

/* ---------- GitHub: последняя версия и релизы ---------- */
(function(){
  var API='https://api.github.com/repos/cleveroze/OtherGram/releases';
  var KEY='og_releases_v1', TTL=600000;
  var box=document.getElementById('og-version');
  var tag=document.getElementById('og-version-tag');
  var meta=document.getElementById('og-version-meta');
  var list=document.getElementById('og-releases');
  var sec=document.getElementById('releases');
  function d(iso){if(!iso)return '';var x=new Date(iso);return x.toLocaleDateString('ru-RU',{day:'numeric',month:'long',year:'numeric'})}
  function sz(b){return b?(b/1048576).toFixed(1)+' МБ':''}
  function render(rs){
    if(!rs||!rs.length)return;
    var l=rs[0];
    if(box&&tag){tag.textContent=l.tag_name||'';var apk=(l.assets||[]).filter(function(a){return /\.apk$/.test(a.name)})[0];
      var p=[d(l.published_at)];if(apk)p.push(sz(apk.size));meta.textContent=p.filter(Boolean).join(' · ');box.hidden=false;
      if(apk){document.querySelectorAll('a[href*="/releases/latest"]').forEach(function(a){a.href=apk.browser_download_url})}}
    if(list&&sec){list.innerHTML=rs.slice(0,4).map(function(r){
      var n=(r.name||r.tag_name||'').replace(/[<>&]/g,'');
      return '<li><a href="'+r.html_url+'" target="_blank" rel="noopener"><strong>'+n+'</strong><span>'+d(r.published_at)+'</span></a></li>'}).join('');sec.hidden=false}
  }
  function load(){
    try{var c=JSON.parse(localStorage.getItem(KEY)||'null');if(c&&Date.now()-c.at<TTL){render(c.data);return}}catch(e){}
    fetch(API+'?per_page=5',{headers:{Accept:'application/vnd.github+json'}}).then(function(r){return r.ok?r.json():null}).then(function(d){
      if(!d)return;try{localStorage.setItem(KEY,JSON.stringify({at:Date.now(),data:d}))}catch(e){}render(d)}).catch(function(){});
  }
  if('requestIdleCallback' in window)requestIdleCallback(load);else setTimeout(load,400);
})();
