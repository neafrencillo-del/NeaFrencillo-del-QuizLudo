const { QueryTypes } = require('sequelize');
const { Answer, Question, SessionPlayer, sequelize } = require('../models');

function countQuestions(questionSetId, transaction) {
  return Question.count({
    where: { question_set_id: questionSetId },
    ...(transaction ? { transaction } : {}),
  });
}

function findQuestionAtPosition(questionSetId, position, transaction) {
  return Question.findOne({
    where: { question_set_id: questionSetId },
    order: [['id', 'ASC']],
    offset: position - 1,
    ...(transaction ? { transaction } : {}),
  });
}

function createAnswer(data, transaction) {
  return Answer.create(data, { transaction });
}

function incrementScore(playerId, points, transaction) {
  return SessionPlayer.increment('score', {
    by: points,
    where: { id: playerId },
    transaction,
  });
}

function findLeaderboard(sessionId, limit) {
  return sequelize.query(`
    SELECT
      player.id AS player_id,
      player.nickname,
      COALESCE(player.score, 0)::int AS score,
      COUNT(DISTINCT answer.question_id)::int AS answered_questions,
      (
        SELECT COUNT(*)::int
          FROM questions
         WHERE question_set_id = session.question_set_id
      ) AS total_questions
    FROM sessions AS session
    JOIN session_players AS player ON player.session_id = session.id
    LEFT JOIN answers AS answer
      ON answer.session_id = session.id
     AND answer.session_player_id = player.id
    WHERE session.id = :sessionId
    GROUP BY player.id, session.question_set_id
    ORDER BY COALESCE(player.score, 0) DESC, player.nickname ASC, player.id ASC
    LIMIT :limit
  `, {
    replacements: { sessionId, limit },
    type: QueryTypes.SELECT,
  });
}

module.exports = {
  countQuestions,
  findQuestionAtPosition,
  createAnswer,
  incrementScore,
  findLeaderboard,
};
