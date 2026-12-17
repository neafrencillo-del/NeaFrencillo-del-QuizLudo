const { body, param } = require('express-validator');

const idParam = param('id')
  .isInt({ min: 1 }).withMessage('id must be a positive whole number.')
  .toInt();

const roleRules = [
  idParam,
  body('role')
    .exists().withMessage('role is required.').bail()
    .isIn(['PLAYER', 'HOST', 'ADMIN']).withMessage('role must be PLAYER, HOST or ADMIN.'),
];

module.exports = { idParam, roleRules };
