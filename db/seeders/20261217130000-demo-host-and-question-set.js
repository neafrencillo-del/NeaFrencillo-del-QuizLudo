'use strict';

module.exports = {
    async up(queryInterface) {
        const db = queryInterface.sequelize;

        await queryInterface.bulkInsert('users', [
            { school_id: '20990001', full_name: 'Demo Player One', email: 'demo.player.one@example.test', role: 'player' },
            { school_id: '20990002', full_name: 'Demo Player Two', email: 'demo.player.two@example.test', role: 'player' },
            { school_id: '20990003', full_name: 'Demo Player Three', email: 'demo.player.three@example.test', role: 'player' },
            { school_id: '20990004', full_name: 'Demo Player Four', email: 'demo.player.four@example.test', role: 'player' },
        ]);

        await queryInterface.bulkInsert('hosts', [{
            username: '2099-demo-host',
            password_hash: 'demo-only-not-a-real-password',
            created_at: new Date('2026-12-17T12:00:00.000Z'),
        }]);

        const [hosts] = await db.query(
            "SELECT id FROM hosts WHERE username = '2099-demo-host'"
        );
        if (hosts.length !== 1) {
            throw new Error('Expected exactly one demo host after inserting it.');
        }

        await queryInterface.bulkInsert('question_sets', [{
            host_id: hosts[0].id,
            title: 'Demo General Knowledge',
            category: 'General Knowledge',
            description: 'Fictional seed questions for local development.',
            created_at: new Date('2026-12-17T12:01:00.000Z'),
        }]);

        const [sets] = await db.query(
            "SELECT id FROM question_sets WHERE title = 'Demo General Knowledge'"
        );
        if (sets.length !== 1) {
            throw new Error('Expected exactly one demo question set after inserting it.');
        }

        await queryInterface.bulkInsert('questions', [
            {
                question_set_id: sets[0].id,
                question_text: 'Which planet is known as the Red Planet?',
                choices_json: JSON.stringify(['Venus', 'Mars', 'Jupiter', 'Mercury']),
                correct_index: 1,
                time_limit_sec: 20,
            },
            {
                question_set_id: sets[0].id,
                question_text: 'How many sides does a hexagon have?',
                choices_json: JSON.stringify(['Five', 'Six', 'Seven', 'Eight']),
                correct_index: 1,
                time_limit_sec: 20,
            },
            {
                question_set_id: sets[0].id,
                question_text: 'Which ocean is the largest?',
                choices_json: JSON.stringify(['Atlantic', 'Indian', 'Arctic', 'Pacific']),
                correct_index: 3,
                time_limit_sec: 20,
            },
            {
                question_set_id: sets[0].id,
                question_text: 'What is the chemical symbol for water?',
                choices_json: JSON.stringify(['CO2', 'O2', 'H2O', 'NaCl']),
                correct_index: 2,
                time_limit_sec: 20,
            },
        ]);
    },

    async down(queryInterface) {
        const db = queryInterface.sequelize;
        const [hosts] = await db.query(
            "SELECT id FROM hosts WHERE username = '2099-demo-host'"
        );
        const [sets] = await db.query(
            "SELECT id FROM question_sets WHERE title = 'Demo General Knowledge'"
        );

        for (const set of sets) {
            await queryInterface.bulkDelete('questions', { question_set_id: set.id }, {});
        }
        await queryInterface.bulkDelete('question_sets', { title: 'Demo General Knowledge' }, {});
        for (const host of hosts) {
            await queryInterface.bulkDelete('hosts', { id: host.id }, {});
        }
        await queryInterface.bulkDelete('users', {
            school_id: ['20990001', '20990002', '20990003', '20990004'],
        }, {});
    },
};
