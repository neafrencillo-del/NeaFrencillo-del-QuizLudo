'use strict';

module.exports = {
  async up(queryInterface) {
    await queryInterface.bulkInsert('users', [{
      school_id: '2099-0007',
      full_name: 'Demo Administrator',
      email: 'demo.admin@example.test',
      role: 'ADMIN',
    }]);
  },

  async down(queryInterface) {
    await queryInterface.bulkDelete('users', { school_id: '2099-0007' }, {});
  },
};
