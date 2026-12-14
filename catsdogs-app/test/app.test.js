const { test, before, after } = require('node:test');
const assert = require('node:assert');
const { createApp } = require('../src/app');

let server;
let base;

before(async () => {
  server = createApp().listen(0);
  await new Promise((r) => server.once('listening', r));
  base = `http://127.0.0.1:${server.address().port}`;
});

after(() => server.close());

test('GET / returns the voting page', async () => {
  const res = await fetch(`${base}/`);
  assert.strictEqual(res.status, 200);
  const html = await res.text();
  assert.match(html, /Cats/);
  assert.match(html, /Dogs/);
});

test('GET /health returns ok', async () => {
  const res = await fetch(`${base}/health`);
  assert.strictEqual(res.status, 200);
  assert.strictEqual((await res.json()).status, 'ok');
});

test('POST /vote counts a vote', async () => {
  const res = await fetch(`${base}/vote`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ animal: 'cats' }),
  });
  assert.strictEqual(res.status, 200);
  assert.ok((await res.json()).cats >= 1);
});

test('POST /vote rejects an invalid animal', async () => {
  const res = await fetch(`${base}/vote`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ animal: 'hamsters' }),
  });
  assert.strictEqual(res.status, 400);
});

test('GET /metrics exposes Prometheus metrics', async () => {
  const res = await fetch(`${base}/metrics`);
  assert.strictEqual(res.status, 200);
  const body = await res.text();
  assert.match(body, /http_requests_total/);
  assert.match(body, /catsdogs_votes_total/);
});
