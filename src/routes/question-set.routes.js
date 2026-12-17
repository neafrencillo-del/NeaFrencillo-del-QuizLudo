const { Router } = require('express');
const controller = require('../controllers/question-set.controller');
const rules = require('../validators/question-set.validator');
const questionRules = require('../validators/question.validator');
const validate = require('../middlewares/validate');
const requireUser = require('../middlewares/require-user');
const uploadCover = require('../middlewares/upload-cover');

const router = Router();

router.use(requireUser('HOST', 'ADMIN'));
router.get('/', rules.listRules, validate, controller.list);
router.post('/', rules.createRules, validate, controller.create);
router.get('/:id/questions', rules.idParam, questionRules.listRules, validate, controller.listQuestions);
router.post('/:id/questions', rules.idParam, questionRules.createRules, validate, controller.createQuestion);
router.patch('/:id/questions/:questionId', rules.idParam, questionRules.updateRules, validate, controller.updateQuestion);
router.delete('/:id/questions/:questionId', rules.idParam, questionRules.questionIdParam, validate, controller.removeQuestion);
router.put('/:id/cover', rules.idParam, validate, uploadCover, controller.uploadCover);
router.get('/:id', rules.idParam, rules.includeRules, validate, controller.get);
router.patch('/:id', rules.updateRules, validate, controller.update);
router.delete('/:id', rules.idParam, validate, controller.remove);

module.exports = router;
