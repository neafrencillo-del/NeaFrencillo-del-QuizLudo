const password = require('../security/password');
const { User } = require('../models');

async function ensureAdmin(schoolId = process.env.ADMIN_SCHOOL_ID, plainPassword = process.env.ADMIN_PASSWORD) {
  if (!schoolId || !/^\d{4}-\d{4}$/.test(schoolId)) {
    throw new Error('ADMIN_SCHOOL_ID must use the format 0000-0000.');
  }
  if (!plainPassword || plainPassword.length < 8 || plainPassword.length > 72) {
    throw new Error('ADMIN_PASSWORD must be between 8 and 72 characters.');
  }

  const users = User.scope('withPassword');
  const existing = await users.findOne({ where: { school_id: schoolId } });
  if (existing) {
    if (existing.role !== 'ADMIN') {
      throw new Error(`Account ${schoolId} already exists and is not an administrator.`);
    }
    if (!existing.password_hash) {
      await existing.update({ password_hash: await password.hash(plainPassword) });
    }
    return false;
  }

  await User.create({
    school_id: schoolId,
    full_name: 'Quiz Ludo Administrator',
    email: `admin.${schoolId}@quiz-ludo.invalid`,
    role: 'ADMIN',
    password_hash: await password.hash(plainPassword),
  });
  return true;
}

module.exports = { ensureAdmin };
