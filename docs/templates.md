# Templates

pdfelix includes a small, dependency-free template engine in the Mustache/Handlebars style. It is fast and HTML-escapes values by default, and it covers what documents usually need.

```js
await templateToPdf('<h1>Hello {{ name }}</h1>', { name: 'Sara' });
await elix.generate({ templateFile: './invoice.html', data });
const html = render('<p>{{ total }}</p>', { total: 10 }); // just the HTML
const fn = compile(source); fn(data1); fn(data2);       // compile once, render many
```

## Syntax

| Syntax | Meaning |
|---|---|
| `{{ name }}` | Value, **HTML-escaped** |
| `{{ user.address.city }}` | Dot paths |
| `{{{ html }}}` | Raw, unescaped HTML (only for trusted content) |
| `{{! comment }}` | Removed from the output |
| `{{#if x}} … {{else}} … {{/if}}` | Condition (empty arrays are falsy) |
| `{{#unless x}} … {{/unless}}` | Negated condition |
| `{{#each list}} … {{else}} … {{/each}}` | Loop over an array or object; `else` runs when it is empty |
| `{{#with obj}} … {{/with}}` | Change scope |
| `{{ helper arg1 "text" 3 }}` | Call a helper |

### Loop variables

| Variable | Description |
|---|---|
| `{{ this }}` | Current item |
| `{{ @index }}` | 0-based index |
| `{{ @number }}` | 1-based index |
| `{{ @first }}` / `{{ @last }}` | Booleans |
| `{{ @key }}` | Key when looping over an object |
| `{{ ../name }}` | Value from the parent scope |

Inside loops, names that are not found on the item are looked up in parent scopes automatically.

```html
<table>
  {{#each items}}
    <tr class="{{#if @last}}last{{/if}}">
      <td>{{ @number }}</td>
      <td>{{ name }}</td>
      <td>{{ currency price ../currency }}</td>
    </tr>
  {{else}}
    <tr><td colspan="3">No items</td></tr>
  {{/each}}
</table>
```

## Built-in helpers

| Helper | Example | Output |
|---|---|---|
| `currency v code locale` | `{{ currency 1500 "SAR" "en-US" }}` | `SAR 1,500.00` |
| `number v decimals locale` | `{{ number 1234.5 2 }}` | `1,234.50` |
| `date v locale` | `{{ date "2026-12-01" "en-GB" }}` / `{{ date }}` | `01/12/2026` / today |
| `upper` / `lower` | `{{ upper name }}` | `SARA` |
| `default v fallback` | `{{ default phone "-" }}` | `-` |
| `json v` | `{{{ json data }}}` | JSON string |
| `length v` | `{{ length items }}` | `3` |
| `add` `subtract` `multiply` `divide` | `{{ multiply qty price }}` | number |
| `eq` `ne` `gt` `lt` `and` `or` `not` | `{{ eq status "paid" }}` | `true`/`false` |

Arabic number formatting works through locales: `{{ number total 2 "ar-SA" }}`.

## Custom helpers

```js
await elix.generate({
  templateFile: './invoice.html',
  data,
  helpers: {
    vat: (amount) => (amount * 0.15).toFixed(2),
    initials: (name) => name.split(' ').map((p) => p[0]).join(''),
  },
});
```

```html
<p>VAT: {{ vat subtotal }} · {{ initials customer.name }}</p>
```

## Limitations and tips

- No nested sub-expressions such as `{{#if (eq a b)}}`. Prepare a boolean in your data (`isPaid: status === 'paid'`) or write a helper.
- Keep business logic (totals, taxes) in JavaScript, and keep templates for presentation.
- **Need more power?** Any engine works. Render to HTML first, then pass the string:

```js
const Handlebars = require('handlebars');      // or ejs, nunjucks, pug, React SSR...
const html = Handlebars.compile(source)(data);
await elix.generate({ html }, options);
```

React:

```js
const { renderToStaticMarkup } = require('react-dom/server');
const html = '<!DOCTYPE html>' + renderToStaticMarkup(<Invoice {...data} />);
await elix.generate(html);
```

## Security

`{{ }}` escapes `& < > " ' \``. Never put untrusted input inside `{{{ }}}`. When the HTML can contain user content, also render with `offline: true` (see [Security](security.md)).
