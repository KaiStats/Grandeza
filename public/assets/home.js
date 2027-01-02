/* Homepage only: Maya's footage, the night scroll, and the tour.
   Each clip is one H.264 file: color on top, her outline underneath. WebGL puts the two
   together, so she can stand in front of the page's own type in every browser. */
(function () {
  "use strict";
  var V = "?v=20270101", DIR = "/assets/maya/";
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var room = $(".room"), pin = $(".pin"), top = $(".top"), body = document.body;
  var live = document.documentElement.classList.contains("live");

  /* ── works with or without the footage ── */
  $(".ask").addEventListener("submit", function (e) {
    e.preventDefault();
    var input = this.elements.q, go = $(".ask-go");
    go.setAttribute("data-maya-open", input.value.trim());
    input.value = "";
    go.click();
  });
  function bar() {
    top.classList.toggle("solid", scrollY > room.offsetHeight - 80);
    body.classList.toggle("at-door", scrollY < innerHeight * 0.5);
  }
  addEventListener("scroll", bar, { passive: true });
  bar();
  if (!live) return;

  /* ── footage ── */
  var VERT = "attribute vec2 p;varying vec2 t;void main(){t=vec2(p.x*.5+.5,.5-p.y*.5);gl_Position=vec4(p,0.,1.);}";
  var FRAG = [
    "precision mediump float;varying vec2 t;uniform sampler2D f;uniform float night,cut,side;",
    "void main(){",
    " vec3 c=texture2D(f,vec2(t.x,clamp(t.y,.002,.998)*.5)).rgb;",
    " float o=texture2D(f,vec2(t.x,.5+clamp(t.y,.002,.998)*.5)).r;",
    " float m=smoothstep(.12+.4*night,.88+.1*night,o);",       // tighter at night, so no daylight clings to her edge
    " vec2 q=vec2((t.x-.5)*side,t.y);",                       // same place in the room at either crop
    " if(cut>.5){",
    "  vec3 lit=(c*vec3(.84,.80,.80)+c*c*vec3(.10,.05,.0))*mix(.35,1.,smoothstep(.7,1.,o));",   // she stays lit at her post
    "  gl_FragColor=vec4(mix(c,lit,night),1.)*m;",
    " }else{",
    "  vec3 dark=pow(c,vec3(1.5))*vec3(.09,.16,.30);",
    "  float lamp=exp(-(pow(q.x*2.6,2.)+pow((q.y-.42)*1.9,2.)));",
    "  float desk=exp(-(pow((q.x-.36)*3.6,2.)+pow((q.y-.56)*4.2,2.)));",
    "  vec3 warm=c*vec3(1.,.66,.36)*(lamp*.34+desk*.42);",
    "  gl_FragColor=vec4(mix(c,dark+warm,night),1.);",
    " }}"
  ].join("\n");

  function Layer(canvas, cut, w, h) {
    canvas.width = w; canvas.height = h;
    var gl = canvas.getContext("webgl", { premultipliedAlpha: true, alpha: true, antialias: false });
    if (!gl) return null;
    var prog = gl.createProgram();
    [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG]].forEach(function (s) {
      var sh = gl.createShader(s[0]); gl.shaderSource(sh, s[1]); gl.compileShader(sh); gl.attachShader(prog, sh);
    });
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return null;
    gl.useProgram(prog);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    var loc = gl.getAttribLocation(prog, "p");
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]
      .forEach(function (p) { gl.texParameteri(gl.TEXTURE_2D, p[0], p[1]); });
    gl.uniform1f(gl.getUniformLocation(prog, "cut"), cut ? 1 : 0);
    gl.uniform1f(gl.getUniformLocation(prog, "side"), w / 1280);
    var uNight = gl.getUniformLocation(prog, "night");
    gl.viewport(0, 0, w, h);
    return function (video, night, fresh) {
      if (fresh) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, video);
      gl.uniform1f(uNight, night);
      gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };
  }

  // Whole files, because iPhones refuse media from a server without range requests.
  function load(name) { return fetch(DIR + name + V).then(function (r) { if (!r.ok) throw new Error(name); return r.blob(); }); }
  function reel(name, el) {
    var v = el || document.createElement("video");
    v.muted = true; v.playsInline = true; v.setAttribute("playsinline", ""); v.setAttribute("muted", "");
    if (!el) { v.className = "reel"; v.tabIndex = -1; v.setAttribute("aria-hidden", "true"); body.appendChild(v); }
    v.ready = null;
    v.fill = function () {
      return v.ready || (v.ready = load(name).then(function (b) {
        return new Promise(function (ok, no) { v.onloadeddata = ok; v.onerror = no; v.src = URL.createObjectURL(b); v.load(); });
      }));
    };
    return v;
  }

  var small = matchMedia("(max-aspect-ratio:7/10)").matches ? "-s" : "";
  var films = {
    walk: { el: pin, v: reel("walk" + small + ".mp4"), idle: reel("idle" + small + ".mp4"), line: "Hi, I’m Maya, your AI front desk.", w: small ? 768 : 1280, cv: pin.querySelectorAll("canvas") },
    desk: { el: $(".desk"), v: reel("desk.mp4", $(".desk video")), line: "I book the job into your calendar, only when you’re really free." },
    decide: { el: $(".decide .who-stand"), line: "You stay in charge. I only quote prices you’ve approved, and invoices and refunds wait for your yes.", v: reel("decide.mp4"), w: 640 },
    hire: { el: $(".price .who-stand"), line: "I’m Maya. Let’s put me to work for you.", v: reel("hire.mp4"), w: 480 }
  };
  films.walk.idle.loop = true;

  Object.keys(films).forEach(function (k) {
    var f = films[k];
    f.cur = f.v; f.seen = false; f.played = false; f.last = -1; f.lastNight = -1;
    if (k === "desk") return;
    var cv = f.cv || f.el.querySelectorAll("canvas");
    f.layers = [].map.call(cv, function (c, i) { return Layer(c, cv.length === 1 || i === 1, f.w, 720); });
    f.cvs = cv;
  });

  var held = false, night = 0;       // held: the visitor paused her
  function frame() {
    requestAnimationFrame(frame);
    Object.keys(films).forEach(function (k) {
      var f = films[k], v = f.cur;
      if (!f.layers || !f.seen || v.readyState < 2) return;
      var n = k === "walk" ? night : 0, fresh = v.currentTime !== f.last || v !== f.lastV;
      if (!fresh && Math.abs(n - f.lastNight) < 0.002) return;
      f.last = v.currentTime; f.lastV = v; f.lastNight = n;
      f.layers.forEach(function (draw) { if (draw) draw(v, n, fresh); });
      if (!f.shown) { f.shown = true; f.el.classList.add("on"); [].forEach.call(f.cvs, function (c) { c.classList.add("on"); }); }
    });
  }
  requestAnimationFrame(frame);

  films.walk.v.addEventListener("ended", function () {
    var f = films.walk;
    f.idle.fill().then(function () { f.idle.currentTime = 0; return held ? null : f.idle.play(); }).then(function () { f.cur = f.idle; }).catch(function () {});
  });
  films.desk.v.addEventListener("timeupdate", function () { if (this.currentTime > 1.1) $(".slot").classList.add("in"); });

  /* ── sound: one audio context, opened by the click that asked for it ── */
  var ac = null, src = null, tapes = {};
  function tape(k) {
    return tapes[k] || (tapes[k] = load(k + ".m4a").then(function (b) { return b.arrayBuffer(); })
      .then(function (a) { return new Promise(function (ok, no) { ac.decodeAudioData(a, ok, no); }); }).catch(function () { return null; }));
  }
  function hush() { if (src) { try { src.stop(); } catch (e) {} src = null; } }
  function openSound() { var A = window.AudioContext || window.webkitAudioContext; if (!ac && A) ac = new A(); if (ac) ac.resume(); }

  function play(k, loud) {
    var f = films[k], v = f.v;
    hush(); f.played = true; f.cur = v;
    if (k === "walk") f.idle.pause();
    return Promise.all([v.fill(), loud && ac ? tape(k) : null]).then(function (r) {
      v.pause(); v.currentTime = 0;
      return v.play().then(function () {
        if (!r[1]) return;
        src = ac.createBufferSource(); src.buffer = r[1]; src.connect(ac.destination);
        src.start(0, v.currentTime);
      });
    });
  }

  function of(el) { return Object.keys(films).map(function (k) { return films[k]; }).filter(function (f) { return f.el === el; })[0]; }
  var near = new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) { of(e.target).v.fill().catch(function () {}); near.unobserve(e.target); } });
  }, { rootMargin: "120% 0px" });
  var inView = new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      var f = of(e.target), k = Object.keys(films).filter(function (n) { return films[n] === f; })[0];
      f.seen = e.isIntersecting;
      if (f.seen && !f.played && !touring && e.intersectionRatio >= 0.35) play(k, false).catch(function () {});
      if (k === "walk" && f.cur === f.idle) { if (f.seen && !held) f.idle.play().catch(function () {}); else f.idle.pause(); }
    });
  }, { threshold: [0, 0.35] });
  var touring = false;
  Object.keys(films).forEach(function (k) { near.observe(films[k].el); inView.observe(films[k].el); });

  [].forEach.call(document.querySelectorAll("[data-hear]"), function (b) {
    b.addEventListener("click", function () { openSound(); play(b.getAttribute("data-hear"), true).catch(function () {}); });
  });
  $(".still").addEventListener("click", function () {
    held = !held;
    $("span", this).textContent = held ? "Play Maya" : "Pause Maya";
    $("path", this).setAttribute("d", held ? "M7 4l13 8-13 8z" : "M7 5v14M17 5v14");
    var v = films.walk.cur;
    if (held) { hush(); v.pause(); } else v.play().catch(function () {});
  });

  /* ── the night ── */
  var HOURS = ["", "", "9:12 pm", "10:40 pm", "11:47 pm", "6:30 am"], STOPS = [0, 0.4, 1.15, 2, 2.85, 3.7];
  var clock = $(".clock"), step = -1;
  function ease(a, b, x) { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); }
  function hours() {
    var s = Math.max(0, scrollY - room.offsetTop) / innerHeight, i = 0;
    while (i < 5 && s >= STOPS[i + 1]) i++;
    night = ease(0.15, 0.95, s) * (1 - 0.72 * ease(3.55, 4.3, s));   // 6:30 am: the light comes back
    if (i === step) return;
    step = i; room.setAttribute("data-step", i);
    if (HOURS[i]) { var h = HOURS[i].split(" "); clock.innerHTML = h[0] + "<small>" + h[1] + "</small>"; }
  }
  addEventListener("scroll", hours, { passive: true });
  addEventListener("resize", hours);
  hours();

  /* ── the tour ── */
  var TOUR = [
    { film: "walk", to: room },
    { say: "Watch one night go by. Your doors are closed, and she’s still answering.", ride: 9000 },
    { film: "desk", to: films.desk.el },
    { film: "decide", to: $(".decide") },
    { film: "hire", to: films.hire.el }
  ];
  var panel = $(".tour"), say = $("p", panel), run = 0, at = 0, paused = false, timer = 0, back = null;
  function glide(y, ms, token) {
    return new Promise(function (ok) {
      var from = scrollY, t = 0, last = performance.now();
      (function tick(now) {
        if (token !== run) return;
        if (!paused) t += Math.min(50, now - last);
        last = now;
        var x = Math.min(1, t / ms), e = ms > 3000 ? x : 1 - Math.pow(1 - x, 4);
        scrollTo({ top: from + (y - from) * e, behavior: "instant" });
        if (x < 1) requestAnimationFrame(tick); else ok();
      })(last);
    });
  }
  function rest(el) {                // where to stop so she and her words are both in view
    var r = el.getBoundingClientRect(), y = r.top + scrollY, spare = innerHeight - r.height;
    if (el === room) return 0;
    if (el === films.hire.el) return y - 80;
    if (el.classList.contains("decide")) return y - spare;
    return spare > 0 ? y - spare / 2 : y - (innerWidth > innerHeight ? 0 : 60);
  }
  function go(i) {
    var token = ++run, s = TOUR[i];
    clearTimeout(timer); hush(); at = i;
    Object.keys(films).forEach(function (k) { films[k].v.onended = null; });
    if (!s) return end();
    setPaused(false);
    if (s.ride) {
      say.textContent = s.say;
      return glide(room.offsetHeight - innerHeight, s.ride, token).then(function () { if (token === run) go(i + 1); });
    }
    var f = films[s.film];
    f.v.fill().catch(function () {});
    say.textContent = f.line;
    glide(rest(s.to), scrollY < 10 && i === 0 ? 1 : 1300, token).then(function () {
      if (token !== run) return;
      f.v.onended = function () { timer = setTimeout(function () { if (token === run) go(i + 1); }, 700); };
      play(s.film, true).catch(function () { timer = setTimeout(function () { if (token === run) go(i + 1); }, 4500); });
    });
  }
  function setPaused(p) {
    paused = p; $("[data-t=pause]", panel).textContent = p ? "Play" : "Pause";
    if (ac) p ? ac.suspend() : ac.resume();
  }
  function end() {
    run++; clearTimeout(timer); hush(); touring = false; paused = false;
    if (ac) ac.resume();
    panel.hidden = true; body.classList.remove("touring");
    if (back) back.focus({ preventScroll: true });
  }
  $(".tourbtn").addEventListener("click", function () {
    openSound(); back = this; touring = true; panel.hidden = false; body.classList.add("touring");
    if (ac) ["walk", "desk", "decide", "hire"].forEach(tape);
    $("[data-t=pause]", panel).focus({ preventScroll: true });
    go(0);
  });
  panel.addEventListener("click", function (e) {
    var t = e.target.getAttribute("data-t");
    if (t === "next") go(at + 1);
    if (t === "end") end();
    if (t === "pause") {
      setPaused(!paused);
      var s = TOUR[at], v = s.film && films[s.film].v;
      if (v && !v.ended) { if (paused) v.pause(); else v.play().catch(function () {}); }
    }
  });
  document.addEventListener("keydown", function (e) { if (touring && e.key === "Escape") end(); });
  // Scrolling by hand means the visitor wants the wheel back.
  ["wheel", "touchmove"].forEach(function (n) { addEventListener(n, function () { if (touring) end(); }, { passive: true }); });
  document.addEventListener("visibilitychange", function () { if (document.hidden && touring && !paused) $("[data-t=pause]", panel).click(); });
})();
