import mongoose from 'mongoose';
import { QUIZ_STATUS, DIFFICULTY_LEVELS } from '../config/constants.js';

const quizSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Quiz title is required'],
      trim: true,
      maxlength: [200, 'Title cannot exceed 200 characters'],
    },
    description: {
      type: String,
      default: '',
      maxlength: [1000, 'Description cannot exceed 1000 characters'],
    },
    subject: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Subject',
    },
    category: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Category',
    },
    questions: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Question',
      },
    ],
    totalMarks: {
      type: Number,
      default: 0,
    },
    passingMarks: {
      type: Number,
      default: 0,
    },
    duration: {
      type: Number,
      required: [true, 'Duration is required'],
      min: [1, 'Duration must be at least 1 minute'],
    },
    difficulty: {
      type: String,
      enum: Object.values(DIFFICULTY_LEVELS),
      default: DIFFICULTY_LEVELS.MEDIUM,
    },
    status: {
      type: String,
      enum: Object.values(QUIZ_STATUS),
      default: QUIZ_STATUS.DRAFT,
    },
    settings: {
      shuffleQuestions: { type: Boolean, default: false },
      shuffleOptions: { type: Boolean, default: false },
      showResults: { type: Boolean, default: true },
      showExplanation: { type: Boolean, default: true },
      allowReview: { type: Boolean, default: true },
      negativeMarking: { type: Boolean, default: false },
      randomQuestions: { type: Boolean, default: false },
      randomQuestionCount: { type: Number, default: 0 },
      questionTimer: { type: Boolean, default: false },
      fullscreenMode: { type: Boolean, default: true },
      preventRefresh: { type: Boolean, default: true },
      preventBackButton: { type: Boolean, default: true },
      autoSubmit: { type: Boolean, default: true },
    },
    scheduledAt: Date,
    publishedAt: Date,
    thumbnail: {
      type: String,
      default: '',
    },
    tags: [{ type: String, trim: true }],
    attemptCount: {
      type: Number,
      default: 0,
    },
    averageScore: {
      type: Number,
      default: 0,
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
  },
  { timestamps: true }
);

quizSchema.index({ title: 'text', description: 'text', tags: 'text' });
quizSchema.index({ status: 1, createdBy: 1 });
quizSchema.index({ subject: 1, category: 1 });

const Quiz = mongoose.model('Quiz', quizSchema);
export default Quiz;
