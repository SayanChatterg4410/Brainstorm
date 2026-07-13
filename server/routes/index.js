import { Router } from 'express';
import authRoutes from './authRoutes.js';
import userRoutes from './userRoutes.js';
import categoryRoutes from './categoryRoutes.js';
import subjectRoutes from './subjectRoutes.js';
import questionRoutes from './questionRoutes.js';
import quizRoutes from './quizRoutes.js';
import examRoutes from './examRoutes.js';
import attemptRoutes from './attemptRoutes.js';
import notificationRoutes from './notificationRoutes.js';
import dashboardRoutes from './dashboardRoutes.js';

const router = Router();

router.use('/auth', authRoutes);
router.use('/users', userRoutes);
router.use('/categories', categoryRoutes);
router.use('/subjects', subjectRoutes);
router.use('/questions', questionRoutes);
router.use('/quizzes', quizRoutes);
router.use('/exams', examRoutes);
router.use('/attempts', attemptRoutes);
router.use('/notifications', notificationRoutes);
router.use('/dashboard', dashboardRoutes);

import { sendEmail } from '../services/emailService.js';
import { sendSuccess } from '../utils/apiResponse.js';

router.post('/feedback', async (req, res, next) => {
  try {
    const { name, email, rating, message } = req.body;
    
    if (!name || !email || !rating || !message) {
      return res.status(400).json({ success: false, message: 'All fields are required.' });
    }

    const mailSent = await sendEmail({
      to: 'sayanchatterg4410@gmail.com',
      subject: `New Feedback Rating (${rating}/5) from ${name}`,
      html: `
        <div style="font-family: Arial, sans-serif; padding: 20px; color: #333; max-width: 600px; border: 1px solid #eee; border-radius: 10px;">
          <h2 style="color: #6366f1; border-bottom: 2px solid #6366f1; padding-bottom: 10px;">New Feedback Received</h2>
          <p><strong>Name:</strong> ${name}</p>
          <p><strong>Email:</strong> ${email}</p>
          <p><strong>Rating:</strong> ${'★'.repeat(rating)}${'☆'.repeat(5-rating)} (${rating}/5)</p>
          <p><strong>Message:</strong></p>
          <div style="background-color: #f9f9f9; padding: 15px; border-radius: 5px; border-left: 4px solid #cbd5e1; margin-top: 10px;">
            ${message.replace(/\n/g, '<br/>')}
          </div>
        </div>
      `,
    });

    if (!mailSent) {
      console.log('\n======================================================');
      console.log(`[SMTP SIMULATION] Email to: sayanchatterg4410@gmail.com`);
      console.log(`[SMTP SIMULATION] Subject: New Feedback Rating (${rating}/5) from ${name}`);
      console.log(`[SMTP SIMULATION] Rating: ${rating}/5`);
      console.log(`[SMTP SIMULATION] Message: ${message}`);
      console.log('======================================================\n');
    }

    sendSuccess(res, 200, 'Feedback sent successfully!', { emailSent: mailSent });
  } catch (error) {
    next(error);
  }
});

router.get('/health', (req, res) => {
  res.status(200).json({ success: true, message: 'Brainstorm API is running', timestamp: new Date().toISOString() });
});

export default router;
