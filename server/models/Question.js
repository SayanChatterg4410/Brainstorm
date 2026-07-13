import mongoose from 'mongoose';
import { QUESTION_TYPES, DIFFICULTY_LEVELS } from '../config/constants.js';

const optionSchema = new mongoose.Schema(
  {
    text: { type: String, required: true },
    isCorrect: { type: Boolean, default: false },
    image: { type: String, default: '' },
  },
  { _id: true }
);

const questionSchema = new mongoose.Schema(
  {
    questionText: {
      type: String,
      required: [true, 'Question text is required'],
      trim: true,
    },
    type: {
      type: String,
      enum: Object.values(QUESTION_TYPES),
      required: [true, 'Question type is required'],
    },
    options: [optionSchema],
    correctAnswer: {
      type: String,
      default: '',
    },
    correctAnswers: [{ type: String }],
    image: {
      type: String,
      default: '',
    },
    explanation: {
      type: String,
      default: '',
    },
    marks: {
      type: Number,
      default: 0,
      min: [0, 'Marks cannot be negative'],
    },
    negativeMarks: {
      type: Number,
      default: 0,
      min: [0, 'Negative marks cannot be negative'],
    },
    difficulty: {
      type: String,
      enum: Object.values(DIFFICULTY_LEVELS),
      default: DIFFICULTY_LEVELS.MEDIUM,
    },
    subject: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Subject',
    },
    category: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Category',
    },
    tags: [{ type: String, trim: true }],
    timeLimit: {
      type: Number,
      default: 0,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
  },
  { timestamps: true }
);

questionSchema.index({ subject: 1, category: 1, difficulty: 1 });
questionSchema.index({ createdBy: 1 });
questionSchema.index({ type: 1 });
questionSchema.index({ questionText: 'text', tags: 'text' });

const Question = mongoose.model('Question', questionSchema);
export default Question;
