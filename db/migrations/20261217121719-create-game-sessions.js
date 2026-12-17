'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
    async up(queryInterface, Sequelize) {
        await queryInterface.createTable('session_players', {
            id: { type: Sequelize.INTEGER, primaryKey: true, autoIncrement: true },
            session_id: {
                type: Sequelize.INTEGER,
                allowNull: true,
                references: { model: 'sessions', key: 'id' },
                onDelete: 'CASCADE',
            },
            nickname: { type: Sequelize.TEXT, allowNull: true },
            color: { type: Sequelize.TEXT, allowNull: true },
            score: { type: Sequelize.INTEGER, allowNull: true },
            token_1_pos: { type: Sequelize.INTEGER, allowNull: true },
            token_2_pos: { type: Sequelize.INTEGER, allowNull: true },
            is_bot: { type: Sequelize.INTEGER, allowNull: true },
            last_seen: { type: Sequelize.DOUBLE, allowNull: true },
            joined_at: { type: Sequelize.DATE, allowNull: true },
        });

        await queryInterface.addConstraint('session_players', {
            type: 'unique',
            name: 'uq_session_players_session_nickname',
            fields: ['session_id', 'nickname'],
        });
        await queryInterface.addConstraint('session_players', {
            type: 'check',
            name: 'ck_session_players_token_1_pos',
            fields: ['token_1_pos'],
            where: { token_1_pos: { [Sequelize.Op.between]: [0, 28] } },
        });
        await queryInterface.addConstraint('session_players', {
            type: 'check',
            name: 'ck_session_players_token_2_pos',
            fields: ['token_2_pos'],
            where: { token_2_pos: { [Sequelize.Op.between]: [0, 28] } },
        });
        await queryInterface.addConstraint('session_players', {
            type: 'check',
            name: 'ck_session_players_is_bot',
            fields: ['is_bot'],
            where: { is_bot: { [Sequelize.Op.in]: [0, 1] } },
        });
    },

    async down(queryInterface) {
        await queryInterface.dropTable('session_players');
    },
};
