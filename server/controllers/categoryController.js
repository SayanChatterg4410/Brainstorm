import Category from '../models/Category.js';
import { AppError, catchAsync, sendSuccess } from '../utils/apiResponse.js';
import { getPaginationParams, buildPaginationMeta, buildSortQuery, buildSearchQuery } from '../utils/pagination.js';

export const createCategory = catchAsync(async (req, res) => {
  const category = await Category.create({ ...req.body, createdBy: req.user._id });
  sendSuccess(res, 201, 'Category created', { category });
});

export const getCategories = catchAsync(async (req, res) => {
  const { page, limit, skip } = getPaginationParams(req.query);
  const searchQuery = buildSearchQuery(req.query.search, ['name', 'description']);
  const filter = { ...searchQuery };
  if (req.query.isActive !== undefined) filter.isActive = req.query.isActive === 'true';

  const [categories, total] = await Promise.all([
    Category.find(filter).sort(buildSortQuery(req.query.sortBy, req.query.order)).skip(skip).limit(limit),
    Category.countDocuments(filter),
  ]);

  sendSuccess(res, 200, 'Categories fetched', categories, buildPaginationMeta(total, page, limit));
});

export const getCategoryById = catchAsync(async (req, res) => {
  const category = await Category.findById(req.params.id);
  if (!category) throw new AppError('Category not found', 404);
  sendSuccess(res, 200, 'Category fetched', { category });
});

export const updateCategory = catchAsync(async (req, res) => {
  const category = await Category.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
  if (!category) throw new AppError('Category not found', 404);
  sendSuccess(res, 200, 'Category updated', { category });
});

export const deleteCategory = catchAsync(async (req, res) => {
  const category = await Category.findByIdAndDelete(req.params.id);
  if (!category) throw new AppError('Category not found', 404);
  sendSuccess(res, 200, 'Category deleted');
});

export const getAllCategories = catchAsync(async (req, res) => {
  const categories = await Category.find({ isActive: true }).sort({ name: 1 });
  sendSuccess(res, 200, 'Categories fetched', categories);
});
