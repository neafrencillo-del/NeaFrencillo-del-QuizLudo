'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
    async up(queryInterface) {
        await queryInterface.addConstraint('sessions', {
            type: 'foreign key',
            name: 'fk_sessions_round_winner',
            fields: ['round_winner'],
            references: { table: 'session_players', field: 'id' },
            onDelete: 'SET NULL',
        });
    },

    async down(queryInterface) {
        await queryInterface.removeConstraint('sessions', 'fk_sessions_round_winner');
    },
};