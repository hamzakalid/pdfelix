const test = require('node:test');
const assert = require('node:assert/strict');
const { PDFDocument } = require('pdf-lib');
const { mergePdfs, getPdfInfo, OptionsError } = require('../src');
const { postProcess, parseColor } = require('../src/postprocess');

async function makePdf(pages = 1) {
  const doc = await PDFDocument.create();
  for (let i = 0; i < pages; i += 1) doc.addPage([595, 842]);
  return Buffer.from(await doc.save());
}

test('merges PDFs', async () => {
  const merged = await mergePdfs([await makePdf(2), await makePdf(3)], { metadata: { title: 'All' } });
  const info = await getPdfInfo(merged);
  assert.equal(info.pages, 5);
  assert.equal(info.title, 'All');
});

test('merge rejects empty input', async () => {
  await assert.rejects(() => mergePdfs([]), OptionsError);
});

test('writes metadata and watermark', async () => {
  const out = await postProcess(await makePdf(2), {
    metadata: { title: 'T', author: 'A', keywords: 'a, b' },
    watermark: { text: 'DRAFT' },
  });
  const info = await getPdfInfo(out);
  assert.equal(info.title, 'T');
  assert.equal(info.author, 'A');
  assert.equal(info.keywords, 'a b');
});

test('returns the same buffer when nothing to do', async () => {
  const buf = await makePdf();
  assert.equal(await postProcess(buf, {}), buf);
});

test('parses colors', () => {
  assert.deepEqual(parseColor('#fff'), parseColor('rgb(255,255,255)'));
  assert.throws(() => parseColor('blue-ish'), OptionsError);
});
