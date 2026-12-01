/// <reference types="node" />
import type { EventEmitter } from 'events';
import type { Readable } from 'stream';

export type PaperFormat = 'Letter' | 'Legal' | 'Tabloid' | 'Ledger' | 'A0' | 'A1' | 'A2' | 'A3' | 'A4' | 'A5' | 'A6'
  | 'letter' | 'legal' | 'tabloid' | 'ledger' | 'a0' | 'a1' | 'a2' | 'a3' | 'a4' | 'a5' | 'a6';

/** A number (pixels) or a string with unit: "20mm", "1in", "2cm", "96px". */
export type Length = number | string;

export interface Margin {
  top?: Length;
  right?: Length;
  bottom?: Length;
  left?: Length;
}

/**
 * Header/footer content. Tokens: {{page}} {{pages}} {{date}} {{title}} {{url}}
 * - string: plain text (centered) or raw HTML (starts with "<")
 * - { left, center, right }: three-column layout
 * - { html }: full custom HTML (inline styles only)
 */
export type HeaderFooter = string | { left?: string; center?: string; right?: string } | { html: string };

export interface HeaderFooterStyle {
  /** Default "9px". */
  fontSize?: string;
  /** Default "#555". */
  color?: string;
  /** Default "15mm". */
  horizontalPadding?: string;
}

export interface WatermarkOptions {
  /** Watermark text, e.g. "DRAFT" or "CONFIDENTIAL". */
  text?: string;
  /** PNG/JPG image as Buffer or file path (instead of text). */
  image?: Buffer | string;
  /** Image width relative to page width (0-1). Default 0.5. */
  imageScale?: number;
  /** 0-1. Default 0.15. */
  opacity?: number;
  /** Rotation in degrees. Default 45 for text, 0 for images. */
  angle?: number;
  /** "#rrggbb", "#rgb", "rgb(r,g,b)" or [r,g,b] (0-1). Default "#888888". */
  color?: string | [number, number, number];
  /** Auto-sized when omitted. */
  fontSize?: number;
  /** Default true. */
  bold?: boolean;
  /** 1-based page numbers to stamp. Default: all pages. */
  pages?: number[];
}

export interface PdfMetadata {
  title?: string;
  author?: string;
  subject?: string;
  keywords?: string | string[];
  creator?: string;
  producer?: string;
  language?: string;
  creationDate?: Date | string;
  modificationDate?: Date | string;
}

export interface Cookie {
  name: string;
  value: string;
  url?: string;
  domain?: string;
  path?: string;
  expires?: number;
  httpOnly?: boolean;
  secure?: boolean;
  sameSite?: 'Strict' | 'Lax' | 'None';
}

export interface PdfOptions {
  // ---- page ----
  /** Default "A4". Ignored when width/height are set. */
  format?: PaperFormat;
  width?: Length;
  height?: Length;
  landscape?: boolean;
  /** Default "15mm". CSS shorthand ("10mm 20mm") or object. */
  margin?: Length | Margin;
  /** 0.1 - 2. Default 1. */
  scale?: number;
  /** Default true. */
  printBackground?: boolean;
  omitBackground?: boolean;
  /** Use the CSS @page size. Default false. */
  preferCSSPageSize?: boolean;
  /** e.g. "1-5, 8". */
  pageRanges?: string;
  /** Accessible (tagged) PDF. Default true. */
  tagged?: boolean;
  /** Generate PDF bookmarks/outline from headings. Default false. */
  outline?: boolean;
  /** Text direction for document and header/footer. */
  direction?: 'ltr' | 'rtl';

  // ---- header / footer ----
  header?: HeaderFooter;
  footer?: HeaderFooter;
  headerFooterStyle?: HeaderFooterStyle;

