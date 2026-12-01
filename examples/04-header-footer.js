/**
 * 04 - Headers, footers and page numbers.
 * Tokens: {{page}} {{pages}} {{date}} {{title}} {{url}}
 * Run: node examples/04-header-footer.js
 */
const { toFile } = require('@hamzakhaled/pdfelix');
const path = require('path');

const longContent = Array.from({ length: 60 }, (_, i) => `<p>Paragraph ${i + 1}. Lorem ipsum dolor sit amet, consectetur adipiscing elit.</p>`).join('');

(async () => {
  // 1) Simple text (centered)
  await toFile(`<title>Simple</title>${longContent}`, path.join(__dirname, 'output/04-simple.pdf'), {
    header: 'ACME Inc. — Internal',
    footer: 'Page {{page}} of {{pages}}',
  });

  // 2) Three columns
  await toFile(`<title>Quarterly Report</title>${longContent}`, path.join(__dirname, 'output/04-columns.pdf'), {
    header: { left: '{{title}}', right: '{{date}}' },
    footer: { left: 'Confidential', center: 'acme.com', right: '{{page}} / {{pages}}' },
    headerFooterStyle: { fontSize: '10px', color: '#1e3a8a' },
  });

  // 3) Full custom HTML (inline styles only - page CSS does not apply here)
  await toFile(longContent, path.join(__dirname, 'output/04-custom.pdf'), {
    margin: { top: '30mm', bottom: '25mm', left: '15mm', right: '15mm' },
    header: {
      html: `<div style="width:100%;margin:0 15mm;padding-bottom:4px;border-bottom:2px solid #2563eb;font-size:11px;font-family:Arial;display:flex;justify-content:space-between">
               <b style="color:#2563eb">ACME</b><span>Monthly statement</span></div>`,
    },
    footer: {
      html: `<div style="width:100%;text-align:center;font-size:9px;font-family:Arial;color:#999">— {{page}} —</div>`,
    },
  });

  console.log('✔ output/04-simple.pdf, 04-columns.pdf, 04-custom.pdf');
})();
