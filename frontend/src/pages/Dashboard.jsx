import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { format } from 'date-fns';
import ReminderSettings from '../components/ReminderSettings';

const StatCard = ({ icon, label, value, color, sub }) => (
  <div className="card" style={{ position: 'relative', overflow: 'hidden' }}>
    <div style={{
      position: 'absolute', top: -20, right: -20,
      width: 80, height: 80,
      background: `radial-gradient(circle, ${color}22 0%, transparent 70%)`,
      borderRadius: '50%',
    }} />
    <div style={{ fontSize: 28, marginBottom: 8 }}>{icon}</div>
    <div style={{ fontSize: 28, fontWeight: 800, fontFamily: 'var(--font-display)', color }}>{value}</div>
    <div style={{ color: 'var(--text2)', fontSize: 13, marginTop: 2 }}>{label}</div>
    {sub && <div style={{ color: 'var(--text3)', fontSize: 12, marginTop: 4 }}>{sub}</div>}
  </div>
);

const Dashboard = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [todayTasks, setTodayTasks] = useState([]);
  const [recentCourses, setRecentCourses] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const today = format(new Date(), 'yyyy-MM-dd');
        const [statsRes, tasksRes, coursesRes] = await Promise.all([
          axios.get('/api/progress/stats'),
          axios.get(`/api/planner?date=${today}`),
          axios.get('/api/courses?status=in-progress'),
        ]);
        setStats(statsRes.data.stats);
        setTodayTasks(tasksRes.data.tasks.slice(0, 4));
        setRecentCourses(coursesRes.data.courses.slice(0, 3));
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const toggleTask = async (id) => {
    try {
      const { data } = await axios.patch(`/api/planner/${id}/complete`);
      setTodayTasks(prev => prev.map(t => t._id === id ? data.task : t));
    } catch (err) {}
  };

  const greeting = () => {
    const h = new Date().getHours();
    if (h < 12) return 'Good morning';
    if (h < 17) return 'Good afternoon';
    return 'Good evening';
  };

  if (loading) return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '60vh' }}>
      <div className="spinner" />
    </div>
  );

  return (
    <div>
      {/* Header */}
      <div style={{ marginBottom: 32 }}>
        <h1 style={{ fontSize: 30, fontFamily: 'var(--font-display)', fontWeight: 800 }}>
          {greeting()}, {user?.name?.split(' ')[0]} 👋
        </h1>
        <p style={{ color: 'var(--text2)', marginTop: 4 }}>
          {format(new Date(), 'EEEE, MMMM d')} • {user?.streak || 0} day streak 🔥
        </p>
      </div>

      {/* Stats */}
      <div className="grid-4" style={{ marginBottom: 28 }}>
        <StatCard icon="📚" label="Total Courses" value={stats?.totalCourses || 0} color="var(--accent2)" />
        <StatCard icon="✅" label="Completed" value={stats?.completedCourses || 0} color="var(--green)" />
        <StatCard icon="📅" label="Tasks Today" value={todayTasks.length} color="var(--yellow)" />
        <StatCard icon="🔥" label="Day Streak" value={stats?.streak || 0} color="var(--red)" sub="Keep it up!" />
      </div>

      <div className="grid-2">
        {/* Today's Schedule */}
        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
            <h2 style={{ fontSize: 17 }}>Today's Schedule</h2>
            <Link to="/planner" style={{ fontSize: 13, color: 'var(--accent2)' }}>View all →</Link>
          </div>
          {todayTasks.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '24px 0', color: 'var(--text3)' }}>
              <div style={{ fontSize: 32, marginBottom: 8 }}>📭</div>
              No tasks today
              <div style={{ marginTop: 12 }}>
                <Link to="/planner" className="btn btn-secondary" style={{ fontSize: 13 }}>Add a task</Link>
              </div>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {todayTasks.map(task => (
                <div key={task._id} onClick={() => toggleTask(task._id)} style={{
                  display: 'flex', alignItems: 'center', gap: 12,
                  padding: '10px 12px',
                  background: 'var(--bg3)',
                  borderRadius: 'var(--radius)',
                  cursor: 'pointer',
                  opacity: task.completed ? 0.6 : 1,
                  transition: 'var(--transition)',
                }}>
                  <div style={{
                    width: 20, height: 20,
                    borderRadius: 6,
                    border: `2px solid ${task.completed ? 'var(--green)' : 'var(--border2)'}`,
                    background: task.completed ? 'var(--green)' : 'transparent',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontSize: 11, color: 'white', flexShrink: 0,
                  }}>
                    {task.completed && '✓'}
                  </div>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: 14, textDecoration: task.completed ? 'line-through' : 'none', fontWeight: 500 }}>{task.title}</div>
                    {task.startTime && <div style={{ fontSize: 12, color: 'var(--text3)' }}>{task.startTime} • {task.duration}min</div>}
                  </div>
                  <span className={`badge badge-${task.priority === 'high' ? 'red' : task.priority === 'medium' ? 'yellow' : 'blue'}`}>
                    {task.priority}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* In Progress Courses */}
        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
            <h2 style={{ fontSize: 17 }}>In Progress</h2>
            <Link to="/courses" style={{ fontSize: 13, color: 'var(--accent2)' }}>View all →</Link>
          </div>
          {recentCourses.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '24px 0', color: 'var(--text3)' }}>
              <div style={{ fontSize: 32, marginBottom: 8 }}>📖</div>
              No courses yet
              <div style={{ marginTop: 12 }}>
                <Link to="/courses" className="btn btn-secondary" style={{ fontSize: 13 }}>Add a course</Link>
              </div>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {recentCourses.map(course => (
                <div key={course._id} style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
                  {course.thumbnail ? (
                    <img src={course.thumbnail} alt={course.title} style={{ width: 56, height: 40, borderRadius: 8, objectFit: 'cover', flexShrink: 0 }} />
                  ) : (
                    <div style={{ width: 56, height: 40, background: 'var(--bg3)', borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 20, flexShrink: 0 }}>
                      {course.platform === 'YouTube' ? '▶️' : '📘'}
                    </div>
                  )}
                  <div style={{ flex: 1, overflow: 'hidden' }}>
                    <div style={{ fontSize: 14, fontWeight: 500, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{course.title}</div>
                    <div style={{ marginTop: 4 }}>
                      <div className="progress-bar">
                        <div className="progress-fill" style={{ width: `${course.progress}%` }} />
                      </div>
                    </div>
                    <div style={{ fontSize: 11, color: 'var(--text3)', marginTop: 2 }}>{course.progress}% complete</div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Badges */}
      {stats?.badges?.length > 0 && (
        <div className="card" style={{ marginTop: 20 }}>
          <h2 style={{ fontSize: 17, marginBottom: 16 }}>Earned Badges</h2>
          <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
            {stats.badges.map((badge, i) => (
              <div key={i} style={{
                display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4,
                padding: '12px 16px',
                background: 'var(--bg3)',
                border: '1px solid var(--border)',
                borderRadius: 'var(--radius)',
                minWidth: 80,
              }}>
                <span style={{ fontSize: 28 }}>{badge.icon}</span>
                <span style={{ fontSize: 12, color: 'var(--text2)', textAlign: 'center' }}>{badge.name}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Learning Reminders */}
      <div style={{ marginTop: 32 }}>
        <ReminderSettings />
      </div>
    </div>
  );
};

export default Dashboard;
