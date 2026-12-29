import assert from 'node:assert/strict';
import test from 'node:test';
import {
  formatAmountInput,
  formatCurrencySigned,
  formatCurrencyVND,
  formatDateDMY,
  parseAmountInput,
  parseDMYToISO,
} from '../format.ts';
import {
  validateDateDMY,
  validateEmail,
  validatePassword,
  validatePositiveAmount,
  validateRequiredText,
} from '../validation.ts';

test('formatCurrencyVND formats Vietnamese Dong with dot separators and đ suffix', () => {
  assert.equal(formatCurrencyVND(25000000), '25.000.000đ');
  assert.equal(formatCurrencyVND(0), '0đ');
  assert.equal(formatCurrencyVND(-450000), '-450.000đ');
});

test('formatCurrencySigned formats thu/chi with + and - prefixes', () => {
  assert.equal(formatCurrencySigned(20000000, 'thu'), '+20.000.000đ');
  assert.equal(formatCurrencySigned(115000, 'chi'), '-115.000đ');
});

test('formatAmountInput and parseAmountInput round-trip numeric strings', () => {
  assert.equal(formatAmountInput('185000'), '185.000');
  assert.equal(parseAmountInput('185.000'), 185000);
  assert.equal(parseAmountInput(''), 0);
});

test('date formatting and DD/MM/YYYY parsing work accurately', () => {
  assert.equal(formatDateDMY('2026-12-14'), '14/12/2026');
  assert.equal(parseDMYToISO('14/12/2026'), '2026-12-14');
  assert.equal(parseDMYToISO('31/02/2026'), null);
  assert.equal(parseDMYToISO('2026-12-14'), null);
});

test('BR-01 & FR-07 validation rejects 0 and negative amounts', () => {
  assert.ok(validatePositiveAmount('0') !== null);
  assert.ok(validatePositiveAmount('') !== null);
  assert.equal(validatePositiveAmount('150.000'), null);
});

test('auth and form validations check email, password, required text, and date', () => {
  assert.ok(validateEmail('invalid-email') !== null);
  assert.equal(validateEmail('minhanh.nguyen@gmail.com'), null);
  assert.ok(validatePassword('12345', 6) !== null);
  assert.equal(validatePassword('Finora@2026', 8), null);
  assert.ok(validateRequiredText('   ', 'Tên danh mục') !== null);
  assert.ok(validateDateDMY('32/12/2026') !== null);
  assert.equal(validateDateDMY('14/12/2026'), null);
});
