(function(){
'use strict';
var D=window.RBH_DATA, ITEMS=D.items.slice(), BASE=D.base, WA='919022150546';
var STATIC=ITEMS.slice();
var app=document.getElementById('app'), tabbar=document.getElementById('tabbar'), sheetRoot=document.getElementById('sheet-root');
var saved=new Set(JSON.parse(localStorage.getItem('rbh3:saved')||'[]'));
var state={sort:'new',cat:'all',q:''};
var reelTimer=null, reelPaused=false;

/* ---------- helpers ---------- */
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c];});}
function money(n){return '₹'+Number(n).toLocaleString('en-IN');}
function price(p){return p.p!=null?money(p.p):(p.offer||'Ask price');}
function mrp(p){return p.mrpv&&p.p&&p.mrpv>p.p?money(p.mrpv):'';}
function off(p){if(!(p.mrpv&&p.p&&p.mrpv>p.p))return '';return Math.round((1-p.p/p.mrpv)*100)+'% off';}
var PH={},PHPEND={};
function livePhoto(u){if(PH[u])return PH[u];
  if(!PHPEND[u]&&window.RBHCatalog&&window.__rbhDb){PHPEND[u]=1;
    window.RBHCatalog.photo(window.__rbhDb,u).then(function(d){PH[u]=d;route();}).catch(function(){});}
  return BASE+'1-icon-192.png';}
function photo(p,i){var f=p.f[i||0];if(!f)return '';
  if(f.indexOf('rbhphoto:')===0)return livePhoto(f);
  return /^https?:/.test(f)?f:BASE+f;}
function prodLink(n){return n<=120?BASE+'p/'+n+'.html':BASE+'#p'+n;}
function catLabel(k){for(var i=0;i<D.cats.length;i++)if(D.cats[i].k===k)return D.cats[i].l;return 'All pairs';}
function byRank(a,b){return a.rank-b.rank||a.n-b.n;}
function saveSet(){localStorage.setItem('rbh3:saved',JSON.stringify(Array.from(saved)));}
function toast(msg){var t=document.getElementById('toast');t.textContent=msg;t.classList.add('on');clearTimeout(toast._t);toast._t=setTimeout(function(){t.classList.remove('on');},2200);}
function itemByN(n){for(var i=0;i<ITEMS.length;i++)if(ITEMS[i].n===n)return ITEMS[i];return null;}

var WA_SVG='<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12.04 2a9.9 9.9 0 0 0-8.4 15.1L2 22l5-1.6A9.9 9.9 0 1 0 12.04 2Zm0 1.8a8.1 8.1 0 1 1-4.1 15.1l-.3-.2-2.9.9.9-2.8-.2-.3a8.1 8.1 0 0 1 6.6-12.7Zm-3.5 3.9c-.2 0-.5.1-.7.4-.2.3-.9.9-.9 2.2s.9 2.5 1 2.7c.2.2 1.8 2.8 4.4 3.8 2.2.9 2.6.7 3.1.6.5 0 1.5-.6 1.7-1.2.2-.6.2-1.1.2-1.2-.1-.1-.3-.2-.5-.3l-1.7-.8c-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1-.3-.1-1.1-.4-2-1.3-.7-.6-1.2-1.4-1.3-1.6-.1-.2 0-.4.1-.5l.4-.5c.1-.2.2-.3.3-.5v-.4l-.8-1.9c-.2-.5-.4-.4-.6-.4h-.5Z"/></svg>';
var BACK='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 6l-6 6 6 6"/></svg>';
var ARROW='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h13M13 6l6 6-6 6"/></svg>';
var SEARCHI='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/></svg>';
var PHONE='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6.5 3.5h3l1.5 4-2 1.4a12 12 0 0 0 5.6 5.6l1.4-2 4 1.5v3a2 2 0 0 1-2.2 2A16.5 16.5 0 0 1 4.5 5.7 2 2 0 0 1 6.5 3.5Z"/></svg>';
var LOGO=BASE+'1-icon-192.png';
var DL_SVG='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 4v10"/><path d="M8 11l4 4 4-4"/><path d="M5 19h14"/></svg>';
function installed(){try{return window.matchMedia('(display-mode: standalone)').matches||window.navigator.standalone===true;}catch(e){return false;}}
function showInstallBtn(){var b=document.getElementById('install-top');if(b)b.hidden=(installed()||!window.__rbhInstall);}

function header(){
  return '<div class="bar">'+
    '<a href="#/" style="display:flex;align-items:center;gap:9px"><img src="'+LOGO+'" alt="Raja Boot House logo" width="30" height="30"><span class="nm">Raja Boot House<i>Dharni · Melghat</i></span></a>'+
    '<div class="sp">'+
    '<button class="pill inst" id="install-top" type="button" aria-label="Install app"'+(installed()||!window.__rbhInstall?' hidden':'')+'>'+DL_SVG+'<span>Install</span></button>'+
    '<a class="pill" href="tel:+919022150546" aria-label="Call">'+PHONE+'</a>'+
    '<a class="pill wa" href="https://wa.me/'+WA+'" target="_blank" rel="noopener">'+WA_SVG+'Order</a></div>'+
  '</div>';
}

