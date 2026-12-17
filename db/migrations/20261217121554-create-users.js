'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
    async up(queryInterface, Sequelize) {
        await queryInterface.createTable('hosts', {
            id: { type: Sequelize.INTEGER, primaryKey: true, autoIncrement: true },
            username: { type: Sequelize.TEXT, allowNull: true },
            password_hash: { type: Sequelize.TEXT, allowNull: true },
            created_at: { type: Sequelize.DATE, allowNull: true },
        });
        await queryInterface.addConstraint('hosts', {
            type: 'unique',
            name: 'uq_hosts_username',
            fields: ['username'],
        });
    },

    async down(queryInterface) {
        await queryInterface.dropTable('hosts');
    },
};
