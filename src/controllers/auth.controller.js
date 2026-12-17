const { matchedData } = require('express-validator');
const authService = require('../services/auth.service');

function toPublicUser(user) {
  return {
    user_id: user.user_id,
    school_id: user.school_id,
    full_name: user.full_name,
    email: user.email,
    role: String(user.role).toUpperCase(),
    created_at: user.created_at,
  };
}

async function register(req, res) {
  const data = matchedData(req, { locations: ['body'] });
  const user = await authService.register(data);
  res.status(201).json({ user: toPublicUser(user) });
}

async function login(req, res) {
  const { school_id: schoolId, password } = matchedData(req, { locations: ['body'] });
  const result = await authService.login(schoolId, password);
  res.status(200).json({
    token: result.token,
    token_type: result.token_type,
    expires_in: result.expires_in,
    user: toPublicUser(result.user),
  });
}

function me(req, res) {
  res.status(200).json({ user: toPublicUser(req.account) });
}

module.exports = { register, login, me, toPublicUser };
