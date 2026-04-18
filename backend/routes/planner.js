const express = require('express');
const router = express.Router();
const { pool } = require('../config/db');
const { protect } = require('../middleware/auth');

router.use(protect);

const mapTask = (row) => ({
  _id: String(row.id),
  user: String(row.user_id),
  title: row.title,
  description: row.description,
  date: row.date,
  startTime: row.start_time,
  endTime: row.end_time,
  duration: row.duration,
  course: row.course_id
    ? { _id: String(row.course_id), title: row.course_title, platform: row.course_platform }
    : null,
  type: row.type,
  completed: row.completed,
  priority: row.priority,
  repeat: row.repeat,
  createdAt: row.created_at,
  updatedAt: row.updated_at,
});

// @route   GET /api/planner?date=YYYY-MM-DD
router.get('/', async (req, res) => {
  try {
    const { date, week } = req.query;
    const values = [req.user.id];
    let where = 'WHERE p.user_id = $1';

    if (date) {
      const start = new Date(date);
      start.setHours(0, 0, 0, 0);
      const end = new Date(date);
      end.setHours(23, 59, 59, 999);
      values.push(start.toISOString(), end.toISOString());
      where += ` AND p.date BETWEEN $${values.length - 1} AND $${values.length}`;
    } else if (week) {
      const start = new Date(week);
      start.setHours(0, 0, 0, 0);
      const end = new Date(start);
      end.setDate(end.getDate() + 6);
      end.setHours(23, 59, 59, 999);
      values.push(start.toISOString(), end.toISOString());
      where += ` AND p.date BETWEEN $${values.length - 1} AND $${values.length}`;
    }

    const { rows } = await pool.query(
      `SELECT p.*, c.title AS course_title, c.platform AS course_platform
       FROM planner_tasks p
       LEFT JOIN courses c ON p.course_id = c.id
       ${where}
       ORDER BY p.date ASC, p.start_time ASC`,
      values
    );
    const tasks = rows.map(mapTask);
    res.json({ success: true, count: tasks.length, tasks });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// @route   POST /api/planner
router.post('/', async (req, res) => {
  try {
    const { title, description, date, startTime, endTime, duration, course, type, completed, priority, repeat } = req.body;
    const { rows } = await pool.query(
      `INSERT INTO planner_tasks
        (user_id, title, description, date, start_time, end_time, duration, course_id, type, completed, priority, repeat)
       VALUES ($1, $2, COALESCE($3, ''), $4, COALESCE($5, ''), COALESCE($6, ''), $7, $8, $9, $10, $11, $12)
       RETURNING *`,
      [
        req.user.id,
        title,
        description,
        date,
        startTime,
        endTime,
        Number(duration || 60),
        course || null,
        type || 'study',
        Boolean(completed),
        priority || 'medium',
        repeat || 'none',
      ]
    );
    const taskWithCourse = await pool.query(
      `SELECT p.*, c.title AS course_title, c.platform AS course_platform
       FROM planner_tasks p LEFT JOIN courses c ON p.course_id = c.id
       WHERE p.id = $1`,
      [rows[0].id]
    );
    const task = mapTask(taskWithCourse.rows[0]);
    res.status(201).json({ success: true, task });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// @route   PUT /api/planner/:id
router.put('/:id', async (req, res) => {
  try {
    const current = await pool.query('SELECT * FROM planner_tasks WHERE id = $1 AND user_id = $2', [req.params.id, req.user.id]);
    if (!current.rows[0]) return res.status(404).json({ success: false, message: 'Task not found' });
    const next = { ...current.rows[0], ...req.body };
    await pool.query(
      `UPDATE planner_tasks
       SET title = $1, description = $2, date = $3, start_time = $4, end_time = $5, duration = $6, course_id = $7,
           type = $8, completed = $9, priority = $10, repeat = $11, updated_at = NOW()
       WHERE id = $12 AND user_id = $13`,
      [
        next.title,
        next.description || '',
        next.date,
        next.start_time || next.startTime || '',
        next.end_time || next.endTime || '',
        Number(next.duration || 60),
        next.course_id || next.course || null,
        next.type || 'study',
        Boolean(next.completed),
        next.priority || 'medium',
        next.repeat || 'none',
        req.params.id,
        req.user.id,
      ]
    );
    const updated = await pool.query(
      `SELECT p.*, c.title AS course_title, c.platform AS course_platform
       FROM planner_tasks p LEFT JOIN courses c ON p.course_id = c.id
       WHERE p.id = $1`,
      [req.params.id]
    );
    const task = mapTask(updated.rows[0]);
    res.json({ success: true, task });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// @route   PATCH /api/planner/:id/complete
router.patch('/:id/complete', async (req, res) => {
  try {
    const current = await pool.query(
      'SELECT completed FROM planner_tasks WHERE id = $1 AND user_id = $2',
      [req.params.id, req.user.id]
    );
    if (!current.rows[0]) return res.status(404).json({ success: false, message: 'Task not found' });
    await pool.query(
      'UPDATE planner_tasks SET completed = $1, updated_at = NOW() WHERE id = $2 AND user_id = $3',
      [!current.rows[0].completed, req.params.id, req.user.id]
    );
    const updated = await pool.query(
      `SELECT p.*, c.title AS course_title, c.platform AS course_platform
       FROM planner_tasks p LEFT JOIN courses c ON p.course_id = c.id
       WHERE p.id = $1`,
      [req.params.id]
    );
    const task = mapTask(updated.rows[0]);
    res.json({ success: true, task });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// @route   DELETE /api/planner/:id
router.delete('/:id', async (req, res) => {
  try {
    const result = await pool.query('DELETE FROM planner_tasks WHERE id = $1 AND user_id = $2 RETURNING id', [req.params.id, req.user.id]);
    if (!result.rows[0]) return res.status(404).json({ success: false, message: 'Task not found' });
    res.json({ success: true, message: 'Task deleted' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
