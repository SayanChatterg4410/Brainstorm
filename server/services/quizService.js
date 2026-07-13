import Attempt from '../models/Attempt.js';
import Quiz from '../models/Quiz.js';
import Question from '../models/Question.js';
import Result from '../models/Result.js';
import Certificate from '../models/Certificate.js';
import Student from '../models/Student.js';
import { AppError } from '../utils/apiResponse.js';
import { evaluateAnswer, calculateGrade, shuffleArray, generateCertificateNumber } from '../utils/quizUtils.js';
import { ATTEMPT_STATUS, QUIZ_STATUS } from '../config/constants.js';
import { createNotification } from './notificationService.js';
import { NOTIFICATION_TYPES } from '../config/constants.js';

export const startAttempt = async (studentId, quizId, examId = null) => {
  const quiz = await Quiz.findById(quizId).populate('questions');
  if (!quiz) throw new AppError('Quiz not found', 404);
  if (quiz.status !== QUIZ_STATUS.PUBLISHED) {
    throw new AppError('This quiz is not available', 400);
  }

  const existingAttempt = await Attempt.findOne({
    student: studentId,
    quiz: quizId,
    exam: examId,
    status: ATTEMPT_STATUS.IN_PROGRESS,
  });

  if (existingAttempt) {
    return existingAttempt.populate('answers.question');
  }

  let questions = [...quiz.questions];
  if (quiz.settings.randomQuestions && quiz.settings.randomQuestionCount > 0) {
    questions = shuffleArray(questions).slice(0, quiz.settings.randomQuestionCount);
  } else if (quiz.settings.shuffleQuestions) {
    questions = shuffleArray(questions);
  }

  const attempt = await Attempt.create({
    student: studentId,
    quiz: quizId,
    exam: examId,
    answers: questions.map((q) => ({
      question: q._id,
      selectedOptions: [],
      textAnswer: '',
    })),
    status: ATTEMPT_STATUS.IN_PROGRESS,
  });

  return attempt.populate('answers.question');
};

export const saveAnswer = async (attemptId, studentId, answerData) => {
  const attempt = await Attempt.findOne({
    _id: attemptId,
    student: studentId,
    status: ATTEMPT_STATUS.IN_PROGRESS,
  });

  if (!attempt) throw new AppError('Attempt not found or already submitted', 404);

  const answerIndex = attempt.answers.findIndex(
    (a) => a.question.toString() === answerData.questionId
  );

  if (answerIndex === -1) throw new AppError('Question not found in this attempt', 404);

  attempt.answers[answerIndex].selectedOptions = answerData.selectedOptions || [];
  attempt.answers[answerIndex].textAnswer = answerData.textAnswer || '';
  attempt.answers[answerIndex].timeSpent = answerData.timeSpent || 0;
  if (answerData.isBookmarked !== undefined) {
    attempt.answers[answerIndex].isBookmarked = answerData.isBookmarked;
  }
  if (answerData.currentQuestionIndex !== undefined) {
    attempt.currentQuestionIndex = answerData.currentQuestionIndex;
  }

  await attempt.save();
  return attempt;
};

