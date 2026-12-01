/**
 * 08 - Generate many PDFs in parallel with progress reporting.
 * Run: node examples/08-batch.js
 */
const { createPdfElix } = require('@hamzakhaled/pdfelix');
const path = require('path');

const template = `
  <h1>Certificate of completion</h1>
  <p>This certifies that <strong>{{ name }}</strong> completed <em>{{ course }}</em>
  on {{ date completedAt "en-GB" }}.</p>`;

const students = ['Sara', 'Omar', 'Lina', 'Yousef', 'Noura', 'Khalid', 'Reem', 'Fahad'];

(async () => {
  const elix = createPdfElix({ maxConcurrency: 4 });
  const started = Date.now();
  try {
    const results = await elix.batch(
      students.map((name, i) => ({
        id: name,
        input: { template, data: { name, course: 'Node.js Fundamentals', completedAt: '2026-11-30' } },
        output: path.join(__dirname, `output/08-batch/certificate-${i + 1}-${name}.pdf`),
        options: { landscape: true, format: 'A5' },
      })),
      { onProgress: ({ done, total }) => process.stdout.write(`\r  ${done}/${total} rendered`) }
    );
    const failed = results.filter((r) => !r.ok);
    console.log(`\n✔ ${results.length - failed.length} ok, ${failed.length} failed in ${Date.now() - started}ms -> output/08-batch/`);
    failed.forEach((r) => console.error(`  ✖ ${r.id}: ${r.error.message}`));
  } finally {
    await elix.close();
  }
})();
