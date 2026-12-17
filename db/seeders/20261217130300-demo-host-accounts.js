'use strict';

module.exports = {
    async up(queryInterface) {
        const db = queryInterface.sequelize;
        const demoAccounts = [
            { school_id: '20990005', full_name: 'Demo Host One', email: 'demo.host.one@example.test', role: 'HOST' },
            { school_id: '20990006', full_name: 'Demo Host Two', email: 'demo.host.two@example.test', role: 'HOST' },
        ];
        await queryInterface.bulkInsert('users', demoAccounts);

        const [users] = await db.query(
            `SELECT user_id, school_id
               FROM users
              WHERE school_id IN (:schoolIds)`,
            { replacements: { schoolIds: demoAccounts.map((account) => account.school_id) } }
        );
        const [hosts] = await db.query(
            `SELECT id, username
               FROM hosts
              WHERE username IN (:usernames)`,
            { replacements: { usernames: ['2099-demo-host', '2099-demo-host-two'] } }
        );
        if (users.length !== 2 || hosts.length !== 2) {
            throw new Error('Expected both demo host accounts and host records.');
        }

        const userBySchoolId = new Map(users.map((user) => [user.school_id, user.user_id]));
        const hostByUsername = new Map(hosts.map((host) => [host.username, host.id]));
        const [sets] = await db.query(
            `SELECT id
               FROM question_sets
              WHERE title = 'Demo General Knowledge'
                AND host_id = :hostId`,
            { replacements: { hostId: hostByUsername.get('2099-demo-host') } }
        );
        if (sets.length !== 1) {
            throw new Error('Expected the demo question set owned by the first demo host.');
        }
        await db.query(
            `UPDATE question_sets
                SET owner_user_id = :userId
              WHERE id = :setId`,
            {
                replacements: {
                    userId: userBySchoolId.get('20990005'),
                    setId: sets[0].id,
                },
            }
        );
    },

    async down(queryInterface) {
        await queryInterface.sequelize.query(
            `UPDATE question_sets
                SET owner_user_id = NULL
              WHERE owner_user_id IN (
                SELECT user_id FROM users WHERE school_id IN ('20990005', '20990006')
              )`
        );
        await queryInterface.bulkDelete('users', {
            school_id: ['20990005', '20990006'],
        }, {});
    },
};
