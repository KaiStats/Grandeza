/* Grandeza — shared site behavior (assets/site.js)
   Theme toggle, mobile nav, sticky-header condense, footer year. */
(function () {
  "use strict";
  var root = document.documentElement;

  // Theme toggle (session-scoped)
  var t = document.getElementById("theme");
  if (t) t.addEventListener("click", function () {
    var c = root.getAttribute("data-theme");
    if (!c) c = matchMedia("(prefers-color-scheme:dark)").matches ? "dark" : "light";
    root.setAttribute("data-theme", c === "dark" ? "light" : "dark");
  });

  // Mobile nav
  var mt = document.getElementById("menuToggle"), links = document.getElementById("navLinks");
  if (mt && links) {
    mt.addEventListener("click", function () {
      var open = links.classList.toggle("open");
      mt.setAttribute("aria-expanded", String(open));
    });
    links.addEventListener("click", function (e) {
      if (e.target.tagName === "A") { links.classList.remove("open"); mt.setAttribute("aria-expanded", "false"); }
    });
  }

  // Sticky header condense
  var hdr = document.querySelector(".site-header"), ticking = false;
  if (hdr) {
    var upd = function () { hdr.classList.toggle("scrolled", window.scrollY > 8); ticking = false; };
    upd(); addEventListener("scroll", function () { if (!ticking) { requestAnimationFrame(upd); ticking = true; } }, { passive: true });
  }

  // Long documents: list the headings beside the text
  var doc = document.querySelector("section > .prose"), heads = doc ? doc.querySelectorAll("h2") : [];
  if (heads.length > 3) {
    var toc = document.createElement("nav"), label = document.createElement("p");
    toc.className = "toc"; toc.setAttribute("aria-label", "On this page");
    label.textContent = "On this page"; toc.appendChild(label);
    heads.forEach(function (h, i) {
      if (!h.id) h.id = "s" + (i + 1);
      var a = document.createElement("a"); a.href = "#" + h.id; a.textContent = h.textContent; toc.appendChild(a);
    });
    doc.parentNode.appendChild(toc);
  }

  // Footer year
  var y = document.getElementById("year"); if (y) y.textContent = new Date().getFullYear();
})();
