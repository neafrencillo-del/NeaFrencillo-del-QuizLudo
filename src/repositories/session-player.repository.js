const { SessionPlayer } = require('../models');

function findBySessionAndUser(sessionId, userId, transaction) {
  return SessionPlayer.findOne({
    where: { session_id: sessionId, user_id: userId },
    ...(transaction ? { transaction } : {}),
  });
}

function countBySession(sessionId, transaction) {
  return SessionPlayer.count({
    where: { session_id: sessionId },
    ...(transaction ? { transaction } : {}),
  });
}

function findAllBySession(sessionId) {
  return SessionPlayer.findAll({
    attributes: ['nickname', 'score'],
    where: { session_id: sessionId },
    order: [['joined_at', 'ASC'], ['id', 'ASC']],
  });
}

function create(data, transaction) {
  return SessionPlayer.create(data, transaction ? { transaction } : {});
}

function update(player, changes, transaction) {
  return player.update(changes, transaction ? { transaction } : {});
}

module.exports = { findBySessionAndUser, countBySession, findAllBySession, create, update };
