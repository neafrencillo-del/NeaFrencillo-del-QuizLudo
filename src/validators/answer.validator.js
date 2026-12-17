const { body } = require('express-validator');

const createRules = [
  body('question_id')
    .exists().withMessage('question_id is required.').bail()
    .isInt({ min: 1 }).withMessage('question_id must be a positive whole number.').bail()
    .toInt(),
  body('choice_id')
    .exists().withMessage('choice_id is required.').bail()
    .isInt({ min: 0 }).withMessage('choice_id must be a non-negative whole number.').bail()
    .toInt(),
  body().custom((_, { req }) => {
    const keys = Object.keys(req.body || {});
    if (keys.length !== 2 || keys.some((key) => !['question_id', 'choice_id'].includes(key))) {
      throw new Error('Only question_id and choice_id may be sent.');
    }
    return true;
  }),
];

module.exports = { createRules };
