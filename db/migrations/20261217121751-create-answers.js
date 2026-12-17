'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
    async up(queryInterface, Sequelize) {
        await queryInterface.createTable('answers', {
            id: { type: Sequelize.INTEGER, primaryKey: true, autoIncrement: true },
            session_id: {
                type: Sequelize.INTEGER,
                allowNull: true,
                references: { model: 'sessions', key: 'id' },
                onDelete: 'CASCADE',
            },
            question_id: {
                type: Sequelize.INTEGER,
                allowNull: true,
                references: { model: 'questions', key: 'id' },
                onDelete: 'CASCADE',
            },
            session_player_id: {
                type: Sequelize.INTEGER,
                allowNull: true,
                references: { model: 'session_players', key: 'id' },
                onDelete: 'CASCADE',
            },
            choice_index: { type: Sequelize.INTEGER, allowNull: true },
            is_correct: { type: Sequelize.INTEGER, allowNull: true },
            response_time_ms: { type: Sequelize.INTEGER, allowNull: true },
            created_at: { type: Sequelize.DATE, allowNull: true },
        });

        await queryInterface.addConstraint('answers', {
            type: 'check',
            name: 'ck_answers_is_correct',
            fields: ['is_correct'],
            where: { is_correct: { [Sequelize.Op.in]: [0, 1] } },
        });
    },

    async down(queryInterface) {
        await queryInterface.dropTable('answers');
    },
};