  // ---- loading ----
  /** Default "networkidle0". */
  waitUntil?: 'load' | 'domcontentloaded' | 'networkidle0' | 'networkidle2';
  waitForSelector?: string;
  /** JS expression or function evaluated in the page; resolves when truthy. */
  waitForFunction?: string | ((...args: any[]) => any);
  /** Extra milliseconds to wait before printing. */
  delay?: number;
  /** Wait for web fonts. Default true. */
  waitForFonts?: boolean;
  /** Default 30000. 0 disables. */
  timeout?: number;
  /** Retries on browser crashes. */
  retries?: number;
  /** Base URL or local folder for relative links in HTML strings. */
  baseUrl?: string;
  /** Default "print". */
  emulateMedia?: 'print' | 'screen' | null;
  viewport?: { width: number; height: number; deviceScaleFactor?: number };
  /** Default true. */
  javascript?: boolean;
  /** Fail on HTTP >= 400 for URL inputs. Default true. */
  failOnHttpError?: boolean;
  userAgent?: string;
  headers?: Record<string, string>;
  cookies?: Cookie[];
  authentication?: { username: string; password: string };

  // ---- injection ----
  /** CSS strings, .css file paths or https URLs. */
  css?: string | string[];
  /** JS strings or https URLs. */
  scripts?: string | string[];

  // ---- security / network ----
  /** Only allow requests to these domains (and subdomains). */
  allowedDomains?: string[];
  blockedDomains?: string[];
  /** Block every network request (data:/file: still allowed). */
  offline?: boolean;
  /** e.g. ["image", "font", "media"]. */
  blockResourceTypes?: string[];
  requestFilter?: (url: string, request: any) => boolean | Promise<boolean>;

  // ---- document ----
  metadata?: PdfMetadata;
  /** Use <title> as PDF title when metadata.title is not set. Default true. */
  autoTitle?: boolean;
  watermark?: string | WatermarkOptions;

  // ---- hooks ----
  /** Runs after the page is created, before content loads. Receives a Puppeteer Page. */
  beforeLoad?: (page: any) => void | Promise<void>;
  /** Runs right before printing. Receives a Puppeteer Page. */
  beforePdf?: (page: any) => void | Promise<void>;
}

export type TemplateHelpers = Record<string, (...args: any[]) => any>;

export type PdfInput =
  | string
  | Buffer
  | { html: string; data?: object; helpers?: TemplateHelpers }
  | { url: string }
  | { file: string }
  | { template: string; data?: object; helpers?: TemplateHelpers }
  | { templateFile: string; data?: object; helpers?: TemplateHelpers };

export interface PdfElixConfig {
  /** Max pages rendered at the same time. Default 4. */
  maxConcurrency?: number;
  /** Close the browser after N ms idle. 0 = never (default). */
  idleTimeout?: number;
  /** Default retries for every render. Default 0. */
  retries?: number;
  /** Default PdfOptions applied to every render. */
  defaults?: PdfOptions;
  /** Puppeteer launch options. */
  launch?: Record<string, any>;
  executablePath?: string;
  /** Connect to a remote browser (e.g. browserless) instead of launching. */
  browserWSEndpoint?: string;
  /** Reuse an existing Puppeteer Browser instance. */
  browser?: any;
}

export interface BatchJob {
  id?: string | number;
  input: PdfInput;
  /** When set, the PDF is written to this path. */
  output?: string;
  options?: PdfOptions;
}

export interface BatchResult {
  ok: boolean;
  index: number;
  id?: string | number;
  ms: number;
  buffer?: Buffer;
  path?: string;
  error?: Error;
}

export interface PdfInfo {
  pages: number;
  title?: string;
  author?: string;
  subject?: string;
  keywords?: string;
  creator?: string;
  producer?: string;
  creationDate?: Date;
  modificationDate?: Date;
  pageSize: { width: number; height: number } | null;
  bytes: number;
}