export const submitAttempt = async (attemptId, studentId, autoSubmitted = false) => {
  const attempt = await Attempt.findOne({
    _id: attemptId,
    student: studentId,
    status: ATTEMPT_STATUS.IN_PROGRESS,
  }).populate('answers.question');

  if (!attempt) throw new AppError('Attempt not found or already submitted', 404);

  const quiz = await Quiz.findById(attempt.quiz);
  if (!quiz) throw new AppError('Quiz not found', 404);

  let obtainedMarks = 0;
  let negativeMarks = 0;
  let correctAnswers = 0;
  let wrongAnswers = 0;
  let attemptedQuestions = 0;

  const analytics = {
    byDifficulty: {
      easy: { correct: 0, total: 0 },
      medium: { correct: 0, total: 0 },
      hard: { correct: 0, total: 0 },
    },
    byType: {},
  };

  for (const answer of attempt.answers) {
    const question = answer.question;
    if (!question) continue;

    const hasAnswer =
      (answer.selectedOptions && answer.selectedOptions.length > 0) ||
      (answer.textAnswer && answer.textAnswer.trim() !== '');

    if (hasAnswer) attemptedQuestions++;

    const evaluation = evaluateAnswer(question, answer);
    answer.isCorrect = evaluation.isCorrect;
    answer.marksAwarded = evaluation.marksAwarded;

    if (evaluation.isCorrect) {
      correctAnswers++;
      obtainedMarks += evaluation.marksAwarded;
    } else if (hasAnswer) {
      wrongAnswers++;
      if (evaluation.marksAwarded < 0) {
        negativeMarks += Math.abs(evaluation.marksAwarded);
        obtainedMarks += evaluation.marksAwarded;
      }
    }

    const diff = question.difficulty || 'medium';
    analytics.byDifficulty[diff].total++;
    if (evaluation.isCorrect) analytics.byDifficulty[diff].correct++;

    const qType = question.type;
    if (!analytics.byType[qType]) analytics.byType[qType] = { correct: 0, total: 0 };
    analytics.byType[qType].total++;
    if (evaluation.isCorrect) analytics.byType[qType].correct++;
  }

  obtainedMarks = Math.max(0, obtainedMarks);
  const totalMarks = quiz.totalMarks || attempt.answers.length;
  const percentage = totalMarks > 0 ? (obtainedMarks / totalMarks) * 100 : 0;
  const isPassed = obtainedMarks >= (quiz.passingMarks || 0);
  const grade = calculateGrade(percentage);

  attempt.status = autoSubmitted ? ATTEMPT_STATUS.AUTO_SUBMITTED : ATTEMPT_STATUS.SUBMITTED;
  attempt.submittedAt = new Date();
  attempt.timeSpent = Math.floor((attempt.submittedAt - attempt.startedAt) / 1000);
  await attempt.save();

  const skippedQuestions = attempt.answers.length - attemptedQuestions;

  const existingResults = await Result.countDocuments({ quiz: quiz._id });
  const rank = existingResults + 1;

  const result = await Result.create({
    attempt: attempt._id,
    student: studentId,
    quiz: quiz._id,
    exam: attempt.exam,
    totalQuestions: attempt.answers.length,
    attemptedQuestions,
    correctAnswers,
    wrongAnswers,
    skippedQuestions,
    totalMarks,
    obtainedMarks,
    negativeMarks,
    percentage,
    rank,
    isPassed,
    timeTaken: attempt.timeSpent,
    grade,
    analytics,
  });

  quiz.attemptCount += 1;
  quiz.averageScore =
    (quiz.averageScore * (quiz.attemptCount - 1) + percentage) / quiz.attemptCount;
  await quiz.save();

  await Student.findOneAndUpdate(
    { user: studentId },
    {
      $inc: { totalQuizzesAttempted: 1 },
    }
  );

  await createNotification({
    recipient: studentId,
    title: 'Quiz Result Available',
    message: `Your result for "${quiz.title}" is ready. Score: ${percentage.toFixed(1)}%`,
    type: NOTIFICATION_TYPES.RESULT,
    link: `/student/results/${result._id}`,
  });

  if (isPassed && percentage >= 70) {
    await Certificate.create({
      student: studentId,
      quiz: quiz._id,
      exam: attempt.exam,
      result: result._id,
      certificateNumber: generateCertificateNumber(),
      title: `Certificate of Achievement - ${quiz.title}`,
      score: percentage,
      grade,
    });
  }

  return result;
};

export const getLeaderboard = async (quizId, limit = 10) => {
  return Result.find({ quiz: quizId })
    .sort({ obtainedMarks: -1, timeTaken: 1 })
    .limit(limit)
    .populate('student', 'firstName lastName avatar');
};

export const importQuestionsFromExcel = async (rows, userId) => {
  const questions = [];
  for (const row of rows) {
    const question = {
      questionText: row.question || row.Question,
      type: (row.type || row.Type || 'mcq').toLowerCase(),
      marks: parseInt(row.marks || row.Marks, 10) || 1,
      difficulty: (row.difficulty || row.Difficulty || 'medium').toLowerCase(),
      correctAnswer: row.correctAnswer || row['Correct Answer'] || '',
      explanation: row.explanation || row.Explanation || '',
      createdBy: userId,
    };

    if (question.type === 'mcq') {
      question.options = [];
      for (let i = 1; i <= 4; i++) {
        const optText = row[`option${i}`] || row[`Option ${i}`];
        if (optText) {
          question.options.push({
            text: optText,
            isCorrect: (row.correctAnswer || row['Correct Answer']) === optText ||
              (row[`option${i}Correct`] === 'true') ||
              (row[`Option ${i} Correct`] === 'true'),
          });
        }
      }
    }

    questions.push(question);
  }

  return Question.insertMany(questions);
};
