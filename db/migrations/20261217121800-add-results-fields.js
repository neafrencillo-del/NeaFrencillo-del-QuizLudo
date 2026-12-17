'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
    async up(queryInterface, Sequelize) {
        await queryInterface.addColumn('sessions', 'started_at', {
            type: Sequelize.DATE,
            allowNull: true,
        });
        await queryInterface.addColumn('sessions', 'ended_at', {
            type: Sequelize.DATE,
            allowNull: true,
        });
        await queryInterface.addColumn('session_players', 'school_id', {
            type: Sequelize.STRING(20),
            allowNull: true,
        });
    },

    async down(queryInterface) {
        await queryInterface.removeColumn('session_players', 'school_id');
        await queryInterface.removeColumn('sessions', 'ended_at');
        await queryInterface.removeColumn('sessions', 'started_at');
    },
};
