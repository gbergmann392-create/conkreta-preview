(function () {
var KEY = 'conkreta_lang';
var root = document.documentElement;
var swaps = [['data-es', null], ['data-es-ph', 'placeholder'], ['data-es-alt', 'alt'], ['data-es-aria', 'aria-label']];
function apply(lang) {
swaps.forEach(function (s) {
var esAttr = s[0], target = s[1], enAttr = 'data-en' + esAttr.slice(7);
document.querySelectorAll('[' + esAttr + ']').forEach(function (el) {
if (!el.hasAttribute(enAttr)) el.setAttribute(enAttr, target ? el.getAttribute(target) || '' : el.innerHTML);
var v = el.getAttribute(lang === 'es' ? esAttr : enAttr);
if (target) el.setAttribute(target, v); else el.innerHTML = v;
});
});
root.setAttribute('lang', lang);
window.CONKRETA_LANG = lang;
document.querySelectorAll('.lang-switch__btn').forEach(function (b) {
b.setAttribute('aria-pressed', b.getAttribute('data-lang') === lang ? 'true' : 'false');
});
try { localStorage.setItem(KEY, lang); } catch (e) { /* private mode: choice lasts this page only */ }
var ev; try { ev = new CustomEvent('conkreta:lang', { detail: lang }); } catch (e) { ev = document.createEvent('CustomEvent'); ev.initCustomEvent('conkreta:lang', false, false, lang); }
document.dispatchEvent(ev);
}
document.querySelectorAll('.lang-switch__btn').forEach(function (b) {
b.addEventListener('click', function () {
var lang = b.getAttribute('data-lang');
if (lang === root.getAttribute('lang')) return;
if (document.startViewTransition && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
root.classList.add('vt-lang');
document.startViewTransition(function () { apply(lang); }).finished.then(function () { root.classList.remove('vt-lang'); });
} else apply(lang);
});
});
window.__vtWired = typeof document.startViewTransition === 'function';
var saved = 'en';
try { saved = localStorage.getItem(KEY) || 'en'; } catch (e) {}
window.CONKRETA_LANG = 'en';
if (saved === 'es') apply('es');
})();
