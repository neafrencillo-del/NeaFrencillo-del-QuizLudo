'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
    async up(queryInterface, Sequelize) {
        await queryInterface.createTable('sessions', {
            id: { type: Sequelize.INTEGER, primaryKey: true, autoIncrement: true },
            code: { type: Sequelize.TEXT, allowNull: true },
            host_id: {
                type: Sequelize.INTEGER,
                allowNull: true,
                references: { model: 'hosts', key: 'id' },
                onDelete: 'RESTRICT',
            },
            question_set_id: {
                type: Sequelize.INTEGER,
                allowNull: true,
                references: { model: 'question_sets', key: 'id' },
                onDelete: 'RESTRICT',
            },
            status: { type: Sequelize.TEXT, allowNull: true },
            current_question_index: { type: Sequelize.INTEGER, allowNull: true },
            q_started_at: { type: Sequelize.DOUBLE, allowNull: true },
            round_winner: { type: Sequelize.INTEGER, allowNull: true },
            roll_pending: { type: Sequelize.INTEGER, allowNull: true },
            roll_deadline: { type: Sequelize.DOUBLE, allowNull: true },
            last_event: { type: Sequelize.TEXT, allowNull: true },
            last_die: { type: Sequelize.INTEGER, allowNull: true },
            winner_nickname: { type: Sequelize.TEXT, allowNull: true },
            created_at: { type: Sequelize.DATE, allowNull: true },
        });

        await queryInterface.addConstraint('sessions', {
            type: 'unique',
            name: 'uq_sessions_code',
            fields: ['code'],
        });
        await queryInterface.addConstraint('sessions', {
            type: 'check',
            name: 'ck_sessions_roll_pending',
            fields: ['roll_pending'],
            where: { roll_pending: { [Sequelize.Op.in]: [0, 1] } },
        });
    },

    async down(queryInterface) {
        await queryInterface.dropTable('sessions');
    },
};
