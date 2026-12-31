/* Burhanuddin Fits - app logic. Vanilla JS. */
(function () {
  "use strict";
  var KEY = "bfits.v1";
  var tab = "today";
  var photosCache = [];
  var state = load();

  function load() {
    var s = null;
    try { s = JSON.parse(localStorage.getItem(KEY) || "null"); } catch (e) { s = null; }
    if (!s || typeof s !== "object") s = {};
    if (!s.start) {
      var now = new Date();
      var st = (now.getHours() >= 17) ? new Date(now.getTime() + 86400000) : now;
      s.start = ymd(st);
    }
    if (!s.done) s.done = {};
    if (!s.meals) s.meals = {};
    if (!s.weights) s.weights = [];
    if (!s.waist) s.waist = [];
    return s;
  }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) {} }

  function ymd(d) { return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); }
  function parseYmd(s) { var p = String(s).split("-"); return new Date(+p[0], +p[1] - 1, +p[2]); }
  function dayNo(s) { return Math.round((parseYmd(ymd(new Date())) - parseYmd(s)) / 86400000); }
  var MON = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
  var DOW = ["Sun","Mon","Tue","Wed","Thu","Fri","Sat"];

  function weekNow() { var n = dayNo(state.start); var w = Math.floor(n / 7) + 1; if (w < 1) w = 1; if (w > 12) w = 12; return w; }
  function blockFor(w) { for (var i = 0; i < BLOCKS.length; i++) { if (w >= BLOCKS[i].from && w <= BLOCKS[i].to) return BLOCKS[i]; } return BLOCKS[BLOCKS.length - 1]; }
  function dayFor(n) { var c = ((n % 7) + 7) % 7; if (c === 0) return PLAN_DAYS[0]; if (c === 2) return PLAN_DAYS[1]; if (c === 4) return PLAN_DAYS[2]; return null; }

  function isActive(k) { var d = state.done[k]; return !!(d && (d.fin || d.walk || (d.habits && d.habits.length >= 2))); }
  function streak() {
    var today = ymd(new Date()); var d = parseYmd(today); var c = 0;
    if (!isActive(today)) d.setDate(d.getDate() - 1);
    for (var i = 0; i < 400; i++) { var k = ymd(d); if (isActive(k)) { c++; d.setDate(d.getDate() - 1); } else break; }
    return c;
  }
  function exDone(k) { var d = state.done[k]; return (d && d.ex) ? d.ex : []; }
  function markEx(k, id) {
    var d = state.done[k] || {}; var l = d.ex || []; var i = l.indexOf(id);
    if (i >= 0) l.splice(i, 1); else l.push(id);
    d.ex = l; state.done[k] = d; save();
  }

  function moveRow(it, k) {
    var e = EX[it.id];
    var on = exDone(k).indexOf(it.id) >= 0;
    var ph = e.p ? '<img src="' + e.p + '" alt="" loading="lazy">' : ICONS[e.ic];
    return '<div class="move" data-ex="' + it.id + '" data-s="' + it.s + '" data-r="' + it.r + '">' +
      '<div class="ph">' + ph + '</div>' +
      '<div class="tx"><b>' + e.n + '</b><span>' + it.s + ' sets × ' + it.r + ' reps</span></div>' +
      '<button class="tick' + (on ? " on" : "") + '" data-tick="' + it.id + '" aria-label="Done">' +
      '<svg viewBox="0 0 24 24"><path d="M20 6 9 17l-5-5"/></svg></button></div>';
  }

  /* ---------- screens ---------- */
  function todayScreen() {
    var k = ymd(new Date());
    var n = dayNo(state.start);
    var w = weekNow();
    var b = blockFor(w);
    var up = n < 0;
    var day = up ? PLAN_DAYS[0] : dayFor(n);
    var d = state.done[k] || {};
    var html = "";

    if (day) {
      var done = day.items.filter(function (i) { return exDone(k).indexOf(i.id) >= 0; }).length;
      var pct = Math.round((done / day.items.length) * 100);
      html += '<div class="hero">' +
        '<div class="pct" id="pctVal">' + pct + '%</div>' +
        '<div class="kicker">' + (up ? "Starts tomorrow" : "Week " + w + " · " + b.n) + '</div>' +
        '<div class="big">' + day.n + '</div>' +
        '<div class="meta">' + day.t.toUpperCase() + ' · ' + day.items.length + ' MOVES</div>' +
        '</div>';
      html += '<h1>Moves</h1>';
      day.items.forEach(function (it) { html += moveRow(it, k); });
      html += '<button class="btn ' + (d.fin ? "done" : "") + '" data-act="finish" style="margin-top:6px">' +
        (d.fin ? "DONE ✓" : "FINISH WORKOUT") + '</button>';
    } else {
      html += '<div class="hero">' +
        '<div class="kicker">Week ' + w + ' · ' + b.n + '</div>' +
        '<div class="big">REST</div>' +
        '<div class="meta">WALK ' + b.walk + ' MIN TODAY</div>' +
        '</div>';
      html += '<h1>Today</h1>';
      html += moveRow({ id: "walk", s: 1, r: b.walk + " min" }, k);
    }
    html += '<h1>Today\'s habits</h1>';
    var hab = d.habits || [];
    HABITS.forEach(function (h) {
      var on = hab.indexOf(h.id) >= 0;
      html += '<div class="meal" data-habit="' + h.id + '" style="padding:12px 14px">' +
        '<div class="ic" style="background:transparent;font-size:21px">' + h.e + '</div>' +
        '<div class="tx"><b style="font-size:15.5px">' + h.t + '</b></div>' +
        '<button class="tick' + (on ? " on" : "") + '" data-habitbtn="' + h.id + '" aria-label="Tick">' +
        '<svg viewBox="0 0 24 24"><path d="M20 6 9 17l-5-5"/></svg></button></div>';
    });
    return html;
  }

  function planScreen() {
    var w = weekNow();
    var b = blockFor(w);
    var html = '<div class="hero"><div class="kicker">Week ' + w + ' of 12</div>' +
      '<div class="big" style="font-size:34px">' + b.n.toUpperCase() + '</div>' +
      '<div class="meta">' + b.line.toUpperCase() + '</div></div>';
    html += '<div class="wks">';
    for (var i = 1; i <= 12; i++) html += '<button class="wk' + (i === w ? " on" : "") + '" data-wk="' + i + '">W' + i + '</button>';
    html += '</div>';
    html += '<h1>3 days a week</h1>';
    PLAN_DAYS.forEach(function (d) {
      html += '<div class="day" data-day="' + d.k + '">' +
        '<div class="n">' + d.k + '</div>' +
        '<div class="t">' + d.t + '</div>' +
        '<div class="s">' + d.items.length + ' MOVES</div>' +
        '<div class="go">OPEN ›</div></div>';
    });
    return html;
  }

  function dietScreen() {
    var k = ymd(new Date());
    var done = state.meals[k] || [];
    var html = '<div class="hero"><div class="kicker">Daily target</div>' +
      '<div class="big" style="font-size:46px">' + DIET.kcal + '<span style="font-size:18px"> kcal</span></div>' +
      '<div class="meta">' + DIET.protein + ' G PROTEIN · <span id="eatVal">' + done.length + '/5</span> MEALS</div></div>';
    html += '<h1>Meals</h1>';
    MEALS.forEach(function (m) {
      var on = done.indexOf(m.id) >= 0;
      html += '<div class="meal"><div class="ic">' + m.e + '</div>' +
        '<div class="tx"><b>' + m.food + '</b><span>' + m.t + ' · ' + m.swap + '</span></div>' +
        '<div class="kc">' + m.kcal + '<small>' + m.p + 'g P</small></div>' +
        '<button class="tick' + (on ? " on" : "") + '" data-meal="' + m.id + '" aria-label="Eaten">' +
        '<svg viewBox="0 0 24 24"><path d="M20 6 9 17l-5-5"/></svg></button></div>';
    });
    return html;
  }

  function chartHTML() {
    var ws = state.weights.slice(-30);
    var ms = (state.waist || []).slice(-30);
    if (ws.length < 2 && ms.length < 2) return '<div class="move" style="justify-content:center;color:#878D97;font-weight:700;font-size:14px;padding:26px">Add two days to start the lines</div>';
    var W = 320, H = 170, p = 10;
    function pts(arr) {
      if (arr.length < 2) return null;
      var v = arr.map(function (x) { return x.w; });
      var mn = Math.min.apply(null, v) - 0.8, mx = Math.max.apply(null, v) + 0.8;
      return arr.map(function (x, i) {
        return [Math.round(p + (i * (W - p * 2)) / (arr.length - 1)), Math.round(H - p - ((x.w - mn) / (mx - mn)) * (H - p * 2))];
      });
    }
    function line(arr, col) {
      var q = pts(arr); if (!q) return "";
      var s = q.map(function (r) { return r[0] + "," + r[1]; }).join(" ");
      return '<polyline points="' + s + '" fill="none" stroke="' + col + '" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/>' +
        '<circle cx="' + q[q.length - 1][0] + '" cy="' + q[q.length - 1][1] + '" r="4.5" fill="' + col + '"/>';
    }
    return '<svg class="chart" viewBox="0 0 ' + W + " " + H + '" preserveAspectRatio="none">' +
      line(ws, "#CBFF3C") + line(ms, "#7FB3FF") + '</svg>' +
      '<div style="display:flex;gap:14px;font-size:11.5px;font-weight:900;letter-spacing:.08em;color:#878D97;padding:2px 4px 0">' +
      '<span style="color:#CBFF3C">■ WEIGHT</span><span style="color:#7FB3FF">■ WAIST</span></div>';
  }

  function progressScreen() {
    var ws = state.weights;
    var ms = state.waist || [];
    var last = ws.length ? ws[ws.length - 1].w : null;
    var lastW = ms.length ? ms[ms.length - 1].w : null;
    var first = ws.length ? ws[0].w : null;
    var diff = (first && last) ? (last - first) : 0;
    var html = '<div class="hero"><div class="kicker">Now</div>' +
      '<div class="bigno">' + (last || "--") + '<small> kg</small>' +
      '<span style="font-size:26px;font-weight:900;color:#7FB3FF;margin-left:14px">' + (lastW || "--") + '<small style="font-size:14px"> cm</small></span></div>' +
      '<div class="meta">' + (ws.length > 1 ? (diff > 0 ? "+" : "") + diff.toFixed(1) + " KG SINCE START" : "ADD TODAY\'S NUMBERS") + '</div></div>';
    html += chartHTML();
    html += '<h1>Add today</h1><div class="row" style="margin-bottom:9px">' +
      '<input type="number" inputmode="decimal" step="0.1" id="wIn" placeholder="65.0">' +
      '<input type="number" inputmode="decimal" step="0.5" id="mIn" placeholder="waist cm">' +
      '<button class="btn" data-act="saveW">SAVE</button></div>';
    html += '<h1>Photos</h1><div class="move" style="display:block;padding:14px">' +
      '<label class="btn ghost" style="display:block;text-align:center;cursor:pointer">ADD PHOTO' +
      '<input type="file" accept="image/*" id="phIn" style="display:none"></label>' +
      '<div class="photos" id="phGrid">' + photoGridHTML() + '</div></div>';
    return html;
  }

  function guideScreen() {
    var html = '<div class="hero"><div class="kicker">Guide</div><div class="big" style="font-size:34px">KEEP IT<br>SIMPLE</div></div>';
    html += '<div class="guide" style="margin-top:16px">' + GUIDE.map(function (g) {
      return '<div style="margin-bottom:18px"><b>' + g.b + '</b><p>' + g.p + '</p></div>';
    }).join("") + '</div>';
    html += '<p class="credits">' + CREDITS + '</p>';
    return html;
  }

  function photoGridHTML() {
    if (!photosCache.length) return "";
    return photosCache.slice().reverse().slice(0, 6).map(function (p) {
      return '<img src="' + p.data + '" alt="">';
    }).join("");
  }

  /* ---------- sheet ---------- */
  var sheet = document.getElementById("sheet");
  function openEx(id, s, r) {
    var e = EX[id];
    var k = ymd(new Date());
    var on = exDone(k).indexOf(id) >= 0;
    var media = e.p ? '<img class="heroimg" src="' + e.p + '" alt="">' : '<div class="iconbig">' + ICONS[e.ic] + '</div>';
    var steps = e.st.map(function (t) { return "<li>" + t + "</li>"; }).join("");
    sheet.innerHTML = '<div class="sheet-in" style="position:relative">' +
      '<button class="close" data-close="1">✕</button>' + media +
      '<div class="body"><div class="nm2">' + e.n + '</div>' +
      '<div class="sub2">' + s + ' sets × ' + r + ' reps</div>' +
      '<ol>' + steps + '</ol>' +
      '<button class="btn ' + (on ? "done" : "") + '" data-sheetdone="' + id + '" style="margin:18px 0 30px">' +
      (on ? "DONE ✓" : "MARK DONE") + '</button></div></div>';
    sheet.classList.add("on");
    sheet.scrollTop = 0;
  }
  function openDay(key) {
    var d = null;
    PLAN_DAYS.forEach(function (x) { if (x.k === key) d = x; });
    if (!d) return;
    var rows = d.items.map(function (it) {
      var e = EX[it.id];
      return '<div class="move" data-ex="' + it.id + '" data-s="' + it.s + '" data-r="' + it.r + '">' +
        '<div class="ph">' + (e.p ? '<img src="' + e.p + '" alt="" loading="lazy">' : ICONS[e.ic]) + '</div>' +
        '<div class="tx"><b>' + e.n + '</b><span>' + it.s + ' × ' + it.r + '</span></div>' +
        '<div style="color:#CBFF3C;font-weight:900">›</div></div>';
    }).join("");
    sheet.innerHTML = '<div class="sheet-in" style="position:relative;padding:0 16px 30px">' +
      '<button class="close" data-close="1">✕</button>' +
      '<div style="height:16px"></div>' +
      '<div class="kicker" style="color:#CBFF3C;font-weight:900;font-size:11px;letter-spacing:.24em">' + d.n + '</div>' +
      '<div style="font-size:32px;font-weight:900;letter-spacing:-.03em;margin:6px 0 18px">' + d.t + '</div>' + rows + '</div>';
    sheet.classList.add("on");
    sheet.scrollTop = 0;
  }
  function closeSheet() { sheet.classList.remove("on"); sheet.innerHTML = ""; }

  /* ---------- router ---------- */
  var app = document.getElementById("app");
  function render() {
    var html = tab === "today" ? todayScreen() : tab === "plan" ? planScreen() : tab === "diet" ? dietScreen() : tab === "progress" ? progressScreen() : guideScreen();
    app.innerHTML = '<div class="screen on">' + html + '</div>';
    document.getElementById("streakN").textContent = streak();
    window.scrollTo(0, 0);
    if (tab === "progress") loadPhotos();
  }
  function toast(m) {
    var t = document.getElementById("toast");
    t.textContent = m; t.classList.add("show");
    clearTimeout(t._h); t._h = setTimeout(function () { t.classList.remove("show"); }, 1400);
  }

  document.querySelector(".dock").addEventListener("click", function (e) {
    var b = e.target.closest(".tb"); if (!b) return;
    tab = b.dataset.tab;
    Array.prototype.forEach.call(document.querySelectorAll(".tb"), function (x) { x.classList.toggle("on", x === b); });
    render();
  });

  function bumpPct() {
    var el = document.getElementById("pctVal"); if (!el) return;
    var k = ymd(new Date());
    var pd = dayFor(dayNo(state.start)) || PLAN_DAYS[0];
    var c = pd.items.filter(function (i) { return exDone(k).indexOf(i.id) >= 0; }).length;
    el.textContent = Math.round((c / pd.items.length) * 100) + "%";
  }

  app.addEventListener("click", function (e) {
    var tick = e.target.closest("[data-tick]");
    if (tick) {
      var k = ymd(new Date()); var id = tick.dataset.tick;
      markEx(k, id);
      tick.classList.toggle("on", exDone(k).indexOf(id) >= 0);
      bumpPct();
      document.getElementById("streakN").textContent = streak();
      return;
    }
    var hb = e.target.closest("[data-habit]");
    if (hb) {
      var kh = ymd(new Date()); var dh = state.done[kh] || {};
      var hl = dh.habits || []; var hi = hl.indexOf(hb.dataset.habit);
      if (hi >= 0) hl.splice(hi, 1); else hl.push(hb.dataset.habit);
      dh.habits = hl; state.done[kh] = dh; save();
      var bt = hb.querySelector(".tick"); if (bt) bt.classList.toggle("on", hi < 0);
      document.getElementById("streakN").textContent = streak();
      return;
    }
    var meal = e.target.closest("[data-meal]");
    if (meal) {
      var kk = ymd(new Date()); var l = state.meals[kk] || []; var i = l.indexOf(meal.dataset.meal);
      if (i >= 0) l.splice(i, 1); else l.push(meal.dataset.meal);
      state.meals[kk] = l; save();
      meal.classList.toggle("on", i < 0);
      var ev = document.getElementById("eatVal"); if (ev) ev.textContent = l.length + "/5";
      return;
    }
    var mv = e.target.closest("[data-ex]");
    if (mv) { openEx(mv.dataset.ex, mv.dataset.s, mv.dataset.r); return; }
    var dy = e.target.closest("[data-day]");
    if (dy) { openDay(dy.dataset.day); return; }
    var act = e.target.closest("[data-act]");
    if (act) {
      var a = act.dataset.act;
      if (a === "finish") {
        var k2 = ymd(new Date()); var d2 = state.done[k2] || {};
        d2.fin = !d2.fin; state.done[k2] = d2; save();
        act.classList.toggle("done", d2.fin);
        act.textContent = d2.fin ? "DONE ✓" : "FINISH WORKOUT";
        toast(d2.fin ? "Workout saved" : "Unmarked");
        document.getElementById("streakN").textContent = streak();
      } else if (a === "walk") {
        var k3 = ymd(new Date()); var d3 = state.done[k3] || {};
        d3.walk = !d3.walk; state.done[k3] = d3; save();
        act.classList.toggle("done", d3.walk); act.classList.toggle("ghost", !d3.walk);
        act.textContent = d3.walk ? "WALK DONE ✓" : "TICK TODAY'S WALK";
        toast(d3.walk ? "Walk saved" : "Unmarked");
        document.getElementById("streakN").textContent = streak();
      } else if (a === "saveW") {
        var inp = document.getElementById("wIn"); var v = parseFloat(inp && inp.value);
        var mi = document.getElementById("mIn"); var mv = parseFloat(mi && mi.value);
        if (!v && !mv) { toast("Enter weight or waist"); return; }
        var k4 = ymd(new Date());
        if (v) {
          if (v < 30 || v > 200) { toast("Weight in kg please"); return; }
          state.weights = state.weights.filter(function (x) { return x.d !== k4; });
          state.weights.push({ d: k4, w: Math.round(v * 10) / 10 });
          state.weights.sort(function (x, y) { return x.d < y.d ? -1 : 1; });
        }
        if (mv) {
          if (mv < 40 || mv > 200) { toast("Waist in cm please"); return; }
          state.waist = (state.waist || []).filter(function (x) { return x.d !== k4; });
          state.waist.push({ d: k4, w: Math.round(mv * 10) / 10 });
          state.waist.sort(function (x, y) { return x.d < y.d ? -1 : 1; });
        }
        save(); render(); toast("Saved");
      }
      return;
    }
    var wk = e.target.closest("[data-wk]");
    if (wk) { toast("Week " + wk.dataset.wk + " · " + blockFor(+wk.dataset.wk).n); }
  });

  sheet.addEventListener("click", function (e) {
    if (e.target.closest("[data-close]")) { closeSheet(); return; }
    var dn = e.target.closest("[data-sheetdone]");
    if (dn) {
      var k = ymd(new Date()); var id = dn.dataset.sheetdone;
      markEx(k, id);
      var on = exDone(k).indexOf(id) >= 0;
      dn.classList.toggle("done", on);
      dn.textContent = on ? "DONE ✓" : "MARK DONE";
      bumpPct(); document.getElementById("streakN").textContent = streak();
      return;
    }
    var mv = e.target.closest("[data-ex]");
    if (mv) { openEx(mv.dataset.ex, mv.dataset.s, mv.dataset.r); }
  });

  app.addEventListener("change", function (e) {
    if (e.target && e.target.id === "phIn") {
      var f = e.target.files && e.target.files[0];
      if (f) addPhoto(f);
    }
  });

  /* photos */
  function idb() {
    return new Promise(function (res, rej) {
      var r = indexedDB.open("bfits", 1);
      r.onupgradeneeded = function () { r.result.createObjectStore("photos", { keyPath: "id" }); };
      r.onsuccess = function () { res(r.result); };
      r.onerror = function () { rej(r.error); };
    });
  }
  function shrink(file) {
    return new Promise(function (res, rej) {
      var img = new Image(); var url = URL.createObjectURL(file);
      img.onload = function () {
        var max = 900, w = img.width, h = img.height, s = Math.min(1, max / Math.max(w, h));
        w = Math.round(w * s); h = Math.round(h * s);
        var c = document.createElement("canvas"); c.width = w; c.height = h;
        c.getContext("2d").drawImage(img, 0, 0, w, h);
        URL.revokeObjectURL(url); res(c.toDataURL("image/jpeg", 0.7));
      };
      img.onerror = rej; img.src = url;
    });
  }
  function addPhoto(file) {
    shrink(file).then(function (data) {
      return idb().then(function (db) {
        return new Promise(function (res, rej) {
          var tx = db.transaction("photos", "readwrite");
          tx.objectStore("photos").put({ id: ymd(new Date()), d: ymd(new Date()), data: data });
          tx.oncomplete = res; tx.onerror = function () { rej(tx.error); };
        });
      });
    }).then(function () { toast("Photo saved"); loadPhotos(); })
      .catch(function () { toast("Could not save photo"); });
  }
  function loadPhotos() {
    idb().then(function (db) {
      var req = db.transaction("photos", "readonly").objectStore("photos").getAll();
      req.onsuccess = function () {
        photosCache = (req.result || []).sort(function (a, b) { return a.d < b.d ? -1 : 1; });
        var g = document.getElementById("phGrid"); if (g) g.innerHTML = photoGridHTML();
      };
    }).catch(function () {});
  }

  render();
  if ("serviceWorker" in navigator) {
    window.addEventListener("load", function () { navigator.serviceWorker.register("sw.js").catch(function () {}); });
  }
})();
