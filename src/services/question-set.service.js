const questionSetRepository = require('../repositories/question-set.repository');
const { forbidden, notFound } = require('../errors/app-error');

function isAdmin(user) {
  return user.role === 'ADMIN';
}

function isOwner(questionSet, user) {
  return questionSet.owner_user_id === user.user_id || isAdmin(user);
}

async function findOrFail(id) {
  const questionSet = await questionSetRepository.findById(id);
  if (!questionSet) {
    throw notFound('QUESTION_SET_NOT_FOUND', `No question set has the id ${id}.`);
  }
  return questionSet;
}

function list(user) {
  return isAdmin(user)
    ? questionSetRepository.findAll()
    : questionSetRepository.findAllByOwner(user.user_id);
}

async function get(id, user) {
  const questionSet = await findOrFail(id);
  if (!isOwner(questionSet, user)) {
    throw forbidden('This question set belongs to another host.');
  }
  return questionSet;
}

function create(data, user) {
  return questionSetRepository.create({
    ...data,
    owner_user_id: user.user_id,
  });
}

async function update(id, changes, user) {
  const questionSet = await findOrFail(id);
  if (!isOwner(questionSet, user)) {
    throw forbidden('This question set belongs to another host.');
  }
  return questionSetRepository.update(questionSet, changes);
}

async function remove(id, user) {
  const questionSet = await findOrFail(id);
  if (!isOwner(questionSet, user)) {
    throw forbidden('This question set belongs to another host.');
  }
  await questionSetRepository.remove(questionSet);
}

module.exports = { list, get, create, update, remove };
