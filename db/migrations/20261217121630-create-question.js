'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
    async up(queryInterface, Sequelize) {
        await queryInterface.createTable('questions', {
            id: { type: Sequelize.INTEGER, primaryKey: true, autoIncrement: true },
            question_set_id: {
                type: Sequelize.INTEGER,
                allowNull: true,
                references: { model: 'question_sets', key: 'id' },
                onDelete: 'CASCADE',
            },
            question_text: { type: Sequelize.TEXT, allowNull: true },
            choices_json: { type: Sequelize.TEXT, allowNull: true },
            correct_index: { type: Sequelize.INTEGER, allowNull: true },
            time_limit_sec: { type: Sequelize.INTEGER, allowNull: true },
        });
    },

    async down(queryInterface) {
        await queryInterface.dropTable('questions');
    },
};
