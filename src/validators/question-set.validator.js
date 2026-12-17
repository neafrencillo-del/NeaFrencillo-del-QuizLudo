const { body, param } = require('express-validator');

const idParam = param('id')
  .isInt({ min: 1 })
  .withMessage('id must be a positive whole number.')
  .toInt();

const updateIdParam = param('id')
  .isInt({ min: 1 })
  .withMessage('id must be a positive whole number.')
  .toInt()
  .custom((id, { req }) => {
    const allowed = ['title', 'category', 'description'];
    const keys = Object.keys(req.body || {});
    if (!keys.some((key) => allowed.includes(key))) {
      throw new Error('Send at least one of title, category, or description.');
    }
    if (keys.some((key) => !allowed.includes(key))) {
      throw new Error('Only title, category, and description may be changed.');
    }
    return true;
  });

const title = (required) => {
  const chain = body('title');
  if (required) {
    chain.exists().withMessage('title is required.').bail();
  } else {
    chain.optional({ values: 'undefined' });
  }
  return chain
    .isString().withMessage('title must be text.').bail()
    .trim()
    .isLength({ min: 3 }).withMessage('title must be at least 3 characters long.');
};

const optionalText = (field) => body(field)
  .optional({ values: 'undefined' })
  .custom((value) => value === null || typeof value === 'string')
  .withMessage(`${field} must be text or null.`)
  .bail()
  .customSanitizer((value) => typeof value === 'string' ? value.trim() : value);

const createRules = [
  title(true),
  optionalText('category'),
  optionalText('description'),
];

const updateRules = [
  updateIdParam,
  title(false),
  optionalText('category'),
  optionalText('description'),
];

module.exports = { idParam, createRules, updateRules };
