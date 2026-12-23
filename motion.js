// The movement on this page. Visitors who ask their device for less motion get a still page.
(function () {
  var still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  function $(s) { return document.querySelector(s); }
  function $$(s) { return Array.prototype.slice.call(document.querySelectorAll(s)); }
  function loop(fn) { // fn(seconds since start, seconds since last frame)
    if (still) { fn(0, 0); return; }
    var start = performance.now(), last = start;
    requestAnimationFrame(function f(now) {
      fn(Math.max(0, now - start) / 1000, Math.min(.05, Math.max(0, now - last) / 1000)); last = now; requestAnimationFrame(f);
    });
  }
  function fit(c) { // sharp canvas at any screen density
    var x = c.getContext('2d'), o = { x: x, w: 0, h: 0 };
    function size() {
      var d = Math.min(devicePixelRatio || 1, 2);
      o.w = c.clientWidth; o.h = c.clientHeight; c.width = o.w * d; c.height = o.h * d; x.setTransform(d, 0, 0, d, 0, 0);
      if (o.redraw) o.redraw();
    }
    addEventListener('resize', size); size(); return o;
  }
  function rnd(a, b) { return a + Math.random() * (b - a); }
  var mouse = { x: -999, y: -999 };
  addEventListener('pointermove', function (e) { mouse.x = e.clientX; mouse.y = e.clientY; });
  // The title is pressed onto the page, letter by letter.
  var b = $('.brand span');
  if (!still) {
    var name = b.textContent; $('.brand').setAttribute('aria-label', name); $('.brand').setAttribute('role', 'heading'); $('.brand').setAttribute('aria-level', '2'); b.setAttribute('aria-hidden', 'true'); b.textContent = '';
    name.split('').forEach(function (l, i) { var s = document.createElement('span'); s.className = 'press'; s.textContent = l === ' ' ? '\u00a0' : l; s.style.animationDelay = i * .05 + 's'; b.appendChild(s); });
  }
  // Three meshed brass wheels, moved on by the clock once a second.
  var NS = 'http://www.w3.org/2000/svg', M = 4.2, wheels = [{ z: 30, x: 150, y: 170 }, { z: 18, at: -.75 }, { z: 12, at: .62 }];
  function make(tag, at, to) { var n = document.createElementNS(NS, tag); for (var k in at) n.setAttribute(k, at[k]); to.appendChild(n); return n; }
  wheels.forEach(function (w, i) {
    var r = w.z * M, q = wheels[i - 1], d = '', tooth = 2 * Math.PI / w.z;
    if (q) { w.x = q.x + (q.z * M + r) * Math.cos(w.at); w.y = q.y + (q.z * M + r) * Math.sin(w.at); }
    for (var k = 0; k < w.z; k++) [[-.29, -4.6], [-.15, 4], [.15, 4], [.29, -4.6]].forEach(function (p) { var a = (k + p[0]) * tooth, R = r + p[1]; d += (d ? 'L' : 'M') + R * Math.cos(a) + ' ' + R * Math.sin(a); });
    d += 'Z'; var hole = r * .62; d += 'M' + hole + ' 0A' + hole + ' ' + hole + ' 0 1 0 ' + -hole + ' 0A' + hole + ' ' + hole + ' 0 1 0 ' + hole + ' 0Z';
    w.g = make('g', {}, $('.gears')); make('path', { d: d, fill: ['#b8862f', '#8c1c2b', '#d3a24a'][i], 'fill-rule': 'evenodd' }, w.g);
    for (k = 0; k < 5; k++) make('path', { d: 'M0 0L' + r * .68 * Math.cos(k * 1.2566) + ' ' + r * .68 * Math.sin(k * 1.2566), stroke: ['#b8862f', '#8c1c2b', '#d3a24a'][i], 'stroke-width': r * .1 }, w.g);
    make('circle', { r: r * .16, fill: '#2b1216' }, w.g);
  });
  // Today: the visitor's own date and time, and the moon's age worked out from a known new moon.
  var moon = $('.moon path'), said = '';
  function today(now) {
    var day = Math.round((new Date(now.getFullYear(), now.getMonth(), now.getDate()) - new Date(now.getFullYear(), 0, 1)) / 864e5) + 1, age = ((now - Date.UTC(2000, 0, 6, 18, 14)) / 864e5 % 29.530589) / 29.530589;
    if (said === now.toDateString()) return; said = now.toDateString();
    $('.date').textContent = now.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
    $('.day').textContent = 'Day ' + day + ' of the year';
    $('.phase').textContent = ['New moon', 'Waxing crescent', 'First quarter', 'Waxing gibbous', 'Full moon', 'Waning gibbous', 'Last quarter', 'Waning crescent'][Math.round(age * 8) % 8];
    var c = Math.cos(2 * Math.PI * age), grow = age < .5; // lit side on the right while it grows, as seen from the north
    moon.setAttribute('d', 'M0-46A46 46 0 0 ' + (grow ? 1 : 0) + ' 0 46A' + Math.abs(c) * 46 + ' 46 0 0 ' + ((c > 0) === grow ? 0 : 1) + ' 0-46Z');
  }
  loop(function () {
    var now = new Date(), s = now.getSeconds() + now.getMinutes() * 60, f = Math.min(1, now.getMilliseconds() / 260), ease = still ? 0 : 1 - Math.pow(1 - f, 3) * Math.cos(f * 7);
    var a = (s + ease) * 2 * Math.PI / 60; // the big wheel goes round once a minute
    wheels.forEach(function (w, i) {
      var q = wheels[i - 1]; w.a = q ? -(q.z / w.z) * (q.a - w.at) + w.at + Math.PI + Math.PI / w.z : a;
      w.g.setAttribute('transform', 'translate(' + w.x + ' ' + w.y + ') rotate(' + w.a * 180 / Math.PI % 360 + ')');
    });
    $('.time').textContent = now.toLocaleTimeString('en-GB'); today(now);
  });
  if (still) setInterval(function () { $('.time').textContent = new Date().toLocaleTimeString('en-GB'); }, 1000);
})();
