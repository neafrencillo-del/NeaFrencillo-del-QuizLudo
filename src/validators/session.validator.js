const { body, param } = require('express-validator');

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
    .exists().withMessage('status is required.').bail()
    .isIn(['RUNNING', 'CLOSED']).withMessage('status must be RUNNING or CLOSED.'),
];

const joinRules = [
  codeParam,
  body('nickname')
    .exists().withMessage('nickname is required.').bail()
    .isString().withMessage('nickname must be text.').bail()
    .trim()
    .isLength({ min: 2, max: 24 }).withMessage('nickname must be 2 to 24 characters long.'),
];

module.exports = { codeParam, createRules, statusRules, joinRules };
