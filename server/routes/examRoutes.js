import { Router } from 'express';
import * as examController from '../controllers/examController.js';
import { protect } from '../middleware/auth.js';
import { isTeacher } from '../middleware/roleAuth.js';
import { validate } from '../middleware/validate.js';
import { examValidator, mongoIdValidator, paginationValidator } from '../validators/index.js';

const router = Router();

router.use(protect);

router.get('/available', examController.getAvailableExams);
router.get('/', paginationValidator, validate, examController.getExams);
router.get('/:id', mongoIdValidator, validate, examController.getExamById);
router.post('/', isTeacher, examValidator, validate, examController.createExam);
router.put('/:id', isTeacher, mongoIdValidator, examValidator, validate, examController.updateExam);
router.delete('/:id', isTeacher, mongoIdValidator, validate, examController.deleteExam);

export default router;
