/* RBH My Catalog - owner-only list of products with quick actions.
   Price/sold-out go through the proven `overrides` path; hide/show updates the
   catalogProducts doc through RBHCatalog.save() (revision checked). */
(function (root) {
  'use strict';
  var C = root.RBHCatalog;
  if (!C) return;

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function rupees(v) { var s = String(v == null ? '' : v).replace(/[^\d]/g, ''); return s ? Number(s) : 0; }
  function fmt(n) { return '₹' + Number(n).toLocaleString('en-IN'); }

  function mount(host, ctx) {
    if (!host || host.querySelector('.mc-box')) return;
    var doc = host.ownerDocument;
    var state = { query: '', onlyNew: true, busy: null, edit: null };

    var box = doc.createElement('section');
    box.className = 'mc-box';
    box.innerHTML =
      '<div class="mc-head"><h3>Mera catalog</h3><p>Aapke add kiye maal - price, stock, hide. Delete nahi hota.</p></div>' +
      '<div class="mc-tools">' +
        '<input class="mc-search" type="search" placeholder="Naam ya number se dhoondo" aria-label="Search products">' +
        '<label class="mc-onlynew"><input type="checkbox" checked> Sirf naye (aapke add kiye)</label>' +
      '</div>' +
      '<p class="mc-count"></p>' +
      '<div class="mc-list"></div>' +
      '<p class="mc-msg" role="status"></p>';
    host.prepend(box);

    function q(sel) { return box.querySelector(sel); }

    function rows() {
      var all = (ctx.products ? ctx.products() : []).slice();
      if (state.onlyNew) all = all.filter(function (p) { return Number(p.n) > 120; });
      if (state.query) {
        var qq = state.query.toLowerCase();
        all = all.filter(function (p) { return (p.name + ' ' + (p.colour || '') + ' #' + p.n).toLowerCase().indexOf(qq) >= 0; });
      }
      return all.sort(function (a, b) { return Number(b.n) - Number(a.n); });
    }

    function draw() {
      var list = q('.mc-list'), count = q('.mc-count');
      var arr = rows();
      count.textContent = arr.length + ' product' + (arr.length === 1 ? '' : 's');
      if (!arr.length) {
        list.innerHTML = '<p class="mc-empty">' + (state.onlyNew ? 'Abhi aapne koi maal add nahi kiya. Upar "Naya maal add karo" se shuru karo.' : 'Kuch nahi mila.') + '</p>';
        return;
      }
      list.innerHTML = arr.map(function (p) {
        var o = (ctx.overrides && ctx.overrides()[p.n]) || {};
        var price = o.offer || p.offer || '';
        var isOos = o.oos === true || p.oos === true;
        var hidden = p.hidden === true;
        var badge = hidden ? '<span class="mc-badge mc-hid">Chhupa hua</span>'
          : isOos ? '<span class="mc-badge mc-oos">Sold out</span>'
          : '<span class="mc-badge mc-live">Live</span>';
        var editing = state.edit === p.n;
        return '<article class="mc-row' + (hidden ? ' mc-row-hidden' : '') + '">' +
          '<img class="mc-thumb" src="' + esc(p.c || '') + '" alt="">' +
          '<div class="mc-info"><b>' + esc(p.name) + '</b>' +
            '<small>#' + p.n + (p.colour ? ' · ' + esc(p.colour) : '') + ' · ' + esc(price || 'Price nahi') + '</small>' +
            '<div>' + badge + (Number(p.n) > 120 ? '<span class="mc-badge mc-new">Naya</span>' : '') + '</div>' +
          '</div>' +
          '<div class="mc-acts">' +
            '<button type="button" data-act="price" data-n="' + p.n + '">Price</button>' +
            '<button type="button" data-act="stock" data-n="' + p.n + '">' + (isOos ? 'Stock me' : 'Sold out') + '</button>' +
            '<button type="button" data-act="hide" data-n="' + p.n + '"' + (Number(p.n) > 120 ? '' : ' disabled title="Sirf aapke add kiye maal par"') + '>' + (hidden ? 'Dikhao' : 'Chhupao') + '</button>' +
          '</div>' +
          (editing ? '<div class="mc-edit"><input class="mc-price" type="number" inputmode="numeric" min="1" placeholder="Naya price ₹" value="' + (rupees(price) || '') + '">' +
            '<input class="mc-mrp" type="number" inputmode="numeric" min="1" placeholder="MRP ₹ (optional)" value="' + (rupees(o.mrp || p.mrp) || '') + '">' +
            '<button type="button" data-act="saveprice" data-n="' + p.n + '">Save price</button>' +
            '<button type="button" data-act="cancel" data-n="' + p.n + '">Cancel</button></div>' : '') +
        '</article>';
      }).join('');
    }

    function msg(text, bad) {
      var m = q('.mc-msg');
      m.textContent = text;
      m.className = 'mc-msg' + (bad ? ' mc-bad' : '');
    }

    function patchOverride(n, patch) {
      if (!ctx.db || ctx.preview) return Promise.resolve();
      return ctx.db.collection('overrides').doc(String(n)).set(patch, { merge: true });
    }

    function hideProduct(p, hidden) {
      if (!ctx.db || ctx.preview) return Promise.resolve();
      var ref = ctx.db.collection('catalogProducts').doc(String(p.n));
      return ref.get({ source: 'server' }).then(function (snap) {
        if (!snap.exists) throw new Error('Ye product Firestore me nahi hai.');
        var data = snap.data();
        var product = Object.assign({}, data, { hidden: !!hidden });
        delete product.updatedAt; delete product.actor;
        return C.save(ctx.db, ctx.auth, product, [], data.revision || 0);
      });
    }

    box.addEventListener('click', function (e) {
      var b = e.target.closest('[data-act]');
      if (!b) return;
      var n = Number(b.getAttribute('data-n'));
      var act = b.getAttribute('data-act');
      var p = (ctx.products ? ctx.products() : []).filter(function (x) { return Number(x.n) === n; })[0];
      if (!p) return;
      if (act === 'price') { state.edit = (state.edit === n ? null : n); draw(); return; }
      if (act === 'cancel') { state.edit = null; draw(); return; }
      if (act === 'saveprice') {
        var row = b.closest('.mc-row');
        var price = rupees(row.querySelector('.mc-price').value);
        var mrp = rupees(row.querySelector('.mc-mrp').value);
        if (!price) { msg('Price likho pehle.', true); return; }
        if (mrp && mrp < price) { msg('MRP price se kam nahi ho sakta.', true); return; }
        msg('Save ho raha hai...');
        patchOverride(n, mrp ? { offer: fmt(price), mrp: fmt(mrp) } : { offer: fmt(price) }).then(function () {
          var ov = ctx.overrides()[n] || (ctx.overrides()[n] = {});
          ov.offer = fmt(price); if (mrp) ov.mrp = fmt(mrp);
          state.edit = null;
          if (ctx.refresh) ctx.refresh();
          draw();
          msg('Price save ho gaya: ' + fmt(price));
        }).catch(function (err) { msg('Save nahi hua: ' + (err.message || err), true); });
        return;
      }
      if (act === 'stock') {
        var o = (ctx.overrides && ctx.overrides()[n]) || {};
        var makeOos = !(o.oos === true || p.oos === true);
        msg('Save ho raha hai...');
        patchOverride(n, { oos: makeOos }).then(function () {
          var ov = ctx.overrides()[n] || (ctx.overrides()[n] = {});
          ov.oos = makeOos;
          if (ctx.refresh) ctx.refresh();
          draw();
          msg(makeOos ? 'Sold out kar diya: ' + p.name : 'Wapas stock me: ' + p.name);
        }).catch(function (err) { msg('Save nahi hua: ' + (err.message || err), true); });
        return;
      }
      if (act === 'hide') {
        var willHide = p.hidden !== true;
        msg(willHide ? 'Chhupa raha hoon...' : 'Wapas dikha raha hoon...');
        hideProduct(p, willHide).then(function () {
          p.hidden = willHide;
          if (ctx.refresh) ctx.refresh();
          draw();
          msg(willHide ? 'Chhup gaya: ' + p.name + ' (data safe hai, "Dikhao" se wapas aayega)' : 'Wapas live: ' + p.name);
        }).catch(function (err) {
          msg('Nahi hua: ' + (err.message || err) + (/permission/i.test(err.message || '') ? ' - owner account se sign in hai?' : ''), true);
        });
        return;
      }
    });

    box.addEventListener('input', function (e) {
      if (e.target.classList.contains('mc-search')) { state.query = e.target.value; draw(); }
    });
    box.addEventListener('change', function (e) {
      if (e.target.type === 'checkbox') { state.onlyNew = e.target.checked; draw(); }
    });

    draw();
    return { box: box, draw: draw };
  }

  root.RBHMyCatalog = { mount: mount };
})(window);
