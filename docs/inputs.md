# Inputs

`generate()`, `toFile()`, `toStream()`, `toBase64()` and `batch()` accept the same **input** argument.

## Strings are detected automatically

| You pass | Treated as |
|---|---|
| `'<h1>Hi</h1>'` | HTML |
| `'https://example.com'`, `'http://…'`, `'file:///…'`, `'data:…'` | URL |
| `'./report.html'`, `'C:\\docs\\a.htm'` (no `<`, ends in `.html`/`.htm`/`.xhtml`) | Local file |
| `Buffer` | HTML (UTF-8) |

## Explicit objects (recommended in apps)

```js
elix.generate({ html: '<h1>Hi</h1>' });
elix.generate({ url: 'https://example.com' });
elix.generate({ file: './templates/report.html' });
elix.generate({ template: '<h1>Hi {{ name }}</h1>', data: { name: 'Sara' } });
elix.generate({ templateFile: './invoice.html', data: invoice, helpers: { vat: (n) => n * 0.15 } });
elix.generate({ html: '<p>{{ x }}</p>', data: { x: 1 } }); // html + data also renders as a template
```

## Relative assets (CSS, images, fonts)

| Input | Relative paths resolve from |
|---|---|
| `{ file }` | the file's folder |
| `{ templateFile }` | the template's folder |
| `{ url }` | the URL |
| `{ html }` / `{ template }` | nothing, unless you set `baseUrl` |

```js
// local folder
await elix.generate('<img src="logo.png">', { baseUrl: './assets' });

// remote base
await elix.generate('<img src="/img/logo.png">', { baseUrl: 'https://cdn.example.com/' });
```

?> Embedding small images as data URIs (`<img src="data:image/png;base64,...">`) always works and needs no network.

## URLs that need authentication

```js
await elix.generate({ url: 'https://app.example.com/report/42' }, {
  headers: { Authorization: `Bearer ${token}` },
  cookies: [{ name: 'session', value: sid, domain: 'app.example.com' }],
  authentication: { username: 'user', password: 'pass' }, // HTTP basic auth
  waitForSelector: '#report-ready',
});
```

By default a URL that answers **HTTP 4xx/5xx** raises an `InputError`. Set `failOnHttpError: false` to print error pages anyway.
