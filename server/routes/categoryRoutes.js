import { Router } from 'express';
import * as categoryController from '../controllers/categoryController.js';
import { protect } from '../middleware/auth.js';
import { isAdmin } from '../middleware/roleAuth.js';
import { validate } from '../middleware/validate.js';
import { categoryValidator, mongoIdValidator, paginationValidator } from '../validators/index.js';

const router = Router();

router.get('/all', categoryController.getAllCategories);
router.get('/', paginationValidator, validate, categoryController.getCategories);
router.get('/:id', mongoIdValidator, validate, categoryController.getCategoryById);

router.use(protect);
router.post('/', isAdmin, categoryValidator, validate, categoryController.createCategory);
router.put('/:id', isAdmin, mongoIdValidator, categoryValidator, validate, categoryController.updateCategory);
router.delete('/:id', isAdmin, mongoIdValidator, validate, categoryController.deleteCategory);

export default router;
