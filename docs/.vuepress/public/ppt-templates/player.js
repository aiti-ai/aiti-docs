(function () {
  var body = document.body;
  var ID = body.getAttribute("data-id") || "";
  var HTML_ZH = body.getAttribute("data-html") || "template.ppt.html";
  var HTML_EN = body.getAttribute("data-html-en") || "template.en.ppt.html";
  var NAME_ZH = body.getAttribute("data-name") || ID;
  var NAME_EN = body.getAttribute("data-name-en") || NAME_ZH;
  var TITLE_ZH = body.getAttribute("data-title-zh") || (NAME_ZH + " · aiti PPT 模板");
  var TITLE_EN = body.getAttribute("data-title-en") || (NAME_EN + " · aiti PPT template");
  var AUTO_MS = 5000;

  var frame = document.getElementById("plFrame");
  var stage = document.getElementById("plStage");
  var errorBox = document.getElementById("plError");
  var countEl = document.getElementById("plCount");
  var progressEl = document.getElementById("plProgress");
  var layoutEl = document.getElementById("plLayout");
  var btnAuto = document.getElementById("plAuto");
  var btnPrev = document.getElementById("plPrev");
  var btnNext = document.getElementById("plNext");
  var btnFull = document.getElementById("plFull");
  var btnZh = document.getElementById("plLangZh");
  var btnEn = document.getElementById("plLangEn");
  var homeLink = document.getElementById("plHome");
  var dlLink = document.getElementById("plDownload");
  var designLink = document.getElementById("plDesign");
  var nameEl = document.getElementById("plName");
  var metaEl = document.getElementById("plMeta");

  var state = {
    lang: "zh",
    player: null,
    index: 0,
    token: 0,
    auto: false,
    autoTimer: null,
  };

  var I18N = {
    zh: {
      home: "← 模板库",
      download: "下载 HTML",
      design: "设计规范",
      full: "全屏 (F)",
      autoStart: "自动播放 (A)",
      autoStop: "暂停自动播放 (A)",
      prev: "上一页",
      next: "下一页",
      error: "在线预览不可用，请下载模板 HTML 查看。",
      meta: "10 页 · 1920×1080 HTML 模板",
      titlePattern: function (name) { return name + " · aiti PPT 模板"; },
    },
    en: {
      home: "← Template library",
      download: "Download HTML",
      design: "Design guide",
      full: "Fullscreen (F)",
      autoStart: "Auto play (A)",
      autoStop: "Pause auto play (A)",
      prev: "Previous slide",
      next: "Next slide",
      error: "Live preview unavailable — download the template HTML to view it.",
      meta: "10 slides · 1920×1080 HTML template",
      titlePattern: function (name) { return name + " · aiti PPT template"; },
    },
  };
  function tr() { return I18N[state.lang]; }
  function name() { return state.lang === "en" ? NAME_EN : NAME_ZH; }
  function htmlFile() { return state.lang === "en" ? HTML_EN : HTML_ZH; }

  function fit() {
    if (!frame || !stage) return;
    var r = stage.getBoundingClientRect();
    if (!r.width || !r.height) return;
    var scale = Math.min(r.width / 1920, r.height / 1080);
    var w = 1920 * scale;
    var h = 1080 * scale;
    frame.style.transform = "translate(" + (r.width - w) / 2 + "px, " + (r.height - h) / 2 + "px) scale(" + scale + ")";
  }

  function applyChrome() {
    var t = tr();
    document.documentElement.lang = state.lang === "en" ? "en" : "zh-CN";
    document.title = (state.lang === "en" ? TITLE_EN : TITLE_ZH);
    nameEl.textContent = name();
    if (metaEl) metaEl.textContent = t.meta;
    homeLink.textContent = t.home;
    homeLink.href = state.lang === "en" ? "../?lang=en" : "../";
    dlLink.textContent = t.download;
    dlLink.href = "./" + htmlFile();
    if (designLink) {
      designLink.textContent = t.design;
      designLink.href = (state.lang === "en" ? "/en" : "") + "/guide/ppt-templates/" + ID + ".html";
    }
    btnFull.title = t.full;
    btnFull.setAttribute("aria-label", t.full);
    btnPrev.title = t.prev;
    btnPrev.setAttribute("aria-label", t.prev);
    btnNext.title = t.next;
    btnNext.setAttribute("aria-label", t.next);
    btnZh.classList.toggle("on", state.lang === "zh");
    btnEn.classList.toggle("on", state.lang === "en");
    btnZh.setAttribute("aria-pressed", String(state.lang === "zh"));
    btnEn.setAttribute("aria-pressed", String(state.lang === "en"));
    syncAutoBtn();
  }

  function syncAutoBtn() {
    var t = tr();
    btnAuto.classList.toggle("on", state.auto);
    btnAuto.textContent = state.auto ? "⏸" : "▶";
    btnAuto.title = state.auto ? t.autoStop : t.autoStart;
    btnAuto.setAttribute("aria-label", state.auto ? t.autoStop : t.autoStart);
  }

  function stopAuto() {
    state.auto = false;
    if (state.autoTimer) { clearTimeout(state.autoTimer); state.autoTimer = null; }
    syncAutoBtn();
  }

  function scheduleAuto() {
    if (state.autoTimer) { clearTimeout(state.autoTimer); state.autoTimer = null; }
    if (!state.auto) return;
    state.autoTimer = setTimeout(function () {
      state.autoTimer = null;
      var p = state.player;
      if (!state.auto || !p) return;
      if (p.index >= p.slides.length - 1) { stopAuto(); return; }
      show(p.index + 1, true);
      scheduleAuto();
    }, AUTO_MS);
  }

  function toggleAuto() {
    if (!state.player) return;
    state.auto = !state.auto;
    syncAutoBtn();
    if (state.auto) scheduleAuto();
    else if (state.autoTimer) { clearTimeout(state.autoTimer); state.autoTimer = null; }
  }

  function playerFail() {
    state.player = null;
    countEl.textContent = "– / –";
    layoutEl.textContent = "";
    if (progressEl) progressEl.style.width = "0%";
    errorBox.hidden = false;
    errorBox.textContent = tr().error;
    frame.hidden = true;
    stopAuto();
  }

  function setupPlayer(doc) {
    if (!doc) { playerFail(); return; }
    var slides = Array.prototype.slice.call(doc.querySelectorAll(".slide"));
    if (!slides.length) { playerFail(); return; }
    var displays = slides.map(function (el) {
      try {
        var d = doc.defaultView.getComputedStyle(el).display;
        return d && d !== "none" ? d : "block";
      } catch (e) { return "block"; }
    });
    slides.forEach(function (el) { el.style.display = "none"; });
    try {
      doc.documentElement.style.overflow = "hidden";
      doc.documentElement.style.background = "#0b0d12";
      if (doc.body) {
        doc.body.style.margin = "0";
        doc.body.style.overflow = "hidden";
        doc.body.style.background = "#0b0d12";
      }
    } catch (e) { /* cosmetic only */ }
    state.player = { doc: doc, slides: slides, displays: displays, index: 0 };
    errorBox.hidden = true;
    frame.hidden = false;
    show(Math.min(state.index, slides.length - 1), false);
    fit();
  }

  function show(index, fromAuto) {
    var p = state.player;
    if (!p || !p.slides.length) return;
    var i = Math.max(0, Math.min(p.slides.length - 1, index));
    p.index = i;
    state.index = i;
    p.slides.forEach(function (el, idx) {
      el.style.display = idx === i ? p.displays[idx] : "none";
    });
    countEl.textContent = (i + 1) + " / " + p.slides.length;
    if (progressEl) progressEl.style.width = ((i + 1) / p.slides.length * 100) + "%";
    var layout = p.slides[i].getAttribute("data-layout") || "";
    layoutEl.textContent = layout;
    try { history.replaceState(null, "", location.pathname + location.search + "#" + (i + 1)); } catch (e) { /* ignore */ }
    if (!fromAuto && state.auto) scheduleAuto();
  }

  function navigate(delta) {
    if (!state.player) return;
    show(state.player.index + delta, false);
  }

  function load() {
    var token = ++state.token;
    state.player = null;
    errorBox.hidden = true;
    frame.hidden = false;
    countEl.textContent = "– / –";
    layoutEl.textContent = "";
    frame.onload = function () {
      if (token !== state.token) return;
      var doc = null;
      try { doc = frame.contentDocument; } catch (e) { /* cross-origin */ }
      setupPlayer(doc);
    };
    frame.onerror = function () {
      if (token === state.token) playerFail();
    };
    frame.src = "./" + htmlFile() + "#slide-" + (state.index + 1);
    applyChrome();
    fit();
  }

  function setLang(lang) {
    var next = lang === "en" ? "en" : "zh";
    if (next === state.lang) { applyChrome(); return; }
    state.lang = next;
    try {
      var url = new URL(location.href);
      if (next === "en") url.searchParams.set("lang", "en");
      else url.searchParams.delete("lang");
      history.replaceState(null, "", url.toString());
    } catch (e) { /* ignore */ }
    applyChrome();
    load();
  }

  function hashIndex() {
    var m = /^#(\d+)$/.exec(location.hash || "");
    var n = m ? Number(m[1]) - 1 : 0;
    return Number.isFinite(n) && n >= 0 ? n : 0;
  }

  btnPrev.addEventListener("click", function () { navigate(-1); });
  btnNext.addEventListener("click", function () { navigate(1); });
  btnAuto.addEventListener("click", toggleAuto);
  btnZh.addEventListener("click", function () { setLang("zh"); });
  btnEn.addEventListener("click", function () { setLang("en"); });
  btnFull.addEventListener("click", function () {
    if (document.fullscreenElement) {
      if (document.exitFullscreen) document.exitFullscreen().catch(function () {});
    } else if (document.documentElement.requestFullscreen) {
      document.documentElement.requestFullscreen().catch(function () {});
    }
  });
  document.addEventListener("fullscreenchange", function () { setTimeout(fit, 0); });
  window.addEventListener("resize", fit);
  window.addEventListener("keydown", function (e) {
    if (e.defaultPrevented) return;
    var key = e.key;
    if (key === "ArrowLeft" || key === "PageUp") { e.preventDefault(); navigate(-1); }
    else if (key === "ArrowRight" || key === "PageDown" || key === " ") { e.preventDefault(); navigate(1); }
    else if (key === "Home") { e.preventDefault(); show(0, false); }
    else if (key === "End" && state.player) { e.preventDefault(); show(state.player.slides.length - 1, false); }
    else if (key === "f" || key === "F") { e.preventDefault(); btnFull.click(); }
    else if (key === "a" || key === "A") { e.preventDefault(); toggleAuto(); }
  });
  var tx = 0, ty = 0;
  window.addEventListener("touchstart", function (e) {
    var t = e.touches[0]; tx = t.clientX; ty = t.clientY;
  }, { passive: true });
  window.addEventListener("touchend", function (e) {
    var t = e.changedTouches[0];
    var dx = t.clientX - tx, dy = t.clientY - ty;
    if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy)) navigate(dx < 0 ? 1 : -1);
  }, { passive: true });
  window.addEventListener("wheel", function (e) {
    if (Math.abs(e.deltaY) < 20) return;
    if (Date.now() < (window.__plWheelAt || 0)) return;
    window.__plWheelAt = Date.now() + 650;
    navigate(e.deltaY > 0 ? 1 : -1);
  }, { passive: true });

  var q = new URLSearchParams(location.search).get("lang");
  state.lang = q === "en" ? "en" : (q === "zh" ? "zh" : (String(navigator.language || "").toLowerCase().startsWith("zh") || !navigator.language ? "zh" : "en"));
  state.index = hashIndex();
  applyChrome();
  load();
  setTimeout(fit, 50);
})();
