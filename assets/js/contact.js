(function () {
document.querySelectorAll('[data-faq] .faq__q').forEach(function (btn) {
var panel = document.getElementById(btn.getAttribute('aria-controls'));
if (!panel) return;
panel.hidden = true;
btn.setAttribute('aria-expanded', 'false');
btn.addEventListener('click', function () {
var open = btn.getAttribute('aria-expanded') === 'true';
btn.setAttribute('aria-expanded', open ? 'false' : 'true');
panel.hidden = open;
});
});
var form = document.querySelector('[data-apply]');
if (!form) return;
var ok = form.querySelector('[data-form-ok]');
var TO = 'info@conkretagroup.com';
var RULES = {
'f-name':  { test: function (v) { return v.trim().length > 1; },  msg: 'Please enter your full name.', es: 'Por favor ingresa tu nombre completo.' },
'f-phone': { test: function (v) { return /\d{7,}/.test(v.replace(/\D/g, '')); }, msg: 'Please enter a phone number we can reach you on.', es: 'Por favor ingresa un teléfono donde podamos contactarte.' },
'f-email': { test: function (v) { return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()); }, msg: 'Please enter a valid email address.', es: 'Por favor ingresa un correo electrónico válido.' }
};
function setError(input, msg) {
var err = document.getElementById(input.id + '-err');
input.setAttribute('aria-invalid', msg ? 'true' : 'false');
if (err) { err.textContent = msg || ''; err.hidden = !msg; }
}
function check(input) {
var r = RULES[input.id];
if (!r) return true;
var good = r.test(input.value);
setError(input, good ? '' : (window.CONKRETA_LANG === 'es' ? r.es : r.msg));
return good;
}
Object.keys(RULES).forEach(function (id) {
var input = document.getElementById(id);
input.addEventListener('blur', function () { if (input.value) check(input); });
input.addEventListener('input', function () { if (input.getAttribute('aria-invalid') === 'true') check(input); });
});
form.addEventListener('submit', function (e) {
e.preventDefault();
var firstBad = null;
Object.keys(RULES).forEach(function (id) {
var input = document.getElementById(id);
if (!check(input) && !firstBad) firstBad = input;
});
if (firstBad) { firstBad.focus(); return; }
var v = function (id) { return document.getElementById(id).value.trim(); };
var role = v('f-role'), product = v('f-loan');
var lines = [
'Full name: ' + v('f-name'),
'Phone: ' + v('f-phone'),
'Email: ' + v('f-email'),
'I am a: ' + (role || '—'),
'Product: ' + (product || '—'),
'Loan amount: ' + (v('f-amt') || '—'),
'',
v('f-msg')
];
var subject = 'Website inquiry' + (role ? ' — ' + role : '') + (product ? ' — ' + product : '');
window.location.href = 'mailto:' + TO + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(lines.join('\n'));
if (ok) { ok.hidden = false; ok.focus(); }
});
})();
