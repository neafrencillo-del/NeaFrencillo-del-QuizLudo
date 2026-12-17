const { QueryTypes } = require('sequelize');
const { sequelize } = require('../models');

async function findFinishedGamePlayers(since) {
  const sql = `
    SELECT
      s.code AS session_code,
      s.started_at,
      s.ended_at,
      u.school_id,
      p.nickname,
      p.score,
      (
        EXISTS (
          SELECT 1
            FROM questions q
           WHERE q.question_set_id = s.question_set_id
        )
        AND NOT EXISTS (
          SELECT 1
            FROM questions q
           WHERE q.question_set_id = s.question_set_id
             AND NOT EXISTS (
               SELECT 1
                 FROM answers a
                WHERE a.session_id = s.id
                  AND a.session_player_id = p.id
                  AND a.question_id = q.id
             )
        )
      ) AS completed
    FROM sessions s
    JOIN session_players p ON p.session_id = s.id
    JOIN users u ON u.user_id = p.user_id
    WHERE s.status = 'CLOSED'
      AND s.ended_at IS NOT NULL
      AND (CAST(:since AS timestamptz) IS NULL OR s.ended_at > CAST(:since AS timestamptz))
    ORDER BY s.ended_at, p.score DESC
  `;

  return sequelize.query(sql, {
    type: QueryTypes.SELECT,
    replacements: { since: since ? since.toISOString() : null },
  });
}

module.exports = { findFinishedGamePlayers };
