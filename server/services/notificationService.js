import Notification from '../models/Notification.js';
import { NOTIFICATION_TYPES } from '../config/constants.js';

export const createNotification = async ({
  recipient,
  title,
  message,
  type = NOTIFICATION_TYPES.INFO,
  link = '',
  metadata = {},
}) => {
  return Notification.create({
    recipient,
    title,
    message,
    type,
    link,
    metadata,
  });
};

export const createBulkNotifications = async (notifications) => {
  return Notification.insertMany(notifications);
};

export const markAsRead = async (notificationId, userId) => {
  return Notification.findOneAndUpdate(
    { _id: notificationId, recipient: userId },
    { isRead: true, readAt: new Date() },
    { new: true }
  );
};

export const markAllAsRead = async (userId) => {
  return Notification.updateMany(
    { recipient: userId, isRead: false },
    { isRead: true, readAt: new Date() }
  );
};

export const getUnreadCount = async (userId) => {
  return Notification.countDocuments({ recipient: userId, isRead: false });
};
