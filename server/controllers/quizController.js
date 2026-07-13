import Quiz from '../models/Quiz.js';
import Question from '../models/Question.js';
import { AppError, catchAsync, sendSuccess } from '../utils/apiResponse.js';
import { getPaginationParams, buildPaginationMeta, buildSortQuery, buildSearchQuery } from '../utils/pagination.js';
import { QUIZ_STATUS } from '../config/constants.js';
import { getLeaderboard } from '../services/quizService.js';

export const createQuiz = catchAsync(async (req, res) => {
  const quizData = { ...req.body, createdBy: req.user._id };

  if (quizData.questions && quizData.questions.length) {
    const questions = await Question.find({ _id: { $in: quizData.questions } });
    quizData.totalMarks = questions.reduce((sum, q) => sum + (q.marks || 1), 0);
  }

  const quiz = await Quiz.create(quizData);
  sendSuccess(res, 201, 'Quiz created', { quiz });
});

export const getQuizzes = catchAsync(async (req, res) => {
  const { page, limit, skip } = getPaginationParams(req.query);
  const searchQuery = buildSearchQuery(req.query.search, ['title', 'description', 'tags']);
  const filter = { ...searchQuery };
  if (req.query.status) filter.status = req.query.status;
  if (req.query.difficulty) filter.difficulty = req.query.difficulty;
  if (req.query.subject) filter.subject = req.query.subject;
  if (req.query.category) filter.category = req.query.category;
  if (req.query.createdBy) filter.createdBy = req.query.createdBy;

  const [quizzes, total] = await Promise.all([
    Quiz.find(filter)
      .populate('subject category createdBy', 'firstName lastName name')
      .sort(buildSortQuery(req.query.sortBy, req.query.order))
      .skip(skip)
      .limit(limit),
    Quiz.countDocuments(filter),
  ]);

  sendSuccess(res, 200, 'Quizzes fetched', quizzes, buildPaginationMeta(total, page, limit));
});

export const getQuizById = catchAsync(async (req, res) => {
  const quiz = await Quiz.findById(req.params.id)
    .populate('subject category')
    .populate('createdBy', 'firstName lastName')
    .populate('questions');
  if (!quiz) throw new AppError('Quiz not found', 404);
  sendSuccess(res, 200, 'Quiz fetched', { quiz });
});

export const updateQuiz = catchAsync(async (req, res) => {
  const updateData = { ...req.body };
  if (updateData.questions) {
    const questions = await Question.find({ _id: { $in: updateData.questions } });
    updateData.totalMarks = questions.reduce((sum, q) => sum + (q.marks || 1), 0);
  }

  const quiz = await Quiz.findByIdAndUpdate(req.params.id, updateData, {
    new: true,
    runValidators: true,
  }).populate('subject category questions');

  if (!quiz) throw new AppError('Quiz not found', 404);
  sendSuccess(res, 200, 'Quiz updated', { quiz });
});

export const deleteQuiz = catchAsync(async (req, res) => {
  const quiz = await Quiz.findByIdAndDelete(req.params.id);
  if (!quiz) throw new AppError('Quiz not found', 404);
  sendSuccess(res, 200, 'Quiz deleted');
});

export const publishQuiz = catchAsync(async (req, res) => {
  const quiz = await Quiz.findById(req.params.id);
  if (!quiz) throw new AppError('Quiz not found', 404);
  if (!quiz.questions.length) throw new AppError('Quiz must have at least one question', 400);

  quiz.status = QUIZ_STATUS.PUBLISHED;
  quiz.publishedAt = new Date();
  await quiz.save();

  sendSuccess(res, 200, 'Quiz published', { quiz });
});

export const scheduleQuiz = catchAsync(async (req, res) => {
  const quiz = await Quiz.findByIdAndUpdate(
    req.params.id,
    { status: QUIZ_STATUS.SCHEDULED, scheduledAt: req.body.scheduledAt },
    { new: true }
  );
  if (!quiz) throw new AppError('Quiz not found', 404);
  sendSuccess(res, 200, 'Quiz scheduled', { quiz });
});

export const getQuizLeaderboard = catchAsync(async (req, res) => {
  const leaderboard = await getLeaderboard(req.params.id, parseInt(req.query.limit, 10) || 10);
  sendSuccess(res, 200, 'Leaderboard fetched', leaderboard);
});

export const duplicateQuiz = catchAsync(async (req, res) => {
  const original = await Quiz.findById(req.params.id);
  if (!original) throw new AppError('Quiz not found', 404);

  const duplicate = await Quiz.create({
    title: `${original.title} (Copy)`,
    description: original.description,
    subject: original.subject,
    category: original.category,
    questions: original.questions,
    totalMarks: original.totalMarks,
    passingMarks: original.passingMarks,
    duration: original.duration,
    difficulty: original.difficulty,
    settings: original.settings,
    tags: original.tags,
    createdBy: req.user._id,
    status: QUIZ_STATUS.DRAFT,
  });

  sendSuccess(res, 201, 'Quiz duplicated', { quiz: duplicate });
});

export const getPublishedQuizzes = catchAsync(async (req, res) => {
  const { page, limit, skip } = getPaginationParams(req.query);
  const filter = { status: QUIZ_STATUS.PUBLISHED };
  if (req.query.subject) filter.subject = req.query.subject;
  if (req.query.category) filter.category = req.query.category;
  if (req.query.difficulty) filter.difficulty = req.query.difficulty;

  const [quizzes, total] = await Promise.all([
    Quiz.find(filter)
      .populate('subject category')
      .select('-questions')
      .sort({ publishedAt: -1 })
      .skip(skip)
      .limit(limit),
    Quiz.countDocuments(filter),
  ]);

  sendSuccess(res, 200, 'Published quizzes fetched', quizzes, buildPaginationMeta(total, page, limit));
});
