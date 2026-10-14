const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.MAIL_USER,
    pass: process.env.MAIL_PASSWORD,
  },
});

const sendEmail = async ({ to, subject, html }) => {
  try {
    const info = await transporter.sendMail({
      from: `"CivicAI" <${process.env.MAIL_USER}>`,
      to,
      subject,
      html,
    });

    console.log(`[CivicAI] Email sent: ${info.messageId}`);

    return info;
  } catch (error) {
    console.error(`[CivicAI] Email Error: ${error.message}`);
    throw error;
  }
};

module.exports = {
  sendEmail,
};