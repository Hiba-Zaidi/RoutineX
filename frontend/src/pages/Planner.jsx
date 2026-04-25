import React, { useEffect, useRef, useState } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';
import { format, addDays, startOfWeek, isSameDay, parseISO } from 'date-fns';

const TYPES = ['study', 'practice', 'revision', 'break', 'other'];
const PRIORITIES = ['low', 'medium', 'high'];
const TYPE_ICONS = { study: '📖', practice: '💻', revision: '🔁', break: '☕', other: '📌' };
const PRIORITY_COLORS = { low: 'blue', medium: 'yellow', high: 'red' };

const defaultForm = {
  title: '', description: '', date: format(new Date(), 'yyyy-MM-dd'),
  startTime: '', endTime: '', duration: 60,
  type: 'study', priority: 'medium', course: '', repeat: 'none',
};

const TaskModal = ({ task, selectedDate, courses, onClose, onSave }) => {
  const [form, setForm] = useState(task ? {
    ...task,
    date: format(parseISO(task.date), 'yyyy-MM-dd'),
    course: task.course?._id || '',
  } : { ...defaultForm, date: format(selectedDate, 'yyyy-MM-dd') });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      let res;
      if (task) {
        res = await axios.put(`/api/planner/${task._id}`, form);
      } else {
        res = await axios.post('/api/planner', form);
      }
      toast.success(task ? 'Task updated!' : 'Task created!');
      onSave(res.data.task);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save task');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal">
        <div className="modal-header">
          <h2>{task ? 'Edit Task' : 'New Task'}</h2>
          <button className="btn btn-ghost" onClick={onClose} style={{ padding: '4px 8px' }}>✕</button>
        </div>
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div className="input-group">
            <label className="input-label">Task Title *</label>
            <input className="input" placeholder="e.g. Study React Hooks" value={form.title}
              onChange={e => setForm(f => ({ ...f, title: e.target.value }))} required />
          </div>

          <div className="grid-2">
            <div className="input-group">
              <label className="input-label">Type</label>
              <select className="input" value={form.type} onChange={e => setForm(f => ({ ...f, type: e.target.value }))}>
                {TYPES.map(t => <option key={t} value={t}>{TYPE_ICONS[t]} {t.charAt(0).toUpperCase() + t.slice(1)}</option>)}
              </select>
            </div>
            <div className="input-group">
              <label className="input-label">Priority</label>
              <select className="input" value={form.priority} onChange={e => setForm(f => ({ ...f, priority: e.target.value }))}>
                {PRIORITIES.map(p => <option key={p} value={p}>{p.charAt(0).toUpperCase() + p.slice(1)}</option>)}
              </select>
            </div>
          </div>

          <div className="grid-2">
            <div className="input-group">
              <label className="input-label">Date</label>
              <input type="date" className="input" value={form.date}
                onChange={e => setForm(f => ({ ...f, date: e.target.value }))} required />
            </div>
            <div className="input-group">
              <label className="input-label">Duration (min)</label>
              <input type="number" className="input" min="5" value={form.duration}
                onChange={e => setForm(f => ({ ...f, duration: e.target.value }))} />
            </div>
          </div>

          <div className="grid-2">
            <div className="input-group">
              <label className="input-label">Start Time</label>
              <input type="time" className="input" value={form.startTime}
                onChange={e => setForm(f => ({ ...f, startTime: e.target.value }))} />
            </div>
            <div className="input-group">
              <label className="input-label">End Time</label>
              <input type="time" className="input" value={form.endTime}
                onChange={e => setForm(f => ({ ...f, endTime: e.target.value }))} />
            </div>
          </div>

          {courses.length > 0 && (
            <div className="input-group">
              <label className="input-label">Linked Course</label>
              <select className="input" value={form.course} onChange={e => setForm(f => ({ ...f, course: e.target.value }))}>
                <option value="">None</option>
                {courses.map(c => <option key={c._id} value={c._id}>{c.title}</option>)}
              </select>
            </div>
          )}

          <div className="input-group">
            <label className="input-label">Description</label>
            <textarea className="input" placeholder="What will you do?" value={form.description}
              onChange={e => setForm(f => ({ ...f, description: e.target.value }))} style={{ minHeight: 60 }} />
          </div>

          <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
            <button type="button" className="btn btn-secondary" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? 'Saving...' : task ? 'Save Changes' : 'Create Task'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

const Planner = () => {
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [view, setView] = useState('day'); // 'day' | 'week'
  const [tasks, setTasks] = useState([]);
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editTask, setEditTask] = useState(null);
  const [remindersEnabled, setRemindersEnabled] = useState(false);
  const [notificationAllowed, setNotificationAllowed] = useState(false);
  const reminderQueue = useRef(new Set());

  const weekStart = startOfWeek(selectedDate, { weekStartsOn: 1 });
  const weekDays = Array.from({ length: 7 }, (_, i) => addDays(weekStart, i));

  const fetchTasks = async () => {
    setLoading(true);
    try {
      let url;
      if (view === 'day') {
        url = `/api/planner?date=${format(selectedDate, 'yyyy-MM-dd')}`;
      } else {
        url = `/api/planner?week=${format(weekStart, 'yyyy-MM-dd')}`;
      }
      const { data } = await axios.get(url);
      setTasks(data.tasks);
    } catch {
      toast.error('Failed to load tasks');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    axios.get('/api/courses').then(r => setCourses(r.data.courses)).catch(() => {});
  }, []);

  useEffect(() => { fetchTasks(); }, [selectedDate, view]);

  const playReminderSound = () => {
    if (!window.AudioContext && !window.webkitAudioContext) return;
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    const audioCtx = new AudioContext();
    const oscillator = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    oscillator.type = 'sine';
    oscillator.frequency.setValueAtTime(440, audioCtx.currentTime);
    gain.gain.setValueAtTime(0.15, audioCtx.currentTime);
    oscillator.connect(gain);
    gain.connect(audioCtx.destination);
    oscillator.start();
    oscillator.stop(audioCtx.currentTime + 0.18);
  };

  const checkReminders = () => {
    if (!remindersEnabled || !notificationAllowed) return;
    const now = new Date();
    tasks.forEach(task => {
      if (!task.startTime || task.completed) return;
      const taskDate = new Date(`${task.date}T${task.startTime}`);
      const diffSeconds = (taskDate - now) / 1000;
      if (diffSeconds > 0 && diffSeconds <= 60 && !reminderQueue.current.has(task._id)) {
        reminderQueue.current.add(task._id);
        if (window.Notification) {
          new Notification('RoutineX reminder', {
            body: `${task.title} starts at ${task.startTime}. Open your planner to stay on track.`,
          });
        }
        playReminderSound();
      }
    });
  };

  useEffect(() => {
    if (!remindersEnabled || !notificationAllowed) return;
    const interval = window.setInterval(checkReminders, 30 * 1000);
    checkReminders();
    return () => window.clearInterval(interval);
  }, [remindersEnabled, notificationAllowed, tasks]);

  const toggleReminders = async () => {
    if (!('Notification' in window)) {
      toast.error('Notifications are not supported in this browser.');
      return;
    }
    const permission = await Notification.requestPermission();
    if (permission !== 'granted') {
      setNotificationAllowed(false);
      toast.error('Please allow browser notifications to receive reminders.');
      return;
    }
    setNotificationAllowed(true);
    setRemindersEnabled(true);
    toast.success('Reminders enabled. We will notify you when tasks are about to start.');
  };

  const toggleComplete = async (id) => {
    try {
      const { data } = await axios.patch(`/api/planner/${id}/complete`);
      setTasks(prev => prev.map(t => t._id === id ? data.task : t));
    } catch { toast.error('Failed to update'); }
  };

  const handleDelete = async (id) => {
    try {
      await axios.delete(`/api/planner/${id}`);
      setTasks(prev => prev.filter(t => t._id !== id));
      toast.success('Task deleted');
    } catch { toast.error('Failed to delete'); }
  };

  const handleSave = (task) => {
    if (editTask) {
      setTasks(prev => prev.map(t => t._id === task._id ? task : t));
    } else {
      fetchTasks();
    }
    setShowModal(false);
    setEditTask(null);
  };

  const dayTasks = (date) => tasks.filter(t => isSameDay(parseISO(t.date), date));
  const completedToday = tasks.filter(t => t.completed && (view === 'day' ? isSameDay(parseISO(t.date), selectedDate) : true)).length;

  return (
    <div>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 24, flexWrap: 'wrap', gap: 16 }}>
        <div className="page-header" style={{ margin: 0 }}>
          <h1>Planner</h1>
          <p>{view === 'day' ? format(selectedDate, 'EEEE, MMMM d') : `Week of ${format(weekStart, 'MMM d')}`}</p>
        </div>
        <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
          <button className={`btn ${remindersEnabled ? 'btn-primary' : 'btn-secondary'}`} onClick={toggleReminders} style={{ minWidth: 160 }}>
            {remindersEnabled ? 'Reminders on' : 'Enable reminders'}
          </button>
          <div style={{ display: 'flex', background: 'var(--bg3)', borderRadius: 'var(--radius)', padding: 3, border: '1px solid var(--border)' }}>
            {['day', 'week'].map(v => (
              <button key={v} onClick={() => setView(v)}
                style={{
                  padding: '6px 16px', borderRadius: 8, fontSize: 13, fontWeight: 500,
                  background: view === v ? 'var(--accent)' : 'transparent',
                  color: view === v ? 'white' : 'var(--text2)',
                  boxShadow: view === v ? '0 0 16px var(--accent-glow)' : 'none',
                }}>
                {v.charAt(0).toUpperCase() + v.slice(1)}
              </button>
            ))}
          </div>
          <button className="btn btn-primary" onClick={() => { setEditTask(null); setShowModal(true); }}>
            + Add Task
          </button>
        </div>
      </div>

      {/* Date navigation */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 24 }}>
        <button className="btn btn-secondary" style={{ padding: '8px 12px' }}
          onClick={() => setSelectedDate(d => addDays(d, view === 'day' ? -1 : -7))}>←</button>
        <button className="btn btn-secondary" style={{ padding: '8px 14px', fontSize: 13 }}
          onClick={() => setSelectedDate(new Date())}>Today</button>
        <button className="btn btn-secondary" style={{ padding: '8px 12px' }}
          onClick={() => setSelectedDate(d => addDays(d, view === 'day' ? 1 : 7))}>→</button>

        {tasks.length > 0 && (
          <div style={{ marginLeft: 'auto' }}>
            <span className="badge badge-green">{completedToday}/{tasks.length} done</span>
          </div>
        )}
      </div>

      {/* Week view - day selector */}
      {view === 'week' && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7,1fr)', gap: 8, marginBottom: 24 }}>
          {weekDays.map(day => {
            const dt = dayTasks(day);
            const isToday = isSameDay(day, new Date());
            const isSelected = isSameDay(day, selectedDate);
            return (
              <button key={day} onClick={() => setSelectedDate(day)}
                style={{
                  padding: '10px 6px', borderRadius: 'var(--radius)', textAlign: 'center',
                  background: isSelected ? 'var(--accent)' : isToday ? 'var(--bg4)' : 'var(--bg3)',
                  border: `1px solid ${isSelected ? 'var(--accent)' : isToday ? 'var(--border2)' : 'var(--border)'}`,
                  color: isSelected ? 'white' : 'var(--text)',
                  boxShadow: isSelected ? '0 0 16px var(--accent-glow)' : 'none',
                }}>
                <div style={{ fontSize: 11, fontWeight: 500, marginBottom: 4 }}>{format(day, 'EEE')}</div>
                <div style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 16 }}>{format(day, 'd')}</div>
                {dt.length > 0 && (
                  <div style={{ marginTop: 4, display: 'flex', justifyContent: 'center', gap: 3 }}>
                    {dt.slice(0, 3).map((_, i) => (
                      <div key={i} style={{ width: 5, height: 5, borderRadius: '50%', background: isSelected ? 'rgba(255,255,255,0.6)' : 'var(--accent)' }} />
                    ))}
                  </div>
                )}
              </button>
            );
          })}
        </div>
      )}

      {/* Tasks list for selected day */}
      {loading ? (
        <div style={{ display: 'flex', justifyContent: 'center', padding: 60 }}><div className="spinner" /></div>
      ) : (
        <div>
          <h3 style={{ fontSize: 15, color: 'var(--text2)', marginBottom: 14, fontFamily: 'var(--font-display)' }}>
            {format(selectedDate, 'EEEE, MMMM d')} — {dayTasks(selectedDate).length} tasks
          </h3>
          {dayTasks(selectedDate).length === 0 ? (
            <div className="empty-state">
              <div className="icon">📅</div>
              <h3>No tasks for this day</h3>
              <p>Add a task to plan your learning</p>
              <button className="btn btn-primary" style={{ marginTop: 16 }}
                onClick={() => { setEditTask(null); setShowModal(true); }}>
                + Add Task
              </button>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {dayTasks(selectedDate)
                .sort((a, b) => (a.startTime || '').localeCompare(b.startTime || ''))
                .map(task => (
                  <div key={task._id} style={{
                    display: 'flex', alignItems: 'center', gap: 14,
                    padding: '14px 16px',
                    background: 'var(--bg2)',
                    border: `1px solid ${task.completed ? 'var(--green)' : 'var(--border)'}`,
                    borderRadius: 'var(--radius)',
                    opacity: task.completed ? 0.7 : 1,
                    transition: 'var(--transition)',
                  }}>
                    {/* Checkbox */}
                    <button onClick={() => toggleComplete(task._id)} style={{
                      width: 24, height: 24, borderRadius: 8,
                      border: `2px solid ${task.completed ? 'var(--green)' : 'var(--border2)'}`,
                      background: task.completed ? 'var(--green)' : 'transparent',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      fontSize: 12, color: 'white', flexShrink: 0,
                    }}>
                      {task.completed && '✓'}
                    </button>

                    {/* Type icon */}
                    <span style={{ fontSize: 20, flexShrink: 0 }}>{TYPE_ICONS[task.type]}</span>

                    {/* Info */}
                    <div style={{ flex: 1 }}>
                      <div style={{ fontWeight: 500, textDecoration: task.completed ? 'line-through' : 'none', fontSize: 15 }}>
                        {task.title}
                      </div>
                      <div style={{ display: 'flex', gap: 8, marginTop: 4, flexWrap: 'wrap', alignItems: 'center' }}>
                        {task.startTime && (
                          <span style={{ fontSize: 12, color: 'var(--text3)' }}>
                            🕐 {task.startTime}{task.endTime ? ` – ${task.endTime}` : ''}
                          </span>
                        )}
                        <span style={{ fontSize: 12, color: 'var(--text3)' }}>⏱ {task.duration}min</span>
                        {task.course && <span style={{ fontSize: 12, color: 'var(--accent2)' }}>📚 {task.course.title}</span>}
                      </div>
                    </div>

                    <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                      <span className={`badge badge-${PRIORITY_COLORS[task.priority]}`}>{task.priority}</span>
                      <button className="btn btn-ghost" style={{ padding: '4px 8px', fontSize: 14 }}
                        onClick={() => { setEditTask(task); setShowModal(true); }}>✏️</button>
                      <button className="btn btn-danger" style={{ padding: '4px 8px', fontSize: 14 }}
                        onClick={() => handleDelete(task._id)}>🗑</button>
                    </div>
                  </div>
                ))}
            </div>
          )}
        </div>
      )}

      {showModal && (
        <TaskModal task={editTask} selectedDate={selectedDate} courses={courses}
          onClose={() => { setShowModal(false); setEditTask(null); }} onSave={handleSave} />
      )}
    </div>
  );
};

export default Planner;
