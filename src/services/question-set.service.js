const crypto = require('crypto');
const fs = require('fs/promises');
const path = require('path');
const questionSetRepository = require('../repositories/question-set.repository');
const { conflict, forbidden, notFound } = require('../errors/app-error');

const COVER_DIRECTORY = path.join(__dirname, '..', '..', 'uploads', 'covers');
const COVER_URL_PREFIX = '/uploads/covers/';

function isAdmin(user) {
  return user.role === 'ADMIN';
}

function isOwner(questionSet, user) {
  return questionSet.owner_user_id === user.user_id || isAdmin(user);
}

async function findOrFail(id, transaction, lock = false) {
  const questionSet = await questionSetRepository.findById(id, transaction, lock);
  if (!questionSet) {
    throw notFound('QUESTION_SET_NOT_FOUND', `No question set has the id ${id}.`);
  }
  return questionSet;
}

async function findOwnedOrFail(id, user, transaction, lock = false) {
  const questionSet = await findOrFail(id, transaction, lock);
  if (!isOwner(questionSet, user)) {
    throw forbidden('This question set belongs to another host.');
  }
  return questionSet;
}

async function findEditableOrFail(id, user, transaction) {
  const questionSet = await findOwnedOrFail(id, user, transaction, true);
  if (await questionSetRepository.hasSession(questionSet.id, transaction)) {
    throw conflict('QUESTION_SET_IN_USE', 'A question set cannot be changed after a game has used it.');
  }
  return questionSet;
}

function list(user, filters) {
  return questionSetRepository.findAll({
    ...filters,
    ownerUserId: isAdmin(user) ? undefined : user.user_id,
  });
}

async function get(id, user, includeQuestions = false) {
  const questionSet = await findOwnedOrFail(id, user);
  if (includeQuestions) {
    questionSet.setDataValue('questions', await questionSetRepository.findAllQuestionsBySetId(id));
  }
  return questionSet;
}

async function listQuestions(id, user, filters) {
  await findOwnedOrFail(id, user);
  return questionSetRepository.findAndCountQuestionsBySetId(id, filters);
}

async function create(data, user) {
  const host = await questionSetRepository.findHostByUserId(user.user_id);
  if (!host && !isAdmin(user)) {
    throw forbidden('Your account is not linked to a host profile.');
  }
  return questionSetRepository.create({
    ...data,
    host_id: host ? host.id : null,
    owner_user_id: user.user_id,
  });
}

async function update(id, changes, user) {
  return questionSetRepository.transaction(async (transaction) => {
    const questionSet = await findEditableOrFail(id, user, transaction);
    return questionSetRepository.update(questionSet, changes, transaction);
  });
}

async function remove(id, user) {
  let coverUrl;
  await questionSetRepository.transaction(async (transaction) => {
    const questionSet = await findEditableOrFail(id, user, transaction);
    coverUrl = questionSet.cover_url;
    await questionSetRepository.remove(questionSet, transaction);
  });
  await removeCoverFile(id, coverUrl);
}

async function removeCoverFile(questionSetId, coverUrl) {
  const filename = typeof coverUrl === 'string' && coverUrl.startsWith(COVER_URL_PREFIX)
    ? coverUrl.slice(COVER_URL_PREFIX.length)
    : '';
  if (!filename || path.basename(filename) !== filename || !filename.startsWith(`set-${questionSetId}-`)) {
    return;
  }
  try {
    await fs.unlink(path.join(COVER_DIRECTORY, filename));
  } catch (error) {
    if (error.code !== 'ENOENT') {
      console.error('Could not remove a deleted question-set cover:', error);
    }
  }
}

function questionFields(data) {
  const fields = {};
  if (data.question_text !== undefined) fields.question_text = data.question_text;
  if (data.time_limit_sec !== undefined) fields.time_limit_sec = data.time_limit_sec;
  if (data.choices !== undefined) {
    fields.choices_json = JSON.stringify(data.choices.map((choice) => choice.text.trim()));
    fields.correct_index = data.choices.findIndex((choice) => choice.is_correct);
  }
  return fields;
}

async function createQuestion(id, data, user) {
  return questionSetRepository.transaction(async (transaction) => {
    const questionSet = await findEditableOrFail(id, user, transaction);
    return questionSetRepository.createQuestion({
      question_set_id: questionSet.id,
      question_text: data.question_text,
      time_limit_sec: data.time_limit_sec === undefined ? null : data.time_limit_sec,
      ...questionFields(data),
    }, transaction);
  });
}

async function updateQuestion(id, questionId, changes, user) {
  return questionSetRepository.transaction(async (transaction) => {
    const questionSet = await findEditableOrFail(id, user, transaction);
    const question = await questionSetRepository.findQuestionById(questionSet.id, questionId, transaction);
    if (!question) {
      throw notFound('QUESTION_NOT_FOUND', `No question has the id ${questionId} in this set.`);
    }
    return questionSetRepository.updateQuestion(question, questionFields(changes), transaction);
  });
}

async function removeQuestion(id, questionId, user) {
  return questionSetRepository.transaction(async (transaction) => {
    const questionSet = await findEditableOrFail(id, user, transaction);
    const question = await questionSetRepository.findQuestionById(questionSet.id, questionId, transaction);
    if (!question) {
      throw notFound('QUESTION_NOT_FOUND', `No question has the id ${questionId} in this set.`);
    }
    await questionSetRepository.removeQuestion(question, transaction);
  });
}

async function uploadCover(id, file, user) {
  let uploadedPath;
  let oldCoverUrl;
  try {
    const questionSet = await questionSetRepository.transaction(async (transaction) => {
      const questionSet = await findEditableOrFail(id, user, transaction);
      oldCoverUrl = questionSet.cover_url;
      const filename = `set-${questionSet.id}-${crypto.randomUUID()}${file.coverExtension}`;
      uploadedPath = path.join(COVER_DIRECTORY, filename);
      await fs.mkdir(COVER_DIRECTORY, { recursive: true });
      await fs.writeFile(uploadedPath, file.buffer, { flag: 'wx' });
      return questionSetRepository.update(questionSet, {
        cover_url: `${COVER_URL_PREFIX}${filename}`,
      }, transaction);
    });
    await removeCoverFile(id, oldCoverUrl);
    return questionSet;
  } catch (error) {
    if (uploadedPath) {
      try {
        await fs.unlink(uploadedPath);
      } catch (cleanupError) {
        if (cleanupError.code !== 'ENOENT') {
          console.error('Could not remove an uncommitted question-set cover:', cleanupError);
        }
      }
    }
    throw error;
  }
}

module.exports = {
  list,
  get,
  listQuestions,
  create,
  update,
  remove,
  createQuestion,
  updateQuestion,
  removeQuestion,
  uploadCover,
};
