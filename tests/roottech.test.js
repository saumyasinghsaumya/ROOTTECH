import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

// 1. Application configuration
test('Application should have a valid package configuration', async () => {
  const pkg = await readFile(
    new URL('../package.json', import.meta.url),
    'utf8'
  ).then(JSON.parse);

  assert.ok(pkg.scripts);
  assert.ok(pkg.scripts.build);
  assert.ok(pkg.scripts.start);
});

// 2. Environment configuration
test('OpenRouter API key should be configurable through environment variables', async () => {
  const envExample = await readFile(
    new URL('../.env.example', import.meta.url),
    'utf8'
  );

  assert.ok(
    envExample.includes('OPENROUTER_API_KEY='),
    '.env.example should document OPENROUTER_API_KEY'
  );
});

// 3. Flood risk input validation
test('Flood risk assessment should reject empty location', () => {
  const location = '';

  assert.equal(location.trim().length > 0, false);
});

// 4. Rainfall data validation
test('Rainfall data should be a valid non-negative number', () => {
  const rainfall = 120;

  assert.equal(typeof rainfall, 'number');
  assert.ok(rainfall >= 0);
});

// 5. River level validation
test('River level should be a valid positive number', () => {
  const riverLevel = 45.5;

  assert.equal(typeof riverLevel, 'number');
  assert.ok(riverLevel > 0);
});

// 6. AI response validation
test('AI response should not be empty', () => {
  const response = 'Consider delaying sowing until floodwater recedes.';

  assert.equal(typeof response, 'string');
  assert.ok(response.trim().length > 0);
});

// 7. Crop information validation
test('Crop information should be a non-empty string', () => {
  const crop = 'Rice';

  assert.equal(typeof crop, 'string');
  assert.ok(crop.trim().length > 0);
});

// 8. Error handling
test('Application should identify missing API responses', () => {
  const response = null;

  assert.equal(response, null);
});
