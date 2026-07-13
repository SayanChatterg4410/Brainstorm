import { Router } from 'express';
import * as questionController from '../controllers/questionController.js';
import { protect } from '../middleware/auth.js';
import { isTeacher } from '../middleware/roleAuth.js';
import { validate } from '../middleware/validate.js';
import { questionValidator, mongoIdValidator, paginationValidator } from '../validators/index.js';
import { upload } from '../utils/upload.js';

const router = Router();

router.use(protect);

router.get('/', paginationValidator, validate, questionController.getQuestions);
router.get('/export', isTeacher, questionController.exportQuestions);
router.get('/:id', mongoIdValidator, validate, questionController.getQuestionById);
router.post('/', isTeacher, upload.single('image'), questionValidator, validate, questionController.createQuestion);
router.post('/import', isTeacher, upload.single('excel'), questionController.importQuestions);
router.post('/bulk-delete', isTeacher, questionController.bulkDeleteQuestions);
router.put('/:id', isTeacher, mongoIdValidator, upload.single('image'), questionValidator, validate, questionController.updateQuestion);
router.delete('/:id', isTeacher, mongoIdValidator, validate, questionController.deleteQuestion);

export default router;
