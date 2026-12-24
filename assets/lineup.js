/* ATOM LINEUP spotlight. Profiles are plain HTML; this only shows one at a time. */
(function () {
  var lu = document.querySelector('.lu');
  if (!lu) return;
  var stage = lu.querySelector('.lu-stage'), sweep = lu.querySelector('.lu-sweep');
  var ctl = lu.querySelector('.lu-ctl');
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
    cur = (i + order.length) % order.length;
    mark(cur);
    lu.querySelectorAll('.lu .bio').forEach(function (b) { b.classList.remove('on'); });
    var b = bio(cur);
    b.classList.add('on');
    b.style.animation = 'none'; void b.offsetWidth; b.style.animation = '';
    ctl.hidden = false; lu.classList.add('open'); document.documentElement.classList.add('lu-on');
    sweep.classList.remove('go'); void sweep.offsetWidth; sweep.classList.add('go');
    if (narrow()) {
      lu.querySelector('.lu-panel').scrollTop = 0;
      if (fromTap) {
        var left = lu.querySelector('.lu-left'), r = left.getBoundingClientRect();
        if (r.top < 40 || r.top > 120) left.scrollIntoView({ block: 'start', behavior: reduce ? 'auto' : 'smooth' });
        ctl.querySelector('[data-go="0"]').focus({ preventScroll: true });
      }
    }
  }
  function close() {
    cur = -1; mark(-1);
    lu.querySelectorAll('.lu .bio').forEach(function (b) { b.classList.remove('on'); });
    ctl.hidden = true; lu.classList.remove('open'); document.documentElement.classList.remove('lu-on');
    if (opener) opener.focus({ preventScroll: true });
  }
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
