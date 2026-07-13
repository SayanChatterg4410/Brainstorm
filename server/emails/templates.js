export const verificationEmailTemplate = (name, verificationUrl) => ({
  subject: 'Verify Your Email - Brainstorm',
  html: `
    <!DOCTYPE html>
    <html>
    <head><meta charset="utf-8"></head>
    <body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;">
      <div style="background: linear-gradient(135deg, #6366f1, #8b5cf6); padding: 30px; border-radius: 10px 10px 0 0; text-align: center;">
        <h1 style="color: white; margin: 0;">Brainstorm</h1>
      </div>
      <div style="background: #f9fafb; padding: 30px; border-radius: 0 0 10px 10px;">
        <h2>Hello ${name},</h2>
        <p>Thank you for registering with Brainstorm. Please verify your email address by clicking the button below:</p>
        <a href="${verificationUrl}" style="display: inline-block; background: #6366f1; color: white; padding: 12px 30px; text-decoration: none; border-radius: 6px; margin: 20px 0;">Verify Email</a>
        <p>Or copy this link: ${verificationUrl}</p>
        <p>This link expires in 24 hours.</p>
        <p>If you didn't create an account, please ignore this email.</p>
      </div>
    </body>
    </html>
  `,
});

export const resetPasswordTemplate = (name, resetUrl) => ({
  subject: 'Reset Your Password - Brainstorm',
  html: `
    <!DOCTYPE html>
    <html>
    <head><meta charset="utf-8"></head>
    <body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;">
      <div style="background: linear-gradient(135deg, #6366f1, #8b5cf6); padding: 30px; border-radius: 10px 10px 0 0; text-align: center;">
        <h1 style="color: white; margin: 0;">Brainstorm</h1>
      </div>
      <div style="background: #f9fafb; padding: 30px; border-radius: 0 0 10px 10px;">
        <h2>Hello ${name},</h2>
        <p>We received a request to reset your password. Click the button below to set a new password:</p>
        <a href="${resetUrl}" style="display: inline-block; background: #6366f1; color: white; padding: 12px 30px; text-decoration: none; border-radius: 6px; margin: 20px 0;">Reset Password</a>
        <p>Or copy this link: ${resetUrl}</p>
        <p>This link expires in 1 hour.</p>
        <p>If you didn't request this, please ignore this email.</p>
      </div>
    </body>
    </html>
  `,
});

export const examNotificationTemplate = (name, examTitle, startDate) => ({
  subject: `New Exam Scheduled: ${examTitle}`,
  html: `
    <!DOCTYPE html>
    <html>
    <body style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
      <h2>Hello ${name},</h2>
      <p>A new exam has been scheduled for you:</p>
      <div style="background: #f3f4f6; padding: 20px; border-radius: 8px; margin: 20px 0;">
        <h3 style="margin: 0 0 10px;">${examTitle}</h3>
        <p style="margin: 0;">Start Date: ${new Date(startDate).toLocaleString()}</p>
      </div>
      <p>Log in to your dashboard to view details and prepare.</p>
    </body>
    </html>
  `,
});

export const resultNotificationTemplate = (name, quizTitle, score, isPassed) => ({
  subject: `Result Available: ${quizTitle}`,
  html: `
    <!DOCTYPE html>
    <html>
    <body style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
      <h2>Hello ${name},</h2>
      <p>Your result for <strong>${quizTitle}</strong> is now available.</p>
      <div style="background: ${isPassed ? '#d1fae5' : '#fee2e2'}; padding: 20px; border-radius: 8px; margin: 20px 0;">
        <p style="margin: 0; font-size: 24px; font-weight: bold;">Score: ${score}%</p>
        <p style="margin: 5px 0 0;">Status: ${isPassed ? 'PASSED ✓' : 'FAILED ✗'}</p>
      </div>
      <p>Log in to view detailed analytics.</p>
    </body>
    </html>
  `,
});
