(function(){
'use strict';
var D=window.RBH_DATA, ITEMS=D.items.slice(), BASE=D.base, WA='919022150546';
var SITE='https://burhanuddinraja008-alt.github.io/raja-boot-house/preview/';
var app=document.getElementById('app'), tabbar=document.getElementById('tabbar'), sheetRoot=document.getElementById('sheet-root');
var saved=new Set(JSON.parse(localStorage.getItem('rbh2:saved')||'[]'));
var state={sort:'new',cat:'all',q:''};

/* ---------- helpers ---------- */
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c];});}
function money(n){return '₹'+Number(n).toLocaleString('en-IN');}
function price(p){return p.p!=null?money(p.p):(p.offer||'Ask price');}
function mrp(p){return p.mrpv&&p.p&&p.mrpv>p.p?money(p.mrpv):'';}
function off(p){if(!(p.mrpv&&p.p&&p.mrpv>p.p))return '';return Math.round((1-p.p/p.mrpv)*100)+'% off';}
function photo(p,i){var f=p.f[i||0];if(!f)return '';return /^https?:/.test(f)?f:BASE+f;}
function clean(p){return p.cs>=180;}
function prodLink(n){return n<=120?BASE+'p/'+n+'.html':BASE+'#p'+n;}
function catLabel(k){for(var i=0;i<D.cats.length;i++)if(D.cats[i].k===k)return D.cats[i].l;return 'All pairs';}
function byRank(a,b){return a.rank-b.rank||a.n-b.n;}
function saveSet(){localStorage.setItem('rbh2:saved',JSON.stringify(Array.from(saved)));}
function toast(msg){var t=document.getElementById('toast');t.textContent=msg;t.classList.add('on');clearTimeout(toast._t);toast._t=setTimeout(function(){t.classList.remove('on');},2200);}
var WA_SVG='<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12.04 2a9.9 9.9 0 0 0-8.4 15.1L2 22l5-1.6A9.9 9.9 0 1 0 12.04 2Zm0 1.8a8.1 8.1 0 1 1-4.1 15.1l-.3-.2-2.9.9.9-2.8-.2-.3a8.1 8.1 0 0 1 6.6-12.7Zm-3.5 3.9c-.2 0-.5.1-.7.4-.2.3-.9.9-.9 2.2s.9 2.5 1 2.7c.2.2 1.8 2.8 4.4 3.8 2.2.9 2.6.7 3.1.6.5 0 1.5-.6 1.7-1.2.2-.6.2-1.1.2-1.2-.1-.1-.3-.2-.5-.3l-1.7-.8c-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1-.3-.1-1.1-.4-2-1.3-.7-.6-1.2-1.4-1.3-1.6-.1-.2 0-.4.1-.5l.4-.5c.1-.2.2-.3.3-.5v-.4l-.8-1.9c-.2-.5-.4-.4-.6-.4h-.5Z"/></svg>';
var HEART='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20.3 4.9 13a4.6 4.6 0 0 1 6.5-6.5l.6.6.6-.6A4.6 4.6 0 1 1 19.1 13Z"/></svg>';
var ARROW='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h13M13 6l6 6-6 6"/></svg>';
var CHEV='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg>';
var BACK='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 6l-6 6 6 6"/></svg>';
var SEARCHI='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/></svg>';
var PHONE='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6.5 3.5h3l1.5 4-2 1.4a12 12 0 0 0 5.6 5.6l1.4-2 4 1.5v3a2 2 0 0 1-2.2 2A16.5 16.5 0 0 1 4.5 5.7 2 2 0 0 1 6.5 3.5Z"/></svg>';
var TICK='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 12.5l5 5L20 6.5"/></svg>';
var LOGO='<svg viewBox="0 0 48 48" aria-hidden="true"><rect width="48" height="48" rx="14" fill="#0C0E11"/><path d="M10.5 25.8 16.2 16.6 24 23.2 31.8 16.6 37.5 25.8Z" fill="#CBF24C"/><rect x="10.5" y="29.2" width="27" height="9.6" rx="4.8" fill="#F7F4ED"/><circle cx="33.4" cy="34" r="1.8" fill="#0C0E11" opacity=".16"/></svg>';

