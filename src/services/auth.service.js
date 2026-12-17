const env = require('../config/env');
const password = require('../security/password');
const token = require('../security/token');
const userRepository = require('../repositories/user.repository');
const { unauthorized } = require('../errors/app-error');

async function register(data) {
  const { password: plain, ...account } = data;
  const passwordHash = await password.hash(plain);
  return userRepository.create({
    ...account,
    role: 'PLAYER',
    password_hash: passwordHash,
  });
}

async function login(schoolId, plain) {
  const user = await userRepository.findForLogin(schoolId);
  const valid = await password.matches(plain, user ? user.password_hash : null);
  if (!valid) {
    throw unauthorized('The school ID or password is incorrect.', 'INVALID_CREDENTIALS');
  }

  return {
    token: token.issue(user),
    token_type: 'Bearer',
    expires_in: env.jwt.expiresIn,
    user,
  };
}

module.exports = { register, login };
