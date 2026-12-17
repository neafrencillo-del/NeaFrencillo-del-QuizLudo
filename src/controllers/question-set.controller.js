const { matchedData } = require('express-validator');
const questionSetService = require('../services/question-set.service');
const { envelope } = require('../utils/paginate');
const questionToJson = require('../utils/question-json');

function toJson(questionSet) {
  const result = {
    id: questionSet.id,
    title: questionSet.title,
    category: questionSet.category,
    description: questionSet.description,
    cover_url: questionSet.cover_url,
    created_at: questionSet.created_at,
  };
  if (questionSet.getDataValue('questions')) {
    result.questions = questionSet.getDataValue('questions').map(questionToJson);
  }
  return result;
}

async function list(req, res) {
  const pagination = matchedData(req, { locations: ['query'] });
  const { rows, count } = await questionSetService.list(req.user, pagination);
  res.status(200).json(envelope(rows.map(toJson), count, pagination));
}

async function get(req, res) {
  const { id } = matchedData(req, { locations: ['params'] });
  const { include } = matchedData(req, { locations: ['query'] });
  const questionSet = await questionSetService.get(id, req.user, include === 'questions');
  res.status(200).json(toJson(questionSet));
}

async function listQuestions(req, res) {
  const { id } = matchedData(req, { locations: ['params'] });
  const pagination = matchedData(req, { locations: ['query'] });
  const { rows, count } = await questionSetService.listQuestions(id, req.user, pagination);
  res.status(200).json(envelope(rows.map(questionToJson), count, pagination));
}

async function createQuestion(req, res) {
  const { id } = matchedData(req, { locations: ['params'] });
  const question = await questionSetService.createQuestion(id, req.body, req.user);
  res.status(201).json(questionToJson(question));
}

async function updateQuestion(req, res) {
  const { id } = matchedData(req, { locations: ['params'] });
  const { questionId } = matchedData(req, { locations: ['params'] });
  const question = await questionSetService.updateQuestion(id, questionId, req.body, req.user);
  res.status(200).json(questionToJson(question));
}

async function removeQuestion(req, res) {
  const { id, questionId } = matchedData(req, { locations: ['params'] });
  await questionSetService.removeQuestion(id, questionId, req.user);
  res.status(204).end();
}

async function create(req, res) {
  const data = matchedData(req, { locations: ['body'] });
  const questionSet = await questionSetService.create(data, req.user);
  res.status(201).json(toJson(questionSet));
}

async function update(req, res) {
  const { id } = matchedData(req, { locations: ['params'] });
  const changes = matchedData(req, { locations: ['body'] });
  const questionSet = await questionSetService.update(id, changes, req.user);
  res.status(200).json(toJson(questionSet));
}

async function remove(req, res) {
  const { id } = matchedData(req, { locations: ['params'] });
  await questionSetService.remove(id, req.user);
  res.status(204).end();
}

async function uploadCover(req, res) {
  const { id } = matchedData(req, { locations: ['params'] });
  const questionSet = await questionSetService.uploadCover(id, req.file, req.user);
  res.status(200).json(toJson(questionSet));
}

module.exports = {
  list,
  get,
  listQuestions,
  createQuestion,
  updateQuestion,
  removeQuestion,
  create,
  update,
  remove,
  uploadCover,
};
