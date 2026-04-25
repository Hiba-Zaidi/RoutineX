const express = require('express');
const router = express.Router();
const { pool } = require('../config/db');
const { protect } = require('../middleware/auth');

// All routes are protected
router.use(protect);

const mapCourse = (row) => ({
  _id: String(row.id),
  user: String(row.user_id),
  title: row.title,
  description: row.description,
  url: row.url,
  platform: row.platform,
  thumbnail: row.thumbnail,
  category: row.category,
  status: row.status,
  progress: row.progress,
  totalHours: Number(row.total_hours),
  completedHours: Number(row.completed_hours),
  notes: row.notes,
  createdAt: row.created_at,
  updatedAt: row.updated_at,
});

// @route   GET /api/courses
router.get('/', async (req, res) => {
  try {
    const { status, category } = req.query;
    const values = [req.user.id];
    let where = 'WHERE user_id = $1';
    if (status) {
      values.push(status);
      where += ` AND status = $${values.length}`;
    }
    if (category) {
      values.push(category);
      where += ` AND category = $${values.length}`;
    }

    const { rows } = await pool.query(`
      SELECT * FROM courses ${where}
      ORDER BY
        CASE WHEN platform = 'YouTube' THEN 0
             WHEN platform = 'Udemy' THEN 1
             WHEN platform = 'Coursera' THEN 2
             ELSE 3 END,
        created_at DESC`, values);
    const courses = rows.map(mapCourse);
    res.json({ success: true, count: courses.length, courses });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// @route   POST /api/courses
router.post('/', async (req, res) => {
  try {
    const { title, description, url, platform, category, totalHours, thumbnail } = req.body;

    // Auto-detect YouTube thumbnail
    let thumb = thumbnail;
    if (!thumb && url && url.includes('youtube.com')) {
      const videoId = url.split('v=')[1]?.split('&')[0];
      if (videoId) thumb = `https://img.youtube.com/vi/${videoId}/hqdefault.jpg`;
    }

    const detectedPlatform = platform || (url?.includes('youtube') ? 'YouTube' : url?.includes('udemy') ? 'Udemy' : 'Other');
    const { rows } = await pool.query(
      `INSERT INTO courses
        (user_id, title, description, url, platform, category, total_hours, thumbnail)
       VALUES ($1, $2, COALESCE($3, ''), COALESCE($4, ''), $5, $6, $7, $8)
       RETURNING *`,
      [req.user.id, title, description, url, detectedPlatform, category || 'General', Number(totalHours || 0), thumb || '']
    );
    const course = mapCourse(rows[0]);

    res.status(201).json({ success: true, course });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// @route   GET /api/courses/:id
router.get('/:id', async (req, res) => {
  try {
    const { rows } = await pool.query('SELECT * FROM courses WHERE id = $1 AND user_id = $2', [req.params.id, req.user.id]);
    const course = rows[0] ? mapCourse(rows[0]) : null;
    if (!course) return res.status(404).json({ success: false, message: 'Course not found' });
    res.json({ success: true, course });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// @route   PUT /api/courses/:id
router.put('/:id', async (req, res) => {
  try {
    const current = await pool.query('SELECT * FROM courses WHERE id = $1 AND user_id = $2', [req.params.id, req.user.id]);
    if (!current.rows[0]) return res.status(404).json({ success: false, message: 'Course not found' });

    const next = { ...current.rows[0], ...req.body };
    const { rows } = await pool.query(
      `UPDATE courses
       SET title = $1, description = $2, url = $3, platform = $4, thumbnail = $5, category = $6,
           status = $7, progress = $8, total_hours = $9, completed_hours = $10, notes = $11, updated_at = NOW()
       WHERE id = $12 AND user_id = $13
       RETURNING *`,
      [
        next.title,
        next.description || '',
        next.url || '',
        next.platform || 'Other',
        next.thumbnail || '',
        next.category || 'General',
        next.status || 'not-started',
        Number(next.progress || 0),
        Number(next.total_hours || next.totalHours || 0),
        Number(next.completed_hours || next.completedHours || 0),
        next.notes || '',
        req.params.id,
        req.user.id,
      ]
    );
    const course = mapCourse(rows[0]);
    res.json({ success: true, course });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// @route   DELETE /api/courses/:id
router.delete('/:id', async (req, res) => {
  try {
    const result = await pool.query('DELETE FROM courses WHERE id = $1 AND user_id = $2 RETURNING id', [req.params.id, req.user.id]);
    if (!result.rows[0]) return res.status(404).json({ success: false, message: 'Course not found' });
    res.json({ success: true, message: 'Course deleted' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// @route   PATCH /api/courses/:id/progress
router.patch('/:id/progress', async (req, res) => {
  try {
    const { progress, completedHours } = req.body;
    let status = 'not-started';
    if (progress >= 100) status = 'completed';
    else if (progress > 0) status = 'in-progress';

    const { rows } = await pool.query(
      `UPDATE courses
       SET progress = $1,
           completed_hours = COALESCE($2, completed_hours),
           status = $3,
           updated_at = NOW()
       WHERE id = $4 AND user_id = $5
       RETURNING *`,
      [Number(progress || 0), completedHours !== undefined ? Number(completedHours) : null, status, req.params.id, req.user.id]
    );
    const course = rows[0] ? mapCourse(rows[0]) : null;
    if (!course) return res.status(404).json({ success: false, message: 'Course not found' });
    res.json({ success: true, course });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
