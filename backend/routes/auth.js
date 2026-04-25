const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const { pool } = require('../config/db');
const { protect } = require('../middleware/auth');
const { sendWelcomeEmail } = require('../utils/emailService');

const signToken = (id) => jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRE });
const mapUser = (row) => ({
  id: row.id,
  _id: String(row.id),
  name: row.name,
  email: row.email,
  streak: row.streak,
  badges: row.badges || [],
});

// @route   POST /api/auth/signup
router.post('/signup', async (req, res) => {
  try {
    const { name, email, password } = req.body;
    const normalizedEmail = (email || '').trim().toLowerCase();

    const existingUser = await pool.query('SELECT id FROM users WHERE email = $1', [normalizedEmail]);
    if (existingUser.rows[0]) {
      return res.status(400).json({ success: false, message: 'Email already registered' });
    }

    const hashedPassword = await bcrypt.hash(password, 12);
    const { rows } = await pool.query(
      `INSERT INTO users (name, email, password)
       VALUES ($1, $2, $3)
       RETURNING id, name, email, streak, badges`,
      [name, normalizedEmail, hashedPassword]
    );
    const user = rows[0];
    const token = signToken(user.id);

    // Send welcome email asynchronously (don't wait for it to complete)
    sendWelcomeEmail(user.email, user.name).catch(err =>
      console.error('Failed to send welcome email:', err)
    );

    res.status(201).json({
      success: true,
      token,
      user: mapUser(user),
      message: 'Account created successfully! Check your email for a welcome message.',
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// @route   POST /api/auth/login
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    const normalizedEmail = (email || '').trim().toLowerCase();

    const { rows } = await pool.query(
      'SELECT id, name, email, password, streak, badges, last_active FROM users WHERE email = $1',
      [normalizedEmail]
    );
    const user = rows[0];
    if (!user || !(await bcrypt.compare(password, user.password))) {
      return res.status(401).json({ success: false, message: 'Invalid email or password' });
    }

    // Update streak
    const today = new Date();
    const lastActive = new Date(user.last_active);
    const diffDays = Math.floor((today - lastActive) / (1000 * 60 * 60 * 24));
    if (diffDays === 1) {
      user.streak += 1;
    } else if (diffDays > 1) {
      user.streak = 1;
    }
    await pool.query('UPDATE users SET streak = $1, last_active = NOW(), updated_at = NOW() WHERE id = $2', [user.streak, user.id]);

    const token = signToken(user.id);

    res.json({
      success: true,
      token,
      user: mapUser(user),
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// @route   GET /api/auth/me
router.get('/me', protect, async (req, res) => {
  try {
    const { rows } = await pool.query(
      'SELECT id, name, email, streak, badges FROM users WHERE id = $1',
      [req.user.id]
    );
    const user = rows[0];
    res.json({
      success: true,
      user: mapUser(user),
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// @route   PUT /api/auth/profile
router.put('/profile', protect, async (req, res) => {
  try {
    const { name, avatar } = req.body;
    const { rows } = await pool.query(
      `UPDATE users
       SET name = COALESCE($1, name), avatar = COALESCE($2, avatar), updated_at = NOW()
       WHERE id = $3
       RETURNING id, name, email, streak, badges`,
      [name, avatar, req.user.id]
    );
    res.json({ success: true, user: mapUser(rows[0]) });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
