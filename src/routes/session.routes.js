const { Router } = require('express');
const controller = require('../controllers/session.controller');
const rules = require('../validators/session.validator');
const answerRules = require('../validators/answer.validator');
const validate = require('../middlewares/validate');
const requireUser = require('../middlewares/require-user');

const router = Router();

router.post('/', requireUser('HOST', 'ADMIN'), rules.createRules, validate, controller.create);
router.get('/:code/question', rules.codeParam, validate, controller.currentQuestion);
router.post('/:code/answers', requireUser(), rules.codeParam, answerRules.createRules, validate, controller.submitAnswer);
router.get('/:code/leaderboard', rules.leaderboardRules, validate, controller.leaderboard);
router.get('/:code', rules.codeParam, validate, controller.get);
router.patch('/:code', requireUser('HOST', 'ADMIN'), rules.statusRules, validate, controller.changeStatus);
router.post('/:code/players', requireUser(), rules.joinRules, validate, controller.join);
router.get('/:code/players', rules.codeParam, validate, controller.listPlayers);

module.exports = router;
