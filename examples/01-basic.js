/**
 * 01 - The simplest possible usage: HTML string -> PDF file.
 * Run: node examples/01-basic.js
 */
const { htmlToPdf, toFile } = require('@hamzakhaled/pdfelix');
const fs = require('fs');
const path = require('path');

(async () => {
  // Option A: get a Buffer and save it yourself
  const pdf = await htmlToPdf(`
    <h1 style="color:#2563eb">Hello from pdfelix 👋</h1>
    <p>This PDF was generated from a plain HTML string.</p>
  `);
  fs.writeFileSync(path.join(__dirname, 'output/01-basic.pdf'), pdf);

  // Option B: let pdfelix write the file (folders are created for you)
  await toFile('<h1>Saved directly</h1>', path.join(__dirname, 'output/01-basic-tofile.pdf'));

  console.log('✔ output/01-basic.pdf, output/01-basic-tofile.pdf');
  // No need to close anything: the shared browser closes itself when idle.
})();
