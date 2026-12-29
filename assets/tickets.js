/* Presale prices follow the clock (Taipei time in the HTML): a finished presale greys out, the next one takes its place.
   The "ended" label is written only once a presale is over, so text readers never see it early. */
(function () {
  var root = document.documentElement;
  function at(el, name) { var v = el.getAttribute(name); return v ? Date.parse(v) : null; }
  function each(sel, fn) { Array.prototype.forEach.call(document.querySelectorAll(sel), fn); }
  var ended = /^zh/i.test(root.lang) ? '已截止' : 'ENDED';
  function label(box, on) {
    var tag = box.querySelector('.tk-end');
    if (on && !tag) {
      tag = document.createElement('i');
      tag.className = 'tk-end';
      tag.textContent = ended;
      box.appendChild(tag);
    } else if (!on && tag) box.removeChild(tag);
  }
  function run() {
    var now = Date.now(), last = 0;
    each('.tk-list [data-until]', function (li) {
      var end = at(li, 'data-until');
      li.classList.toggle('off', now >= end);
      label(li.querySelector('.tk-n') || li, now >= end);
      if (end > last) last = end;
    });
    if (!last) return;
    var over = now >= last;
    root.classList.toggle('presale-over', over);
    each('.tk-now', function (el) {
      var from = at(el, 'data-from'), end = at(el, 'data-until');
      el.hidden = !((from === null || now >= from) && (now < end || (over && end === last)));
      label(el, now >= end);
    });
    each('.tk-buy', function (a) {
      if (!a.hasAttribute('data-buy')) a.setAttribute('data-buy', a.textContent);
      a.textContent = a.getAttribute(over ? 'data-over' : 'data-buy');
    });
  }
  run();
  setInterval(run, 30000);
  document.addEventListener('visibilitychange', run);
})();