var NEWSET=new Set(ITEMS.slice().sort(byRank).slice(0,12).map(function(p){return p.n;}));
var BADGE={'New Collection':'New','New Arrival':'New','Followers Offer':'Offer','Vertex Offer':'Offer','Limited Sale':'Sale','Limited Stock':'Few left','Kisaan Favourite':'Farmer pick','Christmas Offer':'Christmas'};
function badge(p){
  if(p.oos)return '<span class="tag pink">Sold out</span>';
  var b=p.tag2&&BADGE[p.tag2];
  if(b==='Christmas')return '<span class="tag xmas">Christmas</span>';
  if(b&&(b!=='New'||NEWSET.has(p.n)))return '<span class="tag'+(b==='New'?'':' pink')+'">'+esc(b)+'</span>';
  return '';
}
function card(p){
  return '<a class="card'+(p.oos?' sold':'')+'" href="#/p/'+p.n+'">'+
    '<div class="ph">'+badge(p)+'<img loading="lazy" src="'+photo(p)+'" alt="'+esc(p.name+' '+p.colour)+'"></div>'+
    '<div class="b"><b class="nm">'+esc(p.name)+'</b><div class="cl">'+esc(p.colour||p.brand||'')+'</div>'+
    '<div class="pr"><b>'+price(p)+'</b>'+(mrp(p)?'<s>'+mrp(p)+'</s>':'')+(off(p)?'<em>'+off(p)+'</em>':'')+'</div></div></a>';
}

function reelHTML(){
  var newest=ITEMS.slice().sort(byRank).slice(0,10);
  var h='<div class="reelhead"><span class="dot"></span><b>Reel · Naya maal</b><a href="#/new">See all '+ARROW+'</a></div>';
  h+='<div class="prog">'+newest.map(function(_,i){return '<i class="'+(i===0?'on':'')+'"></i>';}).join('')+'</div>';
  h+='<div class="reelwrap"><div class="reel" id="reel">'+newest.map(function(p,i){
    var file=String(p.f[0]||'').split('/').pop();
    var st=(window.RBH_STORY||{})[file];
    var d=st?[st.w,st.h]:(window.RBH_DIMS||{})[file];
    var ar=d?d[0]/d[1]:0.75;
    var fit=(ar<0.66||ar>0.86)?' fit':'';
    var src=st?BASE+st.p:photo(p);
    var attrs=d?' width="'+d[0]+'" height="'+d[1]+'" sizes="(max-width:760px) calc(100vw - 32px), 430px" srcset="'+src+' '+d[0]+'w"':'';
    return '<a class="story'+fit+'" href="#/p/'+p.n+'">'+
      '<img src="'+src+'"'+attrs+(i?' loading="lazy"':' fetchpriority="high"')+' decoding="async" alt="'+esc(p.name)+'">'+
      '<span class="grad"></span>'+
      '<span class="price">'+price(p)+'</span>'+
      (p.oos?'<span class="sold">Sold out</span>':'')+
      '<span class="meta"><small>'+esc(catLabel(p.cat))+' · '+esc(p.colour||'')+'</small><b>'+esc(p.name)+'</b></span>'+
    '</a>';
  }).join('')+'</div></div>';
  return h;
}
function startReel(){
  stopReel();
  var reel=document.getElementById('reel');
  if(!reel)return;
  var slides=reel.querySelectorAll('.story'), segs=document.querySelectorAll('.prog i');
  function mark(i){
    segs.forEach(function(s,j){s.classList.remove('on','done');if(j<i)s.classList.add('done');if(j===i)s.classList.add('on');});
  }
  reel.addEventListener('scroll',function(){
    var w=slides[0].offsetWidth+10;
    var i=Math.round(reel.scrollLeft/w);
    if(i<0)i=0;if(i>slides.length-1)i=slides.length-1;
    if(i!==reel._i){reel._i=i;mark(i);}
  },{passive:true});
  ['pointerdown','touchstart','wheel'].forEach(function(ev){reel.addEventListener(ev,function(){reelPaused=true;clearTimeout(reel._p);reel._p=setTimeout(function(){reelPaused=false;},9000);},{passive:true});});
  reelTimer=setInterval(function(){
    if(reelPaused)return;
    var i=(reel._i||0);
    if(i>=slides.length-1){reel.scrollTo({left:0,behavior:'smooth'});return;}
    var next=slides[i+1];
    reel.scrollTo({left:next.offsetLeft-16,behavior:'smooth'});
  },4500);
}
function stopReel(){if(reelTimer){clearInterval(reelTimer);reelTimer=null;}stopXmasReel();}

