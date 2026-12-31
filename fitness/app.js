/* Raja Fit - app logic. Vanilla JS, no libraries. */
(function () {
  "use strict";

  var KEY = "rajafit.v1";
  var state = load();
  var tab = "today";
  var planOpen = {};
  var photosCache = [];

  function load() {
    var s = null;
    try { s = JSON.parse(localStorage.getItem(KEY) || "null"); } catch (e) { s = null; }
    if (!s || typeof s !== "object") s = {};
    if (!s.start) {
      var now = new Date();
      var startDay = (now.getHours() >= 17) ? new Date(now.getTime() + 86400000) : now;
      s.start = ymd(startDay);
    }
    if (!s.done) s.done = {};
    if (!s.meals) s.meals = {};
    if (!s.weights) s.weights = [];
    return s;
  }
  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) {}
  }

  /* ---------- dates ---------- */
  function ymd(d) {
    return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
  }
  function parseYmd(s) {
    var p = String(s).split("-");
    return new Date(+p[0], +p[1] - 1, +p[2]);
  }
  function dayNo(s) { // days since start, 0 based
    return Math.round((parseYmd(ymd(new Date())) - parseYmd(s)) / 86400000);
  }
  var MONTHS = ["January","February","March","April","May","June","July","August","September","October","November","December"];
  var DAYNAMES = ["Sunday","Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"];
  function prettyDate(d) { return DAYNAMES[d.getDay()] + ", " + d.getDate() + " " + MONTHS[d.getMonth()]; }

  /* ---------- plan helpers ---------- */
  function weekNow() {
    var n = dayNo(state.start);
    var w = Math.floor(n / 7) + 1;
    if (w < 1) w = 1;
    if (w > 12) w = 12;
    return w;
  }
  function blockFor(w) {
    for (var i = 0; i < BLOCKS.length; i++) {
      if (w >= BLOCKS[i].from && w <= BLOCKS[i].to) return BLOCKS[i];
    }
    return BLOCKS[BLOCKS.length - 1];
  }
  function dayFor(n) {
    var c = ((n % 7) + 7) % 7;
    if (c === 0) return DAYS_PLAN[0];
    if (c === 2) return DAYS_PLAN[1];
    if (c === 4) return DAYS_PLAN[2];
    return null;
  }
  var DAYS_PLAN = PLAN_DAYS;

  /* ---------- streak ---------- */
  function isActive(k) {
    var d = state.done[k];
    return !!(d && (d.fin || d.walk));
  }
  function streak() {
    var today = ymd(new Date());
    var d = parseYmd(today);
    var count = 0;
    if (!isActive(today)) d.setDate(d.getDate() - 1);
    for (var i = 0; i < 400; i++) {
      var k = ymd(d);
      if (isActive(k)) { count++; d.setDate(d.getDate() - 1); } else break;
    }
    return count;
  }

  /* ---------- rendering pieces ---------- */
  function exDone(k) {
    var d = state.done[k];
    return (d && d.ex) ? d.ex : [];
  }
  function markEx(k, id) {
    var d = state.done[k] || {};
    var list = d.ex || [];
    var i = list.indexOf(id);
    if (i >= 0) list.splice(i, 1); else list.push(id);
    d.ex = list;
    state.done[k] = d;
    save();
  }

  function exCard(item, k, sets, reps) {
    var e = EX[item.id];
    var on = exDone(k).indexOf(item.id) >= 0;
    var steps = e.steps.map(function (s) { return "<li>" + s + "</li>"; }).join("");
    return '' +
      '<div class="ex" data-id="' + item.id + '">' +
        '<div class="ex-head">' +
          '<div class="ex-thumb">' + e.svg + '</div>' +
          '<div class="ex-name"><b>' + e.name + '</b><span>' + e.tag + ' · ' + sets + ' sets × ' + reps + '</span></div>' +
          '<button class="tick' + (on ? ' on' : '') + '" data-ex="' + item.id + '" aria-label="Mark done">' +
            '<svg viewBox="0 0 24 24"><path d="M20 6 9 17l-5-5"/></svg>' +
          '</button>' +
        '</div>' +
        '<div class="ex-body">' +
          '<div class="pic">' + e.svg + '</div>' +
          '<p class="look"><b>What it is:</b> ' + e.look + '</p>' +
          '<ol class="steps">' + steps + '</ol>' +
          '<div class="sets">' +
            '<div><b>' + sets + '</b><span>Sets</span></div>' +
            '<div><b>' + reps + '</b><span>Reps</span></div>' +
            '<div><b>60-90s</b><span>Rest</span></div>' +
          '</div>' +
          '<p class="tip">' + e.tip + '</p>' +
        '</div>' +
      '</div>';
  }

  /* ---------- screens ---------- */
  function screenToday() {
    var today = new Date();
    var k = ymd(today);
    var n = dayNo(state.start);
    var w = weekNow();
    var b = blockFor(w);
    var upcoming = n < 0;
    var day = upcoming ? DAYS_PLAN[0] : dayFor(n);
    var d = state.done[k] || {};
    var html = "";

    if (upcoming) {
      html += '<div class="between" style="margin-bottom:10px">' +
        '<div><div class="pill">Starts tomorrow</div>' +
        '<h1 style="margin-top:10px">Your first day</h1>' +
        '<p class="sub">' + prettyDate(parseYmd(state.start)) + ' · Day A preview</p></div></div>';
      html += '<div class="card gold"><b style="font-size:18px">Read this tonight, not tomorrow</b>' +
        '<p class="small" style="margin:6px 0 0;color:#DCE2EC">Tomorrow you start with Day A. Open each exercise below, look at the machine picture and read the 4 steps. In the gym, find that machine and do it. Nothing here needs heavy weight.</p></div>';
    } else {
      html += '<div class="between" style="margin-bottom:10px">' +
        '<div><div class="pill">Week ' + w + ' · ' + b.name + '</div>' +
        '<h1 style="margin-top:10px">' + (day ? "Gym day" : "Walk day") + '</h1>' +
        '<p class="sub">' + prettyDate(today) + '</p></div></div>';
    }

    if (day) {
      var doneCount = day.items.filter(function (it) { return exDone(k).indexOf(it.id) >= 0; }).length;
      var pct = Math.round((doneCount / day.items.length) * 100);
      html += '<div class="card gold">' +
        '<div class="between"><div><b style="font-size:19px">' + day.title + '</b>' +
        '<div class="small muted" style="margin-top:3px">' + day.focus + '</div></div>' +
        '<div style="text-align:right"><div class="big" id="pctVal">' + pct + '%</div><div class="small muted">done</div></div></div>' +
        '<div class="divider"></div>' +
        '<div class="small" style="color:#DCE2EC"><b style="color:var(--gold2)">Today\'s weight rule:</b> ' + b.weight + '</div>' +
        '</div>';

      html += '<h2>Warm up first · 6 minutes</h2>' +
        '<div class="card"><ul class="steps" style="padding-left:18px">' +
        WARMUP.map(function (s) { return "<li>" + s + "</li>"; }).join("") + '</ul></div>';

      html += '<h2>Exercises · tap to learn</h2>';
      day.items.forEach(function (it) {
        var sets = it.sets;
        var reps = it.reps;
        html += exCard(it, k, sets, reps);
      });

      html += '<button class="btn ' + (d.fin ? "done" : "") + '" data-act="finish" style="margin-top:6px">' +
        (d.fin ? "Workout finished ✓" : "Finish workout") + '</button>';

      if (b.extra) html += '<p class="small muted" style="margin:10px 2px 0">' + b.extra + '</p>';
    } else {
      html += '<div class="card gold">' +
        '<b style="font-size:19px">No gym today</b>' +
        '<p class="small" style="margin:6px 0 0;color:#DCE2EC">Walk ' + b.walk + ' minutes today. Slow and steady. That is enough.</p>' +
        '</div>' +
        '<h2>Why walk</h2>' +
        '<div class="card"><p style="margin:0;font-size:15.5px">Walking burns fat without loading your legs hard. It also helps the leg pain settle down when it is only tiredness. Start easy and add 5 minutes every two weeks.</p></div>' +
        '<h2>Stretch · 5 minutes</h2>' +
        '<div class="card"><ul class="steps" style="padding-left:18px">' +
          '<li>Calf stretch on a wall, 30 seconds each leg.</li>' +
          '<li>Standing quad stretch, 30 seconds each leg.</li>' +
          '<li>Toe touch, slow, 10 times.</li>' +
          '<li>Shoulder and neck rolls, 10 times.</li>' +
        '</ul></div>';
    }

    html += '<h2>Today\'s walk · ' + b.walk + ' min</h2>' +
      '<button class="btn ' + (d.walk ? "done" : "ghost") + '" data-act="walk">' +
      (d.walk ? "Walk done ✓" : "Tick today\'s walk") + '</button>';

    html += '<p class="small muted" style="margin:14px 2px 0">Drink 3 litres of water today. Sleep 7-8 hours tonight.</p>';
    return html;
  }

  function screenPlan() {
    var w = weekNow();
    var b = blockFor(w);
    var html = '<h1>Your 12 week plan</h1><p class="sub">3 gym days a week, walking on the other days. Week ' + w + ' right now.</p>';
    html += '<div class="weekbar">';
    for (var i = 1; i <= 12; i++) {
      html += '<button class="wk' + (i === w ? " on" : "") + (i === w ? " now" : "") + '" data-act="wk" data-wk="' + i + '">W' + i + '</button>';
    }
    html += '</div>';

    html += '<div class="card gold">' +
      '<div class="pill">Week ' + w + ' · ' + b.name + '</div>' +
      '<p style="margin:10px 0 6px;font-size:15.5px"><b>Weight:</b> ' + b.weight + '</p>' +
      '<p style="margin:0 0 6px;font-size:15.5px"><b>Walk:</b> ' + b.walk + ' minutes a day.</p>' +
      '<p style="margin:0;font-size:15.5px"><b>This week:</b> ' + b.extra + '</p>' +
      '</div>';

    html += '<h2>Your 3 gym days</h2>';
    DAYS_PLAN.forEach(function (day) {
      var open = !!planOpen[day.key];
      html += '<div class="card">' +
        '<div class="between" data-act="planday" data-key="' + day.key + '" style="cursor:pointer">' +
          '<div><b style="font-size:17.5px">' + day.title + '</b>' +
          '<div class="small muted" style="margin-top:2px">' + day.items.length + ' exercises · ' + day.focus + '</div></div>' +
          '<div class="muted" style="font-size:20px">' + (open ? "−" : "+") + '</div>' +
        '</div>' +
        '<div style="display:' + (open ? "block" : "none") + ';margin-top:12px">' +
        day.items.map(function (it) {
          var e = EX[it.id];
          return '<div class="row" style="gap:10px;padding:8px 0;border-top:1px solid rgba(255,255,255,.05)">' +
            '<div class="ex-thumb" style="width:44px;height:38px">' + e.svg + '</div>' +
            '<div style="flex:1"><b style="font-size:15px">' + e.name + '</b>' +
            '<div class="small muted">' + it.sets + ' sets × ' + it.reps + '</div></div></div>';
        }).join("") +
        '</div></div>';
    });

    html += '<h2>How the weeks go</h2>';
    BLOCKS.forEach(function (bl) {
      var active = (w >= bl.from && w <= bl.to);
      html += '<div class="card" style="' + (active ? "border-color:rgba(230,184,92,.45)" : "") + '">' +
        '<div class="between"><b>Week ' + bl.from + (bl.to !== bl.from ? " to " + bl.to : "") + '</b>' +
        '<span class="pill">' + bl.name + '</span></div>' +
        '<p class="small" style="margin:8px 0 0;color:#DCE2EC">' + bl.weight + '</p></div>';
    });
    return html;
  }

  function screenDiet() {
    var k = ymd(new Date());
    var done = state.meals[k] || [];
    var html = '<h1>What to eat</h1><p class="sub">' + DIET.note + '</p>';
    html += '<div class="stats">' +
      '<div class="stat"><b>' + DIET.kcal + '</b><span>kcal</span></div>' +
      '<div class="stat"><b>' + DIET.protein + 'g</b><span>protein</span></div>' +
      '<div class="stat"><b id="eatVal">' + done.length + '/5</b><span>eaten</span></div>' +
      '</div>';

    DIET.meals.forEach(function (m) {
      var on = done.indexOf(m.id) >= 0;
      html += '<div class="meal">' +
        '<div class="between"><div><div class="when">' + m.time + '</div><h3>' + m.title + '</h3></div>' +
        '<button class="tick' + (on ? " on" : "") + '" data-meal="' + m.id + '" aria-label="Mark eaten">' +
        '<svg viewBox="0 0 24 24"><path d="M20 6 9 17l-5-5"/></svg></button></div>' +
        '<ul>' + m.items.map(function (i) { return "<li>" + i + "</li>"; }).join("") + '</ul>' +
        '<div class="macro"><span><b>' + m.kcal + '</b> kcal</span><span><b>' + m.protein + ' g</b> protein</span></div>' +
        '<p class="small muted" style="margin:8px 0 0">Swap: ' + m.swap + '</p>' +
        '</div>';
    });

    html += '<h2>Simple rules</h2><div class="card"><ul class="steps" style="padding-left:18px">' +
      DIET.rules.map(function (r) { return "<li>" + r + "</li>"; }).join("") + '</ul></div>';

    html += '<h2>Cheap protein, local</h2><div class="card"><p style="margin:0 0 8px">' +
      DIET.cheap.join(" · ") + '</p><p class="small muted" style="margin:0">No pork. Chicken, mutton, fish and eggs are all fine.</p></div>';

    html += '<h2>Do not waste money on</h2><div class="card"><ul class="steps" style="padding-left:18px">' +
      DIET.avoid.map(function (r) { return "<li>" + r + "</li>"; }).join("") + '</ul></div>';

    html += '<p class="small muted">If the weight has not moved in 2 weeks, cut about 150 calories: 1 roti less at lunch, or skip the rice. Do not cut more than that.</p>';
    return html;
  }

  function chart() {
    var ws = state.weights.slice(-30);
    if (ws.length < 2) {
      return '<div class="card" style="text-align:center;padding:26px 16px"><p class="muted" style="margin:0">Add your weight two days in a row and the line starts here.</p></div>';
    }
    var vals = ws.map(function (x) { return x.w; });
    var min = Math.min.apply(null, vals) - 0.6;
    var max = Math.max.apply(null, vals) + 0.6;
    var W = 320, H = 150, pad = 8;
    var pts = ws.map(function (x, i) {
      var px = pad + (i * (W - pad * 2)) / (ws.length - 1);
      var py = H - pad - ((x.w - min) / (max - min)) * (H - pad * 2);
      return [Math.round(px), Math.round(py)];
    });
    var line = pts.map(function (p) { return p[0] + "," + p[1]; }).join(" ");
    var last = pts[pts.length - 1];
    return '<div class="card"><svg class="chart" viewBox="0 0 ' + W + ' ' + H + '" preserveAspectRatio="none">' +
      '<polyline points="' + line + '" fill="none" stroke="#E6B85C" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"/>' +
      '<circle cx="' + last[0] + '" cy="' + last[1] + '" r="4" fill="#F6D79A"/>' +
      '</svg>' +
      '<div class="between small muted" style="margin-top:6px"><span>' + ws[0].d.slice(5) + ' · ' + ws[0].w + ' kg</span>' +
      '<span>' + ws[ws.length - 1].d.slice(5) + ' · ' + ws[ws.length - 1].w + ' kg</span></div></div>';
  }

  function screenProgress() {
    var ws = state.weights;
    var first = ws.length ? ws[0].w : null;
    var last = ws.length ? ws[ws.length - 1].w : null;
    var diff = (first && last) ? (last - first) : 0;
    var html = '<h1>Progress</h1><p class="sub">Weigh yourself every morning, same time. Look at the week, not the day.</p>';
    html += '<div class="stats">' +
      '<div class="stat"><b>' + (last || "-") + '</b><span>now kg</span></div>' +
      '<div class="stat"><b>' + (ws.length ? (diff > 0 ? "+" : "") + diff.toFixed(1) : "-") + '</b><span>change</span></div>' +
      '<div class="stat"><b>' + streak() + '</b><span>streak</span></div>' +
      '</div>';
    html += chart();

    html += '<h2>Add today\'s weight</h2><div class="card">' +
      '<div class="row"><input type="number" inputmode="decimal" step="0.1" min="30" max="200" id="wIn" placeholder="65.0" style="flex:1">' +
      '<button class="btn sm" data-act="saveW" style="width:auto;padding:14px 20px">Save</button></div>' +
      '<p class="small muted" style="margin:10px 0 0">Morning, after the toilet, before food or water.</p></div>';

    html += '<h2>Progress photos</h2>' +
      '<div class="card"><p class="small muted" style="margin:0 0 10px">One photo a week is enough. Same place, same light. Photos stay on this phone.</p>' +
      '<label class="btn ghost" style="cursor:pointer">Add photo<input type="file" accept="image/*" id="phIn" style="display:none"></label>' +
      '<div class="photos" id="phGrid" style="margin-top:12px">' + photoGridHTML() + '</div></div>';

    if (ws.length) {
      html += '<h2>History</h2><div class="card">' + ws.slice().reverse().slice(0, 12).map(function (x) {
        return '<div class="between" style="padding:7px 0;border-bottom:1px solid rgba(255,255,255,.05)">' +
          '<span class="small muted">' + x.d + '</span><b>' + x.w + ' kg</b></div>';
      }).join("") + '</div>';
    }
    return html;
  }
  function photoGridHTML() {
    if (!photosCache.length) return '<p class="small muted" style="margin:0">No photos yet.</p>';
    return photosCache.slice().reverse().slice(0, 6).map(function (p) {
      return '<div><img src="' + p.data + '" alt="progress photo"><div class="cap">' + p.d + '</div></div>';
    }).join("");
  }

  function screenGuide() {
    var html = '<h1>Read this once</h1><p class="sub">Simple rules for the next 12 weeks.</p>';
    html += '<div class="guide">' + GUIDE.map(function (g) {
      return '<div class="card"><h3>' + g.h + '</h3><p>' + g.p + '</p></div>';
    }).join("") + '</div>';
    html += '<div class="card"><div class="between"><b>Raja Fit</b><span class="small muted">v' + APP_INFO.version + '</span></div>' +
      '<p class="small muted" style="margin:6px 0 0">Made for Burhanuddin Raja. Free forever, no account, no ads, nothing to pay. Built ' + APP_INFO.built + '.</p></div>';
    return html;
  }

  /* ---------- router ---------- */
  var app = document.getElementById("app");
  function render() {
    var html = "";
    if (tab === "today") html = screenToday();
    else if (tab === "plan") html = screenPlan();
    else if (tab === "diet") html = screenDiet();
    else if (tab === "progress") html = screenProgress();
    else html = screenGuide();
    app.innerHTML = '<div class="screen on fadein">' + html + '</div>';
    document.getElementById("streakN").textContent = streak();
    window.scrollTo(0, 0);
    if (tab === "progress") loadPhotos();
  }

  function toast(msg) {
    var t = document.getElementById("toast");
    t.textContent = msg;
    t.classList.add("show");
    clearTimeout(t._h);
    t._h = setTimeout(function () { t.classList.remove("show"); }, 1600);
  }

  /* ---------- events ---------- */
  document.querySelector(".tabs").addEventListener("click", function (e) {
    var b = e.target.closest(".tab");
    if (!b) return;
    tab = b.dataset.tab;
    Array.prototype.forEach.call(document.querySelectorAll(".tab"), function (x) {
      x.classList.toggle("on", x === b);
    });
    render();
  });

  app.addEventListener("click", function (e) {
    var tick = e.target.closest(".tick[data-ex]");
    if (tick) {
      var k = ymd(new Date());
      markEx(k, tick.dataset.ex);
      var on = exDone(k).indexOf(tick.dataset.ex) >= 0;
      tick.classList.toggle("on", on);
      document.getElementById("streakN").textContent = streak();
      var pv = document.getElementById("pctVal");
      if (pv) {
        var pd = dayFor(dayNo(state.start)) || DAYS_PLAN[0];
        var dn = pd.items.filter(function (it) { return exDone(k).indexOf(it.id) >= 0; }).length;
        pv.textContent = Math.round((dn / pd.items.length) * 100) + "%";
      }
      return;
    }
    var meal = e.target.closest(".tick[data-meal]");
    if (meal) {
      var kk = ymd(new Date());
      var list = state.meals[kk] || [];
      var i = list.indexOf(meal.dataset.meal);
      if (i >= 0) list.splice(i, 1); else list.push(meal.dataset.meal);
      state.meals[kk] = list;
      save();
      meal.classList.toggle("on", i < 0);
      var ev = document.getElementById("eatVal");
      if (ev) ev.textContent = list.length + "/5";
      return;
    }
    var head = e.target.closest(".ex-head");
    if (head) { head.parentElement.classList.toggle("open"); return; }

    var act = e.target.closest("[data-act]");
    if (!act) return;
    var a = act.dataset.act;
    if (a === "finish") {
      var k2 = ymd(new Date());
      var d = state.done[k2] || {};
      d.fin = !d.fin;
      state.done[k2] = d;
      save();
      act.classList.toggle("done", d.fin);
      act.textContent = d.fin ? "Workout finished ✓" : "Finish workout";
      toast(d.fin ? "Workout saved" : "Unmarked");
      document.getElementById("streakN").textContent = streak();
    } else if (a === "walk") {
      var k3 = ymd(new Date());
      var d3 = state.done[k3] || {};
      d3.walk = !d3.walk;
      state.done[k3] = d3;
      save();
      act.classList.toggle("done", d3.walk);
      act.classList.toggle("ghost", !d3.walk);
      act.textContent = d3.walk ? "Walk done ✓" : "Tick today's walk";
      toast(d3.walk ? "Walk saved" : "Unmarked");
      document.getElementById("streakN").textContent = streak();
    } else if (a === "planday") {
      planOpen[act.dataset.key] = !planOpen[act.dataset.key];
      render();
    } else if (a === "wk") {
      var wk = +act.dataset.wk;
      var b = blockFor(wk);
      toast("Week " + wk + " · " + b.name);
    } else if (a === "saveW") {
      var inp = document.getElementById("wIn");
      var v = parseFloat(inp && inp.value);
      if (!v || v < 30 || v > 200) { toast("Enter weight in kg"); return; }
      var k4 = ymd(new Date());
      state.weights = state.weights.filter(function (x) { return x.d !== k4; });
      state.weights.push({ d: k4, w: Math.round(v * 10) / 10 });
      state.weights.sort(function (x, y) { return x.d < y.d ? -1 : 1; });
      save();
      render();
      toast("Weight saved");
    }
  });

  app.addEventListener("change", function (e) {
    if (e.target && e.target.id === "phIn") {
      var f = e.target.files && e.target.files[0];
      if (f) addPhoto(f);
    }
  });

  /* ---------- photos (IndexedDB) ---------- */
  function idb() {
    return new Promise(function (res, rej) {
      var r = indexedDB.open("rajafit", 1);
      r.onupgradeneeded = function () { r.result.createObjectStore("photos", { keyPath: "id" }); };
      r.onsuccess = function () { res(r.result); };
      r.onerror = function () { rej(r.error); };
    });
  }
  function shrink(file) {
    return new Promise(function (res, rej) {
      var img = new Image();
      var url = URL.createObjectURL(file);
      img.onload = function () {
        var max = 900, w = img.width, h = img.height;
        var s = Math.min(1, max / Math.max(w, h));
        w = Math.round(w * s); h = Math.round(h * s);
        var c = document.createElement("canvas");
        c.width = w; c.height = h;
        c.getContext("2d").drawImage(img, 0, 0, w, h);
        URL.revokeObjectURL(url);
        res(c.toDataURL("image/jpeg", 0.7));
      };
      img.onerror = rej;
      img.src = url;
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
    }).then(function () {
      toast("Photo saved");
      loadPhotos();
    }).catch(function () { toast("Photo could not be saved"); });
  }
  function loadPhotos() {
    idb().then(function (db) {
      var tx = db.transaction("photos", "readonly");
      var req = tx.objectStore("photos").getAll();
      req.onsuccess = function () {
        photosCache = (req.result || []).sort(function (a, b) { return a.d < b.d ? -1 : 1; });
        var g = document.getElementById("phGrid");
        if (g) g.innerHTML = photoGridHTML();
      };
    }).catch(function () {});
  }

  /* ---------- install ---------- */
  var deferredPrompt = null;
  window.addEventListener("beforeinstallprompt", function (e) {
    e.preventDefault();
    deferredPrompt = e;
  });

  /* ---------- boot ---------- */
  render();
  if ("serviceWorker" in navigator) {
    window.addEventListener("load", function () {
      navigator.serviceWorker.register("sw.js").catch(function () {});
    });
  }
})();
