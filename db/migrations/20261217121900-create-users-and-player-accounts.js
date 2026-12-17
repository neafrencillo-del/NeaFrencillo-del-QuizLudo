'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
    async up(queryInterface, Sequelize) {
        await queryInterface.createTable('users', {
            user_id: { type: Sequelize.INTEGER, primaryKey: true, autoIncrement: true },
            school_id: { type: Sequelize.STRING(20), allowNull: false },
            full_name: { type: Sequelize.TEXT, allowNull: true },
            email: { type: Sequelize.STRING(254), allowNull: true },
            role: { type: Sequelize.STRING(20), allowNull: false },
        });

        await queryInterface.addConstraint('users', {
            type: 'unique',
            name: 'uq_users_school_id',
            fields: ['school_id'],
        });
        await queryInterface.addConstraint('users', {
            type: 'unique',
            name: 'uq_users_email',
            fields: ['email'],
        });

        await queryInterface.addColumn('session_players', 'user_id', {
            type: Sequelize.INTEGER,
            allowNull: true,
        });
        await queryInterface.addConstraint('session_players', {
            type: 'foreign key',
            name: 'fk_session_players_user',
            fields: ['user_id'],
            references: { table: 'users', field: 'user_id' },
            onDelete: 'RESTRICT',
        });

        await queryInterface.sequelize.query(`
            INSERT INTO users (school_id, role)
            SELECT DISTINCT school_id, 'player'
              FROM session_players
             WHERE school_id IS NOT NULL
            ON CONFLICT (school_id) DO NOTHING
        `);
        await queryInterface.sequelize.query(`
            UPDATE session_players AS p
               SET user_id = u.user_id
              FROM users AS u
             WHERE p.school_id = u.school_id
               AND p.user_id IS NULL
        `);

        await queryInterface.addConstraint('session_players', {
            type: 'unique',
            name: 'uq_session_players_session_user',
            fields: ['session_id', 'user_id'],
        });
        await queryInterface.removeColumn('session_players', 'school_id');
    },

    async down(queryInterface, Sequelize) {
        await queryInterface.addColumn('session_players', 'school_id', {
            type: Sequelize.STRING(20),
            allowNull: true,
        });
        await queryInterface.sequelize.query(`
            UPDATE session_players AS p
               SET school_id = u.school_id
              FROM users AS u
             WHERE p.user_id = u.user_id
        `);
        await queryInterface.removeConstraint('session_players', 'uq_session_players_session_user');
        await queryInterface.removeConstraint('session_players', 'fk_session_players_user');
        await queryInterface.removeColumn('session_players', 'user_id');
        await queryInterface.dropTable('users');
    },
};
