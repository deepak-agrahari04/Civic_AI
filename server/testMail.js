require('dotenv').config();

const { sendEmail } = require('./services/emailService');

const test = async () => {
  try {
    await sendEmail({
      to: process.env.MAIL_USER,
      subject: 'CivicAI Email Test',
      html: `
        <h2>CivicAI Email Test</h2>
        <p>This is a test email from your CivicAI backend.</p>
        <p>Nodemailer and Gmail are working correctly.</p>
      `,
    });

    console.log('Test email sent successfully!');
  } catch (error) {
    console.error('Test failed:', error.message);
  }
};

test();