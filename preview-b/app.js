(function(){
'use strict';
var D=window.RBH_DATA, ITEMS=D.items.slice(), BASE=D.base, WA='919022150546';
var app=document.getElementById('app'), tabbar=document.getElementById('tabbar'), sheetRoot=document.getElementById('sheet-root');
var saved=new Set(JSON.parse(localStorage.getItem('rbhb:saved')||'[]'));
var state={q:''};
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c];});}
function money(n){return '₹'+Number(n).toLocaleString('en-IN');}
function price(p){return p.p!=null?money(p.p):(p.offer||'Ask');}
function mrp(p){return p.mrpv&&p.p&&p.mrpv>p.p?money(p.mrpv):'';}
function off(p){return p.mrpv&&p.p&&p.mrpv>p.p?Math.round((1-p.p/p.mrpv)*100)+'% off':'';}
function photo(p,i){var f=p.f[i||0];return /^https?:/.test(f)?f:BASE+f;}
function prodLink(n){return n<=120?BASE+'p/'+n+'.html':BASE+'#p'+n;}
function byRank(a,b){return a.rank-b.rank||a.n-b.n;}
function catLabel(k){for(var i=0;i<D.cats.length;i++)if(D.cats[i].k===k)return D.cats[i].l;return 'All pairs';}
function toast(m){var t=document.getElementById('toast');t.textContent=m;t.classList.add('on');clearTimeout(toast._t);toast._t=setTimeout(function(){t.classList.remove('on');},2000);}
var LOGO='<img src="'+BASE+'rbh-icon-mark-v2.png" alt="Raja Boot House logo">';
var ARROW='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12h15M13 6l6 6-6 6"/></svg>';
var DOWN='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M12 4v15M6 13l6 6 6-6"/></svg>';
var BACK='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M20 12H5M11 6l-6 6 6 6"/></svg>';
function header(){
  return '<header class="top">'+LOGO+'<span class="wm">Raja Boot House</span><span class="sp"><a href="#/shop">Index</a><a href="#/search">Search</a><a href="https://wa.me/'+WA+'" target="_blank" rel="noopener">Order</a></span></header>';
}
function slide(p,i){
  var flag=p.oos?'Sold out':((p.tag2==='New Collection'||p.tag2==='New Arrival')?'New':'');
  return '<section class="slide">'+
    '<div class="shot"><span class="num">'+String(i+1).padStart(2,'0')+'</span>'+(flag?'<span class="flag">'+esc(flag)+'</span>':'')+
      '<img loading="'+(i<2?'eager':'lazy')+'" src="'+photo(p)+'" alt="'+esc(p.name+' '+p.colour)+'"></div>'+
    '<div class="cap">'+
      '<div class="row"><span class="lbl">'+esc(catLabel(p.cat))+'</span><span class="lbl">'+esc(p.brand||'RBH')+'</span></div>'+
      '<h1>'+esc(p.name)+'</h1>'+
      '<div class="line"><span class="colour">'+esc(p.colour||'')+'</span><span class="price">'+price(p)+(mrp(p)?'<span class="mrp">'+mrp(p)+'</span>':'')+'</span></div>'+
      '<a class="open" href="#/p/'+p.n+'">View this pair '+ARROW+'</a>'+
    '</div></section>';
}
function viewHome(){
  var list=ITEMS.slice().sort(byRank);
  return header()+'<div class="deck" id="deck">'+list.map(slide).join('')+'</div>';
}
function viewCat(k){
  var list=k==='all'?ITEMS.slice().sort(byRank):ITEMS.filter(function(p){return p.cat===k;}).sort(byRank);
  var words=D.cats.map(function(c){return '<a href="#/c/'+c.k+'" class="'+(c.k===k?'on':'')+'">'+esc(c.l)+'</a>';}).join('');
  return header()+'<div class="list-top"><span class="lbl">Category</span><h1>'+esc(catLabel(k))+'</h1><div class="sub lbl">'+list.length+' pairs</div></div>'+
    '<nav class="catwords">'+words+'</nav><div class="deck" id="deck">'+list.map(slide).join('')+'</div>';
}
function viewProduct(n){
  var p=null;for(var i=0;i<ITEMS.length;i++)if(ITEMS[i].n===n)p=ITEMS[i];
  if(!p)return '<div class="empty"><b>Not found</b><p><a href="#/">Back</a></p></div>';
  var hl=(p.hl||[]).map(function(x){return '<li>'+esc(x)+'</li>';}).join('');
  var sizes=p.sz.map(function(s){return '<button class="size" data-size="'+esc(s)+'">'+esc(s)+'</button>';}).join('');
  return '<div class="pdp">'+
    '<div class="bar">'+LOGO+'<span class="lbl">'+esc(catLabel(p.cat))+'</span><button data-back aria-label="Back">'+BACK+'</button></div>'+
    '<div class="gal"><div class="strip" id="strip">'+p.f.map(function(f,i){return '<img loading="lazy" src="'+photo(p,i)+'" alt="'+esc(p.name+' '+(i+1))+'">';}).join('')+'</div>'+
      '<div class="count" id="count">'+p.f.map(function(_,i){return i+1;}).join(' / ')+'</div></div>'+
    '<div class="body">'+
      '<div class="kicker lbl-d">'+esc(p.brand||'Raja Boot House')+'</div>'+
      '<h1>'+esc(p.name)+'</h1><div class="sub">'+esc(p.colour||'')+'</div>'+
      '<div class="price">'+price(p)+(mrp(p)?'<s>'+mrp(p)+'</s>':'')+(off(p)?'<em>'+off(p)+'</em>':'')+'</div>'+
      (p.oos?'<p style="margin-top:10px;font-size:11px;letter-spacing:1.6px;text-transform:uppercase;color:#B23A1E">Sold out · ask on WhatsApp</p>':'')+
      '<div class="rule"></div><span class="lbl-d">Size</span><div class="sizes" id="pdp-sizes">'+sizes+'</div>'+
      '<div class="rule"></div>'+
      (hl?'<span class="lbl-d">Details</span><ul class="hl" style="margin-top:12px">'+hl+'</ul><div class="rule"></div>':'')+
      '<span class="lbl-d">Ordering</span><div class="steps" style="margin-top:12px">'+
        '<div class="step"><b>01</b><p>Pick the pair here.</p></div>'+
        '<div class="step"><b>02</b><p>Send it on WhatsApp with your size and name.</p></div>'+
        '<div class="step"><b>03</b><p>Ask for a video call to see the pair.</p></div>'+
        '<div class="step"><b>04</b><p>Pay and collect. Delivery charge extra.</p></div>'+
      '</div></div>'+
    '<div class="cta"><div class="in"><div class="p">'+price(p)+'<small>'+esc(p.sizes||'Confirm on WhatsApp')+'</small></div>'+
      '<button class="btn" data-order="'+p.n+'">'+(p.oos?'Notify me':'Order on WhatsApp')+'</button></div></div>'+
  '</div>';
}
function cardMini(p){return '<a class="card" href="#/p/'+p.n+'"><img loading="lazy" src="'+photo(p)+'" alt="'+esc(p.name)+'"><b>'+esc(p.name)+'</b><small>'+esc(p.colour||'')+'</small><div class="pr">'+price(p)+'</div></a>';}
function viewSearch(){
  var q=state.q.trim().toLowerCase();
  var res=q?ITEMS.filter(function(p){return (p.name+' '+p.brand+' '+p.colour+' '+catLabel(p.cat)).toLowerCase().indexOf(q)>-1;}).sort(byRank):[];
  return header()+'<div class="page"><h1>Search</h1><div class="field"><input id="q" placeholder="Try sandal, black, school" value="'+esc(state.q)+'"></div>'+
    (q?'<div class="lbl" style="margin-top:18px">'+res.length+' results</div><div class="cards">'+res.map(cardMini).join('')+'</div>':'<div class="lbl" style="margin-top:22px">Names, colours, categories</div>')+'</div>';
}
function viewSaved(){
  var list=ITEMS.filter(function(p){return saved.has(p.n);}).sort(byRank);
  return header()+'<div class="page"><h1>Saved</h1><div class="lbl">'+list.length+' pairs</div>'+
    (list.length?'<div class="cards">'+list.map(cardMini).join('')+'</div>':'<div class="empty"><b>Nothing saved</b><p>Tap the heart on a product page.</p></div>')+'</div>';
}
function viewShop(){
  var newest=ITEMS.slice().sort(byRank).slice(0,6);
  return header()+'<div class="page"><h1>Index</h1><div class="lbl">'+ITEMS.length+' pairs in stock</div><div class="rows">'+
    D.cats.map(function(c){var pool=ITEMS.filter(function(p){return p.cat===c.k;}).sort(function(a,b){return b.cs-a.cs;});var first=pool[0];
      return '<a class="rowi" href="#/c/'+c.k+'">'+(first?'<span class="th"><img loading="lazy" src="'+photo(first)+'" alt=""></span>':'')+'<b>'+esc(c.l)+'</b><small>'+c.n+'</small>'+ARROW+'</a>';}).join('')+'</div>'+
    '<div class="lbl" style="margin-top:30px">Newest six</div><div class="cards">'+newest.map(cardMini).join('')+'</div>'+
    '<p style="margin-top:26px;font-size:13px"><a href="#/c/all" style="border-bottom:1px solid var(--accent);padding-bottom:2px">See all '+ITEMS.length+' pairs</a></p></div>';
}
function viewStore(){
  return header()+'<div class="page"><h1>Visit</h1><div class="lbl">Dharni · Melghat</div><div class="rows">'+
    '<div class="rowi"><b>Address</b><small>Tingray Road, Dharni 444702</small></div>'+
    '<div class="rowi"><b>Open</b><small>Daily 9 AM to 8 PM</small></div>'+
    '<a class="rowi" href="tel:+919022150546"><b>Call</b><small>+91 90221 50546</small></a>'+
    '<a class="rowi" href="https://wa.me/'+WA+'" target="_blank" rel="noopener"><b>WhatsApp</b><small>Order here</small></a>'+
    '<a class="rowi" href="https://www.google.com/maps/search/?api=1&query=Raja+Boot+House+Dharni" target="_blank" rel="noopener"><b>Directions</b><small>Google Maps</small></a>'+
    '<div class="rowi"><b>Delivery</b><small>Charge extra</small></div></div>'+
    '<p style="margin-top:26px;font-size:13px;line-height:1.6;color:var(--muted)">Pick a pair, message the shop on WhatsApp with your size, confirm the price and stock, ask for a video call if you want to see the pair, then pay.</p></div>';
}
var sheetSize=null;
function openSheet(n){
  var p=null;for(var i=0;i<ITEMS.length;i++)if(ITEMS[i].n===n)p=ITEMS[i];if(!p)return;
  sheetSize=p.sz.length===1?p.sz[0]:null;
  sheetRoot.innerHTML='<div class="scrim" data-close></div><div class="sheet" role="dialog" aria-modal="true"><h3>'+esc(p.name)+'</h3><div class="sub">'+esc(p.colour||'')+' · '+price(p)+'</div>'+
    '<div class="sizes" id="sheet-sizes">'+p.sz.map(function(s){return '<button class="size'+(sheetSize===s?' on':'')+'" data-sheet-size="'+esc(s)+'">'+esc(s)+'</button>';}).join('')+'</div>'+
    '<button class="btn send" data-send="'+p.n+'">'+(p.oos?'Notify me on WhatsApp':'Send on WhatsApp')+'</button>'+
    '<div class="note">Opens WhatsApp with the pair, price and size. Nothing is paid online.</div></div>';
  sheetRoot.classList.add('open');document.body.style.overflow='hidden';
}
function closeSheet(){sheetRoot.classList.remove('open');document.body.style.overflow='';setTimeout(function(){sheetRoot.innerHTML='';},240);}
function waLink(p,size){
  var msg=p.oos?('Hi Raja Boot House! Please tell me when this pair is back in stock: '+p.name+' ('+(p.colour||'')+'). (#'+p.n+')\nProduct: '+prodLink(p.n))
   :('Hi Raja Boot House! I saw '+p.name+' ('+(p.colour||'')+') for '+price(p)+(mrp(p)?' (MRP '+mrp(p)+')':'')+'. Please confirm size and stock. (#'+p.n+')\nProduct: '+prodLink(p.n)+(size?'\nSize: '+size:'')+'\nQty: 1');
  return 'https://wa.me/'+WA+'?text='+encodeURIComponent(msg);
}
function tabbarHTML(active){
  return [['#/','Home'],['#/shop','Index'],['#/search','Search'],['#/saved','Saved'],['#/store','Visit']].map(function(t){
    return '<a href="'+t[0]+'" class="'+(active===t[0]?'on':'')+'"><span>'+t[1]+'</span></a>';}).join('');
}
function route(){
  var h=location.hash.replace(/^#/,'')||'/';var parts=h.split('/').filter(Boolean);
  var view='',active='#/';
  if(parts[0]==='p'&&parts[1]){view=viewProduct(+parts[1]);active='';}
  else if(parts[0]==='c'&&parts[1]){view=viewCat(parts[1]);active='#/shop';}
  else if(parts[0]==='search'){view=viewSearch();active='#/search';}
  else if(parts[0]==='saved'){view=viewSaved();active='#/saved';}
  else if(parts[0]==='shop'){view=viewShop();active='#/shop';}
  else if(parts[0]==='store'){view=viewStore();active='#/store';}
  else {view=viewHome();active='#/';}
  app.innerHTML=view;tabbar.innerHTML=tabbarHTML(active);
  window.scrollTo(0,0);
  var q=document.getElementById('q');if(q){q.focus();}
  var strip=document.getElementById('strip');
  if(strip){strip.addEventListener('scroll',function(){var i=Math.round(strip.scrollLeft/strip.clientWidth);var c=document.getElementById('count');if(c){var out=[];for(var k=0;k<strip.children.length;k++)out.push(k===i?'['+(k+1)+']':(k+1));c.textContent=out.join(' / ');}}, {passive:true});}
  var deck=document.getElementById('deck');
  if(deck){var hint=document.getElementById('hint');if(hint){deck.addEventListener('scroll',function(){hint.style.opacity=deck.scrollTop>40?'0':'1';},{passive:true});}}
}
document.addEventListener('click',function(e){
  var back=e.target.closest('[data-back]');if(back){history.length>1?history.back():location.hash='#/';return;}
  var sz=e.target.closest('[data-size]');
  if(sz){document.querySelectorAll('#pdp-sizes .size').forEach(function(b){b.classList.remove('on');});sz.classList.add('on');return;}
  var ord=e.target.closest('[data-order]');if(ord){openSheet(+ord.dataset.order);return;}
  var ss=e.target.closest('[data-sheet-size]');
  if(ss){sheetSize=ss.dataset.sheetSize;document.querySelectorAll('#sheet-sizes .size').forEach(function(b){b.classList.remove('on');});ss.classList.add('on');return;}
  var sd=e.target.closest('[data-send]');
  if(sd){var n=+sd.dataset.send,p=null;for(var i=0;i<ITEMS.length;i++)if(ITEMS[i].n===n)p=ITEMS[i];if(p){window.open(waLink(p,sheetSize),'_blank','noopener');closeSheet();}return;}
  if(e.target.closest('[data-close]')){closeSheet();return;}
});
document.addEventListener('input',function(e){if(e.target.id==='q'){state.q=e.target.value;var pos=e.target.selectionStart;route();var q=document.getElementById('q');if(q){q.focus();q.setSelectionRange(pos,pos);}}});
window.addEventListener('keydown',function(e){if(e.key==='Escape')closeSheet();});
window.addEventListener('hashchange',route);
route();
})();