/* ---------- header ---------- */
function header(){
  return '<div class="previewbar"><b>Preview</b> · new look, not live yet</div>'+
  '<header class="hdr" id="hdr"><div class="wrap"><div class="hdr-in">'+
    '<a class="brand" href="#/">'+LOGO+'<span class="brand-txt"><b>Raja Boot House</b><i>Dharni · Melghat</i></span></a>'+
    '<div class="hdr-act">'+
      '<a class="iconbtn" href="tel:+919022150546" aria-label="Call the shop">'+PHONE+'</a>'+
      '<a class="iconbtn wa" href="https://wa.me/'+WA+'" target="_blank" rel="noopener" aria-label="WhatsApp the shop">'+WA_SVG+'</a>'+
    '</div>'+
  '</div></div></header>';
}
function searchbar(){
  return '<button class="searchbar" data-go="#/search" aria-label="Search products">'+SEARCHI+'<span>Search shoes, sandals, slippers</span></button>';
}

/* ---------- cards ---------- */
var NEWSET=new Set(ITEMS.slice().sort(byRank).slice(0,12).map(function(p){return p.n;}));
var BADGE={'New Collection':'New','New Arrival':'New','Followers Offer':'Offer','Vertex Offer':'Offer','Limited Sale':'Sale','Limited Stock':'Few left','Kisaan Favourite':'Farmer pick'};
function card(p){
  var b='';
  if(p.oos) b='<span class="badge grey">Sold out</span>';
  else if(p.tag2&&BADGE[p.tag2]&&(BADGE[p.tag2]!=='New'||NEWSET.has(p.n))) b='<span class="badge'+(BADGE[p.tag2]==='New'?' lime':'')+'">'+esc(BADGE[p.tag2])+'</span>';
  return '<a class="card'+(p.oos?' sold':'')+'" href="#/p/'+p.n+'">'+
    '<div class="card-img'+(p.cs>=200?' wb':'')+'">'+b+
      '<img loading="lazy" src="'+photo(p)+'" alt="'+esc(p.name+' '+p.colour)+'" onload="this.classList.add(\'in\')">'+
      '<button class="heart'+(saved.has(p.n)?' on':'')+'" data-save="'+p.n+'" aria-label="Save '+esc(p.name)+'" aria-pressed="'+(saved.has(p.n)?'true':'false')+'">'+HEART+'</button>'+
    '</div>'+
    '<div class="card-body">'+
      '<div class="card-name">'+esc(p.name)+'</div>'+
      '<div class="card-sub">'+esc(p.colour||p.brand||'')+'</div>'+
      '<div class="card-price"><b>'+price(p)+'</b>'+(mrp(p)?'<s>'+mrp(p)+'</s>':'')+(off(p)?'<span class="off">'+off(p)+'</span>':'')+'</div>'+
    '</div></a>';
}
function rail(list){
  return '<div class="rail">'+list.map(card).join('')+'</div>';
}

