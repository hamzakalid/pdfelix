/**
 * 12 - Advanced: events, hooks, CSS/JS injection, waiting, security and errors.
 * Run: node examples/12-advanced.js
 */
const path = require('path');
const { createPdfElix, TimeoutError, InputError, OptionsError } = require('@hamzakhaled/pdfelix');

(async () => {
  const elix = createPdfElix({ maxConcurrency: 2, retries: 1 });

  // ---- events (logging / metrics) ----
  elix.on('launch', () => console.log('  [event] browser launched'));
  elix.on('render:done', ({ ms, bytes }) => console.log(`  [event] rendered ${bytes} bytes in ${ms}ms`));
  elix.on('render:error', (err) => console.log(`  [event] failed: ${err.code}`));

  try {
    // ---- inject CSS + JS, wait for client-side rendering ----
    await elix.toFile(
      '<div id="app">Loading…</div>',
      path.join(__dirname, 'output/12-client-rendered.pdf'),
      {
        css: 'body { font-family: Arial; } .ready { color: green; font-size: 28px; }',
        scripts: `setTimeout(() => {
          document.getElementById('app').innerHTML = '<p class="ready">Rendered by JavaScript ✔</p>';
          window.__READY__ = true;
        }, 300);`,
        waitForFunction: 'window.__READY__ === true',
      }
    );

    // ---- hooks give you the raw Puppeteer page ----
    await elix.toFile('<h1 id="t">Original</h1>', path.join(__dirname, 'output/12-hooks.pdf'), {
      beforePdf: async (page) => {
        await page.evaluate(() => { document.getElementById('t').textContent = 'Changed in beforePdf hook'; });
      },
    });

    // ---- security: untrusted HTML cannot reach the network ----
    await elix.toFile(
      '<h1>Untrusted</h1><img src="http://169.254.169.254/latest/meta-data/">',
      path.join(__dirname, 'output/12-offline.pdf'),
      { offline: true }
    );

    // ---- error handling ----
    try {
      await elix.generate('<h1>x</h1>', { format: 'B7' });
    } catch (err) {
      if (err instanceof OptionsError) console.log('  caught OptionsError:', err.message);
    }
    try {
      await elix.generate({ file: 'does-not-exist.html' });
    } catch (err) {
      if (err instanceof InputError) console.log('  caught InputError:', err.message);
    }
    try {
      await elix.generate('<div></div>', { waitForSelector: '#never', timeout: 1000 });
    } catch (err) {
      if (err instanceof TimeoutError) console.log('  caught TimeoutError');
    }
    console.log('✔ output/12-client-rendered.pdf, 12-hooks.pdf, 12-offline.pdf');
  } finally {
    await elix.close();
  }
})();
