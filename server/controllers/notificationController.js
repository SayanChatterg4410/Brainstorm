import Notification from '../models/Notification.js';
import { AppError, catchAsync, sendSuccess } from '../utils/apiResponse.js';
import { getPaginationParams, buildPaginationMeta } from '../utils/pagination.js';
import { markAsRead, markAllAsRead, getUnreadCount } from '../services/notificationService.js';

export const getNotifications = catchAsync(async (req, res) => {
  const { page, limit, skip } = getPaginationParams(req.query);
  const filter = { recipient: req.user._id };
  if (req.query.isRead !== undefined) filter.isRead = req.query.isRead === 'true';

  const [notifications, total] = await Promise.all([
    Notification.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit),
    Notification.countDocuments(filter),
  ]);

  sendSuccess(res, 200, 'Notifications fetched', notifications, buildPaginationMeta(total, page, limit));
});

export const markNotificationRead = catchAsync(async (req, res) => {
  const notification = await markAsRead(req.params.id, req.user._id);
  if (!notification) throw new AppError('Notification not found', 404);
  sendSuccess(res, 200, 'Notification marked as read', { notification });
});

export const markAllNotificationsRead = catchAsync(async (req, res) => {
  await markAllAsRead(req.user._id);
  sendSuccess(res, 200, 'All notifications marked as read');
});

export const getUnreadNotificationCount = catchAsync(async (req, res) => {
  const count = await getUnreadCount(req.user._id);
  sendSuccess(res, 200, 'Unread count fetched', { count });
});

export const deleteNotification = catchAsync(async (req, res) => {
  const notification = await Notification.findOneAndDelete({
    _id: req.params.id,
    recipient: req.user._id,
  });
  if (!notification) throw new AppError('Notification not found', 404);
  sendSuccess(res, 200, 'Notification deleted');
});