/* ---------- home ---------- */
function viewHome(){
  var newest=ITEMS.slice().sort(byRank).slice(0,10);
  var featured=ITEMS.slice().sort(function(a,b){return b.cs-a.cs||a.rank-b.rank;})[0];
  var low=Math.min.apply(null,ITEMS.map(function(p){return p.p||99999;}));
  var top10=new Set(newest.map(function(p){return p.n;}));
  var newcoll=ITEMS.filter(function(p){return p.tag2==='New Collection'&&!top10.has(p.n);}).sort(byRank);
  var cheap=ITEMS.filter(function(p){return p.p&&p.p<=200;}).sort(byRank).slice(0,12);
  var all=ITEMS.slice().sort(byRank).slice(0,12);
  var h='';
  h+='<section class="hero">'+
      '<div><span class="eyebrow">Raja Boot House</span><h1>Every step,<br><em>covered.</em></h1>'+
      '<p>'+ITEMS.length+' pairs from '+money(low)+'. Shoes, sandals and slippers for the whole family.</p>'+
      '<a class="cta" href="#/c/all">Shop all pairs '+ARROW+'</a></div>'+
      '<div class="hero-art"><a class="tile" href="#/p/'+featured.n+'"><img src="'+photo(featured)+'" alt="'+esc(featured.name)+'"></a><span class="tagpill">'+esc(featured.name.split(' ').slice(0,2).join(' '))+'</span></div>'+
    '</section>';
  h+='<div class="trust"><span>Order on WhatsApp</span><span>Shop in Dharni</span><span>Open daily 9 to 8</span></div>';
  h+='<nav class="cats" aria-label="Categories">'+D.cats.map(function(c){
      var pool=ITEMS.filter(function(p){return p.cat===c.k;}).slice().sort(function(a,b){return b.cs-a.cs;});var first=pool[0];
      return '<a class="cat" href="#/c/'+c.k+'"><span class="ph">'+(first?'<img loading="lazy" src="'+photo(first)+'" alt="">':'')+'</span><b>'+esc(c.l)+'</b><small>'+c.n+'</small></a>';
    }).join('')+'</nav>';
  h+='<section class="sec"><div class="sec-h"><h2>Just arrived</h2><small>'+newest.length+' latest</small><a href="#/new">See all '+ARROW+'</a></div>'+rail(newest)+'</section>';
  h+='<section class="sec"><div class="sec-h"><h2>New Collection</h2><small>'+newcoll.length+' pairs</small><a href="#/c/newcoll">See all '+ARROW+'</a></div>'+rail(newcoll.slice(0,10))+'</section>';
  h+='<section class="sec"><div class="sec-h"><h2>Under ₹200</h2><small>easy on the pocket</small><a href="#/u200">See all '+ARROW+'</a></div>'+rail(cheap)+'</section>';
  h+='<section class="sec"><div class="sec-h"><h2>All pairs</h2><small>'+ITEMS.length+' products</small><a href="#/c/all">View all '+ARROW+'</a></div><div class="grid">'+all.map(card).join('')+'</div></section>';
  h+=foot();
  return h;
}
function foot(){
  return '<div class="foot"><span class="lock">'+LOGO+'<span><small>Raja Boot House</small><small>Tingray Road, Dharni · Melghat</small></span></span><span class="tag">Preview build · live site unchanged</span></div>';
}

/* ---------- listing ---------- */
function sortList(list){
  if(state.sort==='plow')return list.slice().sort(function(a,b){return (a.p||1e9)-(b.p||1e9);});
  if(state.sort==='phigh')return list.slice().sort(function(a,b){return (b.p||0)-(a.p||0);});
  return list.slice().sort(byRank);
}
function viewList(title,sub,list,activeCat){
  var sorted=sortList(list);
  var h='<div class="page-h"><div class="kick">'+esc(sub)+'</div><h1>'+esc(title)+'</h1><p>'+sorted.length+' products</p></div>';
  h+='<div class="chips">'+[{k:'new',l:'Newest'},{k:'plow',l:'Price: low to high'},{k:'phigh',l:'Price: high to low'}].map(function(s){
      return '<button class="chip'+(state.sort===s.k?' on':'')+'" data-sort="'+s.k+'">'+s.l+'</button>';
    }).join('')+'</div>';
  h+='<div style="height:14px"></div>';
  h+='<div class="grid">'+sorted.map(card).join('')+'</div>';
  if(!sorted.length)h+='<div class="empty"><b>Nothing here yet</b><p>Try another category.</p></div>';
  h+=foot();
  return h;
}

