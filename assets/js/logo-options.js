/* Fox logo options (preview only): play each mark's intro, replay it, and try it in the header. */
(function () {
  "use strict";
  var root = document.documentElement;
  var mq = window.matchMedia("(prefers-reduced-motion: reduce)");
  function calm() { return root.getAttribute("data-motion") === "reduced" || mq.matches; }

  function play(el) {
    el.classList.remove("is-play");
    void el.offsetWidth;
    el.classList.add("is-play");
    if (calm()) return;
    el.querySelectorAll('animate[begin="indefinite"]').forEach(function (a) {
      if (a.closest(".lt-small")) return;
      try { a.beginElement(); } catch (e) {}
    });
  }

  var stages = Array.prototype.slice.call(document.querySelectorAll("[data-stage]"));
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { play(e.target); io.unobserve(e.target); }
      });
    }, { threshold: 0.45 });
    stages.forEach(function (s) { io.observe(s); });
  } else {
    stages.forEach(play);
  }

  stages.forEach(function (s) {
    s.addEventListener("pointerenter", function (e) { if (e.pointerType !== "touch") play(s); });
    s.addEventListener("click", function () { play(s); });
  });

  /* Header preview */
  var brand = document.querySelector(".brand");
  var original = brand ? brand.querySelector(".brand-mark").cloneNode(true) : null;
  function setPressed(btn) {
    document.querySelectorAll("[data-try]").forEach(function (b) { b.setAttribute("aria-pressed", b === btn ? "true" : "false"); });
  }
  function useMark(svg, wide) {
    var current = brand.querySelector(".brand-mark");
    svg.classList.add("brand-mark");
    current.replaceWith(svg);
    brand.classList.toggle("is-wide", !!wide);
    play(brand);
  }
  document.addEventListener("click", function (e) {
    var tryBtn = e.target.closest("[data-try]");
    if (tryBtn && brand) {
      var stage = tryBtn.closest(".lt").querySelector("[data-stage]");
      useMark(stage.querySelector(":scope > .lg").cloneNode(true), stage.hasAttribute("data-wide"));
      setPressed(tryBtn);
      return;
    }
    var replay = e.target.closest("[data-replay]");
    if (replay) { play(replay.closest(".lt").querySelector("[data-stage]")); return; }
    if (e.target.closest("[data-reset-brand]") && brand && original) {
      useMark(original.cloneNode(true), false);
      brand.classList.remove("is-play");
      setPressed(null);
    }
  });
})();
