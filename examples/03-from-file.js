/**
 * 03 - Render a local .html file. Relative CSS / images next to it just work.
 * Run: node examples/03-from-file.js
 */
const { fileToPdf, toFile } = require('@hamzakhaled/pdfelix');
const path = require('path');

(async () => {
  const file = path.join(__dirname, 'templates/report.html');

  // Buffer
  const pdf = await fileToPdf(file, { margin: '20mm' });
  console.log(`report buffer: ${pdf.length} bytes`);

  // Or straight to disk - a string ending in .html is detected as a file
  await toFile(file, path.join(__dirname, 'output/03-file.pdf'), {
    margin: '20mm',
    outline: true, // PDF bookmarks from <h1>/<h2>
    footer: 'Page {{page}} of {{pages}}',
  });
  console.log('✔ output/03-file.pdf');
})();
