import createTransporter from '../config/email.js';

export const sendEmail = async ({ to, subject, html }) => {
  try {
    const transporter = createTransporter();
    await transporter.sendMail({
      from: process.env.EMAIL_FROM,
      to,
      subject,
      html,
    });
    return true;
  } catch (error) {
    console.error('Email send error:', error.message);
    return false;
  }
};

export const sendBulkEmail = async (recipients) => {
  const results = await Promise.allSettled(
    recipients.map((recipient) => sendEmail(recipient))
  );
  return results;
};
