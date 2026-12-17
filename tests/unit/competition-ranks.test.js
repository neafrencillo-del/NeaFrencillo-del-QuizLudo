const competitionRanks = require('../../src/utils/competition-ranks');

test('tied scores use competition ranks', () => {
  expect(competitionRanks([{ score: 900 }, { score: 700 }, { score: 700 }, { score: 100 }]))
    .toEqual([1, 2, 2, 4]);
});
