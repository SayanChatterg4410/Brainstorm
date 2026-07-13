import { Router } from 'express';
import * as userController from '../controllers/userController.js';
import { protect } from '../middleware/auth.js';
import { isAdmin, isTeacherOrAdmin } from '../middleware/roleAuth.js';
import { validate } from '../middleware/validate.js';
import { updateProfileValidator, mongoIdValidator, paginationValidator } from '../validators/index.js';
import { upload } from '../utils/upload.js';

const router = Router();

router.use(protect);

router.get('/profile', userController.getProfile);
router.put('/profile', updateProfileValidator, validate, userController.updateProfile);
router.post('/profile/avatar', upload.single('avatar'), userController.uploadProfilePicture);
router.get('/active-sessions', isAdmin, userController.getActiveSessions);
router.post('/active-sessions/:id/terminate', isAdmin, userController.terminateSession);
router.get('/login-history', isAdmin, userController.getLoginHistory);
router.delete('/login-history/:id', isAdmin, userController.deleteLoginHistory);

router.get('/students', isAdmin, paginationValidator, validate, userController.getStudents);
router.get('/teachers', isAdmin, paginationValidator, validate, userController.getTeachers);
router.post('/', isAdmin, userController.createUser);
router.get('/:id', isTeacherOrAdmin, mongoIdValidator, validate, userController.getUserById);
router.put('/:id', isAdmin, mongoIdValidator, validate, userController.updateUser);
router.delete('/:id', isAdmin, mongoIdValidator, validate, userController.deleteUser);

export default router;
