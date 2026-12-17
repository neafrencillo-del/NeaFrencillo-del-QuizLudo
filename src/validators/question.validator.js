const { body, param, query } = require('express-validator');
const { pageRules, sortRules } = require('./list.validator');

const questionIdParam = param('questionId')
  .isInt({ min: 1 })
  .withMessage('questionId must be a positive whole number.')
  .toInt();

const questionText = (required) => {
  const chain = body('question_text');
  if (required) {
    chain.exists().withMessage('question_text is required.').bail();
  } else {
    chain.optional({ values: 'undefined' });
  }
  return chain
    .isString().withMessage('question_text must be text.').bail()
    .trim()
    .isLength({ min: 3, max: 500 }).withMessage('question_text must be 3 to 500 characters long.');
};

const choices = (required) => {
  const chain = body('choices');
  if (required) {
    chain.exists().withMessage('choices are required.').bail();
  } else {
    chain.optional({ values: 'undefined' });
  }
  return chain
    .isArray({ min: 2, max: 6 })
    .withMessage('choices must contain 2 to 6 options.')
    .bail()
    .custom((options) => options.every((option) =>
      option
      && typeof option === 'object'
      && !Array.isArray(option)
      && typeof option.text === 'string'
      && option.text.trim().length > 0
      && typeof option.is_correct === 'boolean'
      && Object.keys(option).every((key) => ['text', 'is_correct'].includes(key))
    ) && options.filter((option) => option.is_correct).length === 1)
    .withMessage('choices must contain exactly one correct option, each with text and is_correct.');
};

const timeLimit = body('time_limit_sec')
  .optional({ values: 'undefined' })
  .isInt({ min: 1 })
  .withMessage('time_limit_sec must be a positive whole number.')
  .toInt();

function allowOnlyFields(fields, message) {
  return body().custom((_, { req }) => {
    if (Object.keys(req.body || {}).some((key) => !fields.includes(key))) {
      throw new Error(message);
    }
    return true;
  });
}

const listRules = [
  ...pageRules,
  ...sortRules(['id', 'question_text', 'time_limit_sec']),
  query('q').optional().isString().withMessage('q must be text.').bail().trim(),
];

const createRules = [
  questionText(true),
  choices(true),
  timeLimit,
  allowOnlyFields(
    ['question_text', 'choices', 'time_limit_sec'],
    'Only question_text, choices, and time_limit_sec may be sent.'
  ),
];
const updateRules = [
  questionIdParam,
  questionText(false),
  choices(false),
  timeLimit,
  body().custom((_, { req }) => {
    const allowed = ['question_text', 'choices', 'time_limit_sec'];
    const keys = Object.keys(req.body || {});
    if (!keys.some((key) => allowed.includes(key))) {
      throw new Error('Send at least one of question_text, choices, or time_limit_sec.');
    }
    if (keys.some((key) => !allowed.includes(key))) {
      throw new Error('Only question_text, choices, and time_limit_sec may be changed.');
    }
    return true;
  }),
];

module.exports = { questionIdParam, listRules, createRules, updateRules };
