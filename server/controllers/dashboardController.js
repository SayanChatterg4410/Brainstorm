import { catchAsync, sendSuccess } from '../utils/apiResponse.js';
import { getDashboardStats, getAnalyticsData, globalSearch, getRevenueAnalytics } from '../services/dashboardService.js';

export const getDashboard = catchAsync(async (req, res) => {
  const stats = await getDashboardStats(req.user.role, req.user._id);
  sendSuccess(res, 200, 'Dashboard stats fetched', stats);
});

export const getAnalytics = catchAsync(async (req, res) => {
  const analytics = await getAnalyticsData(req.user.role, req.user._id);
  sendSuccess(res, 200, 'Analytics fetched', analytics);
});

export const search = catchAsync(async (req, res) => {
  const { q } = req.query;
  if (!q) return sendSuccess(res, 200, 'Search results', { quizzes: [], students: [], teachers: [], questions: [] });
  const results = await globalSearch(q, req.user.role, req.user._id);
  sendSuccess(res, 200, 'Search results', results);
});

export const getRevenue = catchAsync(async (req, res) => {
  const revenue = getRevenueAnalytics();
  sendSuccess(res, 200, 'Revenue analytics fetched', revenue);
});
