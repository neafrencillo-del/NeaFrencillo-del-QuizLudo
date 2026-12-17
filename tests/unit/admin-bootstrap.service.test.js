jest.mock('../../src/security/password');
jest.mock('../../src/models', () => ({
  User: {
    scope: jest.fn(),
    create: jest.fn(),
  },
}));

const { ensureAdmin } = require('../../src/services/admin-bootstrap.service');
const password = require('../../src/security/password');
const { User } = require('../../src/models');

const scopedUsers = { findOne: jest.fn() };

beforeEach(() => {
  jest.clearAllMocks();
  User.scope.mockReturnValue(scopedUsers);
  password.hash.mockResolvedValue('hashed-admin-password');
});

test('creates an administrator with a hashed password on an empty database', async () => {
  scopedUsers.findOne.mockResolvedValue(null);
  User.create.mockResolvedValue({ user_id: 1 });

  await expect(ensureAdmin('2100-0001', 'secure123')).resolves.toBe(true);
  expect(User.create).toHaveBeenCalledWith(expect.objectContaining({
    school_id: '2100-0001',
    role: 'ADMIN',
    password_hash: 'hashed-admin-password',
  }));
});

test('does not replace an existing administrator password', async () => {
  scopedUsers.findOne.mockResolvedValue({ role: 'ADMIN', password_hash: 'existing-hash' });

  await expect(ensureAdmin('2100-0001', 'secure123')).resolves.toBe(false);
  expect(User.create).not.toHaveBeenCalled();
  expect(password.hash).not.toHaveBeenCalled();
});

test('refuses to promote an existing non-admin account', async () => {
  scopedUsers.findOne.mockResolvedValue({ role: 'PLAYER' });

  await expect(ensureAdmin('2100-0001', 'secure123'))
    .rejects.toThrow('already exists and is not an administrator');
  expect(User.create).not.toHaveBeenCalled();
});

test('validates administrator credentials before touching the database', async () => {
  await expect(ensureAdmin('not-an-id', 'short')).rejects.toThrow('ADMIN_SCHOOL_ID');
  expect(scopedUsers.findOne).not.toHaveBeenCalled();
});
