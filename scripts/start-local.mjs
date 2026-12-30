import { spawn } from 'node:child_process';
import { existsSync } from 'node:fs';
import { homedir } from 'node:os';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { setTimeout as delay } from 'node:timers/promises';

const root = fileURLToPath(new URL('../', import.meta.url));
const backend = resolve(process.env.CV_BACKEND_DIR ||
  join(homedir(), 'IdeaProjects', 'mycv-backend', 'node_version'));
const dashboard = 'http://localhost:4200/admin';
const api = 'http://127.0.0.1:31859';
const children = new Set();
let stopping = false;

function stop(error) {
  if (stopping) return;
  stopping = true;
  if (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
  for (const child of children) child.kill();
}

for (const signal of ['SIGINT', 'SIGTERM']) process.on(signal, () => stop());

async function ready(service) {
  try {
    const response = await fetch(service.url, { signal: AbortSignal.timeout(4000), redirect: 'manual' });
    if (!response.ok || !service.matches(await response.text())) {
      throw new Error('Unexpected service at ' + service.url + '. Check the port before retrying.');
    }
    return true;
  } catch (error) {
    if (error.cause?.code === 'ECONNREFUSED') return false;
    throw error;
  }
}

async function ensure(service) {
  const { name, cwd, args, env } = service;
  if (await ready(service)) {
    console.log('Reusing ' + name);
    return;
  }
  if (stopping) return;
  if (!existsSync(join(cwd, args[0]))) throw new Error('Missing ' + join(cwd, args[0]));
  console.log('Starting ' + name);
  const child = spawn(process.execPath, args, {
    cwd, env: { ...process.env, ...env }, stdio: 'inherit'
  });
  children.add(child);
  child.once('error', stop);
  child.once('exit', code => {
    children.delete(child);
    stop(new Error(name + ' exited (' + code + '). Check its output above.'));
  });
  const deadline = Date.now() + 240000;
  while (!stopping && Date.now() < deadline) {
    await delay(1000);
    try {
      if (await ready(service)) return;
    } catch (error) {
      if (error.name !== 'TimeoutError') throw error;
    }
  }
  if (!stopping) throw new Error(name + ' did not start within four minutes.');
}

try {
  await ensure({
    name: 'Node API', cwd: backend, args: ['index.js'],
    env: { PORT: '31859', CV_BIND_ADDRESS: '127.0.0.1' },
    url: api + '/health', matches: text => text.trim() === 'OK'
  });
  if (!stopping) {
    const origin = new URL(dashboard).origin;
    const check = await fetch(api + '/api/admin/metrics', {
      method: 'OPTIONS', signal: AbortSignal.timeout(5000),
      headers: { Origin: origin, 'Access-Control-Request-Method': 'GET',
        'Access-Control-Request-Headers': 'authorization' }
    });
    if (!check.ok || check.headers.get('access-control-allow-origin') !== origin ||
        !/\bauthorization\b/i.test(check.headers.get('access-control-allow-headers') || '')) {
      throw new Error('Check ALLOWED_ORIGINS and Authorization support for ' + origin);
    }
    await ensure({
      name: 'Angular', cwd: root,
      args: ['node_modules/@angular/cli/bin/ng.js', 'serve', '--host', 'localhost', '--port', '4200'],
      url: dashboard, matches: text => text.includes('<app-root>') && text.includes('German Herrera')
    });
  }
  if (!stopping) console.log('Dashboard ready for administrator sign-in: ' + dashboard);
} catch (error) {
  stop(error);
}
