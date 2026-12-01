/**
 * 13 - ES modules / TypeScript-style imports.
 * Run: node examples/13-esm.mjs
 */
import { htmlToPdf, getPdfInfo } from '@hamzakhaled/pdfelix';
import { writeFile } from 'node:fs/promises';

const pdf = await htmlToPdf('<h1>Hello from ESM</h1>', { format: 'Letter', landscape: true });
await writeFile(new URL('./output/13-esm.pdf', import.meta.url), pdf);
const { pages, pageSize } = await getPdfInfo(pdf);
console.log(`✔ output/13-esm.pdf (${pages} page, ${Math.round(pageSize.width)}x${Math.round(pageSize.height)}pt)`);
