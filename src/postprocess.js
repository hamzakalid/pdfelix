'use strict';

const fs = require('fs/promises');
const { PDFDocument, StandardFonts, rgb, degrees } = require('pdf-lib');
const { OptionsError } = require('./errors');

/** "#ff0000" | "#f00" | "rgb(255,0,0)" | [1,0,0] -> pdf-lib rgb() */
function parseColor(color = '#999999') {
  if (Array.isArray(color)) return rgb(...color.map(Number));
  const s = String(color).trim();
  let m = s.match(/^#([0-9a-f]{3}|[0-9a-f]{6})$/i);
  if (m) {
    let hex = m[1];
    if (hex.length === 3) hex = hex.split('').map((c) => c + c).join('');
    const n = parseInt(hex, 16);
    return rgb(((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255);
  }
  m = s.match(/^rgb\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*\)$/i);
  if (m) return rgb(m[1] / 255, m[2] / 255, m[3] / 255);
  throw new OptionsError(`Invalid color "${color}". Use "#rrggbb", "#rgb", "rgb(r,g,b)" or [r,g,b] (0-1).`);
}

/**
 * Write document metadata.
 * @param {PDFDocument} doc
 * @param {import('../types').PdfMetadata} meta
 */
function applyMetadata(doc, meta = {}) {
  if (meta.title) doc.setTitle(meta.title, { showInWindowTitleBar: true });
  if (meta.author) doc.setAuthor(meta.author);
  if (meta.subject) doc.setSubject(meta.subject);
  if (meta.keywords) doc.setKeywords(Array.isArray(meta.keywords) ? meta.keywords : String(meta.keywords).split(/\s*,\s*/));
  doc.setCreator(meta.creator || 'pdfelix');
  doc.setProducer(meta.producer || 'pdfelix (https://github.com/hamzakalid/pdfelix)');
  if (meta.language) doc.setLanguage(meta.language);
  doc.setCreationDate(meta.creationDate ? new Date(meta.creationDate) : new Date());
  doc.setModificationDate(meta.modificationDate ? new Date(meta.modificationDate) : new Date());
}

/**
 * Stamp a text or image watermark on every page (or selected pages).
 * @param {PDFDocument} doc
 * @param {import('../types').WatermarkOptions} wm
 */
async function applyWatermark(doc, wm) {
  const pages = doc.getPages();
  const targets = wm.pages
    ? wm.pages.map((n) => pages[n - 1]).filter(Boolean)
    : pages;
  const opacity = wm.opacity ?? 0.15;
  const rotate = degrees(wm.angle ?? 45);

  if (wm.image) {
    const bytes = Buffer.isBuffer(wm.image) ? wm.image : await fs.readFile(wm.image);
    const isPng = bytes[0] === 0x89 && bytes[1] === 0x50;
    const img = isPng ? await doc.embedPng(bytes) : await doc.embedJpg(bytes);
    for (const page of targets) {
      const { width, height } = page.getSize();
      const scale = Math.min((width * (wm.imageScale ?? 0.5)) / img.width, 1);
      const w = img.width * scale;
      const h = img.height * scale;
      page.drawImage(img, {
        x: (width - w) / 2,
        y: (height - h) / 2,
        width: w,
        height: h,
        opacity,
        rotate: degrees(wm.angle ?? 0),
      });
    }
    return;
  }

  if (!wm.text) throw new OptionsError('watermark requires "text" or "image".');
  const font = await doc.embedFont(wm.bold === false ? StandardFonts.Helvetica : StandardFonts.HelveticaBold);
  const color = parseColor(wm.color || '#888888');
  const angleRad = ((wm.angle ?? 45) * Math.PI) / 180;

  for (const page of targets) {
    const { width, height } = page.getSize();
    // Auto-size so the rotated text fits inside 80% of the page.
    const unit = font.widthOfTextAtSize(wm.text, 1);
    const cos = Math.abs(Math.cos(angleRad)) || 1e-6;
    const sin = Math.abs(Math.sin(angleRad)) || 1e-6;
    const size =
      wm.fontSize ||
      Math.min((width * 0.8) / (unit * cos), (height * 0.8) / (unit * sin), Math.min(width, height) / 4);
    const textWidth = font.widthOfTextAtSize(wm.text, size);
    // center the rotated text on the page
    const x = width / 2 - (Math.cos(angleRad) * textWidth) / 2 + (Math.sin(angleRad) * size) / 3;
    const y = height / 2 - (Math.sin(angleRad) * textWidth) / 2 - (Math.cos(angleRad) * size) / 3;
    page.drawText(wm.text, { x, y, size, font, color, opacity, rotate });
  }
}

/**
 * Run all post-processing steps on a PDF buffer.
 * Only touches the file when something actually needs to change.
 */
async function postProcess(buffer, opts) {
  const needs = opts.metadata || opts.watermark;
  if (!needs) return buffer;
  const doc = await PDFDocument.load(buffer, { updateMetadata: false });
  applyMetadata(doc, opts.metadata || {});
  if (opts.watermark) await applyWatermark(doc, opts.watermark);
  return Buffer.from(await doc.save());
}

/**
 * Merge several PDFs (Buffers, Uint8Arrays or file paths) into one.
 * @param {Array<Buffer|Uint8Array|string>} inputs
 * @param {{ metadata?: object }} [options]
 * @returns {Promise<Buffer>}
 */
async function mergePdfs(inputs, options = {}) {
  if (!Array.isArray(inputs) || inputs.length === 0) {
    throw new OptionsError('merge() expects a non-empty array of PDF buffers or file paths.');
  }
  const out = await PDFDocument.create();
  for (const input of inputs) {
    const bytes = typeof input === 'string' ? await fs.readFile(input) : input;
    const src = await PDFDocument.load(bytes);
    const copied = await out.copyPages(src, src.getPageIndices());
    copied.forEach((p) => out.addPage(p));
  }
  applyMetadata(out, options.metadata || {});
  return Buffer.from(await out.save());
}

/**
 * Read basic information from a PDF.
 * @param {Buffer|Uint8Array|string} input
 */
async function getPdfInfo(input) {
  const bytes = typeof input === 'string' ? await fs.readFile(input) : input;
  const doc = await PDFDocument.load(bytes, { updateMetadata: false });
  const first = doc.getPages()[0];
  return {
    pages: doc.getPageCount(),
    title: doc.getTitle(),
    author: doc.getAuthor(),
    subject: doc.getSubject(),
    keywords: doc.getKeywords(),
    creator: doc.getCreator(),
    producer: doc.getProducer(),
    creationDate: doc.getCreationDate(),
    modificationDate: doc.getModificationDate(),
    pageSize: first ? first.getSize() : null,
    bytes: bytes.length,
  };
}

module.exports = { postProcess, mergePdfs, getPdfInfo, applyWatermark, applyMetadata, parseColor };
