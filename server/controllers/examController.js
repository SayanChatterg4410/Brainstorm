import Exam from '../models/Exam.js';
import Quiz from '../models/Quiz.js';
import { AppError, catchAsync, sendSuccess } from '../utils/apiResponse.js';
import { getPaginationParams, buildPaginationMeta, buildSortQuery, buildSearchQuery } from '../utils/pagination.js';
import { EXAM_STATUS } from '../config/constants.js';
import { createBulkNotifications } from '../services/notificationService.js';
import { NOTIFICATION_TYPES } from '../config/constants.js';
import { sendBulkEmail } from '../services/emailService.js';
import { examNotificationTemplate } from '../emails/templates.js';
import User from '../models/User.js';

export const createExam = catchAsync(async (req, res) => {
  const quiz = await Quiz.findById(req.body.quiz);
  if (!quiz) throw new AppError('Quiz not found', 404);

  const exam = await Exam.create({
    ...req.body,
    subject: quiz.subject,
    createdBy: req.user._id,
    totalEnrolled: req.body.enrolledStudents?.length || 0,
  });

  await exam.populate('quiz subject');

  if (req.body.enrolledStudents?.length) {
    const notifications = req.body.enrolledStudents.map((studentId) => ({
      recipient: studentId,
      title: 'New Exam Scheduled',
      message: `Exam "${exam.title}" has been scheduled.`,
      type: NOTIFICATION_TYPES.EXAM,
      link: `/student/exams/${exam._id}`,
    }));
    await createBulkNotifications(notifications);

    const students = await User.find({ _id: { $in: req.body.enrolledStudents } });
    await sendBulkEmail(
      students.map((s) => ({
        to: s.email,
        ...examNotificationTemplate(`${s.firstName} ${s.lastName}`, exam.title, exam.startDate),
      }))
    );
  }

  sendSuccess(res, 201, 'Exam created', { exam });
});

export const getExams = catchAsync(async (req, res) => {
  const { page, limit, skip } = getPaginationParams(req.query);
  const searchQuery = buildSearchQuery(req.query.search, ['title', 'description']);
  const filter = { ...searchQuery };
  if (req.query.status) filter.status = req.query.status;
  if (req.query.createdBy) filter.createdBy = req.query.createdBy;

  const [exams, total] = await Promise.all([
    Exam.find(filter)
      .populate('quiz', 'title duration totalMarks')
      .populate('subject', 'name')
      .populate('createdBy', 'firstName lastName')
      .sort(buildSortQuery(req.query.sortBy || 'startDate', req.query.order))
      .skip(skip)
      .limit(limit),
    Exam.countDocuments(filter),
  ]);

  sendSuccess(res, 200, 'Exams fetched', exams, buildPaginationMeta(total, page, limit));
});

export const getExamById = catchAsync(async (req, res) => {
  const exam = await Exam.findById(req.params.id)
    .populate('quiz')
    .populate('subject')
    .populate('enrolledStudents', 'firstName lastName email');
  if (!exam) throw new AppError('Exam not found', 404);
  sendSuccess(res, 200, 'Exam fetched', { exam });
});

export const updateExam = catchAsync(async (req, res) => {
  const exam = await Exam.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  }).populate('quiz subject');
  if (!exam) throw new AppError('Exam not found', 404);
  sendSuccess(res, 200, 'Exam updated', { exam });
});

export const deleteExam = catchAsync(async (req, res) => {
  const exam = await Exam.findByIdAndDelete(req.params.id);
  if (!exam) throw new AppError('Exam not found', 404);
  sendSuccess(res, 200, 'Exam deleted');
});

export const getAvailableExams = catchAsync(async (req, res) => {
  const now = new Date();
  const filter = {
    $or: [{ isPublic: true }, { enrolledStudents: req.user._id }],
    endDate: { $gte: now },
  };

  const exams = await Exam.find(filter)
    .populate('quiz', 'title duration difficulty totalMarks')
    .populate('subject', 'name')
    .sort({ startDate: 1 });

  const categorized = {
    live: exams.filter((e) => e.startDate <= now && e.endDate >= now),
    upcoming: exams.filter((e) => e.startDate > now),
  };

  sendSuccess(res, 200, 'Available exams fetched', categorized);
});

export const updateExamStatuses = async () => {
  const now = new Date();
  await Exam.updateMany(
    { startDate: { $lte: now }, endDate: { $gte: now }, status: EXAM_STATUS.UPCOMING },
    { status: EXAM_STATUS.LIVE }
  );
  await Exam.updateMany(
    { endDate: { $lt: now }, status: { $in: [EXAM_STATUS.UPCOMING, EXAM_STATUS.LIVE] } },
    { status: EXAM_STATUS.COMPLETED }
  );
};
