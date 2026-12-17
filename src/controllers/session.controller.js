const { matchedData } = require('express-validator');
const sessionService = require('../services/session.service');

function sessionToJson(session) {
  return {
    code: session.code,
    status: session.status,
    question_set_id: session.question_set_id,
    current_question_index: session.current_question_index,
    started_at: session.started_at,
    ended_at: session.ended_at,
    created_at: session.created_at,
  };
}

async function create(req, res) {
  const { question_set_id: questionSetId } = matchedData(req, { locations: ['body'] });
  const session = await sessionService.create(questionSetId, req.user);
  res.status(201).json(sessionToJson(session));
}

async function get(req, res) {
  const { code } = matchedData(req, { locations: ['params'] });
  const session = await sessionService.get(code);
  res.status(200).json(sessionToJson(session));
}

async function changeStatus(req, res) {
  const { code, status } = matchedData(req);
  const session = await sessionService.changeStatus(code, status, req.user);
  res.status(200).json(sessionToJson(session));
}

async function join(req, res) {
  const { code, nickname } = matchedData(req);
  const result = await sessionService.join(code, nickname, req.user);
  res.status(result.created ? 201 : 200).json({
    player_id: result.player.id,
    nickname: result.player.nickname,
    score: result.player.score,
    rejoined: !result.created,
    session: {
      code: result.session.code,
      status: result.session.status,
      current_question_index: result.session.current_question_index,
    },
  });
}

async function listPlayers(req, res) {
  const { code } = matchedData(req, { locations: ['params'] });
  const players = await sessionService.listPlayers(code);
  res.status(200).json(players.map((player) => ({
    nickname: player.nickname,
    score: player.score,
  })));
}

module.exports = { create, get, changeStatus, join, listPlayers };
