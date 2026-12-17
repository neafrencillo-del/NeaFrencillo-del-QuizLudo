'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.addColumn('sessions', 'question_started_at', {
      type: Sequelize.DATE,
      allowNull: true,
    });
    await queryInterface.addConstraint('answers', {
      type: 'unique',
      name: 'uq_answers_session_player_question',
      fields: ['session_player_id', 'question_id'],
    });
  },

  async down(queryInterface) {
    await queryInterface.removeConstraint('answers', 'uq_answers_session_player_question');
    await queryInterface.removeColumn('sessions', 'question_started_at');
  },
};
