jest.mock('../../src/repositories/question-set.repository');
jest.mock('../../src/repositories/session.repository');
jest.mock('../../src/repositories/session-player.repository');
jest.mock('../../src/repositories/gameplay.repository');

const sessionService = require('../../src/services/session.service');
const sessionRepository = require('../../src/repositories/session.repository');
const playerRepository = require('../../src/repositories/session-player.repository');
const gameplayRepository = require('../../src/repositories/gameplay.repository');

beforeEach(() => {
  jest.clearAllMocks();
  sessionRepository.transaction.mockImplementation((work) => work({ LOCK: { UPDATE: 'UPDATE' } }));
});

test('an account without a seat cannot submit an answer or write a record', async () => {
  sessionRepository.findByCode.mockResolvedValue({
    id: 12,
    code: '123456',
    status: 'RUNNING',
    question_set_id: 3,
  });
  playerRepository.findBySessionAndUser.mockResolvedValue(null);

  await expect(sessionService.submitAnswer('123456', 9, 0, { user_id: 42 }))
    .rejects.toMatchObject({ status: 403, code: 'FORBIDDEN' });

  expect(gameplayRepository.findQuestionAtPosition).not.toHaveBeenCalled();
  expect(gameplayRepository.createAnswer).not.toHaveBeenCalled();
  expect(gameplayRepository.incrementScore).not.toHaveBeenCalled();
});
