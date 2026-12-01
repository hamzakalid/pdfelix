/**
 * 05 - Data-driven documents with the built-in template engine.
 * Run: node examples/05-invoice-template.js
 */
const { createPdfElix } = require('@hamzakhaled/pdfelix');
const path = require('path');

const items = [
  { description: 'Website redesign', qty: 1, price: 4200, note: 'Includes 2 revision rounds' },
  { description: 'Hosting (12 months)', qty: 12, price: 25 },
  { description: 'Support hours', qty: 8, price: 90 },
].map((it) => ({ ...it, amount: it.qty * it.price }));

const subtotal = items.reduce((s, it) => s + it.amount, 0);
const vatRate = 15;
const vat = (subtotal * vatRate) / 100;

const data = {
  company: { name: 'Acme Inc.', address: '1 King Fahd Rd, Riyadh', email: 'billing@acme.com', vat: 'VAT 300000000000003' },
  customer: { name: 'Globex LLC', address: '42 Olaya St, Riyadh' },
  invoice: { number: 'INV-2026-0042', issued: '2026-12-01', due: '2026-12-31', currency: 'SAR', vatRate, paid: false },
  items,
  subtotal,
  vat,
  total: subtotal + vat,
  notes: 'Thank you for your business! <b>Bank transfer</b> within 30 days.',
};

(async () => {
  const elix = createPdfElix();
  try {
    const out = await elix.toFile(
      { templateFile: path.join(__dirname, 'templates/invoice.html'), data },
      path.join(__dirname, 'output/05-invoice.pdf'),
      {
        margin: '18mm',
        footer: { left: data.invoice.number, right: 'Page {{page}} of {{pages}}' },
        metadata: { author: data.company.name, subject: `Invoice for ${data.customer.name}`, keywords: ['invoice', 'acme'] },
      }
    );
    console.log('✔', path.relative(process.cwd(), out));
  } finally {
    await elix.close();
  }
})();
