/**
 * 02 - Render a live web page.
 * Run: node examples/02-from-url.js https://example.com
 */
const { urlToPdf } = require('@hamzakhaled/pdfelix');
const fs = require('fs');
const path = require('path');

(async () => {
  const url = process.argv[2] || 'https://example.com';
  const pdf = await urlToPdf(url, {
    format: 'A4',
    emulateMedia: 'screen', // keep the on-screen look instead of the print stylesheet
    waitUntil: 'networkidle2', // good for pages with analytics / long polling
    footer: { left: '{{url}}', right: '{{page}} / {{pages}}' },
  });
  fs.writeFileSync(path.join(__dirname, 'output/02-url.pdf'), pdf);
  console.log(`✔ ${url} -> output/02-url.pdf`);
})().catch((err) => {
  console.error('✖', err.message);
  process.exit(1);
});
