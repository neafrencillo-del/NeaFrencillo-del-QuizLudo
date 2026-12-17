'use strict';

const password = require('../../src/security/password');

const DEMO_PASSWORD = 'QuizLudoDemo2026!';
const DEMO_SCHOOL_IDS = [
  '20990001',
  '20990002',
  '20990003',
  '20990004',
  '20990005',
  '20990006',
  '2099-0007',
];

module.exports = {
  async up(queryInterface) {
    const hash = await password.hash(DEMO_PASSWORD);
    await queryInterface.bulkUpdate(
      'users',
      { password_hash: hash },
      { password_hash: null },
      {}
    );
  },

  async down(queryInterface) {
    const [users] = await queryInterface.sequelize.query(
      `SELECT user_id, password_hash
         FROM users
        WHERE school_id IN (:schoolIds)
          AND password_hash IS NOT NULL`,
      { replacements: { schoolIds: DEMO_SCHOOL_IDS } }
    );

    for (const user of users) {
      if (await password.matches(DEMO_PASSWORD, user.password_hash)) {
        await queryInterface.bulkUpdate(
          'users',
          { password_hash: null },
          { user_id: user.user_id, password_hash: user.password_hash },
          {}
        );
      }
    }
  },
};
