const { Op } = require('sequelize');
const { Host, Question, QuestionSet, Session, sequelize } = require('../models');
const { toOffset } = require('../utils/paginate');

function findAll({ ownerUserId, q, page = 1, limit = 10, sort = 'id', order = 'asc' } = {}) {
  const where = {};
  if (ownerUserId !== undefined) where.owner_user_id = ownerUserId;
  if (q) {
    where[Op.or] = ['title', 'category', 'description'].map((field) => ({
      [field]: { [Op.iLike]: `%${q}%` },
    }));
  }
  const offset = toOffset({ page, limit }).offset;
  return QuestionSet.findAndCountAll({
    where,
    limit,
    offset,
    order: [[sort, order]],
  });
}

function findById(id, transaction, lock = false) {
  const options = {};
  if (transaction) options.transaction = transaction;
  if (transaction && lock) options.lock = transaction.LOCK.UPDATE;
  return QuestionSet.findByPk(id, options);
}

function findAllQuestionsBySetId(questionSetId) {
  return Question.findAll({
    where: { question_set_id: questionSetId },
    order: [['id', 'ASC']],
  });
}

function findAndCountQuestionsBySetId(questionSetId, { q, page = 1, limit = 10, sort = 'id', order = 'asc' } = {}) {
  const where = { question_set_id: questionSetId };
  if (q) where.question_text = { [Op.iLike]: `%${q}%` };
  const offset = toOffset({ page, limit }).offset;
  return Question.findAndCountAll({
    where,
    limit,
    offset,
    order: [[sort, order]],
  });
}

function hasSession(questionSetId, transaction) {
  return Session.findOne({
    attributes: ['id'],
    where: { question_set_id: questionSetId },
    ...(transaction ? { transaction } : {}),
  });
}

function create(data) {
  return QuestionSet.create(data);
}

function update(questionSet, changes, transaction) {
  return questionSet.update(changes, transaction ? { transaction } : {});
}

function remove(questionSet, transaction) {
  return questionSet.destroy(transaction ? { transaction } : {});
}

function createQuestion(data, transaction) {
  return Question.create(data, { transaction });
}

function findQuestionById(questionSetId, questionId, transaction) {
  return Question.findOne({
    where: { id: questionId, question_set_id: questionSetId },
    transaction,
  });
}

function updateQuestion(question, changes, transaction) {
  return question.update(changes, { transaction });
}

function removeQuestion(question, transaction) {
  return question.destroy({ transaction });
}

function transaction(work) {
  return sequelize.transaction(work);
}

function findHostByUserId(userId) {
  return Host.findOne({ where: { user_id: userId } });
}

module.exports = {
  findAll,
  findById,
  findAllQuestionsBySetId,
  findAndCountQuestionsBySetId,
  hasSession,
  create,
  update,
  remove,
  createQuestion,
  findQuestionById,
  updateQuestion,
  removeQuestion,
  transaction,
  findHostByUserId,
};
