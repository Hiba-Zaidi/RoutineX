const express = require('express');
const router = express.Router();
const { pool } = require('../config/db');
const { protect } = require('../middleware/auth');

router.use(protect);

// @route   GET /api/progress/stats
router.get('/stats', async (req, res) => {
  try {
    const userId = req.user.id;

    const totalCoursesQ = pool.query('SELECT COUNT(*)::int AS count FROM courses WHERE user_id = $1', [userId]);
    const completedCoursesQ = pool.query("SELECT COUNT(*)::int AS count FROM courses WHERE user_id = $1 AND status = 'completed'", [userId]);
    const inProgressCoursesQ = pool.query("SELECT COUNT(*)::int AS count FROM courses WHERE user_id = $1 AND status = 'in-progress'", [userId]);
    const totalTasksQ = pool.query('SELECT COUNT(*)::int AS count FROM planner_tasks WHERE user_id = $1', [userId]);
    const completedTasksQ = pool.query('SELECT COUNT(*)::int AS count FROM planner_tasks WHERE user_id = $1 AND completed = TRUE', [userId]);

    // Weekly completed tasks
    const weekStart = new Date();
    weekStart.setDate(weekStart.getDate() - 7);
    const weeklyCompletedQ = pool.query(
      'SELECT COUNT(*)::int AS count FROM planner_tasks WHERE user_id = $1 AND completed = TRUE AND date >= $2',
      [userId, weekStart.toISOString()]
    );
    const weeklyHoursQ = pool.query(
      'SELECT COALESCE(SUM(duration), 0)::float AS minutes FROM planner_tasks WHERE user_id = $1 AND completed = TRUE AND date >= $2',
      [userId, weekStart.toISOString()]
    );
    const userQ = pool.query('SELECT streak, badges FROM users WHERE id = $1', [userId]);

    const [totalCoursesR, completedCoursesR, inProgressCoursesR, totalTasksR, completedTasksR, weeklyCompletedR, weeklyHoursR, userR] =
      await Promise.all([totalCoursesQ, completedCoursesQ, inProgressCoursesQ, totalTasksQ, completedTasksQ, weeklyCompletedQ, weeklyHoursQ, userQ]);

    const totalCourses = totalCoursesR.rows[0].count;
    const completedCourses = completedCoursesR.rows[0].count;
    const inProgressCourses = inProgressCoursesR.rows[0].count;
    const totalTasks = totalTasksR.rows[0].count;
    const completedTasks = completedTasksR.rows[0].count;
    const weeklyCompleted = weeklyCompletedR.rows[0].count;
    const weeklyHours = (weeklyHoursR.rows[0].minutes || 0) / 60;
    const user = userR.rows[0];

    // Check and award badges
    const badges = [...(user.badges || [])];
    const badgeNames = badges.map(b => b.name);

    if (completedCourses >= 1 && !badgeNames.includes('First Course')) {
      badges.push({ name: 'First Course', icon: '🎓' });
    }
    if (completedTasks >= 10 && !badgeNames.includes('Task Master')) {
      badges.push({ name: 'Task Master', icon: '✅' });
    }
    if (user.streak >= 7 && !badgeNames.includes('Week Warrior')) {
      badges.push({ name: 'Week Warrior', icon: '🔥' });
    }
    if (completedCourses >= 5 && !badgeNames.includes('Scholar')) {
      badges.push({ name: 'Scholar', icon: '📚' });
    }
    if (weeklyHours >= 10 && !badgeNames.includes('Study Beast')) {
      badges.push({ name: 'Study Beast', icon: '💪' });
    }

    if (badges.length !== (user.badges || []).length) {
      await pool.query('UPDATE users SET badges = $1::jsonb, updated_at = NOW() WHERE id = $2', [JSON.stringify(badges), userId]);
    }

    res.json({
      success: true,
      stats: {
        totalCourses,
        completedCourses,
        inProgressCourses,
        totalTasks,
        completedTasks,
        completionRate: totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0,
        weeklyCompleted,
        weeklyHours: Math.round(weeklyHours * 10) / 10,
        streak: user.streak,
        badges,
      },
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// @route GET /api/progress/weekly-chart
router.get('/weekly-chart', async (req, res) => {
  try {
    const days = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      d.setHours(0, 0, 0, 0);
      const end = new Date(d);
      end.setHours(23, 59, 59, 999);
      const stats = await pool.query(
        `SELECT
          COUNT(*)::int AS tasks,
          COUNT(*) FILTER (WHERE completed = TRUE)::int AS completed,
          COALESCE(SUM(duration) FILTER (WHERE completed = TRUE), 0)::float AS minutes
         FROM planner_tasks
         WHERE user_id = $1 AND date BETWEEN $2 AND $3`,
        [req.user.id, d.toISOString(), end.toISOString()]
      );
      const dayStats = stats.rows[0];
      const hours = (dayStats.minutes || 0) / 60;
      days.push({
        day: d.toLocaleDateString('en-US', { weekday: 'short' }),
        date: d.toISOString().split('T')[0],
        tasks: dayStats.tasks,
        completed: dayStats.completed,
        hours: Math.round(hours * 10) / 10,
      });
    }
    res.json({ success: true, data: days });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
