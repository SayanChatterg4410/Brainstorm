import User from '../models/User.js';
import Student from '../models/Student.js';
import Teacher from '../models/Teacher.js';
import Quiz from '../models/Quiz.js';
import Exam from '../models/Exam.js';
import Question from '../models/Question.js';
import Attempt from '../models/Attempt.js';
import Result from '../models/Result.js';
import Category from '../models/Category.js';
import Subject from '../models/Subject.js';
import Notification from '../models/Notification.js';

export const getDashboardStats = async (role, userId) => {
  const stats = {};

  if (role === 'super_admin' || role === 'admin') {
    stats.totalStudents = await Student.countDocuments();
    stats.totalTeachers = await Teacher.countDocuments();
    stats.totalQuizzes = await Quiz.countDocuments();
    stats.totalExams = await Exam.countDocuments();
    stats.totalQuestions = await Question.countDocuments();
    stats.totalAttempts = await Attempt.countDocuments({ status: { $in: ['submitted', 'auto_submitted'] } });
    stats.totalCategories = await Category.countDocuments();
    stats.totalSubjects = await Subject.countDocuments();

    const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
    stats.recentStudents = await User.countDocuments({
      role: 'student',
      createdAt: { $gte: thirtyDaysAgo },
    });

    stats.passRate = await calculatePassRate();
    stats.recentAttempts = await Attempt.find({ status: { $in: ['submitted', 'auto_submitted'] } })
      .sort({ createdAt: -1 })
      .limit(5)
      .populate('student', 'firstName lastName')
      .populate('quiz', 'title');
  } else if (role === 'teacher') {
    stats.totalQuizzes = await Quiz.countDocuments({ createdBy: userId });
    stats.publishedQuizzes = await Quiz.countDocuments({ createdBy: userId, status: 'published' });
    stats.totalQuestions = await Question.countDocuments({ createdBy: userId });
    stats.totalExams = await Exam.countDocuments({ createdBy: userId });
    stats.totalAttempts = await Attempt.countDocuments({
      quiz: { $in: await Quiz.find({ createdBy: userId }).distinct('_id') },
      status: { $in: ['submitted', 'auto_submitted'] },
    });
    stats.recentQuizzes = await Quiz.find({ createdBy: userId })
      .sort({ createdAt: -1 })
      .limit(5)
      .select('title status attemptCount averageScore createdAt');
  } else if (role === 'student') {
    stats.totalAttempts = await Attempt.countDocuments({
      student: userId,
      status: { $in: ['submitted', 'auto_submitted'] },
    });
    stats.totalExams = await Exam.countDocuments({
      $or: [{ isPublic: true }, { enrolledStudents: userId }],
      status: { $in: ['upcoming', 'live'] },
    });
    stats.upcomingExams = await Exam.find({
      $or: [{ isPublic: true }, { enrolledStudents: userId }],
      status: 'upcoming',
      startDate: { $gte: new Date() },
    })
      .sort({ startDate: 1 })
      .limit(5)
      .populate('quiz', 'title duration');

    const results = await Result.find({ student: userId });
    stats.averageScore =
      results.length > 0
        ? results.reduce((sum, r) => sum + r.percentage, 0) / results.length
        : 0;
    stats.passedExams = results.filter((r) => r.isPassed).length;
    stats.recentResults = await Result.find({ student: userId })
      .sort({ createdAt: -1 })
      .limit(5)
      .populate('quiz', 'title');
  }

  return stats;
};

const calculatePassRate = async () => {
  const total = await Result.countDocuments();
  if (total === 0) return 0;
  const passed = await Result.countDocuments({ isPassed: true });
  return Math.round((passed / total) * 100);
};

export const getAnalyticsData = async (role, userId) => {
  const data = {};

  const last6Months = [];
  for (let i = 5; i >= 0; i--) {
    const date = new Date();
    date.setMonth(date.getMonth() - i);
    last6Months.push({
      month: date.toLocaleString('default', { month: 'short' }),
      year: date.getFullYear(),
      start: new Date(date.getFullYear(), date.getMonth(), 1),
      end: new Date(date.getFullYear(), date.getMonth() + 1, 0),
    });
  }

  data.studentGrowth = await Promise.all(
    last6Months.map(async (m) => ({
      name: m.month,
      students: await User.countDocuments({
        role: 'student',
        createdAt: { $gte: m.start, $lte: m.end },
      }),
    }))
  );

  data.quizAttempts = await Promise.all(
    last6Months.map(async (m) => ({
      name: m.month,
      attempts: await Attempt.countDocuments({
        status: { $in: ['submitted', 'auto_submitted'] },
        createdAt: { $gte: m.start, $lte: m.end },
      }),
    }))
  );

  data.passPercentage = await Promise.all(
    last6Months.map(async (m) => {
      const results = await Result.find({
        createdAt: { $gte: m.start, $lte: m.end },
      });
      const passed = results.filter((r) => r.isPassed).length;
      return {
        name: m.month,
        passRate: results.length > 0 ? Math.round((passed / results.length) * 100) : 0,
      };
    })
  );

  if (role === 'teacher') {
    const quizIds = await Quiz.find({ createdBy: userId }).distinct('_id');
    data.examPerformance = await Promise.all(
      last6Months.map(async (m) => {
        const results = await Result.find({
          quiz: { $in: quizIds },
          createdAt: { $gte: m.start, $lte: m.end },
        });
        const avg =
          results.length > 0
            ? results.reduce((s, r) => s + r.percentage, 0) / results.length
            : 0;
        return { name: m.month, average: Math.round(avg) };
      })
    );
  }

  return data;
};

export const globalSearch = async (query, role, userId) => {
  const searchRegex = { $regex: query, $options: 'i' };
  const results = { quizzes: [], students: [], teachers: [], questions: [] };

  results.quizzes = await Quiz.find({
    $or: [{ title: searchRegex }, { description: searchRegex }],
    ...(role === 'teacher' ? { createdBy: userId } : {}),
  })
    .limit(5)
    .select('title status createdAt');

  if (role === 'super_admin' || role === 'admin') {
    const studentUsers = await User.find({
      role: 'student',
      $or: [{ firstName: searchRegex }, { lastName: searchRegex }, { email: searchRegex }],
    })
      .limit(5)
      .select('firstName lastName email avatar');

    const teacherUsers = await User.find({
      role: 'teacher',
      $or: [{ firstName: searchRegex }, { lastName: searchRegex }, { email: searchRegex }],
    })
      .limit(5)
      .select('firstName lastName email avatar');

    results.students = studentUsers;
    results.teachers = teacherUsers;
  }

  results.questions = await Question.find({
    questionText: searchRegex,
    ...(role === 'teacher' ? { createdBy: userId } : {}),
  })
    .limit(5)
    .select('questionText type difficulty');

  return results;
};

export const getRevenueAnalytics = () => {
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'];
  return months.map((month) => ({
    month,
    revenue: Math.floor(Math.random() * 50000) + 10000,
    subscriptions: Math.floor(Math.random() * 100) + 20,
  }));
};
