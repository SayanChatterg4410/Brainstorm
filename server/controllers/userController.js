import User from '../models/User.js';
import Student from '../models/Student.js';
import Teacher from '../models/Teacher.js';
import { AppError, catchAsync, sendSuccess } from '../utils/apiResponse.js';
import LoginHistory from '../models/LoginHistory.js';
import { getPaginationParams, buildPaginationMeta, buildSortQuery, buildSearchQuery } from '../utils/pagination.js';
import { uploadAvatar } from '../services/cloudinaryService.js';
import { ROLES } from '../config/constants.js';

export const getProfile = catchAsync(async (req, res) => {
  let profile = { ...req.user.toObject() };
  if (req.user.role === ROLES.STUDENT) {
    profile.studentProfile = await Student.findOne({ user: req.user._id });
  } else if (req.user.role === ROLES.TEACHER) {
    profile.teacherProfile = await Teacher.findOne({ user: req.user._id }).populate('subjects');
  }
  sendSuccess(res, 200, 'Profile fetched', { user: profile });
});

export const updateProfile = catchAsync(async (req, res) => {
  const allowedFields = ['firstName', 'lastName', 'phone'];
  const updates = {};
  allowedFields.forEach((field) => {
    if (req.body[field] !== undefined) updates[field] = req.body[field];
  });

  const user = await User.findByIdAndUpdate(req.user._id, updates, {
    new: true,
    runValidators: true,
  });

  sendSuccess(res, 200, 'Profile updated', { user });
});

export const uploadProfilePicture = catchAsync(async (req, res) => {
  if (!req.file) throw new AppError('Please upload an image', 400);
  const avatarUrl = await uploadAvatar(req.file.buffer, req.user._id);
  const user = await User.findByIdAndUpdate(req.user._id, { avatar: avatarUrl }, { new: true });
  sendSuccess(res, 200, 'Profile picture updated', { user });
});

export const getStudents = catchAsync(async (req, res) => {
  const { page, limit, skip } = getPaginationParams(req.query);
  const searchQuery = buildSearchQuery(req.query.search, ['firstName', 'lastName', 'email']);
  const filter = { role: ROLES.STUDENT, ...searchQuery };

  const [users, total] = await Promise.all([
    User.find(filter).sort(buildSortQuery(req.query.sortBy, req.query.order)).skip(skip).limit(limit),
    User.countDocuments(filter),
  ]);

  const students = await Promise.all(
    users.map(async (user) => {
      const profile = await Student.findOne({ user: user._id });
      return { ...user.toObject(), studentProfile: profile };
    })
  );

  sendSuccess(res, 200, 'Students fetched', students, buildPaginationMeta(total, page, limit));
});

export const getTeachers = catchAsync(async (req, res) => {
  const { page, limit, skip } = getPaginationParams(req.query);
  const searchQuery = buildSearchQuery(req.query.search, ['firstName', 'lastName', 'email']);
  const filter = { role: ROLES.TEACHER, ...searchQuery };

  const [users, total] = await Promise.all([
    User.find(filter).sort(buildSortQuery(req.query.sortBy, req.query.order)).skip(skip).limit(limit),
    User.countDocuments(filter),
  ]);

  const teachers = await Promise.all(
    users.map(async (user) => {
      const profile = await Teacher.findOne({ user: user._id }).populate('subjects');
      return { ...user.toObject(), teacherProfile: profile };
    })
  );

  sendSuccess(res, 200, 'Teachers fetched', teachers, buildPaginationMeta(total, page, limit));
});

export const getActiveSessions = catchAsync(async (req, res) => {
  const users = await User.find({ refreshToken: { $ne: null } });
  sendSuccess(res, 200, 'Active sessions fetched', users);
});

export const terminateSession = catchAsync(async (req, res) => {
  const user = await User.findByIdAndUpdate(req.params.id, { refreshToken: null }, { new: true });
  if (!user) throw new AppError('User not found', 404);
  sendSuccess(res, 200, 'Session terminated successfully');
});

export const getLoginHistory = catchAsync(async (req, res) => {
  const history = await LoginHistory.find().sort({ loginTime: -1 });
  sendSuccess(res, 200, 'Login history fetched', history);
});

export const deleteLoginHistory = catchAsync(async (req, res) => {
  const history = await LoginHistory.findByIdAndDelete(req.params.id);
  if (!history) throw new AppError('Login history record not found', 404);
  sendSuccess(res, 200, 'Login history record deleted successfully');
});

export const createUser = catchAsync(async (req, res) => {
  const { firstName, lastName, email, password, role } = req.body;
  const existing = await User.findOne({ email });
  if (existing) throw new AppError('Email already exists', 409);

  const user = await User.create({ firstName, lastName, email, password, role, isEmailVerified: true });

  if (role === ROLES.STUDENT) {
    await Student.create({ user: user._id, ...req.body.studentProfile });
  } else if (role === ROLES.TEACHER) {
    await Teacher.create({ user: user._id, ...req.body.teacherProfile });
  }

  sendSuccess(res, 201, 'User created', { user });
});

export const updateUser = catchAsync(async (req, res) => {
  const user = await User.findByIdAndUpdate(
    req.params.id,
    { firstName: req.body.firstName, lastName: req.body.lastName, phone: req.body.phone, isActive: req.body.isActive },
    { new: true, runValidators: true }
  );
  if (!user) throw new AppError('User not found', 404);
  sendSuccess(res, 200, 'User updated', { user });
});

export const deleteUser = catchAsync(async (req, res) => {
  const user = await User.findByIdAndUpdate(req.params.id, { isActive: false }, { new: true });
  if (!user) throw new AppError('User not found', 404);
  sendSuccess(res, 200, 'User deactivated');
});

export const getUserById = catchAsync(async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) throw new AppError('User not found', 404);
  sendSuccess(res, 200, 'User fetched', { user });
});
