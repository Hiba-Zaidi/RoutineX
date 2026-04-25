const nodemailer = require('nodemailer');

// Create transporter
const transporter = nodemailer.createTransport({
  host: process.env.EMAIL_HOST || 'smtp.gmail.com',
  port: process.env.EMAIL_PORT || 587,
  secure: false, // true for 465, false for other ports
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

// Send welcome email
const sendWelcomeEmail = async (email, name) => {
  try {
    const mailOptions = {
      from: `"RoutineX Team" <${process.env.EMAIL_USER}>`,
      to: email,
      subject: '🎉 Welcome to RoutineX - Your Learning Journey Begins!',
      html: `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <title>Welcome to RoutineX</title>
          <style>
            body { font-family: 'Inter', Arial, sans-serif; line-height: 1.6; color: #333; margin: 0; padding: 0; background-color: #f8f9fa; }
            .container { max-width: 600px; margin: 0 auto; background: white; }
            .header { background: linear-gradient(135deg, #1e3a8a, #312e81); color: white; padding: 40px 30px; text-align: center; }
            .content { padding: 40px 30px; }
            .feature-grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 20px; margin: 30px 0; }
            .feature { text-align: center; padding: 20px; background: #f8f9fa; border-radius: 8px; }
            .feature-icon { font-size: 24px; margin-bottom: 10px; }
            .cta-button { display: inline-block; background: #7c5cfc; color: white; padding: 12px 30px; text-decoration: none; border-radius: 6px; font-weight: 600; margin: 20px 0; }
            .footer { background: #1a1a24; color: #9090b0; padding: 30px; text-align: center; font-size: 14px; }
            .highlight { color: #7c5cfc; font-weight: 600; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>🚀 Welcome to RoutineX, ${name}!</h1>
              <p>Your personalized learning platform is ready</p>
            </div>

            <div class="content">
              <h2>🎯 Your Learning Journey Begins</h2>
              <p>Thank you for joining RoutineX! We're excited to help you build consistent learning habits and achieve your goals.</p>

              <div class="feature-grid">
                <div class="feature">
                  <div class="feature-icon">📚</div>
                  <h3>Unified Course Hub</h3>
                  <p>Track all your courses in one place</p>
                </div>
                <div class="feature">
                  <div class="feature-icon">📅</div>
                  <h3>Smart Planner</h3>
                  <p>Schedule study sessions that fit your life</p>
                </div>
                <div class="feature">
                  <div class="feature-icon">📊</div>
                  <h3>Progress Tracking</h3>
                  <p>Visualize your learning momentum</p>
                </div>
                <div class="feature">
                  <div class="feature-icon">🔥</div>
                  <h3>Streak Building</h3>
                  <p>Stay motivated with daily consistency</p>
                </div>
              </div>

              <h3>🌟 Explore These Features First:</h3>
              <ul>
                <li><strong class="highlight">Add your first course</strong> - Start tracking your learning journey</li>
                <li><strong class="highlight">Set up your study schedule</strong> - Create a routine that works for you</li>
                <li><strong class="highlight">Explore our resource library</strong> - Discover top YouTube channels and tutorials</li>
                <li><strong class="highlight">Set learning reminders</strong> - Never miss a study session</li>
              </ul>

              <div style="text-align: center; margin: 40px 0;">
                <a href="${process.env.FRONTEND_URL || 'http://localhost:3001'}/dashboard" class="cta-button">
                  🚀 Start Your Learning Journey
                </a>
              </div>

              <p><strong>💡 Pro Tip:</strong> Consistency is key! Set small, achievable goals and build from there. Our streak system will help you stay motivated.</p>

              <p>Need help getting started? Reply to this email or visit our contact page.</p>

              <p>Happy learning!<br>The RoutineX Team</p>
            </div>

            <div class="footer">
              <p>© 2026 RoutineX Inc. | <a href="${process.env.FRONTEND_URL || 'http://localhost:3001'}/contact" style="color: #7c5cfc;">Contact Us</a></p>
              <p>Made for learners everywhere · Building better learning habits</p>
            </div>
          </div>
        </body>
        </html>
      `,
    };

    await transporter.sendMail(mailOptions);
    console.log(`✅ Welcome email sent to ${email}`);
    return true;
  } catch (error) {
    console.error('❌ Error sending welcome email:', error);
    return false;
  }
};

// Send reminder email
const sendReminderEmail = async (email, name, reminderType, customMessage = '') => {
  try {
    const subjectMap = {
      'study_session': '📚 Time for your study session!',
      'course_review': '🔄 Don\'t forget to review your course',
      'streak_maintenance': '🔥 Keep your learning streak alive!',
      'goal_check': '🎯 How\'s your learning goal progressing?',
    };

    const subject = subjectMap[reminderType] || '📅 RoutineX Learning Reminder';

    const mailOptions = {
      from: `"RoutineX Team" <${process.env.EMAIL_USER}>`,
      to: email,
      subject: subject,
      html: `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="utf-8">
          <style>
            body { font-family: 'Inter', Arial, sans-serif; line-height: 1.6; color: #333; margin: 0; padding: 0; background-color: #f8f9fa; }
            .container { max-width: 500px; margin: 0 auto; background: white; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 20px rgba(0,0,0,0.1); }
            .header { background: linear-gradient(135deg, #1e3a8a, #312e81); color: white; padding: 30px 20px; text-align: center; }
            .content { padding: 30px 20px; }
            .cta-button { display: inline-block; background: #7c5cfc; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; font-weight: 600; margin: 20px 0; }
            .footer { background: #f8f9fa; padding: 20px; text-align: center; font-size: 12px; color: #666; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h2>Hi ${name}! 👋</h2>
              <p>${customMessage || 'It\'s time to continue your learning journey!'}</p>
            </div>

            <div class="content">
              <p>Remember: <strong>Consistency beats perfection</strong>. Even 15-20 minutes of focused learning can make a big difference.</p>

              <div style="text-align: center;">
                <a href="${process.env.FRONTEND_URL || 'http://localhost:3001'}/dashboard" class="cta-button">
                  Continue Learning →
                </a>
              </div>

              <p style="font-size: 14px; color: #666; margin-top: 20px;">
                💡 Tip: Set a timer and focus on quality over quantity.
              </p>
            </div>

            <div class="footer">
              <p>RoutineX • Building better learning habits</p>
              <p><a href="${process.env.FRONTEND_URL || 'http://localhost:3001'}/settings" style="color: #7c5cfc;">Manage reminders</a></p>
            </div>
          </div>
        </body>
        </html>
      `,
    };

    await transporter.sendMail(mailOptions);
    console.log(`✅ Reminder email sent to ${email} for ${reminderType}`);
    return true;
  } catch (error) {
    console.error('❌ Error sending reminder email:', error);
    return false;
  }
};

module.exports = {
  sendWelcomeEmail,
  sendReminderEmail,
};