'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
    async up(queryInterface, Sequelize) {
        await queryInterface.addColumn('question_sets', 'owner_user_id', {
            type: Sequelize.INTEGER,
            allowNull: true,
        });
        await queryInterface.addConstraint('question_sets', {
            type: 'foreign key',
            name: 'fk_question_sets_owner_user',
            fields: ['owner_user_id'],
            references: { table: 'users', field: 'user_id' },
            onDelete: 'RESTRICT',
        });
    },

    async down(queryInterface) {
        await queryInterface.removeConstraint('question_sets', 'fk_question_sets_owner_user');
        await queryInterface.removeColumn('question_sets', 'owner_user_id');
    },
};