function marquee(){
  var t=(xmasOn()?'<span>★</span> CHRISTMAS OFFER ':'')+'<span>★</span> ₹150 SE SHURU <span>★</span> NAYA MAAL AAYA <span>★</span> WHATSAPP PAR ORDER <span>★</span> DHARNI, MELGHAT <span>★</span> '+ITEMS.length+' PAIRS IN STOCK <span>★</span> ';
  return '<div class="marq"><div class="track">'+t+t+'</div></div>';
}
/* ---------- Christmas (Dec 2026) ---------- */
function xmasOn(){try{return Date.now()<new Date('2026-12-27T00:00:00+05:30').getTime();}catch(e){return false;}}
var XMAS_CARDS=[
  {n:101,img:'rbh-xmas-poster-101a.jpg',label:'Lancer Running - White'},
  {n:101,img:'rbh-xmas-poster-101b.jpg',label:'Lancer Running - Black'},
  {n:100,img:'rbh-xmas-poster-100.jpg',label:'Sparx Auto Lacing'},
  {n:117,img:'rbh-xmas-poster-117.jpg',label:'Sparx Sports Shoes'},
  {n:120,img:'rbh-xmas-poster-120.jpg',label:'Daily Use Slide'},
  {n:116,img:'rbh-xmas-poster-116.jpg',label:'Kolhapuri Chappal'}
];
function xmasCard(c){
  var p=itemByN(c.n); if(!p)return '';
  return '<a class="card xcard" href="#/p/'+p.n+'">'+
    '<div class="ph"><span class="tag xmas">Christmas</span><img loading="lazy" src="'+BASE+c.img+'" alt="'+esc(c.label)+' Christmas offer"></div>'+
    '<div class="b"><b class="nm">'+esc(c.label)+'</b><div class="cl">'+esc(p.colour||'')+'</div>'+
    '<div class="pr"><b>'+price(p)+'</b>'+(mrp(p)?'<s>'+mrp(p)+'</s>':'')+'</div></div></a>';
}
function xmasItems(){return XMAS_CARDS.filter(function(c){return !!itemByN(c.n);});}
function xmasCarousel(){
  var list=xmasItems(); if(!list.length)return '';
  var h='<div class="reelhead"><span class="dot"></span><b>Christmas offer</b><a href="#/c/all">'+list.length+' posters '+ARROW+'</a></div>';
  h+='<div class="prog" id="xprog">'+list.map(function(_,i){return '<i class="'+(i===0?'on':'')+'"></i>';}).join('')+'</div>';
  h+='<div class="reelwrap"><div class="reel" id="xreel">'+list.map(function(c,i){
    var p=itemByN(c.n);
    return '<a class="xcard" href="#/p/'+p.n+'"><img src="'+BASE+c.img+'" alt="'+esc(c.label)+' Christmas offer"'+(i?' loading="lazy"':' fetchpriority="high"')+' decoding="async">'+
      '<span class="xcap">'+esc(c.label)+' · '+price(p)+'</span></a>';
  }).join('')+'</div></div>';
  return h;
}
var xTimer=null;
function stopXmasReel(){if(xTimer){clearInterval(xTimer);xTimer=null;}}
function startXmasReel(){
  stopXmasReel();
  var r=document.getElementById('xreel'); if(!r)return;
  var slides=r.querySelectorAll('.xcard'), segs=document.querySelectorAll('#xprog i'), paused=false;
  if(!slides.length)return;
  function mark(i){segs.forEach(function(s,j){s.classList.remove('on','done');if(j<i)s.classList.add('done');if(j===i)s.classList.add('on');});}
  r.addEventListener('scroll',function(){
    var w=slides[0].offsetWidth+10; var i=Math.round(r.scrollLeft/w);
    if(i<0)i=0; if(i>slides.length-1)i=slides.length-1;
    if(i!==r._i){r._i=i;mark(i);}
  },{passive:true});
  ['pointerdown','touchstart','wheel'].forEach(function(ev){r.addEventListener(ev,function(){paused=true;clearTimeout(r._p);r._p=setTimeout(function(){paused=false;},9000);},{passive:true});});
  xTimer=setInterval(function(){
    if(paused)return;
    var i=(r._i||0);
    if(i>=slides.length-1){r.scrollTo({left:0,behavior:'smooth'});return;}
    var nx=slides[i+1]; r.scrollTo({left:nx.offsetLeft-16,behavior:'smooth'});
  },4200);
}
function xmasHero(){
  return '<section class="xhero">'+
    '<div class="xin">'+
      '<div class="xrow"><span class="xline"></span><span class="xeyebrow">Christmas Offer</span><span class="xline"></span></div>'+
      '<h1 class="xh">Christmas <em>Offer</em></h1>'+
      '<p class="xsub">6 pairs par special price. ₹150 se shuru. MRP par seedha offer, koi jhoota discount nahi.</p>'+
      '<div class="xcta"><button class="btn" type="button" data-xscroll>Dekho offer</button><a class="xghost" href="#/c/all">Saara maal</a></div>'+
      '<div class="xmeta">Limited stock · Tingray Road, Dharni</div>'+
    '</div>'+
    '<div class="xart" aria-hidden="true">'+
      '<img src="'+BASE+'rbh-xmas-poster-116.jpg" alt="" loading="lazy">'+
      '<img src="'+BASE+'rbh-xmas-poster-100.jpg" alt="" loading="lazy">'+
      '<img src="'+BASE+'rbh-xmas-poster-101a.jpg" alt="" loading="lazy">'+
    '</div>'+
  '</section>';
}
function xmasStrip(){
  return '<div class="xstrip"><b>Christmas Offer</b><i class="xsep"></i><span>6 pairs</span><i class="xsep"></i><span>₹150 se shuru</span></div>';
}
function snowStart(){
  if(!xmasOn())return;
  try{if(window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches)return;}catch(e){}
  var cv=document.createElement('canvas');cv.id='snow';cv.setAttribute('aria-hidden','true');
  document.body.insertBefore(cv,document.body.firstChild);
  var ctx=cv.getContext('2d');if(!ctx)return;
  var dpr=Math.min(2,window.devicePixelRatio||1),W=0,H=0,fl=[],raf=null;
  function size(){
    W=window.innerWidth;H=window.innerHeight;
    cv.width=Math.round(W*dpr);cv.height=Math.round(H*dpr);cv.style.width=W+'px';cv.style.height=H+'px';
    ctx.setTransform(dpr,0,0,dpr,0,0);
    var n=W<520?95:140;fl=[];
    for(var i=0;i<n;i++)fl.push({x:Math.random()*W,y:Math.random()*H,r:1.1+Math.random()*1.9,s:0.25+Math.random()*0.6,d:(Math.random()-0.5)*0.4,a:0.35+Math.random()*0.5,p:Math.random()*6.283});
  }
  function frame(){
    ctx.clearRect(0,0,W,H);
    for(var i=0;i<fl.length;i++){var f=fl[i];
      f.y+=f.s;f.p+=0.008;f.x+=Math.sin(f.p)*0.35+f.d;
      if(f.y>H+6){f.y=-6;f.x=Math.random()*W;}
      if(f.x<-6)f.x=W+6;if(f.x>W+6)f.x=-6;
      ctx.beginPath();ctx.globalAlpha=f.a;ctx.fillStyle='#ffffff';ctx.arc(f.x,f.y,f.r,0,6.283);ctx.fill();
    }
    ctx.globalAlpha=1;raf=requestAnimationFrame(frame);
  }
  function start(){if(!raf)raf=requestAnimationFrame(frame);}
  function stop(){if(raf){cancelAnimationFrame(raf);raf=null;}}
  size();window.addEventListener('resize',size);
  document.addEventListener('visibilitychange',function(){document.hidden?stop():start();});
  start();
}
function viewHome(){
  var low=Math.min.apply(null,ITEMS.map(function(p){return p.p||99999;}));
  var cheap=ITEMS.filter(function(p){return p.p&&p.p<=200;}).sort(byRank).slice(0,8);
  var fresh=ITEMS.slice().sort(byRank).slice(10,22);
  var xm=xmasOn();
  var h=(xm?xmasHero():'')+(xm?xmasCarousel():'')+(xm?xmasStrip():'')+(xm?'':reelHTML())+marquee();
  h+='<div class="stickrow">'+D.cats.map(function(c){return '<a class="stick" href="#/c/'+c.k+'">'+esc(c.l)+'</a>';}).join('')+'</div>';
  if(xm)h+='<div id="xmas" style="height:1px"></div>';
  h+='<section class="sec"><div class="sec-h"><h2>Under ₹200</h2><a href="#/u200">All '+ARROW+'</a></div><div class="grid">'+cheap.map(card).join('')+'</div></section>';
  h+='<section class="sec"><div class="sec-h"><h2>Fresh drops</h2><a href="#/new">All '+ARROW+'</a></div><div class="grid">'+fresh.map(card).join('')+'</div></section>';
  var t2='<span>★</span> SABSE SASTA '+money(low)+' <span>★</span> GHAR PAR DELIVERY <span>★</span> VIDEO CALL PAR MAAL DEKH LO <span>★</span> ';
  h+='<div class="marq" style="margin-top:22px"><div class="track">'+t2+t2+'</div></div>';
  h+='<div class="sec" style="padding-bottom:22px"><a class="btn" style="display:block;text-align:center;margin-left:0" href="https://wa.me/'+WA+'" target="_blank" rel="noopener">WhatsApp par order karo</a></div>';
  return h;
}

