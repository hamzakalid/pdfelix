const test = require('node:test');
const assert = require('node:assert/strict');
const { buildTemplate, applyHeaderFooter } = require('../src/headerFooter');

test('replaces tokens with Chrome classes', () => {
  const t = buildTemplate('Page {{page}} of {{pages}}');
  assert.match(t, /<span class="pageNumber"><\/span>/);
  assert.match(t, /<span class="totalPages"><\/span>/);
  assert.match(t, /font-size:9px/);
});

test('style attribute is not broken by quotes', () => {
  const t = buildTemplate('x');
  const style = t.match(/style="([^"]*)"/)[1];
  assert.match(style, /font-size:9px/);
});

test('three-column layout keeps physical positions in RTL', () => {
  const t = buildTemplate({ left: 'L', right: 'R' }, { direction: 'rtl' });
  assert.ok(t.indexOf('>L<') < t.indexOf('>R<'));
  assert.match(t, /dir="ltr"/);
});

test('custom html passes through', () => {
  assert.equal(buildTemplate({ html: '<b>{{page}}</b>' }), '<b><span class="pageNumber"></span></b>');
});

test('applyHeaderFooter enables display and reserves margin', () => {
  const pdf = applyHeaderFooter({ footer: 'x' }, { margin: { top: '5mm', bottom: '5mm' } });
  assert.equal(pdf.displayHeaderFooter, true);
  assert.equal(pdf.margin.bottom, '18mm');
  assert.equal(pdf.margin.top, '5mm');
  assert.equal(pdf.headerTemplate, '<span></span>');
});

test('no header/footer leaves options untouched', () => {
  const pdf = applyHeaderFooter({}, { margin: {} });
  assert.equal(pdf.displayHeaderFooter, undefined);
});
