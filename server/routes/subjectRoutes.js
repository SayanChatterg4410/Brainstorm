import { Router } from 'express';
import * as subjectController from '../controllers/subjectController.js';
import { protect } from '../middleware/auth.js';
import { isAdmin } from '../middleware/roleAuth.js';
import { validate } from '../middleware/validate.js';
import { subjectValidator, mongoIdValidator, paginationValidator } from '../validators/index.js';

const router = Router();

router.get('/all', subjectController.getAllSubjects);
router.get('/', paginationValidator, validate, subjectController.getSubjects);
router.get('/:id', mongoIdValidator, validate, subjectController.getSubjectById);

router.use(protect);
router.post('/', isAdmin, subjectValidator, validate, subjectController.createSubject);
router.put('/:id', isAdmin, mongoIdValidator, subjectValidator, validate, subjectController.updateSubject);
router.delete('/:id', isAdmin, mongoIdValidator, validate, subjectController.deleteSubject);

export default router;
