import { Router } from 'express';
import * as quizController from '../controllers/quizController.js';
import { protect, optionalAuth } from '../middleware/auth.js';
import { isTeacher } from '../middleware/roleAuth.js';
import { validate } from '../middleware/validate.js';
import { quizValidator, mongoIdValidator, paginationValidator } from '../validators/index.js';

const router = Router();

router.get('/published', optionalAuth, paginationValidator, validate, quizController.getPublishedQuizzes);
router.get('/:id/leaderboard', mongoIdValidator, validate, quizController.getQuizLeaderboard);

router.use(protect);

router.get('/', paginationValidator, validate, quizController.getQuizzes);
router.get('/:id', mongoIdValidator, validate, quizController.getQuizById);
router.post('/', isTeacher, quizValidator, validate, quizController.createQuiz);
router.post('/:id/duplicate', isTeacher, mongoIdValidator, validate, quizController.duplicateQuiz);
router.post('/:id/publish', isTeacher, mongoIdValidator, validate, quizController.publishQuiz);
router.post('/:id/schedule', isTeacher, mongoIdValidator, validate, quizController.scheduleQuiz);
router.put('/:id', isTeacher, mongoIdValidator, quizValidator, validate, quizController.updateQuiz);
router.delete('/:id', isTeacher, mongoIdValidator, validate, quizController.deleteQuiz);

export default router;
