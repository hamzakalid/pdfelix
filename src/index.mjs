// ESM entry point - re-exports the CommonJS build so both
// `import { htmlToPdf } from '@hamzakhaled/pdfelix'` and `require('@hamzakhaled/pdfelix')` work.
import cjs from './index.js';

export const {
  PdfElix,
  createPdfElix,
  generate,
  htmlToPdf,
  urlToPdf,
  fileToPdf,
  templateToPdf,
  toFile,
  toStream,
  batch,
  closeBrowser,
  merge,
  mergePdfs,
  getPdfInfo,
  compile,
  render,
  escapeHtml,
  PAPER_FORMATS,
  DEFAULT_PDF_OPTIONS,
  PdfElixError,
  InputError,
  OptionsError,
  BrowserError,
  TimeoutError,
  TemplateError,
} = cjs;

export default cjs;