export declare class PdfElix extends EventEmitter {
  constructor(config?: PdfElixConfig);
  readonly config: PdfElixConfig;
  launch(): Promise<any>;
  close(): Promise<void>;
  generate(input: PdfInput, options?: PdfOptions): Promise<Buffer>;
  toFile(input: PdfInput, outputPath: string, options?: PdfOptions): Promise<string>;
  toStream(input: PdfInput, options?: PdfOptions): Promise<Readable>;
  toBase64(input: PdfInput, options?: PdfOptions): Promise<string>;
  batch(
    jobs: BatchJob[],
    options?: { concurrency?: number; onProgress?: (p: { done: number; total: number; result: BatchResult }) => void }
  ): Promise<BatchResult[]>;
  merge(inputs: Array<Buffer | Uint8Array | string>, options?: { metadata?: PdfMetadata }): Promise<Buffer>;
  info(input: Buffer | Uint8Array | string): Promise<PdfInfo>;
  static merge(inputs: Array<Buffer | Uint8Array | string>, options?: { metadata?: PdfMetadata }): Promise<Buffer>;
  static info(input: Buffer | Uint8Array | string): Promise<PdfInfo>;

  on(event: 'launch', listener: (browser: any) => void): this;
  on(event: 'close', listener: () => void): this;
  on(event: 'render:start', listener: (e: { kind: string }) => void): this;
  on(event: 'render:done', listener: (e: { kind: string; ms: number; bytes: number }) => void): this;
  on(event: 'render:error', listener: (error: Error) => void): this;
  on(event: 'retry', listener: (e: { attempt: number; error: Error }) => void): this;
  on(event: string, listener: (...args: any[]) => void): this;
}

export declare function createPdfElix(config?: PdfElixConfig): PdfElix;
export declare function generate(input: PdfInput, options?: PdfOptions): Promise<Buffer>;
export declare function htmlToPdf(html: string, options?: PdfOptions): Promise<Buffer>;
export declare function urlToPdf(url: string, options?: PdfOptions): Promise<Buffer>;
export declare function fileToPdf(file: string, options?: PdfOptions): Promise<Buffer>;
export declare function templateToPdf(template: string, data?: object, options?: PdfOptions): Promise<Buffer>;
export declare function toFile(input: PdfInput, outputPath: string, options?: PdfOptions): Promise<string>;
export declare function toStream(input: PdfInput, options?: PdfOptions): Promise<Readable>;
export declare function batch(jobs: BatchJob[], options?: { concurrency?: number; onProgress?: (p: { done: number; total: number; result: BatchResult }) => void }): Promise<BatchResult[]>;
export declare function closeBrowser(): Promise<void>;

export declare function merge(inputs: Array<Buffer | Uint8Array | string>, options?: { metadata?: PdfMetadata }): Promise<Buffer>;
export declare function mergePdfs(inputs: Array<Buffer | Uint8Array | string>, options?: { metadata?: PdfMetadata }): Promise<Buffer>;
export declare function getPdfInfo(input: Buffer | Uint8Array | string): Promise<PdfInfo>;

export declare function compile(source: string, options?: { helpers?: TemplateHelpers }): (data?: object) => string;
export declare function render(source: string, data?: object, options?: { helpers?: TemplateHelpers }): string;
export declare function escapeHtml(value: unknown): string;

export declare const PAPER_FORMATS: string[];
export declare const DEFAULT_PDF_OPTIONS: Readonly<PdfOptions>;

export declare class PdfElixError extends Error {
  code: string;
  cause?: unknown;
}
export declare class InputError extends PdfElixError {}
export declare class OptionsError extends PdfElixError {}
export declare class BrowserError extends PdfElixError {}
export declare class TimeoutError extends PdfElixError {}
export declare class TemplateError extends PdfElixError {}

declare const pdfelix: {
  PdfElix: typeof PdfElix;
  createPdfElix: typeof createPdfElix;
  generate: typeof generate;
  htmlToPdf: typeof htmlToPdf;
  urlToPdf: typeof urlToPdf;
  fileToPdf: typeof fileToPdf;
  templateToPdf: typeof templateToPdf;
  toFile: typeof toFile;
  toStream: typeof toStream;
  batch: typeof batch;
  closeBrowser: typeof closeBrowser;
  merge: typeof merge;
  mergePdfs: typeof mergePdfs;
  getPdfInfo: typeof getPdfInfo;
  compile: typeof compile;
  render: typeof render;
  escapeHtml: typeof escapeHtml;
};
export default pdfelix;
