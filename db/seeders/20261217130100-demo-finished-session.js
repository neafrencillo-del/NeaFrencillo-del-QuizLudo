'use strict';

module.exports = {
    async up(queryInterface) {
        const db = queryInterface.sequelize;
        const [hosts] = await db.query(
            "SELECT id FROM hosts WHERE username = '2099-demo-host'"
        );
        const [sets] = await db.query(
            "SELECT id FROM question_sets WHERE title = 'Demo General Knowledge'"
        );
        if (hosts.length !== 1 || sets.length !== 1) {
            throw new Error('The demo host and question set must be seeded first.');
        }
        const [users] = await db.query(
            `SELECT user_id, school_id
               FROM users
              WHERE school_id IN (:schoolIds)`,
            { replacements: { schoolIds: ['20990001', '20990002', '20990003', '20990004'] } }
        );
        if (users.length !== 4) {
            throw new Error('Expected all four demo users before creating the session players.');
        }
        const userBySchoolId = new Map(users.map((user) => [user.school_id, user.user_id]));

        const startedAt = new Date('2026-12-17T12:10:00.000Z');
        const endedAt = new Date('2026-12-17T12:14:00.000Z');
        const endedAtSeconds = endedAt.getTime() / 1000;
        const sessionCode = '209917';

        await queryInterface.bulkInsert('sessions', [{
            code: sessionCode,
            host_id: hosts[0].id,
            question_set_id: sets[0].id,
            status: 'CLOSED',
            started_at: startedAt,
            ended_at: endedAt,
            current_question_index: 4,
            q_started_at: startedAt.getTime() / 1000,
            roll_pending: 0,
            last_event: JSON.stringify({ type: 'GAME_ENDED', ended_at: endedAt.toISOString() }),
            last_die: 6,
            winner_nickname: 'Comet',
            created_at: startedAt,
        }]);

        const [sessions] = await db.query(
            'SELECT id FROM sessions WHERE code = :code',
            { replacements: { code: sessionCode } }
        );
        if (sessions.length !== 1) {
            throw new Error('Expected exactly one demo session after inserting it.');
        }
        const sessionId = sessions[0].id;

        await queryInterface.bulkInsert('session_players', [
            { session_id: sessionId, user_id: userBySchoolId.get('20990001'), nickname: 'Comet', color: 'blue', score: 4, token_1_pos: 28, token_2_pos: 20, is_bot: 0, last_seen: endedAtSeconds, joined_at: startedAt },
            { session_id: sessionId, user_id: userBySchoolId.get('20990002'), nickname: 'Nova', color: 'red', score: 3, token_1_pos: 24, token_2_pos: 12, is_bot: 0, last_seen: endedAtSeconds, joined_at: startedAt },
            { session_id: sessionId, user_id: userBySchoolId.get('20990003'), nickname: 'Orbit', color: 'green', score: 3, token_1_pos: 21, token_2_pos: 14, is_bot: 0, last_seen: endedAtSeconds, joined_at: startedAt },
            { session_id: sessionId, user_id: userBySchoolId.get('20990004'), nickname: 'Early Exit', color: 'yellow', score: 1, token_1_pos: 7, token_2_pos: 2, is_bot: 0, last_seen: endedAtSeconds, joined_at: startedAt },
        ]);

        const [players] = await db.query(
            'SELECT id, nickname FROM session_players WHERE session_id = :sessionId',
            { replacements: { sessionId } }
        );
        const playerByNickname = new Map(players.map((player) => [player.nickname, player.id]));
        if (players.length !== 4 || !playerByNickname.has('Comet')) {
            throw new Error('Expected all four demo players after inserting them.');
        }

        await db.query(
            `UPDATE sessions
                SET round_winner = :winnerId
              WHERE id = :sessionId`,
            { replacements: { winnerId: playerByNickname.get('Comet'), sessionId } }
        );

        const [questions] = await db.query(
            'SELECT id, correct_index FROM questions WHERE question_set_id = :setId ORDER BY id',
            { replacements: { setId: sets[0].id } }
        );
        const answerRows = [];
        for (const nickname of ['Comet', 'Nova', 'Orbit']) {
            questions.forEach((question, index) => {
                answerRows.push({
                    session_id: sessionId,
                    question_id: question.id,
                    session_player_id: playerByNickname.get(nickname),
                    choice_index: question.correct_index,
                    is_correct: 1,
                    response_time_ms: 4200 + index * 700,
                    created_at: new Date(startedAt.getTime() + (index + 1) * 30000),
                });
            });
        }
        answerRows.push({
            session_id: sessionId,
            question_id: questions[0].id,
            session_player_id: playerByNickname.get('Early Exit'),
            choice_index: 0,
            is_correct: 0,
            response_time_ms: 12000,
            created_at: new Date(startedAt.getTime() + 30000),
        });
        await queryInterface.bulkInsert('answers', answerRows);
    },

    async down(queryInterface) {
        const [sessions] = await queryInterface.sequelize.query(
            "SELECT id FROM sessions WHERE code = '209917'"
        );
        for (const session of sessions) {
            await queryInterface.bulkDelete('answers', { session_id: session.id }, {});
            await queryInterface.bulkDelete('session_players', { session_id: session.id }, {});
            await queryInterface.bulkDelete('sessions', { id: session.id }, {});
        }
    },
};
