import dotenv from 'dotenv';
import connectDB from '../config/db.js';
import User from '../models/User.js';
import Student from '../models/Student.js';
import Teacher from '../models/Teacher.js';
import Category from '../models/Category.js';
import Subject from '../models/Subject.js';
import Question from '../models/Question.js';
import Quiz from '../models/Quiz.js';
import { ROLES, QUIZ_STATUS, DIFFICULTY_LEVELS, QUESTION_TYPES } from '../config/constants.js';

dotenv.config();

const seed = async () => {
  try {
    await connectDB();
    console.log('Connected to MongoDB');

    await Promise.all([
      User.deleteMany(),
      Student.deleteMany(),
      Teacher.deleteMany(),
      Category.deleteMany(),
      Subject.deleteMany(),
      Question.deleteMany(),
      Quiz.deleteMany(),
    ]);

    const superAdmin = await User.create({
      firstName: 'Super',
      lastName: 'Admin',
      email: 'superadmin@brainstorm.com',
      password: 'Admin@123456',
      role: ROLES.SUPER_ADMIN,
      isEmailVerified: true,
    });

    const admin = await User.create({
      firstName: 'System',
      lastName: 'Admin',
      email: 'admin@brainstorm.com',
      password: 'Admin@123456',
      role: ROLES.ADMIN,
      isEmailVerified: true,
    });

    const teacherUser = await User.create({
      firstName: 'John',
      lastName: 'Teacher',
      email: 'teacher@brainstorm.com',
      password: 'Teacher@123',
      role: ROLES.TEACHER,
      isEmailVerified: true,
    });

    const studentUser = await User.create({
      firstName: 'Jane',
      lastName: 'Student',
      email: 'student@brainstorm.com',
      password: 'Student@123',
      role: ROLES.STUDENT,
      isEmailVerified: true,
    });

    await Student.create({ user: studentUser._id, grade: '10', section: 'A' });
    await Teacher.create({ user: teacherUser._id, department: 'Science', specialization: 'Physics' });

    const categories = await Category.insertMany([
      { name: 'Science', description: 'Science related subjects', icon: 'flask', color: '#6366f1', createdBy: admin._id },
      { name: 'Mathematics', description: 'Math subjects', icon: 'calculator', color: '#8b5cf6', createdBy: admin._id },
      { name: 'Language', description: 'Language subjects', icon: 'book', color: '#ec4899', createdBy: admin._id },
    ]);

    const subjects = await Subject.insertMany([
      { name: 'Physics', code: 'PHY101', category: categories[0]._id, createdBy: admin._id },
      { name: 'Chemistry', code: 'CHE101', category: categories[0]._id, createdBy: admin._id },
      { name: 'Algebra', code: 'MATH101', category: categories[1]._id, createdBy: admin._id },
      { name: 'English', code: 'ENG101', category: categories[2]._id, createdBy: admin._id },
    ]);

    const questions = await Question.insertMany([
      {
        questionText: 'What is the speed of light in vacuum?',
        type: QUESTION_TYPES.MCQ,
        options: [
          { text: '3 × 10⁸ m/s', isCorrect: true },
          { text: '3 × 10⁶ m/s', isCorrect: false },
          { text: '3 × 10¹⁰ m/s', isCorrect: false },
          { text: '3 × 10⁵ m/s', isCorrect: false },
        ],
        marks: 2,
        difficulty: DIFFICULTY_LEVELS.EASY,
        subject: subjects[0]._id,
        category: categories[0]._id,
        explanation: 'The speed of light in vacuum is approximately 3 × 10⁸ meters per second.',
        createdBy: teacherUser._id,
      },
      {
        questionText: 'Water boils at 100°C at sea level.',
        type: QUESTION_TYPES.TRUE_FALSE,
        correctAnswer: 'true',
        marks: 1,
        difficulty: DIFFICULTY_LEVELS.EASY,
        subject: subjects[1]._id,
        category: categories[0]._id,
        explanation: 'At standard atmospheric pressure (sea level), water boils at 100°C.',
        createdBy: teacherUser._id,
      },
      {
        questionText: 'What is the value of π (pi) approximately?',
        type: QUESTION_TYPES.MCQ,
        options: [
          { text: '3.14159', isCorrect: true },
          { text: '2.71828', isCorrect: false },
          { text: '1.41421', isCorrect: false },
          { text: '1.61803', isCorrect: false },
        ],
        marks: 2,
        difficulty: DIFFICULTY_LEVELS.MEDIUM,
        subject: subjects[2]._id,
        category: categories[1]._id,
        createdBy: teacherUser._id,
      },
      {
        questionText: 'The chemical symbol for Gold is ____.',
        type: QUESTION_TYPES.FILL_BLANK,
        correctAnswers: ['Au', 'au'],
        marks: 1,
        difficulty: DIFFICULTY_LEVELS.MEDIUM,
        subject: subjects[1]._id,
        category: categories[0]._id,
        createdBy: teacherUser._id,
      },
      {
        questionText: 'Explain Newton\'s First Law of Motion.',
        type: QUESTION_TYPES.LONG_ANSWER,
        marks: 5,
        difficulty: DIFFICULTY_LEVELS.HARD,
        subject: subjects[0]._id,
        category: categories[0]._id,
        createdBy: teacherUser._id,
      },
    ]);

    await Quiz.create({
      title: 'General Science Quiz',
      description: 'A comprehensive quiz covering basic science concepts',
      subject: subjects[0]._id,
      category: categories[0]._id,
      questions: questions.map((q) => q._id),
      totalMarks: questions.reduce((s, q) => s + q.marks, 0),
      passingMarks: 5,
      duration: 30,
      difficulty: DIFFICULTY_LEVELS.MEDIUM,
      status: QUIZ_STATUS.PUBLISHED,
      publishedAt: new Date(),
      createdBy: teacherUser._id,
      settings: {
        shuffleQuestions: true,
        showResults: true,
        showExplanation: true,
        negativeMarking: false,
      },
    });

    console.log('Database seeded successfully!');
    console.log('\nDemo Accounts:');
    console.log('Super Admin: superadmin@brainstorm.com / Admin@123456');
    console.log('Admin: admin@brainstorm.com / Admin@123456');
    console.log('Teacher: teacher@brainstorm.com / Teacher@123');
    console.log('Student: student@brainstorm.com / Student@123');

    process.exit(0);
  } catch (error) {
    console.error('Seed error:', error);
    process.exit(1);
  }
};

seed();