/* ---------- product ---------- */
function viewProduct(n){
  var p=null;for(var i=0;i<ITEMS.length;i++)if(ITEMS[i].n===n)p=ITEMS[i];
  if(!p)return '<div class="empty"><b>Product not found</b><p><a href="#/">Back to home</a></p></div>';
  var imgs=p.f.map(function(f,i){return '<img src="'+photo(p,i)+'" alt="'+esc(p.name+' view '+(i+1))+'">';}).join('');
  var dots=p.f.length>1?'<div class="dots">'+p.f.map(function(_,i){return '<i class="'+(i===0?'on':'')+'"></i>';}).join('')+'</div>':'';
  var hl=(p.hl||[]).map(function(x){return '<li>'+TICK+'<span>'+esc(x)+'</span></li>';}).join('');
  var sizes=p.sz.length?p.sz.map(function(s){return '<button class="size" data-size="'+esc(s)+'">'+esc(s)+'</button>';}).join(''):'';
  var h='<div class="pdp"><div class="gallery"><div class="slides" id="slides">'+imgs+'</div>'+dots+
    '<div class="gal-actions"><button class="iconbtn" data-back aria-label="Back">'+BACK+'</button>'+
    '<button class="heart'+(saved.has(p.n)?' on':'')+'" data-save="'+p.n+'" aria-label="Save product">'+HEART+'</button></div></div>'+
    '<div class="pdp-body">'+
      '<div class="pdp-kick">'+esc(p.brand||'Raja Boot House')+(p.cat==='limited'?'':' · '+esc(catLabel(p.cat)))+'</div>'+
      '<h1>'+esc(p.name)+'</h1>'+
      '<div class="pdp-colour">'+esc(p.colour||'')+'</div>'+
      '<div class="price-big"><b>'+price(p)+'</b>'+(mrp(p)?'<s>'+mrp(p)+'</s>':'')+(off(p)?'<span class="off">'+off(p)+'</span>':'')+'</div>'+
      '<div class="price-note">'+(p.oos?'Out of stock right now':'Price confirmed on WhatsApp before you pay')+'</div>'+
      (sizes?'<div class="opt-h"><h3>Size</h3><span>'+esc(p.sizes||'')+'</span></div><div class="sizes" id="pdp-sizes">'+sizes+'</div>':'')+
      (hl?'<div class="opt-h"><h3>Key highlights</h3></div><ul class="hl">'+hl+'</ul>':'')+
      '<div class="opt-h"><h3>How ordering works</h3></div><div class="steps">'+
        '<div class="step"><span class="num">1</span><div><b>Pick your pair</b><p>Photo, colour and price are on this page.</p></div></div>'+
        '<div class="step"><span class="num">2</span><div><b>Confirm on WhatsApp</b><p>Send the pair, your size and your name.</p></div></div>'+
        '<div class="step"><span class="num">3</span><div><b>See it live</b><p>Ask for a video call to check the pair.</p></div></div>'+
        '<div class="step"><span class="num">4</span><div><b>Pay and collect</b><p>Payment is settled with the shop. Delivery charge extra.</p></div></div>'+
      '</div>'+
    '</div>'+
    '<div class="pdp-cta"><div class="in"><div class="p">'+'<b>'+price(p)+'</b>'+(mrp(p)?'<s>'+mrp(p)+'</s>':'')+'</div>'+
      '<button class="btn-wa'+(p.oos?' ink':'')+'" data-order="'+p.n+'">'+WA_SVG+(p.oos?'Notify me on WhatsApp':'Order on WhatsApp')+'</button></div></div>'+
  '</div>';
  return h;
}

/* ---------- search ---------- */
var SYN={joota:'shoes',juta:'shoes',joote:'shoes',shoe:'shoes',shoes:'shoes',chappal:'sandals',chapal:'sandals',sandal:'sandals',sleeper:'slides',slide:'slides',slider:'slides',flipflop:'flipflops','flip-flop':'flipflops',school:'school',ladies:'ladies',women:'ladies',kids:'kids',bacche:'kids',chhote:'kids'};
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
  var h='<div class="searchwrap"><div class="searchfield">'+SEARCHI+'<input id="q" type="search" placeholder="Search shoes, sandals, slippers" value="'+esc(state.q)+'" autocomplete="off"><button data-clear>Clear</button></div></div>';
  if(!state.q){
    h+='<div class="page-h" style="padding-top:6px"><h1>Search</h1><p>Try a name, a colour, or a size.</p></div>';
    h+='<div class="chips">'+['Sandals','Slides','School shoes','Ladies','Kids','Under 200','Puma','Paragon'].map(function(t){return '<button class="chip" data-q="'+esc(t)+'">'+esc(t)+'</button>';}).join('')+'</div>';
  }else{
    h+='<div class="page-h" style="padding-top:8px"><div class="kick">'+res.length+' results</div><h1>'+esc(state.q)+'</h1></div>';
    h+='<div class="grid">'+res.map(card).join('')+'</div>';
    if(!res.length)h+='<div class="empty"><b>No match</b><p>Try "sandal", "school" or a colour like "black".</p></div>';
  }
  return h;
}

