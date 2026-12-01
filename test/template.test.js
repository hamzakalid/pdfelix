const test = require('node:test');
const assert = require('node:assert/strict');
const { render, compile, escapeHtml, TemplateError } = require('../src');

test('interpolates and escapes values', () => {
  assert.equal(render('Hi {{ name }}', { name: '<b>Sara</b>' }), 'Hi &lt;b&gt;Sara&lt;/b&gt;');
});

test('triple braces output raw HTML', () => {
  assert.equal(render('{{{ html }}}', { html: '<b>x</b>' }), '<b>x</b>');
});

test('dot paths and missing values', () => {
  assert.equal(render('{{ a.b.c }}|{{ missing.x }}', { a: { b: { c: 1 } } }), '1|');
});

test('if / else / unless', () => {
  const t = '{{#if ok}}yes{{else}}no{{/if}}-{{#unless ok}}U{{/unless}}';
  assert.equal(render(t, { ok: true }), 'yes-');
  assert.equal(render(t, { ok: false }), 'no-U');
  assert.equal(render('{{#if list}}has{{else}}empty{{/if}}', { list: [] }), 'empty');
});

test('each over arrays with @index/@number/@first/@last and parent lookup', () => {
  const t = '{{#each items}}{{@number}}.{{ name }}({{ ../cur }}){{#if @last}}!{{else}},{{/if}}{{/each}}';
  assert.equal(render(t, { cur: 'SAR', items: [{ name: 'a' }, { name: 'b' }] }), '1.a(SAR),2.b(SAR)!');
});

test('each over objects and empty else', () => {
  assert.equal(render('{{#each o}}{{@key}}={{this}};{{/each}}', { o: { x: 1, y: 2 } }), 'x=1;y=2;');
  assert.equal(render('{{#each list}}x{{else}}none{{/each}}', { list: [] }), 'none');
});

test('with block', () => {
  assert.equal(render('{{#with user}}{{ name }}{{/with}}', { user: { name: 'Omar' } }), 'Omar');
});

test('built-in helpers', () => {
  assert.equal(render('{{ upper n }}', { n: 'abc' }), 'ABC');
  assert.equal(render('{{ number v 2 }}', { v: 1234.5 }), '1,234.50');
  assert.equal(render('{{ currency v "USD" }}', { v: 10 }), '$10.00');
  assert.equal(render('{{ default x "n/a" }}', {}), 'n/a');
  assert.equal(render('{{ add a 2 }}', { a: 1 }), '3');
  assert.equal(render('{{ eq a 1 }}', { a: 1 }), 'true');
});

test('custom helpers', () => {
  const fn = compile('{{ shout name }}', { helpers: { shout: (s) => `${s}!` } });
  assert.equal(fn({ name: 'hey' }), 'hey!');
});

test('data keys win over helper names when no args are given', () => {
  assert.equal(render('{{ date }}', { date: 'today' }), 'today');
});

test('comments are removed', () => {
  assert.equal(render('a{{! hidden }}b'), 'ab');
});

test('reports unclosed and mismatched blocks', () => {
  assert.throws(() => render('{{#if x}}'), TemplateError);
  assert.throws(() => render('{{#if x}}{{/each}}'), TemplateError);
  assert.throws(() => render('{{#nope x}}{{/nope}}', { x: 1 }), TemplateError);
});

test('escapeHtml', () => {
  assert.equal(escapeHtml(`<a href="x">'&'</a>`), '&lt;a href=&quot;x&quot;&gt;&#39;&amp;&#39;&lt;/a&gt;');
  assert.equal(escapeHtml(null), '');
});
