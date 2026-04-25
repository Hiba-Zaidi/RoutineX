const express = require('express');
const nodemailer = require('nodemailer');
const { pool } = require('../config/db');

const SUPPORT_EMAILS = ['hibaalizaidi21@gmail.com', 'Zaidali9759@gmail.com'];

const createTransporter = () => {
  if (!process.env.SMTP_HOST) return null;
  return nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT || 587),
    secure: process.env.SMTP_SECURE === 'true',
    auth: process.env.SMTP_USER ? {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    } : undefined,
  });
};

const router = express.Router();

router.post('/', async (req, res) => {
  try {
    const { name, email, phone, subject, message } = req.body;
    if (!name || !email || !phone || !message) {
      return res.status(400).json({ success: false, message: 'Please provide name, email, phone, and message.' });
    }

    await pool.query(
      `INSERT INTO contacts (name, email, phone, subject, message)
       VALUES ($1, $2, $3, COALESCE(NULLIF($4, ''), 'General inquiry'), $5)`,
      [name.trim(), email.trim(), phone.trim(), subject?.trim(), message.trim()]
    );

    const transporter = createTransporter();
    if (transporter) {
      await transporter.sendMail({
        from: process.env.SMTP_FROM || 'RoutineX <no-reply@routinex.app>',
        to: SUPPORT_EMAILS.join(','),
        subject: `RoutineX contact request from ${name}`,
        text: `Name: ${name}\nEmail: ${email}\nPhone: ${phone}\nSubject: ${subject || 'General inquiry'}\n\nMessage:\n${message}`,
      });
    } else {
      console.log('Contact request received:', { name, email, phone, subject, message });
    }

    res.json({ success: true, message: 'Thanks! Your message has been received. We will reply by email soon.' });
  } catch (err) {
    console.error('Contact route error:', err);
    res.status(500).json({ success: false, message: 'Unable to submit your request at this time.' });
  }
});

module.exports = router;
