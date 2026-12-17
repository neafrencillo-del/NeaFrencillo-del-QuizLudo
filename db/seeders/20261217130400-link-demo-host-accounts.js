'use strict';

module.exports = {
    async up(queryInterface) {
        const [accounts] = await queryInterface.sequelize.query(
            `SELECT user_id, school_id
               FROM users
              WHERE school_id IN ('20990005', '20990006')`
        );
        const [hosts] = await queryInterface.sequelize.query(
            `SELECT id, username
               FROM hosts
              WHERE username IN ('2099-demo-host', '2099-demo-host-two')`
        );
        const userBySchoolId = new Map(accounts.map((account) => [account.school_id, account.user_id]));
        const hostByUsername = new Map(hosts.map((host) => [host.username, host.id]));
        if (accounts.length !== 2 || hosts.length !== 2) {
            throw new Error('Both demo host accounts and host records must exist before linking them.');
        }

        await queryInterface.bulkUpdate(
            'hosts',
            { user_id: userBySchoolId.get('20990005') },
            { id: hostByUsername.get('2099-demo-host') }
        );
        await queryInterface.bulkUpdate(
            'hosts',
            { user_id: userBySchoolId.get('20990006') },
            { id: hostByUsername.get('2099-demo-host-two') }
        );
    },

    async down(queryInterface) {
        await queryInterface.bulkUpdate(
            'hosts',
            { user_id: null },
            { username: ['2099-demo-host', '2099-demo-host-two'] }
        );
    },
};
