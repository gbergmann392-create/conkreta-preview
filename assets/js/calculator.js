(function () {
var form = document.getElementById('calc');
if (!form) return;
var PRODUCTS = {
bridge:       { terms: [6, 12, 18, 24], unit: 'mo', def: 12, close: '7–10 days' },
fixflip:      { terms: [6, 12, 18, 24], unit: 'mo', def: 12, close: '7–10 days',
note: 'Fix & Flip loans are structured on after-repair value (ARV).' },
construction: { terms: [12, 18, 24],    unit: 'mo', def: 18, close: '7–10 days',
note: 'Construction loans are sized on loan-to-cost (up to 70% LTC). Includes an interest reserve.' },
dscr:         { terms: [5, 10, 15, 20, 30], unit: 'yr', def: 30, close: null }
};
var LIMITS = { valueMin: 100000, valueMax: 30000000, loanMin: 100000, loanMax: 20000000, maxLtv: 0.70 };
var usd = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 });
var pct = new Intl.NumberFormat('en-US', { style: 'percent', minimumFractionDigits: 1, maximumFractionDigits: 1 });
var $ = function (id) { return document.getElementById(id); };
var ES = function () { return window.CONKRETA_LANG === 'es'; };
var el = {
value: $('calc-value'), valueRange: $('calc-value-range'), valueMsg: $('calc-value-msg'),
loan: $('calc-loan'), loanRange: $('calc-loan-range'), loanMsg: $('calc-loan-msg'),
term: $('calc-term'), rate: $('calc-rate'), rateOut: $('calc-rate-out'),
modeGroup: $('calc-mode-group'), typeNote: $('calc-type-note'),
monthly: $('out-monthly'), monthlyNote: $('out-monthly-note'),
interest: $('out-interest'), total: $('out-total'), totalNote: $('out-total-note'),
ltv: $('out-ltv'), ltvRow: $('out-ltv-row'), ltvNote: $('out-ltv-note'),
max: $('out-max'), close: $('out-close')
};
var state = { value: 2000000, loan: 1400000, type: 'bridge', term: 12, rate: 9.99, mode: 'io' };
var STEPS = 1000;
function toPos(v, min, max) { return Math.round(Math.sqrt((v - min) / (max - min)) * STEPS); }
function fromPos(p, min, max) {
var v = min + (max - min) * Math.pow(p / STEPS, 2);
var step = v < 1000000 ? 5000 : 25000;
return Math.min(max, Math.max(min, Math.round(v / step) * step));
}
function parseMoney(s) { var n = parseInt(String(s).replace(/[^\d]/g, ''), 10); return isNaN(n) ? 0 : n; }
function clamp(v, a, b) { return Math.min(b, Math.max(a, v)); }
var queued = false;
function schedule() {
if (queued) return;
queued = true;
requestAnimationFrame(function () { queued = false; render(); });
}
function loanCeiling() { return Math.min(LIMITS.loanMax, state.value); }
function setMsg(node, text) { node.textContent = text || ''; node.hidden = !text; }
function syncRanges() {
el.valueRange.value = toPos(state.value, LIMITS.valueMin, LIMITS.valueMax);
el.valueRange.setAttribute('aria-valuetext', usd.format(state.value));
el.loanRange.value = toPos(state.loan, LIMITS.loanMin, LIMITS.loanMax);
el.loanRange.setAttribute('aria-valuetext', usd.format(state.loan));
el.rate.setAttribute('aria-valuetext', state.rate.toFixed(2) + ' percent');
[el.valueRange, el.loanRange, el.rate].forEach(function (r) {
r.style.setProperty('--fill', ((r.value - r.min) / (r.max - r.min) * 100) + '%');
});
}
function buildTerms() {
var p = PRODUCTS[state.type];
if (p.terms.indexOf(state.term) === -1) state.term = p.def;
el.term.innerHTML = '';
p.terms.forEach(function (t) {
var o = document.createElement('option');
o.value = t;
o.textContent = t + (p.unit === 'yr' ? (ES() ? ' años' : ' years') : (ES() ? ' meses' : ' months'));
if (t === state.term) o.selected = true;
el.term.appendChild(o);
});
el.modeGroup.hidden = state.type !== 'dscr';
el.typeNote.textContent = p.note || '';
el.typeNote.hidden = !p.note;
}
function render() {
var p = PRODUCTS[state.type];
var months = p.unit === 'yr' ? state.term * 12 : state.term;
var r = state.rate / 100;
var P = state.loan;
var monthly, interest, total, balloon;
if (state.type !== 'dscr' || state.mode === 'io') {
monthly = P * r / 12;
interest = monthly * months;
balloon = P;
total = interest + balloon;
} else {
var i = r / 12;
monthly = P * i / (1 - Math.pow(1 + i, -months));
total = monthly * months;
interest = total - P;
balloon = 0;
}
var ltv = P / state.value;
var maxLoan = clamp(Math.floor(state.value * LIMITS.maxLtv), 0, LIMITS.loanMax);
el.monthly.textContent = usd.format(monthly);
el.monthlyNote.textContent = balloon ? (ES() ? 'Solo interés' : 'Interest only') : 'Principal and interest, fully amortizing';
el.interest.textContent = usd.format(interest);
el.total.textContent = usd.format(total);
el.totalNote.textContent = balloon
? 'Includes the ' + usd.format(balloon) + ' principal balloon at maturity'
: 'Principal repaid over the term, no balloon';
el.ltv.textContent = pct.format(ltv);
var over = ltv > LIMITS.maxLtv;
el.ltvRow.classList.toggle('is-warning', over);
el.ltvNote.textContent = over
? 'Above the 70% maximum ' + (state.type === 'construction' ? 'leverage' : 'LTV') + '. Reduce the loan amount.'
: 'Within the 70% maximum';
el.max.textContent = maxLoan < LIMITS.loanMin ? 'Below the $100,000 minimum' : usd.format(maxLoan);
el.close.textContent = p.close ? (ES() ? p.close.replace('days', 'días') : p.close) : 'Not published';
el.rateOut.textContent = state.rate.toFixed(2) + '%';
syncRanges();
}
function applyValue(v, fromText) {
var msg = '';
if (v > LIMITS.valueMax) msg = 'The maximum is ' + usd.format(LIMITS.valueMax) + '.';
if (v < LIMITS.valueMin) msg = 'The minimum is ' + usd.format(LIMITS.valueMin) + '.';
state.value = clamp(v, LIMITS.valueMin, LIMITS.valueMax);
setMsg(el.valueMsg, fromText ? msg : '');
if (!fromText) el.value.value = usd.format(state.value);
if (state.loan > loanCeiling()) {
state.loan = loanCeiling();
el.loan.value = usd.format(state.loan);
setMsg(el.loanMsg, 'Adjusted: the loan amount can’t exceed the property value.');
}
schedule();
}
function applyLoan(v, fromText) {
var msg = '', ceil = loanCeiling();
if (v > ceil) msg = ceil === state.value && state.value < LIMITS.loanMax
? 'The loan amount can’t exceed the property value (' + usd.format(state.value) + ').'
: 'The maximum loan is ' + usd.format(LIMITS.loanMax) + '.';
if (v < LIMITS.loanMin) msg = 'The minimum loan is ' + usd.format(LIMITS.loanMin) + '.';
state.loan = clamp(v, LIMITS.loanMin, Math.max(LIMITS.loanMin, ceil));
setMsg(el.loanMsg, msg);
if (!fromText) el.loan.value = usd.format(state.loan);
schedule();
}
el.valueRange.addEventListener('input', function () { applyValue(fromPos(+this.value, LIMITS.valueMin, LIMITS.valueMax), false); });
el.loanRange.addEventListener('input', function () { applyLoan(fromPos(+this.value, LIMITS.loanMin, LIMITS.loanMax), false); });
el.value.addEventListener('input', function () { applyValue(parseMoney(this.value), true); });
el.loan.addEventListener('input', function () { applyLoan(parseMoney(this.value), true); });
el.value.addEventListener('change', function () { this.value = usd.format(state.value); setMsg(el.valueMsg, ''); });
el.loan.addEventListener('change', function () { this.value = usd.format(state.loan); });
el.rate.addEventListener('input', function () { state.rate = Math.round(parseFloat(this.value) * 100) / 100; schedule(); });
el.term.addEventListener('change', function () { state.term = +this.value; schedule(); });
form.querySelectorAll('input[name="calc-type"]').forEach(function (r) {
r.addEventListener('change', function () { state.type = this.value; buildTerms(); schedule(); });
});
form.querySelectorAll('input[name="calc-mode"]').forEach(function (r) {
r.addEventListener('change', function () { state.mode = this.value; schedule(); });
});
form.addEventListener('submit', function (e) { e.preventDefault(); });
document.addEventListener('conkreta:lang', function () { buildTerms(); render(); });
el.value.value = usd.format(state.value);
el.loan.value = usd.format(state.loan);
el.rate.value = state.rate;
buildTerms();
render();
})();
