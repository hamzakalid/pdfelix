# Recipes

## Express

```js
const express = require('express');
const { createPdfElix, InputError } = require('@hamzakhaled/pdfelix');

const app = express();
const elix = createPdfElix({ maxConcurrency: 4, defaults: { format: 'A4', offline: true } });

app.get('/invoices/:id.pdf', async (req, res, next) => {
  try {
    const invoice = await db.invoices.find(req.params.id);
    const pdf = await elix.generate({ templateFile: 'views/invoice.html', data: invoice }, {
      footer: { left: invoice.number, right: 'Page {{page}} of {{pages}}' },
    });
    res
      .type('application/pdf')
      .set('Content-Disposition', `attachment; filename="${invoice.number}.pdf"`) // or inline
      .send(pdf);
  } catch (err) {
    if (err instanceof InputError) return res.status(404).end();
    next(err);
  }
});

const server = app.listen(3000);
process.on('SIGTERM', async () => { server.close(); await elix.close(); });
```

## NestJS

```ts
// pdf.service.ts
import { Injectable, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { createPdfElix, PdfOptions, PdfInput } from '@hamzakhaled/pdfelix';

@Injectable()
export class PdfService implements OnModuleInit, OnModuleDestroy {
  private elix = createPdfElix({ maxConcurrency: 4 });
  onModuleInit() { return this.elix.launch(); }        // warm up
  onModuleDestroy() { return this.elix.close(); }
  render(input: PdfInput, options?: PdfOptions) { return this.elix.generate(input, options); }
}

// invoice.controller.ts
@Get(':id/pdf')
@Header('Content-Type', 'application/pdf')
async pdf(@Param('id') id: string, @Res() res: Response) {
  res.send(await this.pdf.render({ templateFile: 'templates/invoice.html', data: await this.invoices.get(id) }));
}
```

## Fastify

```js
fastify.get('/report', async (req, reply) => {
  const pdf = await elix.generate({ template, data: await getReport() });
  return reply.type('application/pdf').send(pdf);
});
fastify.addHook('onClose', () => elix.close());
```

## Charts (Chart.js, ECharts, ApexCharts)

Turn animations off and tell pdfelix when the chart is drawn:

```html
<canvas id="c"></canvas>
<script src="https://cdn.jsdelivr.net/npm/chart.js"></script>
<script>
  new Chart(document.getElementById('c'), {
    type: 'bar',
    data: { labels: ['Q1','Q2','Q3'], datasets: [{ data: [3, 5, 8] }] },
    options: { animation: false, responsive: false },
  });
  window.chartsReady = true;
</script>
```

```js
await elix.generate(html, { waitForFunction: 'window.chartsReady === true' });
```

## Web fonts (including Arabic)

```html
<link href="https://fonts.googleapis.com/css2?family=Cairo:wght@400;700&display=swap" rel="stylesheet">
<style> body { font-family: 'Cairo', sans-serif; } </style>
```

pdfelix waits for `document.fonts.ready` before printing. For offline servers, bundle the font file and use `@font-face { src: url(data:font/woff2;base64,...) }`, or install system fonts in your Docker image.

## Arabic / RTL documents

```js
await elix.toFile(html, 'ar.pdf', {
  direction: 'rtl',
  header: { right: '{{title}}', left: '{{date}}' },
  footer: { center: 'صفحة {{page}} من {{pages}}' },
  metadata: { language: 'ar-SA' },
});
```

- Put `<html lang="ar" dir="rtl">` in your HTML (or use `direction: 'rtl'`).
- Format numbers with `{{ number total 2 "ar-SA" }}` for Arabic-Indic digits, or `"en-US"` for Latin digits.
- Header/footer text in Arabic needs an Arabic font **installed on the system**, because web fonts do not load there.

## Long tables across pages

```css
thead { display: table-header-group; }   /* repeat header row */
tfoot { display: table-footer-group; }
tr    { page-break-inside: avoid; }
```

## Cover page without header + body with page numbers

```js
const cover = await elix.generate(coverHtml, { margin: 0 });
const body = await elix.generate(bodyHtml, { footer: 'Page {{page}} of {{pages}}' });
const pdf = await mergePdfs([cover, body]);
```

## Email attachment (nodemailer)

```js
await transporter.sendMail({
  to: customer.email,
  subject: `Invoice ${invoice.number}`,
  attachments: [{ filename: `${invoice.number}.pdf`, content: await elix.generate({ templateFile, data: invoice }) }],
});
```

## Upload to S3

```js
const { S3Client, PutObjectCommand } = require('@aws-sdk/client-s3');
await s3.send(new PutObjectCommand({
  Bucket: 'invoices', Key: `${id}.pdf`, Body: await elix.generate(html), ContentType: 'application/pdf',
}));
```

## Background queue (BullMQ)

```js
const elix = createPdfElix({ maxConcurrency: 2 });
new Worker('pdf', async (job) => {
  const path = await elix.toFile({ templateFile: job.data.template, data: job.data.payload }, `/data/${job.id}.pdf`);
  return { path };
}, { connection, concurrency: 2 });
```

## Use another template engine / React

```js
const html = require('ejs').render(source, data);
// or: '<!DOCTYPE html>' + renderToStaticMarkup(<Report {...data} />)
await elix.generate({ html });
```

## Reuse your own Puppeteer browser or a remote one

```js
createPdfElix({ browser: myPuppeteerBrowser });                   // pdfelix will not close it
createPdfElix({ browserWSEndpoint: 'ws://chrome:3000?token=…' }); // browserless / remote Chrome
```
