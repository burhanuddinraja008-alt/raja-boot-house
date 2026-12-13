/* RBH Add Catalog - owner-only screen to add a new product with photos.
   Writes through RBHCatalog.save() (owner uid check + revision transaction).
   Preview mode (ctx.preview) renders and validates but never writes. */
(function (root) {
  'use strict';
  var C = root.RBHCatalog;
  if (!C) return;

  var CATS = [
    ['grid-shoes', 'Shoes'],
    ['grid-sandals', 'Sandals'],
    ['grid-sliders', 'Sliders'],
    ['grid-flipflops', 'Flip-flops'],
    ['grid-school', 'School'],
    ['grid-kids', 'Kids'],
    ['grid-ladies', 'Ladies'],
    ['grid-limited', 'Limited Sale']
  ];
  var SIZES = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];
  var MAX_PHOTOS = 6;

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function rupees(v) { var s = String(v == null ? '' : v).replace(/[^\d]/g, ''); return s ? Number(s) : 0; }
  function fmt(n) { return '₹' + Number(n).toLocaleString('en-IN'); }

  function rangeText(sizes) {
    if (!sizes || !sizes.length) return '';
    var s = sizes.slice().sort(function (a, b) { return a - b; });
    if (s.length === 1) return 'Size ' + s[0];
    var contiguous = s.every(function (v, i) { return i === 0 || v === s[i - 1] + 1; });
    return contiguous ? 'Size ' + s[0] + ' se ' + s[s.length - 1] : 'Size ' + s.join(', ');
  }
  function uuid() {
    try { if (root.crypto && root.crypto.randomUUID) return root.crypto.randomUUID(); } catch (e) {}
    var hex = '0123456789abcdef', out = '';
    for (var i = 0; i < 36; i++) {
      if (i === 8 || i === 13 || i === 18 || i === 23) { out += '-'; continue; }
      if (i === 14) { out += '4'; continue; }
      var r = Math.floor(Math.random() * 16);
      if (i === 19) r = (r & 0x3) | 0x8;
      out += hex[r];
    }
    return out;
  }
  function nextId(list) {
    return list.reduce(function (m, p) { return Math.max(m, Number(p.n) || 0); }, 0) + 1;
  }
  function nextRank(list) {
    var ranks = list.map(function (p) { return Number(p.rank); }).filter(function (r) { return isFinite(r); });
    return ranks.length ? Math.min.apply(null, ranks) - 1 : -1;
  }

  function bodyHTML() {
    return '' +
      '<section class="ac-card" data-step="photos">' +
        '<div class="ac-step"><span class="ac-num">1</span><b>Photo daalo</b><small>' + MAX_PHOTOS + ' tak ek saath</small></div>' +
        '<label class="ac-drop"><input type="file" accept="image/jpeg,image/png,image/webp" multiple>' +
          '<span class="ac-cam">&#128247;</span><b>Photo chuno</b><small>Gallery se ya camera se - ek saath ' + MAX_PHOTOS + ' tak</small></label>' +
        '<div class="ac-thumbs"></div>' +
        '<p class="ac-count"></p>' +
      '</section>' +
      '<section class="ac-card" data-step="detail">' +
        '<div class="ac-step"><span class="ac-num">2</span><b>Maal ki detail</b></div>' +
        '<label class="ac-f">Article ka naam</label>' +
        '<input class="ac-in" data-f="name" type="text" maxlength="100" placeholder="Jaise: Campus White Running Shoe" autocomplete="off">' +
        '<label class="ac-f">Category</label>' +
        '<div class="ac-chips" data-f="cat">' + CATS.map(function (c) {
          return '<button type="button" class="ac-chip' + (c[0] === 'grid-shoes' ? ' on' : '') + '" data-cat="' + c[0] + '">' + c[1] + '</button>';
        }).join('') + '</div>' +
        '<div class="ac-toggle" style="margin-bottom:11px"><div><b>New Collection me bhi dikhao</b><small>Home ke New Collection me sabse upar</small></div>' +
          '<button type="button" class="ac-sw on" data-newcoll role="switch" aria-checked="true" aria-label="New Collection me dikhao"><i></i></button></div>' +
        '<label class="ac-f">Colour (optional)</label>' +
        '<input class="ac-in" data-f="colour" type="text" maxlength="40" placeholder="Jaise: White / Grey" autocomplete="off">' +
        '<label class="ac-f">Size</label>' +
        '<div class="ac-chips ac-sizes">' + SIZES.map(function (s) {
          return '<button type="button" class="ac-chip" data-size="' + s + '">' + s + '</button>';
        }).join('') + '</div>' +
        '<p class="ac-hint">App me dikhega: <b class="ac-range">size chuno</b></p>' +
      '</section>' +
      '<section class="ac-card" data-step="price">' +
        '<div class="ac-step"><span class="ac-num">3</span><b>Daam</b><small>% OFF khud lag jayega</small></div>' +
        '<div class="ac-row2">' +
          '<div><label class="ac-f">MRP</label><div class="ac-rs"><span>&#8377;</span><input class="ac-in" data-f="mrp" type="number" inputmode="numeric" min="1" placeholder="1600"></div></div>' +
          '<div><label class="ac-f">Offer price</label><div class="ac-rs"><span>&#8377;</span><input class="ac-in" data-f="offer" type="number" inputmode="numeric" min="1" placeholder="900"></div></div>' +
        '</div>' +
        '<p class="ac-off" hidden></p>' +
        '<div class="ac-toggle"><div><b>Stock khatam hai?</b><small>Sold out badge lag jayega</small></div>' +
          '<button type="button" class="ac-sw" role="switch" aria-checked="false" aria-label="Stock khatam hai"><i></i></button></div>' +
      '</section>' +
      '<section class="ac-card" data-step="preview">' +
        '<div class="ac-step"><span class="ac-num">4</span><b>Preview</b><small>customer ko aise dikhega</small></div>' +
        '<div class="ac-preview"></div>' +
      '</section>' +
      '<p class="ac-error" role="alert"></p>';
  }

  function mount(host, ctx) {
    if (!host || host.querySelector('.ac-launch')) return;
    var doc = host.ownerDocument;
    var state = { photos: [], name: '', colour: '', cat: 'grid-shoes', newcoll: true, sizes: [], mrp: '', offer: '', oos: false, busy: false };

    var launch = doc.createElement('button');
    launch.type = 'button';
    launch.className = 'ac-launch';
    launch.innerHTML = '<span class="ac-launch-plus">+</span><span><b>Naya maal add karo</b><small>Photo, size, price - publish karte hi live</small></span>';
    host.prepend(launch);

    var sheet = doc.createElement('div');
    sheet.className = 'ac-sheet';
    sheet.setAttribute('role', 'dialog');
    sheet.setAttribute('aria-modal', 'true');
    sheet.setAttribute('aria-label', 'Naya maal add karo');
    sheet.hidden = true;
    sheet.innerHTML =
      '<div class="ac-head"><button type="button" class="ac-back" aria-label="Band karo">&#8249;</button>' +
      '<div><h2>Naya Maal Add Karo</h2><p>Photo, size, price - 1 minute me live</p></div>' +
      '<span class="ac-owner">SIRF OWNER</span></div>' +
      '<div class="ac-body">' + bodyHTML() + '</div>' +
      '<div class="ac-foot"><button type="button" class="ac-pub">Publish karo - turant live</button>' +
      '<small>Photo apne aap compress hogi. Galat ho to baad me badal sakte ho.</small></div>';
    doc.body.appendChild(sheet);

    function q(sel) { return sheet.querySelector(sel); }
    function qa(sel) { return Array.prototype.slice.call(sheet.querySelectorAll(sel)); }

    /* ---------- photos ---------- */
    function drawThumbs() {
      var thumbs = q('.ac-thumbs'), count = q('.ac-count');
      if (!thumbs) return;
      thumbs.innerHTML = state.photos.map(function (p, i) {
        return '<div class="ac-th" data-i="' + i + '"><img src="' + p.data + '" alt="Photo ' + (i + 1) + '">' +
          '<button type="button" class="ac-x" data-rm="' + i + '" aria-label="Photo hatao">&times;</button>' +
          (i === 0 ? '<span class="ac-cov">COVER</span>' : '<span class="ac-mkcov">cover</span>') + '</div>';
      }).join('') + (state.photos.length < MAX_PHOTOS ? '<label class="ac-th ac-add"><input type="file" accept="image/jpeg,image/png,image/webp" multiple><span>+</span></label>' : '');
      count.textContent = state.photos.length
        ? state.photos.length + ' photo lagi' + (state.photos.length > 1 ? ' - pehli photo cover hai (tap karke badlo)' : '')
        : '';
    }

    function addPhotos(files) {
      if (!files || !files.length) return;
      var errBox = q('.ac-error'), count = q('.ac-count');
      errBox.textContent = '';
      var room = MAX_PHOTOS - state.photos.length;
      if (room <= 0) { errBox.textContent = 'Ek product me ' + MAX_PHOTOS + ' photo tak. Kuch hataye phir add karo.'; return; }
      var take = Array.prototype.slice.call(files, 0, room);
      if (files.length > room) errBox.textContent = 'Sirf ' + MAX_PHOTOS + ' photo ek product ke liye - pehli ' + room + ' li gayi hain.';
      var i = 0;
      (function next() {
        if (i >= take.length) { drawThumbs(); drawPreview(); return; }
        var f = take[i++];
        if (count) count.textContent = 'Photo compress ho rahi hai (' + i + '/' + take.length + ')...';
        C.compress(f).then(function (data) {
          state.photos.push({ data: data });
          next();
        }).catch(function (e) {
          errBox.textContent = (f.name ? f.name + ': ' : '') + (e && e.message ? e.message : 'Photo nahi padh paya.');
          next();
        });
      })();
    }

    /* ---------- preview ---------- */
    function drawPreview() {
      var box = q('.ac-preview'), offBox = q('.ac-off'), rangeEl = q('.ac-range');
      if (!box) return;
      var offer = rupees(state.offer), mrp = rupees(state.mrp);
      var off = mrp > offer && offer > 0 ? Math.round((mrp - offer) * 100 / mrp) : 0;
      if (offBox) { offBox.hidden = !off; offBox.innerHTML = off ? '&#127991; ' + off + '% OFF customer ko dikhega' : ''; }
      if (rangeEl) rangeEl.textContent = rangeText(state.sizes) || 'size chuno';
      var name = state.name.trim() || 'Article ka naam';
      var photo = state.photos.length ? state.photos[0].data : '';
      box.innerHTML =
        '<article class="ac-pcard">' +
          '<div class="ac-ph">' + (off ? '<span class="ac-sale">' + off + '% OFF</span>' : '') +
            (state.oos ? '<span class="ac-sale ac-oos">Sold out</span>' : '') +
            (photo ? '<img src="' + photo + '" alt="">' : '<span class="ac-noph">Photo chuno</span>') + '</div>' +
          '<div class="ac-info"><h3>' + esc(name) + '</h3>' +
            (state.colour.trim() ? '<div class="ac-col">' + esc(state.colour.trim()) + '</div>' : '') +
            '<div class="ac-prices">' + (offer ? '<b>' + fmt(offer) + '</b>' : '<b>Price</b>') + (mrp > offer ? '<s>' + fmt(mrp) + '</s>' : '') + '</div>' +
            '<div class="ac-szline">' + (rangeText(state.sizes) || 'Size: confirm on WhatsApp') + '</div>' +
            '<div class="ac-wabtn">Order on WhatsApp</div></div>' +
        '</article>' +
        '<p class="ac-cap">Publish karte hi website aur app me aa jayega</p>';
    }

    /* ---------- publish ---------- */
    function validate() {
      if (!state.photos.length) return 'Pehle ek photo daalo.';
      if (!state.name.trim()) return 'Article ka naam likho.';
      if (!state.sizes.length) return 'Kam se kam ek size chuno.';
      var offer = rupees(state.offer), mrp = rupees(state.mrp);
      if (!offer) return 'Offer price likho.';
      if (offer > 1000000) return 'Offer price bahut zyada hai.';
      if (mrp && mrp < offer) return 'MRP offer price se kam nahi ho sakta.';
      if (!C.CATS.includes(state.cat)) return 'Category chuno.';
      return '';
    }

    function showDone(product, preview) {
      var link = C.BASE + '#p' + product.n;
      q('.ac-body').innerHTML =
        '<section class="ac-card ac-done">' +
          '<div class="ac-tick">&#10003;</div>' +
          '<h3>' + (preview ? 'Preview - kuch live nahi hua' : 'Live ho gaya!') + '</h3>' +
          '<p>' + (preview ? 'Asli publish me ye product turant app aur website me aa jayega.' : 'Customer ko abhi se dikh raha hai.') + '</p>' +
          '<p class="ac-link">' + esc(link) + '</p>' +
          '<a class="ac-share" target="_blank" rel="noopener" href="https://wa.me/?text=' +
            encodeURIComponent((product.name || 'Naya maal') + ' - ' + (product.offer || '') + ' at Raja Boot House ' + link) + '">WhatsApp par share karo</a>' +
          '<button type="button" class="ac-again">Aur maal add karo</button>' +
          '<button type="button" class="ac-close2">Band karo</button>' +
        '</section>';
      q('.ac-foot').hidden = true;
      q('.ac-body').scrollTop = 0;
      state.last = { cat: product.cat, mrp: product.mrp || '', offer: product.offer || '' };
      if (ctx.refresh) ctx.refresh();
    }

    function publish() {
      if (state.busy) return;
      var errBox = q('.ac-error'), pubBtn = q('.ac-pub'), footNote = q('.ac-foot small');
      var problem = validate();
      if (problem) {
        errBox.textContent = problem;
        errBox.scrollIntoView({ block: 'center' });
        return;
      }
      errBox.textContent = '';
      state.busy = true;
      pubBtn.disabled = true;
      pubBtn.textContent = 'Publish ho raha hai...';
      footNote.textContent = 'Internet band na karo. Photo upload ho rahi hain.';

      var u = (ctx.auth && ctx.auth.currentUser) || null;
      if (!ctx.preview && (!u || u.uid !== C.OWNER)) {
        state.busy = false; pubBtn.disabled = false; pubBtn.textContent = 'Publish karo - turant live';
        footNote.textContent = 'Photo apne aap compress hogi. Galat ho to baad me badal sakte ho.';
        errBox.innerHTML = 'Sirf owner account se publish hota hai.<br>Abhi sign in: <b>' + esc(u ? (u.email || u.uid) : 'koi nahi') + '</b><br>Owner account: <b>bh4738255@gmail.com</b><br>Isi account se sign in karke phir publish karo.';
        errBox.scrollIntoView({ block: 'center' });
        return;
      }
      var list = ctx.products ? ctx.products() : [];
      var n = nextId(list);
      var uploads = [], f = [];
      state.photos.forEach(function (ph) {
        var id = uuid();
        uploads.push({ id: id, data: ph.data });
        f.push('rbhphoto:' + id);
      });
      var offer = rupees(state.offer), mrp = rupees(state.mrp);
      var product = {
        n: n,
        brand: '',
        name: state.name.trim(),
        colour: state.colour.trim(),
        offer: fmt(offer),
        mrp: mrp ? fmt(mrp) : '',
        sizes: rangeText(state.sizes).replace(/^Size /, '').replace(' se ', '-'),
        szarr: state.sizes.slice().sort(function (a, b) { return a - b; }).map(String),
        tag: '',
        tag2: state.newcoll ? 'New Collection' : '',
        c: f[0],
        f: f,
        cat: state.cat,
        rank: 0,
        hidden: false,
        oos: state.oos === true
      };

      function finish(saved) {
        state.busy = false;
        pubBtn.disabled = false;
        pubBtn.textContent = 'Publish karo - turant live';
        footNote.textContent = 'Photo apne aap compress hogi. Galat ho to baad me badal sakte ho.';
        showDone(saved || product, !!ctx.preview);
      }
      if (ctx.preview || !ctx.db) { finish(product); return; }
      var written = [];
      var chain = Promise.resolve();
      uploads.forEach(function (u, i) {
        chain = chain.then(function () {
          footNote.textContent = 'Photo ' + (i + 1) + '/' + uploads.length + ' upload ho rahi hai...';
          return ctx.db.collection('catalogPhotos').doc(u.id).set({
            data: u.data, productId: product.n, owner: C.OWNER,
            createdAt: firebase.firestore.FieldValue.serverTimestamp()
          }).then(function () { written.push(u.id); });
        });
      });
      chain.then(function () {
        footNote.textContent = 'Maal save ho raha hai...';
        return C.save(ctx.db, ctx.auth, product, [], 0);
      }).then(finish).catch(function (e) {
        written.forEach(function (id) { try { ctx.db.collection('catalogPhotos').doc(id).delete(); } catch (x) {} });
        state.busy = false;
        pubBtn.disabled = false;
        pubBtn.textContent = 'Publish karo - turant live';
        footNote.textContent = 'Photo apne aap compress hogi. Galat ho to baad me badal sakte ho.';
        var m = (e && e.message) || '';
        errBox.innerHTML = /permission|insufficient/i.test(m)
          ? 'Publish nahi hua (permission denied).<br>Sign in: <b>' + esc((ctx.auth.currentUser && (ctx.auth.currentUser.email || ctx.auth.currentUser.uid)) || 'koi nahi') + '</b><br>Owner: <b>bh4738255@gmail.com</b><br>Rules ka jawab: ' + esc(m)
          : /owner/i.test(m) ? 'Sirf owner account se publish ho sakta hai.'
          : 'Publish nahi hua: ' + esc(m || 'internet check karke phir try karo.');
        errBox.scrollIntoView({ block: 'center' });
      });
    }

    /* ---------- open / close / reset ---------- */
    function reset() {
      state.photos = []; state.name = ''; state.colour = ''; state.cat = 'grid-shoes'; state.newcoll = true;
      state.sizes = []; state.mrp = ''; state.offer = ''; state.oos = false; state.busy = false;
      q('.ac-body').innerHTML = bodyHTML();
      q('.ac-foot').hidden = false;
      var pubBtn = q('.ac-pub');
      pubBtn.disabled = false;
      pubBtn.textContent = 'Publish karo - turant live';
      q('.ac-foot small').textContent = 'Photo apne aap compress hogi. Galat ho to baad me badal sakte ho.';
      q('.ac-body').scrollTop = 0;
      if (state.last) {
        state.cat = state.last.cat || state.cat;
        var catBtn = q('[data-cat="' + state.cat + '"]');
        if (catBtn) qa('[data-cat]').forEach(function (c) { c.classList.toggle('on', c === catBtn); });
        var mo = q('[data-f="mrp"]'), of = q('[data-f="offer"]');
        if (mo && state.last.mrp) { mo.value = rupees(state.last.mrp) || ''; state.mrp = mo.value; }
        if (of && state.last.offer) { of.value = rupees(state.last.offer) || ''; state.offer = of.value; }
      }
      drawThumbs(); drawPreview();
    }
    function open() {
      sheet.hidden = false;
      doc.body.classList.add('ac-open');
      q('.ac-body').scrollTop = 0;
      drawThumbs(); drawPreview();
    }
    function close() {
      sheet.hidden = true;
      doc.body.classList.remove('ac-open');
      reset();
    }

    /* ---------- one delegated listener set (survives reset) ---------- */
    sheet.addEventListener('change', function (e) {
      var input = e.target;
      if (input && input.type === 'file') {
        addPhotos(input.files);
        input.value = '';
      }
    });
    sheet.addEventListener('input', function (e) {
      var f = e.target.getAttribute && e.target.getAttribute('data-f');
      if (!f || f === 'cat') return;
      state[f] = e.target.value;
      drawPreview();
    });
    sheet.addEventListener('click', function (e) {
      var t = e.target;
      if (t.closest('.ac-launch')) return;
      var rm = t.closest('[data-rm]');
      if (rm) { state.photos.splice(Number(rm.getAttribute('data-rm')), 1); drawThumbs(); drawPreview(); return; }
      var catBtn = t.closest('[data-cat]');
      if (catBtn) {
        state.cat = catBtn.getAttribute('data-cat');
        qa('[data-cat]').forEach(function (c) { c.classList.toggle('on', c === catBtn); });
        return;
      }
      var sizeBtn = t.closest('[data-size]');
      if (sizeBtn) {
        var v = Number(sizeBtn.getAttribute('data-size'));
        var at = state.sizes.indexOf(v);
        if (at >= 0) state.sizes.splice(at, 1); else state.sizes.push(v);
        sizeBtn.classList.toggle('on', at < 0);
        drawPreview();
        return;
      }
      if (t.closest('[data-newcoll]')) {
        state.newcoll = !state.newcoll;
        var nc = t.closest('[data-newcoll]');
        nc.classList.toggle('on', state.newcoll);
        nc.setAttribute('aria-checked', state.newcoll ? 'true' : 'false');
        return;
      }
      if (t.closest('.ac-sw')) {
        state.oos = !state.oos;
        var sw = t.closest('.ac-sw');
        sw.classList.toggle('on', state.oos);
        sw.setAttribute('aria-checked', state.oos ? 'true' : 'false');
        drawPreview();
        return;
      }
      var th = t.closest('.ac-th');
      if (th && th.hasAttribute('data-i')) {
        var i = Number(th.getAttribute('data-i'));
        if (i > 0) { var moved = state.photos.splice(i, 1)[0]; state.photos.unshift(moved); drawThumbs(); drawPreview(); }
        return;
      }
      if (t.closest('.ac-pub')) { publish(); return; }
      if (t.closest('.ac-back')) { close(); return; }
      if (t.closest('.ac-close2')) { close(); return; }
      if (t.closest('.ac-again')) { reset(); return; }
    });
    launch.addEventListener('click', open);

    drawThumbs();
    drawPreview();
    return { open: open, close: close, sheet: sheet, state: state };
  }

  root.RBHAddCatalog = { mount: mount, rangeText: rangeText, nextId: nextId, nextRank: nextRank };
})(window);
