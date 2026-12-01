/**
 * 11 - Custom paper sizes: 80mm thermal receipt, business card, and CSS @page.
 * Run: node examples/11-custom-size.js
 */
const { createPdfElix } = require('@hamzakhaled/pdfelix');
const path = require('path');

(async () => {
  const elix = createPdfElix();
  try {
    // 80mm receipt, auto height based on content
    const receipt = `<div style="font-family:monospace;font-size:12px">
      <center><b>COFFEE HOUSE</b><br>Riyadh</center><hr>
      Latte ............ 18.00<br>Croissant ........ 12.00<hr>
      <b>TOTAL ............ 30.00 SAR</b><br><center>Thank you!</center></div>`;
    await elix.toFile(receipt, path.join(__dirname, 'output/11-receipt.pdf'), {
      width: '80mm', height: '120mm', margin: '4mm',
    });

    // Business card 85 x 55 mm
    await elix.toFile(
      `<div style="height:100%;display:flex;flex-direction:column;justify-content:center;background:#0f172a;color:#fff;padding:6mm;font-family:Arial">
         <b style="font-size:16px">Hamza Salman</b><span style="color:#93c5fd">Software Engineer</span></div>`,
      path.join(__dirname, 'output/11-business-card.pdf'),
      { width: '85mm', height: '55mm', margin: 0 }
    );

    // Let the CSS decide: @page { size: ... }
    await elix.toFile(
      '<style>@page { size: 148mm 210mm; margin: 12mm }</style><h1>A5 via CSS</h1>',
      path.join(__dirname, 'output/11-css-page-size.pdf'),
      { preferCSSPageSize: true }
    );
    console.log('✔ output/11-receipt.pdf, 11-business-card.pdf, 11-css-page-size.pdf');
  } finally {
    await elix.close();
  }
})();
