/**
 * 07 - Merge several PDFs (buffers or files) into one, and read PDF info.
 * Run: node examples/07-merge.js
 */
const { createPdfElix, mergePdfs, getPdfInfo } = require('@hamzakhaled/pdfelix');
const fs = require('fs');
const path = require('path');

(async () => {
  const elix = createPdfElix();
  try {
    const cover = await elix.generate('<div style="display:flex;height:90vh;align-items:center;justify-content:center"><h1 style="font-size:48px">Cover page</h1></div>');
    const body = await elix.generate('<h1>Chapter 1</h1><p>Content...</p>', { footer: 'Page {{page}}' });
    const appendix = await elix.generate('<h1>Appendix</h1>', { landscape: true });

    const merged = await mergePdfs([cover, body, appendix], { metadata: { title: 'Complete book', author: 'pdfelix' } });
    const file = path.join(__dirname, 'output/07-merged.pdf');
    fs.writeFileSync(file, merged);

    console.log('✔ output/07-merged.pdf', await getPdfInfo(merged));
  } finally {
    await elix.close();
  }
})();
