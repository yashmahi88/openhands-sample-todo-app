const { test, before, after } = require('node:test');
const assert = require('node:assert');
const server = require('../server');

let base;
before(() => new Promise((r) => server.listen(0, () => { base = 'http://127.0.0.1:' + server.address().port; r(); })));
after(() => server.close());

const call = (p, method = 'GET', body) =>
  fetch(base + p, { method, headers: { 'Content-Type': 'application/json' }, body: body && JSON.stringify(body) });

test('create todo', async () => {
  const r = await call('/api/todos', 'POST', { title: '  buy milk ' });
  assert.strictEqual(r.status, 201);
  const t = await r.json();
  assert.strictEqual(t.title, 'buy milk');
  assert.strictEqual(t.done, false);
});

test('reject empty title', async () => {
  assert.strictEqual((await call('/api/todos', 'POST', { title: '   ' })).status, 400);
});

test('toggle todo', async () => {
  const t = await (await call('/api/todos', 'POST', { title: 'x' })).json();
  const u = await (await call('/api/todos/' + t.id, 'PUT')).json();
  assert.strictEqual(u.done, true);
  assert.strictEqual((await (await call('/api/todos/' + t.id, 'PUT')).json()).done, false);
});

test('delete todo', async () => {
  const t = await (await call('/api/todos', 'POST', { title: 'y' })).json();
  assert.strictEqual((await call('/api/todos/' + t.id, 'DELETE')).status, 200);
  assert.strictEqual((await call('/api/todos/' + t.id, 'PUT')).status, 404);
});

test('serves frontend', async () => {
  const r = await call('/');
  assert.strictEqual(r.status, 200);
  assert.match(await r.text(), /Todos/);
});
