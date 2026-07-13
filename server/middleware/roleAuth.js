import { AppError } from '../utils/apiResponse.js';
import { ROLES } from '../config/constants.js';

export const authorize = (...roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return next(new AppError('You are not authorized to access this resource.', 401));
    }

    if (!roles.includes(req.user.role)) {
      return next(
        new AppError('You do not have permission to perform this action.', 403)
      );
    }

    next();
  };
};

export const isAdmin = authorize(ROLES.SUPER_ADMIN, ROLES.ADMIN);
export const isSuperAdmin = authorize(ROLES.SUPER_ADMIN);
export const isTeacher = authorize(ROLES.SUPER_ADMIN, ROLES.ADMIN, ROLES.TEACHER);
export const isStudent = authorize(ROLES.STUDENT);
export const isTeacherOrAdmin = authorize(ROLES.SUPER_ADMIN, ROLES.ADMIN, ROLES.TEACHER);
