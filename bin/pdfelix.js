#!/usr/bin/env node
'use strict';

const fs = require('fs');
const path = require('path');
const { parseArgs } = require('util');
const { PdfElix, mergePdfs, getPdfInfo } = require('../src');
const pkg = require('../package.json');

const HELP = `
pdfelix v${pkg.version} - convert HTML to PDF from the command line

Usage:
  pdfelix <input> [options]                 input = file.html | https://url | - (stdin)
  pdfelix a.html b.html -o out/             several inputs -> one PDF each in out/
  pdfelix merge a.pdf b.pdf -o all.pdf      merge PDFs
  pdfelix info file.pdf                     print page count & metadata

Output:
  -o, --output <path>        output file (or folder for many inputs). Default: <input>.pdf

Page:
  -f, --format <name>        A4 (default), A3, A5, Letter, Legal, Tabloid ...
      --width <len>          custom width  (e.g. 210mm) - use with --height
      --height <len>         custom height (e.g. 99mm)
  -l, --landscape            landscape orientation
  -m, --margin <css>         "20mm" | "10mm 15mm" | "10mm 15mm 20mm 15mm"
      --scale <n>            0.1 - 2 (default 1)
      --page-ranges <r>      e.g. "1-3, 5"
      --no-background        do not print background colors/images
      --css-page-size        use @page size from the CSS
      --media <type>         print (default) | screen
      --rtl                  right-to-left document (Arabic, Hebrew...)

Header & footer (tokens: {{page}} {{pages}} {{date}} {{title}} {{url}}):
      --header <text|html>   e.g. "My Company"
      --footer <text|html>   e.g. "Page {{page}} of {{pages}}"

Content:
  -d, --data <file.json>     treat input as a template and render it with this data
      --css <file|css>       extra stylesheet (repeatable)
      --base-url <url|dir>   base for relative links (stdin / templates)
      --wait-until <event>   load | domcontentloaded | networkidle0 (default) | networkidle2
      --wait-for <selector>  wait until a CSS selector is visible
      --delay <ms>           extra wait before printing
      --timeout <ms>         render timeout (default 30000)
      --no-js                disable JavaScript
      --offline              block all network requests

Document:
      --title <text>         PDF title metadata
      --author <text>        PDF author metadata
      --watermark <text>     diagonal text watermark (e.g. DRAFT)
      --watermark-opacity <n> 0 - 1 (default 0.15)

Other:
      --chrome <path>        path to a Chrome/Chromium executable
  -h, --help                 show this help
  -v, --version              show version
`;

function fail(msg) {
  process.stderr.write(`\x1b[31mError:\x1b[0m ${msg}\n`);
  process.exit(1);
}

async function readStdin() {
  const chunks = [];
  for await (const c of process.stdin) chunks.push(c);
  return Buffer.concat(chunks).toString('utf8');
}

async function main() {
  let parsed;
  try {
    parsed = parseArgs({
      allowPositionals: true,
      options: {
        output: { type: 'string', short: 'o' },
        format: { type: 'string', short: 'f' },
        width: { type: 'string' },
        height: { type: 'string' },
        landscape: { type: 'boolean', short: 'l' },
        margin: { type: 'string', short: 'm' },
        scale: { type: 'string' },
        'page-ranges': { type: 'string' },
        'no-background': { type: 'boolean' },
        'css-page-size': { type: 'boolean' },
        media: { type: 'string' },
        rtl: { type: 'boolean' },
        header: { type: 'string' },
        footer: { type: 'string' },
        data: { type: 'string', short: 'd' },
        css: { type: 'string', multiple: true },
        'base-url': { type: 'string' },
        'wait-until': { type: 'string' },
        'wait-for': { type: 'string' },
        delay: { type: 'string' },
        timeout: { type: 'string' },
        'no-js': { type: 'boolean' },
        offline: { type: 'boolean' },
        title: { type: 'string' },
        author: { type: 'string' },
        watermark: { type: 'string' },
        'watermark-opacity': { type: 'string' },
        chrome: { type: 'string' },
        help: { type: 'boolean', short: 'h' },
        version: { type: 'boolean', short: 'v' },
      },
    });
  } catch (err) {
    fail(`${err.message}\nRun "pdfelix --help" for usage.`);
  }

  const { values: v, positionals } = parsed;
  if (v.version) return console.log(pkg.version);
  if (v.help || positionals.length === 0) return console.log(HELP);

  // ---- sub-commands ----
  if (positionals[0] === 'merge') {
    const inputs = positionals.slice(1);
    if (inputs.length < 2) fail('merge needs at least two PDF files.');
    const out = path.resolve(v.output || 'merged.pdf');
    const buf = await mergePdfs(inputs, { metadata: { title: v.title, author: v.author } });
    fs.writeFileSync(out, buf);
    return console.log(`✔ Merged ${inputs.length} files -> ${out}`);
  }
  if (positionals[0] === 'info') {
    if (!positionals[1]) fail('info needs a PDF file.');
    const info = await getPdfInfo(positionals[1]);
    return console.log(JSON.stringify(info, null, 2));
  }

  // ---- build options ----
  const options = {};
  if (v.format) options.format = v.format;
  if (v.width || v.height) Object.assign(options, { width: v.width, height: v.height });
  if (v.landscape) options.landscape = true;
  if (v.margin) options.margin = v.margin;
  if (v.scale) options.scale = Number(v.scale);
  if (v['page-ranges']) options.pageRanges = v['page-ranges'];
  if (v['no-background']) options.printBackground = false;
  if (v['css-page-size']) options.preferCSSPageSize = true;
  if (v.media) options.emulateMedia = v.media;
  if (v.rtl) options.direction = 'rtl';
  if (v.header) options.header = v.header;
  if (v.footer) options.footer = v.footer;
  if (v.css) options.css = v.css;
  if (v['base-url']) options.baseUrl = v['base-url'];
  if (v['wait-until']) options.waitUntil = v['wait-until'];
  if (v['wait-for']) options.waitForSelector = v['wait-for'];
  if (v.delay) options.delay = Number(v.delay);
  if (v.timeout) options.timeout = Number(v.timeout);
  if (v['no-js']) options.javascript = false;
  if (v.offline) options.offline = true;
  if (v.title || v.author) options.metadata = { title: v.title, author: v.author };
  if (v.watermark) {
    options.watermark = { text: v.watermark };
    if (v['watermark-opacity']) options.watermark.opacity = Number(v['watermark-opacity']);
  }

  const data = v.data ? JSON.parse(fs.readFileSync(v.data, 'utf8')) : undefined;
  const elix = new PdfElix({ executablePath: v.chrome });

  const toInput = async (src) => {
    if (src === '-') {
      const html = await readStdin();
      return data ? { template: html, data } : { html };
    }
    if (/^https?:/i.test(src)) return { url: src };
    if (!fs.existsSync(src)) fail(`Input not found: ${src}`);
    return data ? { templateFile: src, data } : { file: src };
  };

  try {
    const many = positionals.length > 1;
    for (const src of positionals) {
      let out;
      const base = src === '-' ? 'output' : /^https?:/i.test(src) ? new URL(src).hostname : path.parse(src).name;
      if (many) out = path.join(v.output || '.', `${base}.pdf`);
      else out = v.output || `${base}.pdf`;
      const t = Date.now();
      const file = await elix.toFile(await toInput(src), out, options);
      console.log(`✔ ${src} -> ${path.relative(process.cwd(), file) || file} (${Date.now() - t}ms)`);
    }
  } catch (err) {
    fail(err.message);
  } finally {
    await elix.close();
  }
}

main().catch((err) => fail(err.stack || err.message));
