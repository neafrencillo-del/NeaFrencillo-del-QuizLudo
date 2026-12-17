const { QuestionSet } = require('../models');

function findAll() {
  return QuestionSet.findAll({ order: [['id', 'ASC']] });
}

function findAllByOwner(ownerUserId) {
  return QuestionSet.findAll({
    where: { owner_user_id: ownerUserId },
    order: [['id', 'ASC']],
  });
}

function findById(id) {
  return QuestionSet.findByPk(id);
}

function create(data) {
  return QuestionSet.create(data);
}

function update(questionSet, changes) {
  return questionSet.update(changes);
}

function remove(questionSet) {
  return questionSet.destroy();
}

module.exports = { findAll, findAllByOwner, findById, create, update, remove };
