import Question from '../models/Question.js';
import { AppError, catchAsync, sendSuccess } from '../utils/apiResponse.js';
import { getPaginationParams, buildPaginationMeta, buildSortQuery, buildSearchQuery } from '../utils/pagination.js';
import { uploadQuestionImage } from '../services/cloudinaryService.js';
import { importQuestionsFromExcel } from '../services/quizService.js';
import * as XLSX from 'xlsx';

export const createQuestion = catchAsync(async (req, res) => {
  const questionData = {
    ...req.body,
    createdBy: req.user._id,
    marks: req.body.marks ?? 0,
  };
  if (req.file) {
    questionData.image = await uploadQuestionImage(req.file.buffer);
  }
  const question = await Question.create(questionData);
  sendSuccess(res, 201, 'Question created', { question });
});

export const getQuestions = catchAsync(async (req, res) => {
  const { page, limit, skip } = getPaginationParams(req.query);
  const searchQuery = buildSearchQuery(req.query.search, ['questionText', 'tags']);
  const filter = { ...searchQuery };
  if (req.query.type) filter.type = req.query.type;
  if (req.query.difficulty) filter.difficulty = req.query.difficulty;
  if (req.query.subject) filter.subject = req.query.subject;
  if (req.query.category) filter.category = req.query.category;
  if (req.query.createdBy) filter.createdBy = req.query.createdBy;

  const [questions, total] = await Promise.all([
    Question.find(filter)
      .populate('subject category')
      .sort(buildSortQuery(req.query.sortBy, req.query.order))
      .skip(skip)
      .limit(limit),
    Question.countDocuments(filter),
  ]);

  sendSuccess(res, 200, 'Questions fetched', questions, buildPaginationMeta(total, page, limit));
});

export const getQuestionById = catchAsync(async (req, res) => {
  const question = await Question.findById(req.params.id).populate('subject category');
  if (!question) throw new AppError('Question not found', 404);
  sendSuccess(res, 200, 'Question fetched', { question });
});

export const updateQuestion = catchAsync(async (req, res) => {
  const updateData = { ...req.body };
  if (updateData.marks === undefined) {
    updateData.marks = 0;
  }
  if (req.file) {
    updateData.image = await uploadQuestionImage(req.file.buffer);
  }
  const question = await Question.findByIdAndUpdate(req.params.id, updateData, {
    new: true,
    runValidators: true,
  }).populate('subject category');
  if (!question) throw new AppError('Question not found', 404);
  sendSuccess(res, 200, 'Question updated', { question });
});

export const deleteQuestion = catchAsync(async (req, res) => {
  const question = await Question.findByIdAndDelete(req.params.id);
  if (!question) throw new AppError('Question not found', 404);
  sendSuccess(res, 200, 'Question deleted');
});

export const importQuestions = catchAsync(async (req, res) => {
  if (!req.file) throw new AppError('Please upload an Excel file', 400);
  const workbook = XLSX.read(req.file.buffer, { type: 'buffer' });
  const sheet = workbook.Sheets[workbook.SheetNames[0]];
  const rows = XLSX.utils.sheet_to_json(sheet);
  const questions = await importQuestionsFromExcel(rows, req.user._id);
  sendSuccess(res, 201, `${questions.length} questions imported`, { count: questions.length });
});

export const exportQuestions = catchAsync(async (req, res) => {
  const filter = {};
  if (req.query.subject) filter.subject = req.query.subject;
  if (req.query.category) filter.category = req.query.category;
  if (req.query.type) filter.type = req.query.type;

  const questions = await Question.find(filter).select('-__v');
  const data = questions.map((q) => ({
    Question: q.questionText,
    Type: q.type,
    Marks: q.marks,
    Difficulty: q.difficulty,
    'Correct Answer': q.correctAnswer,
    Explanation: q.explanation,
  }));

  const worksheet = XLSX.utils.json_to_sheet(data);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, 'Questions');
  const buffer = XLSX.write(workbook, { type: 'buffer', bookType: 'xlsx' });

  res.setHeader('Content-Disposition', 'attachment; filename=questions.xlsx');
  res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
  res.send(buffer);
});

export const bulkDeleteQuestions = catchAsync(async (req, res) => {
  const { ids } = req.body;
  if (!ids || !ids.length) throw new AppError('No question IDs provided', 400);
  await Question.deleteMany({ _id: { $in: ids }, createdBy: req.user._id });
  sendSuccess(res, 200, 'Questions deleted');
});
