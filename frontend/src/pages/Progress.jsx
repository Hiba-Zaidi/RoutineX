import React, { useEffect, useState } from 'react';
import axios from 'axios';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line, PieChart, Pie, Cell, Legend,
} from 'recharts';

const COLORS = ['#7c5cfc', '#22d3a0', '#f5c542', '#ff5f6d', '#38bdf8'];

const StatBox = ({ icon, label, value, color, note }) => (
  <div className="card" style={{ position: 'relative', overflow: 'hidden' }}>
    <div style={{
      position: 'absolute', top: -24, right: -24, width: 80, height: 80,
      background: `radial-gradient(circle, ${color}33 0%, transparent 70%)`, borderRadius: '50%',
    }} />
    <div style={{ fontSize: 26, marginBottom: 8 }}>{icon}</div>
    <div style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 30, color }}>{value}</div>
    <div style={{ color: 'var(--text2)', fontSize: 13 }}>{label}</div>
    {note && <div style={{ color: 'var(--text3)', fontSize: 12, marginTop: 4 }}>{note}</div>}
  </div>
);

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div style={{ background: 'var(--bg3)', border: '1px solid var(--border)', borderRadius: 10, padding: '10px 14px' }}>
      <p style={{ color: 'var(--text2)', fontSize: 12, marginBottom: 4 }}>{label}</p>
      {payload.map((p, i) => (
        <p key={i} style={{ color: p.color, fontWeight: 600, fontSize: 14 }}>{p.name}: {p.value}</p>
      ))}
    </div>
  );
};

