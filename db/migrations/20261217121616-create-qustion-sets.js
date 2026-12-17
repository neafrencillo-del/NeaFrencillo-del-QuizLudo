'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
    async up(queryInterface, Sequelize) {
        await queryInterface.createTable('question_sets', {
            id: { type: Sequelize.INTEGER, primaryKey: true, autoIncrement: true },
            host_id: {
                type: Sequelize.INTEGER,
                allowNull: true,
                references: { model: 'hosts', key: 'id' },
                onDelete: 'SET NULL',
            },
            title: { type: Sequelize.TEXT, allowNull: true },
            category: { type: Sequelize.TEXT, allowNull: true },
            description: { type: Sequelize.TEXT, allowNull: true },
            created_at: { type: Sequelize.DATE, allowNull: true },
        });
    },

    async down(queryInterface) {
        await queryInterface.dropTable('question_sets');
    },
};
