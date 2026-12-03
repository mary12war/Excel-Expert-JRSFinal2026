/*
 * Excel Expert Final Test: test logic.
 * This file contains NO correct answers. Grading happens in Google Apps Script (Code.gs).
 */
(function () {
  "use strict";

  var CFG = window.TEST_CONFIG || {};
  var QUESTIONS = window.TEST_QUESTIONS || [];
  var Q_BY_ID = {};
  QUESTIONS.forEach(function (q) { Q_BY_ID[q.id] = q; });

  var STATE_KEY = "excelFinalTest.state.v1";
  var DONE_PREFIX = "excelFinalTest.submitted.";
  var MOCK_DB_KEY = "excelFinalTest.mockServer";
  var MOCK_FAIL_KEY = "excelFinalTest.mockFail";

  var SCRIPT_URL = String(CFG.SCRIPT_URL || "").trim();
  var IS_MOCK = SCRIPT_URL.toUpperCase() === "MOCK";
  var URL_OK = IS_MOCK || /^https:\/\/script\.google(usercontent)?\.com\//.test(SCRIPT_URL);
  var LIMIT_MIN = Number(CFG.TIME_LIMIT_MINUTES) > 0 ? Number(CFG.TIME_LIMIT_MINUTES) : 30;
  var LIMIT_MS = LIMIT_MIN * 60000;

  var state = null;          // saved test state (see newState)
  var memoryStore = {};      // fallback if localStorage is blocked
  var timerId = null;
  var sending = false;
  var announced = {};

  var $ = function (id) { return document.getElementById(id); };

  /* ---------------- Storage ---------------- */
  function storeGet(key) {
    try { return window.localStorage.getItem(key); } catch (e) { return memoryStore[key] || null; }
  }
  function storeSet(key, val) {
    try { window.localStorage.setItem(key, val); } catch (e) { memoryStore[key] = val; }
  }
  function storeRemove(key) {
    try { window.localStorage.removeItem(key); } catch (e) { delete memoryStore[key]; }
  }
  function loadState() {
    try { return JSON.parse(storeGet(STATE_KEY)); } catch (e) { return null; }
  }
  function saveState() { if (state) storeSet(STATE_KEY, JSON.stringify(state)); }

  /* ---------------- Helpers ---------------- */
  function shuffle(arr) {
    var a = arr.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }
  function announce(msg) {
    var el = $("sr-status");
    el.textContent = "";
    setTimeout(function () { el.textContent = msg; }, 50);
  }
  function show(screenId) {
    var screens = document.querySelectorAll(".screen");
    for (var i = 0; i < screens.length; i++) screens[i].hidden = screens[i].id !== screenId;
    $("test-bar").hidden = screenId !== "screen-test";
    var h = $(screenId).querySelector("h1");
    if (h && screenId !== "screen-test") h.focus();
  }
  function isAnswered(qid) {
    var v = state.answers[qid];
    return v !== undefined && v !== null && String(v).trim() !== "";
  }
  function unansweredNumbers() {
    var list = [];
    state.order.forEach(function (qid, i) { if (!isAnswered(qid)) list.push(i + 1); });
    return list;
  }
  function wait(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }

  function fetchJson(url, options, timeoutMs) {
    var ctrl = typeof AbortController !== "undefined" ? new AbortController() : null;
    var timer = setTimeout(function () { if (ctrl) ctrl.abort(); }, timeoutMs);
    if (ctrl) options.signal = ctrl.signal;
    return fetch(url, options).then(function (res) {
      clearTimeout(timer);
      if (!res.ok) throw new Error("Server responded with status " + res.status);
      return res.json();
    }, function (err) {
      clearTimeout(timer);
      throw err;
    });
  }

  /* ---------------- Server API (real or mock) ---------------- */
  function apiCheck(student) {
    if (IS_MOCK) return mockCheck(student);
    var url = SCRIPT_URL + "?action=check" +
      "&id=" + encodeURIComponent(student.id) +
      "&name=" + encodeURIComponent(student.name) +
      "&group=" + encodeURIComponent(student.group) +
      "&t=" + Date.now();
    return fetchJson(url, { method: "GET", redirect: "follow" }, 20000);
  }

  function apiSubmit(payload) {
    if (IS_MOCK) return mockSubmit(payload);
    return fetchJson(SCRIPT_URL, {
      method: "POST",
      redirect: "follow",
      headers: { "Content-Type": "text/plain;charset=utf-8" },  // avoids a CORS preflight
      body: JSON.stringify(payload)
    }, 30000).then(function (data) {
      if (!data || data.ok !== true) throw new Error((data && data.error) || "The gradebook did not accept the test.");
      return data;
    });
  }

  /* ----- Mock server: for practice on your own computer (SCRIPT_URL = "MOCK") ----- */
  function mockDb() {
    try { return JSON.parse(storeGet(MOCK_DB_KEY)) || { starts: {}, submissions: {} }; }
    catch (e) { return { starts: {}, submissions: {} }; }
  }
  function mockFailOn() { return storeGet(MOCK_FAIL_KEY) === "1"; }
  function mockCheck(student) {
    return wait(400).then(function () {
      if (mockFailOn()) throw new Error("Mock network failure (mock fail mode is on)");
      var db = mockDb(), id = student.id.toUpperCase();
      if (db.submissions[id]) return { ok: true, alreadySubmitted: true };
      if (!db.starts[id]) db.starts[id] = Date.now();
      storeSet(MOCK_DB_KEY, JSON.stringify(db));
      return { ok: true, alreadySubmitted: false, elapsedSeconds: Math.floor((Date.now() - db.starts[id]) / 1000) };
    });
  }
  function mockSubmit(payload) {
    return wait(600).then(function () {
      if (mockFailOn()) throw new Error("Mock network failure (mock fail mode is on)");
      var db = mockDb(), id = payload.studentId.toUpperCase();
      if (!db.submissions[id]) db.submissions[id] = payload;
      storeSet(MOCK_DB_KEY, JSON.stringify(db));
      if (window.console) console.info("[MOCK] Submission received:", payload);
      return { ok: true };
    });
  }

  /* ---------------- Start screen ---------------- */
  function readField(inputId, errorId) {
    var input = $(inputId), err = $(errorId);
    var value = input.value.replace(/\s+/g, " ").trim();
    var bad = value === "";
    input.setAttribute("aria-invalid", bad ? "true" : "false");
    err.hidden = !bad;
    return value;
  }

  function startMessage(html) {
    var box = $("start-message");
    if (!html) { box.hidden = true; box.innerHTML = ""; return; }
    box.innerHTML = html;
    box.hidden = false;
  }

  function onStart(e) {
    e.preventDefault();
    startMessage("");
    var student = {
      id: readField("student-id", "student-id-error"),
      name: readField("student-name", "student-name-error"),
      group: readField("student-group", "student-group-error")
    };
    if (!student.id || !student.name || !student.group) {
      var firstBad = document.querySelector('#start-form [aria-invalid="true"]');
      if (firstBad) firstBad.focus();
      return;
    }

    var btn = $("start-btn");
    btn.disabled = true;
    btn.textContent = "Checking…";

    apiCheck(student).then(function (res) {
      if (!res || res.ok !== true) throw new Error((res && res.error) || "Unexpected answer from the server");
      if (res.alreadySubmitted) {
        storeSet(DONE_PREFIX + student.id.toUpperCase(), "1");
        startMessage("<strong>This Student ID has already submitted the test.</strong> Only one attempt is allowed. If you think this is a mistake, talk to your teacher.");
        return;
      }
      var elapsed = Math.max(0, Number(res.elapsedSeconds) || 0);
      state = newState(student, Date.now() - elapsed * 1000);
      saveState();
      beginTest();
    }).catch(function (err) {
      if (storeGet(DONE_PREFIX + student.id.toUpperCase()) === "1") {
        startMessage("<strong>This Student ID has already submitted the test on this device.</strong> Only one attempt is allowed.");
      } else {
        startMessage("<strong>Could not connect to the test server.</strong> Check your internet connection and press <em>Start test</em> again.");
      }
      if (window.console) console.warn(err);
    }).then(function () {
      btn.disabled = false;
      btn.textContent = "Start test";
    });
  }

  function newState(student, startedAt) {
    var order = shuffle(QUESTIONS.map(function (q) { return q.id; }));
    var optionOrder = {};
    QUESTIONS.forEach(function (q) {
      if (q.type === "mc") optionOrder[q.id] = shuffle(q.options.map(function (o) { return o.id; }));
    });
    return {
      v: 1,
      student: student,
      startedAt: startedAt,
      order: order,
      optionOrder: optionOrder,
      answers: {},
      current: 0,
      tabSwitches: 0,
      status: "in_progress",   // in_progress -> pending_submit -> submitted
      submittedAt: null,
      autoSubmitted: false
    };
  }

  /* ---------------- Test ---------------- */
  function beginTest() {
    $("bar-student").textContent = state.student.name + " · " + state.student.group;
    show("screen-test");
    buildNavigator();
    renderQuestion();
    startTimer();
  }

  function buildNavigator() {
    var grid = $("nav-grid");
    grid.innerHTML = "";
    state.order.forEach(function (qid, i) {
      var li = document.createElement("li");
      var b = document.createElement("button");
      b.type = "button";
      b.textContent = String(i + 1);
      b.addEventListener("click", function () { goTo(i); });
      li.appendChild(b);
      grid.appendChild(li);
    });
    updateNavigator();
  }

  function updateNavigator() {
    var buttons = $("nav-grid").querySelectorAll("button");
    var answered = 0;
    state.order.forEach(function (qid, i) {
      var done = isAnswered(qid);
      if (done) answered++;
      var b = buttons[i];
      b.classList.toggle("is-answered", done);
      b.setAttribute("aria-label", "Question " + (i + 1) + ", " + (done ? "answered" : "not answered"));
      if (i === state.current) b.setAttribute("aria-current", "step"); else b.removeAttribute("aria-current");
    });
    $("nav-summary").textContent = answered + " of " + state.order.length + " answered";
  }

  function goTo(index, keepFocus) {
    if (index < 0 || index >= state.order.length) return;
    state.current = index;
    saveState();
    renderQuestion();
    if (!keepFocus) $("q-heading").focus();
  }

  function renderQuestion() {
    var qid = state.order[state.current];
    var q = Q_BY_ID[qid];
    var n = state.current + 1, total = state.order.length;

    $("q-meta").textContent = (q.type === "mc" ? "Multiple choice" : "Short answer") + " · 5 points";
    $("q-heading").textContent = "Question " + n + " of " + total;

    var body = $("q-body");
    body.innerHTML = "";

    var prompt = document.createElement("div");
    prompt.className = "q-prompt";
    prompt.id = "q-prompt";
    prompt.innerHTML = q.prompt;           // authored text from questions.js
    body.appendChild(prompt);

    if (q.table) body.appendChild(renderSheet(q.table));

    if (q.type === "mc") body.appendChild(renderOptions(q));
    else body.appendChild(renderShort(q));

    $("prev-btn").disabled = state.current === 0;
    var next = $("next-btn");
    next.hidden = state.current === total - 1;
    updateNavigator();
  }

  function renderOptions(q) {
    var fs = document.createElement("fieldset");
    fs.className = "options";
    fs.setAttribute("aria-describedby", "q-prompt");
    var lg = document.createElement("legend");
    lg.textContent = "Choose one answer:";
    fs.appendChild(lg);

    var letters = "ABCDEFGH";
    state.optionOrder[q.id].forEach(function (optId, i) {
      var opt = q.options.filter(function (o) { return o.id === optId; })[0];
      var label = document.createElement("label");
      label.className = "option";

      var input = document.createElement("input");
      input.type = "radio";
      input.name = "answer-" + q.id;
      input.value = optId;
      input.checked = state.answers[q.id] === optId;
      input.addEventListener("change", function () { setAnswer(q.id, optId); });

      var letter = document.createElement("span");
      letter.className = "option__letter";
      letter.textContent = letters[i] + ".";

      var text = document.createElement("span");
      text.className = "option__text" + (q.code ? " option__text--code" : "");
      if (q.code) {
        // Let long formulas wrap after commas instead of in the middle of a word.
        opt.text.split(",").forEach(function (part, k, all) {
          text.appendChild(document.createTextNode(part + (k < all.length - 1 ? "," : "")));
          if (k < all.length - 1) text.appendChild(document.createElement("wbr"));
        });
      } else {
        text.textContent = opt.text;
      }

      label.appendChild(input);
      label.appendChild(letter);
      label.appendChild(text);
      fs.appendChild(label);
    });
    return fs;
  }

  function renderShort(q) {
    var wrap = document.createElement("div");
    wrap.className = "short-answer";
    var label = document.createElement("label");
    label.setAttribute("for", "short-" + q.id);
    label.textContent = "Your answer:";
    var input = document.createElement("input");
    input.type = "text";
    input.id = "short-" + q.id;
    input.maxLength = 100;
    input.autocomplete = "off";
    input.spellcheck = false;
    input.setAttribute("autocapitalize", "off");
    input.setAttribute("autocorrect", "off");
    input.setAttribute("aria-describedby", "q-prompt short-hint-" + q.id);
    input.value = state.answers[q.id] || "";
    input.addEventListener("input", function () { setAnswer(q.id, input.value); });
    input.addEventListener("keydown", function (e) {
      if (e.key === "Enter") { e.preventDefault(); if (state.current < state.order.length - 1) goTo(state.current + 1); }
    });
    var hint = document.createElement("p");
    hint.className = "short-hint";
    hint.id = "short-hint-" + q.id;
    hint.textContent = "Your answer is saved as you type.";
    wrap.appendChild(label);
    wrap.appendChild(input);
    wrap.appendChild(hint);
    return wrap;
  }

  function renderSheet(t) {
    var wrap = document.createElement("figure");
    wrap.className = "sheet";
    wrap.style.margin = "0 0 1.25rem";

    var title = document.createElement("figcaption");
    title.className = "sheet__title";
    title.textContent = t.title || "Worksheet";
    wrap.appendChild(title);

    if (t.formulaBar) {
      var fb = document.createElement("div");
      fb.className = "sheet__formula";
      var c = document.createElement("span"); c.className = "fx-cell"; c.textContent = t.formulaBar.cell;
      var fx = document.createElement("span"); fx.className = "fx"; fx.textContent = "fx"; fx.setAttribute("aria-hidden", "true");
      var f = document.createElement("span");
      var code = document.createElement("code"); code.textContent = t.formulaBar.formula;
      var srl = document.createElement("span"); srl.className = "visually-hidden"; srl.textContent = "Formula in " + t.formulaBar.cell + ": ";
      f.appendChild(srl); f.appendChild(code);
      fb.appendChild(c); fb.appendChild(fx); fb.appendChild(f);
      wrap.appendChild(fb);
    }

    var scroll = document.createElement("div");
    scroll.className = "sheet__scroll";
    scroll.tabIndex = 0;
    scroll.setAttribute("role", "region");
    scroll.setAttribute("aria-label", (t.title || "Worksheet") + " (scrolls sideways on small screens)");

    var table = document.createElement("table");
    var thead = document.createElement("thead");
    var hr = document.createElement("tr");
    var corner = document.createElement("th");
    corner.innerHTML = '<span class="visually-hidden">Row</span>';
    hr.appendChild(corner);
    t.cols.forEach(function (col) {
      var th = document.createElement("th");
      th.scope = "col";
      th.textContent = col;
      hr.appendChild(th);
    });
    thead.appendChild(hr);
    table.appendChild(thead);

    var bold = t.boldCells || [], hl = t.highlight || [], hdrRows = t.headerRows || [];
    var tbody = document.createElement("tbody");
    t.rows.forEach(function (r) {
      var tr = document.createElement("tr");
      var rowNum = r[0];
      if (hdrRows.indexOf(rowNum) !== -1) tr.className = "hdr";
      var th = document.createElement("th");
      th.scope = "row";
      th.textContent = String(rowNum);
      tr.appendChild(th);
      t.cols.forEach(function (col, ci) {
        var td = document.createElement("td");
        var val = r[ci + 1] == null ? "" : String(r[ci + 1]);
        var ref = col + rowNum;
        td.textContent = val;
        if (hdrRows.indexOf(rowNum) === -1 && /^[$\d][\d$.,\/\-]*$/.test(val)) td.className = "num";
        if (bold.indexOf(ref) !== -1) td.classList.add("bold");
        if (hl.indexOf(ref) !== -1) {
          td.classList.add("ask");
          td.setAttribute("aria-label", ref + (val === "?" ? ": the cell you need to fill" : ": " + val));
        }
        tr.appendChild(td);
      });
      tbody.appendChild(tr);
    });
    table.appendChild(tbody);
    scroll.appendChild(table);
    wrap.appendChild(scroll);
    return wrap;
  }

  function setAnswer(qid, value) {
    if (!state || state.status !== "in_progress") return;
    state.answers[qid] = value;
    saveState();
    updateNavigator();
  }

  /* ---------------- Timer ---------------- */
  function startTimer() {
    stopTimer();
    tick();
    timerId = setInterval(tick, 1000);
  }
  function stopTimer() { if (timerId) clearInterval(timerId); timerId = null; }

  function tick() {
    if (!state || state.status !== "in_progress") return stopTimer();
    var left = state.startedAt + LIMIT_MS - Date.now();
    var el = $("timer");
    if (left <= 0) {
      $("timer-value").textContent = "0:00";
      stopTimer();
      announce("Time is up. Your test is being submitted.");
      finishAndSend(true);
      return;
    }
    var totalSec = Math.ceil(left / 1000);
    var m = Math.floor(totalSec / 60), s = totalSec % 60;
    $("timer-value").textContent = m + ":" + (s < 10 ? "0" : "") + s;
    el.classList.toggle("timer--warn", left <= 5 * 60000 && left > 60000);
    el.classList.toggle("timer--danger", left <= 60000);
    if (left <= 5 * 60000 && !announced.five && LIMIT_MS > 5 * 60000) { announced.five = true; announce("5 minutes left."); }
    if (left <= 60000 && !announced.one) { announced.one = true; announce("1 minute left."); }
  }

  /* ---------------- Submit ---------------- */
  function openConfirm() {
    var missing = unansweredNumbers();
    var dlg = $("confirm-dialog");
    $("confirm-text").textContent = "You cannot change your answers after you submit.";
    var warn = $("confirm-unanswered");
    if (missing.length) {
      warn.hidden = false;
      warn.textContent = "You have " + missing.length + " unanswered question" + (missing.length === 1 ? "" : "s") +
        ": " + missing.join(", ") + ".";
    } else {
      warn.hidden = true;
    }
    if (typeof dlg.showModal === "function") {
      dlg.showModal();
      $("confirm-cancel").focus();
    } else {
      var msg = "Are you sure you want to submit?" + (missing.length ? "\n\n" + warn.textContent : "");
      if (window.confirm(msg)) finishAndSend(false);
    }
  }

  function finishAndSend(auto) {
    if (!state) return;
    if (document.getElementById("confirm-dialog").open) document.getElementById("confirm-dialog").close();
    if (state.status === "in_progress") {
      stopTimer();
      state.status = "pending_submit";
      state.submittedAt = Date.now();
      state.autoSubmitted = !!auto;
      saveState();
    }
    sendPending();
  }

  function buildPayload() {
    var answers = {};
    QUESTIONS.forEach(function (q) {
      var v = state.answers[q.id];
      answers[q.id] = v == null ? "" : String(v).slice(0, 200);
    });
    return {
      studentId: state.student.id,
      name: state.student.name,
      group: state.student.group,
      answers: answers,
      startedAt: new Date(state.startedAt).toISOString(),
      submittedAt: new Date(state.submittedAt).toISOString(),
      tabSwitches: state.tabSwitches
    };
  }

  function sendPending() {
    if (sending || !state || state.status !== "pending_submit") return;
    sending = true;
    show("screen-sending");
    apiSubmit(buildPayload()).then(function () {
      state.status = "submitted";
      saveState();
      storeSet(DONE_PREFIX + state.student.id.toUpperCase(), "1");
      show("screen-done");
    }).catch(function (err) {
      $("retry-detail").textContent = "Technical detail: " + (err && err.name === "AbortError" ? "the connection timed out." : (err && err.message) || err);
      show("screen-retry");
    }).then(function () {
      sending = false;
    });
  }

  /* ---------------- Events ---------------- */
  function wireEvents() {
    $("start-form").addEventListener("submit", onStart);
    $("prev-btn").addEventListener("click", function () { goTo(state.current - 1); });
    $("next-btn").addEventListener("click", function () { goTo(state.current + 1); });
    $("submit-btn").addEventListener("click", openConfirm);
    $("confirm-cancel").addEventListener("click", function () { $("confirm-dialog").close(); });
    $("confirm-ok").addEventListener("click", function () { finishAndSend(false); });
    $("retry-btn").addEventListener("click", sendPending);
    $("next-student-btn").addEventListener("click", function () {
      if (window.confirm("Clear this computer so the next student can take the test?")) {
        storeRemove(STATE_KEY);
        window.location.reload();
      }
    });

    // Count how many times the student leaves the test tab (recorded only; never blocks).
    // A page reload also hides the page for a moment: that must not count as leaving the tab.
    var unloading = false;
    window.addEventListener("beforeunload", function () { unloading = true; });
    window.addEventListener("pagehide", function () { unloading = true; });
    window.addEventListener("pageshow", function () { unloading = false; });
    document.addEventListener("visibilitychange", function () {
      if (unloading || !state || state.status !== "in_progress") return;
      if (document.hidden) {
        state.tabSwitches = (state.tabSwitches || 0) + 1;
        saveState();
      } else {
        tick();
      }
    });

    // Retry automatically when the connection comes back.
    window.addEventListener("online", function () {
      if (state && state.status === "pending_submit") sendPending();
    });
  }

  /* ---------------- Mock-mode helpers (URL: ?mockfail=1 / ?mockfail=0 / ?mockreset=1) ---------------- */
  function applyMockParams() {
    var params = new URLSearchParams(window.location.search);
    if (params.get("mockfail") === "1") storeSet(MOCK_FAIL_KEY, "1");
    if (params.get("mockfail") === "0") storeRemove(MOCK_FAIL_KEY);
    if (params.get("mockreset") === "1") {
      storeRemove(MOCK_DB_KEY); storeRemove(MOCK_FAIL_KEY); storeRemove(STATE_KEY);
      try {
        Object.keys(window.localStorage).forEach(function (k) { if (k.indexOf(DONE_PREFIX) === 0) storeRemove(k); });
      } catch (e) { /* storage blocked */ }
    }
    var banner = $("mock-banner");
    banner.hidden = false;
    if (mockFailOn()) banner.textContent += " (Fail mode ON: every request fails.)";
  }

  /* ---------------- Boot ---------------- */
  function boot() {
    wireEvents();
    if (IS_MOCK) applyMockParams();
    $("rule-minutes").textContent = String(LIMIT_MIN);

    state = loadState();

    // 1. A finished or unsent test always comes first: never lose a student's answers.
    if (state && state.status === "submitted") { show("screen-done"); return; }
    if (state && state.status === "pending_submit") {
      if (!URL_OK) { show("screen-retry"); return; }
      sendPending(); return;
    }
    if (state && state.status === "in_progress" && state.order && state.order.length === QUESTIONS.length) {
      if (!URL_OK) { show("screen-setup"); return; }
      beginTest();       // tick() submits right away if the time is already over
      return;
    }
    state = null;

    // 2. Otherwise show the start screen (if the test is open and set up).
    if (CFG.TEST_OPEN !== true) { show("screen-closed"); return; }
    if (!URL_OK) { show("screen-setup"); return; }
    show("screen-start");
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
