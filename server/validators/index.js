import { body, param, query } from 'express-validator';
import { ROLES, QUESTION_TYPES, DIFFICULTY_LEVELS, QUIZ_STATUS } from '../config/constants.js';

const passwordValidation = body('password')
  .isLength({ min: 8 })
  .withMessage('Password must be at least 8 characters')
  .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])/)
  .withMessage('Password must contain uppercase, lowercase, number, and special character');

export const registerValidator = [
  body('firstName').trim().notEmpty().withMessage('First name is required').isLength({ max: 50 }),
  body('lastName').trim().notEmpty().withMessage('Last name is required').isLength({ max: 50 }),
  body('email').trim().isEmail().withMessage('Please provide a valid email').normalizeEmail(),
  passwordValidation,
  body('role')
    .optional()
    .isIn([ROLES.STUDENT, ROLES.TEACHER])
    .withMessage('Registration role must be student or teacher'),
];

export const loginValidator = [
  body('email').trim().isEmail().withMessage('Please provide a valid email').normalizeEmail(),
  body('password').notEmpty().withMessage('Password is required'),
];

export const forgotPasswordValidator = [
  body('email').trim().isEmail().withMessage('Please provide a valid email').normalizeEmail(),
];

export const resetPasswordValidator = [
  body('token').notEmpty().withMessage('Reset token is required'),
  passwordValidation,
  body('confirmPassword').custom((value, { req }) => {
    if (value !== req.body.password) {
      throw new Error('Passwords do not match');
    }
    return true;
  }),
];

export const changePasswordValidator = [
  body('currentPassword').notEmpty().withMessage('Current password is required'),
  passwordValidation,
  body('confirmPassword').custom((value, { req }) => {
    if (value !== req.body.password) {
      throw new Error('Passwords do not match');
    }
    return true;
  }),
];

export const updateProfileValidator = [
  body('firstName').optional().trim().isLength({ max: 50 }),
  body('lastName').optional().trim().isLength({ max: 50 }),
  body('phone').optional().trim(),
];

export const categoryValidator = [
  body('name').trim().notEmpty().withMessage('Category name is required').isLength({ max: 100 }),
  body('description').optional().trim().isLength({ max: 500 }),
  body('icon').optional().trim(),
  body('color').optional().trim(),
];

export const subjectValidator = [
  body('name').trim().notEmpty().withMessage('Subject name is required').isLength({ max: 100 }),
  body('code').optional().trim(),
  body('description').optional().trim().isLength({ max: 500 }),
  body('category').notEmpty().withMessage('Category is required').isMongoId(),
];

export const questionValidator = [
  body('questionText').trim().notEmpty().withMessage('Question text is required'),
  body('type').isIn(Object.values(QUESTION_TYPES)).withMessage('Invalid question type'),
  body('marks').optional().isInt({ min: 0 }),
  body('negativeMarks').optional().isFloat({ min: 0 }),
  body('difficulty').optional().isIn(Object.values(DIFFICULTY_LEVELS)),
  body('subject').optional().isMongoId(),
  body('category').optional().isMongoId(),
];

export const quizValidator = [
  body('title').trim().notEmpty().withMessage('Quiz title is required').isLength({ max: 200 }),
  body('description').optional().trim().isLength({ max: 1000 }),
  body('duration').isInt({ min: 1 }).withMessage('Duration must be at least 1 minute'),
  body('passingMarks').optional().isFloat({ min: 0 }),
  body('difficulty').optional().isIn(Object.values(DIFFICULTY_LEVELS)),
  body('status').optional().isIn(Object.values(QUIZ_STATUS)),
  body('subject').optional().isMongoId(),
  body('category').optional().isMongoId(),
];

export const examValidator = [
  body('title').trim().notEmpty().withMessage('Exam title is required'),
  body('quiz').notEmpty().withMessage('Quiz is required').isMongoId(),
  body('startDate').isISO8601().withMessage('Valid start date is required'),
  body('endDate').isISO8601().withMessage('Valid end date is required'),
  body('maxAttempts').optional().isInt({ min: 1 }),
];

export const mongoIdValidator = [
  param('id').isMongoId().withMessage('Invalid ID format'),
];

export const paginationValidator = [
  query('page').optional().isInt({ min: 1 }),
  query('limit').optional().isInt({ min: 1, max: 100 }),
  query('sortBy').optional().trim(),
  query('order').optional().isIn(['asc', 'desc']),
  query('search').optional().trim(),
];

export const submitAnswerValidator = [
  body('questionId').notEmpty().isMongoId(),
  body('selectedOptions').optional().isArray(),
  body('textAnswer').optional().trim(),
  body('timeSpent').optional().isInt({ min: 0 }),
  body('isBookmarked').optional().isBoolean(),
];