/* ---------- saved ---------- */
function viewSaved(){
  var list=ITEMS.filter(function(p){return saved.has(p.n);}).sort(byRank);
  var h='<div class="page-h"><div class="kick">Your list</div><h1>Saved pairs</h1><p>'+list.length+' saved</p></div>';
  if(list.length)h+='<div class="grid">'+list.map(card).join('')+'</div>';
  else h+='<div class="empty"><b>Nothing saved yet</b><p>Tap the heart on any pair to keep it here.</p></div>';
  return h;
}

/* ---------- shop ---------- */
function viewShop(){
  var h='<div class="page-h"><div class="kick">Browse</div><h1>Shop by category</h1><p>'+ITEMS.length+' products in stock</p></div>';
  h+=D.cats.map(function(c){
    var pool=ITEMS.filter(function(p){return p.cat===c.k;}).slice().sort(function(a,b){return b.cs-a.cs;});var first=pool[0];
    return '<a class="catrow" href="#/c/'+c.k+'"><img loading="lazy" src="'+(first?photo(first):'')+'" alt=""><span><b>'+esc(c.l)+'</b><small>'+c.n+' products</small></span><span class="arrow">'+CHEV+'</span></a>';
  }).join('');
  h+=foot();
  return h;
}

/* ---------- store ---------- */
function viewStore(){
  var h='<div class="page-h"><div class="kick">Visit us</div><h1>Raja Boot House</h1><p>Tingray Road, Dharni, Melghat, Maharashtra</p></div>';
  h+='<div class="panel"><h3>Shop details</h3>'+
    '<div class="row"><span>Address</span><span style="text-align:right">Tingray Road, Dharni<br>Melghat, Maharashtra 444702</span></div>'+
    '<div class="row"><span>Open</span><span>Daily, 9:00 AM to 8:00 PM</span></div>'+
    '<div class="row"><span>Phone</span><span>+91 90221 50546</span></div>'+
    '<div class="row"><span>Delivery</span><span>Charge extra</span></div>'+
    '<div class="storebtns"><a class="btn lime" href="https://wa.me/'+WA+'" target="_blank" rel="noopener">'+WA_SVG+'WhatsApp</a>'+
    '<a class="btn dark" href="tel:+919022150546">'+PHONE+'Call shop</a>'+
    '<a class="btn" href="https://www.google.com/maps/search/?api=1&query=Raja+Boot+House+Dharni" target="_blank" rel="noopener">Directions</a>'+
    '<a class="btn" href="#/shop">Browse pairs</a></div></div>';
  h+='<div class="panel"><h3>How ordering works</h3><p>Pick a pair here, then message the shop on WhatsApp with your size. The shop confirms the price and stock, you can ask for a video call to see the pair, and payment is settled with the shop.</p></div>';
  h+=foot();
  return h;
}

