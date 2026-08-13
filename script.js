/* =========================================================
   Ashbal Shaikh — portfolio behaviour
   Vanilla JS, no dependencies.
   ========================================================= */
(function () {
  'use strict';

  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- footer year ---------- */
  var yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  /* ---------- mobile nav ---------- */
  var toggle = document.querySelector('.nav-toggle');
  var links = document.getElementById('nav-links');

  if (toggle && links) {
    toggle.addEventListener('click', function () {
      var open = links.classList.toggle('open');
      toggle.setAttribute('aria-expanded', String(open));
      toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    });

    links.addEventListener('click', function (e) {
      if (e.target.tagName === 'A') {
        links.classList.remove('open');
        toggle.setAttribute('aria-expanded', 'false');
      }
    });
  }

  /* ---------- nav rule on scroll + active section ---------- */
  var navWrap = document.querySelector('.nav-wrap');
  var sections = Array.prototype.slice.call(document.querySelectorAll('main section[id]'));
  var navAnchors = Array.prototype.slice.call(document.querySelectorAll('.nav-links a'));

  function onScroll() {
    if (navWrap) navWrap.classList.toggle('scrolled', window.scrollY > 8);

    var pos = window.scrollY + 120;
    var current = '';
    for (var i = 0; i < sections.length; i++) {
      if (sections[i].offsetTop <= pos) current = sections[i].id;
    }
    navAnchors.forEach(function (a) {
      a.classList.toggle('active', a.getAttribute('href') === '#' + current);
    });
  }

  var ticking = false;
  window.addEventListener('scroll', function () {
    if (ticking) return;
    ticking = true;
    window.requestAnimationFrame(function () { onScroll(); ticking = false; });
  }, { passive: true });
  onScroll();

  /* ---------- rotating role headline ---------- */
  // The first role is already in the HTML as static text, so a JS failure
  // still shows a correct, complete role rather than a blank line.
  var roleTextEl = document.getElementById('role-text');
  var ROLES = ['Cybersecurity Student', 'Digital Forensics Enthusiast', 'SIEM Engineer', 'CTF Player', 'Threat Intelligence Analyst', 'AI Trainer and Data Labeler', 'Detection Engineer'];

  if (roleTextEl && !reduceMotion) {
    var roleIdx = 0;
    var charIdx = ROLES[0].length;
    var mode = 'pause'; // pause -> deleting -> typing -> pause ...
    var pauseTicks = 0;

    function roleTick() {
      var current = ROLES[roleIdx];

      if (mode === 'pause') {
        pauseTicks++;
        if (pauseTicks > 55) { mode = 'deleting'; pauseTicks = 0; }
      } else if (mode === 'deleting') {
        charIdx = Math.max(0, charIdx - 1);
        roleTextEl.textContent = current.slice(0, charIdx);
        if (charIdx === 0) {
          roleIdx = (roleIdx + 1) % ROLES.length;
          mode = 'typing';
        }
      } else if (mode === 'typing') {
        var next = ROLES[roleIdx];
        charIdx = Math.min(next.length, charIdx + 1);
        roleTextEl.textContent = next.slice(0, charIdx);
        if (charIdx === next.length) { mode = 'pause'; pauseTicks = 0; }
      }
    }

    setInterval(roleTick, 55);
  }

  /* ---------- scroll reveals ---------- */
  var revealEls = document.querySelectorAll('.reveal');

  if (reduceMotion || !('IntersectionObserver' in window)) {
    revealEls.forEach(function (el) { el.classList.add('visible'); });
  } else {
    var revealObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry, i) {
        if (!entry.isIntersecting) return;
        var el = entry.target;
        setTimeout(function () { el.classList.add('visible'); }, i * 55);
        revealObserver.unobserve(el);
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -60px 0px' });

    revealEls.forEach(function (el) { revealObserver.observe(el); });
  }

  /* ---------- stat counters ---------- */
  // The real values are already in the HTML so they survive a JS failure.
  // JS only resets to 0 and counts up when it's actually running.
  function runCounter(el) {
    var to = parseInt(el.dataset.to, 10) || 0;

    if (reduceMotion) {
      el.textContent = to.toLocaleString();
      return;
    }

    var start = performance.now();
    var dur = 900;

    function frame(now) {
      var p = Math.min((now - start) / dur, 1);
      var eased = 1 - Math.pow(1 - p, 3);
      el.textContent = Math.round(to * eased).toLocaleString();
      if (p < 1) requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }

  document.querySelectorAll('.count').forEach(function (el) { runCounter(el); });

  /* ---------- contact form ---------- */
  var form = document.querySelector('.contact-form');
  var sendBtn = document.getElementById('cf-send');
  var status = document.getElementById('cf-status');
  var EMAIL = 'ashbalshaikh555@gmail.com';

  if (form && sendBtn && status) {
    sendBtn.addEventListener('click', function () {
      var name = document.getElementById('cf-name').value.trim();
      var email = document.getElementById('cf-email').value.trim();
      var msg = document.getElementById('cf-msg').value.trim();

      if (!name || !email || !msg) {
        status.textContent = 'Fill in your name, email and message first.';
        status.className = 'form-status err';
        return;
      }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        status.textContent = 'That email address does not look right.';
        status.className = 'form-status err';
        return;
      }

      var endpoint = form.dataset.endpoint || '';

      // No Formspree endpoint configured yet — fall back to the mail client.
      if (!endpoint || endpoint.indexOf('YOUR_FORM_ID') !== -1) {
        var subject = encodeURIComponent('Portfolio enquiry from ' + name);
        var body = encodeURIComponent(msg + '\n\n— ' + name + ' (' + email + ')');
        window.location.href = 'mailto:' + EMAIL + '?subject=' + subject + '&body=' + body;
        status.textContent = 'Opening your mail app…';
        status.className = 'form-status ok';
        return;
      }

      status.textContent = 'Sending…';
      status.className = 'form-status';
      sendBtn.disabled = true;

      fetch(endpoint, {
        method: 'POST',
        headers: { 'Accept': 'application/json', 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: name, email: email, message: msg })
      })
        .then(function (r) {
          if (!r.ok) throw new Error('send');
          status.textContent = 'Message sent. I\'ll reply from ' + EMAIL + '.';
          status.className = 'form-status ok';
          form.querySelectorAll('input, textarea').forEach(function (el) { el.value = ''; });
        })
        .catch(function () {
          status.textContent = 'Could not send. Email me directly at ' + EMAIL + '.';
          status.className = 'form-status err';
        })
        .then(function () { sendBtn.disabled = false; });
    });
  }
})();

  /* ---------- custom crosshair cursor ---------- */
  (function () {
    // Only run on fine-pointer, non-touch, non-reduced-motion devices
    var canHover = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    var noMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!canHover || noMotion) return;

    var canvas = document.getElementById('cursor-canvas');
    if (!canvas) return;
    var ctx = canvas.getContext('2d');

    var W, H;
    function resize() {
      W = canvas.width  = window.innerWidth;
      H = canvas.height = window.innerHeight;
    }
    resize();
    window.addEventListener('resize', resize, { passive: true });

    var mx = -200, my = -200;   // off-screen until first move
    var tx = -200, ty = -200;   // lagged position for smooth follow
    var angle = 0;
    var pulseT = 0;
    var ripples = [];
    var isClicking = false;

    window.addEventListener('mousemove', function (e) {
      mx = e.clientX;
      my = e.clientY;
    }, { passive: true });

    window.addEventListener('mousedown', function (e) {
      isClicking = true;
      ripples.push({ x: e.clientX, y: e.clientY, r: 0, a: 1 });
    }, { passive: true });

    window.addEventListener('mouseup', function () {
      isClicking = false;
    }, { passive: true });

    // Accent colour — read from CSS variable so it stays in sync
    var ACCENT = '#ff8a3d';
    var ACCENT_DIM = 'rgba(255,138,61,0.22)';
    var ACCENT_MID = 'rgba(255,138,61,0.55)';

    var R_OUTER = 22;   // outer ring radius
    var R_GAP   = 8;    // crosshair gap (distance from centre tick doesn't cross)
    var R_TICK  = 5;    // tick length
    var DOT_R   = 3;    // centre dot radius
    var SPEED   = 0.14; // lag factor (1 = instant, 0 = never)

    function drawCrosshair(x, y) {
      ctx.save();
      ctx.translate(x, y);

      // --- outer rotating ring ---
      ctx.rotate(angle);
      ctx.beginPath();
      ctx.arc(0, 0, R_OUTER, 0, Math.PI * 2);
      ctx.strokeStyle = ACCENT_MID;
      ctx.lineWidth = 1.2;
      ctx.stroke();

      // four notches on the ring
      for (var i = 0; i < 4; i++) {
        var a = (i * Math.PI) / 2;
        var sx = Math.cos(a) * (R_OUTER - 3);
        var sy = Math.sin(a) * (R_OUTER - 3);
        var ex = Math.cos(a) * (R_OUTER + 3);
        var ey = Math.sin(a) * (R_OUTER + 3);
        ctx.beginPath();
        ctx.moveTo(sx, sy);
        ctx.lineTo(ex, ey);
        ctx.strokeStyle = ACCENT;
        ctx.lineWidth = 1.5;
        ctx.stroke();
      }
      ctx.rotate(-angle);

      // --- crosshair tick lines (don't rotate) ---
      ctx.strokeStyle = ACCENT;
      ctx.lineWidth = 1.2;
      // top
      ctx.beginPath(); ctx.moveTo(0, -(R_GAP)); ctx.lineTo(0, -(R_OUTER - 2)); ctx.stroke();
      // bottom
      ctx.beginPath(); ctx.moveTo(0, R_GAP);  ctx.lineTo(0, R_OUTER - 2);  ctx.stroke();
      // left
      ctx.beginPath(); ctx.moveTo(-(R_GAP), 0); ctx.lineTo(-(R_OUTER - 2), 0); ctx.stroke();
      // right
      ctx.beginPath(); ctx.moveTo(R_GAP, 0);  ctx.lineTo(R_OUTER - 2, 0);  ctx.stroke();

      // --- pulsing centre dot ---
      var pulse = 0.7 + 0.3 * Math.sin(pulseT * 4);
      var dotR = isClicking ? DOT_R * 1.6 : DOT_R * pulse;

      // glow
      var grd = ctx.createRadialGradient(0, 0, 0, 0, 0, dotR * 3.5);
      grd.addColorStop(0, 'rgba(255,138,61,0.5)');
      grd.addColorStop(1, 'rgba(255,138,61,0)');
      ctx.beginPath();
      ctx.arc(0, 0, dotR * 3.5, 0, Math.PI * 2);
      ctx.fillStyle = grd;
      ctx.fill();

      // dot
      ctx.beginPath();
      ctx.arc(0, 0, dotR, 0, Math.PI * 2);
      ctx.fillStyle = isClicking ? '#fff' : ACCENT;
      ctx.fill();

      ctx.restore();
    }

    function drawRipples() {
      ripples = ripples.filter(function (rp) { return rp.a > 0.02; });
      ripples.forEach(function (rp) {
        ctx.beginPath();
        ctx.arc(rp.x, rp.y, rp.r, 0, Math.PI * 2);
        ctx.strokeStyle = 'rgba(255,138,61,' + rp.a + ')';
        ctx.lineWidth = 1.5;
        ctx.stroke();
        rp.r += 2.8;
        rp.a *= 0.86;
      });
    }

    function tick() {
      ctx.clearRect(0, 0, W, H);

      // smooth lag
      tx += (mx - tx) * SPEED;
      ty += (my - ty) * SPEED;

      angle += 0.012;
      pulseT += 0.018;

      drawRipples();
      drawCrosshair(tx, ty);

      requestAnimationFrame(tick);
    }

    tick();
  })();