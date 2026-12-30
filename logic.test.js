const test = require('node:test');
const assert = require('node:assert/strict');
const { tripTotal } = require('./logic');

test('calculates total for single trip', () => {
  const trips = [{ price: 100, people: 2 }];
  assert.strictEqual(tripTotal(trips), 200);
});

test('calculates total for multiple trips', () => {
  const trips = [
    { price: 100, people: 2 },
    { price: 50, people: 3 },
  ];
  assert.strictEqual(tripTotal(trips), 350);
});

test('handles empty array', () => {
  assert.strictEqual(tripTotal([]), 0);
});

test('handles null input', () => {
  assert.strictEqual(tripTotal(null), 0);
});
