import Subject from '../models/Subject.js';
import { AppError, catchAsync, sendSuccess } from '../utils/apiResponse.js';
import { getPaginationParams, buildPaginationMeta, buildSortQuery, buildSearchQuery } from '../utils/pagination.js';

export const createSubject = catchAsync(async (req, res) => {
  const subject = await Subject.create({ ...req.body, createdBy: req.user._id });
  await subject.populate('category');
  sendSuccess(res, 201, 'Subject created', { subject });
});

export const getSubjects = catchAsync(async (req, res) => {
  const { page, limit, skip } = getPaginationParams(req.query);
  const searchQuery = buildSearchQuery(req.query.search, ['name', 'code', 'description']);
  const filter = { ...searchQuery };
  if (req.query.category) filter.category = req.query.category;
  if (req.query.isActive !== undefined) filter.isActive = req.query.isActive === 'true';

  const [subjects, total] = await Promise.all([
    Subject.find(filter).populate('category').sort(buildSortQuery(req.query.sortBy, req.query.order)).skip(skip).limit(limit),
    Subject.countDocuments(filter),
  ]);

  sendSuccess(res, 200, 'Subjects fetched', subjects, buildPaginationMeta(total, page, limit));
});

export const getSubjectById = catchAsync(async (req, res) => {
  const subject = await Subject.findById(req.params.id).populate('category');
  if (!subject) throw new AppError('Subject not found', 404);
  sendSuccess(res, 200, 'Subject fetched', { subject });
});

export const updateSubject = catchAsync(async (req, res) => {
  const subject = await Subject.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true }).populate('category');
  if (!subject) throw new AppError('Subject not found', 404);
  sendSuccess(res, 200, 'Subject updated', { subject });
});

export const deleteSubject = catchAsync(async (req, res) => {
  const subject = await Subject.findByIdAndDelete(req.params.id);
  if (!subject) throw new AppError('Subject not found', 404);
  sendSuccess(res, 200, 'Subject deleted');
});

export const getAllSubjects = catchAsync(async (req, res) => {
  const filter = { isActive: true };
  if (req.query.category) filter.category = req.query.category;
  const subjects = await Subject.find(filter).populate('category').sort({ name: 1 });
  sendSuccess(res, 200, 'Subjects fetched', subjects);
});
