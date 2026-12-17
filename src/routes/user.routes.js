const { Router } = require('express');
const controller = require('../controllers/user.controller');
const rules = require('../validators/user.validator');
const validate = require('../middlewares/validate');
const requireUser = require('../middlewares/require-user');

const router = Router();

router.use(requireUser('ADMIN'));
router.get('/', controller.list);
router.patch('/:id/role', rules.roleRules, validate, controller.changeRole);

module.exports = router;
