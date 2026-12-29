(function () {
  var docEl = document.documentElement;
  if (/[?&]static=1(?:&|$)/.test(location.search) || window.__AITI_PPT_STATIC__ === true) return;
  var slides = Array.prototype.slice.call(document.querySelectorAll(".slide"));
  if (!slides.length) return;
  var id = docEl.getAttribute("data-aiti-template-id") || "";
  var lang = docEl.getAttribute("data-aiti-template-lang") === "en" ? "en" : "zh";
  var zh = lang === "zh";
  var SITE = "https://aiti.pw";
  var L = zh
    ? { home: "← 模板库", guide: "设计规范", prev: "上一页", next: "下一页", auto: "自动播放", pause: "暂停自动播放", full: "全屏 (F)", meta: "10 页 · 1920×1080 HTML 模板" }
    : { home: "← Template library", guide: "Design guide", prev: "Previous slide", next: "Next slide", auto: "Auto play", pause: "Pause auto play", full: "Fullscreen (F)", meta: "10 slides · 1920×1080 HTML template" };
  var slidesBase = 1920, slidesBaseH = 1080;
  try { slidesBase = slides[0].offsetWidth || 1920; slidesBaseH = slides[0].offsetHeight || 1080; } catch (e) { /* ignore */ }
  var displays = slides.map(function (el) {
    try { var d = getComputedStyle(el).display; return d && d !== "none" ? d : "block"; } catch (e) { return "block"; }
  });
  var state = { index: 0, auto: false, timer: null };
  var $ = function (x) { return document.getElementById(x); };
  var countEl = $("aiti-player-count"), progressEl = $("aiti-player-progress"), layoutEl = $("aiti-player-layout"), autoBtn = $("aiti-player-auto");
  if (!countEl || !autoBtn) return;

  function title() { var t = String(document.title || "").split(" · ")[0]; return t || id; }
  function setLink(id, href, text) { var a = $(id); if (!a) return; a.href = href; a.textContent = text; }
  $("aiti-player-name").textContent = title();
  $("aiti-player-meta").textContent = L.meta;
  setLink("aiti-player-home", SITE + "/ppt-templates/" + (zh ? "" : "?lang=en"), L.home);
  setLink("aiti-player-guide", SITE + (zh ? "" : "/en") + "/guide/ppt-templates/" + id + ".html", L.guide);
  $("aiti-player-guide").target = "_blank";
  $("aiti-player-guide").rel = "noreferrer";
  setLink("aiti-player-lang-zh", "./template.ppt.html", "中文");
  setLink("aiti-player-lang-en", "./template.en.ppt.html?lang=en", "English");
  $("aiti-player-lang-" + (zh ? "zh" : "en")).className = "on";
  var fullBtn = $("aiti-player-full");
  fullBtn.title = L.full;
  fullBtn.setAttribute("aria-label", L.full);
  var prevBtn = $("aiti-player-prev"), nextBtn = $("aiti-player-next");
  prevBtn.title = L.prev; prevBtn.setAttribute("aria-label", L.prev);
  nextBtn.title = L.next; nextBtn.setAttribute("aria-label", L.next);

  function fit() {
    var s = Math.min(window.innerWidth / slidesBase, window.innerHeight / slidesBaseH);
    docEl.style.setProperty("--aiti-play-scale", String(s));
  }
  function syncAuto() {
    autoBtn.classList.toggle("on", state.auto);
    autoBtn.textContent = state.auto ? "⏸" : "▶";
    autoBtn.title = state.auto ? L.pause : L.auto;
    autoBtn.setAttribute("aria-label", state.auto ? L.pause : L.auto);
  }
  function stopAuto() {
    state.auto = false;
    if (state.timer) { clearTimeout(state.timer); state.timer = null; }
    syncAuto();
  }
  function schedule() {
    if (state.timer) { clearTimeout(state.timer); state.timer = null; }
    if (!state.auto) return;
    state.timer = setTimeout(function () {
      state.timer = null;
      if (!state.auto) return;
      if (state.index >= slides.length - 1) { stopAuto(); return; }
      show(state.index + 1, true);
      schedule();
    }, 5000);
  }
  function toggleAuto() {
    state.auto = !state.auto;
    syncAuto();
    if (state.auto) schedule();
    else if (state.timer) { clearTimeout(state.timer); state.timer = null; }
  }
  function show(i, fromAuto) {
    var n = Math.max(0, Math.min(slides.length - 1, i));
    state.index = n;
    slides.forEach(function (el, k) {
      el.style.display = k === n ? displays[k] : "none";
    });
    countEl.textContent = (n + 1) + " / " + slides.length;
    if (progressEl) progressEl.style.width = ((n + 1) / slides.length * 100) + "%";
    var layout = slides[n].getAttribute("data-layout") || "";
    layoutEl.textContent = layout;
    try { history.replaceState(null, "", location.pathname + location.search + "#" + (n + 1)); } catch (e) { /* ignore */ }
    if (!fromAuto && state.auto) schedule();
  }
  function navigate(delta) { show(state.index + delta, false); }
  function initIndexFromHash() {
    var m = /^#(\d+)$/.exec(location.hash || "");
    var n = m ? Number(m[1]) - 1 : 0;
    return Number.isFinite(n) && n >= 0 ? n : 0;
  }

  docEl.classList.add("aiti-player-on");
  state.index = initIndexFromHash();
  fit();
  show(state.index, false);
  window.addEventListener("resize", fit);
  document.addEventListener("fullscreenchange", function () { setTimeout(fit, 0); });
  prevBtn.addEventListener("click", function () { navigate(-1); });
  nextBtn.addEventListener("click", function () { navigate(1); });
  autoBtn.addEventListener("click", toggleAuto);
  fullBtn.addEventListener("click", function () {
    if (document.fullscreenElement) {
      if (document.exitFullscreen) document.exitFullscreen().catch(function () {});
    } else if (docEl.requestFullscreen) {
      docEl.requestFullscreen().catch(function () {});
    }
  });
  window.addEventListener("keydown", function (e) {
    if (e.defaultPrevented) return;
    var k = e.key;
    if (k === "ArrowLeft" || k === "PageUp") { e.preventDefault(); navigate(-1); }
    else if (k === "ArrowRight" || k === "PageDown" || k === " ") { e.preventDefault(); navigate(1); }
    else if (k === "Home") { e.preventDefault(); show(0, false); }
    else if (k === "End") { e.preventDefault(); show(slides.length - 1, false); }
    else if (k === "f" || k === "F") { e.preventDefault(); fullBtn.click(); }
    else if (k === "a" || k === "A") { e.preventDefault(); toggleAuto(); }
  });
  var tx = 0, ty = 0;
  window.addEventListener("touchstart", function (e) { var t = e.touches[0]; tx = t.clientX; ty = t.clientY; }, { passive: true });
  window.addEventListener("touchend", function (e) {
    var t = e.changedTouches[0], dx = t.clientX - tx, dy = t.clientY - ty;
    if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy)) navigate(dx < 0 ? 1 : -1);
  }, { passive: true });
  window.addEventListener("wheel", function (e) {
    if (Math.abs(e.deltaY) < 20) return;
    if (Date.now() < (window.__aitiWheelAt || 0)) return;
    window.__aitiWheelAt = Date.now() + 650;
    navigate(e.deltaY > 0 ? 1 : -1);
  }, { passive: true });
})();
