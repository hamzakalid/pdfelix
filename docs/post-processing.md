# Watermarks, metadata & merging

These features run on the generated PDF with [pdf-lib](https://pdf-lib.js.org), after Chrome prints it.

## Watermarks

```js
// shorthand
{ watermark: 'DRAFT' }

// full control
{
  watermark: {
    text: 'CONFIDENTIAL',
    color: '#dc2626',     // '#rgb', '#rrggbb', 'rgb(r,g,b)' or [r,g,b] in 0-1
    opacity: 0.12,        // default 0.15
    angle: 30,            // default 45
    fontSize: 80,         // auto-fitted to the page if omitted
    bold: true,           // default true
    pages: [1, 2],        // 1-based; default: all pages
  },
}

// image watermark (PNG or JPG, Buffer or path)
{ watermark: { image: './logo.png', opacity: 0.08, imageScale: 0.6 } }
```

?> Watermark text uses the standard Helvetica font, which only covers Latin characters. For Arabic or other scripts, use an **image** watermark, or add a CSS overlay in your HTML:

```css
body::before {
  content: 'مسودة'; position: fixed; top: 40%; left: 10%; font-size: 120px;
  color: rgba(0,0,0,.07); transform: rotate(-35deg); z-index: 9999;
}
```

## Metadata

```js
{
  metadata: {
    title: 'Invoice INV-42',          // shows in the viewer's title bar
    author: 'Acme Inc.',
    subject: 'Invoice for Globex',
    keywords: ['invoice', 'acme'],    // or 'invoice, acme'
    language: 'en-US',
    creator: 'My App',                // default 'pdfelix'
    producer: 'My App 2.1',
    creationDate: new Date('2026-12-01'),
  },
}
```

When `metadata` is given without `title`, the HTML `<title>` is used (turn this off with `autoTitle: false`).

## Merging

```js
const { mergePdfs } = require('@hamzakhaled/pdfelix');

const cover = await elix.generate(coverHtml, { margin: 0 });
const body = await elix.generate(bodyHtml, { footer: 'Page {{page}}' });

const book = await mergePdfs([cover, body, './terms.pdf'], {
  metadata: { title: 'Annual report' },
});
```

Inputs can be Buffers, Uint8Arrays or file paths. Also available as `elix.merge()`, `PdfElix.merge()` and `pdfelix merge a.pdf b.pdf -o out.pdf`.

## Reading PDF info

```js
const { getPdfInfo } = require('@hamzakhaled/pdfelix');
const info = await getPdfInfo(pdfBufferOrPath);
// { pages: 3, title, author, subject, keywords, creator, producer,
//   creationDate, modificationDate, pageSize: { width: 595.92, height: 841.92 }, bytes }
```

Page sizes are in PDF points (1 pt = 1/72 in). A4 is about 595 × 842 pt.
