import mongoose from 'mongoose';
import { ATTEMPT_STATUS } from '../config/constants.js';

const answerSchema = new mongoose.Schema(
  {
    question: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Question',
      required: true,
    },
    selectedOptions: [{ type: String }],
    textAnswer: { type: String, default: '' },
    isCorrect: { type: Boolean, default: false },
    marksAwarded: { type: Number, default: 0 },
    timeSpent: { type: Number, default: 0 },
    isBookmarked: { type: Boolean, default: false },
    isReviewed: { type: Boolean, default: false },
  },
  { _id: true }
);

const attemptSchema = new mongoose.Schema(
  {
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
    answers: [answerSchema],
    status: {
      type: String,
      enum: Object.values(ATTEMPT_STATUS),
      default: ATTEMPT_STATUS.IN_PROGRESS,
    },
    startedAt: {
      type: Date,
      default: Date.now,
    },
    submittedAt: Date,
    timeSpent: {
      type: Number,
      default: 0,
    },
    currentQuestionIndex: {
      type: Number,
      default: 0,
    },
    tabSwitchCount: {
      type: Number,
      default: 0,
    },
    refreshCount: {
      type: Number,
      default: 0,
    },
    ipAddress: String,
    userAgent: String,
  },
  { timestamps: true }
);

attemptSchema.index({ student: 1, quiz: 1 });
attemptSchema.index({ exam: 1, student: 1 });
attemptSchema.index({ status: 1 });

const Attempt = mongoose.model('Attempt', attemptSchema);
export default Attempt;
