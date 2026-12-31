import assert from 'node:assert/strict';
import { resolve4 } from 'node:dns/promises';

const api = new URL('https://api.germanherrera.co');
const site = 'https://germanherrera.co';
await resolve4(api.hostname);

async function check(path, status, { method = 'GET', origin = site, headers = {}, body } = {}) {
  const response = await fetch(new URL(path, api), {
    method, redirect: 'error', signal: AbortSignal.timeout(path === '/api/ai/chat' && method === 'POST' ? 90000 : 20000),
    headers: { Origin: origin, ...headers }, body
  });
  assert.equal(response.status, status, method + ' ' + path + ' returned HTTP ' + response.status);
  assert.equal(response.headers.get('access-control-allow-origin'), origin);
  console.log(method, path, origin, status);
  return response;
}

for (const origin of [site, 'http://localhost:4200']) {
  const res = await check('/health', 200, { origin });
  assert.equal((await res.text()).trim(), 'OK');
  for (const [path, method, header] of [
    ['/api/ai/chat', 'POST', 'content-type'],
    ['/api/translate', 'POST', 'content-type'],
    ['/upload', 'POST', 'authorization'],
    ['/api/admin/metrics', 'GET', 'authorization']
  ]) {
    const preflight = await check(path, 204, { method: 'OPTIONS', origin, headers: {
      'Access-Control-Request-Method': method, 'Access-Control-Request-Headers': header
    } });
    const allows = key => (preflight.headers.get('access-control-allow-' + key) ?? '').toLowerCase().split(/,\s*/);
    assert(allows('methods').includes(method.toLowerCase()));
    assert(allows('headers').includes(header));
  }
}

// Never send an owner token or a file. Both routes must reject anonymous requests.
await check('/api/admin/metrics', 401);
await check('/upload', 401, { method: 'POST' });

if (process.argv.includes('--functional')) {
  for (const [path, payload, field] of [
    ['/api/ai/chat', { text: 'Where does German live?', lang: 'en' }, 'answer'],
    ['/api/translate', { text: 'Good morning', targetLang: 'es' }, 'translation']
  ]) {
    const res = await check(path, 200, { method: 'POST', body: JSON.stringify(payload),
      headers: { 'Content-Type': 'application/json' } });
    const data = await res.json();
    assert(typeof data[field] === 'string' && data[field].trim());
  }
}
console.log('Tunnel checks passed');
