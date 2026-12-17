jest.mock('../../src/config/env', () => ({ jwt: { expiresIn: '1h' } }));
jest.mock('../../src/security/password');
jest.mock('../../src/security/token');
jest.mock('../../src/repositories/user.repository', () => ({
  create: jest.fn(),
  findForLogin: jest.fn(),
}));

const authService = require('../../src/services/auth.service');
const password = require('../../src/security/password');
const token = require('../../src/security/token');
const userRepository = require('../../src/repositories/user.repository');

beforeEach(() => jest.clearAllMocks());

test('register hashes the password and always creates a player', async () => {
  password.hash.mockResolvedValue('hashed-password');
  userRepository.create.mockResolvedValue({ user_id: 7, role: 'PLAYER' });

  await authService.register({
    school_id: '2100-0001',
    full_name: 'Test Player',
    email: 'player@example.test',
    password: 'secure123',
  });

  expect(userRepository.create).toHaveBeenCalledWith(expect.objectContaining({
    school_id: '2100-0001',
    role: 'PLAYER',
    password_hash: 'hashed-password',
  }));
  expect(userRepository.create.mock.calls[0][0]).not.toHaveProperty('password');
});

test('login returns a bearer token for valid credentials', async () => {
  const user = { user_id: 4, school_id: '2099-0001', password_hash: 'stored-hash' };
  userRepository.findForLogin.mockResolvedValue(user);
  password.matches.mockResolvedValue(true);
  token.issue.mockReturnValue('signed-token');

  await expect(authService.login(user.school_id, 'correct-pass')).resolves.toMatchObject({
    token: 'signed-token',
    token_type: 'Bearer',
    expires_in: '1h',
    user,
  });
});

test.each([
  ['unknown account', null],
  ['wrong password', { user_id: 4, password_hash: 'stored-hash' }],
])('login rejects an %s with the same public error', async (_label, user) => {
  userRepository.findForLogin.mockResolvedValue(user);
  password.matches.mockResolvedValue(false);

  await expect(authService.login('2099-0001', 'incorrect'))
    .rejects.toMatchObject({ status: 401, code: 'INVALID_CREDENTIALS' });
});