function sortList(list){
  if(state.sort==='plow')return list.slice().sort(function(a,b){return (a.p||1e9)-(b.p||1e9);});
  if(state.sort==='phigh')return list.slice().sort(function(a,b){return (b.p||0)-(a.p||0);});
  return list.slice().sort(byRank);
}
function viewList(title,sub,list){
  var sorted=sortList(list);
  var h='<div class="page"><h1>'+esc(title)+'</h1><div class="sub">'+esc(sub)+' · '+sorted.length+' products</div>';
  h+='<div class="stickrow" style="padding:14px 0 4px">'+[{k:'new',l:'Newest'},{k:'plow',l:'₹ low'},{k:'phigh',l:'₹ high'}].map(function(s){
      return '<button class="stick" data-sort="'+s.k+'" style="'+(state.sort===s.k?'background:var(--acid);color:var(--ink);border-color:var(--ink)':'')+'">'+s.l+'</button>';
    }).join('')+'</div>';
  h+='<div class="grid" style="margin-top:14px">'+sorted.map(card).join('')+'</div>';
  if(!sorted.length)h+='<div class="empty"><b>Nothing here</b><p>Try another category.</p></div>';
  h+='</div>';
  return h;
}

function viewProduct(n){
  var p=itemByN(n);
  if(!p){
    var lv=document.documentElement.getAttribute('data-live')||'';
    if(!/^[0-9]+$/.test(lv))return '<div class="empty"><b>Load ho raha hai…</b><p>Ek second.</p></div>';
    return '<div class="empty"><b>Not found</b><p><a href="#/">Back home</a></p></div>';
  }
  var imgs=p.f.map(function(_,i){return '<img src="'+photo(p,i)+'" alt="'+esc(p.name+' view '+(i+1))+'">';}).join('');
  var dots=p.f.length>1?'<div class="dots">'+p.f.map(function(_,i){return '<i class="'+(i===0?'on':'')+'"></i>';}).join('')+'</div>':'';
  var hl=(p.hl||[]).map(function(x){return '<li>'+esc(x)+'</li>';}).join('');
  var sizes=p.sz.length?p.sz.map(function(s){return '<button class="size" data-size="'+esc(s)+'">'+esc(s)+'</button>';}).join(''):'';
  var h='<div class="pdp">'+
    '<div class="hero"><div class="strip" id="strip">'+imgs+'</div>'+dots+
      '<button class="back" data-back aria-label="Back">'+BACK+'</button></div>'+
    '<div class="head">'+
      '<div class="kick">'+esc(catLabel(p.cat))+(p.oos?' · Sold out':' · In stock')+'</div>'+
      '<h1>'+esc(p.name)+'</h1>'+
      '<div class="cl">'+esc(p.colour||p.brand||'')+'</div>'+
      '<div class="pr"><b>'+price(p)+'</b>'+(mrp(p)?'<s>'+mrp(p)+'</s>':'')+(off(p)?'<em>'+off(p)+'</em>':'')+'</div>'+
      '<div class="note">'+(p.oos?'Out of stock right now. Ask and we will tell you when it is back.':'Price confirmed on WhatsApp before you pay')+'</div>'+
      (sizes?'<h3>Size</h3><div class="sizes" id="pdp-sizes">'+sizes+'</div>':'')+
      (hl?'<h3>Highlights</h3><ul class="hl">'+hl+'</ul>':'')+
      '<div class="acts" data-n="'+p.n+'" data-name="'+esc(p.name)+'" data-brand="'+esc(p.brand||'')+'" data-colour="'+esc(p.colour||'')+'" data-price="'+esc((p.offer||price(p)).replace('\u20b9','Rs '))+'">'+
        (p.oos?'':'<a class="btn ghost" data-hold href="#" target="_blank" rel="noopener">Hold this pair for me</a>')+
        '<a class="btn ghost" data-talk href="#" target="_blank" rel="noopener">Talk to RBH</a>'+
      '</div>'+
      '<h3>Reviews</h3><div class="revs" id="revbox" data-n="'+p.n+'"></div>'+
      '<h3>Order kaise hota hai</h3><div class="steps">'+
        '<div class="step"><b>01</b><div>Pair choose karo, size bolo.</div></div>'+
        '<div class="step"><b>02</b><div>WhatsApp par message jayega, shop confirm karegi.</div></div>'+
        '<div class="step"><b>03</b><div>Chaho to video call par maal dekh lo.</div></div>'+
        '<div class="step"><b>04</b><div>Paisa shop ko, delivery charge alag.</div></div>'+
      '</div>'+
    '</div>'+
    '<div class="cta"><div class="in"><div class="p">'+price(p)+(mrp(p)?'<small>MRP '+mrp(p)+'</small>':'<small>'+esc(p.sizes||'')+'</small>')+'</div>'+
      '<button class="btn" data-order="'+p.n+'">'+(p.oos?'Notify me':'Order on WhatsApp')+'</button></div></div>'+
  '</div>';
  return h;
}

