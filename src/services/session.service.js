const gameInfo = require('../config/game-info');
const questionSetRepository = require('../repositories/question-set.repository');
const sessionRepository = require('../repositories/session.repository');
const playerRepository = require('../repositories/session-player.repository');
const { constraintOf } = require('../errors/db-errors');
const { conflict, forbidden, notFound } = require('../errors/app-error');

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

async function changeStatus(code, status, user) {
  return sessionRepository.transaction(async (transaction) => {
    const session = await findOrFail(code, transaction);
    if (!isAdmin(user)) {
      const host = await sessionRepository.findHostByUserId(user.user_id);
      if (!host || host.id !== session.host_id) {
        throw forbidden('This game belongs to another host.');
      }
    }
    if (!(NEXT_STATUS[session.status] || []).includes(status)) {
      throw conflict(
        'INVALID_STATUS_CHANGE',
        `A ${session.status} game cannot become ${status}.`
      );
    }

    const changes = { status };
    if (status === 'RUNNING') {
      const now = new Date();
      changes.started_at = now;
      changes.q_started_at = now.getTime() / 1000;
    }
    if (status === 'CLOSED') changes.ended_at = new Date();
    return sessionRepository.update(session, changes, transaction);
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

module.exports = { create, get, changeStatus, join, listPlayers, newCode };
