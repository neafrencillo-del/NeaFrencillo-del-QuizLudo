const gameInfo = require('../config/game-info');
const questionSetRepository = require('../repositories/question-set.repository');
const sessionRepository = require('../repositories/session.repository');
const playerRepository = require('../repositories/session-player.repository');
const gameplayRepository = require('../repositories/gameplay.repository');
const { pointsFor, DEFAULT_TIME_LIMIT_SECONDS } = require('./points-for');
const competitionRanks = require('../utils/competition-ranks');
const { constraintOf } = require('../errors/db-errors');
const { badRequest, conflict, forbidden, notFound } = require('../errors/app-error');

const NEXT_STATUS = {
  LOBBY: ['RUNNING', 'CLOSED'],
  RUNNING: ['CLOSED'],
  CLOSED: [],
};
const CODE_ATTEMPTS = 5;

function newCode() {
  return String(Math.floor(100000 + Math.random() * 900000));
}

function isAdmin(user) {
  return user.role === 'ADMIN';
}

async function create(questionSetId, user) {
  const questionSet = await questionSetRepository.findById(questionSetId);
  if (!questionSet) {
    throw notFound('QUESTION_SET_NOT_FOUND', `No question set has the id ${questionSetId}.`);
  }
  if (questionSet.owner_user_id !== user.user_id && !isAdmin(user)) {
    throw forbidden('This question set belongs to another host.');
  }
  if (!questionSet.host_id && !isAdmin(user)) {
    throw conflict('HOST_PROFILE_REQUIRED', 'This question set is not linked to a host profile.');
  }

  for (let attempt = 0; attempt < CODE_ATTEMPTS; attempt += 1) {
    try {
      return await sessionRepository.create({
        code: newCode(),
        host_id: questionSet.host_id,
        question_set_id: questionSet.id,
        status: 'LOBBY',
        current_question_index: 0,
        roll_pending: 0,
        created_at: new Date(),
      });
    } catch (error) {
      if (constraintOf(error) !== 'uq_sessions_code') throw error;
    }
  }
  throw conflict('SESSION_CODE_UNAVAILABLE', 'Could not find an unused session code. Try again.');
}

async function findOrFail(code, transaction) {
  const session = await sessionRepository.findByCode(code, transaction);
  if (!session) {
    throw notFound('SESSION_NOT_FOUND', `No session has the code ${code}.`);
  }
  return session;
}

async function get(code) {
  return findOrFail(code);
}

async function changeStatus(code, changes, user) {
  return sessionRepository.transaction(async (transaction) => {
    const session = await findOrFail(code, transaction);
    if (!isAdmin(user)) {
      const host = await sessionRepository.findHostByUserId(user.user_id, transaction);
      if (!host || host.id !== session.host_id) {
        throw forbidden('This game belongs to another host.');
      }
    }

    if (changes.current_position !== undefined) {
      if (session.status !== 'RUNNING') {
        throw conflict('GAME_NOT_RUNNING', 'Questions can only advance while the game is running.');
      }
      const totalQuestions = await gameplayRepository.countQuestions(session.question_set_id, transaction);
      if (session.current_question_index >= totalQuestions) {
        throw conflict('NO_MORE_QUESTIONS', 'This game has no more questions.');
      }
      if (changes.current_position !== session.current_question_index + 1) {
        throw conflict('NOT_NEXT_QUESTION', 'Only the next question may be selected.');
      }
      const now = new Date();
      return sessionRepository.update(session, {
        current_question_index: changes.current_position,
        question_started_at: now,
        q_started_at: now.getTime() / 1000,
      }, transaction);
    }

    const { status } = changes;
    if (!(NEXT_STATUS[session.status] || []).includes(status)) {
      throw conflict(
        'INVALID_STATUS_CHANGE',
        `A ${session.status} game cannot become ${status}.`
      );
    }

    const updateFields = { status };
    if (status === 'RUNNING') {
      const totalQuestions = await gameplayRepository.countQuestions(session.question_set_id, transaction);
      if (totalQuestions === 0) {
        throw conflict('NO_QUESTIONS', 'A game needs at least one question before it can start.');
      }
      const now = new Date();
      updateFields.started_at = now;
      updateFields.current_question_index = 1;
      updateFields.question_started_at = now;
      updateFields.q_started_at = now.getTime() / 1000;
    }
    if (status === 'CLOSED') updateFields.ended_at = new Date();
    return sessionRepository.update(session, updateFields, transaction);
  });
}

