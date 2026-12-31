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
    ? { home: "← 模板库", guide: "设计规范", prev: "上一页", next: "下一页", auto: "自动播放", pause: "暂停自动播放", full: "全屏 (F)", meta: "10 页 · 1920×1080 HTML 模板", voiceOn: "语音：开（点击静音）", voiceOff: "语音：关（点击开启）" }
    : { home: "← Template library", guide: "Design guide", prev: "Previous slide", next: "Next slide", auto: "Auto play", pause: "Pause auto play", full: "Fullscreen (F)", meta: "10 slides · 1920×1080 HTML template", voiceOn: "Voice: on (click to mute)", voiceOff: "Voice: off (click to unmute)" };
  var slidesBase = 1920, slidesBaseH = 1080;
  try { slidesBase = slides[0].offsetWidth || 1920; slidesBaseH = slides[0].offsetHeight || 1080; } catch (e) { /* ignore */ }
  var displays = slides.map(function (el) {
    try { var d = getComputedStyle(el).display; return d && d !== "none" ? d : "block"; } catch (e) { return "block"; }
  });
  var state = { index: 0, auto: false, token: 0 };
  var $ = function (x) { return document.getElementById(x); };
  var countEl = $("aiti-player-count"), progressEl = $("aiti-player-progress"), layoutEl = $("aiti-player-layout"), autoBtn = $("aiti-player-auto"), voiceBtn = $("aiti-player-voice");
  if (!countEl || !autoBtn) return;
  var TAIL_MS = 900, DEFAULT_DWELL_MS = 5000;
  // Narration lives in each slide's hidden <ppt-narration> element (same model as preset players):
  // attributes duration/audio-duration/src/subtitle + inner script text; src wins over speech.
  var narrEls = slides.map(function (s) { return s.querySelector ? s.querySelector("ppt-narration") : null; });
  var notes = narrEls.map(function (el) {
    if (!el) return {};
    return {
      text: String(el.textContent || "").trim(),
      durationMs: Number(el.getAttribute("duration")) || 0,
      audioDuration: Number(el.getAttribute("audio-duration")) || 0,
      audio: String(el.getAttribute("src") || "").trim(),
      subtitle: el.getAttribute("subtitle") || ""
    };
  });
  var siteHasVoice = notes.some(function (n) { return !!(n.text || n.audio); });
  var voiceOn = siteHasVoice;
  var audioEl = null, audioResolve = null;

  function title() { var t = String(document.title || "").split(" · ")[0]; return t || id; }
  function setLink(id, href, text) { var a = $(id); if (!a) return; a.href = href; a.textContent = text; }
  $("aiti-player-name").textContent = title();
  $("aiti-player-meta").textContent = L.meta;
  setLink("aiti-player-home", SITE + "/ppt-templates/" + (zh ? "" : "?lang=en"), L.home);
  setLink("aiti-player-guide", SITE + (zh ? "" : "/en") + "/guide/ppt-templates/" + encodeURIComponent(id) + ".html", L.guide);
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
  function syncVoice() {
    if (!voiceBtn) return;
    voiceBtn.style.display = siteHasVoice ? "" : "none";
    voiceBtn.classList.toggle("on", voiceOn && siteHasVoice);
    voiceBtn.textContent = voiceOn && siteHasVoice ? "🔊" : "🔇";
    voiceBtn.title = voiceOn && siteHasVoice ? L.voiceOn : L.voiceOff;
    voiceBtn.setAttribute("aria-label", voiceBtn.title);
  }
  function stopVoice() {
    if (audioEl) { try { audioEl.pause(); } catch (e) { /* ignore */ } audioEl = null; }
    if (audioResolve) { var r = audioResolve; audioResolve = null; r({ ok: false, blocked: false }); }
    try { if (typeof speechSynthesis !== "undefined") speechSynthesis.cancel(); } catch (e) { /* ignore */ }
  }
  function sleep(ms, tk) {
    return new Promise(function (res) { setTimeout(res, Math.max(0, ms)); }).then(function () { return tk === state.token; });
  }
  function segmentText(text) {
    var re = /\[\[\s*pause(?:\s*[:=]?\s*(\d+(?:\.\d+)?)\s*(ms|s)?)?\s*\]\]/gi, out = [], last = 0, m;
    while ((m = re.exec(text))) {
      if (m.index > last) out.push({ text: text.slice(last, m.index) });
      var ms = 1000;
      if (m[1] != null) { var v = Number(m[1]), u = (m[2] || (v < 100 ? "s" : "ms")).toLowerCase(); ms = u === "s" ? v * 1000 : v; }
      out.push({ pause: ms }); last = m.index + m[0].length;
    }
    if (last < text.length) out.push({ text: text.slice(last) });
    return out;
  }
  function playAudio(src, tk) {
    return new Promise(function (res) {
      var a = new Audio(src);
      audioEl = a;
      function done(v) { if (audioResolve === res) audioResolve = null; if (audioEl === a) audioEl = null; res(v); }
      audioResolve = res;
      a.onended = function () { done({ ok: true, blocked: false }); };
      a.onerror = function () { done({ ok: false, blocked: false }); };
      try {
        var p = a.play();
        if (p && p.catch) p.catch(function (err) { done({ ok: false, blocked: !!(err && err.name === "NotAllowedError") }); });
      } catch (e) { done({ ok: false, blocked: false }); }
      if (tk !== state.token) done({ ok: false, blocked: false });
    });
  }
  async function speakText(text, tk) {
    var segs = segmentText(String(text || ""));
    for (var i = 0; i < segs.length; i++) {
      if (tk !== state.token) return { ok: false, blocked: false };
      var seg = segs[i];
      if (seg.pause) { if (!(await sleep(seg.pause, tk))) return { ok: false, blocked: false }; continue; }
      var t = (seg.text || "").trim();
      if (!t) continue;
      if (typeof speechSynthesis !== "undefined" && typeof SpeechSynthesisUtterance !== "undefined") {
        var r = await new Promise(function (res) {
          var u = new SpeechSynthesisUtterance(t);
          u.onend = function () { res({ ok: true, blocked: false }); };
          u.onerror = function (ev) { res({ ok: false, blocked: !!ev && ev.error === "not-allowed" }); };
          try { speechSynthesis.speak(u); } catch (e) { res({ ok: false, blocked: false }); }
        });
        if (tk !== state.token) return { ok: false, blocked: false };
        if (!r.ok) return r;
      } else if (!(await sleep(Math.max(800, t.length * 220), tk))) {
        return { ok: false, blocked: false };
      }
    }
    return { ok: true, blocked: false };
  }
  async function runSlide(i, tk) {
    if (tk !== state.token || !state.auto) return;
    show(i, true);
    var n = notes[i] || {};
    var t0 = Date.now();
    var wantVoice = voiceOn && siteHasVoice;
    var spoke = false, blocked = false;
    if (wantVoice) {
      if (n.audio) {
        var ar = await playAudio(n.audio, tk);
        if (tk !== state.token) return;
        if (ar.ok) spoke = true;
        else if (n.text) {
          var sr = await speakText(n.text, tk);
          if (tk !== state.token) return;
          spoke = sr.ok; blocked = sr.blocked;
        } else if (ar.blocked) blocked = true;
      } else if (n.text) {
        var sr2 = await speakText(n.text, tk);
        if (tk !== state.token) return;
        spoke = sr2.ok; blocked = sr2.blocked;
      }
    }
    if (blocked) { stopAuto(); return; }
    var explicit = Number(n.durationMs) || 0;
    var wait;
    if (explicit > 0) wait = explicit - (Date.now() - t0);
    else if (wantVoice && spoke) wait = TAIL_MS;
    else if (!wantVoice && n.audioDuration > 0) wait = n.audioDuration + TAIL_MS - (Date.now() - t0);
    else wait = DEFAULT_DWELL_MS - (Date.now() - t0);
    if (wait > 0 && !(await sleep(wait, tk))) return;
    if (tk !== state.token) return;
    if (i + 1 < slides.length) runSlide(i + 1, tk);
    else stopAuto();
  }
  function startAutoSlide() {
    state.token++;
    stopVoice();
    if (state.auto) runSlide(state.index, state.token);
  }
  function stopAuto() {
    state.auto = false;
    state.token++;
    stopVoice();
    syncAuto();
  }
  function toggleAuto() {
    if (state.auto) { stopAuto(); return; }
    state.auto = true;
    syncAuto();
    startAutoSlide();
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
    if (!fromAuto && state.auto) startAutoSlide();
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
  syncVoice();
  show(state.index, false);
  window.addEventListener("resize", fit);
  document.addEventListener("fullscreenchange", function () { setTimeout(fit, 0); });
  prevBtn.addEventListener("click", function () { navigate(-1); });
  nextBtn.addEventListener("click", function () { navigate(1); });
  autoBtn.addEventListener("click", toggleAuto);
  if (voiceBtn) voiceBtn.addEventListener("click", function () {
    if (!siteHasVoice) return;
    voiceOn = !voiceOn;
    syncVoice();
    if (state.auto) startAutoSlide();
  });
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
    else if (k === "v" || k === "V") { e.preventDefault(); if (siteHasVoice) { voiceOn = !voiceOn; syncVoice(); if (state.auto) startAutoSlide(); } }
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
