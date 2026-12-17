const { pointsFor } = require('../../src/services/points-for');

const question = { time_limit_sec: 20 };

test('a correct answer earns fewer points as server-measured time passes', () => {
  expect(pointsFor(question, true, 0)).toBe(1000);
  expect(pointsFor(question, true, 10000)).toBe(750);
  expect(pointsFor(question, true, 20000)).toBe(500);
});

test('wrong and late answers earn no points', () => {
  expect(pointsFor(question, false, 1000)).toBe(0);
  expect(pointsFor(question, true, 20001)).toBe(0);
});