async function join(code, nickname, user) {
  try {
    return await sessionRepository.transaction(async (transaction) => {
      const session = await findOrFail(code, transaction);
      const existing = await playerRepository.findBySessionAndUser(
        session.id,
        user.user_id,
        transaction
      );
      if (existing) {
        await playerRepository.update(existing, { last_seen: Date.now() / 1000 }, transaction);
        return { session, player: existing, created: false };
      }
      if (session.status === 'CLOSED') {
        throw conflict('SESSION_ENDED', 'This game has ended.');
      }
      if (session.status !== 'LOBBY') {
        throw conflict('SESSION_NOT_JOINABLE', 'This game has already started.');
      }

      const seatsTaken = await playerRepository.countBySession(session.id, transaction);
      if (seatsTaken >= gameInfo.max_players) {
        throw conflict('SESSION_FULL', 'This game is full.');
      }

      const player = await playerRepository.create({
        session_id: session.id,
        user_id: user.user_id,
        nickname,
        score: 0,
        token_1_pos: 0,
        token_2_pos: 0,
        is_bot: 0,
        last_seen: Date.now() / 1000,
        joined_at: new Date(),
      }, transaction);
      return { session, player, created: true };
    });
  } catch (error) {
    const constraint = constraintOf(error);
    if (constraint === 'uq_session_players_session_user') {
      const session = await sessionRepository.findByCode(code);
      if (!session) throw error;
      const player = await playerRepository.findBySessionAndUser(session.id, user.user_id);
      if (!player) throw error;
      await playerRepository.update(player, { last_seen: Date.now() / 1000 });
      return { session, player, created: false };
    }
    if (constraint === 'uq_session_players_session_nickname') {
      throw conflict('NICKNAME_TAKEN', 'That nickname is already used in this game.');
    }
    throw error;
  }
}

async function listPlayers(code) {
  const session = await findOrFail(code);
  return playerRepository.findAllBySession(session.id);
}

function readChoices(question) {
  const choices = question.choices_json ? JSON.parse(question.choices_json) : [];
  if (!Array.isArray(choices)) {
    throw new TypeError(`Question ${question.id} choices_json must contain an array.`);
  }
  return choices;
}

async function currentQuestion(code) {
  const session = await findOrFail(code);
  if (session.status !== 'RUNNING') {
    throw conflict('GAME_NOT_RUNNING', 'The current question is available only while the game is running.');
  }
  const question = await gameplayRepository.findQuestionAtPosition(
    session.question_set_id,
    session.current_question_index
  );
  if (!question) {
    throw conflict('NO_MORE_QUESTIONS', 'This game has no current question.');
  }
  const timeLimit = question.time_limit_sec || DEFAULT_TIME_LIMIT_SECONDS;
  return {
    session_code: session.code,
    current_position: session.current_question_index,
    question_id: question.id,
    question_text: question.question_text,
    choices: readChoices(question).map((text, choiceId) => ({ choice_id: choiceId, text })),
    time_limit_sec: timeLimit,
    question_started_at: session.question_started_at,
  };
}

async function submitAnswer(code, questionId, choiceId, user) {
  return sessionRepository.transaction(async (transaction) => {
    const session = await findOrFail(code, transaction);
    if (session.status !== 'RUNNING') {
      throw conflict('GAME_NOT_RUNNING', 'Answers are accepted only while the game is running.');
    }
    const player = await playerRepository.findBySessionAndUser(
      session.id,
      user.user_id,
      transaction
    );
    if (!player) {
      throw forbidden('Join this game before submitting an answer.');
    }
    const question = await gameplayRepository.findQuestionAtPosition(
      session.question_set_id,
      session.current_question_index,
      transaction
    );
    if (!question || question.id !== questionId) {
      throw conflict('NOT_CURRENT_QUESTION', 'Answers must be for the current question.');
    }
    const choices = readChoices(question);
    if (choiceId < 0 || choiceId >= choices.length) {
      throw badRequest('INVALID_CHOICE', 'choice_id must identify a choice in the current question.');
    }
    const startedAt = session.question_started_at
      ? new Date(session.question_started_at).getTime()
      : Number.NaN;
    if (!Number.isFinite(startedAt)) {
      throw conflict('QUESTION_TIMER_NOT_STARTED', 'The current question timer has not started.');
    }

    const elapsedMs = Math.max(0, Date.now() - startedAt);
    const isCorrect = choiceId === question.correct_index;
    const points = pointsFor(question, isCorrect, elapsedMs);
    await gameplayRepository.createAnswer({
      session_id: session.id,
      question_id: question.id,
      session_player_id: player.id,
      choice_index: choiceId,
      is_correct: isCorrect ? 1 : 0,
      response_time_ms: Math.min(elapsedMs, 2147483647),
      created_at: new Date(),
    }, transaction);
    if (points > 0) {
      await gameplayRepository.incrementScore(player.id, points, transaction);
    }

    return {
      question_id: question.id,
      choice_id: choiceId,
      is_correct: isCorrect,
      response_time_ms: elapsedMs,
      points_awarded: points,
      total_score: Number(player.score || 0) + points,
    };
  });
}

async function leaderboard(code, limit = 10) {
  const session = await findOrFail(code);
  const rows = await gameplayRepository.findLeaderboard(session.id, limit);
  const ranks = competitionRanks(rows);
  const players = rows.map((row, index) => {
    const score = Number(row.score);
    return {
      player_id: Number(row.player_id),
      nickname: row.nickname,
      score,
      rank: ranks[index],
      completed: Number(row.total_questions) > 0
        && Number(row.answered_questions) === Number(row.total_questions),
    };
  });
  return { session_code: session.code, players };
}

module.exports = {
  create,
  get,
  changeStatus,
  join,
  listPlayers,
  currentQuestion,
  submitAnswer,
  leaderboard,
  newCode,
};
