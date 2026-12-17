const { Host, Session, sequelize } = require('../models');

function findByCode(code, transaction) {
  return Session.findOne({
    where: { code },
    ...(transaction ? { transaction, lock: transaction.LOCK.UPDATE } : {}),
  });
}

function findHostByUserId(userId, transaction) {
  return Host.findOne({
    where: { user_id: userId },
    ...(transaction ? { transaction } : {}),
  });
}

function create(data, transaction) {
  return Session.create(data, transaction ? { transaction } : {});
}

function update(session, changes, transaction) {
  return session.update(changes, transaction ? { transaction } : {});
}

function transaction(work) {
  return sequelize.transaction(work);
}

module.exports = { findByCode, findHostByUserId, create, update, transaction };
