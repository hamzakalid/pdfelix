/**
 * 06 - Text and image watermarks.
 * Run: node examples/06-watermark.js
 */
const { toFile } = require('@hamzakhaled/pdfelix');
const path = require('path');

const html = `<h1>Contract</h1>${'<p>Terms and conditions apply. '.repeat(200)}</p>`;

(async () => {
  // Shorthand
  await toFile(html, path.join(__dirname, 'output/06-draft.pdf'), { watermark: 'DRAFT' });

  // Full control
  await toFile(html, path.join(__dirname, 'output/06-confidential.pdf'), {
    watermark: { text: 'CONFIDENTIAL', color: '#dc2626', opacity: 0.12, angle: 30, pages: [1] },
  });

  console.log('✔ output/06-draft.pdf, output/06-confidential.pdf');
})();
