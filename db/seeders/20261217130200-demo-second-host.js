'use strict';

module.exports = {
    async up(queryInterface) {
        await queryInterface.bulkInsert('hosts', [{
            username: '2099-demo-host-two',
            password_hash: 'demo-only-not-a-real-password',
            created_at: new Date('2026-12-17T12:05:00.000Z'),
        }]);
    },

    async down(queryInterface) {
        await queryInterface.bulkDelete('hosts', {
            username: '2099-demo-host-two',
        }, {});
    },
};