var SYN={joota:'shoes',juta:'shoes',joote:'shoes',shoe:'shoes',shoes:'shoes',chappal:'sandals',chapal:'sandals',sandal:'sandals',sleeper:'slides',slide:'slides',slider:'slides',flipflop:'flipflops','flip-flop':'flipflops',school:'school',ladies:'ladies',women:'ladies',kids:'kids',bacche:'kids'};
function searchItems(q){
  q=String(q||'').trim().toLowerCase();
  if(!q)return [];
  var catHint=SYN[q]||'';
  return ITEMS.filter(function(p){
    var hay=(p.name+' '+p.brand+' '+p.colour+' '+catLabel(p.cat)+' '+(p.tag2||'')+' '+p.sz.join(' ')).toLowerCase();
    if(catHint)return p.cat===catHint||hay.indexOf(catHint)>-1;
    return q.split(/\s+/).every(function(w){return hay.indexOf(w)>-1;});
  }).sort(byRank);
}
function viewSearch(){
  var res=searchItems(state.q);
  var h='<div class="page"><h1>Search</h1><div class="sub">Naam, colour ya size</div>';
  h+='<div class="field">'+SEARCHI+'<input id="q" type="search" placeholder="sandal, school, black…" value="'+esc(state.q)+'" autocomplete="off"></div>';
  if(!state.q){
    h+='<div class="stickrow" style="padding:16px 0 0">'+['Sandals','Slides','School','Ladies','Kids','Puma','Paragon'].map(function(t){return '<button class="stick" data-q="'+esc(t)+'">'+esc(t)+'</button>';}).join('')+'</div>';
  }else{
    h+='<div class="sub" style="margin-top:14px">'+res.length+' results</div><div class="grid" style="margin-top:12px">'+res.map(card).join('')+'</div>';
    if(!res.length)h+='<div class="empty"><b>No match</b><p>Try "sandal" or "black".</p></div>';
  }
  h+='</div>';
  return h;
}
function viewSaved(){
  var list=ITEMS.filter(function(p){return saved.has(p.n);}).sort(byRank);
  var h='<div class="page"><h1>Saved</h1><div class="sub">'+list.length+' pairs</div>';
  if(list.length)h+='<div class="grid" style="margin-top:14px">'+list.map(card).join('')+'</div>';
  else h+='<div class="empty"><b>Kuch save nahi kiya</b><p>Product par dil ka button dabao.</p></div>';
  h+='</div>';
  return h;
}
function viewShop(){
  var h='<div class="page"><h1>Shop</h1><div class="sub">'+ITEMS.length+' products</div>';
  h+='<div class="stickrow" style="padding:14px 0 0">'+D.cats.map(function(c){return '<a class="stick" href="#/c/'+c.k+'">'+esc(c.l)+' · '+c.n+'</a>';}).join('')+'</div>';
  h+='<div class="grid" style="margin-top:16px">'+ITEMS.slice().sort(byRank).slice(0,24).map(card).join('')+'</div>';
  h+='<div style="margin-top:16px"><a class="btn" style="display:block;text-align:center;margin-left:0" href="#/c/all">See all '+ITEMS.length+' pairs</a></div></div>';
  return h;
}
function viewStore(){
  var h='<div class="page"><h1>Dukaan</h1><div class="sub">Tingray Road, Dharni · Melghat</div>';
  h+='<div class="steps" style="margin-top:18px">'+
    '<div class="step"><b>ADR</b><div>Tingray Road, Dharni, Melghat, Maharashtra 444702</div></div>'+
    '<div class="step"><b>TIM</b><div>Daily, 9:00 AM se 8:00 PM</div></div>'+
    '<div class="step"><b>TEL</b><div>+91 90221 50546</div></div>'+
    '<div class="step"><b>DEL</b><div>Delivery charge alag</div></div>'+
  '</div>';
  h+='<div style="margin-top:18px;display:grid;gap:10px">'+
    '<a class="btn" style="display:block;text-align:center;margin-left:0" href="https://wa.me/'+WA+'" target="_blank" rel="noopener">WhatsApp the shop</a>'+
    '<a class="btn" style="display:block;text-align:center;margin-left:0" href="tel:+919022150546">Call shop</a>'+
    '<a class="btn" style="display:block;text-align:center;margin-left:0" href="https://www.google.com/maps/search/?api=1&query=Raja+Boot+House+Dharni" target="_blank" rel="noopener">Directions</a></div>';
  h+='<button class="btn" id="install-app" style="display:'+(window.__rbhInstall?'block':'none')+';width:100%;margin-top:10px;text-align:center" type="button">Install app</button>';
  h+='<a class="oldlink" href="classic.html">Login · my orders</a>';
  h+='<p class="sub" style="margin-top:14px;line-height:1.7">Raja Boot House · Dharni, Melghat</p>';
  h+='<a class="ownerrow" href="owner.html"><span>Owner panel<small>Sirf Raja bhai · sign-in ke baad</small></span>'+ARROW+'</a></div>';
  return h;
}

