/* Shared product-page extras for the RBH storefront (hold / talk links + reviews).
   Used by the app (rbh-c.js) and by the static pages in /p/. */
(function () {
  'use strict';
  var WA = 'https://wa.me/919022150546?text=';
  var FS = 'https://firestore.googleapis.com/v1/projects/raja-boot-house-dharni/databases/(default)/documents/reviews?pageSize=100&key=AIzaSyBWl9NX064CJAZa03ltvVoF97X7_1BkGzs';
  var cache = null, loading = false, waiting = [];

  function sizeNow() {
    var on = document.querySelector('.pdp [data-size].on, .pdp .size.on');
    return on ? (on.getAttribute('data-size') || on.textContent || '').trim() : '';
  }

  function holdMsg(d, size) {
    return 'Hello Raja Boot House \uD83D\uDC4B\n\nPlease keep this pair for me till tomorrow evening, I will come to the shop to collect it.\n\nProduct: ' + d.name +
      '\nBrand: ' + (d.brand || '') + '\nColour: ' + (d.colour || '') + '\nSize: ' + (size || 'will confirm at shop') +
      '\nPrice: ' + (d.price || 'please share') + '\n\nThank you!';
  }

  function talkMsg(d, size) {
    return 'Hello Raja Boot House \uD83D\uDC4B\n\nI am interested in:\n\nProduct: ' + d.name +
      '\nBrand: ' + (d.brand || '') + '\nSize: ' + (size || 'to be confirmed') +
      '\nQuantity: 1\nPrice: ' + (d.price || 'please share') +
      '\n\nPlease confirm availability and delivery details.';
  }

  function bindActs() {
    var acts = document.querySelectorAll('.acts[data-n]');
    for (var i = 0; i < acts.length; i++) {
      var el = acts[i];
      var d = {
        name: el.getAttribute('data-name') || '',
        brand: el.getAttribute('data-brand') || '',
        colour: el.getAttribute('data-colour') || '',
        price: el.getAttribute('data-price') || ''
      };
      var size = sizeNow();
      var hold = el.querySelector('[data-hold]');
      var talk = el.querySelector('[data-talk]');
      if (hold) hold.href = WA + encodeURIComponent(holdMsg(d, size));
      if (talk) talk.href = WA + encodeURIComponent(talkMsg(d, size));
    }
  }

  function stars(n) {
    n = Math.max(0, Math.min(5, Math.round(+n || 0)));
    var s = '';
    for (var i = 0; i < 5; i++) s += i < n ? '\u2605' : '\u2606';
    return s;
  }

  function val(f) {
    if (!f) return undefined;
    if ('stringValue' in f) return f.stringValue;
    if ('integerValue' in f) return +f.integerValue;
    if ('doubleValue' in f) return f.doubleValue;
    if ('booleanValue' in f) return f.booleanValue;
    if ('timestampValue' in f) return f.timestampValue;
    return undefined;
  }

  function paint() {
    for (var k = 0; k < waiting.length; k++) {
      var box = waiting[k];
      if (!box.isConnected) continue;
      var n = String(box.getAttribute('data-n') || '');
      var list = (cache || []).filter(function (r) { return String(r.itemN || '') === n && !r.hidden; });
      if (!list.length) {
        box.innerHTML = '<p class="revnone">No reviews yet.</p>';
        continue;
      }
      var html = '<div class="revavg">' + stars(list.reduce(function (a, r) { return a + (+r.rating || 0); }, 0) / list.length) + '<span>' + list.length + ' review' + (list.length > 1 ? 's' : '') + '</span></div>';
      list.slice(0, 10).forEach(function (r) {
        var when = r.createdAt ? new Date(r.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : '';
        html += '<div class="rev"><div class="revh"><b>' + esc(r.name || 'Customer') + '</b><span>' + stars(r.rating) + '</span></div>' +
          '<p>' + esc(r.text || '') + '</p>' + (when ? '<small>' + esc(when) + '</small>' : '') + '</div>';
      });
      box.innerHTML = html;
    }
  }

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function loadReviews() {
    if (cache) { paint(); return; }
    if (loading) return;
    loading = true;
    fetch(FS).then(function (r) { return r.json(); }).then(function (d) {
      cache = (d.documents || []).map(function (x) {
        var o = {}, f = x.fields || {};
        Object.keys(f).forEach(function (k) { o[k] = val(f[k]); });
        return o;
      }).sort(function (a, b) { return String(b.createdAt || '').localeCompare(String(a.createdAt || '')); });
      loading = false;
      paint();
    }).catch(function () { loading = false; });
  }

  function init() {
    bindActs();
    var boxes = document.querySelectorAll('#revbox[data-n]');
    if (!boxes.length) return;
    for (var i = 0; i < boxes.length; i++) {
      if (!boxes[i].getAttribute('data-wait')) {
        boxes[i].setAttribute('data-wait', '1');
        boxes[i].innerHTML = '<p class="revnone">Loading reviews\u2026</p>';
        waiting.push(boxes[i]);
      }
    }
    loadReviews();
  }

  document.addEventListener('click', function (e) {
    if (e.target.closest('[data-size]')) setTimeout(bindActs, 0);
  });

  window.RBHX = { init: init, bindActs: bindActs, reloadReviews: function () { cache = null; loadReviews(); } };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
