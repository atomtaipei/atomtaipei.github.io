/* ATOM LINEUP spotlight. Profiles are plain HTML; this only shows one at a time. */
(function () {
  var lu = document.querySelector('.lu');
  if (!lu || !lu.querySelector('.lu-ctl')) return;
  var stage = lu.querySelector('.lu-stage'), sweep = lu.querySelector('.lu-sweep');
  var ctl = lu.querySelector('.lu-ctl'), panel = lu.querySelector('.lu-panel');
  /* tap the photo to skip its entrance */
  panel.addEventListener('click', function (ev) { if (ev.target.closest && ev.target.closest('.dj-fig')) panel.classList.add('skip'); });
  var order = Array.prototype.map.call(lu.querySelectorAll('.lu-nm'), function (b) { return b.getAttribute('data-dj'); });
  var triggers = lu.querySelectorAll('.lu-hit, .lu-nm');
  var cur = -1, opener = null;
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var narrow = function () { return window.matchMedia && matchMedia('(max-width: 860px)').matches; };
  function bio(i) { return document.getElementById('dj-' + order[i]); }
  function mark(i) {
    Array.prototype.forEach.call(triggers, function (b) { b.setAttribute('aria-expanded', String(i >= 0 && b.getAttribute('data-dj') === order[i])); });
    stage.classList.toggle('sel', i >= 0);
    if (i >= 0) stage.style.setProperty('--x', (i * 25 + 12.5) + '%');
  }
  function show(i, fromTap) {
    stopDemo();
    cur = (i + order.length) % order.length;
    mark(cur);
    lu.querySelectorAll('.lu .bio').forEach(function (b) { b.classList.remove('on'); });
    var b = bio(cur);
    b.classList.add('on');
    b.style.animation = 'none'; void b.offsetWidth; b.style.animation = '';
    ctl.hidden = false; lu.classList.add('open'); document.documentElement.classList.add('lu-on');
    sweep.classList.remove('go'); void sweep.offsetWidth; sweep.classList.add('go');
    panel.classList.remove('skip');
    document.documentElement.classList.add('lu-seen');
    if (narrow()) {
      panel.scrollTop = 0;
      if (fromTap) ctl.querySelector('[data-go="0"]').focus({ preventScroll: true });
    }
  }
  function close() {
    cur = -1; mark(-1);
    lu.querySelectorAll('.lu .bio').forEach(function (b) { b.classList.remove('on'); });
    ctl.hidden = true; lu.classList.remove('open'); document.documentElement.classList.remove('lu-on');
    if (opener) opener.focus({ preventScroll: true });
  }
  /* play once: a light passes over each DJ and their photo rises, so people see what a tap does */
  var hits = lu.querySelectorAll('.lu-hit'), timers = [], playing = false;
  function stopDemo() {
    if (!playing && !timers.length) return;
    timers.forEach(clearTimeout); timers = []; playing = false;
    stage.classList.remove('demo');
    Array.prototype.forEach.call(hits, function (h) { h.classList.remove('peek'); });
    if (cur < 0) stage.style.removeProperty('--x');
    ['pointerdown', 'touchstart', 'wheel', 'keydown'].forEach(function (e) { window.removeEventListener(e, stopDemo, true); });
    window.removeEventListener('scroll', stopDemo, true);
  }
  function playDemo() {
    if (reduce || cur >= 0 || document.documentElement.classList.contains('lu-seen')) return;
    var r = stage.getBoundingClientRect();
    if (r.bottom < 80 || r.top > window.innerHeight - 80) return;
    playing = true; stage.classList.add('demo');
    var step = 850;
    Array.prototype.forEach.call(hits, function (h, i) {
      timers.push(setTimeout(function () {
        Array.prototype.forEach.call(hits, function (o) { o.classList.remove('peek'); });
        stage.style.setProperty('--x', (i * 25 + 12.5) + '%');
        sweep.classList.remove('go'); void sweep.offsetWidth; sweep.classList.add('go');
        h.classList.add('peek');
      }, i * step));
    });
    timers.push(setTimeout(function () { Array.prototype.forEach.call(hits, function (o) { o.classList.remove('peek'); }); }, hits.length * step - 150));
    timers.push(setTimeout(stopDemo, hits.length * step + 250));
  }
  ['pointerdown', 'touchstart', 'wheel', 'keydown'].forEach(function (e) { window.addEventListener(e, stopDemo, { capture: true, passive: true }); });
  window.addEventListener('scroll', stopDemo, { capture: true, passive: true });
  window.__luDemo = function () { document.documentElement.classList.remove('lu-seen'); stopDemo();
    ['pointerdown', 'touchstart', 'wheel', 'keydown'].forEach(function (e) { window.addEventListener(e, stopDemo, { capture: true, passive: true }); });
    window.addEventListener('scroll', stopDemo, { capture: true, passive: true }); playDemo(); };
  var startDemo = function () { timers.push(setTimeout(playDemo, 1000)); };
  if (document.readyState === 'complete') startDemo(); else window.addEventListener('load', startDemo);

  Array.prototype.forEach.call(triggers, function (b) {
    b.addEventListener('click', function () {
      var i = order.indexOf(b.getAttribute('data-dj'));
      if (cur === i) { close(); return; }
      opener = b; show(i, true);
    });
  });
  lu.querySelectorAll('[data-go]').forEach(function (b) {
    b.addEventListener('click', function () {
      var g = +b.getAttribute('data-go');
      if (!g) close(); else show(cur + g, false);
    });
  });
  document.addEventListener('keydown', function (ev) {
    if (cur < 0) return;
    if (ev.key === 'Escape') close();
    else if (ev.key === 'ArrowRight' && lu.contains(document.activeElement)) show(cur + 1, false);
    else if (ev.key === 'ArrowLeft' && lu.contains(document.activeElement)) show(cur - 1, false);
  });
})();

/* Vol.13 photos: counter and dots follow the swipe */
(function () {
  var track = document.querySelector('.gal-track');
  if (!track) return;
  var items = track.querySelectorAll('li'), num = document.querySelector('.gal-i'), dots = document.querySelectorAll('.gal-dots i');
  var cur = 0;
  function update() {
    var t0 = track.getBoundingClientRect().left + 20, best = 0, d = Infinity;
    Array.prototype.forEach.call(items, function (li, i) { var dd = Math.abs(li.getBoundingClientRect().left - t0); if (dd < d) { d = dd; best = i; } });
    if (track.scrollLeft + track.clientWidth >= track.scrollWidth - 4) best = items.length - 1;
    if (best === cur) return;
    cur = best;
    if (num) num.textContent = String(cur + 1);
    Array.prototype.forEach.call(dots, function (o, i) { o.classList.toggle('on', i === cur); });
  }
  track.addEventListener('scroll', function () { window.requestAnimationFrame(update); }, { passive: true });
  document.querySelector('.gal').addEventListener('keydown', function (ev) {
    if (ev.key !== 'ArrowRight' && ev.key !== 'ArrowLeft') return;
    var n = Math.max(0, Math.min(items.length - 1, cur + (ev.key === 'ArrowRight' ? 1 : -1)));
    track.scrollTo({ left: track.scrollLeft + items[n].getBoundingClientRect().left - track.getBoundingClientRect().left - 20, behavior: 'smooth' });
    ev.preventDefault();
  });
})();