var sheetSize=null;
function openSheet(n){
  var p=itemByN(n);if(!p)return;
  sheetSize=p.sz.length===1?p.sz[0]:null;
  sheetRoot.innerHTML='<div class="scrim" data-close></div><div class="sheet" role="dialog" aria-modal="true" aria-label="Order on WhatsApp">'+
    '<h3>'+esc(p.name)+'</h3><div class="sub">'+esc(p.colour||'')+' · '+price(p)+'</div>'+
    (p.sz.length?'<h3 style="margin-top:16px;font-size:12px;letter-spacing:1.4px">'+(p.oos?'Notify me':'Size')+'</h3><div class="sizes" id="sheet-sizes">'+
      p.sz.map(function(s){return '<button class="size'+(sheetSize===s?' on':'')+'" data-sheet-size="'+esc(s)+'">'+esc(s)+'</button>';}).join('')+'</div>':'')+
    '<button class="btn send" data-send="'+p.n+'">'+(p.oos?'Notify me on WhatsApp':'Send on WhatsApp')+'</button>'+
    '<div class="note">WhatsApp khulega, paisa online nahi jayega.</div>'+
  '</div>';
  sheetRoot.classList.add('open');
  document.body.style.overflow='hidden';
}
function closeSheet(){sheetRoot.classList.remove('open');document.body.style.overflow='';setTimeout(function(){if(!sheetRoot.classList.contains('open'))sheetRoot.innerHTML='';},260);}
function waLink(p,size){
  var msg;
  if(p.oos){
    msg='Hi Raja Boot House! Please tell me when this pair is back: '+p.name+' ('+(p.colour||'')+'). (#'+p.n+')\n'+prodLink(p.n);
  }else{
    msg='Hi Raja Boot House! I want '+p.name+' ('+(p.colour||'')+') for '+price(p)+(mrp(p)?' (MRP '+mrp(p)+')':'')+'. (#'+p.n+')\n'+prodLink(p.n)+(size?'\nSize: '+size:'')+'\nQty: 1';
  }
  return 'https://wa.me/'+WA+'?text='+encodeURIComponent(msg);
}

function tabbarHTML(active){
  var items=[
    ['#/','Reel','<path d="M4 5h16v14H4z"/><path d="M10 9.5l5 2.5-5 2.5z"/>'],
    ['#/shop','Shop','<path d="M4 7h16l-1.4 12.2a2 2 0 0 1-2 1.8H7.4a2 2 0 0 1-2-1.8Z"/><path d="M9 7V5.5a3 3 0 0 1 6 0V7"/>'],
    ['#/search','Search','<circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/>'],
    ['#/saved','Saved','<path d="M12 20.3 4.9 13a4.6 4.6 0 0 1 6.5-6.5l.6.6.6-.6A4.6 4.6 0 1 1 19.1 13Z"/>'],
    ['#/store','Shop info','<path d="M4 10v9a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-9"/><path d="M3 10l2-6h14l2 6"/><path d="M9 20v-5h6v5"/>']
  ];
  return items.map(function(it){
    return '<a href="'+it[0]+'" class="'+(active===it[0]?'on':'')+'"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">'+it[2]+'</svg><span>'+it[1]+'</span></a>';
  }).join('');
}