const Progress = () => {
  const [stats, setStats] = useState(null);
  const [chartData, setChartData] = useState([]);
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAll = async () => {
      try {
        const [statsRes, chartRes, coursesRes] = await Promise.all([
          axios.get('/api/progress/stats'),
          axios.get('/api/progress/weekly-chart'),
          axios.get('/api/courses'),
        ]);
        setStats(statsRes.data.stats);
        setChartData(chartRes.data.data);
        setCourses(coursesRes.data.courses);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchAll();
  }, []);

  if (loading) return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '60vh' }}>
      <div className="spinner" />
    </div>
  );

  const pieData = [
    { name: 'Completed', value: stats?.completedCourses || 0 },
    { name: 'In Progress', value: stats?.inProgressCourses || 0 },
    { name: 'Not Started', value: (stats?.totalCourses || 0) - (stats?.completedCourses || 0) - (stats?.inProgressCourses || 0) },
  ].filter(d => d.value > 0);

  const categoryMap = {};
  courses.forEach(c => {
    categoryMap[c.category] = (categoryMap[c.category] || 0) + 1;
  });
  const categoryData = Object.entries(categoryMap).map(([name, count]) => ({ name, count }));

  return (
    <div>
      <div className="page-header">
        <h1>Progress & Analytics</h1>
        <p>Track your learning journey over time</p>
      </div>

      {/* Stats Grid */}
      <div className="grid-4" style={{ marginBottom: 28 }}>
        <StatBox icon="📚" label="Total Courses" value={stats?.totalCourses || 0} color="var(--accent2)" />
        <StatBox icon="✅" label="Completed" value={stats?.completedCourses || 0} color="var(--green)" />
        <StatBox icon="📋" label="Task Completion" value={`${stats?.completionRate || 0}%`} color="var(--yellow)" note={`${stats?.completedTasks} / ${stats?.totalTasks} tasks`} />
        <StatBox icon="⏱️" label="Hours This Week" value={stats?.weeklyHours || 0} color="var(--blue)" note={`${stats?.weeklyCompleted} tasks done`} />
      </div>

      {/* Charts Row 1 */}
      <div className="grid-2" style={{ marginBottom: 20 }}>
        {/* Weekly Tasks Bar Chart */}
        <div className="card">
          <h2 style={{ fontSize: 16, marginBottom: 20 }}>Weekly Tasks</h2>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={chartData} barSize={24}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
              <XAxis dataKey="day" tick={{ fill: 'var(--text3)', fontSize: 12 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: 'var(--text3)', fontSize: 12 }} axisLine={false} tickLine={false} />
              <Tooltip content={<CustomTooltip />} />
              <Bar dataKey="completed" name="Completed" fill="var(--accent)" radius={[6, 6, 0, 0]} />
              <Bar dataKey="tasks" name="Total" fill="var(--bg4)" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Hours Line Chart */}
        <div className="card">
          <h2 style={{ fontSize: 16, marginBottom: 20 }}>Hours Studied per Day</h2>
          <ResponsiveContainer width="100%" height={200}>
            <LineChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
              <XAxis dataKey="day" tick={{ fill: 'var(--text3)', fontSize: 12 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: 'var(--text3)', fontSize: 12 }} axisLine={false} tickLine={false} />
              <Tooltip content={<CustomTooltip />} />
              <Line type="monotone" dataKey="hours" name="Hours" stroke="var(--green)" strokeWidth={2.5}
                dot={{ fill: 'var(--green)', r: 4 }} activeDot={{ r: 6 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Charts Row 2 */}
      <div className="grid-2" style={{ marginBottom: 20 }}>
        {/* Course Status Pie */}
        <div className="card">
          <h2 style={{ fontSize: 16, marginBottom: 20 }}>Course Status</h2>
          {pieData.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '40px 0', color: 'var(--text3)' }}>No courses yet</div>
          ) : (
            <ResponsiveContainer width="100%" height={200}>
              <PieChart>
                <Pie data={pieData} cx="50%" cy="50%" innerRadius={55} outerRadius={80}
                  dataKey="value" paddingAngle={4}>
                  {pieData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                </Pie>
                <Tooltip content={<CustomTooltip />} />
                <Legend formatter={(v) => <span style={{ color: 'var(--text2)', fontSize: 13 }}>{v}</span>} />
              </PieChart>
            </ResponsiveContainer>
          )}
        </div>

        {/* Category Distribution */}
        <div className="card">
          <h2 style={{ fontSize: 16, marginBottom: 20 }}>By Category</h2>
          {categoryData.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '40px 0', color: 'var(--text3)' }}>No courses yet</div>
          ) : (
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={categoryData} layout="vertical" barSize={16}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" horizontal={false} />
                <XAxis type="number" tick={{ fill: 'var(--text3)', fontSize: 12 }} axisLine={false} tickLine={false} />
                <YAxis dataKey="name" type="category" width={80} tick={{ fill: 'var(--text2)', fontSize: 12 }} axisLine={false} tickLine={false} />
                <Tooltip content={<CustomTooltip />} />
                <Bar dataKey="count" name="Courses" fill="var(--accent2)" radius={[0, 6, 6, 0]} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

      {/* Badges */}
      <div className="card">
        <h2 style={{ fontSize: 16, marginBottom: 20 }}>Achievements</h2>
        {stats?.badges?.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '24px 0', color: 'var(--text3)' }}>
            <div style={{ fontSize: 36, marginBottom: 8 }}>🏆</div>
            Complete tasks and courses to earn badges!
          </div>
        ) : (
          <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
            {stats?.badges?.map((badge, i) => (
              <div key={i} style={{
                display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6,
                padding: '16px 20px', background: 'var(--bg3)',
                border: '1px solid var(--border)', borderRadius: 'var(--radius)',
                minWidth: 90,
              }}>
                <span style={{ fontSize: 32 }}>{badge.icon}</span>
                <span style={{ fontSize: 12, color: 'var(--text2)', textAlign: 'center', fontWeight: 500 }}>{badge.name}</span>
              </div>
            ))}
          </div>
        )}

        {/* Locked badges */}
        <div style={{ marginTop: 16 }}>
          <p style={{ fontSize: 13, color: 'var(--text3)', marginBottom: 12 }}>Locked badges:</p>
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            {[
              { name: 'First Course', icon: '🎓', desc: 'Complete 1 course' },
              { name: 'Task Master', icon: '✅', desc: 'Complete 10 tasks' },
              { name: 'Week Warrior', icon: '🔥', desc: '7-day streak' },
              { name: 'Scholar', icon: '📚', desc: 'Complete 5 courses' },
              { name: 'Study Beast', icon: '💪', desc: '10 hours in a week' },
            ].filter(b => !stats?.badges?.find(e => e.name === b.name)).map((badge, i) => (
              <div key={i} title={badge.desc} style={{
                display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4,
                padding: '12px 16px', background: 'var(--bg3)',
                border: '1px solid var(--border)', borderRadius: 'var(--radius)',
                minWidth: 80, opacity: 0.4, filter: 'grayscale(1)',
              }}>
                <span style={{ fontSize: 26 }}>{badge.icon}</span>
                <span style={{ fontSize: 11, color: 'var(--text3)', textAlign: 'center' }}>{badge.name}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* All Courses Progress */}
      {courses.length > 0 && (
        <div className="card" style={{ marginTop: 20 }}>
          <h2 style={{ fontSize: 16, marginBottom: 20 }}>All Courses Progress</h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            {courses.map(course => (
              <div key={course._id}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                  <div>
                    <span style={{ fontWeight: 500, fontSize: 14 }}>{course.title}</span>
                    <span style={{ marginLeft: 8 }} className={`badge badge-${course.status === 'completed' ? 'green' : course.status === 'in-progress' ? 'yellow' : 'blue'}`}>
                      {course.status}
                    </span>
                  </div>
                  <span style={{ fontWeight: 700, color: 'var(--accent2)', fontFamily: 'var(--font-display)' }}>{course.progress}%</span>
                </div>
                <div className="progress-bar">
                  <div className="progress-fill" style={{ width: `${course.progress}%` }} />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default Progress;