/* ---------- sheet ---------- */
var sheetSize=null;
function openSheet(n){
  var p=null;for(var i=0;i<ITEMS.length;i++)if(ITEMS[i].n===n)p=ITEMS[i];
  if(!p)return;
  sheetSize=p.sz.length===1?p.sz[0]:null;
  sheetRoot.innerHTML='<div class="scrim" data-close></div><div class="sheet" role="dialog" aria-modal="true" aria-label="Order on WhatsApp"><div class="grab"></div>'+
    '<div class="sheet-h"><img src="'+photo(p)+'" alt=""><div><b>'+esc(p.name)+'</b><small>'+esc(p.colour||'')+' · '+price(p)+'</small></div></div>'+
    (p.sz.length?'<div class="opt-h"><h3>'+(p.oos?'Notify me':'Your size')+'</h3><span>'+esc(p.sizes||'')+'</span></div><div class="sizes" id="sheet-sizes">'+
      p.sz.map(function(s){return '<button class="size'+(sheetSize===s?' on':'')+'" data-sheet-size="'+esc(s)+'">'+esc(s)+'</button>';}).join('')+'</div>':'')+
    '<button class="btn-wa send" data-send="'+p.n+'">'+WA_SVG+(p.oos?'Notify me on WhatsApp':'Send on WhatsApp')+'</button>'+
    '<div class="sheet-note">Opens WhatsApp with the pair, price and size. Nothing is paid online.</div>'+
  '</div>';
  sheetRoot.classList.add('open');
  document.body.style.overflow='hidden';
}
function closeSheet(){sheetRoot.classList.remove('open');document.body.style.overflow='';setTimeout(function(){sheetRoot.innerHTML='';},260);}
function waLink(p,size){
  var msg;
  if(p.oos){
    msg='Hi Raja Boot House! Please tell me when this pair is back in stock: '+p.name+' ('+p.colour+'). (#\\u0023'+p.n+')';
    msg='Hi Raja Boot House! Please tell me when this pair is back in stock: '+p.name+' ('+(p.colour||'')+'). (#'+p.n+')\nProduct: '+prodLink(p.n);
  }else{
    msg='Hi Raja Boot House! I saw '+p.name+' ('+(p.colour||'')+') for '+price(p)+(mrp(p)?' (MRP '+mrp(p)+')':'')+'. Please confirm size and stock. (#'+p.n+')\nProduct: '+prodLink(p.n)+(size?'\nSize: '+size:'')+'\nQty: 1';
  }
  return 'https://wa.me/'+WA+'?text='+encodeURIComponent(msg);
}

/* ---------- tabbar ---------- */
function tabbarHTML(active){
  var items=[['#/','Home','M3 11l9-8 9 8v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z'],
    ['#/shop','Shop','M4 7h16l-1.4 12.2a2 2 0 0 1-2 1.8H7.4a2 2 0 0 1-2-1.8Z M9 7V5.5a3 3 0 0 1 6 0V7'],
    ['#/search','Search','circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"'],
    ['#/saved','Saved','M12 20.3 4.9 13a4.6 4.6 0 0 1 6.5-6.5l.6.6.6-.6A4.6 4.6 0 1 1 19.1 13Z'],
    ['#/store','Store','M4 10v9a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-9 M3 10l2-6h14l2 6 M9 20v-5h6v5']];
  return items.map(function(it){
    var path=it[2].indexOf('circle')===0||it[2].indexOf('path')===0?'':'<path d="'+it[2].split(' M')[0]+'"/>';
    var svg;
    if(it[1]==='Search')svg='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/></svg>';
    else svg='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="'+it[2]+'"/></svg>';
    var badge=it[1]==='Saved'&&saved.size?'<span class="badge">'+saved.size+'</span>':'';
    return '<a href="'+it[0]+'" class="'+(active===it[0]?'on':'')+'">'+svg+badge+'<span>'+it[1]+'</span></a>';
  }).join('');
}

