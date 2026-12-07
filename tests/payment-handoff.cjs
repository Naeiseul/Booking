const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { join } = require('node:path');

const root = join(__dirname, '..');
const script = readFileSync(join(root, 'details.js'), 'utf8');
const html = readFileSync(join(root, 'details.html'), 'utf8');

assert(script.includes("function showPaymentHandoff(paymentUrl)"));
assert(script.includes("link.href = paymentUrl"));
assert(script.includes("link.textContent = 'Continue to secure payment'"));
assert(script.includes("form.hidden = true"));
assert(script.includes("complete.hidden = false"));
assert(!script.includes('window.location.href=payment.href'));
assert(!script.includes('window.location.href = payment.href'));
assert(html.includes('/details.js?v=11'));

console.log('PASS: checkout keeps a recoverable LogTraq payment handoff instead of forcing an async external redirect.');