var LEGACY_SEC={sports:'shoes',shoes:'shoes',shoes2:'shoes',sandals:'sandals',sliders:'slides',slides:'slides',flipflops:'flipflops',school:'school',kids:'kids',ladies:'ladies',ladies3:'ladies',newcoll:'newcoll',limited:'limited',best:'shoes',trending:'shoes',value:'shoes',new:'newcoll'};
function normalizeHash(){
  var raw=location.hash.replace(/^#/,'');
  if(!raw)return false;
  var m=raw.match(/^p\/?([0-9]{1,6})$/);
  if(m){location.replace('#/p/'+m[1]);return true;}
  if(raw==='admin'||raw==='orders'||raw==='account'||raw==='cart'||raw==='wishlist'){
    location.replace('classic.html#'+raw);return true;}
  var s=raw.match(/^sec-([a-z0-9]+)$/);
  if(s&&LEGACY_SEC[s[1]]){location.replace('#/c/'+LEGACY_SEC[s[1]]);return true;}
  return false;
}
function mapCat(c){c=String(c||'').replace(/^grid-/,'');
  if(c==='sliders')return 'slides'; if(c==='shoes2')return 'shoes'; if(c==='new')return 'newcoll';
  return c;}
function numOf(v){var n=String(v==null?'':v).replace(/[^0-9]/g,'');return n?+n:null;}
function adaptLive(list){
  var out=[];
  for(var i=0;i<list.length;i++){var p=list[i];
    if(!p||p.hidden||!p.n||!p.name)continue;
    var it=p;try{if(window.RBHCatalog&&window.RBHCatalog.item)it=window.RBHCatalog.item(p);}catch(e){}
    var f=(it.f||[]).map(function(u){return u;});
    if(!f.length)continue;
    out.push({n:it.n,name:it.name,brand:it.brand||'',colour:it.colour||'',offer:it.offer||'',mrp:it.mrp||'',
      p:numOf(it.offer),mrpv:numOf(it.mrp),sizes:it.sizes||'',
      sz:(it.szarr&&it.szarr.length?it.szarr:['6','7','8','9','10']).map(String),
      cat:mapCat(it.cat),tag:it.tag||'',tag2:it.tag2||'',f:f,oos:it.oos===true,
      cols:it.cols||[],hl:it.highlights||[],rank:(it.rank==null?0:it.rank),cs:0});
  }
  return out;
}
function rebuildCats(){
  var order=[['shoes','Shoes'],['sandals','Sandals'],['slides','Slides'],['flipflops','Flip-flops'],['school','School'],['kids','Kids'],['ladies','Ladies'],['newcoll','New Collection'],['limited','Limited Sale']];
  var counts={},seen={};
  ITEMS.forEach(function(p){counts[p.cat]=(counts[p.cat]||0)+1;});
  var cats=[];
  order.forEach(function(o){if(counts[o[0]]){cats.push({k:o[0],l:o[1],n:counts[o[0]]});seen[o[0]]=1;}});
  Object.keys(counts).forEach(function(k){if(!seen[k])cats.push({k:k,l:k.charAt(0).toUpperCase()+k.slice(1),n:counts[k]});});
  D.cats=cats;
}
function mergeWithStatic(live,raw){
  var map={},out=[];
  STATIC.forEach(function(p){map[p.n]=p;});
  live.forEach(function(p){map[p.n]=p;});
  (raw||[]).forEach(function(p){if(p&&p.hidden)delete map[p.n];});
  Object.keys(map).forEach(function(k){out.push(map[k]);});
  return out;
}
function setItems(list){
  if(!list||list.length<10)return;
  ITEMS.length=0;
  for(var i=0;i<list.length;i++)ITEMS.push(list[i]);
  rebuildCats();
  NEWSET=new Set(ITEMS.slice().sort(byRank).slice(0,12).map(function(p){return p.n;}));
  route();
}
function mark(v){try{document.documentElement.setAttribute('data-live',String(v));}catch(e){}}
function loadLive(){
  if(!/^https?:/.test(location.protocol)){mark('file');return;}
  mark('loading');
  var seq=['https://www.gstatic.com/firebasejs/10.12.2/firebase-app-compat.js',
           'https://www.gstatic.com/firebasejs/10.12.2/firebase-auth-compat.js',
           'https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore-compat.js',
           'rbh-catalog.js?v=31-c-live','rbh-catalog-seed.js?v=25-c-live'];
  (function next(i){
    if(i>=seq.length){startWatch();return;}
    var s=document.createElement('script');s.src=seq[i];
    s.onload=function(){next(i+1);};s.onerror=function(){next(i+1);};
    document.head.appendChild(s);
  })(0);
}
function startWatch(){
  try{
    var C=window.RBHCatalog;
    if(!C||!C.connect||!window.firebase){mark('noapi');return;}
    var conn=C.connect();mark('connected');
    window.__rbhDb=conn.db;
    C.watch(conn.db,(window.RBH_CATALOG_SEED||[]),function(list){
      var merged=mergeWithStatic(adaptLive(list),list);
      try{document.documentElement.setAttribute('data-live',String(merged.length));}catch(e){}
      if(merged.length>=10)setItems(merged);
    },function(e){mark('watchErr:'+((e&&e.message)||'x'));});
  }catch(e){mark('err:'+((e&&e.message)||'x'));}
}
function route(){
  if(normalizeHash())return;
  stopReel();
  var h=location.hash.replace(/^#/,'')||'/';
  var parts=h.split('/').filter(Boolean);
  var view='',active='#/';
  if(parts[0]==='p'&&parts[1]){view=viewProduct(+parts[1]);active='';}
  else if(parts[0]==='c'&&parts[1]){
    var k=parts[1], list=k==='all'?ITEMS:ITEMS.filter(function(p){return p.cat===k;});
    view=viewList(catLabel(k),'Category',list);active='#/shop';
  }
  else if(parts[0]==='new'){view=viewList('Fresh drops','Newest first',ITEMS.slice().sort(byRank));active='#/';}
  else if(parts[0]==='u200'){view=viewList('Under ₹200','Sabse sasta',ITEMS.filter(function(p){return p.p&&p.p<=200;}));active='#/';}
  else if(parts[0]==='search'){view=viewSearch();active='#/search';}
  else if(parts[0]==='saved'){view=viewSaved();active='#/saved';}
  else if(parts[0]==='shop'){view=viewShop();active='#/shop';}
  else if(parts[0]==='store'){view=viewStore();active='#/store';}
  else {view=viewHome();active='#/';}
  app.innerHTML=header()+view;
  tabbar.innerHTML=tabbarHTML(active);
  if(parts[0]!=='p')window.scrollTo(0,0);
  if(parts[0]==='p'){if(window.RBHX)window.RBHX.init();
    var st=document.getElementById('strip');if(st)st.addEventListener('scroll',function(){
    var i=Math.round(st.scrollLeft/st.clientWidth),dots=document.querySelectorAll('.pdp .dots i');
    dots.forEach(function(d,j){d.classList.toggle('on',j===i);});},{passive:true});}
  else {startReel();startXmasReel();}
  var q=document.getElementById('q');
  if(q){q.focus();q.setSelectionRange(q.value.length,q.value.length);}
}

document.addEventListener('click',function(e){
  var so=e.target.closest('[data-sort]');
  if(so){state.sort=so.dataset.sort;route();return;}
  var qq=e.target.closest('[data-q]');
  if(qq){state.q=qq.dataset.q;route();return;}
  var back=e.target.closest('[data-back]');
  if(back){e.preventDefault();history.length>1?history.back():location.hash='#/';return;}
  var sz=e.target.closest('[data-size]');
  if(sz){document.querySelectorAll('#pdp-sizes .size').forEach(function(b){b.classList.remove('on');});sz.classList.add('on');return;}
  var xsc=e.target.closest('[data-xscroll]');
  if(xsc){var el=document.getElementById('xreel');if(el)el.scrollIntoView({behavior:'smooth',block:'center'});return;}
  var ord=e.target.closest('[data-order]');
  if(ord){e.preventDefault();openSheet(+ord.dataset.order);return;}
  var ss=e.target.closest('[data-sheet-size]');
  if(ss){sheetSize=ss.dataset.sheetSize;document.querySelectorAll('#sheet-sizes .size').forEach(function(b){b.classList.remove('on');});ss.classList.add('on');return;}
  var sd=e.target.closest('[data-send]');
  if(sd){var p=itemByN(+sd.dataset.send);if(p){window.open(waLink(p,sheetSize),'_blank','noopener');closeSheet();}return;}
  if(e.target.closest('[data-close]')){closeSheet();return;}
});
document.addEventListener('input',function(e){
  if(e.target.id==='q'){var pos=e.target.selectionStart;state.q=e.target.value;route();var q=document.getElementById('q');if(q){q.focus();q.setSelectionRange(pos,pos);}}
});
window.addEventListener('keydown',function(e){if(e.key==='Escape')closeSheet();});
window.__rbhErr=[];
window.addEventListener('error',function(e){try{window.__rbhErr.push(String(e.message||e.type));}catch(_){}});
window.addEventListener('unhandledrejection',function(e){try{window.__rbhErr.push('rej:'+String((e.reason&&e.reason.message)||e.reason));}catch(_){}});
window.addEventListener('beforeinstallprompt',function(e){e.preventDefault();window.__rbhInstall=e;
  var b=document.getElementById('install-app');if(b)b.style.display='block';showInstallBtn();});
window.addEventListener('appinstalled',function(){window.__rbhInstall=null;showInstallBtn();
  var b=document.getElementById('install-app');if(b)b.style.display='none';toast('App install ho gaya');});
document.addEventListener('click',function(e){
  var ip=e.target.closest('#install-app,#install-top');
  if(ip&&window.__rbhInstall){var pi=window.__rbhInstall;window.__rbhInstall=null;showInstallBtn();
    var ib=document.getElementById('install-app');if(ib)ib.style.display='none';
    pi.prompt();return;}
  var old=e.target.closest('[data-old]');if(old){location.href='classic.html';}
});
window.addEventListener('hashchange',route);
route();
if(xmasOn()){try{document.documentElement.className=(document.documentElement.className+' xmas').trim();}catch(e){} snowStart();}
setTimeout(loadLive,1500);
if('serviceWorker' in navigator){window.addEventListener('load',function(){
  var hadController=!!navigator.serviceWorker.controller, reloaded=false;
  navigator.serviceWorker.addEventListener('controllerchange',function(){
    if(hadController&&!reloaded){reloaded=true;location.reload();}
  });
  navigator.serviceWorker.register('sw.js?v=147-c').then(function(reg){
    setTimeout(function(){try{reg.update();}catch(e){}},2500);
    setInterval(function(){try{reg.update();}catch(e){}},30*60*1000);
    document.addEventListener('visibilitychange',function(){if(!document.hidden){try{reg.update();}catch(e){}}});
  }).catch(function(){});
});}

})();
