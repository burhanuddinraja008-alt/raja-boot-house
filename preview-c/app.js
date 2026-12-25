(function(){
'use strict';
var D=window.RBH_DATA, ITEMS=D.items.slice(), BASE=D.base, WA='919022150546';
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
function photo(p,i){var f=p.f[i||0];if(!f)return '';return /^https?:/.test(f)?f:BASE+f;}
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
var LOGO=BASE+'rbh-icon-mark-v2.png';

function header(){
  return '<div class="bar">'+
    '<a href="#/" style="display:flex;align-items:center;gap:9px"><img src="'+LOGO+'" alt="Raja Boot House logo" width="30" height="30"><span class="nm">Raja Boot House<i>Dharni · Melghat</i></span></a>'+
    '<div class="sp"><a class="pill" href="tel:+919022150546" aria-label="Call">'+PHONE+'</a>'+
    '<a class="pill wa" href="https://wa.me/'+WA+'" target="_blank" rel="noopener">'+WA_SVG+'Order</a></div>'+
  '</div>';
}

var NEWSET=new Set(ITEMS.slice().sort(byRank).slice(0,12).map(function(p){return p.n;}));
var BADGE={'New Collection':'New','New Arrival':'New','Followers Offer':'Offer','Vertex Offer':'Offer','Limited Sale':'Sale','Limited Stock':'Few left','Kisaan Favourite':'Farmer pick'};
function badge(p){
  if(p.oos)return '<span class="tag pink">Sold out</span>';
  var b=p.tag2&&BADGE[p.tag2];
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
  h+='<div class="reelwrap"><div class="reel" id="reel">'+newest.map(function(p){
    return '<a class="story" href="#/p/'+p.n+'">'+
      '<img src="'+photo(p)+'" alt="'+esc(p.name)+'">'+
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
function stopReel(){if(reelTimer){clearInterval(reelTimer);reelTimer=null;}}

function marquee(){
  var t='<span>★</span> ₹150 SE SHURU <span>★</span> NAYA MAAL AAYA <span>★</span> WHATSAPP PAR ORDER <span>★</span> DHARNI, MELGHAT <span>★</span> 126 PAIRS IN STOCK <span>★</span> ';
  return '<div class="marq"><div class="track">'+t+t+'</div></div>';
}
function viewHome(){
  var low=Math.min.apply(null,ITEMS.map(function(p){return p.p||99999;}));
  var cheap=ITEMS.filter(function(p){return p.p&&p.p<=200;}).sort(byRank).slice(0,8);
  var fresh=ITEMS.slice().sort(byRank).slice(10,22);
  var h=reelHTML()+marquee();
  h+='<div class="stickrow">'+D.cats.map(function(c){return '<a class="stick" href="#/c/'+c.k+'">'+esc(c.l)+'</a>';}).join('')+'</div>';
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
  if(!p)return '<div class="empty"><b>Not found</b><p><a href="#/">Back home</a></p></div>';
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
  h+='<p class="sub" style="margin-top:20px;line-height:1.7">Preview build · live site unchanged</p></div>';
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

function route(){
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
  if(parts[0]==='p'){var st=document.getElementById('strip');if(st)st.addEventListener('scroll',function(){
    var i=Math.round(st.scrollLeft/st.clientWidth),dots=document.querySelectorAll('.pdp .dots i');
    dots.forEach(function(d,j){d.classList.toggle('on',j===i);});},{passive:true});}
  else startReel();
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
window.addEventListener('hashchange',route);
route();
setTimeout(function(){if(!localStorage.getItem('rbh3:seen')){toast('Preview · live site untouched');localStorage.setItem('rbh3:seen','1');}},900);
})();
