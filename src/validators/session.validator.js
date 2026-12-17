const { body, param, query } = require('express-validator');

const codeParam = param('code')
  .matches(/^[1-9][0-9]{5}$/)
  .withMessage('code must be six digits and must not start with 0.');

const createRules = [
  body('question_set_id')
    .exists().withMessage('question_set_id is required.').bail()
    .isInt({ min: 1 }).withMessage('question_set_id must be a positive whole number.').bail()
    .toInt(),
];

const statusRules = [
  codeParam,
  body('status')
    .optional({ values: 'undefined' })
    .isIn(['RUNNING', 'CLOSED']).withMessage('status must be RUNNING or CLOSED.'),
  body('current_position')
    .optional({ values: 'undefined' })
    .isInt({ min: 1 }).withMessage('current_position must be a positive whole number.')
    .toInt(),
  body().custom((_, { req }) => {
    const keys = Object.keys(req.body || {});
    if (keys.length !== 1 || !['status', 'current_position'].includes(keys[0])) {
      throw new Error('Send exactly one of status or current_position.');
    }
    return true;
  }),
];

const joinRules = [
  codeParam,
  body('nickname')
    .exists().withMessage('nickname is required.').bail()
    .isString().withMessage('nickname must be text.').bail()
    .trim()
    .isLength({ min: 2, max: 24 }).withMessage('nickname must be 2 to 24 characters long.'),
];

const leaderboardRules = [
  codeParam,
  query('limit')
    .optional()
    .isInt({ min: 1, max: 50 }).withMessage('limit must be from 1 to 50.')
    .toInt(),
];

module.exports = { codeParam, createRules, statusRules, joinRules, leaderboardRules };