/* ---------- router ---------- */
function route(){
  var h=location.hash.replace(/^#/,'')||'/';
  var parts=h.split('/').filter(Boolean);
  var view='',active='#/';
  state.cat='all';
  if(parts[0]==='p'&&parts[1]){view=viewProduct(+parts[1]);active='';}
  else if(parts[0]==='c'&&parts[1]){
    var k=parts[1];
    var list=k==='all'?ITEMS:ITEMS.filter(function(p){return p.cat===k;});
    view=viewList(catLabel(k),'Category',list,k);active='#/shop';state.cat=k;
  }
  else if(parts[0]==='new'){view=viewList('Just arrived','Newest first',ITEMS.slice().sort(byRank),'all');active='#/';}
  else if(parts[0]==='u200'){view=viewList('Under ₹200','Easy on the pocket',ITEMS.filter(function(p){return p.p&&p.p<=200;}),'all');active='#/';}
  else if(parts[0]==='search'){view=viewSearch();active='#/search';}
  else if(parts[0]==='saved'){view=viewSaved();active='#/saved';}
  else if(parts[0]==='shop'){view=viewShop();active='#/shop';}
  else if(parts[0]==='store'){view=viewStore();active='#/store';}
  else {view=viewHome();active='#/';}
  app.innerHTML=header()+'<main class="wrap">'+view+'</main>';
  tabbar.innerHTML=tabbarHTML(active);
  if(parts[0]!=='p')window.scrollTo(0,0);
  var q=document.getElementById('q');
  if(q){q.focus();q.setSelectionRange(q.value.length,q.value.length);}
  var slides=document.getElementById('slides');
  if(slides){slides.addEventListener('scroll',function(){
    var i=Math.round(slides.scrollLeft/slides.clientWidth),dots=slides.parentNode.querySelectorAll('.dots i');
    dots.forEach(function(d,j){d.classList.toggle('on',j===i);});
  },{passive:true});}
}

/* ---------- events ---------- */
document.addEventListener('click',function(e){
  var t=e.target.closest('[data-save]');
  if(t){e.preventDefault();var n=+t.dataset.save;
    if(saved.has(n)){saved.delete(n);toast('Removed from saved');}else{saved.add(n);toast('Saved to your list');}
    saveSet();
    document.querySelectorAll('[data-save="'+n+'"]').forEach(function(b){b.classList.toggle('on',saved.has(n));b.setAttribute('aria-pressed',saved.has(n));});
    tabbar.innerHTML=tabbarHTML(document.querySelector('#tabbar a.on')?document.querySelector('#tabbar a.on').getAttribute('href'):'#/');
    if(location.hash.indexOf('/saved')>-1)route();
    return;}
  var go=e.target.closest('[data-go]');
  if(go){e.preventDefault();location.hash=go.dataset.go;return;}
  var back=e.target.closest('[data-back]');
  if(back){e.preventDefault();history.length>1?history.back():location.hash='#/';return;}
  var so=e.target.closest('[data-sort]');
  if(so){state.sort=so.dataset.sort;route();window.scrollTo(0,0);return;}
  var qq=e.target.closest('[data-q]');
  if(qq){state.q=qq.dataset.q;route();return;}
  if(e.target.closest('[data-clear]')){state.q='';route();return;}
  var sz=e.target.closest('[data-size]');
  if(sz){document.querySelectorAll('#pdp-sizes .size').forEach(function(b){b.classList.remove('on');});sz.classList.add('on');var p=null;var id=+location.hash.split('/')[2];for(var i=0;i<ITEMS.length;i++)if(ITEMS[i].n===id)p=ITEMS[i];
    if(p)document.querySelector('[data-order]').dataset.size=sz.dataset.size;return;}
  var ord=e.target.closest('[data-order]');
  if(ord){e.preventDefault();openSheet(+ord.dataset.order);return;}
  var ss=e.target.closest('[data-sheet-size]');
  if(ss){sheetSize=ss.dataset.sheetSize;document.querySelectorAll('#sheet-sizes .size').forEach(function(b){b.classList.remove('on');});ss.classList.add('on');return;}
  var sd=e.target.closest('[data-send]');
  if(sd){var id2=+sd.dataset.send,p2=null;for(var j=0;j<ITEMS.length;j++)if(ITEMS[j].n===id2)p2=ITEMS[j];
    if(p2){window.open(waLink(p2,sheetSize),'_blank','noopener');closeSheet();}return;}
  if(e.target.closest('[data-close]')){closeSheet();return;}
  if(e.target.closest('.searchbar')){location.hash='#/search';return;}
});
document.addEventListener('input',function(e){
  if(e.target.id==='q'){state.q=e.target.value;var pos=e.target.selectionStart;route();var q=document.getElementById('q');if(q){q.focus();q.setSelectionRange(pos,pos);} }
});
window.addEventListener('keydown',function(e){if(e.key==='Escape')closeSheet();});
window.addEventListener('scroll',function(){var hdr=document.getElementById('hdr');if(hdr)hdr.classList.toggle('stuck',window.scrollY>4);},{passive:true});
window.addEventListener('hashchange',route);
route();
setTimeout(function(){if(!localStorage.getItem('rbh2:seen')){toast('Preview of the new look. Live site is unchanged.');localStorage.setItem('rbh2:seen','1');}},900);
})();
