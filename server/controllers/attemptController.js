import Attempt from '../models/Attempt.js';
import Result from '../models/Result.js';
import Certificate from '../models/Certificate.js';
import Quiz from '../models/Quiz.js';
import { AppError, catchAsync, sendSuccess } from '../utils/apiResponse.js';
import { getPaginationParams, buildPaginationMeta } from '../utils/pagination.js';
import { startAttempt, saveAnswer, submitAttempt } from '../services/quizService.js';
import { generateResultPDF, generateCertificatePDF } from '../utils/pdfGenerator.js';
import User from '../models/User.js';

export const startQuizAttempt = catchAsync(async (req, res) => {
  const attempt = await startAttempt(req.user._id, req.params.quizId, req.body.examId);
  sendSuccess(res, 201, 'Quiz attempt started', { attempt });
});

export const saveQuizAnswer = catchAsync(async (req, res) => {
  const attempt = await saveAnswer(req.params.attemptId, req.user._id, req.body);
  sendSuccess(res, 200, 'Answer saved', { attempt });
});

export const submitQuizAttempt = catchAsync(async (req, res) => {
  const result = await submitAttempt(
    req.params.attemptId,
    req.user._id,
    req.body.autoSubmitted || false
  );
  sendSuccess(res, 200, 'Quiz submitted successfully', { result });
});

export const getAttempt = catchAsync(async (req, res) => {
  const attempt = await Attempt.findOne({
    _id: req.params.attemptId,
    student: req.user._id,
  }).populate('answers.question');

  if (!attempt) throw new AppError('Attempt not found', 404);
  sendSuccess(res, 200, 'Attempt fetched', { attempt });
});

export const getMyAttempts = catchAsync(async (req, res) => {
  const { page, limit, skip } = getPaginationParams(req.query);
  const filter = { student: req.user._id };
  if (req.query.quiz) filter.quiz = req.query.quiz;
  if (req.query.status) filter.status = req.query.status;

  const [attempts, total] = await Promise.all([
    Attempt.find(filter)
      .populate('quiz', 'title duration')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit),
    Attempt.countDocuments(filter),
  ]);

  sendSuccess(res, 200, 'Attempts fetched', attempts, buildPaginationMeta(total, page, limit));
});

export const getResults = catchAsync(async (req, res) => {
  const { page, limit, skip } = getPaginationParams(req.query);
  const filter = {};
  if (req.user.role === 'student') filter.student = req.user._id;
  if (req.query.quiz) filter.quiz = req.query.quiz;
  if (req.query.exam) filter.exam = req.query.exam;

  const [results, total] = await Promise.all([
    Result.find(filter)
      .populate('student', 'firstName lastName avatar')
      .populate('quiz', 'title duration passingMarks')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit),
    Result.countDocuments(filter),
  ]);

  sendSuccess(res, 200, 'Results fetched', results, buildPaginationMeta(total, page, limit));
});

export const getResultById = catchAsync(async (req, res) => {
  const result = await Result.findById(req.params.id)
    .populate('student', 'firstName lastName email avatar')
    .populate('quiz', 'title duration passingMarks settings');

  if (!result) throw new AppError('Result not found', 404);

  if (req.user.role === 'student' && result.student._id.toString() !== req.user._id.toString()) {
    throw new AppError('Not authorized to view this result', 403);
  }

  const attempt = await Attempt.findById(result.attempt).populate('answers.question');
  sendSuccess(res, 200, 'Result fetched', { result, attempt });
});

export const downloadResultPDF = catchAsync(async (req, res) => {
  const result = await Result.findById(req.params.id).populate('student quiz');
  if (!result) throw new AppError('Result not found', 404);

  const pdfBuffer = await generateResultPDF(result, result.student, result.quiz);
  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', `attachment; filename=result-${result._id}.pdf`);
  res.send(pdfBuffer);
});

export const getCertificates = catchAsync(async (req, res) => {
  const filter = { student: req.user._id };
  const certificates = await Certificate.find(filter)
    .populate('quiz', 'title')
    .sort({ issuedAt: -1 });
  sendSuccess(res, 200, 'Certificates fetched', certificates);
});

export const downloadCertificatePDF = catchAsync(async (req, res) => {
  const certificate = await Certificate.findById(req.params.id)
    .populate('student quiz');
  if (!certificate) throw new AppError('Certificate not found', 404);
  if (certificate.student._id.toString() !== req.user._id.toString()) {
    throw new AppError('Not authorized', 403);
  }

  const pdfBuffer = await generateCertificatePDF(certificate, certificate.student, certificate.quiz);
  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', `attachment; filename=certificate-${certificate.certificateNumber}.pdf`);
  res.send(pdfBuffer);
});

export const getQuizResults = catchAsync(async (req, res) => {
  const { page, limit, skip } = getPaginationParams(req.query);
  const filter = { quiz: req.params.quizId };

  const [results, total] = await Promise.all([
    Result.find(filter)
      .populate('student', 'firstName lastName avatar')
      .sort({ obtainedMarks: -1 })
      .skip(skip)
      .limit(limit),
    Result.countDocuments(filter),
  ]);

  sendSuccess(res, 200, 'Quiz results fetched', results, buildPaginationMeta(total, page, limit));
});
