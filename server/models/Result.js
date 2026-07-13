import mongoose from 'mongoose';

const resultSchema = new mongoose.Schema(
  {
    attempt: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Attempt',
      required: true,
      unique: true,
    },
    student: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    quiz: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Quiz',
      required: true,
    },
    exam: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Exam',
    },
    totalQuestions: {
      type: Number,
      default: 0,
    },
    attemptedQuestions: {
      type: Number,
      default: 0,
    },
    correctAnswers: {
      type: Number,
      default: 0,
    },
    wrongAnswers: {
      type: Number,
      default: 0,
    },
    skippedQuestions: {
      type: Number,
      default: 0,
    },
    totalMarks: {
      type: Number,
      default: 0,
    },
    obtainedMarks: {
      type: Number,
      default: 0,
    },
    negativeMarks: {
      type: Number,
      default: 0,
    },
    percentage: {
      type: Number,
      default: 0,
    },
    rank: {
      type: Number,
      default: 0,
    },
    isPassed: {
      type: Boolean,
      default: false,
    },
    timeTaken: {
      type: Number,
      default: 0,
    },
    grade: {
      type: String,
      default: 'F',
    },
    analytics: {
      byDifficulty: {
        easy: { correct: Number, total: Number },
        medium: { correct: Number, total: Number },
        hard: { correct: Number, total: Number },
      },
      byType: mongoose.Schema.Types.Mixed,
    },
  },
  { timestamps: true }
);

resultSchema.index({ student: 1, quiz: 1 });
resultSchema.index({ exam: 1, percentage: -1 });
resultSchema.index({ quiz: 1, obtainedMarks: -1 });

const Result = mongoose.model('Result', resultSchema);
export default Result;
