var LOAN_PRODUCTS = [
{
id: 'bridge', name: 'Bridge Loan', href: 'bridge.html',
bestFor: 'Purchase · Refinance · Cash-Out',
range: '$100K–$20M',
term: '6–24 months',
rate: '7.99%–11.99%',
leverage: 'Up to 70% LTV',
close: '7–10 days',
amortization: 'Interest only',
draws: null,
collateral: '1st mortgage',
qualification: 'Asset-based',
es: { name: 'Préstamo Puente', bestFor: 'Compra · Refinanciamiento · Cash-Out', term: '6–24 meses', leverage: 'Hasta 70% LTV',
close: '7–10 días', amortization: 'Solo interés', collateral: '1ra hipoteca' }
},
{
id: 'fixflip', name: 'Fix & Flip', href: 'fix-flip.html',
bestFor: 'Acquire · Renovate · Resell',
range: '$100K–$20M',
term: '6–24 months',
rate: '7.99%–11.99%',
leverage: 'Up to 70% LTV, structured on ARV',
close: '7–10 days',
amortization: 'Interest only',
draws: 'Rehab funds released in draws',
collateral: '1st mortgage',
qualification: 'Asset-based',
es: { bestFor: 'Adquirir · Renovar · Revender', term: '6–24 meses', close: '7–10 días', amortization: 'Solo interés',
collateral: '1ra hipoteca' }
},
{
id: 'construction', name: 'Ground-Up Construction', href: 'construction.html',
bestFor: 'From land to vertical',
range: '$100K–$20M',
term: '12–24 months',
rate: '7.99%–11.99%',
leverage: 'Up to 70% LTC',
close: '7–10 days',
amortization: 'Interest only, includes interest reserve',
draws: 'Milestone draws',
collateral: '1st mortgage',
qualification: 'Asset-based',
es: { name: 'Construcción desde Cero', bestFor: 'Del terreno a la obra vertical', term: '12–24 meses', leverage: 'Hasta 70% LTC',
close: '7–10 días', draws: 'Desembolsos por hitos', collateral: '1ra hipoteca' }
},
{
id: 'dscr', name: 'DSCR / Rental Loans', href: 'dscr.html',
bestFor: 'Buy & hold, qualified on cash flow',
range: '$100K–$20M',
term: 'Up to 30 years',
rate: 'From 7.99%',
leverage: 'Up to 70% LTV',
close: null,
amortization: 'Fixed or interest only',
draws: null,
collateral: '1st mortgage',
qualification: 'Property cash flow, not W-2s. LLCs and foreign nationals.',
es: { name: 'Préstamos DSCR / Renta', bestFor: 'Compra y renta, calificado por flujo', term: 'Hasta 30 años', rate: 'Desde 7.99%',
leverage: 'Hasta 70% LTV', collateral: '1ra hipoteca' }
}
];
var COMPARE_ROWS = [
['bestFor', 'Best for', null],
['range', 'Loan range', null],
['term', 'Term', 'Plazo'],
['rate', 'Rate', 'Tasa de interés'],
['leverage', 'Max LTV / LTC', null],
['close', 'Time to close', null],
['amortization', 'Amortization', 'Amortización'],
['draws', 'Draw schedule', null],
['collateral', 'Collateral', 'Garantía'],
['qualification', 'Qualification basis', null]
];
(function () {
var root = document.getElementById('compare');
if (!root) return;
var boxes = Array.prototype.slice.call(root.querySelectorAll('input[name="compare-product"]'));
var table = root.querySelector('.compare__table');
var status = root.querySelector('.compare__status');
var MIN = 2, MAX = 3;
var shown = [];
function es() { return window.CONKRETA_LANG === 'es'; }
function val(p, k) { return es() && p.es && p.es[k] ? p.es[k] : p[k]; }
function selected() {
return LOAN_PRODUCTS.filter(function (p) {
return boxes.some(function (b) { return b.value === p.id && b.checked; });
});
}
function cell(tag, html, cls) {
var c = document.createElement(tag);
if (cls) c.className = cls;
c.innerHTML = html;
return c;
}
function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;'); }
function render() {
var list = selected();
var fresh = list.filter(function (p) { return shown.indexOf(p.id) === -1; }).map(function (p) { return p.id; });
shown = list.map(function (p) { return p.id; });
table.querySelectorAll('colgroup, thead, tbody').forEach(function (n) { n.remove(); });
table.style.setProperty('--cols', list.length);
var cg = document.createElement('colgroup');
cg.appendChild(Object.assign(document.createElement('col'), { className: 'compare__col-attr' }));
list.forEach(function () { cg.appendChild(document.createElement('col')); });
table.appendChild(cg);
var thead = document.createElement('thead'), hr = document.createElement('tr');
hr.appendChild(cell('td', '', 'compare__corner'));
list.forEach(function (p) {
var th = cell('th', '<a href="' + p.href + '">' + esc(val(p, 'name')) + '</a>');
th.scope = 'col';
if (fresh.indexOf(p.id) !== -1) th.classList.add('is-entering');
hr.appendChild(th);
});
thead.appendChild(hr);
table.appendChild(thead);
var tbody = document.createElement('tbody');
COMPARE_ROWS.forEach(function (row) {
var tr = document.createElement('tr');
var th = cell('th', esc(es() && row[2] ? row[2] : row[1]));
th.scope = 'row';
tr.appendChild(th);
list.forEach(function (p) {
var v = p[row[0]] == null ? null : val(p, row[0]);
var td = v == null
? cell('td', '<span aria-hidden="true">—</span><span class="visually-hidden">' + (es() ? 'No publicado' : 'Not published') + '</span>', 'is-empty')
: cell('td', esc(v));
if (fresh.indexOf(p.id) !== -1) td.classList.add('is-entering');
tr.appendChild(td);
});
tbody.appendChild(tr);
});
table.appendChild(tbody);
requestAnimationFrame(function () {
requestAnimationFrame(function () {
table.querySelectorAll('.is-entering').forEach(function (n) { n.classList.remove('is-entering'); });
});
});
var n = list.length;
boxes.forEach(function (b) {
b.disabled = (!b.checked && n >= MAX) || (b.checked && n <= MIN);
});
var names = list.map(function (p) { return val(p, 'name'); }).join(', ');
status.textContent = es()
? 'Comparando ' + names.replace(/, ([^,]*)$/, ' y $1') + '.'
: 'Comparing ' + names.replace(/, ([^,]*)$/, ' and $1') + '.';
}
boxes.forEach(function (b) { b.addEventListener('change', render); });
document.addEventListener('conkreta:lang', render);
render();
})();
