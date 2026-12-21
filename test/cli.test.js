import { test } from 'node:test';
import assert from 'node:assert/strict';
import { main } from '../src/cli.js';

const capture = () => {
  const lines = [];
  return { lines, log: (s) => lines.push(String(s)), error: (s) => lines.push('ERR ' + s) };
};

test('no argument prints the help and fails', async () => {
  const c = capture();
  assert.equal(await main([], c), 1);
  assert.match(c.lines[0], /Usage:/);
});

test('a non-public address is refused', async () => {
  const c = capture();
  assert.equal(await main(['localhost'], c), 1);
  assert.match(c.lines[0], /^ERR /);
});

test('a site that is not a shop prints a zero score', async () => {
  const c = capture();
  const fetchImpl = async (url) => ({ status: url.endsWith('/') ? 200 : 404, url, headers: new Headers(), text: async () => '<html></html>' });
  assert.equal(await main(['blog.example'], { ...c, fetchImpl }), 0);
  assert.match(c.lines[0], /0\/100 \(no product page/);
});
