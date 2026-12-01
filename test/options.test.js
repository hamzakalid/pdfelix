const test = require('node:test');
const assert = require('node:assert/strict');
const { normalizeOptions, normalizeMargin } = require('../src/options');
const { OptionsError } = require('../src');

test('applies defaults', () => {
  const o = normalizeOptions();
  assert.equal(o.format, 'A4');
  assert.equal(o.printBackground, true);
  assert.deepEqual(o.margin, { top: '15mm', right: '15mm', bottom: '15mm', left: '15mm' });
});

test('format is case-insensitive', () => {
  assert.equal(normalizeOptions({ format: 'letter' }).format, 'Letter');
  assert.throws(() => normalizeOptions({ format: 'B9' }), OptionsError);
});

test('margin shorthand follows CSS order', () => {
  assert.deepEqual(normalizeMargin('10mm 20mm'), { top: '10mm', right: '20mm', bottom: '10mm', left: '20mm' });
  assert.deepEqual(normalizeMargin('1mm 2mm 3mm'), { top: '1mm', right: '2mm', bottom: '3mm', left: '2mm' });
  assert.deepEqual(normalizeMargin('1mm 2mm 3mm 4mm'), { top: '1mm', right: '2mm', bottom: '3mm', left: '4mm' });
  assert.deepEqual(normalizeMargin(0), { top: '0px', right: '0px', bottom: '0px', left: '0px' });
  assert.deepEqual(normalizeMargin({ top: 10 }), { top: '10px' });
  assert.throws(() => normalizeMargin('10 apples'), OptionsError);
});

test('width/height replace format and must come together', () => {
  const o = normalizeOptions({ width: '80mm', height: '200mm' });
  assert.equal(o.format, undefined);
  assert.equal(o.width, '80mm');
  assert.throws(() => normalizeOptions({ width: '80mm' }), OptionsError);
});

test('validates scale, waitUntil, media, timeout', () => {
  assert.throws(() => normalizeOptions({ scale: 5 }), OptionsError);
  assert.throws(() => normalizeOptions({ waitUntil: 'whenever' }), OptionsError);
  assert.throws(() => normalizeOptions({ emulateMedia: 'tv' }), OptionsError);
  assert.throws(() => normalizeOptions({ timeout: -1 }), OptionsError);
});

test('watermark string shorthand', () => {
  assert.deepEqual(normalizeOptions({ watermark: 'DRAFT' }).watermark, { text: 'DRAFT' });
});

test('instance defaults are merged under call options', () => {
  const o = normalizeOptions({ landscape: true }, { format: 'A3', landscape: false });
  assert.equal(o.format, 'A3');
  assert.equal(o.landscape, true);
});
