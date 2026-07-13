import { Router } from 'express';
import * as notificationController from '../controllers/notificationController.js';
import { protect } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { mongoIdValidator, paginationValidator } from '../validators/index.js';

const router = Router();

router.use(protect);

router.get('/', paginationValidator, validate, notificationController.getNotifications);
router.get('/unread-count', notificationController.getUnreadNotificationCount);
router.put('/read-all', notificationController.markAllNotificationsRead);
router.put('/:id/read', mongoIdValidator, validate, notificationController.markNotificationRead);
router.delete('/:id', mongoIdValidator, validate, notificationController.deleteNotification);

export default router;
