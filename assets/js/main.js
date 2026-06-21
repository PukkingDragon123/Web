/* =================================================================
   HOBBYSMITH SALAYA · GUNDAMSMITH — interactions
   ================================================================= */
(function () {
  "use strict";
  var prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var $  = function (s, c) { return (c || document).querySelector(s); };
  function all(s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); }

  /* ---------------- INTRO FLOURISH ---------------- */
  (function intro() {
    var el = $("#intro");
    if (!el) return;
    if (prefersReduced) { el.parentNode && el.parentNode.removeChild(el); return; }
    function close() { el.classList.add("is-done"); setTimeout(function () { el && el.parentNode && el.parentNode.removeChild(el); }, 700); }
    window.addEventListener("load", function () { setTimeout(close, 1500); });
    setTimeout(close, 2600); // safety
  })();

  /* ---------------- LANGUAGE TOGGLE ---------------- */
  (function lang() {
    var nodes = all("[data-th]");
    var btns = all("[data-setlang]");
    function set(l) {
      document.documentElement.lang = l;
      document.documentElement.setAttribute("data-lang", l);
      nodes.forEach(function (n) {
        var v = n.getAttribute("data-" + l);
        if (v != null) n.innerHTML = v;
      });
      btns.forEach(function (b) {
        var on = b.getAttribute("data-setlang") === l;
        b.classList.toggle("is-active", on);
        b.setAttribute("aria-pressed", on ? "true" : "false");
      });
      try { localStorage.setItem("hs_lang", l); } catch (e) {}
    }
    btns.forEach(function (b) {
      b.addEventListener("click", function () { set(b.getAttribute("data-setlang")); });
    });
    var saved = "th";
    try { saved = localStorage.getItem("hs_lang") || "th"; } catch (e) {}
    set(saved);
  })();

  /* ---------------- NAV: sticky + burger + scrollspy ---------------- */
  (function nav() {
    var bar = $("#nav");
    var burger = $("#burger");
    var links = $(".nav__links");
    function onScroll() { bar.classList.toggle("is-stuck", window.scrollY > 24); }
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });

    if (burger) {
      burger.addEventListener("click", function () {
        var open = links.classList.toggle("is-open");
        burger.setAttribute("aria-expanded", open ? "true" : "false");
        burger.setAttribute("aria-label", open ? "ปิดเมนู" : "เปิดเมนู");
      });
      all("a", links).forEach(function (a) {
        a.addEventListener("click", function () {
          links.classList.remove("is-open");
          burger.setAttribute("aria-expanded", "false");
        });
      });
    }

    // scrollspy
    var ids = ["about", "shop", "service", "reviews", "visit"];
    var navlinks = {};
    all(".nav__links a").forEach(function (a) {
      var id = a.getAttribute("href").replace("#", "");
      navlinks[id] = a;
    });
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) {
          ids.forEach(function (id) { navlinks[id] && navlinks[id].classList.remove("is-current"); });
          navlinks[e.target.id] && navlinks[e.target.id].classList.add("is-current");
        }
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    ids.forEach(function (id) { var s = document.getElementById(id); if (s) spy.observe(s); });
  })();

  /* ---------------- SCROLL REVEAL ---------------- */
  (function reveal() {
    var items = all(".reveal");
    if (prefersReduced || !("IntersectionObserver" in window)) {
      items.forEach(function (i) { i.classList.add("is-in"); });
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e, i) {
        if (e.isIntersecting) {
          var el = e.target;
          setTimeout(function () { el.classList.add("is-in"); }, (el.dataset.delay ? +el.dataset.delay : 0));
          io.unobserve(el);
        }
      });
    }, { threshold: 0.14, rootMargin: "0px 0px -8% 0px" });
    // stagger siblings in a grid
    all(".cards .reveal, .svc .reveal").forEach(function (el, i) { el.dataset.delay = (i % 3) * 90; });
    items.forEach(function (i) { io.observe(i); });
  })();

  /* ---------------- STATUS BADGE (open/closed) ---------------- */
  (function status() {
    var OPEN = 10, CLOSE = 19; // daily 10:00–19:00, shop-local (Asia/Bangkok)
    var badges = all("#statusBadge, #statusInline");
    function bangkokHour() {
      try {
        var parts = new Intl.DateTimeFormat("en-GB", {
          timeZone: "Asia/Bangkok", hour: "2-digit", minute: "2-digit", hour12: false
        }).formatToParts(new Date());
        var hh = 0, mm = 0;
        parts.forEach(function (p) { if (p.type === "hour") hh = +p.value; if (p.type === "minute") mm = +p.value; });
        if (hh === 24) hh = 0;
        return hh + mm / 60;
      } catch (e) {
        var n = new Date(); return n.getHours() + n.getMinutes() / 60;
      }
    }
    function update() {
      var h = bangkokHour();
      var open = h >= OPEN && h < CLOSE;
      badges.forEach(function (b) {
        b.classList.toggle("is-closed", !open);
        var txt = b.querySelector("[data-th]");
        if (!txt) return;
        if (open) {
          txt.setAttribute("data-th", "เปิดอยู่ · ปิด 19:00");
          txt.setAttribute("data-en", "Open now · Closes 19:00");
        } else {
          txt.setAttribute("data-th", "ปิดแล้ว · เปิด 10:00");
          txt.setAttribute("data-en", "Closed · Opens 10:00");
        }
        var l = document.documentElement.lang || "th";
        txt.innerHTML = txt.getAttribute("data-" + l);
      });
    }
    update();
    setInterval(update, 60000);
  })();

  /* ---------------- YEAR ---------------- */
  (function year() { var y = $("#year"); if (y) y.textContent = new Date().getFullYear(); })();

  /* ---------------- PRODUCT CARDS: 3D tilt + glow + reticle ---------------- */
  (function tilt() {
    if (prefersReduced) return;
    var reticle = $("#reticle");
    var cards = all(".card.tilt");
    var fine = window.matchMedia("(pointer:fine)").matches;
    if (!fine) return;

    cards.forEach(function (card) {
      var art = card.querySelector(".card__art");
      card.addEventListener("mousemove", function (e) {
        var r = card.getBoundingClientRect();
        var px = (e.clientX - r.left) / r.width;
        var py = (e.clientY - r.top) / r.height;
        var rx = (py - 0.5) * -9;
        var ry = (px - 0.5) * 12;
        card.style.transform = "perspective(820px) rotateX(" + rx + "deg) rotateY(" + ry + "deg) translateY(-6px)";
        if (art) {
          art.style.setProperty("--mx", (px * 100) + "%");
          art.style.setProperty("--my", (py * 100) + "%");
        }
        if (reticle) {
          reticle.classList.add("is-on");
          reticle.style.transform = "translate(" + e.clientX + "px," + e.clientY + "px)";
        }
      });
      card.addEventListener("mouseleave", function () {
        card.style.transform = "";
        if (reticle) reticle.classList.remove("is-on");
      });
    });
  })();

  /* ---------------- REVIEWS CAROUSEL ---------------- */
  (function carousel() {
    var track = $("#carouselTrack");
    if (!track) return;
    var slides = all(".quote", track);
    var dotsWrap = $("#carouselDots");
    var prev = $("#prevBtn"), next = $("#nextBtn");
    var i = 0, timer = null;

    slides.forEach(function (_, n) {
      var d = document.createElement("button");
      d.type = "button";
      d.setAttribute("role", "tab");
      d.setAttribute("aria-label", "รีวิวที่ " + (n + 1));
      d.addEventListener("click", function () { go(n, true); });
      dotsWrap.appendChild(d);
    });
    var dots = all("button", dotsWrap);

    function go(n, user) {
      i = (n + slides.length) % slides.length;
      track.style.transform = "translateX(" + (-i * 100) + "%)";
      dots.forEach(function (d, k) { d.classList.toggle("is-active", k === i); });
      if (user) restart();
    }
    function restart() {
      if (prefersReduced) return;
      clearInterval(timer);
      timer = setInterval(function () { go(i + 1); }, 6000);
    }
    prev && prev.addEventListener("click", function () { go(i - 1, true); });
    next && next.addEventListener("click", function () { go(i + 1, true); });

    // swipe
    var sx = 0;
    track.addEventListener("touchstart", function (e) { sx = e.touches[0].clientX; }, { passive: true });
    track.addEventListener("touchend", function (e) {
      var dx = e.changedTouches[0].clientX - sx;
      if (Math.abs(dx) > 45) go(i + (dx < 0 ? 1 : -1), true);
    }, { passive: true });

    go(0);
    restart();
  })();

  /* ---------------- HERO CANVAS: cinematic mecha hangar loop ---------------- */
  (function hero() {
    var canvas = $("#heroCanvas");
    if (!canvas || prefersReduced) return;
    var ctx = canvas.getContext("2d");
    if (!ctx) return;

    var DPR = Math.min(window.devicePixelRatio || 1, 2);
    var W = 0, H = 0, t = 0, raf = null, running = false;
    var stars = [], embers = [];
    var mouse = { x: 0, y: 0, tx: 0, ty: 0 };
    var scrollY = 0;

    function resize() {
      W = canvas.clientWidth; H = canvas.clientHeight;
      canvas.width = Math.round(W * DPR);
      canvas.height = Math.round(H * DPR);
      ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
      buildStars();
    }
    function buildStars() {
      stars = [];
      var n = Math.round((W * H) / 5200);
      for (var i = 0; i < n; i++) {
        var layer = Math.random();
        stars.push({
          x: Math.random() * W,
          y: Math.random() * H,
          z: 0.35 + layer * 1.4,           // parallax depth
          r: 0.4 + layer * 1.4,
          tw: Math.random() * Math.PI * 2,  // twinkle phase
          hue: Math.random() < 0.12 ? "o" : "b"
        });
      }
      embers = [];
      for (var j = 0; j < 26; j++) embers.push(newEmber(true));
    }
    function newEmber(init) {
      return {
        x: W * (0.34 + Math.random() * 0.34),
        y: init ? Math.random() * H : H + 10,
        vy: 0.25 + Math.random() * 0.7,
        vx: (Math.random() - 0.5) * 0.25,
        r: 0.6 + Math.random() * 1.8,
        life: Math.random()
      };
    }

    /* --- draw a stylized mobile-suit head + shoulders silhouette --- */
    function poly(pts, cx, cy, s) {
      ctx.beginPath();
      for (var i = 0; i < pts.length; i++) {
        var x = cx + pts[i][0] * s, y = cy + pts[i][1] * s;
        if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.closePath();
    }
    function drawMecha(cx, cy, s, pulse) {
      // reactor / backlight glow
      var g = ctx.createRadialGradient(cx, cy + s * 0.15, s * 0.1, cx, cy + s * 0.15, s * 1.9);
      g.addColorStop(0, "rgba(61,165,255," + (0.20 + pulse * 0.10) + ")");
      g.addColorStop(0.5, "rgba(61,165,255,0.05)");
      g.addColorStop(1, "rgba(7,11,22,0)");
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(cx, cy + s * 0.15, s * 1.9, 0, Math.PI * 2); ctx.fill();

      // shoulders / chest hint
      var body = ctx.createLinearGradient(0, cy, 0, cy + s * 1.6);
      body.addColorStop(0, "#0d1627");
      body.addColorStop(1, "#070b14");
      ctx.fillStyle = body;
      poly([[-1.35, 1.6], [-1.15, 0.75], [-0.55, 0.55], [0.55, 0.55], [1.15, 0.75], [1.35, 1.6]], cx, cy, s);
      ctx.fill();
      // chest reactor
      ctx.save();
      ctx.shadowColor = "rgba(255,106,26,0.9)"; ctx.shadowBlur = 26 + pulse * 18;
      ctx.fillStyle = "rgba(255,140,60," + (0.7 + pulse * 0.3) + ")";
      poly([[-0.12, 0.78], [0.12, 0.78], [0.07, 1.02], [-0.07, 1.02]], cx, cy, s);
      ctx.fill();
      ctx.restore();

      // helmet base
      var hg = ctx.createLinearGradient(0, cy - s * 0.65, 0, cy + s * 0.6);
      hg.addColorStop(0, "#16243d");
      hg.addColorStop(1, "#0a1322");
      ctx.fillStyle = hg;
      ctx.strokeStyle = "rgba(61,165,255,0.5)";
      ctx.lineWidth = Math.max(1, s * 0.012);
      poly([
        [-0.34, -0.55], [-0.16, -0.62], [0.16, -0.62], [0.34, -0.55],
        [0.42, -0.30], [0.40, -0.05], [0.30, 0.18], [0.22, 0.40],
        [0.10, 0.55], [-0.10, 0.55], [-0.22, 0.40], [-0.30, 0.18],
        [-0.40, -0.05], [-0.42, -0.30]
      ], cx, cy, s);
      ctx.fill(); ctx.stroke();

      // ear / camera pods
      ctx.fillStyle = "#0c1626";
      poly([[-0.50, -0.16], [-0.40, -0.16], [-0.40, 0.10], [-0.50, 0.06]], cx, cy, s); ctx.fill();
      poly([[0.50, -0.16], [0.40, -0.16], [0.40, 0.10], [0.50, 0.06]], cx, cy, s); ctx.fill();
      ctx.fillStyle = "rgba(255,106,26,0.85)";
      poly([[-0.485, -0.10], [-0.43, -0.10], [-0.43, -0.02], [-0.485, -0.02]], cx, cy, s); ctx.fill();
      poly([[0.485, -0.10], [0.43, -0.10], [0.43, -0.02], [0.485, -0.02]], cx, cy, s); ctx.fill();

      // visor recess
      ctx.fillStyle = "#05080f";
      poly([[-0.30, -0.20], [0.30, -0.20], [0.26, 0.04], [-0.26, 0.04]], cx, cy, s); ctx.fill();

      // glowing eyes
      ctx.save();
      ctx.shadowColor = "rgba(80,200,255,1)"; ctx.shadowBlur = 16 + pulse * 14;
      ctx.fillStyle = "rgba(150,230,255,0.95)";
      poly([[-0.22, -0.13], [-0.07, -0.13], [-0.10, -0.03], [-0.22, -0.03]], cx, cy, s); ctx.fill();
      poly([[0.22, -0.13], [0.07, -0.13], [0.10, -0.03], [0.22, -0.03]], cx, cy, s); ctx.fill();
      ctx.restore();

      // mouth vents
      ctx.fillStyle = "rgba(61,165,255,0.35)";
      for (var m = -2; m <= 2; m++) {
        poly([[m * 0.045 - 0.012, 0.26], [m * 0.045 + 0.012, 0.26], [m * 0.045 + 0.012, 0.40], [m * 0.045 - 0.012, 0.40]], cx, cy, s);
        ctx.fill();
      }

      // forehead crest
      ctx.fillStyle = "rgba(255,106,26,0.9)";
      poly([[-0.06, -0.55], [0.06, -0.55], [0.04, -0.40], [-0.04, -0.40]], cx, cy, s); ctx.fill();

      // V-fin antenna
      ctx.save();
      ctx.lineJoin = "round";
      ctx.fillStyle = "#dfe9f7";
      // left blade
      poly([[-0.05, -0.52], [-0.55, -0.96], [-0.46, -0.86], [-0.03, -0.46]], cx, cy, s); ctx.fill();
      // right blade
      poly([[0.05, -0.52], [0.55, -0.96], [0.46, -0.86], [0.03, -0.46]], cx, cy, s); ctx.fill();
      // center antenna + orange tip
      ctx.fillStyle = "#aeb9c9";
      poly([[-0.02, -0.55], [0.02, -0.55], [0.012, -0.92], [-0.012, -0.92]], cx, cy, s); ctx.fill();
      ctx.shadowColor = "rgba(255,106,26,1)"; ctx.shadowBlur = 12 + pulse * 12;
      ctx.fillStyle = "#ff8c3c";
      poly([[-0.03, -0.92], [0.03, -0.92], [0, -1.0]], cx, cy, s); ctx.fill();
      ctx.restore();
    }

    function frame() {
      if (!running) return;
      t += 0.016;
      var pulse = (Math.sin(t * 1.6) + 1) / 2;
      ctx.clearRect(0, 0, W, H);

      // parallax offsets (mouse + scroll)
      mouse.x += (mouse.tx - mouse.x) * 0.05;
      mouse.y += (mouse.ty - mouse.y) * 0.05;
      var ox = mouse.x, oy = mouse.y - scrollY * 0.15;

      // nebula drift
      var neb = ctx.createRadialGradient(W * 0.72 + ox * 0.4, H * 0.35 + oy * 0.4, 10, W * 0.72, H * 0.35, Math.max(W, H) * 0.8);
      neb.addColorStop(0, "rgba(20,40,80,0.5)");
      neb.addColorStop(1, "rgba(7,11,22,0)");
      ctx.fillStyle = neb; ctx.fillRect(0, 0, W, H);

      // stars
      for (var i = 0; i < stars.length; i++) {
        var st = stars[i];
        var sxp = st.x + ox * st.z * 0.6;
        var syp = st.y + oy * st.z * 0.6;
        var tw = 0.5 + 0.5 * Math.sin(t * 2 + st.tw);
        ctx.globalAlpha = 0.25 + tw * 0.7;
        ctx.fillStyle = st.hue === "o" ? "#ffb27a" : "#bfe0ff";
        ctx.beginPath(); ctx.arc(sxp, syp, st.r, 0, Math.PI * 2); ctx.fill();
      }
      ctx.globalAlpha = 1;

      // mecha (centered-right, reacts subtly to parallax)
      var cx = W * (W < 640 ? 0.5 : 0.68) + ox * 0.3;
      var cy = H * 0.52 + oy * 0.3;
      var s = Math.min(W, H) * (W < 640 ? 0.30 : 0.34);
      drawMecha(cx, cy, s, pulse);

      // thruster embers rising near the suit
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      for (var e = 0; e < embers.length; e++) {
        var em = embers[e];
        em.y -= em.vy; em.x += em.vx; em.life += 0.01;
        if (em.y < H * 0.2 || em.life > 1) { embers[e] = newEmber(false); continue; }
        var a = Math.max(0, 1 - em.life);
        ctx.fillStyle = "rgba(255," + Math.round(140 + 80 * a) + ",60," + (a * 0.7) + ")";
        ctx.beginPath(); ctx.arc(em.x + ox * 0.3, em.y, em.r, 0, Math.PI * 2); ctx.fill();
      }
      ctx.restore();

      // sweeping HUD scanline
      var scan = ((t * 60) % (H + 200)) - 100;
      var lg = ctx.createLinearGradient(0, scan - 60, 0, scan + 60);
      lg.addColorStop(0, "rgba(61,165,255,0)");
      lg.addColorStop(0.5, "rgba(61,165,255,0.06)");
      lg.addColorStop(1, "rgba(61,165,255,0)");
      ctx.fillStyle = lg; ctx.fillRect(0, scan - 60, W, 120);

      // vignette
      var vg = ctx.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.35, W / 2, H / 2, Math.max(W, H) * 0.75);
      vg.addColorStop(0, "rgba(7,11,22,0)");
      vg.addColorStop(1, "rgba(7,11,22,0.55)");
      ctx.fillStyle = vg; ctx.fillRect(0, 0, W, H);

      raf = requestAnimationFrame(frame);
    }

    function start() { if (running) return; running = true; canvas.classList.add("is-live"); raf = requestAnimationFrame(frame); }
    function stop() { running = false; if (raf) cancelAnimationFrame(raf); }

    window.addEventListener("resize", resize);
    window.addEventListener("scroll", function () { scrollY = window.scrollY; }, { passive: true });
    window.addEventListener("mousemove", function (e) {
      mouse.tx = (e.clientX / window.innerWidth - 0.5) * 40;
      mouse.ty = (e.clientY / window.innerHeight - 0.5) * 40;
    });
    document.addEventListener("visibilitychange", function () { document.hidden ? stop() : start(); });

    // only run while hero is in view
    var io = new IntersectionObserver(function (en) {
      en.forEach(function (x) { x.isIntersecting ? start() : stop(); });
    }, { threshold: 0.05 });

    resize();
    io.observe(canvas);
  })();
})();
