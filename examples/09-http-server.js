/**
 * 09 - Serve PDFs from a web server (no framework needed).
 * Run:  node examples/09-http-server.js
 * Open: http://localhost:3000/invoice?name=Sara
 *
 * Express version:
 *   const express = require('express');
 *   const { createPdfElix } = require('@hamzakhaled/pdfelix');
 *   const app = express();
 *   const elix = createPdfElix({ maxConcurrency: 4 });
 *   app.get('/invoice/:id', async (req, res, next) => {
 *     try {
 *       const pdf = await elix.generate({ templateFile: 'invoice.html', data: await loadInvoice(req.params.id) });
 *       res.type('application/pdf')
 *          .set('Content-Disposition', `inline; filename="invoice-${req.params.id}.pdf"`)
 *          .send(pdf);
 *     } catch (err) { next(err); }
 *   });
 *   process.on('SIGTERM', () => elix.close());
 */
const http = require('http');
const { createPdfElix, escapeHtml } = require('@hamzakhaled/pdfelix');

// ONE instance for the whole server: Chrome starts once and is reused.
const elix = createPdfElix({
  maxConcurrency: 4,
  defaults: {
    format: 'A4',
    offline: true, // user-controlled HTML must never reach the network/internal services
    footer: 'Page {{page}} of {{pages}}',
  },
});

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, 'http://localhost');
  if (url.pathname !== '/invoice') {
    res.writeHead(200, { 'Content-Type': 'text/html' });
    return res.end('<a href="/invoice?name=Sara">Download a PDF</a>');
  }
  try {
    const name = url.searchParams.get('name') || 'Guest';
    const stream = await elix.toStream({ template: '<h1>Hello {{ name }}</h1><p>Generated {{ date }}</p>', data: { name } });
    res.writeHead(200, {
      'Content-Type': 'application/pdf',
      'Content-Disposition': `inline; filename="hello-${encodeURIComponent(name)}.pdf"`,
    });
    stream.pipe(res);
  } catch (err) {
    res.writeHead(500, { 'Content-Type': 'text/plain' });
    res.end(`PDF generation failed: ${escapeHtml(err.message)}`);
  }
});

server.listen(3000, () => console.log('▶ http://localhost:3000/invoice?name=Sara'));

const shutdown = async () => {
  server.close();
  await elix.close();
  process.exit(0);
};
process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
