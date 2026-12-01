(function () {
var header = document.querySelector('[data-site-header]');
if (!header) return;
header.classList.add('is-ready');
var root = document.documentElement;
var toggle = header.querySelector('.nav-toggle');
var mobileMQ = window.matchMedia('(max-width: 1099px)');
var hoverMQ = window.matchMedia('(hover: hover) and (pointer: fine)');
var triggers = Array.prototype.slice.call(header.querySelectorAll('[data-menu-trigger]'));
var here = location.pathname.split('/').pop() || 'index.html';
header.querySelectorAll('.site-nav a[href]').forEach(function (a) {
var href = a.getAttribute('href');
if (href.indexOf('#') !== -1) return;
if (href === here) {
a.setAttribute('aria-current', 'page');
var menu = a.closest('.site-nav__menu');
if (menu) {
var t = header.querySelector('[aria-controls="' + menu.id + '"]');
if (t) t.classList.add('is-current');
}
}
});
function setMenu(btn, open) {
var menu = document.getElementById(btn.getAttribute('aria-controls'));
btn.setAttribute('aria-expanded', open ? 'true' : 'false');
if (menu) menu.classList.toggle('is-open', open);
}
function closeAll(except) {
triggers.forEach(function (b) { if (b !== except) setMenu(b, false); });
}
triggers.forEach(function (btn) {
var item = btn.parentElement;
var timer, hoverOpened = false, pinned = false;
btn.addEventListener('click', function () {
var isOpen = btn.getAttribute('aria-expanded') === 'true';
var open = hoverOpened ? true : !isOpen;
hoverOpened = false;
pinned = open;
closeAll(btn);
setMenu(btn, open);
});
item.addEventListener('mouseenter', function () {
if (!hoverMQ.matches || mobileMQ.matches) return;
clearTimeout(timer);
if (btn.getAttribute('aria-expanded') !== 'true') { hoverOpened = true; pinned = false; }
closeAll(btn); setMenu(btn, true);
});
item.addEventListener('mouseleave', function () {
if (!hoverMQ.matches || mobileMQ.matches) return;
hoverOpened = false;
if (pinned) return;
timer = setTimeout(function () { setMenu(btn, false); }, 160);
});
item.addEventListener('focusout', function (e) {
if (mobileMQ.matches) return;
if (!item.contains(e.relatedTarget)) setMenu(btn, false);
});
});
document.addEventListener('click', function (e) {
if (!mobileMQ.matches && !e.target.closest('.site-nav__item')) closeAll();
});
function setPanel(open) {
if (!toggle) return;
toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
var label = toggle.querySelector('.nav-toggle__label');
var pre = window.CONKRETA_LANG === 'es' ? 'data-es-label-' : 'data-label-';
if (label) label.textContent = toggle.getAttribute(pre + (open ? 'close' : 'open'));
header.classList.toggle('menu-open', open);
root.classList.toggle('nav-locked', open);
if (!open) closeAll();
}
if (toggle) {
toggle.addEventListener('click', function () {
setPanel(toggle.getAttribute('aria-expanded') !== 'true');
});
}
mobileMQ.addEventListener('change', function () { setPanel(false); closeAll(); });
document.addEventListener('keydown', function (e) {
if (e.key !== 'Escape') return;
var openBtn = triggers.filter(function (b) { return b.getAttribute('aria-expanded') === 'true'; })[0];
if (openBtn && !mobileMQ.matches) { setMenu(openBtn, false); openBtn.focus(); return; }
if (header.classList.contains('menu-open')) { setPanel(false); toggle.focus(); }
});
var ticking = false;
function onScroll() {
if (ticking) return;
ticking = true;
requestAnimationFrame(function () {
header.classList.toggle('is-compact', window.scrollY > 24);
ticking = false;
});
}
window.addEventListener('scroll', onScroll, { passive: true });
onScroll();
document.addEventListener('conkreta:lang', function () { if (toggle) setPanel(toggle.getAttribute('aria-expanded') === 'true'); });
})();
