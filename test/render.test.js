/**
 * Integration tests - require a Chrome/Chromium. Skipped automatically when none is found.
 * Point to a browser with PDFELIX_CHROME_PATH=/path/to/chrome if needed.
 */
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { PdfElix, InputError, TimeoutError } = require('../src');

async function findChrome() {
  if (process.env.PDFELIX_CHROME_PATH) return process.env.PDFELIX_CHROME_PATH;
  try {
    // executablePath() is synchronous in older Puppeteer and returns a Promise in newer versions.
    const p = await require('puppeteer').executablePath();
    if (typeof p === 'string' && fs.existsSync(p)) return p;
  } catch {}
  return ['/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser'].find((p) => fs.existsSync(p));
}

test('rendering', { timeout: 120000 }, async (t) => {
  const chrome = await findChrome();
  if (!chrome) {
    t.skip('no Chrome found (set PDFELIX_CHROME_PATH)');
    return;
  }
  const elix = new PdfElix({ executablePath: chrome });
  t.after(() => elix.close());

  await t.test('html string -> valid pdf', async () => {
    const pdf = await elix.generate('<title>Doc</title><h1>Hello</h1>');
    assert.equal(pdf.subarray(0, 5).toString(), '%PDF-');
    const info = await elix.info(pdf);
    assert.equal(info.pages, 1);
  });

  await t.test('format & landscape', async () => {
    const info = await elix.info(await elix.generate('<p>x</p>', { format: 'Letter', landscape: true }));
    assert.equal(Math.round(info.pageSize.width), 792);
    assert.equal(Math.round(info.pageSize.height), 612);
  });

  await t.test('custom size', async () => {
    const info = await elix.info(await elix.generate('<p>x</p>', { width: '80mm', height: '100mm', margin: 0 }));
    assert.equal(Math.round(info.pageSize.width), Math.round((80 / 25.4) * 72));
  });

  await t.test('multi-page content with page breaks', async () => {
    const html = '<div style="page-break-after:always">1</div><div style="page-break-after:always">2</div><div>3</div>';
    assert.equal((await elix.info(await elix.generate(html))).pages, 3);
  });

  await t.test('template with data + metadata (auto title)', async () => {
    const pdf = await elix.generate(
      { template: '<title>{{ t }}</title><p>{{ n }}</p>', data: { t: 'Invoice 7', n: 'Sara' } },
      { metadata: { author: 'Acme' } }
    );
    const info = await elix.info(pdf);
    assert.equal(info.title, 'Invoice 7');
    assert.equal(info.author, 'Acme');
  });

  await t.test('file input resolves relative assets', async () => {
    const pdf = await elix.generate({ file: path.join(__dirname, '../examples/templates/report.html') });
    assert.equal((await elix.info(pdf)).pages, 2);
  });

  await t.test('header/footer + watermark', async () => {
    const pdf = await elix.generate('<p>x</p>', { header: 'H', footer: 'Page {{page}}', watermark: 'DRAFT' });
    assert.ok(pdf.length > 1000);
  });

  await t.test('toFile creates folders', async () => {
    const out = path.join(os.tmpdir(), `pdfelix-test-${Date.now()}`, 'nested', 'a.pdf');
    await elix.toFile('<p>x</p>', out);
    assert.ok(fs.existsSync(out));
  });

  await t.test('toStream / toBase64', async () => {
    const stream = await elix.toStream('<p>x</p>');
    const chunks = [];
    for await (const c of stream) chunks.push(c);
    assert.equal(Buffer.concat(chunks).subarray(0, 4).toString(), '%PDF');
    assert.ok((await elix.toBase64('<p>x</p>')).startsWith('JVBER'));
  });

  await t.test('offline mode blocks network requests', async () => {
    let blocked = 0;
    await elix.generate('<img src="http://example.invalid/x.png">', {
      offline: true,
      beforeLoad: (page) => page.on('requestfailed', () => { blocked += 1; }),
    });
    assert.ok(blocked >= 1);
  });

  await t.test('batch reports per-job results', async () => {
    const res = await elix.batch([{ input: '<p>1</p>' }, { input: { file: 'missing.html' } }, { input: '<p>3</p>' }]);
    assert.deepEqual(res.map((r) => r.ok), [true, false, true]);
    assert.ok(res[1].error instanceof InputError);
  });

  await t.test('timeout raises TimeoutError', async () => {
    await assert.rejects(
      () => elix.generate('<div></div>', { waitForSelector: '#never', timeout: 800 }),
      TimeoutError
    );
  });

  await t.test('concurrent renders', async () => {
    const all = await Promise.all(Array.from({ length: 6 }, (_, i) => elix.generate(`<p>${i}</p>`)));
    assert.equal(all.length, 6);
  });
});
