/* Isolated live-catalog bridge. Existing products remain the offline fallback. */
(function(root){'use strict';
const BASE='https://burhanuddinraja008-alt.github.io/raja-boot-house/';
const OWNER='fCdTcM2FncQ5ngHH0IfMS6QLPXx1';
const CONFIG={apiKey:'AIzaSyBWl9NX064CJAZa03ltvVoF97X7_1BkGzs',authDomain:'raja-boot-house-dharni.firebaseapp.com',projectId:'raja-boot-house-dharni',appId:'1:983191567554:web:8feb614da884b5df29cf5b'};
const CATS=['grid-shoes','grid-sandals','grid-sliders','grid-flipflops','grid-shoes2','grid-school','grid-kids','grid-ladies','grid-limited','grid-newcoll'];
const photoCache=new Map();
/* Speed: use the small WebP copy of a photo when one exists (the .jpg stays on the site as a fallback). */
const WEBP=new Set(["1-119-w20","1-3-56-paragon-kolhapuri-poster","1-47-white-1","1-53-paragon-kids-sandal-navy-front","1-57-paragon-stimulus-a-side","1-gandhi-jayanti-banner","1-logo-new","1-poster-limited-58","1-rbh-limited-58a","1-rbh-vertex-offers-desktop","1-trending-power-olive","10-55-paragon-kids-chappal-green-sole","100-w01","101-w02","102-w03","103-w04","104-w05","105-w06","106-w07","107-w08","108-w09","109-w10","11-b01","11-rbh-limited-60c","110-w11","111-w12","112-w13","113-w14","114-w15","115-w16","116-w17","117-w18","12-rbh-limited-61a","123-t01","124-t02","125-t03","126-t04","127-t05","128-t06","129-t07","130-t08","131-t09","132-t10","133-t11","134-t12","135-t13","136-t14","137-t15","138-t16","139-t17","14-142-t20","140-t18","142-m01","143-m02","144-m03","145-m04","146-m05","147-m06","148-m07","149-m08","15-rbh-limited-62a","150-m09","151-m10","152-m11","153-m12","154-m13","155-m14","156-m15","157-m16","158-m17","159-m18","16-144-t22","16-rbh-limited-62b","18-rbh-limited-63a","2-4-56-paragon-kolhapuri-top-sole","2-47-white-2","2-53-paragon-kids-sandal-navy-side","2-57-paragon-stimulus-b-side","2-poster-limited-59","2-rbh-limited-58b","2-rbh-vertex-offers-mobile","2-trending-power-navy","20-b10","20-rbh-limited-63c","21-rbh-limited-64a","22-rbh-limited-64b","23-rbh-limited-64c","26-154-m20","26-rbh-limited-65c","29-156-m22","3-121-w22","3-48-white-1","3-5-56-paragon-kolhapuri-worn","3-53-paragon-kids-sandal-navy-top","3-57-paragon-stimulus-c-top","3-poster-limited-60","3-rbh-limited-58c","31-rbh-limited-67b","4-49-white-1","4-53-paragon-kids-sandal-navy-sole","4-57-paragon-stimulus-d-back","4-6-56-paragon-kolhapuri-angle","4-poster-limited-61","4-rbh-festive-video-poster","48-134-w35","5-50-white-1","5-54-paragon-kids-sandal-black-front","5-57-paragon-stimulus-e-sole","5-poster-limited-62","51-157-t35","6-50-white-2","6-54-paragon-kids-sandal-black-side","6-poster-limited-63","6-rbh-limited-59a","63-138-w39","7-51-white-1","7-54-paragon-kids-sandal-black-sole","7-poster-limited-65","70-161-t39","77-173-m39","8-51-white-2","8-55-paragon-kids-chappal-green-top","8-poster-limited-66","8-rbh-limited-59c","9-52-white-1","9-55-paragon-kids-chappal-green-side","9-poster-limited-67","rbh-dl3475-20261015","rbh-dl3530-20261015","rbh-lp1422-20261015","rbh-nc-79-0","rbh-nc-80-0","rbh-nc-81-0","rbh-nc-81-2","rbh-nc-82-0","rbh-nc-82-1","rbh-nc-83-0","rbh-nc-83-1","rbh-nc-84-0","rbh-nc-84-1","rbh-nc-85-0","rbh-nc-86-0","rbh-nc-86-1","rbh-nc-86-3","rbh-new-88-1","rbh-new-89-1","rbh-new-89-2","rbh-new-89-3","rbh-new-90-1","rbh-paragon-poster-87","rbh-poster-88","rbh-poster-89","rbh-poster-90","rbh-poster-91","rbh-poster-98","rbh-poster-99","rbh-power-poster-6","rbh-power-poster-7","rbh-poster-117","rbh-poster-117-navy","rbh-poster-117-white","rbh-poster-118","rbh-poster-119","rbh-poster-119-green","rbh-poster-120","rbh-new-117-navy","rbh-new-117-white","rbh-new-117-white-2","rbh-new-118-brown","rbh-new-118-brown-2","rbh-new-118-brown-3","rbh-new-118-green","rbh-new-118-green-2","rbh-new-119-green","rbh-new-119-navy","rbh-new-120-navy","rbh-new-120-black","rbh-new-120-grey"]);
function webp(u){return String(u).replace(/^((?:https:\/\/burhanuddinraja008-alt\.github\.io\/raja-boot-house\/)?)([A-Za-z0-9_-]+)\.jpg$/,(m,a,n)=>WEBP.has(n)?a+n+'.webp':m);}

function valid(p){return ['name','brand','colour','sizes','tag','tag2'].every(k=>p[k]===undefined||typeof p[k]==='string'&&!/[<>"]/g.test(p[k]))&&p.f?.every(u=>typeof u==='string'&&!/[<>" ]/.test(u))&& Number.isInteger(p.n)&&p.n>0&&p.n<1000000&&typeof p.name==='string'&&p.name.trim().length>0&&p.name.length<=100&&CATS.includes(p.cat)&&Array.isArray(p.f)&&p.f.length>0&&p.f.length<=8;}
function clean(p){const out={};for(const k of ['n','brand','name','colour','cols','offer','mrp','sizes','szarr','tag','tag2','c','f','cat','rank','hidden','oos','revision','highlights','offerNote'])if(p[k]!==undefined)out[k]=p[k];return out;}
function merge(seed,docs){const map=new Map(seed.map(p=>[p.n,clean(p)]));docs.forEach(p=>{if(valid(p))map.set(p.n,clean(p));});return Array.from(map.values()).sort((a,b)=>a.rank-b.rank||a.n-b.n);}
function safe(s){return String(s||'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
const SHARE_PAGES=new Set(Array.from({length:120},(_,i)=>i+1));
root.RBHProductLink=function(n){n=+n;if(!n)return BASE;return SHARE_PAGES.has(n)?BASE+'p/'+n+'.html':BASE+'#p'+n;};
function item(p){p={...p,szarr:(p.szarr?.length?p.szarr:['6','7','8','9','10']).map(String),f:p.f.map(u=>/^(https:|data:image\/jpeg;|rbhphoto:)/.test(u)?webp(u):BASE+webp(u))};p.c=p.f[0];p.wa='https://wa.me/919022150546?text='+encodeURIComponent('Hi Raja Boot House! I saw '+p.name+' ('+p.colour+') for '+(p.offer||'price on request')+'. Please confirm size and stock. (#'+p.n+')\nProduct: '+root.RBHProductLink(p.n));return p;}
function connect(){if(!firebase.apps.length)firebase.initializeApp(CONFIG);return{db:firebase.firestore(),auth:firebase.auth()};}
async function photo(db,key){if(!key.startsWith('rbhphoto:'))return key;if(!photoCache.has(key))photoCache.set(key,db.collection('catalogPhotos').doc(key.slice(9)).get().then(s=>{if(!s.exists)throw Error('Photo unavailable');const d=s.data();if(!/^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(d.data))throw Error('Invalid photo');return d.data;}).catch(e=>{photoCache.delete(key);throw e;}));return photoCache.get(key);}
async function hydrate(db,p){const v=item(p);v.f=await Promise.all(v.f.map(u=>photo(db,u)));v.c=v.f[0];return v;}
function watch(db,seed,onChange,onError){let overrides={},docs=[],meta={fromCache:true},seen=false;const send=()=>{if(!seen)return;onChange(merge(seed,docs).map(p=>{const o=overrides[p.n]||{};return{...p,offer:typeof o.offer==='string'?o.offer:p.offer,mrp:typeof o.mrp==='string'?o.mrp:p.mrp,oos:o.oos===true||o.stock===0||p.oos===true};}),meta);};
  const unsub=db.collection('catalogProducts').onSnapshot(s=>{docs=s.docs.map(d=>d.data());meta={fromCache:s.metadata.fromCache};seen=true;send();},onError);const unov=db.collection('overrides').onSnapshot(s=>{overrides={};s.forEach(d=>overrides[d.id]=d.data());send();},onError);return()=>{unsub();unov();};}
async function compress(file){if(!/^image\/(jpeg|png|webp)$/.test(file.type)||file.size>20*1024*1024)throw Error('Choose a JPG, PNG or WebP photo (up to 20 MB).');const bitmap=await createImageBitmap(file);const canvas=document.createElement('canvas');const scale=Math.min(1,900/Math.max(bitmap.width,bitmap.height));canvas.width=Math.round(bitmap.width*scale);canvas.height=Math.round(bitmap.height*scale);const ctx=canvas.getContext('2d');ctx.fillStyle='#fff';ctx.fillRect(0,0,canvas.width,canvas.height);ctx.drawImage(bitmap,0,0,canvas.width,canvas.height);bitmap.close();let data='';for(let q=.82;q>=.35;q-=.08){data=canvas.toDataURL('image/jpeg',q);if(data.length<=220000)break;}if(data.length>220000)throw Error('The photo is too large. Choose a smaller or cropped photo.');return data;}
async function save(db,auth,p,uploads,expectedRevision){if(auth.currentUser?.uid!==OWNER)throw Error('Only the owner can save changes.');p=clean(p);if(!valid(p))throw Error('Check the product details.');return db.runTransaction(async tx=>{const ref=db.collection('catalogProducts').doc(String(p.n)),s=await tx.get(ref);if((s.data()?.revision||0)!==expectedRevision)throw Error('This product changed in another tab. Refresh before editing.');p.revision=expectedRevision+1;for(const u of uploads)tx.set(db.collection('catalogPhotos').doc(u.id),{data:u.data,productId:p.n,owner:OWNER,createdAt:firebase.firestore.FieldValue.serverTimestamp()});tx.set(ref,{...p,updatedAt:firebase.firestore.FieldValue.serverTimestamp(),actor:OWNER});/* Keep legacy price overrides aligned, but leave verified-stock fields untouched. */tx.set(db.collection('overrides').doc(String(p.n)),{offer:p.offer,mrp:p.mrp,oos:p.oos===true},{merge:true});return p;});}

/* ---- Single catalog document (catalog/live): 1 read per visit ---- */
const DOC=()=>firebase.firestore().collection('catalog').doc('live');
function docItems(data){const arr=(data&&Array.isArray(data.items))?data.items:[];return arr.filter(valid);}
function watchDoc(db,seed,onChange,onError,onMissing){
  let seen=false,done=false;
  const unsub=db.collection('catalog').doc('live').onSnapshot(function(s){
    if(done)return;
    if(!s.exists){done=true;seen=true;if(onMissing)onMissing();return;}
    const items=docItems(s.data());
    if(!items.length){done=true;seen=true;if(onMissing)onMissing();return;}
    seen=true;
    onChange(merge(seed,items).map(p=>({...p})),{fromCache:s.metadata.fromCache});
  },function(e){ if(!seen&&!done){done=true;if(onMissing)onMissing();} if(onError)onError(e); });
  return unsub;
}
function buildDoc(db,products){
  if(!db)return Promise.reject(Error('No connection.'));
  const items=products.map(p=>clean(p)).filter(valid);
  return db.collection('catalog').doc('live').set({v:1,revision:1,items:items,updatedAt:firebase.firestore.FieldValue.serverTimestamp()},{merge:false}).then(()=>items.length);
}
function appendDocItem(db,product){
  const ref=db.collection('catalog').doc('live');
  return db.runTransaction(tx=>tx.get(ref).then(s=>{
    if(!s.exists)throw Error('NO_DOC');
    const d=s.data()||{};const items=(d.items||[]).slice();
    if(items.some(p=>Number(p.n)===Number(product.n)))throw Error('EXISTS');
    items.push(clean(product));
    tx.set(ref,{items:items,revision:(d.revision||0)+1,v:1,updatedAt:firebase.firestore.FieldValue.serverTimestamp()},{merge:true});
    return product;
  }));
}
function updateDocItem(db,product,patch){
  const ref=db.collection('catalog').doc('live');
  const n=Number(product&&product.n);
  return db.runTransaction(tx=>tx.get(ref).then(s=>{
    if(!s.exists)throw Error('NO_DOC');
    const d=s.data()||{};const items=(d.items||[]).slice();
    let i=items.findIndex(p=>Number(p.n)===n);
    if(i<0){const fresh=Object.assign({},clean(product),patch);if(!valid(fresh))throw Error('NOT_FOUND');items.push(fresh);i=items.length-1;}
    else items[i]=Object.assign({},items[i],patch);
    tx.set(ref,{items:items,revision:(d.revision||0)+1,v:1,updatedAt:firebase.firestore.FieldValue.serverTimestamp()},{merge:true});
    return items[i];
  }));
}
root.RBHCatalog={OWNER,CONFIG,CATS,BASE,valid,clean,merge,item,safe,connect,watch,watchDoc,buildDoc,appendDocItem,updateDocItem,compress,hydrate,photo,save};
})(window);
