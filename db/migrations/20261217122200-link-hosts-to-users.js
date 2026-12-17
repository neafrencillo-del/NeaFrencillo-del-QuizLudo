'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
    async up(queryInterface, Sequelize) {
        await queryInterface.addColumn('hosts', 'user_id', {
            type: Sequelize.INTEGER,
            allowNull: true,
        });
        await queryInterface.addConstraint('hosts', {
            type: 'foreign key',
            name: 'fk_hosts_user',
            fields: ['user_id'],
            references: { table: 'users', field: 'user_id' },
            onDelete: 'RESTRICT',
        });
        await queryInterface.addConstraint('hosts', {
            type: 'unique',
            name: 'uq_hosts_user',
            fields: ['user_id'],
        });
    },

    async down(queryInterface) {
        await queryInterface.removeConstraint('hosts', 'uq_hosts_user');
        await queryInterface.removeConstraint('hosts', 'fk_hosts_user');
        await queryInterface.removeColumn('hosts', 'user_id');
    },
};
