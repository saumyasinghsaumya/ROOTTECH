import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

test('package.json should contain required scripts', async () => {
  const content = await readFile(
    new URL('../package.json', import.meta.url),
    'utf8'
  );

  const pkg = JSON.parse(content);

  assert.ok(pkg.scripts.build);
  assert.ok(pkg.scripts.start);
  assert.ok(pkg.scripts.test);
});

test('Project should have a server entry file', async () => {
  const { access } = await import('node:fs/promises');

  await access(new URL('../server.ts', import.meta.url));
});

test('Project should have a frontend entry file', async () => {
  const { access } = await import('node:fs/promises');

  await access(new URL('../index.html', import.meta.url));
});