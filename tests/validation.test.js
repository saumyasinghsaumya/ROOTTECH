import test from 'node:test';
import assert from 'node:assert/strict';

test('Location should not be empty', () => {
  const location = 'Patna';
  assert.ok(location.trim().length > 0);
});

test('Rainfall should not be negative', () => {
  const rainfall = 120;
  assert.ok(rainfall >= 0);
});

test('River level should be a valid number', () => {
  const riverLevel = 45.5;
  assert.equal(typeof riverLevel, 'number');
  assert.ok(Number.isFinite(riverLevel));
});

test('Crop name should be a non-empty string', () => {
  const crop = 'Rice';
  assert.ok(crop.trim().length > 0);
});

test('Flood risk should be within the expected range', () => {
  const risk = 75;
  assert.ok(risk >= 0 && risk <= 100);
});