import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const read = path => readFileSync('dist/responsive/browser/' + path, 'utf8');
const urls = [...read('sitemap.xml').matchAll(/<loc>(.*?)<\/loc>/g)].map(m => m[1]);
assert.ok(urls.length >= 15 && new Set(urls).size === urls.length);
const images = new Set();
for (const url of urls) {
  const path = new URL(url).pathname.slice(1);
  const html = read(path + '.html');
  assert.ok(html.includes('<html lang="' + path.slice(0, 2) + '"'));
  assert.ok(html.includes('rel="canonical" href="' + url + '"'));
  assert.equal(html.match(/hreflang=/g)?.length, 4);
  for (const match of html.matchAll(/hreflang="[^"]+" href="([^"]+)"/g)) {
    read(new URL(match[1]).pathname.slice(1) + '.html');
  }
  for (const key of ['description', 'og:title', 'og:url', 'og:description', 'twitter:card', 'twitter:image']) {
    assert.ok(html.includes('"' + key + '" content="'), path + ' ' + key);
  }
  const image = html.match(/property="og:image" content="([^"]+)"/)[1].replaceAll('&amp;', '&');
  if (image.startsWith('https://firebasestorage.googleapis.com/')) images.add(image);
  else read(new URL(image).pathname.slice(1));
}
for (const route of ['login', 'admin', 'create']) assert.ok(read(route + '.html').includes('noindex'));
console.log(urls.length, 'pages checked,', images.size, 'distinct external covers');
if (process.argv.includes('--online')) {
  for (const url of images) {
    const res = await fetch(url, { method: 'HEAD', signal: AbortSignal.timeout(10000) });
    assert.ok(res.ok && res.headers.get('content-type')?.startsWith('image/'), 'Cover HTTP ' + res.status);
  }
  console.log('Cover checks passed');
}
