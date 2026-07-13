import { Router } from 'express';
import * as attemptController from '../controllers/attemptController.js';
import { protect } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { submitAnswerValidator, mongoIdValidator, paginationValidator } from '../validators/index.js';
import { quizLimiter } from '../middleware/rateLimiter.js';

const router = Router();

router.use(protect);

router.post('/start/:quizId', quizLimiter, attemptController.startQuizAttempt);
router.get('/my', paginationValidator, validate, attemptController.getMyAttempts);
router.get('/:attemptId', mongoIdValidator, validate, attemptController.getAttempt);
router.put('/:attemptId/answer', quizLimiter, submitAnswerValidator, validate, attemptController.saveQuizAnswer);
router.post('/:attemptId/submit', quizLimiter, attemptController.submitQuizAttempt);

router.get('/results/all', paginationValidator, validate, attemptController.getResults);
router.get('/results/:id', mongoIdValidator, validate, attemptController.getResultById);
router.get('/results/:id/pdf', mongoIdValidator, validate, attemptController.downloadResultPDF);
router.get('/quiz/:quizId/results', paginationValidator, validate, attemptController.getQuizResults);

router.get('/certificates/all', attemptController.getCertificates);
router.get('/certificates/:id/pdf', mongoIdValidator, validate, attemptController.downloadCertificatePDF);

export default router;
