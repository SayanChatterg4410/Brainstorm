import { Router } from 'express';
import * as dashboardController from '../controllers/dashboardController.js';
import { protect } from '../middleware/auth.js';
import { isAdmin } from '../middleware/roleAuth.js';

const router = Router();

router.use(protect);

router.get('/stats', dashboardController.getDashboard);
router.get('/analytics', dashboardController.getAnalytics);
router.get('/search', dashboardController.search);
router.get('/revenue', isAdmin, dashboardController.getRevenue);

export default router;
