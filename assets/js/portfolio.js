(function () {
var bar = document.querySelector('[data-filter-bar]');
var grid = document.querySelector('[data-filter-grid]');
if (!bar || !grid) return;
var buttons = Array.prototype.slice.call(bar.querySelectorAll('button[data-filter]'));
var items = Array.prototype.slice.call(grid.querySelectorAll('[data-cat]'));
var empty = document.querySelector('[data-filter-empty]');
var status = document.querySelector('[data-filter-status]');
function apply(filter) {
var shown = 0;
items.forEach(function (it) {
var on = filter === 'all' || it.getAttribute('data-cat') === filter;
it.hidden = !on;
if (on) shown++;
});
buttons.forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-filter') === filter ? 'true' : 'false'); });
if (empty) empty.hidden = shown !== 0;
var es = window.CONKRETA_LANG === 'es';
if (status) status.textContent = es
? (shown === 1 ? 'Mostrando 1 operación.' : 'Mostrando ' + shown + ' operaciones.')
: (shown === 1 ? 'Showing 1 transaction.' : 'Showing ' + shown + ' transactions.');
}
buttons.forEach(function (b) {
b.addEventListener('click', function () { apply(b.getAttribute('data-filter')); });
});
bar.hidden = false;
apply('all');
})();
