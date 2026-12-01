(function () {
var d = document, w = window, root = d.documentElement;
var reduce = w.matchMedia('(prefers-reduced-motion: reduce)').matches;
var fine = w.matchMedia('(hover: hover) and (pointer: fine)').matches;
var each = function (s, f, c) { [].forEach.call((c || d).querySelectorAll(s), f); };
var raf = w.requestAnimationFrame;
var wide = w.matchMedia('(min-width: 1000px)').matches;
function lines(h) {
if (reduce || h.__split || h.closest('.visually-hidden')) return;
h.__split = 1;
if (!wide) {
h.classList.add('is-split', 'rise-block');
return;
}
var orig = h.innerHTML;
(function wrap(n) {
[].slice.call(n.childNodes).forEach(function (c) {
if (c.nodeType === 1) return wrap(c);
if (c.nodeType !== 3) return;
var f = d.createDocumentFragment();
c.nodeValue.split(/(\s+)/).forEach(function (p) {
if (!p) return;
if (/^\s+$/.test(p)) return f.appendChild(d.createTextNode(p));
var o = d.createElement('span'), i = d.createElement('span');
o.className = 'w'; i.className = 'w__i'; i.textContent = p;
o.appendChild(i); f.appendChild(o);
});
c.parentNode.replaceChild(f, c);
});
})(h);
h.classList.add('is-split');
raf(function () {
var ws = h.querySelectorAll('.w'), top = null, l = -1;
[].forEach.call(ws, function (s) {
var t = Math.round(s.getBoundingClientRect().top);
if (top === null || Math.abs(t - top) > 4) { l++; top = t; }
s.style.setProperty('--l', l);
});
raf(function () { h.classList.add('is-lines'); });
setTimeout(function () { if (h.querySelector('.w')) h.innerHTML = orig; }, 900 + l * 90 + 120);
});
}
var NUM = /^(\$?)(\d{1,3}(?:,\d{3})+|\d+)(\.\d+)?([^\d]*)$/;
function prep(dd) {
var m = dd.textContent.trim().match(NUM);
if (!m || dd.hasAttribute('data-es') || reduce || !wide) return;
var dec = m[3] ? m[3].length - 1 : 0;
dd.__c = { pre: m[1], to: parseFloat((m[2] + (m[3] || '')).replace(/,/g, '')), post: m[4],
f: new Intl.NumberFormat('en-US', { minimumFractionDigits: dec, maximumFractionDigits: dec, useGrouping: /,/.test(m[2]) }) };
dd.textContent = dd.__c.pre + dd.__c.f.format(0) + dd.__c.post;
}
function count(dd) {
var c = dd.__c; if (!c || c.run) return; c.run = 1;
var t0 = performance.now();
(function step(t) {
var k = Math.min(1, (t - t0) / 1200), e = 1 - Math.pow(1 - k, 4);
dd.textContent = c.pre + c.f.format(k < 1 ? c.to * e : c.to) + c.post;
if (k < 1) raf(step);
})(t0);
}
function show(el) {
if (el.__shown) return; el.__shown = 1;
el.classList.add('is-revealed', 'is-in');
if (el.matches('h1, h2')) lines(el);
each('h1, h2', lines, el);
each('[data-stagger]', function (g) { g.classList.add('is-in'); }, el);
each('.stats dd', count, el);
}
var targets = [].slice.call(d.querySelectorAll('[data-reveal], [data-stagger], main h1, main h2')).filter(function (el) {
return el.matches('[data-reveal]') || !el.parentElement.closest('[data-reveal]');
});
each('[data-stagger]', function (g) { [].forEach.call(g.children, function (c, i) { c.style.setProperty('--i', Math.min(i, 5)); }); });
if (!reduce && !wide) {
each('main h1', function (h) { if (!h.closest('[data-reveal]')) { h.__split = 1; h.classList.add('is-split', 'rise-block'); } });
}
if (!('IntersectionObserver' in w) || reduce) {
targets.forEach(function (el) { el.classList.add('is-revealed', 'is-in'); });
} else {
root.classList.add('js');
each('.stats dd', prep);
var fired = false;
var io = new IntersectionObserver(function (es) {
var first = !fired;
fired = true;
es.forEach(function (e) {
var r = e.boundingClientRect;
if (r.bottom < 0 || (e.isIntersecting && (first || e.intersectionRatio >= 0.15 || e.intersectionRect.height >= innerHeight * 0.15))) {
show(e.target); io.unobserve(e.target);
}
});
}, { threshold: [0, 0.02, 0.05, 0.1, 0.15] });
targets.forEach(function (el) { io.observe(el); });
setTimeout(function () { if (!fired) targets.forEach(show); }, 2500);
}
var bar = d.createElement('div');
bar.className = 'progress'; bar.setAttribute('aria-hidden', 'true');
d.body.appendChild(bar);
var px = reduce || !wide ? [] : [].slice.call(d.querySelectorAll('[data-parallax] img'));
var ticking = false;
function frame() {
ticking = false;
var max = root.scrollHeight - innerHeight;
bar.style.transform = 'scaleX(' + (max > 0 ? Math.min(1, scrollY / max) : 0) + ')';
px.forEach(function (img) {
var r = img.parentElement.parentElement.getBoundingClientRect();
if (r.bottom < 0 || r.top > innerHeight) return;
var y = Math.max(-60, Math.min(60, (r.top + r.height / 2 - innerHeight / 2) * -0.08));
img.style.translate = '0 ' + y.toFixed(1) + 'px';
});
}
function tick() { if (!ticking) { ticking = true; raf(frame); } }
addEventListener('scroll', tick, { passive: true });
addEventListener('resize', tick);
tick();
if (fine && !reduce) {
var cv = d.createElement('div'), mx = 0, my = 0, q = 0;
cv.className = 'cursor-view'; cv.setAttribute('aria-hidden', 'true');
d.body.appendChild(cv);
var move = function (e) {
mx = e.clientX; my = e.clientY;
if (!q) q = raf(function () { q = 0; cv.style.transform = 'translate(' + (mx + 16) + 'px,' + (my + 16) + 'px)'; });
};
each('[data-view]', function (el) {
el.addEventListener('pointerenter', function (e) { cv.textContent = root.lang === 'es' ? 'Ver' : 'View'; move(e); cv.classList.add('is-on'); });
el.addEventListener('pointerleave', function () { cv.classList.remove('is-on'); });
el.addEventListener('pointermove', move);
});
}
each('.drag', function (s) {
var down = false, x0 = 0, s0 = 0, moved = false;
s.addEventListener('pointerdown', function (e) {
if (e.pointerType !== 'mouse' || e.button) return;
down = true; moved = false; x0 = e.clientX; s0 = s.scrollLeft;
});
addEventListener('pointermove', function (e) {
if (!down) return;
var dx = e.clientX - x0;
if (!moved && Math.abs(dx) > 5) { moved = true; s.classList.add('is-dragging'); }
if (moved) s.scrollLeft = s0 - dx;
});
addEventListener('pointerup', function () {
if (!down) return; down = false;
s.classList.remove('is-dragging');
});
s.addEventListener('click', function (e) { if (moved) { e.preventDefault(); e.stopPropagation(); moved = false; } }, true);
s.addEventListener('dragstart', function (e) { e.preventDefault(); });
});
addEventListener('load', function () {
setTimeout(function () {
(w.requestIdleCallback || function (f) { return setTimeout(f, 1); })(function () {
each('img[loading="lazy"]', function (i) { if (!i.closest('.photo--placeholder')) i.loading = 'eager'; });
});
}, 1200);
});
})();
